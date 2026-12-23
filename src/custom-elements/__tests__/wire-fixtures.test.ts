import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import yaml from 'js-yaml';
import type { Def } from '@/types/schema';
import { createWireValidator, validateSlotSet } from '../validate';

const ROOT = resolve(__dirname, '..', '..', '..');
const FIXTURES_DIR = resolve(ROOT, 'fixtures', 'custom-elements-v1');
const MANIFEST = 'MANIFEST.sha256';

// The set later native and RN tasks load by name.
const EXPECTED_FIXTURES = [
  'get-empty.json',
  'get-list.json',
  'event-first-offer.json',
  'event-host-replaced.json',
  'event-offer-null.json',
  'event-offer-unlimited.json',
  'event-nulls-and-unsupported.json',
  'event-additive-field.json',
  'event-duplicate-handle.invalid.json',
  'event-bad-handle-charset.invalid.json',
  'event-counter-overflow.invalid.json',
  'send-accepted.json',
  'send-rejected.json',
  'surrender.json',
];

// Each invalid fixture must fail on the rule it was written for.
const INVALID_RULES: Record<string, RegExp> = {
  'event-duplicate-handle.invalid.json': /duplicate handle "h1"/,
  'event-bad-handle-charset.invalid.json': /must match pattern/,
  'event-counter-overflow.invalid.json': /must be <= 9007199254740991/,
};

const isInvalid = (name: string): boolean => name.endsWith('.invalid.json');

function fixtureNames(): string[] {
  return readdirSync(FIXTURES_DIR)
    .filter(name => name.endsWith('.json'))
    .sort();
}

function loadFixture(name: string): unknown {
  return JSON.parse(readFileSync(resolve(FIXTURES_DIR, name), 'utf8'));
}

type Json = Record<string, unknown>;

function asObject(value: unknown): Json {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('expected a JSON object');
  }
  return value as Json;
}

function slotsOf(eventFixture: string): Json[] {
  const snapshot = asObject(asObject(loadFixture(eventFixture))['snapshot']);
  return (snapshot['slots'] as unknown[]).map(asObject);
}

const schemaSource = readFileSync(resolve(ROOT, 'cross_platform.yaml'), 'utf8');
const validator = createWireValidator(schemaSource);

function schemaDef(name: string): Json {
  const defs = asObject(asObject(yaml.load(schemaSource))['$defs']);
  return asObject(defs[name]);
}

function schemaKeys(name: string): string[] {
  return Object.keys(asObject(schemaDef(name)['properties'])).sort();
}

function requiredKeys(name: string): string[] {
  return [...(schemaDef(name)['required'] as string[])].sort();
}

type Target = (list: Json) => Json;
const listOf: Target = list => list;
const recordOf: Target = list => asObject((list['slots'] as unknown[])[0]);
const offerOf: Target = list => asObject(recordOf(list)['offer']);
const contextOf: Target = list => asObject(recordOf(list)['context']);
const OVERFLOW_TARGETS: [string, Target][] = [
  ['list', listOf],
  ['record', recordOf],
  ['offer', offerOf],
  ['context', contextOf],
];

// A valid list with the literal 1e400 in one field, parsed from raw JSON text.
function overflowAt(target: Target, field: string): Json {
  const event = asObject(loadFixture('event-first-offer.json'));
  const list = asObject(event['snapshot']);
  target(list)[field] = '@overflow';
  return asObject(
    JSON.parse(JSON.stringify(list).replace('"@overflow"', '1e400')),
  );
}

