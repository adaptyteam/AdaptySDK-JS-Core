import {
  getFlowCustomLocalizationResolver,
  getFlowViewParamsProblem,
  hasRemovedFlowLocale,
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

  it.each([undefined, null, 'en', 42])('reports non-object params %p', p => {
    expect(getFlowViewParamsProblem(p)).toEqual(expect.any(String));
  });

  it('ignores the removed locale key', () => {
    expect(
      getFlowViewParamsProblem({ preferredLocales: [], locale: 'en' }),
    ).toBeUndefined();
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
