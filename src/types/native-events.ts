import type {
  FLOW_ASK_LOCALIZATION_EVENT_ID,
  FlowEventIdType,
} from './flow-events';
import type { GlobalEventIdType } from './bridge';
import type { OnboardingEventIdType } from './onboarding-events';
import type { Event } from './schema';

/**
 * Wire id of the custom elements slot-set event (wire v1, experimental).
 * Wrapper-internal: not a flow view callback, so not a {@link FlowEventIdType}.
 * @internal
 */
export const FLOW_CUSTOM_ELEMENTS_CHANGED_EVENT_ID: Event['FlowViewEvent.CustomElementsChanged']['id'] =
  'flow_view_custom_elements_changed';

/**
 * Every event native sends to JS; types the SDKs' internal subscribe helpers.
 * @internal
 */
export type NativeEventIdType =
  | GlobalEventIdType
  | FlowEventIdType
  | OnboardingEventIdType
  | typeof FLOW_ASK_LOCALIZATION_EVENT_ID
  | typeof FLOW_CUSTOM_ELEMENTS_CHANGED_EVENT_ID;
