// import SDK type to link to methods in docs.
import type { Adapty } from '@/adapty-handler';

export const VendorStore = Object.freeze({
  AppStore: 'app_store',
  PlayStore: 'play_store',
  Adapty: 'adapty',
});
export type VendorStore = (typeof VendorStore)[keyof typeof VendorStore];

export const OfferType = Object.freeze({
  FreeTrial: 'free_trial',
  PayAsYouGo: 'pay_as_you_go',
  PayUpFront: 'pay_up_front',
});
export type OfferType = (typeof OfferType)[keyof typeof OfferType];

export const CancellationReason = Object.freeze({
  VolountarilyCancelled: 'voluntarily_cancelled',
  BillingError: 'billing_error',
  Refund: 'refund',
  PriceIncrease: 'price_increase',
  ProductWasNotAvailable: 'product_was_not_available',
  Unknown: 'unknown',
});
export type CancellationReason =
  (typeof CancellationReason)[keyof typeof CancellationReason];

export const Gender = Object.freeze({
  Female: 'f',
  Male: 'm',
  Other: 'o',
});
export type Gender = (typeof Gender)[keyof typeof Gender];

export const AppTrackingTransparencyStatus = Object.freeze({
  NotDetermined: 0,
  Restricted: 1,
  Denied: 2,
  Authorized: 3,
  Unknown: 4,
});
export type AppTrackingTransparencyStatus =
  (typeof AppTrackingTransparencyStatus)[keyof typeof AppTrackingTransparencyStatus];

export const ProductPeriod = Object.freeze({
  Day: 'day',
  Week: 'week',
  Month: 'month',
  Year: 'year',
});
export type ProductPeriod = (typeof ProductPeriod)[keyof typeof ProductPeriod];

export const SubscriptionBillingPlan = Object.freeze({
  UpFront: 'up_front',
  Monthly: 'monthly',
});
/**
 * Billing plan of a subscription.
 * Open-ended: native SDKs may pass through plans unknown to this version.
 */
export type SubscriptionBillingPlan =
  | (typeof SubscriptionBillingPlan)[keyof typeof SubscriptionBillingPlan]
  | (string & {});

export interface AdaptyPrice {
  /**
   * Price as number
   */
  amount: number;
  /**
   * The currency code of the locale
   * used to format the price of the product.
   * The ISO 4217 (USD, EUR).
   */
  currencyCode: string;
  /**
   * The currency symbol of the locale
   * used to format the price of the product.
   * ($, €).
   */
  currencySymbol?: string;
  /**
   * A price’s language is determined
   * by the preferred language set on the device.
   * On Android, the formatted price from Google Play as is.
   */
  localizedString: string;
}

/**
 * Describes a single paywall variation inside a flow.
 * @public
 */
export interface AdaptyFlowPaywall {
  readonly placement: AdaptyPlacement;

  /**
   * A paywall name.
   * @readonly
   */
  readonly name: string;
  /**
   * An identifier of a variation,
   * used to attribute purchases to this paywall.
   * @readonly
   */
  readonly variationId: string;
  /**
   * Array of product identifiers for this paywall
   * @readonly
   */
  readonly productIdentifiers: AdaptyProductIdentifier[];

  id: string;
  webPurchaseUrl?: string;
}

/**
 * Describes a single layout of a flow UI schema.
 *
 * @remarks
 * Renderer data, not a public API.
 * @internal
 */
export interface AdaptyFlowUiSchemaLayout {
  readonly flowLayoutId: string;
}

/**
 * Describes a single grid of a flow UI schema.
 *
 * @remarks
 * Renderer data, not a public API.
 * @internal
 */
export interface AdaptyFlowUiSchemaGrid {
  /**
   * Platforms this grid applies to, or `'all'` for every platform.
   * @readonly
   */
  readonly platforms?: 'all' | ('ios' | 'android')[];
  /**
   * Device classes this grid applies to, or `'all'` for every device class.
   * @readonly
   */
  readonly devices?: 'all' | ('phone' | 'tab')[];
  readonly customId?: string;
  readonly hBreakpoints?: number[];
  readonly vBreakpoints?: number[];
  readonly cells: number[];
}

/**
 * Layout schema used by the Adapty UI builder to render a flow.
 *
 * @remarks
 * Renderer data, not a public API.
 * @internal
 */
