import { RefundPreference } from './index';

describe('RefundPreference', () => {
  it('exposes grant_prorated', () => {
    expect(RefundPreference.GrantProrated).toBe('grant_prorated');
  });

  it('lists all known values', () => {
    expect(Object.values(RefundPreference)).toEqual([
      'no_preference',
      'grant',
      'decline',
      'grant_prorated',
    ]);
  });

  it('accepts values unknown to this SDK version', () => {
    const custom: RefundPreference = 'future_value';
    expect(custom).toBe('future_value');
  });
});
