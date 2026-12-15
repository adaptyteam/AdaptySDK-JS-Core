import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import yaml from 'js-yaml';
import { MethodNames, GLOBAL_EVENT_TO_NATIVE_EVENT } from './bridge';
import { FlowEventId, FLOW_ASK_LOCALIZATION_EVENT_ID } from './flow-events';
import { OnboardingEventId } from './onboarding-events';
import {
  FLOW_CUSTOM_ELEMENTS_CHANGED_EVENT_ID,
  type NativeEventIdType,
} from './native-events';
import { HANDLER_TO_NATIVE_EVENT } from '@/ui-builder/flow-event-mapping';

/**
 * Only the slice of cross_platform.yaml this test reads.
 */
interface CrossPlatformSchema {
  $requests: Record<string, { properties?: { method?: { const?: string } } }>;
  $events: Record<
    string,
    { properties?: { id?: { const?: string } }; required?: string[] }
  >;
}

/** Global events are the `Event.*` entries; the rest are flow/onboarding view events. */
const GLOBAL_EVENT_PREFIX = 'Event.';

function loadSchema(): CrossPlatformSchema {
  const schemaPath = resolve(__dirname, '..', '..', 'cross_platform.yaml');
  return yaml.load(readFileSync(schemaPath, 'utf8')) as CrossPlatformSchema;
}

function schemaMethods(): string[] {
  const methods = Object.values(loadSchema().$requests)
    .map(request => request.properties?.method?.const)
    .filter((method): method is string => typeof method === 'string');

  return [...new Set(methods)].sort();
}

function schemaGlobalEventIds(): string[] {
  const ids = Object.entries(loadSchema().$events)
    .filter(([key]) => key.startsWith(GLOBAL_EVENT_PREFIX))
    .map(([, event]) => event.properties?.id?.const)
    .filter((id): id is string => typeof id === 'string');

  return [...new Set(ids)].sort();
}

describe('GLOBAL_EVENT_TO_NATIVE_EVENT', () => {
  // The values are already checked against the schema by the compiler, through
  // GlobalEventMap. What the compiler cannot see is an event the schema gained and
  // this map never got: a wrapper would then have no way to subscribe to it,
  // and nothing would say so.
  it('covers every global event in cross_platform.yaml, and no others', () => {
    expect(Object.values(GLOBAL_EVENT_TO_NATIVE_EVENT).sort()).toStrictEqual(
      schemaGlobalEventIds(),
    );
  });

  it('maps each handler name to a distinct native event', () => {
    const ids = Object.values(GLOBAL_EVENT_TO_NATIVE_EVENT);

    expect(new Set(ids).size).toBe(ids.length);
  });
});

function schemaEventIds(
  filter: (event: CrossPlatformSchema['$events'][string]) => boolean = () =>
    true,
): string[] {
  // Strict: an event without a string id would otherwise drop out unnoticed.
  const ids = Object.entries(loadSchema().$events)
    .filter(([, event]) => filter(event))
    .map(([key, event]) => {
      const id = event.properties?.id?.const;
      if (typeof id !== 'string') {
        throw new Error(`$events.${key} has no string properties.id.const`);
      }
      return id;
    });

  return [...new Set(ids)].sort();
}

describe('NativeEventIdType', () => {
  // A yaml event no id constant knows is an event the SDKs cannot subscribe to;
  // a constant the yaml does not know is a stale or mistyped id.
  it('matches every event in cross_platform.yaml, and no others', () => {
    const known: readonly NativeEventIdType[] = [
      ...Object.values(GLOBAL_EVENT_TO_NATIVE_EVENT),
      ...Object.values(FlowEventId),
      ...Object.values(OnboardingEventId),
      FLOW_ASK_LOCALIZATION_EVENT_ID,
      FLOW_CUSTOM_ELEMENTS_CHANGED_EVENT_ID,
    ];

    expect([...new Set(known)].sort()).toStrictEqual(schemaEventIds());
  });
});