export interface AdaptyFlowUiSchema {
  /** Identifiers of the flow's localizations, spelled as in the flow. */
  readonly locales?: string[];
  /** Identifier of the flow's default localization. */
  readonly defaultLocale?: string;
  readonly layouts: AdaptyFlowUiSchemaLayout[];
  readonly grids: AdaptyFlowUiSchemaGrid[];
}

/**
 * Describes an object that represents a flow,
 * fetched for a placement.
 * @public
 */
export interface AdaptyFlow {
  readonly placement: AdaptyPlacement;

  /**
   * If `true`, it is possible to fetch the view object
   * and use it with AdaptyUI library.
   *
   * @remarks
   * Derived on decode: `true` only when the flow has both a
   * `flowVersionId` and a `uiSchema`.
   * @readonly
   */
  readonly hasViewConfiguration: boolean;

  /**
   * A flow name.
   * @readonly
   */
  readonly name: string;
  /**
   * An identifier of a variation,
   * used to attribute purchases to this flow.
   * @readonly
   */
  readonly variationId: string;
  /**
   * A name of the variation.
   * @readonly
   */
  readonly variationName?: string;
  /**
   * Remote configs configured in Adapty Dashboard for this flow.
   * @readonly
   */
  readonly remoteConfigs?: AdaptyRemoteConfig[];
  /**
   * Paywall variations contained in this flow.
   * @readonly
   */
  readonly paywalls: AdaptyFlowPaywall[];
  /**
   * Layout schema used by the Adapty UI builder to render this flow.
   *
   * @remarks
   * Renderer data, not a public API.
   * @internal
   * @readonly
   */
  readonly uiSchema?: AdaptyFlowUiSchema;

  id: string;
  /**
   * Renderer-internal version of the flow's view configuration.
   *
   * @remarks
   * Opaque to the app: carried only so a flow handed back to the native side
   * keeps it. Use {@link AdaptyFlow.hasViewConfiguration} to tell whether the
   * flow can be rendered.
   * @internal
   */
  flowVersionId?: string;
  /** Server response creation timestamp in milliseconds. */
  responseCreatedAt: number;
  payloadData?: string;
}

export interface AdaptyOnboarding {
  readonly placement: AdaptyPlacement;
  /**
   * If `true`, it is possible to fetch the view object
   * and use it with AdaptyUI library.
   * @readonly
   */
  readonly hasViewConfiguration: boolean;

  /**
   * A paywall name.
   * @readonly
   */
  readonly name: string;
  /**
   * A remote config configured in Adapty Dashboard for this paywall.
   * @readonly
   */
  readonly remoteConfig?: AdaptyRemoteConfig;
  /**
   * An identifier of a variation,
   * used to attribute purchases to this paywall.
   * @readonly
   */
  readonly variationId: string;

  id: string;
  version?: number;
  payloadData?: string;
  requestLocale: string;
  onboardingBuilder: AdaptyOnboardingBuilder;
}

export interface AdaptyPlacement {
  /**
   * Parent A/B test name.
   * @readonly
   */
  readonly abTestName: string;

  /**
   * A name of an audience to which the paywall belongs.
   * @readonly
   */
  readonly audienceName: string;
  /**
   * ID of a placement configured in Adapty Dashboard.
   * @readonly
   */
  readonly id: string;
  /**
   * Current revision (version) of a paywall.
   * Every change within a paywall creates a new revision.
   * @readonly
   */
  readonly revision: number;

  isTrackingPurchases?: boolean;
  audienceVersionId: string;
}

/**
 * Describes an object that represents a remote config of a paywall.
 * @public
 */
export interface AdaptyRemoteConfig {
  /**
   * Identifier of a paywall locale.
   * @readonly
   */
  readonly lang: string;
  /**
   * A custom dictionary configured in Adapty Dashboard for this paywall.
   * @readonly
   */
  readonly data: Record<string, any>;
  /**
   * A custom JSON string configured in Adapty Dashboard for this paywall.
   * @readonly
   */
  readonly dataString: string;
}

export interface AdaptyOnboardingBuilder {
  readonly url: string;
}

export type AdaptyPurchaseResult =
  | {
      type: 'pending' | 'user_cancelled';
    }
  | {
      type: 'success';
      profile: AdaptyProfile;
      ios?: {
        jwsTransaction?: string;
      };
      android?: {
        purchaseToken?: string;
      };
    };

/**
 * Identifiers of attribution providers applied to the profile.
 *
 * Other identifiers may be emitted in future versions, so any string is accepted
 * @public
 */
