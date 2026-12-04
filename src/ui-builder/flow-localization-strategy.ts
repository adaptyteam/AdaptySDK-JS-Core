import type {
  CreateFlowViewParamsInput,
  FlowCustomLocalizationResolver,
  FlowLocalizationResolver,
  FlowLocalizationStrategy,
} from './types';

const FLOW_LOCALIZATION_RESOLVERS = [
  'auto',
  'system',
  'legacy',
] as const satisfies readonly FlowLocalizationResolver[];

type AssertNever<T extends never> = T;
/**
 * Fails to compile when {@link FlowLocalizationResolver} gets a value missing
 * from `FLOW_LOCALIZATION_RESOLVERS`.
 *
 * @internal
 */
export type FlowLocalizationResolversListed = AssertNever<
  Exclude<
    FlowLocalizationResolver,
    (typeof FLOW_LOCALIZATION_RESOLVERS)[number]
  >
>;

const RESOLVERS_TEXT = FLOW_LOCALIZATION_RESOLVERS.map(r => `'${r}'`).join(
  ' | ',
);
const STRATEGY_SHAPE = `${RESOLVERS_TEXT} | { customResolver: (preferredLocales, source) => string | undefined; fallbackResolver?: ${RESOLVERS_TEXT} }`;

function isResolver(value: unknown): value is FlowLocalizationResolver {
  return (FLOW_LOCALIZATION_RESOLVERS as readonly unknown[]).includes(value);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function hasOwn(value: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function describe(value: unknown): string {
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'function') return 'a function';
  if (Array.isArray(value)) return 'an array';
  if (isObject(value)) return 'an object';
  return String(value);
}

type Reading<T> =
  | { problem: string; value?: undefined }
  | { problem?: undefined; value: T };

// Reads each field once and returns a fresh snapshot, so getters can't change the answer.
function readStrategy(
  strategy: unknown,
): Reading<FlowLocalizationStrategy | undefined> {
  if (strategy === undefined || isResolver(strategy)) {
    return { value: strategy };
  }
  const problem = (hint: string) => ({
    problem: `\`localizationStrategy\` must be ${STRATEGY_SHAPE}; got ${describe(strategy)}${hint}`,
  });

  if (typeof strategy === 'function') {
    return problem(': wrap it as `{ customResolver: fn }`');
  }
  if (!isObject(strategy) || Array.isArray(strategy)) {
    return problem('');
  }
  if ('resolver' in strategy) {
    return problem(': `resolver` was replaced by `fallbackResolver`');
  }
  const customResolver = strategy['customResolver'];
  if (typeof customResolver !== 'function') {
    return problem(
      `: \`customResolver\` must be a function, got ${describe(customResolver)}`,
    );
  }
  const fallbackResolver = strategy['fallbackResolver'];
  if (fallbackResolver !== undefined && !isResolver(fallbackResolver)) {
    return problem(
      `: \`fallbackResolver\` must be ${RESOLVERS_TEXT}, got ${describe(fallbackResolver)}`,
    );
  }
  return {
    value: {
      customResolver: customResolver as FlowCustomLocalizationResolver,
      ...(fallbackResolver !== undefined && { fallbackResolver }),
    },
  };
}

// Copies own indexed items: an iterator or an inherited index can't change the result.
function readPreferredLocales(locales: unknown): Reading<string[]> {
  const problem = (got: string) => ({
    problem: `\`preferredLocales\` must be an array of locale strings, e.g. ['en'] ([] uses the flow's default localization); got ${got}`,
  });

  if (!Array.isArray(locales)) {
    return problem(describe(locales));
  }
  const length = locales.length;
  const value: string[] = [];
  for (let i = 0; i < length; i++) {
    if (!Object.prototype.hasOwnProperty.call(locales, i)) {
      return problem(`a sparse array (no item at ${i})`);
    }
    const item: unknown = locales[i];
    if (typeof item !== 'string') {
      return problem(`${describe(item)} at ${i}`);
    }
    value.push(item);
  }
  return { value };
}

// Fields copied as is; localization fields and `android` are read separately.
const PLAIN_KEYS = [
  'customLayoutId',
  'prefetchProducts',
  'loadTimeoutMs',
  'customTags',
  'customTimers',
  'customAssets',
  'productPurchaseParams',
] as const satisfies readonly (keyof CreateFlowViewParamsInput)[];

/**
 * Validates flow view params coming from untyped JS and takes a plain snapshot
 * of the supported fields: each is read once, `preferredLocales` and
 * `localizationStrategy` are fresh validated copies, unknown fields and the
 * removed `locale` are never read. A supported option that is an own key keeps
 * its value even when it is `undefined`, and `android` becomes a fresh copy, so
 * spreading the snapshot over defaults works like spreading the input.
 * Never throws.
 *
 * @returns a human-readable problem, or the snapshot.
 * @internal
 */
export function readFlowViewParams(
  params: unknown,
):
  | { problem: string; params?: undefined }
  | { problem?: undefined; params: CreateFlowViewParamsInput } {
  try {
    if (!isObject(params)) {
      return {
        problem: `flow view params must be an object with \`preferredLocales\`; got ${describe(params)}`,
      };
    }
    const locales = readPreferredLocales(params['preferredLocales']);
    if (locales.problem !== undefined) return { problem: locales.problem };
    const strategy = readStrategy(params['localizationStrategy']);
    if (strategy.problem !== undefined) return { problem: strategy.problem };

    // Own data properties under known keys only: no `__proto__` setter, no unknown reads
    const snapshot: Record<string, unknown> = {
      preferredLocales: locales.value,
    };
    if (strategy.value !== undefined) {
      snapshot['localizationStrategy'] = strategy.value;
    }
    // An own key set to `undefined` is kept, so it still overrides SDK defaults
    for (const key of PLAIN_KEYS) {
      const value = params[key];
      if (value !== undefined || hasOwn(params, key)) snapshot[key] = value;
    }
    const android = params['android'];
    if (isObject(android)) {
      const copy: Record<string, unknown> = {};
      const enableSafeArea = android['enableSafeArea'];
      if (enableSafeArea !== undefined || hasOwn(android, 'enableSafeArea')) {
        copy['enableSafeArea'] = enableSafeArea;
      }
      snapshot['android'] = copy;
    } else if (android !== undefined || hasOwn(params, 'android')) {
      snapshot['android'] = android;
    }
    return { params: snapshot as unknown as CreateFlowViewParamsInput };
  } catch (error) {
    return {
      problem: `flow view params could not be read: ${describe(error instanceof Error ? error.message : error)}`,
    };
  }
}

/**
 * Validates flow view params coming from untyped JS.
 *
 * @returns a human-readable problem with `preferredLocales` or
 * `localizationStrategy`, or `undefined` when they are valid. Never throws.
 * @internal
 */
export function getFlowViewParamsProblem(params: unknown): string | undefined {
  return readFlowViewParams(params).problem;
}

/**
 * @returns the custom resolver of a valid strategy, or `undefined` for a
 * built-in or invalid one. Never throws.
 * @internal
 */
export function getFlowCustomLocalizationResolver(
  strategy: unknown,
): FlowCustomLocalizationResolver | undefined {
  try {
    const result = readStrategy(strategy);
    return isObject(result.value) ? result.value.customResolver : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Whether untyped JS still passes the removed `locale` param (`null` counts).
 * Never throws.
 * @internal
 */
export function hasRemovedFlowLocale(params: unknown): boolean {
  try {
    return isObject(params) && params['locale'] !== undefined;
  } catch {
    return false;
  }
}
