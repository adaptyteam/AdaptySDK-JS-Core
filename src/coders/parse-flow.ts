import { AdaptyError } from '@/adapty-error';
import { LogContext } from '../logger';
import { ErrorConverter } from './error-coder';
import type { CoderFactory } from './factory';
import type { Converter } from './types';
import type {
  AdaptyPaywallProduct,
  AdaptyProfile,
  AdaptyPurchaseResult,
  WebPresentation,
} from '@/types';
import {
  FLOW_ASK_LOCALIZATION_EVENT_ID,
  FlowEventId,
  type FlowDidAskLocalizationEvent,
  type FlowEventView,
  type ParsedFlowEvent,
  type FlowUserAction,
} from '@/types/flow-events';
import { FLOW_CUSTOM_ELEMENTS_CHANGED_EVENT_ID } from '@/types/native-events';

// Re-export types for convenience
export {
  FlowEventId,
  type FlowEventIdType,
  type FlowEventView,
  type FlowDidAppearEvent,
  type FlowDidDisappearEvent,
  type FlowDidPerformActionEvent,
  type FlowUserAction,
  type FlowDidSelectProductEvent,
  type FlowDidStartPurchaseEvent,
  type FlowDidFinishPurchaseEvent,
  type FlowDidFailPurchaseEvent,
  type FlowDidStartRestoreEvent,
  type FlowDidFinishRestoreEvent,
  type FlowDidFailRestoreEvent,
  type FlowDidReceiveErrorEvent,
  type FlowDidFailLoadingProductsEvent,
  type FlowDidFinishWebPaymentNavigationEvent,
  type FlowDidRequestAppReviewEvent,
  type FlowDidReceiveAnalyticEvent,
  type FlowDidAskPermissionEvent,
  type FlowObserverDidInitiatePurchaseEvent,
  type FlowObserverDidInitiateRestoreEvent,
  type ParsedFlowEvent,
  FLOW_ASK_LOCALIZATION_EVENT_ID,
  type FlowDidAskLocalizationEvent,
} from '@/types/flow-events';

function parseEventJson(input: string): Record<string, unknown> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (error) {
    throw AdaptyError.failedToDecode(
      `Failed to decode event: ${(error as Error)?.message}`,
    );
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw AdaptyError.failedToDecode('Failed to decode event: not an object');
  }
  return parsed as Record<string, unknown>;
}

function requireNonEmptyString(
  obj: Record<string, unknown>,
  key: string,
): string {
  const value = obj[key];
  if (typeof value !== 'string' || value === '') {
    throw AdaptyError.failedToDecode(
      `Failed to decode ${String(obj['id'])}: ${key} must be a non-empty string`,
    );
  }
  return value;
}

function toStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];
}

/**
 * Parses `flow_view_did_ask_localization`, which {@link parseFlowEvent} skips
 * because it carries no view. Returns `null` for any other event.
 *
 * @throws AdaptyError when `event_id` or `resolver_id` is missing: such an ask
 * cannot be answered, and asking a resolver for it would be wasted work.
 */
export function parseFlowLocalizationEvent(
  input: string,
): FlowDidAskLocalizationEvent | null {
  const obj = parseEventJson(input);
  if (obj['id'] !== FLOW_ASK_LOCALIZATION_EVENT_ID) {
    return null;
  }

  const defaultLocale = obj['default_locale'];
  return {
    id: FLOW_ASK_LOCALIZATION_EVENT_ID,
    eventId: requireNonEmptyString(obj, 'event_id'),
    resolverId: requireNonEmptyString(obj, 'resolver_id'),
    preferredLocales: toStringArray(obj['preferred_locales']),
    source: {
      locales: toStringArray(obj['locales']),
      ...(typeof defaultLocale === 'string' && { defaultLocale }),
    },
  };
}

