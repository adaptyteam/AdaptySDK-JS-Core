import { AdaptyError } from '@/adapty-error';
import {
  AdaptyPaywallProduct,
  AdaptyProductIdentifier,
  AdaptyProfile,
  AdaptyPurchaseResult,
  WebPresentation,
} from '@/types';
import { FileLocation, MakePurchaseParamsInput } from '@/types/inputs';
import type { AdaptyPermission, FlowEventView } from '@/types/flow-events';
import type { Def } from '@/types/schema';

/**
 * @internal
 */
export type ArgType<T> = T extends () => unknown
  ? void
  : T extends (arg: infer U) => unknown
    ? U
    : void;

/**
 * EventHandler callback should not return a promise,
 * because using `await` may postpone closing a flow view.
 *
 * We don't want to block the UI thread.
 */
export type EventHandlerResult = boolean | void;

/**
 * Purchase parameters keyed by AdaptyProductIdentifier objects
 */
export type ProductPurchaseParams = Array<{
  productId: AdaptyProductIdentifier;
  params: MakePurchaseParamsInput;
}>;

/**
 * Result of an OS permission request, returned to native by the SDK.
 */
export type FlowPermissionStatus = 'granted' | 'denied';

export interface FlowPermissionResponse {
  status: FlowPermissionStatus;
  /** Optional human-readable detail (e.g. the OS status string). */
  detail?: string;
}

/**
 * A built-in way of choosing a flow localization from the preferred locales.
 *
 * - `'auto'` — `'legacy'` for flows made in the legacy Paywall Builder,
 *   `'system'` for all other flows.
 * - `'system'` — the preferred locales are tried in order, and each one takes
 *   the closest localization the flow has: case and `_` or `-` do not matter,
 *   and region, script and language synonyms are taken into account (e.g.
 *   `pt-BR` takes `pt`, `zh-TW` takes `zh-Hant`). Without a match, the flow's
 *   default localization is used.
 * - `'legacy'` — the algorithm of Adapty SDKs before 4.0: only the first
 *   preferred locale is used, and subtags are removed from the right until it
 *   equals a localization of the flow. Without a match, the flow's default
 *   localization is used.
 */
export type FlowLocalizationResolver =
  Def['AdaptyUI.LocalizationStrategy']['resolver'];

/**
 * The localizations a flow offers, passed to a {@link FlowCustomLocalizationResolver}.
 */
export interface FlowLocalizationSource {
  /** Identifiers of the flow's localizations, spelled as in the flow. Their order is not meaningful. */
  locales: string[];
  /** Identifier of the flow's default localization, if the flow has one. */
  defaultLocale?: string;
}

/**
 * Chooses a flow localization when the built-in resolvers do not fit.
 *
 * Return one of `source.locales` or `source.defaultLocale`, spelled exactly the
 * same, case included, or `undefined` to leave the choice to the fallback
 * resolver. Any other identifier also falls back.
 *
 * @remarks
 * The resolver is synchronous: it is called while the flow view is being
 * created, and native waits for the answer for about 2 seconds; a late answer
 * is ignored. Return as fast as possible and avoid network requests. If the
 * resolver throws or returns a Promise, the fallback resolver is used.
 * Not called for a flow with a single localization.
 *
 * @param preferredLocales - {@link CreateFlowViewParamsInput.preferredLocales}, in order,
 *   trimmed and without empty entries; a fresh copy on every call
 * @param source - the localizations the flow has; `source.locales` is a fresh copy
 */
export type FlowCustomLocalizationResolver = (
  preferredLocales: string[],
  source: FlowLocalizationSource,
) => string | undefined;

/**
 * How a flow localization is chosen from {@link CreateFlowViewParamsInput.preferredLocales}:
 * a built-in {@link FlowLocalizationResolver}, or a custom resolver asked first.
 *
 * @example
 * ```ts
 * 'system'
 * { customResolver: (preferred, source) => preferred.find(l => source.locales.includes(l)) }
 * { customResolver, fallbackResolver: 'legacy' }
 * ```
 */
