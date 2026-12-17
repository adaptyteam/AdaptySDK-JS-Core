import { AdaptyError } from '@/adapty-error';
import { LogContext } from '../logger';
import { ErrorConverter } from './error-coder';
import type { CoderFactory } from './factory';
import type { Converter } from './types';

const AdaptyTypes = [
  'AdaptyError',
  'AdaptyProfile',
  'AdaptyPurchaseResult',
  'AdaptyFlow',
  'AdaptyPaywallProduct',
  'AdaptyPromotedProduct',
  'AdaptyOnboarding',
  'AdaptyRefundSaverSettings',
  'AdaptyRemoteConfig',
  'AdaptyInstallationStatus',
  'AdaptyInstallationDetails',
  'AdaptyUiView',
  'AdaptyUiDialogActionType',
  'AdaptyUiOnboardingMeta',
  'AdaptyUiOnboardingStateParams',
  'AdaptyUiOnboardingStateUpdatedAction',
  'Array<AdaptyPaywallProduct>',
  'Array<AdaptyStoreMessageType>',
  'BridgeError',
  'String',
  'Boolean',
  'Void',
] as const;

export type AdaptyType = (typeof AdaptyTypes)[number];

interface AdaptyResult<T> {
  success?: T;
  error?: AdaptyResultError;
}

interface AdaptyResultError {
  adaptyCode: number;
  message: string;
  detail?: string;
}

export function parseMethodResult<T>(
  factory: CoderFactory,
  input: string,
  resultType: AdaptyType,
  ctx?: LogContext,
): T {
  const log = ctx?.decode({ methodName: 'parseMethodResult' });
  log?.start(() => ({ input }));

  let obj: AdaptyResult<unknown>;

  // Attempt to parse the input into a JSON object
  try {
    obj = JSON.parse(input);
  } catch (error) {
    const adaptyError = AdaptyError.failedToDecode(
      `Failed to decode native response. JSON.parse raised an error: ${
        (error as Error)?.message || ''
      }`,
    );

    log?.failed(() => ({ error: adaptyError.message }));
    throw adaptyError;
  }

  if (obj.hasOwnProperty('success')) {
    if (
      [
        'String',
        'Boolean',
        'Void',
        'AdaptyUiView',
        'AdaptyUiDialogActionType',
        'Array<AdaptyStoreMessageType>',
      ].includes(resultType)
    ) {
      return obj.success as T;
    }

    const coder = getCoder(factory, resultType, ctx);
    return coder?.decode(obj.success);
  } else if (obj.hasOwnProperty('error')) {
    const coder = getCoder(factory, 'AdaptyError', ctx);
    const errorData = coder?.decode(obj.error);
    throw (coder as ErrorConverter<any>).getError(errorData);
  } else {
    const adaptyError = AdaptyError.failedToDecode(
      `Failed to decode native response. Response does not have expected "success" or "error" property`,
    );
    log?.failed(() => ({ error: adaptyError.message }));
    throw adaptyError;
  }
}

export function parseCommonEvent(
  factory: CoderFactory,
  event: string,
  input: string,
  ctx?: LogContext,
) {
  let obj: Record<string, unknown>;
  try {
    obj = JSON.parse(input);
  } catch (error) {
    throw AdaptyError.failedToDecode(
      `Failed to decode event: ${(error as Error)?.message}`,
    );
  }
  switch (event) {
    case 'did_load_latest_profile':
      return getCoder(factory, 'AdaptyProfile', ctx)?.decode(obj['profile']);
    case 'did_receive_promoted_purchase':
      return getCoder(factory, 'AdaptyPromotedProduct', ctx)?.decode(
        obj['product'],
      );
    case 'on_installation_details_success':
      return getCoder(factory, 'AdaptyInstallationDetails', ctx)?.decode(
        obj['details'],
      );
    case 'on_installation_details_fail':
      return getCoder(factory, 'AdaptyError', ctx)?.decode(obj['error']);
    default:
      return null;
  }
}

function getCoder(
  factory: CoderFactory,
  type: AdaptyType,
  ctx?: LogContext,
): Converter<any, any> | ErrorConverter<any> | null {
  ctx?.stack;

  switch (type as AdaptyType) {
    case 'AdaptyError':
      return factory.createNativeErrorCoder();
    case 'AdaptyProfile':
      return factory.createProfileCoder();
    case 'AdaptyFlow':
      return factory.createFlowCoder();
    case 'AdaptyPaywallProduct':
      return factory.createPaywallProductCoder();
    case 'AdaptyPromotedProduct':
      return factory.createPromotedProductCoder();
    case 'AdaptyRefundSaverSettings':
      return factory.createRefundSaverSettingsCoder();
    case 'AdaptyRemoteConfig':
      return factory.createRemoteConfigCoder();
    case 'AdaptyOnboarding':
      return factory.createOnboardingCoder();
    case 'AdaptyPurchaseResult':
      return factory.createPurchaseResultCoder();
    case 'AdaptyInstallationStatus':
      return factory.createInstallationStatusCoder();
    case 'AdaptyInstallationDetails':
      return factory.createInstallationDetailsCoder();
    case 'AdaptyUiOnboardingMeta':
      return factory.createUiOnboardingMetaCoder();
    case 'AdaptyUiOnboardingStateParams':
      return factory.createUiOnboardingStateParamsCoder();
    case 'AdaptyUiOnboardingStateUpdatedAction':
      return factory.createUiOnboardingStateUpdatedActionCoder();
    case 'BridgeError':
      return factory.createBridgeErrorCoder();
    case 'Array<AdaptyPaywallProduct>':
      return factory.createPaywallProductArrayCoder();
    case 'String':
      return null;
  }
  // @ts-ignore
  throw AdaptyError.failedToDecode(
    `Failed to decode native response. Response has unexpected "type" property: ${type}`,
  );
}