export type AdaptyExternalAttributionProvider =
  | 'apple_search_ads'
  | 'adjust'
  | 'appsflyer'
  | 'branch'
  | 'tenjin'
  | 'custom'
  | (string & {});

/**
 * Reason StoreKit wants to show an App Store message.
 *
 * @remarks
 * Reasons unknown to the SDK arrive as `storekit_<rawValue>`,
 * so any string is accepted.
 * Requires iOS 16+.
 * @public
 */
export type AdaptyStoreMessageType =
  | 'generic'
  | 'price_increase_consent'
  | 'billing_issue'
  | 'win_back_offer'
  | (string & {});

/**
 * Interface representing a user profile in Adapty,
 * including details about the user's subscriptions and consumable products.
 * @public
 */
export interface AdaptyProfile {
  /**
   * Object that maps access level identifiers (configured by you in Adapty Dashboard)
   * to the corresponding access level details. The value can be `null`
   * if the user does not have any access levels.
   * @readonly
   */
  readonly accessLevels?: Record<string, AdaptyAccessLevel>;

  /**
   * Identifiers of attribution providers applied to the profile.
   * @readonly
   */
  readonly appliedExternalAttributionProviders?: AdaptyExternalAttributionProvider[];

  /**
   * Object representing custom attributes set for the user using
   * the {@link Adapty.updateProfile} method.
   * @readonly
   */
  readonly customAttributes?: Record<string, any>;

  /**
   * The identifier for a user in your system.
   * @readonly
   */
  readonly customerUserId?: string;

  /**
   * Object that maps product ids from the store to an array of
   * information about the user's non-subscription purchases.
   * The value can be `null` if the user does not have any purchases.
   * @readonly
   */
  readonly nonSubscriptions?: Record<string, AdaptyNonSubscription[]>;

  /**
   * The identifier for a user in Adapty.
   */
  readonly profileId: string;

  /**
   * Object that maps product ids from a store to
   * information about the user's subscriptions.
   * The value can be `null` if the user does not have any subscriptions.
   * @readonly
   */
  readonly subscriptions?: Record<string, AdaptySubscription>;

  /**
   * Virtual currency balances keyed by the currency code set in the Adapty Dashboard.
   * `undefined` when the server returns no balances; do not treat it as zero balances.
   * @readonly
   */
  readonly virtualCurrencies?: Record<string, AdaptyVirtualCurrencyBalance>;
}

/**
 * Balance of a virtual currency.
 * @public
 */
export interface AdaptyVirtualCurrencyBalance {
  /**
   * The amount of currency available: a non-negative integer,
   * at most 2147483647 (2^31 − 1).
   * @readonly
   */
  readonly available: number;
}

/**
 * Interface representing access level details of a user.
 * @public
 */
export interface AdaptyAccessLevel {
  /**
   * The date and time when the access level was activated.
   * @readonly
   */
  readonly activatedAt: Date;

  /**
   * Type of active introductory offer, if any.
   * @readonly
   */
  readonly activeIntroductoryOfferType?: OfferType;

  /**
   * Identifier of the active promotional offer, if any.
   * @readonly
   */
  readonly activePromotionalOfferId?: string;

  /**
   * Type of the active promotional offer, if any.
   * @readonly
   */
  readonly activePromotionalOfferType?: OfferType;

  /**
   * The date and time when a billing issue was detected.
   * @readonly
   */
  readonly billingIssueDetectedAt?: Date;

  /**
   * The reason for the cancellation of the subscription.
   * @readonly
   */
  readonly cancellationReason?: CancellationReason;

  /**
   * The expiration date of the access level, if applicable.
   * @readonly
   */
  readonly expiresAt?: Date;

  /**
   * Unique identifier of the access level
   * configured by you in Adapty Dashboard.
   * @readonly
   */
  readonly id: string;

  /**
   * Flag indicating whether the access level is currently active.
   * @readonly
   */
  readonly isActive: boolean;

  /**
   * Flag indicating whether this auto-renewable subscription is in the grace period.
   * @readonly
   */
  readonly isInGracePeriod: boolean;

  /**
   * Flag indicating whether this access level is active for a lifetime.
   * @readonly
   */
  readonly isLifetime: boolean;

  /**
   * Flag indicating whether this purchase was refunded.
   * @readonly
   */
  readonly isRefund: boolean;

  /**
   * The date and time when the access level was renewed.
   * @readonly
   */
  readonly renewedAt?: Date;

