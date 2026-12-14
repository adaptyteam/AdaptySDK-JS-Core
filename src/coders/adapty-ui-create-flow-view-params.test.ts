import type { IPlatformAdapter, PlatformOS } from '@/adapters/interfaces';
import { AdaptyUICreateFlowViewParamsCoder } from './adapty-ui-create-flow-view-params';
import type { CreateFlowViewParamsInput } from '@/ui-builder/types';
import { AdaptyError } from '@/adapty-error';
import { ErrorCodeName } from '@/types/error';
import type { AdaptyProductIdentifier } from '@/types';

describe('AdaptyUICreateFlowViewParamsCoder', () => {
  const createCoder = (OS: PlatformOS = 'ios') =>
    new AdaptyUICreateFlowViewParamsCoder({ OS } as IPlatformAdapter);
  let coder: AdaptyUICreateFlowViewParamsCoder;

  // Always sent: the request requires them.
  const localizationDefaults = {
    preferred_locales: [],
    localization_strategy: { resolver: 'auto' },
  };

  beforeEach(() => {
    coder = createCoder();
  });

  it('should encode basic params', () => {
    const input: CreateFlowViewParamsInput = {
      preferredLocales: [],
      prefetchProducts: true,
      loadTimeoutMs: 10000,
    };

    const result = coder.encode(input);

    expect(result).toEqual({
      ...localizationDefaults,
      preload_products: true,
      load_timeout: 10,
    });
  });

  it('should encode preferredLocales in order', () => {
    expect(coder.encode({ preferredLocales: ['pt-BR', 'en'] })).toStrictEqual({
      ...localizationDefaults,
      preferred_locales: ['pt-BR', 'en'],
    });
  });

  it('should ignore the removed locale key', () => {
    const input = {
      preferredLocales: [],
      locale: 'es',
    } as unknown as CreateFlowViewParamsInput;

    expect(coder.encode(input)).toStrictEqual(localizationDefaults);
  });

  it.each(['auto', 'system', 'legacy'] as const)(
    'should encode the %s resolver without custom_id',
    resolver => {
      expect(
        coder.encode(
          { preferredLocales: [], localizationStrategy: resolver },
          { customLocalizationResolverId: 'res-1' },
        ).localization_strategy,
      ).toStrictEqual({ resolver });
    },
  );

  it('should send custom_id with the auto fallback by default', () => {
    expect(
      coder.encode(
        {
          preferredLocales: [],
          localizationStrategy: { customResolver: () => 'en' },
        },
        { customLocalizationResolverId: 'res-1' },
      ).localization_strategy,
    ).toStrictEqual({ resolver: 'auto', custom_id: 'res-1' });
  });

  it('should send the fallbackResolver with custom_id', () => {
    expect(
      coder.encode(
        {
          preferredLocales: [],
          localizationStrategy: {
            customResolver: () => 'en',
            fallbackResolver: 'system',
          },
        },
        { customLocalizationResolverId: 'res-1' },
      ).localization_strategy,
    ).toStrictEqual({ resolver: 'system', custom_id: 'res-1' });
  });

  it('should throw rather than drop a customResolver without an id', () => {
    expect(() =>
      coder.encode({
        preferredLocales: [],
        localizationStrategy: { customResolver: () => 'en' },
      }),
    ).toThrow('no customLocalizationResolverId');
  });

  it.each<[string, unknown]>([
    [
      'an invalid strategy',
      { preferredLocales: [], localizationStrategy: 'sytem' },
    ],
    [
      'the old strategy shape',
      { preferredLocales: [], localizationStrategy: { resolver: 'system' } },
    ],
    [
      'a null customResolver',
      { preferredLocales: [], localizationStrategy: { customResolver: null } },
    ],
    ['missing preferredLocales', {}],
    ['invalid preferredLocales', { preferredLocales: [1] }],
  ])('should throw encodingFailed for %s', (_name, input) => {
    let error: unknown;
    try {
      coder.encode(input as CreateFlowViewParamsInput, {
        customLocalizationResolverId: 'res-1',
      });
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(AdaptyError);
    expect((error as AdaptyError).adaptyCode).toBe(
      ErrorCodeName.encodingFailed,
    );
  });

  it('should encode customLayoutId', () => {
    const input: CreateFlowViewParamsInput = {
      preferredLocales: [],
      customLayoutId: 'tablet_layout',
    };

    const result = coder.encode(input);

    expect(result).toEqual({
      ...localizationDefaults,
      custom_layout_id: 'tablet_layout',
    });
  });

  it('should not read unknown fields', () => {
    const input = {
      preferredLocales: ['en'],
      get unknown(): never {
        throw new Error('unknown read');
      },
    };

    expect(coder.encode(input)).toStrictEqual({
      ...localizationDefaults,
      preferred_locales: ['en'],
    });
  });

  it('should not take a strategy from an own __proto__ key', () => {
    const input = JSON.parse(
      '{"preferredLocales":[],"__proto__":{"localizationStrategy":"typo"}}',
    ) as CreateFlowViewParamsInput;

    expect(coder.encode(input)).toStrictEqual(localizationDefaults);
  });

  it('should omit custom_layout_id when customLayoutId is undefined', () => {
    expect(coder.encode({ preferredLocales: ['en'] })).not.toHaveProperty(
      'custom_layout_id',
    );
  });

  it('should encode custom tags', () => {
    const input: CreateFlowViewParamsInput = {
      preferredLocales: [],
      customTags: {
        USERNAME: 'John',
        CITY: 'New York',
      },
    };

    const result = coder.encode(input);

    expect(result).toEqual({
      ...localizationDefaults,
      custom_tags: {
        USERNAME: 'John',
        CITY: 'New York',
      },
    });
  });

  it('should encode custom timers', () => {
    const date = new Date('2024-01-01T12:00:00.000Z');
    const input: CreateFlowViewParamsInput = {
      preferredLocales: [],
      customTimers: {
        TIMER1: date,
      },
    };

    const result = coder.encode(input);

    expect(result).toEqual({
      ...localizationDefaults,
      custom_timers: {
        TIMER1: '2024-01-01T12:00:00.000Z',
      },
    });
  });

  it('should encode color assets', () => {
    const input: CreateFlowViewParamsInput = {
      preferredLocales: [],
      customAssets: {
        primaryColor: {
          type: 'color',
          argb: 0xffff0000, // Red
        },
        secondaryColor: {
          type: 'color',
          rgba: 0x00ff00ff, // Green
        },
        tertiaryColor: {
          type: 'color',
          rgb: 0x0000ff, // Blue
        },
      },
    };

    const result = coder.encode(input);

    expect(result.custom_assets).toEqual([
      {
        id: 'primaryColor',
        type: 'color',
        value: '#ff0000ff',
      },
      {
        id: 'secondaryColor',
        type: 'color',
        value: '#00ff00ff',
      },
      {
        id: 'tertiaryColor',
        type: 'color',
        value: '#0000ffff',
      },
    ]);
  });

  it('should encode image assets', () => {
    const input: CreateFlowViewParamsInput = {
      preferredLocales: [],
      customAssets: {
        base64Image: {
          type: 'image',
          base64:
            'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
        },
        assetImage: {
          type: 'image',
          relativeAssetPath: 'images/test.png',
        },
      },
    };

    const result = coder.encode(input);

    expect(result.custom_assets).toEqual([
      {
        id: 'base64Image',
        type: 'image',
        value:
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
      },
      {
        id: 'assetImage',
        type: 'image',
        asset_id: 'images/test.png',
      },
    ]);
  });

  it('should encode gradient assets', () => {
    const input: CreateFlowViewParamsInput = {
      preferredLocales: [],
      customAssets: {
        gradient1: {
          type: 'linear-gradient',
          values: [
            { p: 0, argb: 0xffff0000 },
            { p: 1, argb: 0xff0000ff },
          ],
          points: { x0: 0, y0: 0, x1: 1, y1: 1 },
        },
      },
    };

    const result = coder.encode(input);

    expect(result.custom_assets).toEqual([
      {
        id: 'gradient1',
        type: 'linear-gradient',
        values: [
          { color: '#ff0000ff', p: 0 },
          { color: '#0000ffff', p: 1 },
        ],
        points: { x0: 0, y0: 0, x1: 1, y1: 1 },
      },
    ]);
  });

  it('should encode product purchase parameters', () => {
    const productId: AdaptyProductIdentifier = {
      vendorProductId: 'com.example.product',
      adaptyProductId: 'adapty_product_id',
    };

    const input: CreateFlowViewParamsInput = {
      preferredLocales: [],
      productPurchaseParams: [
        {
          productId,
          params: {
            android: {
              isOfferPersonalized: true,
            },
          },
        },
      ],
    };

    const result = coder.encode(input);

    // AdaptyPurchaseParamsCoder only processes Android params on Android platform
    // On other platforms it returns empty object
    expect(result.product_purchase_parameters).toEqual({
      adapty_product_id: {},
    });
  });

  it('should encode product purchase parameters on Android', () => {
    coder = createCoder('android');
    const productId: AdaptyProductIdentifier = {
      vendorProductId: 'com.example.product',
      adaptyProductId: 'adapty_product_id',
    };

    const input: CreateFlowViewParamsInput = {
      preferredLocales: [],
      productPurchaseParams: [
        {
          productId,
          params: {
            android: {
              isOfferPersonalized: true,
            },
          },
        },
      ],
    };

    const result = coder.encode(input);

    expect(result.product_purchase_parameters).toEqual({
      adapty_product_id: {
        is_offer_personalized: true,
      },
    });
  });

  it('should encode asset_id with android suffixes on Android', () => {
    coder = createCoder('android');
    const input: CreateFlowViewParamsInput = {
      preferredLocales: [],
      customAssets: {
        imgRel: { type: 'image', relativeAssetPath: 'images/test.png' },
        videoRel: { type: 'video', relativeAssetPath: 'videos/intro.mp4' },
        imgFL: {
          type: 'image',
          fileLocation: {
            ios: { fileName: 'ios_name.png' },
            android: { relativeAssetPath: 'images/rel.png' },
          },
        },
        videoFL: {
          type: 'video',
          fileLocation: {
            ios: { fileName: 'ios_video.mp4' },
            android: { rawResName: 'intro' },
          },
        },
      },
    };

    const result = coder.encode(input);
    expect(result.custom_assets).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'imgRel',
          asset_id: 'images/test.pnga',
        }),
        expect.objectContaining({
          id: 'videoRel',
          asset_id: 'videos/intro.mp4a',
        }),
        expect.objectContaining({ id: 'imgFL', asset_id: 'images/rel.pnga' }),
        expect.objectContaining({ id: 'videoFL', asset_id: 'intror' }),
      ]),
    );
  });

  it('should encode android.enableSafeArea to enable_safe_area_paddings', () => {
    expect(
      coder.encode({ preferredLocales: [], android: { enableSafeArea: true } }),
    ).toEqual({
      ...localizationDefaults,
      enable_safe_area_paddings: true,
    });
    expect(
      coder.encode({
        preferredLocales: [],
        android: { enableSafeArea: false },
      }),
    ).toEqual({
      ...localizationDefaults,
      enable_safe_area_paddings: false,
    });
  });

  it('should omit enable_safe_area_paddings when android.enableSafeArea is undefined', () => {
    const input: CreateFlowViewParamsInput = {
      preferredLocales: [],
      prefetchProducts: true,
    };
    const result = coder.encode(input);
    expect(result).not.toHaveProperty('enable_safe_area_paddings');

    const emptyAndroid: CreateFlowViewParamsInput = {
      preferredLocales: [],
      android: {},
    };
    expect(coder.encode(emptyAndroid)).not.toHaveProperty(
      'enable_safe_area_paddings',
    );
  });

  it('should handle input with only an empty preferredLocales', () => {
    const input: CreateFlowViewParamsInput = { preferredLocales: [] };

    const result = coder.encode(input);

    expect(result).toStrictEqual(localizationDefaults);
  });

  it('should encode startPayload as start_payload', () => {
    const startPayload = { userName: 'Ann', visits: 3, tags: ['a'] };

    const result = coder.encode({ preferredLocales: [], startPayload });

    expect(result).toStrictEqual({
      ...localizationDefaults,
      start_payload: { userName: 'Ann', visits: 3, tags: ['a'] },
    });
  });

  it('should omit start_payload when startPayload is undefined', () => {
    expect(coder.encode({ preferredLocales: [] })).not.toHaveProperty(
      'start_payload',
    );
  });

  it('should omit start_payload when startPayload is explicitly undefined', () => {
    expect(
      coder.encode({ preferredLocales: [], startPayload: undefined }),
    ).not.toHaveProperty('start_payload');
  });

  it.each([
    ['null', null],
    ['an array', []],
    ['a string', 'x'],
    ['a function', () => {}],
  ])(
    'should throw encodingFailed for %s startPayload',
    (_name, startPayload) => {
      let error: unknown;
      try {
        coder.encode({
          preferredLocales: [],
          startPayload,
        } as unknown as CreateFlowViewParamsInput);
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(AdaptyError);
      expect((error as AdaptyError).adaptyCode).toBe(
        ErrorCodeName.encodingFailed,
      );
      expect((error as AdaptyError).message).toContain('startPayload');
    },
  );
});
