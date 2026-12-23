import Ajv2020, { type ErrorObject } from 'ajv/dist/2020';
import yaml from 'js-yaml';
import { validateSlotSet } from './validate-slot-set';

export { validateSlotSet };

/**
 * Validates wire messages against `cross_platform.yaml` (JSON Schema 2020-12).
 * Test/dev only: ajv and js-yaml are dev dependencies, so this module is not
 * exported from the package entry.
 */
export interface WireValidator {
  /**
   * A fixture-shaped message: `{ request, response }` for a call, or an event
   * payload with `id`. Slot sets inside also go through {@link validateSlotSet}.
   */
  validate(message: unknown): string[];
  /** One `$defs` entry by name, e.g. `SlotSetV1`. */
  validateDef(name: string, value: unknown): string[];
}

interface SchemaEntry {
  properties?: {
    method?: { const?: unknown };
    id?: { const?: unknown };
  };
}

interface SchemaDocument {
  $id?: unknown;
  $requests?: Record<string, SchemaEntry>;
  $events?: Record<string, SchemaEntry>;
  $defs?: Record<string, unknown>;
}

// Keywords of the yaml outside JSON Schema 2020-12 (ajv knows `nullable`):
// the root sections reached through refs, and annotations.
const EXTRA_KEYWORDS = [
  '$requests',
  '$events',
  '$assets',
  'x-experimental',
  'example',
];

// The only request whose reply is a slot set.
const LIST_REQUEST = 'AdaptyUIGetCustomElements.Request';
// The only event that carries one.
const LIST_EVENT = 'FlowViewEvent.CustomElementsChanged';

export function createWireValidator(yamlSource: string): WireValidator {
  const document = yaml.load(yamlSource) as SchemaDocument;
  if (typeof document.$id !== 'string') {
    throw new Error('cross_platform.yaml has no string $id');
  }
  const baseId = document.$id;

  const ajv = new Ajv2020({
    allErrors: true,
    strict: true,
    strictTypes: false,
    validateFormats: false,
  });
  ajv.addVocabulary(EXTRA_KEYWORDS);
  ajv.addSchema(document as object);

  const check = (pointer: string, value: unknown, prefix: string): string[] => {
    const validateFn = ajv.getSchema(`${baseId}#/${pointer}`);
    if (!validateFn) throw new Error(`no schema at #/${pointer}`);
    return validateFn(value) ? [] : formatErrors(validateFn.errors, prefix);
  };

  const requestKeyByMethod = indexBy(document.$requests, 'method');
  const eventKeyById = indexBy(document.$events, 'id');

  const validateCall = (request: unknown, response: unknown): string[] => {
    const method = isObject(request) ? request['method'] : undefined;
    const requestKey =
      typeof method === 'string' ? requestKeyByMethod.get(method) : undefined;
    if (!requestKey) return [`request: unknown method ${String(method)}`];
    const responseKey = requestKey.replace(/\.Request$/, '.Response');
    const success = isObject(response) ? response['success'] : undefined;
    return [
      ...check(`$requests/${requestKey}`, request, 'request'),
      ...check(`$requests/${responseKey}`, response, 'response'),
      ...(requestKey === LIST_REQUEST && isObject(success)
        ? validateSlotSet(success, 'response/success')
        : []),
    ];
  };

  const eventKeyOf = (message: Record<string, unknown>): string | undefined => {
    const id = message['id'];
    return typeof id === 'string' ? eventKeyById.get(id) : undefined;
  };

  const validateEvent = (
    eventKey: string,
    event: Record<string, unknown>,
  ): string[] => {
    return [
      ...check(`$events/${eventKey}`, event, 'event'),
      ...(eventKey === LIST_EVENT
        ? validateSlotSet(event['snapshot'], 'event/snapshot')
        : []),
    ];
  };

  return {
    validate(message) {
      if (isObject(message)) {
        // A known event first: its unknown fields, `request` too, are extensions.
        const eventKey = eventKeyOf(message);
        if (eventKey) return validateEvent(eventKey, message);
        if ('request' in message) {
          return validateCall(message['request'], message['response']);
        }
        if ('id' in message) {
          return [`event: unknown event id ${String(message['id'])}`];
        }
      }
      return ['not a wire message: expected { request, response } or an event'];
    },
    validateDef(name, value) {
      return check(`$defs/${name}`, value, name);
    },
  };
}

function indexBy(
  entries: Record<string, SchemaEntry> | undefined,
  field: 'method' | 'id',
): Map<string, string> {
  const index = new Map<string, string>();
  for (const [key, entry] of Object.entries(entries ?? {})) {
    const value = entry.properties?.[field]?.const;
    if (typeof value === 'string') index.set(value, key);
  }
  return index;
}

function formatErrors(
  errors: ErrorObject[] | null | undefined,
  prefix: string,
): string[] {
  return (errors ?? []).map(
    error => `${prefix}${error.instancePath} ${error.message ?? error.keyword}`,
  );
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