describe('custom elements wire v1 (experimental)', () => {
  const methods = [
    'adapty_ui_subscribe_custom_elements',
    'adapty_ui_unsubscribe_custom_elements',
    'adapty_ui_send_custom_element_message',
    'adapty_ui_surrender_custom_element',
  ];

  it('registers the four methods in MethodNames and the schema', () => {
    expect(MethodNames).toEqual(expect.arrayContaining(methods));
    expect(schemaMethods()).toEqual(expect.arrayContaining(methods));
  });

  it('registers the slot event in the schema', () => {
    expect(FLOW_CUSTOM_ELEMENTS_CHANGED_EVENT_ID).toBe(
      'flow_view_custom_elements_changed',
    );
    expect(schemaEventIds()).toContain(FLOW_CUSTOM_ELEMENTS_CHANGED_EVENT_ID);
  });

  it('keeps the slot event out of the public flow callbacks', () => {
    const publicIds: readonly string[] = [
      ...Object.values(FlowEventId),
      ...Object.values(HANDLER_TO_NATIVE_EVENT),
      ...Object.values(GLOBAL_EVENT_TO_NATIVE_EVENT),
    ];
    expect(publicIds).not.toContain(FLOW_CUSTOM_ELEMENTS_CHANGED_EVENT_ID);
  });

  it('marks every custom element entry as experimental', () => {
    const schema = yaml.load(
      readFileSync(
        resolve(__dirname, '..', '..', 'cross_platform.yaml'),
        'utf8',
      ),
    ) as Record<string, Record<string, Record<string, unknown>>>;
    const entries = [
      'AdaptyUISubscribeCustomElements.Request',
      'AdaptyUISubscribeCustomElements.Response',
      'AdaptyUIUnsubscribeCustomElements.Request',
      'AdaptyUIUnsubscribeCustomElements.Response',
      'AdaptyUISendCustomElementMessage.Request',
      'AdaptyUISendCustomElementMessage.Response',
      'AdaptyUISurrenderCustomElement.Request',
      'AdaptyUISurrenderCustomElement.Response',
    ].map(key => schema['$requests']?.[key]);
    entries.push(schema['$events']?.['FlowViewEvent.CustomElementsChanged']);
    for (const def of [
      'SlotSetV1',
      'SlotRecordV1',
      'SlotContextV1',
      'SlotOfferV1',
      'SlotAssetV1',
      'SlotVisibilityV1',
      'SlotSendResult',
      'SlotFailure',
      'SlotJSON',
    ]) {
      entries.push(schema['$defs']?.[def]);
    }
    for (const entry of entries) {
      expect(entry).toHaveProperty('x-experimental', true);
    }
  });
});

describe('host requests', () => {
  // A new ask with a required event_id must be answered by the SDKs, so it fails here first.
  it('are exactly the events with a required event_id', () => {
    const expected = [
      FlowEventId.DidAskPermission,
      FlowEventId.ObserverDidInitiatePurchase,
      FlowEventId.ObserverDidInitiateRestore,
      FLOW_ASK_LOCALIZATION_EVENT_ID,
    ].sort();

    expect(
      schemaEventIds(event => event.required?.includes('event_id') ?? false),
    ).toStrictEqual(expected);
  });
});

describe('MethodNames', () => {
  // MethodNames is hand-maintained while the schema is generated from iOS, so
  // they drift silently: nothing reads MethodNames at runtime and the bridges
  // pass method strings straight through, so a stale entry only surfaces as an
  // "unknown request" error from native. This test is the only thing that
  // catches it.
  it('matches every request method in cross_platform.yaml', () => {
    expect([...MethodNames].sort()).toStrictEqual(schemaMethods());
  });

  it('has no duplicates', () => {
    expect(new Set(MethodNames).size).toBe(MethodNames.length);
  });
});