export type FlowLocalizationStrategy =
  | FlowLocalizationResolver
  | {
      /** Asked first; see {@link FlowCustomLocalizationResolver}. */
      customResolver: FlowCustomLocalizationResolver;
      /**
       * The built-in resolver used when `customResolver` gives no valid answer.
       *
       * @default 'auto'
       */
      fallbackResolver?: FlowLocalizationResolver;
    };

/**
 * Hashmap of possible events to their callbacks
 *
 * @see {@link https://adapty.io/docs/react-native-handling-events-1 | [DOC] Handling View Events}
 */
export interface FlowEventHandlers {
  /**
   * Called when a user taps the close button on the flow view
   *
   * If you return `true`, the flow view will be closed.
   * We strongly recommend to return `true` in this case.
   * @default true
   */
  onCloseButtonPress: () => EventHandlerResult;
  /**
   * Called when a user navigates back on Android
   *
   * Return `true` to close the flow view.
   * By default, this handler returns `false`, so the flow view stays open.
   * @default false
   */
  onAndroidSystemBack: () => EventHandlerResult;
  /**
   * Called when a user taps the product in the flow view
   *
   * If you return `true` from this callback, the flow view will be closed.
   */
  onProductSelected: (productId: string) => EventHandlerResult;
  /**
   * Called when a user taps the purchase button in the flow view
   *
   * If you return `true` from this callback, the flow view will be closed.
   */
  onPurchaseStarted: (product: AdaptyPaywallProduct) => EventHandlerResult;
  /**
   * Called when the purchase succeeds, the user cancels their purchase, or the purchase appears to be pending
   *
   * If you return `true` from this callback, the flow view will be closed.
   * We strongly recommend returning `purchaseResult.type !== 'user_cancelled'` in this case.
   * @default false
   *
   * @param {AdaptyPurchaseResult} purchaseResult - object, which provides details about the purchase.
   * If the result is `'success'`, it also includes the updated user's profile.
   */
  onPurchaseCompleted: (
    purchaseResult: AdaptyPurchaseResult,
    product: AdaptyPaywallProduct,
  ) => EventHandlerResult;
  /**
   * Called if a purchase fails after a user taps the purchase button
   *
   * If you return `true` from this callback, the flow view will be closed.
   *
   * @param {AdaptyError} error - AdaptyError object with error code and message
   */
  onPurchaseFailed: (
    error: AdaptyError,
    product: AdaptyPaywallProduct,
  ) => EventHandlerResult;
  /**
   * Called when a user taps the restore button in the flow view
   *
   * If you return `true` from this callback, the flow view will be closed.
   */
  onRestoreStarted: () => EventHandlerResult;

  /**
   * Called when the flow view disappears
   *
   * If you return `true`, the flow view will be closed.
   * @default false
   */
  onDisappeared: () => EventHandlerResult;

  /**
   * Called when the flow view appears
   *
   * If you return `true`, the flow view will be closed.
   * @default false
   *
   * @param view - the flow view that appeared; see {@link FlowEventView} for
   * the fields it carries, of which only `locale` is optional
   */
  onAppeared: (view: FlowEventView) => EventHandlerResult;