  /**
   * The start date of this access level.
   * @readonly
   */
  readonly startsAt?: Date;

  /**
   * The store where the purchase that unlocked this access level was made.
   * @readonly
   */
  readonly store: VendorStore;

  /**
   * The date and time when the auto-renewable subscription was cancelled.
   * @readonly
   */
  readonly unsubscribedAt?: Date;

  /**
   * The identifier of the product in the store that unlocked this access level.
   * @readonly
   */
  readonly vendorProductId: string;

  /**
   * Flag indicating whether this auto-renewable subscription is set to renew.
   * @readonly
   */
  readonly willRenew: boolean;

  /**
   * Billing plan of the subscription. May be absent when the native SDK does not report it.
   * @readonly
   */
  readonly billingPlan?: SubscriptionBillingPlan;

  /**
   * Commitment progress of a subscription bought with a commitment billing plan.
   * Set for App Store purchases only, see {@link store}.
   * @readonly
   */
  readonly commitmentInfo?: AdaptyProfileSubscriptionCommitmentInfo;

  /**
   * Identifier of the Google Play offer the subscription was bought with.
   * Set for Play Store purchases only, see {@link store}.
   * @readonly
   */
  readonly offerId?: string;

  android?: {
    /**
     * @deprecated Use the top-level {@link AdaptyAccessLevel.offerId}:
     * the value depends on the purchase store, not on the device OS.
     */
    offerId?: string;
  };
}

/**
 * Interface representing a consumable or non-subscription purchase made by the user.
 * @public
 */
export interface AdaptyNonSubscription {
  /**
   * Flag indicating whether the product is consumable.
   * @readonly
   */
  readonly isConsumable: boolean;

  /**
   * Flag indicating whether the purchase was refunded.
   * @readonly
   */
  readonly isRefund: boolean;

  /**
   * Flag indicating whether the product was purchased in a sandbox environment.
   * @readonly
   */
  readonly isSandbox: boolean;

  /**
   * The date and time when the purchase was made.
   * @readonly
   */
  readonly purchasedAt: Date;

  /**
   * The identifier of the product in the store that was purchased.
   * @readonly
   */
  readonly vendorProductId: string;
  /**
   * The identifier of the product in the store that was purchased.
   * @readonly
   */
  readonly vendorTransactionId?: string;

  /**
   * The store where the purchase was made.
   * @readonly
   */
  readonly store: VendorStore;

  /**
   * An identifier of the purchase in Adapty.
   * You can use it to ensure that you've already processed this purchase
   * (for example tracking one time products).
   * @readonly
   */
  readonly purchaseId: string;
}

/**
 * Interface representing details about a user's subscription.
 * @public
 */
export interface AdaptySubscription {
  /**
   * The date and time when the subscription was activated.
   * @readonly
   */
  readonly activatedAt: Date;

  /**
   * Type of active introductory offer, if any.
   * @readonly
   */
  readonly activeIntroductoryOfferType?: OfferType;

  /**
   * Identifier of the active promotional offer, if any.
   * @readonly
   */
  readonly activePromotionalOfferId?: string;

  /**
   * Type of the active promotional offer, if any.
   * @readonly
   */
  readonly activePromotionalOfferType?: OfferType;

  /**
   * The date and time when a billing issue was detected.
   * @readonly
   */
  readonly billingIssueDetectedAt?: Date;

  /**
   * The reason for the cancellation of the subscription.
   * @readonly
   */
  readonly cancellationReason?: CancellationReason;

  /**
   * The expiration date of the subscription, if applicable.
   * @readonly
   */
  readonly expiresAt?: Date;

  /**
   * Flag indicating whether the subscription is currently active.
   * @readonly
   */
  readonly isActive: boolean;

  /**
   * Flag indicating whether the subscription is in the grace period.
   * @readonly
   */
  readonly isInGracePeriod: boolean;

  /**
   * Flag indicating whether the subscription is set for a lifetime.
   * @readonly
   */
  readonly isLifetime: boolean;

  /**
   * Flag indicating whether the subscription was refunded.
   * @readonly
   */
  readonly isRefund: boolean;

  /**
   * Flag indicating whether the subscription was purchased in a sandbox environment.
   * @readonly
   */
  readonly isSandbox: boolean;

  /**
   * The date and time when the subscription was renewed.
   * @readonly
   */
  readonly renewedAt?: Date;

