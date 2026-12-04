import {
  getFlowCustomLocalizationResolver,
  getFlowViewParamsProblem,
  hasRemovedFlowLocale,
  readFlowViewParams,
} from './flow-localization-strategy';
import type {
  CreateFlowViewParamsInput,
  FlowCustomLocalizationResolver,
  FlowLocalizationStrategy,
} from './types';

// Type-level checks: verified by `yarn tsc`.
const resolverFn: FlowCustomLocalizationResolver = (preferred, source) =>
  preferred.find(locale => source.locales.includes(locale));
const earlyReturn: FlowCustomLocalizationResolver = preferred => {
  if (preferred.length === 0) return;
  return preferred[0];
};
const withEmptyLocales: CreateFlowViewParamsInput = { preferredLocales: [] };
const strategies: FlowLocalizationStrategy[] = [
  'auto',
  'system',
  'legacy',
  { customResolver: resolverFn },
  { customResolver: earlyReturn, fallbackResolver: 'legacy' },
];

// @ts-expect-error customResolver is required in the object form
const emptyStrategy: FlowLocalizationStrategy = {};
// @ts-expect-error fallbackResolver alone is not a strategy
const fallbackOnly: FlowLocalizationStrategy = { fallbackResolver: 'legacy' };
const oldShape: FlowLocalizationStrategy = {
  // @ts-expect-error `resolver` was replaced by `fallbackResolver`
  resolver: 'system',
  customResolver: resolverFn,
};
// @ts-expect-error not a built-in resolver
const customString: FlowLocalizationStrategy = 'custom';
// @ts-expect-error the resolver is synchronous
const asyncResolver: FlowCustomLocalizationResolver = async () => 'en';
// @ts-expect-error null is not an answer
const nullResolver: FlowCustomLocalizationResolver = () => null;
// @ts-expect-error a block body must return
const noReturn: FlowCustomLocalizationResolver = () => {};
// @ts-expect-error preferredLocales is required
const noLocales: CreateFlowViewParamsInput = {};
const withLocale: CreateFlowViewParamsInput = {
  preferredLocales: [],
  // @ts-expect-error locale was removed
  locale: 'en',
};

const fn = () => 'en';

describe('getFlowViewParamsProblem', () => {
  it('type checks', () => {
    expect([withEmptyLocales, strategies]).toHaveLength(2);
    expect([
      emptyStrategy,
      fallbackOnly,
      oldShape,
      customString,
      asyncResolver,
      nullResolver,
      noReturn,
      noLocales,
      withLocale,
    ]).toHaveLength(9);
  });

  it.each<[string, unknown]>([
    ['no strategy', undefined],
    ['auto', 'auto'],
    ['system', 'system'],
    ['legacy', 'legacy'],
    ['custom', { customResolver: fn }],
    [
      'custom with fallback',
      { customResolver: fn, fallbackResolver: 'legacy' },
    ],
    [
      'custom with undefined fallback',
      { customResolver: fn, fallbackResolver: undefined },
    ],
  ])('accepts %s', (_name, localizationStrategy) => {
    expect(
      getFlowViewParamsProblem({ preferredLocales: [], localizationStrategy }),
    ).toBeUndefined();
    expect(
      getFlowViewParamsProblem({
        preferredLocales: ['pt-BR', 'en'],
        localizationStrategy,
      }),
    ).toBeUndefined();
  });

  it.each<[string, unknown]>([
    ['a misspelled resolver', 'sytem'],
    ['custom string', 'custom'],
    ['an empty object', {}],
    ['fallbackResolver alone', { fallbackResolver: 'legacy' }],
    ['a null customResolver', { customResolver: null }],
    ['an invalid fallback', { customResolver: fn, fallbackResolver: 'x' }],
    ['the old shape', { resolver: 'system' }],
    [
      'the old shape with a resolver',
      { resolver: 'system', customResolver: fn },
    ],
    [
      'the old shape with an undefined resolver',
      { resolver: undefined, customResolver: fn },
    ],
    ['a bare function', fn],
    ['a number', 42],
    ['null', null],
    ['an array', []],
  ])('reports %s as a localizationStrategy problem', (_name, strategy) => {
    const problem = getFlowViewParamsProblem({
      preferredLocales: [],
      localizationStrategy: strategy,
    });
    expect(problem).toContain('localizationStrategy');
    expect(problem).toContain('customResolver');
  });

  it.each<[string, unknown]>([
    ['missing', undefined],
    ['a string', 'en'],
    ['null', null],
    ['a non-string item', [1]],
    // eslint-disable-next-line no-sparse-arrays
    ['a sparse array', [, 'en']],
  ])('reports preferredLocales being %s', (_name, preferredLocales) => {
    const params = preferredLocales === undefined ? {} : { preferredLocales };
    expect(getFlowViewParamsProblem(params)).toContain('preferredLocales');
  });

  it('reports a hole masked by an inherited index', () => {
    const proto = Object.create(Array.prototype) as Record<number, string>;
    proto[1] = 'de';
    // eslint-disable-next-line no-sparse-arrays
    const preferredLocales = ['en', , 'fr'];
    Object.setPrototypeOf(preferredLocales, proto);

    expect(getFlowViewParamsProblem({ preferredLocales })).toContain('sparse');
  });

  it.each([undefined, null, 'en', 42])('reports non-object params %p', p => {
    expect(getFlowViewParamsProblem(p)).toEqual(expect.any(String));
  });

  it('ignores the removed locale key', () => {
    expect(
      getFlowViewParamsProblem({ preferredLocales: [], locale: 'en' }),
    ).toBeUndefined();
  });

  it('never throws on hostile input', () => {
    const hostile = {
      get preferredLocales(): string[] {
        throw new Error('boom');
      },
    };
    expect(getFlowViewParamsProblem(hostile)).toEqual(expect.any(String));
  });
});