  onWebPaymentNavigationFinished: (
    product?: AdaptyPaywallProduct,
    error?: AdaptyError,
  ) => EventHandlerResult;
  /**
   * Called when a restore is completed
   *
   * If you return `true` from this callback, the flow view will be closed.
   * @default false
   *
   * @param {AdaptyProfile} profile - updated user profile
   */
  onRestoreCompleted: (profile: AdaptyProfile) => EventHandlerResult;
  /**
   * Called if a restore fails after a user taps the restore button
   *
   * If you return `true` from this callback, the flow view will be closed.
   *
   * @param {AdaptyError} error - AdaptyError object with error code and message
   */
  onRestoreFailed: (error: AdaptyError) => EventHandlerResult;
  /**
   * Called when the flow view receives an error (e.g. it fails to render).
   *
   * If you return `true` from this callback, the flow view will be closed.
   *
   * @param {AdaptyError} error - AdaptyError object with error code and message
   */
  onError: (error: AdaptyError) => EventHandlerResult;
  /**
   * Called if a product list fails to load on a presented view,
   * for example, if there is no internet connection
   *
   * If you return `true` from this callback, the flow view will be closed.
   *
   * @param {AdaptyError} error - AdaptyError object with error code and message
   */
  onLoadingProductsFailed: (error: AdaptyError) => EventHandlerResult;
  /**
   * Called when the user performs a custom action inside the flow.
   *
   * @param actionId - Custom action id configured in the dashboard
   * @param args - Custom action arguments; empty object when none were configured
   */
  onCustomAction: (
    actionId: string,
    args: Record<string, unknown>,
  ) => EventHandlerResult;
  /**
   * Called when the user taps a URL/link inside the paywall.
   *
   * @param url - URL to open
   * @param openIn - How the URL was configured to open in the dashboard:
   *                 `'browser_in_app'` — in-app browser (e.g. `WKWebView` / `Custom Tabs`)
   *                 `'browser_out_app'` (default) — external browser (e.g. `Linking.openURL`)
   */
  onUrlPress: (url: string, openIn: WebPresentation) => EventHandlerResult;
  /**
   * Called when the flow view asks the host app to show the native
   * app review prompt (e.g. `SKStoreReviewController` on iOS,
   * In-App Review on Android).
   *
   * This is a notification: returning `true` would close the view,
   * but for an app-review prompt you almost always want to keep it open.
   */
  onRequestAppReview: () => EventHandlerResult;
  /**
   * Called when the flow view reports an analytics event.
   *
   * This is a notification: the return value follows the standard
   * close-on-`true` contract, but you normally keep the view open.
   *
   * @param name - analytics event name
   * @param params - arbitrary event parameters
   */
  onAnalytics: (
    name: string,
    params: Record<string, unknown>,
  ) => EventHandlerResult;
  /**
   * Called when the flow view asks the host app to request an OS-level
   * permission (e.g. notifications, ATT). This is the only **asynchronous**
   * handler: return a `Promise` that resolves with the resulting status.
   *
   * If you do not provide a handler, the SDK replies `'denied'`.
   *
   * @param permission - permission identifier the flow view requested
   * @param customArgs - arbitrary string args configured in the dashboard
   */
  onRequestPermission: (
    permission: AdaptyPermission,
    customArgs: Record<string, string>,
  ) => Promise<FlowPermissionResponse>;
  /**
   * Called in **observer mode** when the user taps the purchase button inside
   * an Adapty-rendered flow view. Adapty does NOT make the purchase —
   * your app performs it through its own purchase API. Drive the flow view's
   * loading state with the two provided callbacks:
   *
   * - call `onStartPurchase()` right before you begin the purchase (shows the
   *   flow view's loading indicator);
   * - call `onFinishPurchase()` once it settles, success or failure (hides it).
   *
   * The return value follows the standard close-on-`true` contract; you
   * normally keep the view open (`false`) and dismiss it yourself after the
   * purchase succeeds.
   *
   * @remarks
   * Fires only when the SDK was activated in observer mode
   * (`activate(apiKey, { observerMode: true })`). Without it, Adapty handles
   * purchases itself and this event is never emitted.
   *
   * Adapty does not see the purchase you make, so after it succeeds you must
   * report the transaction to Adapty yourself (e.g. via `reportTransaction`). The
   * `onStartPurchase`/`onFinishPurchase` callbacks only drive the flow view's
   * loading UI;
   *
   * @param product - product the user initiated the purchase for
   * @param onStartPurchase - notify the flow view the purchase started
   * @param onFinishPurchase - notify the flow view the purchase finished
   */
  onObserverPurchaseInitiated: (
    product: AdaptyPaywallProduct,
    onStartPurchase: () => void,
    onFinishPurchase: () => void,
  ) => EventHandlerResult;
  /**
   * Called in **observer mode** when the user taps the restore button inside an
   * Adapty-rendered flow view. Adapty does NOT restore — your app
   * performs it through its own API. Drive the flow view's loading state with the
   * two provided callbacks (`onStartRestore()` / `onFinishRestore()`).
   *
   * @remarks
   * Fires only when the SDK was activated in observer mode
   * (`activate(apiKey, { observerMode: true })`). Without it, Adapty handles
   * restores itself and this event is never emitted.
   *
   * Report any transactions surfaced by the restore to Adapty yourself (e.g.
   * via `reportTransaction`) so they flow into events and analytics. The
   * `onStartRestore`/`onFinishRestore` callbacks only drive the flow view's
   * loading UI; they do not report anything.
   *
   * @param onStartRestore - notify the flow view the restore started
   * @param onFinishRestore - notify the flow view the restore finished
   */
  onObserverRestoreInitiated: (
    onStartRestore: () => void,
    onFinishRestore: () => void,
  ) => EventHandlerResult;
}