  /**
   * The date and time when the subscription starts.
   * @readonly
   */
  readonly startsAt?: Date;

  /**
   * The store where the subscription was made.
   * @readonly
   */
  readonly store: VendorStore;

  /**
   * The date and time when the subscription was cancelled.
   * @readonly
   */
  readonly unsubscribedAt?: Date;

  /**
   * The identifier of the product in the store that was subscribed to.
   * @readonly
   */
  readonly vendorProductId: string;

  /**
   * The identifier of the product in the store that was subscribed to.
   * @readonly
   */
  readonly vendorTransactionId: string;
  /**
   * An original transaction id of the purchase in a store that unlocked this subscription.
   * For auto-renewable subscription, this will be an id of the first transaction in this subscription.
   * @readonly
   */
  readonly vendorOriginalTransactionId: string;
  /**
   * Flag indicating whether the subscription is set to auto-renew.
   * @readonly
   */
  readonly willRenew: boolean;

  /**
   * Billing plan of the subscription. `up_front` unless the subscription is billed in installments.
   * @readonly
   */
  readonly billingPlan: SubscriptionBillingPlan;

  /**
   * Commitment progress of a subscription bought with a commitment billing plan.
   * Set for App Store purchases only, see {@link store}.
   * @readonly
   */
  readonly commitmentInfo?: AdaptyProfileSubscriptionCommitmentInfo;

  /**
   * Identifier of the Google Play offer the subscription was bought with.
   * Set for Play Store purchases only, see {@link store}.
   * @readonly
   */
  readonly offerId?: string;
}

/**
 * Commitment progress of a subscription purchased with a commitment billing plan.
 * @public
 */
export interface AdaptyProfileSubscriptionCommitmentInfo {
  /**
   * Number of the current billing period within the commitment.
   * @readonly
   */
  readonly billingPeriodNumber: number;
  /**
   * Total number of billing periods in the commitment.
   * @readonly
   */
  readonly totalBillingPeriods: number;
  /**
   * The date and time when the commitment expires.
   * @readonly
   */
  readonly expiresAt: Date;
}

/**
 * Describes an object that represents a product.
 * Used in {@link Adapty.getPaywallProducts} method and in {@link Adapty.makePurchase} method.
 * @public
 */
export interface AdaptyPaywallProduct {
  /**
   * A description of the product.
   */
  readonly localizedDescription: string;
  /**
   * The region code of the locale used to format the price of the product.
   * ISO 3166 ALPHA-2 (US, DE)
   */
  readonly regionCode?: string;
  /**
   * The name of the product.
   */
  readonly localizedTitle: string;
  /**
   * Same as `abTestName` property of the parent {@link AdaptyFlowPaywall}.
   */
  readonly paywallABTestName: string;
  /**
   * Same as `name` property of the parent {@link AdaptyFlowPaywall}.
   */
  readonly paywallName: string;
  readonly accessLevelId: string;
  readonly productType: string;
  /**
   * The cost of the product in the local currency
   */
  readonly price?: AdaptyPrice;
  /**
   * Internal Adapty product identifier.
   * @internal
   */
  readonly adaptyId: string;
  /**
   * Same as `variationId` property of the parent {@link AdaptyFlowPaywall}.
   */
  readonly variationId: string;
  /**
   * Unique identifier of a product
   * from App Store Connect or Google Play Console
   */
  readonly vendorProductId: string;
  paywallProductIndex: number;
  webPurchaseUrl?: string;
  /**
   * Internal payload data attached to the product.
   * @internal
   */
  payloadData?: string;
  subscription?: AdaptySubscriptionDetails;
  ios?: {
    /**
     * Boolean value that indicates
     * whether the product is available for family sharing
     * in App Store Connect.
     * Will be `false` for iOS version below 14.0 and macOS version below 11.0.
     * @see {@link https://developer.apple.com/documentation/storekit/skproduct/3564805-isfamilyshareable}
     */
    readonly isFamilyShareable: boolean;
  };
}

/**
 * Describes a product promoted in the App Store,
 * received through the `'onPromotedPurchaseReceived'` event.
 *
 * @remarks
 * Unlike {@link AdaptyPaywallProduct}, a promoted product does not belong to a
 * paywall, so it carries no placement, variation or A/B test information.
 * @public
 */