describe('getFlowCustomLocalizationResolver', () => {
  it('returns the function of a valid custom strategy', () => {
    expect(getFlowCustomLocalizationResolver({ customResolver: fn })).toBe(fn);
    expect(
      getFlowCustomLocalizationResolver({
        customResolver: fn,
        fallbackResolver: 'system',
      }),
    ).toBe(fn);
  });

  it.each<unknown>([
    undefined,
    null,
    'auto',
    fn,
    {},
    { customResolver: null },
    { customResolver: fn, fallbackResolver: 'x' },
    { resolver: 'system', customResolver: fn },
    { resolver: undefined, customResolver: fn },
  ])('returns undefined for %p', strategy => {
    expect(getFlowCustomLocalizationResolver(strategy)).toBeUndefined();
  });

  it('never throws', () => {
    const hostile = {
      get customResolver(): never {
        throw new Error('boom');
      },
    };
    expect(getFlowCustomLocalizationResolver(hostile)).toBeUndefined();
  });
});

describe('hasRemovedFlowLocale', () => {
  it.each<[unknown, boolean]>([
    [{ locale: 'en' }, true],
    [{ locale: null }, true],
    [{ locale: '' }, true],
    [{ locale: undefined }, false],
    [{ preferredLocales: [] }, false],
    [undefined, false],
    [null, false],
    ['locale', false],
  ])('%p → %p', (params, expected) => {
    expect(hasRemovedFlowLocale(params)).toBe(expected);
  });
});

