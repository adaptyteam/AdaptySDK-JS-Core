import type { Def } from '@/types/schema';
import type { AdaptyRefundSaverSettings } from '../types';
import type { Properties } from './types';
import { SimpleCoder } from './coder';

type Model = AdaptyRefundSaverSettings;
type Serializable = Def['AdaptyRefundSaverSettings'];

export class AdaptyRefundSaverSettingsCoder extends SimpleCoder<
  Model,
  Serializable
> {
  protected properties: Properties<Model, Serializable> = {
    collectingRefundDataConsent: {
      key: 'collecting_refund_data_consent',
      required: false,
      type: 'boolean',
    },
    appDefaultCollectingRefundDataConsent: {
      key: 'collecting_refund_data_default',
      required: true,
      type: 'boolean',
    },
    // Open string: unknown values are kept as is
    refundPreference: {
      key: 'refund_preference',
      required: true,
      type: 'string',
    },
  };
}