export interface AdaptyPromotedProduct {
  /**
   * A description of the product.
   */
  readonly localizedDescription: string;
  /**
   * The name of the product.
   */
  readonly localizedTitle: string;
  /**
   * The region code of the locale used to format the price of the product.
   * ISO 3166 ALPHA-2 (US, DE)
   */
  readonly regionCode?: string;
  /**
   * The cost of the product in the local currency
   */
  readonly price?: AdaptyPrice;
  /**
   * Unique identifier of a product
   * from App Store Connect or Google Play Console
   */
  readonly vendorProductId: string;
  /**
   * Internal payload data attached to the product.
   * @internal
   */
  payloadData?: string;
  subscription?: AdaptySubscriptionDetails;
  ios?: {
    /**
     * Boolean value that indicates
     * whether the product is available for family sharing
     * in App Store Connect.
     * Will be `false` for iOS version below 14.0 and macOS version below 11.0.
     * @see {@link https://developer.apple.com/documentation/storekit/skproduct/3564805-isfamilyshareable}
     */
    readonly isFamilyShareable: boolean;
    /**
     * StoreKit purchase intent identifier, passed back to native on purchase.
     * @internal
     */
    readonly purchaseIntentId: string;
  };
}

export interface AdaptySubscriptionDetails {
  /**
   * The period details for products that are subscriptions.
   * Will be `null` for iOS version below 11.2 and macOS version below 10.14.4.
   */
  subscriptionPeriod: AdaptySubscriptionPeriod;
  /**
   * The period’s language is determined
   * by the preferred language set on the device.
   */
  localizedSubscriptionPeriod?: string;
  /**
   * A subscription offer if available for the auto-renewable subscription.
   */
  offer?: AdaptySubscriptionOffer;

  ios?: {
    /**
     * An identifier of the subscription group
     * to which the subscription belongs.
     * Will be `null` for iOS version below 12.0 and macOS version below 10.14.
     */
    subscriptionGroupIdentifier?: string;
    /**
     * Billing terms of the subscription: billing plan, price per billing period
     * and the total commitment.
     */
    pricingTerms?: AdaptySubscriptionPricingTerms;
  };

  android?: {
    basePlanId: string;
    renewalType?: 'prepaid' | 'autorenewable';
  };
}

/**
 * Billing terms of a subscription product.
 * iOS only.
 * @public
 */
export interface AdaptySubscriptionPricingTerms {
  /**
   * Billing plan of the subscription.
   * @readonly
   */
  readonly billingPlan: SubscriptionBillingPlan;
  /**
   * Price charged for each billing period.
   * @readonly
   */
  readonly billingPrice: AdaptyPrice;
  /**
   * Period between charges.
   * @readonly
   */
  readonly billingPeriod: AdaptySubscriptionPeriod;
  /**
   * Total price and period the user commits to.
   * @readonly
   */
  readonly commitmentInfo: AdaptySubscriptionCommitmentInfo;
}

/**
 * Total price and period of a subscription commitment.
 * iOS only.
 * @public
 */
export interface AdaptySubscriptionCommitmentInfo {
  /**
   * Total price of the commitment.
   * @readonly
   */
  readonly price: AdaptyPrice;
  /**
   * Total period of the commitment.
   * @readonly
   */
  readonly period: AdaptySubscriptionPeriod;
}

/**
 * Subscription offer model to products
 * @see {@link https://doc.adapty.io/docs/rn-api-reference#adaptysubscriptionoffer}
 */
export interface AdaptySubscriptionOffer {
  readonly identifier: AdaptySubscriptionOfferId;

  phases: AdaptyDiscountPhase[];

  android?: {
    offerTags?: string[];
  };
}

export type AdaptySubscriptionOfferId =
  | { id?: string; type: 'introductory' }
  | { id: string; type: 'promotional' | 'win_back' }
  | { id?: string; type: 'code' };

/**
 * Discount model to products
 * @see {@link https://doc.adapty.io/docs/rn-api-reference#adaptyproductdiscount}
 */
export interface AdaptyDiscountPhase {
  /**
   * A formatted number of periods of a discount for a user’s locale.
   * @readonly
   */
  readonly localizedNumberOfPeriods?: string;
  /**
   * A formatted subscription period of a discount for a user’s locale.
   * @readonly
   */
  readonly localizedSubscriptionPeriod?: string;
  /**
   * A number of periods this product discount is available.
   * @readonly
   */
  readonly numberOfPeriods: number;
  /**
   * Discount price of a product in a local currency.
   * @readonly
   */
  readonly price: AdaptyPrice;
  /**
   * An information about period for a product discount.
   * @readonly
   */
  readonly subscriptionPeriod: AdaptySubscriptionPeriod;