// Parser
export function parseFlowEvent(
  factory: CoderFactory,
  input: string,
  ctx?: LogContext,
): ParsedFlowEvent | null {
  const obj = parseEventJson(input);

  const eventId = obj['id'] as string | undefined;
  // View-less events: the localization ask (see parseFlowLocalizationEvent)
  // and the wrapper-internal custom elements slot set.
  if (
    !eventId?.startsWith('flow_view_') ||
    eventId === FLOW_ASK_LOCALIZATION_EVENT_ID ||
    eventId === FLOW_CUSTOM_ELEMENTS_CHANGED_EVENT_ID
  ) {
    return null;
  }

  const viewObj = obj['view'] as Record<string, unknown>;
  const view: FlowEventView = {
    id: viewObj['id'] as string,
    placementId: viewObj['placement_id'] as string,
    variationId: viewObj['variation_id'] as string,
    locale: viewObj['locale'] as string | undefined,
  };

  switch (eventId) {
    case FlowEventId.DidAppear:
      return {
        id: eventId,
        view,
      };

    case FlowEventId.DidDisappear:
      return {
        id: eventId,
        view,
      };

    case FlowEventId.DidPerformAction: {
      const actionObj = obj['action'] as Record<string, unknown>;
      return {
        id: eventId,
        view,
        action: parseFlowUserAction(actionObj),
      };
    }

    case FlowEventId.DidSelectProduct:
      return {
        id: eventId,
        view,
        productId: (obj['product_id'] as string) ?? '',
      };

    case FlowEventId.DidStartPurchase:
      return {
        id: eventId,
        view,
        product: getFlowCoder(factory, 'product', ctx)!.decode(
          obj['product'],
        ) as AdaptyPaywallProduct,
      };

    case FlowEventId.DidFinishPurchase:
      return {
        id: eventId,
        view,
        purchaseResult: getFlowCoder(factory, 'purchaseResult', ctx)!.decode(
          obj['purchased_result'],
        ) as AdaptyPurchaseResult,
        product: getFlowCoder(factory, 'product', ctx)!.decode(
          obj['product'],
        ) as AdaptyPaywallProduct,
      };

    case FlowEventId.DidFailPurchase: {
      const errorCoder = getFlowCoder(
        factory,
        'error',
        ctx,
      ) as ErrorConverter<any>;
      const decodedError = errorCoder.decode(obj['error']);
      return {
        id: eventId,
        view,
        error: errorCoder.getError(decodedError),
        product: getFlowCoder(factory, 'product', ctx)!.decode(
          obj['product'],
        ) as AdaptyPaywallProduct,
      };
    }

    case FlowEventId.DidStartRestore:
      return {
        id: eventId,
        view,
      };

    case FlowEventId.DidFinishRestore:
      return {
        id: eventId,
        view,
        profile: getFlowCoder(factory, 'profile', ctx)!.decode(
          obj['profile'],
        ) as AdaptyProfile,
      };

    case FlowEventId.DidFailRestore: {
      const errorCoder = getFlowCoder(
        factory,
        'error',
        ctx,
      ) as ErrorConverter<any>;
      const decodedError = errorCoder.decode(obj['error']);
      return {
        id: eventId,
        view,
        error: errorCoder.getError(decodedError),
      };
    }

    case FlowEventId.DidReceiveError: {
      const errorCoder = getFlowCoder(
        factory,
        'error',
        ctx,
      ) as ErrorConverter<any>;
      const decodedError = errorCoder.decode(obj['error']);
      return {
        id: eventId,
        view,
        error: errorCoder.getError(decodedError),
      };
    }

    case FlowEventId.DidFailLoadingProducts: {
      const errorCoder = getFlowCoder(
        factory,
        'error',
        ctx,
      ) as ErrorConverter<any>;
      const decodedError = errorCoder.decode(obj['error']);
      return {
        id: eventId,
        view,
        error: errorCoder.getError(decodedError),
      };
    }

    case FlowEventId.DidFinishWebPaymentNavigation:
      return {
        id: eventId,
        view,
        product: obj['product']
          ? (getFlowCoder(factory, 'product', ctx)!.decode(
              obj['product'],
            ) as AdaptyPaywallProduct)
          : undefined,
        error: obj['error']
          ? (() => {
              const errorCoder = getFlowCoder(
                factory,
                'error',
                ctx,
              ) as ErrorConverter<any>;
              const decodedError = errorCoder.decode(obj['error']);
              return errorCoder.getError(decodedError);
            })()
          : undefined,
      };

    case FlowEventId.DidRequestAppReview:
      return {
        id: eventId,
        view,
      };

    case FlowEventId.DidReceiveAnalyticEvent: {
      const params = obj['params'];
      return {
        id: eventId,
        view,
        name: typeof obj['name'] === 'string' ? obj['name'] : '',
        params:
          typeof params === 'object' && params !== null
            ? (params as Record<string, unknown>)
            : {},
      };
    }

    case FlowEventId.DidAskPermission:
      return {
        id: eventId,
        view,
        eventId: typeof obj['event_id'] === 'string' ? obj['event_id'] : '',
        permission:
          typeof obj['permission'] === 'string' ? obj['permission'] : '',
        customArgs:
          typeof obj['custom_args'] === 'object' && obj['custom_args'] !== null
            ? (obj['custom_args'] as Record<string, string>)
            : {},
      };

    case FlowEventId.ObserverDidInitiatePurchase:
      return {
        id: eventId,
        view,
        eventId: typeof obj['event_id'] === 'string' ? obj['event_id'] : '',
        product: getFlowCoder(factory, 'product', ctx)!.decode(
          obj['product'],
        ) as AdaptyPaywallProduct,
      };

    case FlowEventId.ObserverDidInitiateRestore:
      return {
        id: eventId,
        view,
        eventId: typeof obj['event_id'] === 'string' ? obj['event_id'] : '',
      };

    default:
      return null;
  }
}

function parseFlowUserAction(
  actionObj: Record<string, unknown>,
): FlowUserAction {
  const type = actionObj['type'] as FlowUserAction['type'];
  switch (type) {
    case 'open_url':
      return {
        type,
        value: actionObj['value'] as string,
        openIn: actionObj['open_in'] as WebPresentation,
      };
    case 'custom': {
      const args = actionObj['arguments'];
      return {
        type,
        value: actionObj['value'] as string,
        args:
          typeof args === 'object' && args !== null && !Array.isArray(args)
            ? (args as Record<string, unknown>)
            : {},
      };
    }
    case 'close':
    case 'system_back':
      return { type };
  }
}

type FlowCoderType = 'product' | 'profile' | 'purchaseResult' | 'error';

function getFlowCoder(
  factory: CoderFactory,
  type: FlowCoderType,
  _ctx?: LogContext,
): Converter<any, any> | ErrorConverter<any> {
  switch (type) {
    case 'product':
      return factory.createPaywallProductCoder();
    case 'profile':
      return factory.createProfileCoder();
    case 'purchaseResult':
      return factory.createPurchaseResultCoder();
    case 'error':
      return factory.createNativeErrorCoder();
  }
}