describe('custom elements wire v1 fixtures', () => {
  it('are exactly the named set', () => {
    expect(fixtureNames()).toStrictEqual([...EXPECTED_FIXTURES].sort());
  });

  it.each(EXPECTED_FIXTURES.filter(name => !isInvalid(name)))(
    '%s passes validate',
    name => {
      expect(validator.validate(loadFixture(name))).toStrictEqual([]);
    },
  );

  it.each(EXPECTED_FIXTURES.filter(isInvalid))(
    '%s fails with a message naming the rule',
    name => {
      const rule = INVALID_RULES[name];
      expect(rule).toBeDefined();
      const errors = validator.validate(loadFixture(name));
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.join('\n')).toMatch(rule as RegExp);
    },
  );

  it('accepts additive fields on every level', () => {
    const event = asObject(loadFixture('event-additive-field.json'));
    const snapshot = asObject(event['snapshot']);
    const slot = slotsOf('event-additive-field.json')[0] as Json;
    // The fixture must actually carry unknown fields to prove anything.
    expect(Object.keys(event)).toContain('future_event_field');
    expect(Object.keys(snapshot)).toContain('future_snapshot_field');
    expect(Object.keys(slot)).toContain('future_slot_field');
    expect(Object.keys(asObject(slot['offer']))).toContain(
      'future_offer_field',
    );
    expect(validator.validate(event)).toStrictEqual([]);
  });

  it('event-offer-null has offer: null', () => {
    const slots = slotsOf('event-offer-null.json');
    expect(slots.length).toBeGreaterThan(0);
    expect(slots[0]).toHaveProperty('offer', null);
  });

  it('an unlimited offer has max_width null in either direction', () => {
    expect(
      slotsOf('event-offer-unlimited.json').map(slot => slot['offer']),
    ).toStrictEqual([
      { token: 2, max_width: null, direction: 'ltr' },
      { token: 3, max_width: null, direction: 'rtl' },
    ]);
  });

  it('send replies are booleans', () => {
    expect(loadFixture('send-accepted.json')).toHaveProperty(
      'response.success',
      true,
    );
    expect(loadFixture('send-rejected.json')).toHaveProperty(
      'response.success',
      false,
    );
  });

  it.each([
    ['send-accepted.json', ['handle', 'method', 'payload']],
    ['surrender.json', ['handle', 'method']],
    ['get-empty.json', ['method', 'view_id']],
  ])('%s has only the fields of its request', (name, keys) => {
    const { request } = asObject(loadFixture(name));
    expect(Object.keys(asObject(request)).sort()).toStrictEqual(keys);
  });

  it('a surrender replies true', () => {
    expect(loadFixture('surrender.json')).toHaveProperty(
      'response.success',
      true,
    );
  });

  it('the schema has only the fields of the contract', () => {
    expect(schemaKeys('SlotSetV1')).toEqual(['slots', 'version', 'view_id']);
    expect(schemaKeys('SlotOfferV1')).toEqual([
      'direction',
      'max_width',
      'token',
    ]);
    expect(schemaKeys('SlotRecordV1')).toEqual([
      'content_version',
      'context',
      'custom_id',
      'custom_type',
      'handle',
      'offer',
    ]);
    // Optionality can drift apart from the property names.
    expect(requiredKeys('SlotSetV1')).toEqual(schemaKeys('SlotSetV1'));
    expect(requiredKeys('SlotOfferV1')).toEqual(schemaKeys('SlotOfferV1'));
    expect(requiredKeys('SlotRecordV1')).toEqual(schemaKeys('SlotRecordV1'));
  });

  it('event-nulls-and-unsupported carries a null string, a null asset and an unsupported asset', () => {
    const context = asObject(
      slotsOf('event-nulls-and-unsupported.json')[0]?.['context'],
    );
    expect(context['payload']).toBeNull();
    expect(Object.values(asObject(context['strings']))).toContain(null);
    const assets = Object.values(asObject(context['assets']));
    expect(assets).toContain(null);
    expect(assets).toContainEqual({ type: 'unsupported' });
  });

  it('get-empty answers an empty list with a version', () => {
    expect(loadFixture('get-empty.json')).toHaveProperty('response.success', {
      view_id: 'v1',
      version: 1,
      slots: [],
    });
  });

  it('get-list and event-host-replaced follow event-first-offer', () => {
    const { snapshot } = asObject(loadFixture('event-first-offer.json'));
    expect(loadFixture('get-list.json')).toHaveProperty(
      'response.success',
      snapshot,
    );
    // Another host changes only the version and the handle; the token repeats.
    const [slot] = slotsOf('event-first-offer.json');
    expect(loadFixture('event-host-replaced.json')).toHaveProperty('snapshot', {
      ...asObject(snapshot),
      version: 4,
      slots: [{ ...slot, handle: 'h2' }],
    });
  });

  it('knows neither epoch nor subscriptions', () => {
    const start = schemaSource.indexOf(
      '### Custom elements: experimental wire v1 ###',
    );
    expect(schemaSource.slice(start)).not.toMatch(/epoch/);
    expect(schemaSource).not.toMatch(
      /subscription_id|subscribe_custom_elements/,
    );
  });

  it('MANIFEST.sha256 lists every fixture with its hash', () => {
    const lines = readFileSync(resolve(FIXTURES_DIR, MANIFEST), 'utf8')
      .split('\n')
      .filter(line => line.length > 0);
    const listed = lines.map(line => {
      const match = /^([0-9a-f]{64}) {2}(\S+)$/.exec(line);
      if (!match) throw new Error(`bad manifest line: ${line}`);
      return { hash: match[1], name: match[2] as string };
    });
    expect(listed.map(entry => entry.name)).toStrictEqual(fixtureNames());
    for (const { hash, name } of listed) {
      const actual = createHash('sha256')
        .update(readFileSync(resolve(FIXTURES_DIR, name)))
        .digest('hex');
      expect({ name, hash: actual }).toStrictEqual({ name, hash });
    }
  });
});

