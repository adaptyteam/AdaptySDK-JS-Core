import type {
  FlowCustomLocalizationResolver,
  FlowLocalizationResolver,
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

function describe(value: unknown): string {
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'function') return 'a function';
  if (Array.isArray(value)) return 'an array';
  if (isObject(value)) return 'an object';
  return String(value);
}

function getStrategyProblem(strategy: unknown): string | undefined {
  if (strategy === undefined || isResolver(strategy)) return undefined;
  const problem = (hint: string) =>
    `\`localizationStrategy\` must be ${STRATEGY_SHAPE}; got ${describe(strategy)}${hint}`;

  if (typeof strategy === 'function') {
    return problem(': wrap it as `{ customResolver: fn }`');
  }
  if (!isObject(strategy) || Array.isArray(strategy)) {
    return problem('');
  }
  if ('resolver' in strategy) {
    return problem(': `resolver` was replaced by `fallbackResolver`');
  }
  const { customResolver, fallbackResolver } = strategy;
  if (typeof customResolver !== 'function') {
    return problem(
      `: \`customResolver\` must be a function, got ${describe(customResolver)}`,
    );
  }
  if (fallbackResolver !== undefined && !isResolver(fallbackResolver)) {
    return problem(
      `: \`fallbackResolver\` must be ${RESOLVERS_TEXT}, got ${describe(fallbackResolver)}`,
    );
  }
  return undefined;
}

function getPreferredLocalesProblem(locales: unknown): string | undefined {
  const problem = (got: string) =>
    `\`preferredLocales\` must be an array of locale strings, e.g. ['en'] ([] uses the flow's default localization); got ${got}`;

  if (!Array.isArray(locales)) return problem(describe(locales));
  const index = locales.findIndex(item => typeof item !== 'string');
  return index === -1
    ? undefined
    : problem(`${describe(locales[index])} at ${index}`);
}

// Shape check only: serializability and cycles are documented, not checked.
function getStartPayloadProblem(value: unknown): string | undefined {
  if (value === undefined || (isObject(value) && !Array.isArray(value))) {
    return undefined;
  }
  return `\`startPayload\` must be an object; got ${describe(value)}`;
}

/**
 * Validates `preferredLocales`, `localizationStrategy` and `startPayload` of
 * flow view params coming from untyped JS.
 *
 * @returns a human-readable problem, or `undefined` when they are valid.
 * @internal
 */
export function getFlowViewParamsProblem(params: unknown): string | undefined {
  if (!isObject(params)) {
    return `flow view params must be an object with \`preferredLocales\`; got ${describe(params)}`;
  }
  return (
    getPreferredLocalesProblem(params['preferredLocales']) ??
    getStrategyProblem(params['localizationStrategy']) ??
    getStartPayloadProblem(params['startPayload'])
  );
}

/**
 * @returns the custom resolver of a valid strategy, or `undefined` for a
 * built-in or invalid one.
 * @internal
 */
export function getFlowCustomLocalizationResolver(
  strategy: unknown,
): FlowCustomLocalizationResolver | undefined {
  if (!isObject(strategy) || getStrategyProblem(strategy) !== undefined) {
    return undefined;
  }
  return strategy['customResolver'] as FlowCustomLocalizationResolver;
}
