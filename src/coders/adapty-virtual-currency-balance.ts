import type { Def } from '@/types/schema';
import type { AdaptyVirtualCurrencyBalance } from '../types';
import type { Properties } from './types';
import { SimpleCoder } from './coder';

type Model = AdaptyVirtualCurrencyBalance;
type Serializable = Def['AdaptyVirtualCurrencyBalance'];

export class AdaptyVirtualCurrencyBalanceCoder extends SimpleCoder<
  Model,
  Serializable
> {
  protected properties: Properties<Model, Serializable> = {
    available: {
      key: 'available',
      required: true,
      type: 'number',
    },
  };
}