describe('createWireValidator', () => {
  it('rejects an unknown method and an unknown event id', () => {
    expect(
      validator.validate({
        request: { method: 'adapty_ui_no_such_method' },
        response: { success: true },
      }),
    ).toEqual([expect.stringMatching(/unknown method/)]);
    expect(validator.validate({ id: 'no_such_event' })).toEqual([
      expect.stringMatching(/unknown event/),
    ]);
  });

  it('rejects a negative max_width', () => {
    const event = JSON.parse(
      JSON.stringify(loadFixture('event-first-offer.json')),
    ) as Json;
    const slots = asObject(event['snapshot'])['slots'] as Json[];
    asObject(slots[0]?.['offer'])['max_width'] = -1;
    expect(validator.validate(event).join('\n')).toMatch(/max_width/);
  });

  it('a reply is the list itself and gets the checks of a list', () => {
    const reply = asObject(loadFixture('get-list.json')); // parsed anew on every call
    const slots = asObject(asObject(reply['response'])['success'])[
      'slots'
    ] as Json[];
    slots.push({ ...(slots[0] as Json) });
    expect(validator.validate(reply).join('\n')).toMatch(
      /duplicate handle "h1"/,
    );
  });

  it('an additive slots field in the reply of another method is not a list', () => {
    expect(
      validator.validate({
        request: { method: 'get_server_refund_saver_settings' },
        response: {
          success: {
            collecting_refund_data_default: true,
            refund_preference: 'no_preference',
            slots: [{ handle: 'h1' }, { handle: 'h1' }],
          },
        },
      }),
    ).toStrictEqual([]);
  });

  describe('extension fields of an event', () => {
    const didAppear = {
      id: 'flow_view_did_appear',
      view: { id: 'v1', placement_id: 'p1', variation_id: 'x1' },
    };

    it('a snapshot field of another event is not a list', () => {
      expect(validator.validate(didAppear)).toStrictEqual([]);
      expect(
        validator.validate({
          ...didAppear,
          snapshot: { slots: [{ handle: 'h1' }, { handle: 'h1' }] },
        }),
      ).toStrictEqual([]);
    });

    it('a request field does not make an event a call', () => {
      const request = { method: 'adapty_ui_no_such_method' };
      expect(validator.validate({ ...didAppear, request })).toStrictEqual([]);
      // The event is still checked as an event
      expect(
        validator.validate({ id: didAppear.id, request }).join('\n'),
      ).toMatch(/^event .*view/);
    });

    it('a list event with a request field gets the checks of a list', () => {
      const event = asObject(
        loadFixture('event-duplicate-handle.invalid.json'),
      );
      expect(validator.validate({ ...event, request: {} }).join('\n')).toMatch(
        /duplicate handle "h1"/,
      );
    });
  });

  // validateDef runs the schema alone, without validateSlotSet.
  it.each<[string, Target]>([
    ['version', listOf],
    ['content_version', recordOf],
    ['token', offerOf],
    ['max_width', offerOf],
    ['rating', value => asObject(contextOf(value)['bindings'])],
  ])('the schema reports a non-finite %s', (field, target) => {
    const errors = validator.validateDef(
      'SlotSetV1',
      overflowAt(target, field),
    );
    expect(errors.join('\n')).toMatch(new RegExp(`/${field} must be `));
  });

  it('validates a single definition by name', () => {
    expect(
      validator.validateDef('SlotOfferV1', {
        token: 1,
        max_width: null,
        direction: 'rtl',
      }),
    ).toStrictEqual([]);
    expect(validator.validateDef('SlotAssetV1', 'oops').length).toBeGreaterThan(
      0,
    );
  });
});