  /**
   * A payment mode for this product discount.
   * @readonly
   */
  readonly paymentMode: OfferType;
}

/**
 * An object containing information about a subscription period.
 * @public
 */
export interface AdaptySubscriptionPeriod {
  /**
   * A number of period units.
   * @readonly
   */
  readonly numberOfUnits: number;
  /**
   * A unit of time that a subscription period is specified in.
   * @readonly
   */
  readonly unit: ProductPeriod;
}

export interface AdaptyProfileParameters {
  analyticsDisabled?: boolean;
  codableCustomAttributes?: { [key: string]: any };
  appTrackingTransparencyStatus?: AppTrackingTransparencyStatus;
  firstName?: string;
  lastName?: string;
  gender?: Gender;
  birthday?: string;
  email?: string;
  phoneNumber?: string;
}

export interface ProductReference {
  flowProductId?: string;
  vendorId: string;
  adaptyId: string;
  accessLevelId: string;
  productType: string;

  ios?: {
    pricingTerms?: ProductReferencePricingTerms[];
  };

  android?: {
    basePlanId?: string;
    offerId?: string;
  };
}

/**
 * Billing plan with the offers available for it, as configured for a paywall product.
 * @internal
 */
export interface ProductReferencePricingTerms {
  billingPlan: SubscriptionBillingPlan;
  promotionalOfferId?: string;
  winBackOfferId?: string;
}

/**
 * Interface representing a product identifier with vendor and platform-specific information.
 * @public
 */
export interface AdaptyProductIdentifier {
  /**
   * The vendor-specific product identifier (e.g., App Store or Google Play product ID).
   * @readonly
   */
  readonly vendorProductId: string;

  /**
   * The base plan identifier for Google Play subscriptions (Android only).
   * @readonly
   */
  readonly basePlanId?: string;

  /**
   * Internal Adapty product identifier.
   * @internal
   * @readonly
   */
  readonly adaptyProductId: string;
}

export const WebPresentation = Object.freeze({
  BrowserOutApp: 'browser_out_app',
  BrowserInApp: 'browser_in_app',
});
export type WebPresentation =
  (typeof WebPresentation)[keyof typeof WebPresentation];

/**
 * Refund preference sent to the server.
 * Open type: any server-supported string is accepted, including values added after this SDK version.
 */
export const RefundPreference = Object.freeze({
  NoPreference: 'no_preference',
  Grant: 'grant',
  Decline: 'decline',
  /** Write-only: the server stores it, but returns it as `grant`. */
  GrantProrated: 'grant_prorated',
});
export type RefundPreference =
  | (typeof RefundPreference)[keyof typeof RefundPreference]
  | (string & {});

/**
 * Refund Saver settings of the current user as stored on the Adapty server.
 * Updates sent from the client reach the server with a delay (up to about 15 minutes).
 */
export interface AdaptyRefundSaverSettings {
  /**
   * `true` if the user gave the consent, `false` if denied, `undefined` if it was never set.
   * When `undefined`, Adapty uses {@link AdaptyRefundSaverSettings.appDefaultCollectingRefundDataConsent}.
   * @readonly
   */
  readonly collectingRefundDataConsent?: boolean;
  /**
   * The consent value set for the app in the Adapty Dashboard.
   * Adapty uses it for users whose `collectingRefundDataConsent` is `undefined`.
   * @readonly
   */
  readonly appDefaultCollectingRefundDataConsent: boolean;
  /**
   * `no_preference` if it was never set. A stored `grant_prorated` is returned as `grant`.
   * @readonly
   */
  readonly refundPreference: RefundPreference;
}

export type AdaptyInstallationStatus =
  | {
      status: 'not_available' | 'not_determined';
    }
  | {
      status: 'determined';
      details: AdaptyInstallationDetails;
    };

export interface AdaptyInstallationDetails {
  /**
   * A unique identifier for this installation.
   * @readonly
   */
  readonly installId?: string;
  /**
   * The date and time when the app was installed.
   * @readonly
   */
  readonly installTime: Date;
  /**
   * The total number of times the app has been launched.
   * @readonly
   */
  readonly appLaunchCount: number;
  /**
   * Custom payload data associated with the installation.
   * @readonly
   */
  readonly payload?: string;
}