export interface OnboardingEventHandlers {
  onClose: (
    actionId: string,
    meta: AdaptyUiOnboardingMeta,
  ) => EventHandlerResult;
  onCustom: (
    actionId: string,
    meta: AdaptyUiOnboardingMeta,
  ) => EventHandlerResult;
  onPaywall: (
    actionId: string,
    meta: AdaptyUiOnboardingMeta,
  ) => EventHandlerResult;
  onStateUpdated: (
    action: OnboardingStateUpdatedAction,
    meta: AdaptyUiOnboardingMeta,
  ) => EventHandlerResult;
  onFinishedLoading: (meta: AdaptyUiOnboardingMeta) => EventHandlerResult;
  onAnalytics: (
    event: {
      name: OnboardingAnalyticsEventName;
      /**
       * @deprecated Use `elementId` instead
       */
      element_id?: string;
      elementId?: string;
      reply?: string;
    },
    meta: AdaptyUiOnboardingMeta,
  ) => EventHandlerResult;
  onError: (error: AdaptyError) => EventHandlerResult;
}

export type OnboardingAnalyticsEventName =
  | 'onboarding_started'
  | 'screen_presented'
  | 'screen_completed'
  | 'second_screen_presented'
  | 'registration_screen_presented'
  | 'products_screen_presented'
  | 'user_email_collected'
  | 'onboarding_completed'
  | (string & {});

export type AdaptyUiOnboardingMeta = {
  onboardingId: string;
  screenClientId: string;
  screenIndex: number;
  totalScreens: number;
};

export type AdaptyUiOnboardingStateParams = {
  id: string;
  value: string;
  label: string;
};

export type OnboardingStateUpdatedAction =
  | {
      elementId: string;
      elementType: 'select';
      value: AdaptyUiOnboardingStateParams;
    }
  | {
      elementId: string;
      elementType: 'multi_select';
      value: AdaptyUiOnboardingStateParams[];
    }
  | {
      elementId: string;
      elementType: 'input';
      value:
        | { type: 'text' | 'email'; value: string }
        | { type: 'number'; value: number };
    }
  | {
      elementId: string;
      elementType: 'date_picker';
      value: {
        day?: number;
        month?: number;
        year?: number;
      };
    };

/**
 * Additional options for creating a flow view
 *
 * @see {@link https://docs.adapty.io/docs/paywall-builder-fetching | [DOC] Creating Flow View}
 */
export interface CreateFlowViewParamsInput {
  /**
   * Locale identifiers in order of preference, e.g. `['pt-BR', 'en']`; usually
   * the device's preferred languages. The flow localization is chosen from them
   * by {@link CreateFlowViewParamsInput.localizationStrategy}. Pass `[]` to use
   * the flow's default localization.
   *
   * @remarks
   * The built-in resolver falls back to the flow's default localization when
   * nothing matches or the list is empty. A `customResolver`, if set, is asked
   * first (also with an empty list, when the flow has more than one
   * localization) and may choose any of the flow's localizations. In 4.4 and
   * earlier, omitting the locale requested `en`; pass `['en']` to keep that
   * behavior.
   *
   * @see {@link FlowEventView.locale} — the localization the view was actually
   * built with.
   */
  preferredLocales: string[];
  /**
   * How the flow localization is chosen from
   * {@link CreateFlowViewParamsInput.preferredLocales}.
   *
   * @default 'auto'
   */
  localizationStrategy?: FlowLocalizationStrategy;
  /**
   * The id of a custom layout to render instead of the one resolved
   * automatically for the current device.
   */
  customLayoutId?: string;
  /**
   * `true` if you want to prefetch products before presenting a flow view.
   */
  prefetchProducts?: boolean;
  /**
   * This value limits the timeout (in milliseconds) for this method.
   */
  loadTimeoutMs?: number;
  /**
   * If you are going to use custom tags functionality, pass an object with tags and corresponding replacement values
   *
   * ```
   * {
   *   'USERNAME': 'Bruce',
   *   'CITY': 'Philadelphia'
   * }
   * ```
   */
  customTags?: Record<string, string>;
  /**
   * If you are going to use custom timer functionality, pass an object with timer ids and corresponding dates the timers should end at
   */
  customTimers?: Record<string, Date>;