describe('validateSlotSet', () => {
  const set = (): Def['SlotSetV1'] =>
    asObject(loadFixture('event-first-offer.json'))[
      'snapshot'
    ] as Def['SlotSetV1'];

  it('passes a valid set', () => {
    expect(validateSlotSet(set())).toStrictEqual([]);
  });

  it('reports a duplicate handle', () => {
    const value = set();
    const first = value.slots[0] as Def['SlotRecordV1'];
    value.slots.push({ ...first, custom_id: 'other' });
    expect(validateSlotSet(value)).toEqual([
      expect.stringMatching(/duplicate handle "h1"/),
    ]);
  });

  it.each(OVERFLOW_TARGETS)(
    'an unknown field with an overflow number on the %s is ignored',
    (_name, target) => {
      const value = overflowAt(target, 'future_field');
      expect(target(value)['future_field']).toBe(Infinity);
      expect(validateSlotSet(value)).toStrictEqual([]);
      expect(validator.validateDef('SlotSetV1', value)).toStrictEqual([]);
    },
  );
});

describe('generated wire types', () => {
  it('model the slot set, nullable offer and width, recursive bindings', () => {
    const empty: Def['SlotSetV1'] = { view_id: 'v', version: 1, slots: [] };
    const binding: Def['SlotJSON'] = { a: [1, null, { b: 'c' }], d: true };
    const asset: Def['SlotAssetV1'] = null;
    const offer: Def['SlotRecordV1']['offer'] = null;
    const unlimited: Def['SlotOfferV1'] = {
      token: 1,
      max_width: null,
      direction: 'ltr',
    };
    expect([empty, binding, asset, offer, unlimited]).toHaveLength(5);
  });
});

describe('SlotContextV1.strings semantics', () => {
  const block = schemaSource.slice(schemaSource.indexOf('  SlotContextV1:'));
  const stringsDescription =
    /strings:\s*\n\s*type: object\s*\n\s*description: "([^"]*)"/.exec(
      block,
    )?.[1];

  it('documents unresolved declared strings as empty and null as undeclared only', () => {
    expect(stringsDescription).toMatch(/unresolved.*empty string/i);
    expect(stringsDescription).toMatch(/null.*not declared/i);
    expect(stringsDescription).toMatch(/reserved.*native does not send/i);
  });
});
