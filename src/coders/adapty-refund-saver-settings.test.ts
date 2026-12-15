import { DefaultPlatformAdapter } from '@/adapters/defaults';
import { AdaptyError } from '@/adapty-error';
import type { Def } from '@/types/schema';
import { CoderFactory } from './factory';
import type { AdaptyRefundSaverSettingsCoder } from './adapty-refund-saver-settings';

type MockDef = Def['AdaptyRefundSaverSettings'];

const sample: MockDef = {
  collecting_refund_data_consent: true,
  collecting_refund_data_default: false,
  refund_preference: 'grant_prorated',
};

function expectDecodingFailed(fn: () => unknown) {
  expect.assertions(2);
  try {
    fn();
  } catch (e) {
    expect(e).toBeInstanceOf(AdaptyError);
    expect((e as AdaptyError).adaptyCode).toBe(2006);
  }
}

describe('AdaptyRefundSaverSettingsCoder', () => {
  let coder: AdaptyRefundSaverSettingsCoder;

  beforeEach(() => {
    const factory = new CoderFactory({
      platform: new DefaultPlatformAdapter(),
      sdkMetadata: { sdkName: 'test', sdkVersion: '0.0.0' },
    });
    coder = factory.createRefundSaverSettingsCoder();
  });

  it('decodes all fields', () => {
    expect(coder.decode(sample)).toEqual({
      collectingRefundDataConsent: true,
      appDefaultCollectingRefundDataConsent: false,
      refundPreference: 'grant_prorated',
    });
  });

  it('keeps consent false', () => {
    const result = coder.decode({
      ...sample,
      collecting_refund_data_consent: false,
    });
    expect(result.collectingRefundDataConsent).toBe(false);
  });

  it('leaves consent undefined when it is absent', () => {
    const { collecting_refund_data_consent: _omit, ...rest } = sample;
    const result = coder.decode(rest);
    expect(result.collectingRefundDataConsent).toBeUndefined();
  });

  it('decodes an unknown refund preference verbatim', () => {
    const result = coder.decode({
      ...sample,
      refund_preference: 'grant_partial',
    });
    expect(result.refundPreference).toBe('grant_partial');
  });

  it('throws decodingFailed without collecting_refund_data_default', () => {
    const { collecting_refund_data_default: _omit, ...rest } = sample;
    expectDecodingFailed(() => coder.decode(rest as MockDef));
  });

  it('throws decodingFailed when refund_preference is not a string', () => {
    expectDecodingFailed(() =>
      coder.decode({ ...sample, refund_preference: 1 } as unknown as MockDef),
    );
  });

  it('round-trips encode(decode(x))', () => {
    expect(coder.encode(coder.decode(sample))).toEqual(sample);
  });

  it('round-trips without collecting_refund_data_consent', () => {
    const { collecting_refund_data_consent: _omit, ...rest } = sample;
    const encoded = coder.encode(coder.decode(rest));
    expect(encoded).toEqual(rest);
    expect(encoded).not.toHaveProperty('collecting_refund_data_consent');
  });
});
