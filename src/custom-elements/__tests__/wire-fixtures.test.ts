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
  'subscribe-no-host.json',
  'event-first-offer.json',
  'event-epoch-replaced.json',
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
  'unsubscribe.json',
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

  it('a surrender carries only the slot key and replies true', () => {
    const fixture = asObject(loadFixture('surrender.json'));
    expect(Object.keys(asObject(fixture['request'])).sort()).toStrictEqual([
      'epoch',
      'handle',
      'method',
      'view_id',
    ]);
    expect(fixture['response']).toStrictEqual({ success: true });
  });

  it('the schema has only the fields of the minimal contract', () => {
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

  it('subscribe-no-host answers epoch null, version 0, no slots', () => {
    const fixture = asObject(loadFixture('subscribe-no-host.json'));
    const success = asObject(asObject(fixture['response'])['success']);
    expect(success['snapshot']).toStrictEqual({
      view_id: 'v1',
      epoch: null,
      version: 0,
      slots: [],
    });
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

  it('rejects a no-host snapshot that carries slots', () => {
    const event = JSON.parse(
      JSON.stringify(loadFixture('event-first-offer.json')),
    ) as Json;
    asObject(event['snapshot'])['epoch'] = null;
    expect(validator.validate(event).length).toBeGreaterThan(0);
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

  it('reports a non-finite number with its path', () => {
    const value = set();
    const first = value.slots[0] as Def['SlotRecordV1'];
    first.context.bindings['rating'] = Number.NaN;
    if (first.offer) first.offer.max_width = Number.POSITIVE_INFINITY;
    const errors = validateSlotSet(value);
    expect(errors).toHaveLength(2);
    expect(errors.join('\n')).toMatch(
      /slots\/0\/context\/bindings\/rating must be a finite number/,
    );
    expect(errors.join('\n')).toMatch(
      /slots\/0\/offer\/max_width must be a finite number/,
    );
  });
});

describe('generated wire types', () => {
  it('model nullable epoch, nullable offer and width, recursive bindings', () => {
    const noHost: Def['SlotSetV1'] = {
      view_id: 'v',
      epoch: null,
      version: 0,
      slots: [],
    };
    const binding: Def['SlotJSON'] = { a: [1, null, { b: 'c' }], d: true };
    const asset: Def['SlotAssetV1'] = null;
    const offer: Def['SlotRecordV1']['offer'] = null;
    const unlimited: Def['SlotOfferV1'] = {
      token: 1,
      max_width: null,
      direction: 'ltr',
    };
    // @ts-expect-error epoch is an integer on the wire, not an opaque string
    const badEpoch: Def['SlotSetV1']['epoch'] = 'A';
    expect([noHost, binding, asset, offer, unlimited, badEpoch]).toHaveLength(
      6,
    );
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

  it('SlotSetV1 states that a forgotten view restarts at null and the first reply is the baseline', () => {
    const start = schemaSource.indexOf('  SlotSetV1:');
    const text = schemaSource.slice(
      start,
      schemaSource.indexOf('required: [view_id', start),
    );
    expect(text).not.toMatch(/never returns to null/);
    expect(text).toMatch(/forgotten.*restarts at null/s);
    expect(text).toMatch(/first reply.*baseline/s);
  });
});