describe('readFlowViewParams', () => {
  it('reads every field once into a plain snapshot without locale', () => {
    const reads: Record<string, number> = {};
    const field = <T>(name: string, value: T) => ({
      enumerable: true,
      get: () => {
        reads[name] = (reads[name] ?? 0) + 1;
        return value;
      },
    });
    const strategy = Object.defineProperties(
      {},
      {
        customResolver: field('customResolver', fn),
        fallbackResolver: field('fallbackResolver', 'legacy'),
      },
    );
    const params = Object.defineProperties(
      {},
      {
        preferredLocales: field('preferredLocales', ['en']),
        localizationStrategy: field('localizationStrategy', strategy),
        locale: field('locale', 1n),
        customTags: field('customTags', { a: 'b' }),
      },
    );

    const result = readFlowViewParams(params);

    expect(result).toStrictEqual({
      params: {
        preferredLocales: ['en'],
        localizationStrategy: {
          customResolver: fn,
          fallbackResolver: 'legacy',
        },
        customTags: { a: 'b' },
      },
    });
    expect(reads).toStrictEqual({
      preferredLocales: 1,
      localizationStrategy: 1,
      customResolver: 1,
      fallbackResolver: 1,
      customTags: 1,
    });
  });

  it('copies own indexed items, not the iterator', () => {
    const preferredLocales = ['en'];
    Object.defineProperty(preferredLocales, Symbol.iterator, {
      value: function* () {
        yield 1;
      },
    });

    expect(readFlowViewParams({ preferredLocales }).params).toStrictEqual({
      preferredLocales: ['en'],
    });
  });

  it('reports a throwing getter instead of throwing', () => {
    const params = {
      preferredLocales: [],
      get localizationStrategy(): never {
        throw new Error('boom');
      },
    };

    expect(readFlowViewParams(params).problem).toContain('boom');
  });

  it('ignores an own __proto__ key instead of inheriting a strategy from it', () => {
    const params: unknown = JSON.parse(
      '{"preferredLocales":[],"__proto__":{"localizationStrategy":"typo"}}',
    );

    const result = readFlowViewParams(params);

    expect(result).toStrictEqual({ params: { preferredLocales: [] } });
    expect(Object.getPrototypeOf(result.params)).toBe(Object.prototype);
    expect(result.params?.localizationStrategy).toBeUndefined();
  });

  it('still rejects an own invalid strategy next to an own __proto__ key', () => {
    const params: unknown = JSON.parse(
      '{"preferredLocales":[],"localizationStrategy":"typo","__proto__":{}}',
    );

    expect(readFlowViewParams(params).problem).toContain('"typo"');
  });

  it('snapshots only supported fields and never reads unknown ones', () => {
    const params = {
      preferredLocales: ['en'],
      customLayoutId: 'tablet',
      get unknown(): never {
        throw new Error('unknown read');
      },
    };

    expect(readFlowViewParams(params)).toStrictEqual({
      params: { preferredLocales: ['en'], customLayoutId: 'tablet' },
    });
  });

  it('keeps own supported options set to undefined and an empty android', () => {
    const result = readFlowViewParams({
      preferredLocales: [],
      prefetchProducts: undefined,
      customLayoutId: undefined,
      android: {},
    });

    expect(result.params).toStrictEqual({
      preferredLocales: [],
      prefetchProducts: undefined,
      customLayoutId: undefined,
      android: {},
    });
    expect(Object.keys(result.params ?? {}).sort()).toStrictEqual([
      'android',
      'customLayoutId',
      'preferredLocales',
      'prefetchProducts',
    ]);
    // Merged like the previous spread: explicit options win over defaults
    expect({
      prefetchProducts: true,
      android: { enableSafeArea: false },
      ...result.params,
    }).toMatchObject({ prefetchProducts: undefined, android: {} });
  });

  it('keeps own android values as is and its own undefined enableSafeArea', () => {
    expect(
      readFlowViewParams({ preferredLocales: [], android: undefined }).params,
    ).toStrictEqual({ preferredLocales: [], android: undefined });
    expect(
      readFlowViewParams({
        preferredLocales: [],
        android: { enableSafeArea: undefined, extra: 1 },
      }).params,
    ).toStrictEqual({
      preferredLocales: [],
      android: { enableSafeArea: undefined },
    });
  });

  it('reads android and its enableSafeArea once', () => {
    let androidReads = 0;
    let safeAreaReads = 0;
    const android = {
      get enableSafeArea() {
        safeAreaReads++;
        return true;
      },
    };
    const params = {
      preferredLocales: [],
      get android() {
        androidReads++;
        return android;
      },
    };

    expect(readFlowViewParams(params).params).toStrictEqual({
      preferredLocales: [],
      android: { enableSafeArea: true },
    });
    expect([androidReads, safeAreaReads]).toStrictEqual([1, 1]);
  });

  it('omits supported options that are not own properties', () => {
    expect(readFlowViewParams({ preferredLocales: [] }).params).toStrictEqual({
      preferredLocales: [],
    });
  });

  it('reports invalid params', () => {
    expect(readFlowViewParams({ preferredLocales: 'en' })).toStrictEqual({
      problem: expect.stringContaining('preferredLocales'),
    });
  });
});
