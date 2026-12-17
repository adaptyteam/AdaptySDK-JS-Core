import type {
  FLOW_ASK_LOCALIZATION_EVENT_ID,
  FlowEventIdType,
} from './flow-events';
import type { GlobalEventIdType } from './bridge';
import type { OnboardingEventIdType } from './onboarding-events';

/**
 * Every event native sends to JS; types the SDKs' internal subscribe helpers.
 * @internal
 */
export type NativeEventIdType =
  | GlobalEventIdType
  | FlowEventIdType
  | OnboardingEventIdType
  | typeof FLOW_ASK_LOCALIZATION_EVENT_ID;
