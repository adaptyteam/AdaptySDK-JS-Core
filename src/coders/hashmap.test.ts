import { DefaultPlatformAdapter } from '@/adapters/defaults';
import { CoderFactory } from './factory';
import { HashmapCoder } from './hashmap';

describe('HashmapCoder', () => {
  const factory = new CoderFactory({
    platform: new DefaultPlatformAdapter(),
    sdkMetadata: { sdkName: 'test', sdkVersion: '0.0.0' },
  });
  const coder = new HashmapCoder(factory.createVirtualCurrencyBalanceCoder());

  it('keeps an own __proto__ key on decode', () => {
    const result = coder.decode(JSON.parse('{"__proto__":{"available":1}}'));

    expect(Object.keys(result)).toEqual(['__proto__']);
    expect(Object.getPrototypeOf(result)).toBe(Object.prototype);
    expect(Object.getOwnPropertyDescriptor(result, '__proto__')?.value).toEqual(
      { available: 1 },
    );
  });

  it('keeps an own __proto__ key on encode', () => {
    const result = coder.encode(JSON.parse('{"__proto__":{"available":1}}'));

    expect(Object.keys(result)).toEqual(['__proto__']);
    expect(Object.getPrototypeOf(result)).toBe(Object.prototype);
    expect(Object.getOwnPropertyDescriptor(result, '__proto__')?.value).toEqual(
      { available: 1 },
    );
  });
});
