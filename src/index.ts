/**
 * @adapty/core - Platform-agnostic core for Adapty SDKs
 *
 * This is the main entry point for the library.
 * Add your exports here as you develop the SDK.
 */

export type {
  IPlatformAdapter,
  ISdkMetadataAdapter,
  ILoggerAdapter,
  ILogContext,
  ILogScope,
  LogArgs,
  LogTrace,
  PlatformOS,
  ScopeArgs,
} from './adapters/interfaces';

export {
  DefaultPlatformAdapter,
  DefaultSdkMetadataAdapter,
  DefaultLoggerAdapter,
} from './adapters/defaults';

export { Log, LogContext, LogScope, consoleLogSink } from './logger';
export type { LogSink, LoggerConfig, LogEvent } from './logger';

export { AdaptyError } from './adapty-error';
export type { AdaptyErrorInput } from './adapty-error';
export { CoderFactory } from './coders/factory';
export type { CreateFlowViewParamsEncodeOptions } from './coders/adapty-ui-create-flow-view-params';
export type { CoderDependencies } from './coders/factory';
export type { Converter } from './coders/types';
export type { ErrorConverter } from './coders/error-coder';

// Mass re-export all types from types folder
export * from './types/index';
export * from './types/inputs';
export * from './types/error';
export * from './types/bridge';
export * from './types/flow-events';
export * from './types/onboarding-events';
export * from './types/native-events';
export type {
  AdaptyFlowMessage,
  AdaptyFlowMessageValue,
} from './types/flow-message';

export type { components } from './types/api';

// Custom elements wire v1 (experimental)
export type * from './custom-elements/types';
export { validateSlotSet } from './custom-elements/validate-slot-set';

// UI event mappings
export * from '@/ui-builder/flow-event-mapping';
export * from '@/ui-builder/onboarding-event-mapping';
export * from '@/ui-builder/types';

// Parse functions (accept CoderFactory as first parameter)
export {
  parseMethodResult,
  parseCommonEvent,
  type AdaptyType,
} from './coders/parse';
export {
  parseFlowEvent,
  parseFlowLocalizationEvent,
} from './coders/parse-flow';
export {
  FlowLocalizationResolverRegistry,
  type FlowLocalizationResolution,
} from '@/ui-builder/flow-localization-resolver-registry';
export {
  getFlowViewParamsProblem,
  getFlowCustomLocalizationResolver,
} from '@/ui-builder/flow-localization-strategy';
export { parseOnboardingEvent } from './coders/parse-onboarding';

export { generateId } from './utils/generate-id';
export { filterUndefined } from './utils/compact-object';
export { mapValues } from './utils/map-values';
export { mergeOptions } from './utils/merge-options';
export { withErrorContext } from './utils/with-error-context';
