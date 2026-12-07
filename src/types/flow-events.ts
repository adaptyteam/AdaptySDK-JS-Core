import { AdaptyError } from '@/adapty-error';
// CreateFlowViewParamsInput is imported for JSDoc {@link} references only.
import type {
  CreateFlowViewParamsInput,
  FlowLocalizationSource,
} from '@/ui-builder/types';
import type { Event } from './schema';
import type {
  AdaptyPaywallProduct,
  AdaptyProfile,
  AdaptyPurchaseResult,
  WebPresentation,
} from '@/types';

// Flow Event IDs
export const FlowEventId = {
  DidAppear: 'flow_view_did_appear',
  DidDisappear: 'flow_view_did_disappear',
  DidPerformAction: 'flow_view_did_perform_action',
  DidSelectProduct: 'flow_view_did_select_product',
  DidStartPurchase: 'flow_view_did_start_purchase',
  DidFinishPurchase: 'flow_view_did_finish_purchase',
  DidFailPurchase: 'flow_view_did_fail_purchase',
  DidStartRestore: 'flow_view_did_start_restore',
  DidFinishRestore: 'flow_view_did_finish_restore',
  DidFailRestore: 'flow_view_did_fail_restore',
  DidReceiveError: 'flow_view_did_receive_error',
  DidFailLoadingProducts: 'flow_view_did_fail_loading_products',
  DidFinishWebPaymentNavigation: 'flow_view_did_finish_web_payment_navigation',
  DidRequestAppReview: 'flow_view_did_request_app_review',
  DidReceiveAnalyticEvent: 'flow_view_did_receive_analytic_event',
  DidAskPermission: 'flow_view_did_ask_permission',
  ObserverDidInitiatePurchase: 'flow_view_observer_did_initiate_purchase',
  ObserverDidInitiateRestore: 'flow_view_observer_did_initiate_restore',
} as const;

export type FlowEventIdType = (typeof FlowEventId)[keyof typeof FlowEventId];

/**
 * Permission identifier a flow view asks the host app to request.
 *
 * The literals below are the known cross-platform set; any string is valid —
 * unknown or platform-specific ids (e.g. Android `'phone'`, `'sms'`) and future
 * values pass through unchanged. The `(string & {})` keeps the known values as
 * autocomplete hints while still accepting arbitrary strings.
 */
export type AdaptyPermission =
  | 'push'
  | 'camera'
  | 'microphone'
  | 'location_when_use'
  | 'location_always'
  | 'location_full_accuracy'
  | 'photos'
  | 'contacts'
  | 'tracking'
  | 'calendar'
  | 'bluetooth'
  | 'motion'
  | 'reminders'
  | 'speech'
  | 'media_library'
  | 'local_network'
  | 'focus_status'
  | 'homekit'
  | 'health'
  | 'siri'
  | 'music'
  | (string & {});

// Event View
export interface FlowEventView {
  /**
   * The internal identifier of the presented view instance.
   *
   * @remarks
   * It does not correspond to anything in your dashboard.
   */
  id: string;
  /**
   * The placement this flow was fetched for.
   */
  placementId: string;
  /**
   * The variation the flow resolved to, for A/B test attribution.
   */
  variationId: string;
  /**
   * The localization the view was actually built with.
   *
   * @remarks
   * Chosen from the requested locales by the localization strategy, so it may
   * differ from all of them.
   *
   * @see {@link CreateFlowViewParamsInput.preferredLocales} — the locales
   * requested when the view was created.
   */
  locale?: string;
}

// Base Event
interface BaseFlowEvent {
  id: FlowEventIdType;
  view: FlowEventView;
}

// Event Types
export interface FlowDidAppearEvent extends BaseFlowEvent {
  id: typeof FlowEventId.DidAppear;
}

export interface FlowDidDisappearEvent extends BaseFlowEvent {
  id: typeof FlowEventId.DidDisappear;
}

export type FlowUserAction =
  | { type: 'close' }
  | { type: 'system_back' }
  | { type: 'open_url'; value: string; openIn: WebPresentation }
  | { type: 'custom'; value: string; args: Record<string, unknown> };

export interface FlowDidPerformActionEvent extends BaseFlowEvent {
  id: typeof FlowEventId.DidPerformAction;
  action: FlowUserAction;
}

export interface FlowDidSelectProductEvent extends BaseFlowEvent {
  id: typeof FlowEventId.DidSelectProduct;
  productId: string;
}

export interface FlowDidStartPurchaseEvent extends BaseFlowEvent {
  id: typeof FlowEventId.DidStartPurchase;
  product: AdaptyPaywallProduct;
}

export interface FlowDidFinishPurchaseEvent extends BaseFlowEvent {
  id: typeof FlowEventId.DidFinishPurchase;
  purchaseResult: AdaptyPurchaseResult;
  product: AdaptyPaywallProduct;
}

