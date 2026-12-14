import type { Converter } from './types';

// Coder for Record<string, T>
export class HashmapCoder<T extends Converter<any, any>> implements Converter<
  Record<string, ReturnType<T['decode']>>,
  Record<string, any>
> {
  private coder: T | null;

  constructor(coder: T | null) {
    this.coder = coder;
  }

  decode(
    input: Record<string, unknown>,
  ): Record<string, ReturnType<T['decode']>> {
    // fromEntries defines own keys, so "__proto__" stays a plain key
    return Object.fromEntries(
      Object.keys(input).map(key => {
        const property = input[key];
        return [key, this.coder?.decode(property) ?? property];
      }),
    );
  }

  encode(value: Record<string, any>): Record<string, unknown> {
    return Object.fromEntries(
      Object.keys(value).map(key => {
        const property = value[key];
        return [key, this.coder?.encode(property) ?? property];
      }),
    );
  }
}
