/** OneOf type helpers */
type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };
type XOR<T, U> = T | U extends object
  ? (Without<T, U> & U) | (Without<U, T> & T)
  : T | U;
type OneOf<T extends unknown[]> = T extends [infer Only]
  ? Only
  : T extends [infer A, infer B, ...infer Rest]
    ? OneOf<[XOR<A, B>, ...Rest]>
    : never;

export type paths = Record<string, never>;

export type webhooks = Record<string, never>;

export interface components {
  requests: {
    'Activate.Request': {
      method: 'activate';
      configuration: components['defs']['AdaptyConfiguration'];
    };

    'Activate.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'AdaptyUICreateFlowView.Request': {
      method: 'adapty_ui_create_flow_view';
      flow: components['defs']['AdaptyFlow'];
      preferred_locales: components['defs']['AdaptyLocale'][];
      localization_strategy: components['defs']['AdaptyUI.LocalizationStrategy'];
      custom_layout_id?: string;
      load_timeout?: number;
      preload_products?: boolean;
      custom_tags?: components['defs']['AdaptyUI.CustomTagsValues'];
      custom_timers?: components['defs']['AdaptyUI.CustomTimersValues'];
      custom_assets?: components['defs']['AdaptyUI.CustomAssets'];
      start_payload?: Record<string, unknown>;
      product_purchase_parameters?: components['defs']['AdaptyUI.ProductPurchaseParameters'];
      enable_safe_area_paddings?: boolean;
    };

    'AdaptyUICreateFlowView.Response': OneOf<
      [
        { error: components['defs']['AdaptyError'] },
        { success: components['defs']['AdaptyUI.FlowView'] },
      ]
    >;

    'AdaptyUICreateOnboardingView.Request': {
      method: 'adapty_ui_create_onboarding_view';
      onboarding: components['defs']['AdaptyOnboarding'];
      external_urls_presentation?: components['defs']['AdaptyWebPresentation'];
    };

    'AdaptyUICreateOnboardingView.Response': OneOf<
      [
        { error: components['defs']['AdaptyError'] },
        { success: components['defs']['AdaptyUI.OnboardingView'] },
      ]
    >;

    'AdaptyUIDismissOnboardingView.Request': {
      method: 'adapty_ui_dismiss_onboarding_view';
      id: string;
      destroy?: boolean;
    };

