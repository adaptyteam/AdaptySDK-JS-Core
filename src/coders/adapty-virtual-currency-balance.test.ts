import { DefaultPlatformAdapter } from '@/adapters/defaults';
import { AdaptyError } from '@/adapty-error';
import { CoderFactory } from './factory';
import type { AdaptyVirtualCurrencyBalanceCoder } from './adapty-virtual-currency-balance';

describe('AdaptyVirtualCurrencyBalanceCoder', () => {
  let coder: AdaptyVirtualCurrencyBalanceCoder;

  beforeEach(() => {
    const factory = new CoderFactory({
      platform: new DefaultPlatformAdapter(),
      sdkMetadata: { sdkName: 'test', sdkVersion: '0.0.0' },
    });
    coder = factory.createVirtualCurrencyBalanceCoder();
  });

  it('decodes and encodes available', () => {
    expect(coder.decode({ available: 120 })).toEqual({ available: 120 });
    expect(coder.encode({ available: 0 })).toEqual({ available: 0 });
  });

  it('throws when available is missing', () => {
    expect.assertions(2);
    try {
      coder.decode({} as never);
    } catch (e) {
      expect(e).toBeInstanceOf(AdaptyError);
      expect((e as AdaptyError).adaptyCode).toBe(2006);
    }
  });
});