  customAssets?: Record<string, AdaptyCustomAsset>;

  /**
   * Data delivered to the flow script as `SDKEnv.startPayload` when the flow
   * starts, e.g. `{ userName: 'Ann' }`.
   *
   * @remarks
   * Must be a JSON-serializable plain object without cycles.
   */
  startPayload?: Record<string, unknown>;

  productPurchaseParams?: ProductPurchaseParams;

  android?: {
    /**
     * When `true`, the flow view applies safe-area paddings.
     *
     * @platform android
     * @remarks
     * When omitted, the default is decided by the presenting API you use.
     */
    enableSafeArea?: boolean;
  };
}

/**
 * Additional options for creating an onboarding view
 *
 * @see {@link https://adapty.io/docs/react-native-get-onboardings | [DOC] Creating Onboarding View}
 */
export interface CreateOnboardingViewParamsInput {
  /**
   * If you want to change the presentation behavior of external URLs, pass a preferred value.
   *
   * @default {@link WebPresentation.BrowserInApp}
   */
  externalUrlsPresentation?: WebPresentation;
}

export interface AdaptyUiView {
  id: string;
  locale?: string;
}

export interface AdaptyUiMediaCache {
  memoryStorageTotalCostLimit?: number;
  memoryStorageCountLimit?: number;
  diskStorageSizeLimit?: number;
}

export interface AdaptyUiDialogConfig {
  /**
   * The action title to display as part of the dialog. If you provide two actions,
   * be sure `primaryAction` cancels the operation and leaves things unchanged.
   */
  primaryActionTitle: string;
  /**
   * The secondary action title to display as part of the dialog.
   */
  secondaryActionTitle?: string;
  /**
   * The title of the dialog.
   */
  title?: string;
  /**
   * Descriptive text that provides additional details about the reason for the dialog.
   */
  content?: string;
}

export const AdaptyUiDialogActionType = Object.freeze({
  primary: 'primary',
  secondary: 'secondary',
});
export type AdaptyUiDialogActionType =
  (typeof AdaptyUiDialogActionType)[keyof typeof AdaptyUiDialogActionType];

export type AdaptyCustomAsset =
  | AdaptyCustomImageAsset
  | AdaptyCustomVideoAsset
  | AdaptyCustomColorAsset
  | AdaptyCustomGradientAsset;

export type AdaptyCustomImageAsset =
  | { type: 'image'; base64: string }
  | { type: 'image'; relativeAssetPath: string } // shorthand: uses same path for both iOS fileName and Android relativeAssetPath
  | { type: 'image'; fileLocation: FileLocation }; // full control for platform-specific paths

export type AdaptyCustomVideoAsset =
  | { type: 'video'; relativeAssetPath: string } // shorthand: uses same path for both iOS fileName and Android relativeAssetPath
  | { type: 'video'; fileLocation: FileLocation }; // full control for platform-specific paths

export type AdaptyCustomColorAsset =
  | { type: 'color'; argb: number /* e.g. 0xFFFF0000 (opaque red) */ }
  | { type: 'color'; rgb: number /* e.g. 0xFF0000 (red) */ }
  | { type: 'color'; rgba: number /* e.g. 0xFF0000FF (opaque red) */ };

export type AdaptyCustomGradientAsset = {
  type: 'linear-gradient';
  values: (
    | { p: number; argb: number }
    | { p: number; rgb: number }
    | { p: number; rgba: number }
  )[];
  points?: { x0?: number; y0?: number; x1?: number; y1?: number };
};

/**
 * iOS presentation style for flow and onboarding views
 */
export type AdaptyIOSPresentationStyle = 'full_screen' | 'page_sheet';