export interface FlowDidFailPurchaseEvent extends BaseFlowEvent {
  id: typeof FlowEventId.DidFailPurchase;
  error: AdaptyError;
  product: AdaptyPaywallProduct;
}

export interface FlowDidStartRestoreEvent extends BaseFlowEvent {
  id: typeof FlowEventId.DidStartRestore;
}

export interface FlowDidFinishRestoreEvent extends BaseFlowEvent {
  id: typeof FlowEventId.DidFinishRestore;
  profile: AdaptyProfile;
}

export interface FlowDidFailRestoreEvent extends BaseFlowEvent {
  id: typeof FlowEventId.DidFailRestore;
  error: AdaptyError;
}

export interface FlowDidReceiveErrorEvent extends BaseFlowEvent {
  id: typeof FlowEventId.DidReceiveError;
  error: AdaptyError;
}

export interface FlowDidFailLoadingProductsEvent extends BaseFlowEvent {
  id: typeof FlowEventId.DidFailLoadingProducts;
  error: AdaptyError;
}

export interface FlowDidFinishWebPaymentNavigationEvent extends BaseFlowEvent {
  id: typeof FlowEventId.DidFinishWebPaymentNavigation;
  product?: AdaptyPaywallProduct;
  error?: AdaptyError;
}

export interface FlowDidRequestAppReviewEvent extends BaseFlowEvent {
  id: typeof FlowEventId.DidRequestAppReview;
}

export interface FlowDidReceiveAnalyticEvent extends BaseFlowEvent {
  id: typeof FlowEventId.DidReceiveAnalyticEvent;
  name: string;
  params: Record<string, unknown>;
}

export interface FlowDidAskPermissionEvent extends BaseFlowEvent {
  id: typeof FlowEventId.DidAskPermission;
  /** Correlation id — sent back to native in the response. SDK-internal. */
  eventId: string;
  /** Permission identifier the flow view asks the host to request. */
  permission: AdaptyPermission;
  /** Arbitrary string key/value args attached by the dashboard. */
  customArgs: Record<string, string>;
}

export interface FlowObserverDidInitiatePurchaseEvent extends BaseFlowEvent {
  id: typeof FlowEventId.ObserverDidInitiatePurchase;
  /** Correlation id — sent back to native in the reply. SDK-internal. */
  eventId: string;
  /** Product the user initiated the purchase for. */
  product: AdaptyPaywallProduct;
}

export interface FlowObserverDidInitiateRestoreEvent extends BaseFlowEvent {
  id: typeof FlowEventId.ObserverDidInitiateRestore;
  /** Correlation id — sent back to native in the reply. SDK-internal. */
  eventId: string;
}

/**
 * Wire id of the event a flow view sends to ask a custom localization resolver.
 *
 * @remarks
 * Not a {@link FlowEventId}: it is sent while the flow view is being created,
 * before the view exists, so it carries no view and is not routed to the view's
 * handlers. Parse it with `parseFlowLocalizationEvent` and answer it with
 * `flow_view_did_answer_localization`.
 */
export const FLOW_ASK_LOCALIZATION_EVENT_ID: Event['FlowViewEvent.DidAskLocalization']['id'] =
  'flow_view_did_ask_localization';

/**
 * A flow view asks the custom localization resolver `resolverId` to choose
 * a localization.
 */
export interface FlowDidAskLocalizationEvent {
  id: typeof FLOW_ASK_LOCALIZATION_EVENT_ID;
  /** Correlation id — sent back to native in the answer. SDK-internal. */
  eventId: string;
  /** Id of the custom resolver, as registered in `FlowLocalizationResolverRegistry`. */
  resolverId: string;
  /** The preferred locales of the create request, in order of preference. */
  preferredLocales: string[];
  /** The localizations the flow has. */
  source: FlowLocalizationSource;
}

export type ParsedFlowEvent =
  | FlowDidAppearEvent
  | FlowDidDisappearEvent
  | FlowDidPerformActionEvent
  | FlowDidSelectProductEvent
  | FlowDidStartPurchaseEvent
  | FlowDidFinishPurchaseEvent
  | FlowDidFailPurchaseEvent
  | FlowDidStartRestoreEvent
  | FlowDidFinishRestoreEvent
  | FlowDidFailRestoreEvent
  | FlowDidReceiveErrorEvent
  | FlowDidFailLoadingProductsEvent
  | FlowDidFinishWebPaymentNavigationEvent
  | FlowDidRequestAppReviewEvent
  | FlowDidReceiveAnalyticEvent
  | FlowDidAskPermissionEvent
  | FlowObserverDidInitiatePurchaseEvent
  | FlowObserverDidInitiateRestoreEvent;