    'AdaptyUIDismissOnboardingView.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'AdaptyUIDismissFlowView.Request': {
      method: 'adapty_ui_dismiss_flow_view';
      id: string;
      destroy: boolean;
    };

    'AdaptyUIDismissFlowView.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'AdaptyUIDestroyFlowView.Request': {
      method: 'adapty_ui_destroy_flow_view';
      id: string;
    };

    'AdaptyUIDestroyFlowView.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'AdaptyUISendAppMessage.Request': {
      method: 'adapty_ui_send_app_message';
      id: string;
      message_id: string;
      payload: Record<string, unknown>;
    };

    'AdaptyUISendAppMessage.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'AdaptyUISubscribeCustomElements.Request': {
      method: 'adapty_ui_subscribe_custom_elements';
      view_id: string;
      subscription_id: string;
    };

    'AdaptyUISubscribeCustomElements.Response': OneOf<
      [
        {
          error: components['defs']['AdaptyError'];
        },
        {
          success: {
            subscription_id: string;
            snapshot: components['defs']['SlotSetV1'];
          };
        },
      ]
    >;

    'AdaptyUIUnsubscribeCustomElements.Request': {
      method: 'adapty_ui_unsubscribe_custom_elements';
      subscription_id: string;
    };

    'AdaptyUIUnsubscribeCustomElements.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'AdaptyUISendCustomElementMessage.Request': {
      method: 'adapty_ui_send_custom_element_message';
      view_id: string;
      epoch: number;
      handle: string;
      payload: {
        [key: string]: components['defs']['SlotJSON'];
      };
    };

    'AdaptyUISendCustomElementMessage.Response': OneOf<
      [
        {
          error: components['defs']['AdaptyError'];
        },
        {
          success: {
            status: components['defs']['SlotSendResult'];
          };
        },
      ]
    >;

    'AdaptyUISurrenderCustomElement.Request': {
      method: 'adapty_ui_surrender_custom_element';
      view_id: string;
      epoch: number;
      handle: string;
      reason: components['defs']['SlotFailure'];
    };

    'AdaptyUISurrenderCustomElement.Response': OneOf<
      [
        {
          error: components['defs']['AdaptyError'];
        },
        {
          success: {
            applied: boolean;
          };
        },
      ]
    >;

    'AdaptyUIPresentOnboardingView.Request': {
      method: 'adapty_ui_present_onboarding_view';
      id: string;
      ios_presentation_style?: components['defs']['AdaptyUI.IOSPresentationStyle'];
    };

    'AdaptyUIPresentOnboardingView.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'AdaptyUIPresentFlowView.Request': {
      method: 'adapty_ui_present_flow_view';
      id: string;
      ios_presentation_style?: components['defs']['AdaptyUI.IOSPresentationStyle'];
    };

    'AdaptyUIPresentFlowView.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'AdaptyUIShowDialog.Request': {
      method: 'adapty_ui_show_dialog';
      id: string;
      configuration: components['defs']['AdaptyUI.DialogConfiguration'];
    };

    'AdaptyUIShowDialog.Response': OneOf<
      [
        { error: components['defs']['AdaptyError'] },
        { success: components['defs']['AdaptyUI.DialogActionType'] },
      ]
    >;

    'AdaptyUIOpenUrl.Request': {
      method: 'adapty_ui_open_url';
      url: string;
      open_in?: components['defs']['AdaptyWebPresentation'];
    };

    'AdaptyUIOpenUrl.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'AdaptyUIRequestAppReview.Request': {
      method: 'adapty_ui_request_app_review';
    };

    'AdaptyUIRequestAppReview.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'GetOnboarding.Request': {
      method: 'get_onboarding';
      placement_id: string;
      locale?: components['defs']['AdaptyLocale'];
      fetch_policy?: components['defs']['AdaptyPlacementFetchPolicy'];
      load_timeout?: number;
    };

    'GetOnboarding.Response': OneOf<
      [
        { error: components['defs']['AdaptyError'] },
        { success: components['defs']['AdaptyOnboarding'] },
      ]
    >;

    'GetOnboardingForDefaultAudience.Request': {
      method: 'get_onboarding_for_default_audience';
      placement_id: string;
      locale?: components['defs']['AdaptyLocale'];
      fetch_policy?: components['defs']['AdaptyPlacementFetchPolicy'];
    };

    'GetOnboardingForDefaultAudience.Response': OneOf<
      [
        { error: components['defs']['AdaptyError'] },
        { success: components['defs']['AdaptyOnboarding'] },
      ]
    >;

    'GetFlow.Request': {
      method: 'get_flow';
      placement_id: string;
      fetch_policy?: components['defs']['AdaptyPlacementFetchPolicy'];
      load_timeout?: number;
    };

    'GetFlow.Response': OneOf<
      [
        { error: components['defs']['AdaptyError'] },
        { success: components['defs']['AdaptyFlow'] },
      ]
    >;

    'GetFlowForDefaultAudience.Request': {
      method: 'get_flow_for_default_audience';
      placement_id: string;
      fetch_policy?: components['defs']['AdaptyPlacementFetchPolicy'];
    };

    'GetFlowForDefaultAudience.Response': OneOf<
      [
        { error: components['defs']['AdaptyError'] },
        { success: components['defs']['AdaptyFlow'] },
      ]
    >;

    'PreloadFlows.Request': {
      method: 'preload_flows';
      placement_ids: string[];
      load_timeout?: number;
    };

    'PreloadFlows.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'PreloadFlowsForDefaultAudience.Request': {
      method: 'preload_flows_for_default_audience';
      placement_ids: string[];
    };

    'PreloadFlowsForDefaultAudience.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'GetPaywallProducts.Request': {
      method: 'get_paywall_products';
      flow: components['defs']['AdaptyFlow'];
    };

    'GetPaywallProducts.Response': OneOf<
      [
        { error: components['defs']['AdaptyError'] },
        { success: components['defs']['AdaptyPaywallProduct.Response'][] },
      ]
    >;

    'GetProfile.Request': {
      method: 'get_profile';
    };

    'GetProfile.Response': OneOf<
      [
        { error: components['defs']['AdaptyError'] },
        { success: components['defs']['AdaptyProfile'] },
      ]
    >;

    'GetServerRefundSaverSettings.Request': {
      method: 'get_server_refund_saver_settings';
    };

    'GetServerRefundSaverSettings.Response': OneOf<
      [
        { error: components['defs']['AdaptyError'] },
        { success: components['defs']['AdaptyRefundSaverSettings'] },
      ]
    >;

    'Identify.Request': {
      method: 'identify';
      customer_user_id: string;
      parameters?: components['defs']['CustomerIdentityParameters'];
    };

    'Identify.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'IsActivated.Request': {
      method: 'is_activated';
    };

    'IsActivated.Response': {
      success: boolean;
    };

    'GetLogLevel.Request': {
      method: 'get_log_level';
    };

    'GetLogLevel.Response': {
      success: components['defs']['AdaptyLog.Level'];
    };

    'SetLogLevel.Request': {
      method: 'set_log_level';
      value: components['defs']['AdaptyLog.Level'];
    };

    'SetLogLevel.Response': {
      success: true;
    };

    'Logout.Request': {
      method: 'logout';
    };

    'Logout.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'LogShowFlow.Request': {
      method: 'log_show_flow';
      flow: components['defs']['AdaptyFlow'];
    };

    'LogShowFlow.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'MakePurchase.Request': {
      method: 'make_purchase';
      product: components['defs']['AdaptyPaywallProduct.Request'];
      parameters?: components['defs']['AdaptyPurchaseParameters'];
    };

    'MakePurchase.Response': OneOf<
      [
        { error: components['defs']['AdaptyError'] },
        { success: components['defs']['AdaptyPurchaseResult'] },
      ]
    >;

    'MakePromotedPurchase.Request': {
      method: 'make_promoted_purchase';
      product: components['defs']['AdaptyPromotedProduct.Request'];
    };

    'MakePromotedPurchase.Response': OneOf<
      [
        { error: components['defs']['AdaptyError'] },
        { success: components['defs']['AdaptyPurchaseResult'] },
      ]
    >;

    'GetPendingStoreMessageTypes.Request': {
      method: 'get_pending_store_message_types';
    };

    'GetPendingStoreMessageTypes.Response': OneOf<
      [
        { error: components['defs']['AdaptyError'] },
        { success: components['defs']['AdaptyStoreMessageType'][] },
      ]
    >;

    'ShowStoreMessage.Request': {
      method: 'show_store_messages';
      filter?: components['defs']['AdaptyStoreMessageType'][];
    };

    'ShowStoreMessage.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'OpenWebPaywall.Request': {
      method: 'open_web_paywall';
      open_in?: components['defs']['AdaptyWebPresentation'];
    } & OneOf<
      [
        { product: components['defs']['AdaptyPaywallProduct.Request'] },
        { paywall: components['defs']['AdaptyFlowPaywall'] },
      ]
    >;

    'OpenWebPaywall.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'CreateWebPaywallUrl.Request': {
      method: 'create_web_paywall_url';
    } & OneOf<
      [
        { product: components['defs']['AdaptyPaywallProduct.Request'] },
        { paywall: components['defs']['AdaptyFlowPaywall'] },
      ]
    >;

    'CreateWebPaywallUrl.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: string }]
    >;

    'GetCurrentInstallationStatus.Request': {
      method: 'get_current_installation_status';
    };

    'GetCurrentInstallationStatus.Response': OneOf<
      [
        { error: components['defs']['AdaptyError'] },
        { success: components['defs']['AdaptyInstallationStatus'] },
      ]
    >;

    'PresentCodeRedemptionSheet.Request': {
      method: 'present_code_redemption_sheet';
    };

    'PresentCodeRedemptionSheet.Response': {
      success: true;
    };

    'ReportTransaction.Request': {
      method: 'report_transaction';
      variation_id?: string;
      transaction_id: string;
      apple_jws_transaction?: string;
    };

    'ReportTransaction.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'RestorePurchases.Request': {
      method: 'restore_purchases';
    };

    'RestorePurchases.Response': OneOf<
      [
        { error: components['defs']['AdaptyError'] },
        { success: components['defs']['AdaptyProfile'] },
      ]
    >;

    'GetSDKVersion.Request': {
      method: 'get_sdk_version';
    };

    'GetSDKVersion.Response': {
      success: string;
    };

    'SetFallback.Request': {
      method: 'set_fallback';
    } & OneOf<[{ asset_id: string }, { path: string }]>;

    'SetFallback.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'SetIntegrationIdentifier.Request': {
      method: 'set_integration_identifiers';
      key_values: {
        [key: string]: string;
      };
    };

    'SetIntegrationIdentifier.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'UpdateExternalAttributionData.Request': {
      method: 'update_external_attribution_data';
      attribution: string;
      provider: string;
    };

    'UpdateExternalAttributionData.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'UpdateCollectingRefundDataConsent.Request': {
      method: 'update_collecting_refund_data_consent';
      consent: boolean;
    };

    'UpdateCollectingRefundDataConsent.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'UpdateProfile.Request': {
      method: 'update_profile';
      params: components['defs']['AdaptyProfileParameters'];
    };

    'UpdateProfile.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'UpdateRefundPreference.Request': {
      method: 'update_refund_preference';
      refund_preference: components['defs']['AdaptyRefundPreference'];
    };

    'UpdateRefundPreference.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'FlowViewDidAnswerPermission.Request': {
      method: 'flow_view_did_answer_permission';
      event_id: string;
      status: 'granted' | 'denied';
      detail?: string;
    };

    'FlowViewDidAnswerPermission.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'FlowViewDidAnswerLocalization.Request': {
      method: 'flow_view_did_answer_localization';
      event_id: string;
      result?: string;
    };

    'FlowViewDidAnswerLocalization.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'ObserverPurchaseDidStart.Request': {
      method: 'observer_purchase_did_start';
      event_id: string;
    };

    'ObserverPurchaseDidStart.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'ObserverPurchaseDidFinish.Request': {
      method: 'observer_purchase_did_finish';
      event_id: string;
    };

    'ObserverPurchaseDidFinish.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'ObserverRestoreDidStart.Request': {
      method: 'observer_restore_did_start';
      event_id: string;
    };

    'ObserverRestoreDidStart.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;

    'ObserverRestoreDidFinish.Request': {
      method: 'observer_restore_did_finish';
      event_id: string;
    };

    'ObserverRestoreDidFinish.Response': OneOf<
      [{ error: components['defs']['AdaptyError'] }, { success: true }]
    >;
  };
  events: {
    'FlowViewEvent.DidAskPermission': {
      id: 'flow_view_did_ask_permission';
      view: components['defs']['AdaptyUI.FlowView'];
      event_id: string;
      permission: components['defs']['AdaptyUI.Permission'];
      custom_args?: {
        [key: string]: string;
      };
    };

    'FlowViewEvent.DidAskLocalization': {
      id: 'flow_view_did_ask_localization';
      event_id: string;
      resolver_id: string;
      preferred_locales: components['defs']['AdaptyLocale'][];
      locales: string[];
      default_locale?: string;
    };

    'FlowViewEvent.DidRequestAppReview': {
      id: 'flow_view_did_request_app_review';
      view: components['defs']['AdaptyUI.FlowView'];
    };

    'FlowViewEvent.ObserverDidInitiatePurchase': {
      id: 'flow_view_observer_did_initiate_purchase';
      view: components['defs']['AdaptyUI.FlowView'];
      event_id: string;
      product: components['defs']['AdaptyPaywallProduct.Response'];
    };

    'FlowViewEvent.ObserverDidInitiateRestore': {
      id: 'flow_view_observer_did_initiate_restore';
      view: components['defs']['AdaptyUI.FlowView'];
      event_id: string;
    };

    'FlowViewEvent.DidReceiveAnalyticEvent': {
      id: 'flow_view_did_receive_analytic_event';
      view: components['defs']['AdaptyUI.FlowView'];
      name: string;
      params: Record<string, unknown>;
    };

    'FlowViewEvent.CustomElementsChanged': {
      id: 'flow_view_custom_elements_changed';
      subscription_id: string;
      snapshot: components['defs']['SlotSetV1'];
    };

    'Event.DidLoadLatestProfile': {
      id: 'did_load_latest_profile';
      profile: components['defs']['AdaptyProfile'];
    };

    'Event.DidReceivePromotedPurchase': {
      id: 'did_receive_promoted_purchase';
      product: components['defs']['AdaptyPromotedProduct.Response'];
    };

    'Event.OnInstallationDetailsSuccess': {
      id: 'on_installation_details_success';
      details: components['defs']['AdaptyInstallationDetails'];
    };

    'Event.OnInstallationDetailsFail': {
      id: 'on_installation_details_fail';
      error: components['defs']['AdaptyError'];
    };

    'FlowViewEvent.DidAppear': {
      id: 'flow_view_did_appear';
      view: components['defs']['AdaptyUI.FlowView'];
    };

    'FlowViewEvent.DidDisappear': {
      id: 'flow_view_did_disappear';
      view: components['defs']['AdaptyUI.FlowView'];
    };

    'FlowViewEvent.DidUserAction': {
      id: 'flow_view_did_perform_action';
      view: components['defs']['AdaptyUI.FlowView'];
      action: components['defs']['AdaptyUI.UserAction'];
    };

    'FlowViewEvent.DidSelectProduct': {
      id: 'flow_view_did_select_product';
      view: components['defs']['AdaptyUI.FlowView'];
      product_id: string;
    };

    'FlowViewEvent.WillPurchase': {
      id: 'flow_view_did_start_purchase';
      view: components['defs']['AdaptyUI.FlowView'];
      product: components['defs']['AdaptyPaywallProduct.Response'];
    };

    'FlowViewEvent.DidPurchase': {
      id: 'flow_view_did_finish_purchase';
      view: components['defs']['AdaptyUI.FlowView'];
      product: components['defs']['AdaptyPaywallProduct.Response'];
      purchased_result: components['defs']['AdaptyPurchaseResult'];
    };

    'FlowViewEvent.DidFailPurchase': {
      id: 'flow_view_did_fail_purchase';
      view: components['defs']['AdaptyUI.FlowView'];
      product: components['defs']['AdaptyPaywallProduct.Response'];
      error: components['defs']['AdaptyError'];
    };

    'FlowViewEvent.WillRestorePurchase': {
      id: 'flow_view_did_start_restore';
      view: components['defs']['AdaptyUI.FlowView'];
    };

    'FlowViewEvent.DidRestorePurchase': {
      id: 'flow_view_did_finish_restore';
      view: components['defs']['AdaptyUI.FlowView'];
      profile: components['defs']['AdaptyProfile'];
    };

    'FlowViewEvent.DidFailRestorePurchase': {
      id: 'flow_view_did_fail_restore';
      view: components['defs']['AdaptyUI.FlowView'];
      error: components['defs']['AdaptyError'];
    };

    'FlowViewEvent.DidReceiveError': {
      id: 'flow_view_did_receive_error';
      view: components['defs']['AdaptyUI.FlowView'];
      error: components['defs']['AdaptyError'];
    };

    'FlowViewEvent.DidFailLoadingProducts': {
      id: 'flow_view_did_fail_loading_products';
      view: components['defs']['AdaptyUI.FlowView'];
      error: components['defs']['AdaptyError'];
    };

    'FlowViewEvent.DidFinishWebPaymentNavigation': {
      id: 'flow_view_did_finish_web_payment_navigation';
      view: components['defs']['AdaptyUI.FlowView'];
      product?: components['defs']['AdaptyPaywallProduct.Response'];
      error?: components['defs']['AdaptyError'];
    };

    'OnboardingViewEvent.DidFailWithError': {
      id: 'onboarding_did_fail_with_error';
      view: components['defs']['AdaptyUI.OnboardingView'];
      error: components['defs']['AdaptyError'];
    };

    'OnboardingViewEvent.OnAnalyticsEvent': {
      id: 'onboarding_on_analytics_action';
      view: components['defs']['AdaptyUI.OnboardingView'];
      meta: components['defs']['AdaptyUI.OnboardingMeta'];
      event: {
        name:
          | 'onboarding_started'
          | 'screen_presented'
          | 'screen_completed'
          | 'second_screen_presented'
          | 'registration_screen_presented'
          | 'products_screen_presented'
          | 'user_email_collected'
          | 'onboarding_completed'
          | (string & {});
        element_id?: string;
        reply?: string;
      };
    };

    'OnboardingViewEvent.DidFinishLoading': {
      id: 'onboarding_did_finish_loading';
      view: components['defs']['AdaptyUI.OnboardingView'];
      meta: components['defs']['AdaptyUI.OnboardingMeta'];
    };

    'OnboardingViewEvent.OnCloseAction': {
      id: 'onboarding_on_close_action';
      view: components['defs']['AdaptyUI.OnboardingView'];
      meta: components['defs']['AdaptyUI.OnboardingMeta'];
      action_id: string;
    };

    'OnboardingViewEvent.OnCustomAction': {
      id: 'onboarding_on_custom_action';
      view: components['defs']['AdaptyUI.OnboardingView'];
      meta: components['defs']['AdaptyUI.OnboardingMeta'];
      action_id: string;
    };

    'OnboardingViewEvent.OnPaywallAction': {
      id: 'onboarding_on_paywall_action';
      view: components['defs']['AdaptyUI.OnboardingView'];
      meta: components['defs']['AdaptyUI.OnboardingMeta'];
      action_id: string;
    };

    'OnboardingViewEvent.OnStateUpdatedAction': {
      id: 'onboarding_on_state_updated_action';
      view: components['defs']['AdaptyUI.OnboardingView'];
      meta: components['defs']['AdaptyUI.OnboardingMeta'];
      action:
        | {
            element_id: string;
            element_type: 'select';
            value: components['defs']['AdaptyUI.OnboardingsStateParams'];
          }
        | {
            element_id: string;
            element_type: 'multi_select';
            value: components['defs']['AdaptyUI.OnboardingsStateParams'][];
          }
        | {
            element_id: string;
            element_type: 'input';
            value:
              | {
                  type: 'text' | 'email';
                  value: string;
                }
              | {
                  type: 'number';
                  value: number;
                };
          }
        | {
            element_id: string;
            element_type: 'date_picker';
            value: {
              day?: number;
              month?: number;
              year?: number;
            };
          };
    };
  };
  defs: {
    AdaptyError: {
      adapty_code: number;
      message: string;
      detail?: string;
    };

    'AdaptyLog.Level': 'error' | 'warn' | 'info' | 'verbose' | 'debug';

    AdaptyLocale: string;

    Date: string;

    AdaptyConfiguration: {
      api_key: string;
      customer_user_id?: string;
      customer_identity_parameters?: components['defs']['CustomerIdentityParameters'];
      observer_mode?: boolean;
      store_messages_handling?: components['defs']['StoreMessagesHandling'];
      apple_idfa_collection_disabled?: boolean;
      google_adid_collection_disabled?: boolean;
      google_enable_pending_prepaid_plans?: boolean;
      google_local_access_level_allowed?: boolean;
      ip_address_collection_disabled?: boolean;
      adapty_attribution_enabled?: boolean;
      clear_data_on_backup?: boolean;
      server_cluster?: 'default' | 'eu' | 'cn';
      backend_proxy_host?: string;
      backend_proxy_port?: number;
      log_level?: components['defs']['AdaptyLog.Level'];
      cross_platform_sdk_name?: string;
      cross_platform_sdk_version?: string;
      activate_ui?: boolean;
      media_cache?: {
        memory_storage_total_cost_limit?: number;
        memory_storage_count_limit?: number;
        disk_storage_size_limit?: number;
      };
    };

    StoreMessagesHandling: 'auto' | 'manual' | 'default';

    AdaptyStoreMessageType:
      | 'generic'
      | 'price_increase_consent'
      | 'billing_issue'
      | 'win_back_offer'
      | (string & {});

    CustomerIdentityParameters: {
      app_account_token?: string;
      obfuscated_account_id?: string;
    };

    'AdaptyPaywallProduct.Response': {
      vendor_product_id: string;
      flow_product_id?: string;
      adapty_product_id: string;
      access_level_id: string;
      product_type: string;
      paywall_product_index: number;
      paywall_variation_id: string;
      paywall_ab_test_name: string;
      paywall_name: string;
      web_purchase_url?: string;
      localized_description: string;
      localized_title: string;
      is_family_shareable?: boolean;
      region_code?: string;
      price: components['defs']['AdaptyPrice'];
      subscription?: components['defs']['AdaptyProduct.Subscription'];
      payload_data?: string;
    };

    AdaptyPrice: {
      amount: number;
      currency_code: string;
      currency_symbol?: string;
      localized_string: string;
    };

    'AdaptyPromotedProduct.Request': {
      purchase_intent_id?: string;
      vendor_product_id: string;
      subscription?: {
        pricing_terms?: {
          billing_plan_id: string;
        };
        offer?: {
          offer_identifier: components['defs']['AdaptySubscriptionOffer.Identifier'];
        };
      };
      payload_data?: string;
    };

    'AdaptyPromotedProduct.Response': {
      purchase_intent_id?: string;
      vendor_product_id: string;
      localized_description: string;
      localized_title: string;
      is_family_shareable?: boolean;
      region_code?: string;
      price: components['defs']['AdaptyPrice'];
      subscription?: components['defs']['AdaptyProduct.Subscription'];
      payload_data?: string;
    };

    AdaptySubscriptionPricingTerms: {
      billing_plan_id: string;
      billing_price: components['defs']['AdaptyPrice'];
      billing_period: components['defs']['AdaptySubscriptionPeriod'];
      commitment_info: components['defs']['AdaptySubscriptionCommitmentInfo'];
    };

    AdaptySubscriptionCommitmentInfo: {
      price: components['defs']['AdaptyPrice'];
      period: components['defs']['AdaptySubscriptionPeriod'];
    };

    'AdaptyProduct.Subscription': {
      group_identifier?: string;
      period: components['defs']['AdaptySubscriptionPeriod'];
      localized_period?: string;
      pricing_terms?: components['defs']['AdaptySubscriptionPricingTerms'];
      offer?: components['defs']['AdaptySubscriptionOffer'];
      renewal_type?: 'prepaid' | 'autorenewable';
      base_plan_id?: string;
    };

    'AdaptyPaywallProduct.Request': {
      vendor_product_id: string;
      adapty_product_id: string;
      access_level_id: string;
      product_type: string;
      paywall_product_index: number;
      subscription?: {
        pricing_terms?: {
          billing_plan_id: string;
        };
        offer?: {
          offer_identifier: components['defs']['AdaptySubscriptionOffer.Identifier'];
        };
      };
      paywall_variation_id: string;
      paywall_ab_test_name: string;
      paywall_name: string;
      web_purchase_url?: string;
      payload_data?: string;
    };

    AdaptySubscriptionOffer: {
      offer_identifier: components['defs']['AdaptySubscriptionOffer.Identifier'];
      phases: components['defs']['AdaptySubscriptionOffer.Phase'][];
      offer_tags?: string[];
    };

    'AdaptySubscriptionOffer.Phase': {
      price: components['defs']['AdaptyPrice'];
      number_of_periods: number;
      payment_mode: components['defs']['AdaptySubscriptionOffer.PaymentMode'];
      subscription_period: components['defs']['AdaptySubscriptionPeriod'];
      localized_subscription_period?: string;
      localized_number_of_periods?: string;
    };

    AdaptyOnboarding: {
      placement: components['defs']['AdaptyPlacement'];
      onboarding_id: string;
      onboarding_name: string;
      variation_id: string;
      remote_config?: components['defs']['AdaptyRemoteConfig'];
      onboarding_builder: {
        config_url: string;
      };
      payload_data?: string;
      response_created_at: number;
      request_locale: components['defs']['AdaptyLocale'];
    };

    AdaptyFlow: {
      placement: components['defs']['AdaptyPlacement'];
      flow_id: string;
      flow_name: string;
      variation_id: string;
      variation_name?: string;
      remote_configs?: components['defs']['AdaptyRemoteConfig'][];
      flow_version_id?: string;
      variations: components['defs']['AdaptyFlowPaywall'][];
      ui_schema?: {
        locales?: string[];
        default_locale?: string;
        layouts: {
          flow_layout_id: string;
        }[];
        grids: {
          platforms?: OneOf<['all', ('ios' | 'android')[]]>;
          devices?: OneOf<['all', ('phone' | 'tab')[]]>;
          custom_id?: string;
          h_breakpoints?: number[];
          v_breakpoints?: number[];
          cells: number[];
        }[];
      };
      payload_data?: string;
      response_created_at: number;
    };

    AdaptyFlowPaywall: {
      placement: components['defs']['AdaptyPlacement'];
      paywall_id: string;
      paywall_name: string;
      variation_id: string;
      products: components['defs']['AdaptyFlowPaywall.ProductReference'][];
      web_purchase_url?: string;
    };

    AdaptyPlacement: {
      developer_id: string;
      audience_name: string;
      revision: number;
      ab_test_name: string;
      is_tracking_purchases?: boolean;
      placement_audience_version_id: string;
    };

    AdaptyPlacementFetchPolicy: OneOf<
      [
        {
          type:
            | 'reload_revalidating_cache_data'
            | 'return_cache_data_else_load';
        },
        { type: 'return_cache_data_if_not_expired_else_load'; max_age: number },
      ]
    >;

    AdaptyRemoteConfig: {
      lang: components['defs']['AdaptyLocale'];
      data: string;
    };

    'AdaptyFlowPaywall.ProductReference': {
      flow_product_id?: string;
      vendor_product_id: string;
      adapty_product_id: string;
      access_level_id: string;
      product_type: string;
      base_plan_id?: string;
      offer_id?: string;
      pricing_terms?: {
        billing_plan_id: string;
        promotional_offer_id?: string;
        win_back_offer_id?: string;
      }[];
    };

    AdaptySubscriptionPeriod: {
      unit: components['defs']['AdaptySubscriptionPeriod.Unit'];
      number_of_units: number;
    };

    'AdaptySubscriptionPeriod.Unit':
      | 'day'
      | 'week'
      | 'month'
      | 'year'
      | 'unknown';

    AdaptyProfile: {
      profile_id: string;
      customer_user_id?: string;
      segment_hash: string;
      custom_attributes?: components['defs']['AdaptyProfile.CustomAttributes'];
      paid_access_levels?: {
        [key: string]: components['defs']['AdaptyProfile.AccessLevel'];
      };
      subscriptions?: {
        [key: string]: components['defs']['AdaptyProfile.Subscription'];
      };
      non_subscriptions?: {
        [key: string]: components['defs']['AdaptyProfile.NonSubscription'][];
      };
      virtual_currencies?: {
        [key: string]: components['defs']['AdaptyVirtualCurrencyBalance'];
      };
      timestamp: number;
      is_test_user: boolean;
      applied_attribution_sources?: string[];
    };

    AdaptyVirtualCurrencyBalance: {
      available: number;
    };

    'AdaptyProfile.AccessLevel': {
      id: string;
      is_active: boolean;
      vendor_product_id: string;
      store: string;
      activated_at: components['defs']['Date'];
      renewed_at?: components['defs']['Date'];
      expires_at?: components['defs']['Date'];
      is_lifetime: boolean;
      active_introductory_offer_type?: string;
      active_promotional_offer_type?: string;
      active_promotional_offer_id?: string;
      offer_id?: string;
      will_renew: boolean;
      is_in_grace_period: boolean;
      unsubscribed_at?: components['defs']['Date'];
      billing_issue_detected_at?: components['defs']['Date'];
      starts_at?: components['defs']['Date'];
      cancellation_reason?: string;
      billing_plan_id?: string;
      commitment?: components['defs']['AdaptyProfile.SubscriptionCommitmentInfo'];
      is_refund: boolean;
    };

    'AdaptyProfile.NonSubscription': {
      purchase_id: string;
      store: string;
      vendor_product_id: string;
      vendor_transaction_id?: string;
      purchased_at: components['defs']['Date'];
      is_sandbox: boolean;
      is_refund: boolean;
      is_consumable: boolean;
    };

    'AdaptyProfile.Subscription': {
      store: string;
      vendor_product_id: string;
      vendor_transaction_id: string;
      vendor_original_transaction_id: string;
      is_active: boolean;
      is_lifetime: boolean;
      activated_at: components['defs']['Date'];
      renewed_at?: components['defs']['Date'];
      expires_at?: components['defs']['Date'];
      starts_at?: components['defs']['Date'];
      unsubscribed_at?: components['defs']['Date'];
      billing_issue_detected_at?: components['defs']['Date'];
      is_in_grace_period: boolean;
      is_refund: boolean;
      is_sandbox: boolean;
      will_renew: boolean;
      active_introductory_offer_type?: string;
      active_promotional_offer_type?: string;
      active_promotional_offer_id?: string;
      offer_id?: string;
      cancellation_reason?: string;
      billing_plan_id: string;
      commitment?: components['defs']['AdaptyProfile.SubscriptionCommitmentInfo'];
    };

    'AdaptyProfile.SubscriptionCommitmentInfo': {
      billing_period_number: number;
      total_billing_periods: number;
      expires_at: components['defs']['Date'];
    };

    'AdaptyProfile.CustomAttributes': {
      [key: string]: string | number;
    };

    'AdaptyProfile.Gender': 'f' | 'm' | 'o';

    AdaptyProfileParameters: {
      first_name?: string;
      last_name?: string;
      gender?: components['defs']['AdaptyProfile.Gender'];
      birthday?: string;
      email?: string;
      phone_number?: string;
      att_status?: number;
      custom_attributes?: components['defs']['AdaptyProfile.CustomAttributes'];
      analytics_disabled?: boolean;
    };

    'AdaptySubscriptionOffer.Identifier': OneOf<
      [
        { id?: string; type: 'introductory' },
        { id: string; type: 'promotional' | 'win_back' },
        { id?: string; type: 'code' },
      ]
    >;

    'AdaptySubscriptionOffer.PaymentMode':
      | 'pay_as_you_go'
      | 'pay_up_front'
      | 'free_trial'
      | 'unknown';

    AdaptyPurchaseResult: OneOf<
      [
        {
          type: 'pending' | 'user_cancelled';
        },
        {
          type: 'success';
          profile: components['defs']['AdaptyProfile'];
          apple_jws_transaction?: string;
          google_purchase_token?: string;
        },
      ]
    >;

    AdaptyInstallationStatus: OneOf<
      [
        { status: 'not_available' | 'not_determined' },
        {
          status: 'determined';
          details: components['defs']['AdaptyInstallationDetails'];
        },
      ]
    >;

    AdaptyInstallationDetails: {
      install_id?: string;
      install_time: components['defs']['Date'];
      app_launch_count: number;
      payload?: string;
    };

    'AdaptyUI.CustomAssets': (
      | components['assets']['Color']
      | components['assets']['ColorGradient']
      | components['assets']['Image']
      | components['assets']['Video']
    )[];

    'AdaptyUI.FlowView': {
      id: string;
      placement_id: string;
      variation_id: string;
      locale?: components['defs']['AdaptyLocale'];
    };

    'AdaptyUI.OnboardingView': {
      id: string;
      placement_id: string;
      variation_id: string;
    };

    'AdaptyUI.UserAction': OneOf<
      [
        {
          type: 'close' | 'system_back';
        },
        {
          type: 'open_url';
          value: string;
          open_in: components['defs']['AdaptyWebPresentation'];
        },
        {
          type: 'custom';
          value: string;
          arguments?: Record<string, unknown>;
        },
      ]
    >;

    'AdaptyUI.Permission':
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

    'AdaptyUI.LocalizationStrategy': {
      resolver: 'auto' | 'system' | 'legacy';
      custom_id?: string;
    };

    'AdaptyUI.CustomTagsValues': {
      [key: string]: string;
    };

    'AdaptyUI.CustomTimersValues': {
      [key: string]: components['defs']['Date'];
    };

    'AdaptyUI.ProductPurchaseParameters': {
      [key: string]: components['defs']['AdaptyPurchaseParameters'];
    };

    'AdaptyUI.IOSPresentationStyle': 'full_screen' | 'page_sheet';

    AdaptyWebPresentation: 'browser_out_app' | 'browser_in_app';

    'AdaptyUI.DialogConfiguration': {
      title?: string;
      content?: string;
      default_action_title: string;
      secondary_action_title?: string;
    };

    'AdaptyUI.DialogActionType': 'primary' | 'secondary';

    AdaptyPurchaseParameters: {
      subscription_update_params?: components['defs']['AdaptySubscriptionUpdateParameters'];
      is_offer_personalized?: boolean;
    };

    AdaptySubscriptionUpdateParameters: {
      old_sub_vendor_product_id: string;
      replacement_mode:
        | 'charge_full_price'
        | 'deferred'
        | 'without_proration'
        | 'charge_prorated_price'
        | 'with_time_proration';
    };

    AdaptyRefundPreference:
      | 'no_preference'
      | 'grant'
      | 'decline'
      | 'grant_prorated'
      | (string & {});

    AdaptyRefundSaverSettings: {
      collecting_refund_data_consent?: boolean;
      collecting_refund_data_default: boolean;
      refund_preference: components['defs']['AdaptyRefundPreference'];
    };

    'AdaptyUI.OnboardingMeta': {
      onboarding_id: string;
      screen_cid: string;
      screen_index: number;
      total_screens: number;
    };

    'AdaptyUI.OnboardingsStateParams': {
      id: string;
      value: string;
      label: string;
    };

    SlotSetV1: {
      view_id: string;
      epoch: number | null;
      version: number;
      slots: components['defs']['SlotRecordV1'][];
    };

    SlotRecordV1: {
      handle: string;
      custom_type: string;
      custom_id: string;
      content_version: number;
      context: components['defs']['SlotContextV1'];
      offer: components['defs']['SlotOfferV1'] | null;
      visibility: components['defs']['SlotVisibilityV1'];
    };

    SlotContextV1: {
      payload: string | null;
      strings: {
        [key: string]: string | null;
      };
      bindings: {
        [key: string]: components['defs']['SlotJSON'];
      };
      assets: {
        [key: string]: components['defs']['SlotAssetV1'];
      };
      is_enabled: boolean;
    };

    SlotOfferV1: {
      token: number;
      kind: 'bootstrap' | 'bounded' | 'unbounded';
      max_width: number | null;
      proposed_height?: number | null;
      width_source: 'parent' | 'content' | 'unknown';
      height_policy: 'content_advisory';
      direction: 'ltr' | 'rtl';
    };

    SlotAssetV1: OneOf<
      [
        { type: 'color'; value: string },
        { type: 'image'; url: string },
        { type: 'unsupported' },
        null,
      ]
    >;

    SlotVisibilityV1: {
      visible: boolean;
      interactive: boolean;
    };

    SlotSendResult:
      | 'accepted'
      | 'detached'
      | 'disabled'
      | 'unavailable'
      | 'invalid'
      | 'timed_out'
      | 'queue_full';

    SlotFailure:
      | 'unsupported_content'
      | 'renderer_failed'
      | 'renderer_unavailable';

    SlotJSON:
      | null
      | boolean
      | number
      | string
      | components['defs']['SlotJSON'][]
      | {
          [key: string]: components['defs']['SlotJSON'];
        };
  };
  assets: {
    Color: {
      id: string;
      type: 'color';
      value: components['assets']['Color.Hex'];
    };

    'Color.Hex': string;

    ColorGradient: {
      id: string;
      type: 'linear-gradient';
      values: {
        color: components['assets']['Color.Hex'];
        p: number;
      }[];
      points: {
        x0: number;
        y0: number;
        x1: number;
        y1: number;
      };
    };

    Image: {
      id: string;
      type: 'image';
    } & OneOf<[{ value: string }, { asset_id: string }, { path: string }]>;

    Video: {
      id: string;
      type: 'video';
      h_res?: number;
      v_res?: number;
    } & OneOf<[{ asset_id: string }, { path: string }]>;
  };
}

export type $defs = Record<string, never>;

export type external = Record<string, never>;

export type operations = Record<string, never>;
