import { AdaptyError } from '@/adapty-error';
import type { IPlatformAdapter } from '@/adapters/interfaces';
import type {
  CreateFlowViewParamsInput,
  AdaptyCustomAsset,
} from '@/ui-builder/types';
import type { FileLocation } from '@/types/inputs';
import type { Def, Req } from '@/types/schema';
import { readFlowViewParams } from '@/ui-builder/flow-localization-strategy';
import { AdaptyPurchaseParamsCoder } from './adapty-purchase-params';
import {
  colorToHex,
  extractBase64Data,
  formatDateUTC,
  resolveAssetId,
} from './utils';

type Model = CreateFlowViewParamsInput;
type Serializable = Omit<
  Req['AdaptyUICreateFlowView.Request'],
  'method' | 'flow'
>;

export interface CreateFlowViewParamsEncodeOptions {
  /**
   * Id of the custom localization resolver, as returned by
   * `FlowLocalizationResolverRegistry.register`. Required when
   * `localizationStrategy` has a `customResolver`: without it native would never
   * ask the resolver, so `encode` throws instead of dropping it silently.
   */
  customLocalizationResolverId?: string;
}

export class AdaptyUICreateFlowViewParamsCoder {
  constructor(private readonly platform: IPlatformAdapter) {}

  /**
   * @throws {AdaptyError} `encodingFailed` for invalid `preferredLocales` or
   * `localizationStrategy` (untyped JS input), or for a custom resolver without
   * `customLocalizationResolverId`. The removed `locale` param is ignored.
   */
  encode(
    data: Model,
    options: CreateFlowViewParamsEncodeOptions = {},
  ): Serializable {
    // Everything is encoded from the validated snapshot; `data` is read only once
    const checked = readFlowViewParams(data);
    if (checked.problem !== undefined) {
      throw AdaptyError.failedToEncode(checked.problem);
    }
    const params = checked.params;
    const { preferredLocales, localizationStrategy: strategyInput } = params;

    const strategy = strategyInput ?? 'auto';
    let localizationStrategy: Def['AdaptyUI.LocalizationStrategy'];
    if (typeof strategy === 'string') {
      localizationStrategy = { resolver: strategy };
    } else {
      if (options.customLocalizationResolverId === undefined) {
        throw AdaptyError.failedToEncode(
          'localizationStrategy.customResolver is set, but no customLocalizationResolverId was given: register the resolver first',
        );
      }
      localizationStrategy = {
        resolver: strategy.fallbackResolver ?? 'auto',
        custom_id: options.customLocalizationResolverId,
      };
    }

    const result: Serializable = {
      preferred_locales: preferredLocales,
      localization_strategy: localizationStrategy,
    };

    if (params.customLayoutId !== undefined) {
      result.custom_layout_id = params.customLayoutId;
    }

    if (params.prefetchProducts !== undefined) {
      result.preload_products = params.prefetchProducts;
    }

    if (params.android?.enableSafeArea !== undefined) {
      result.enable_safe_area_paddings = params.android.enableSafeArea;
    }

    if (params.loadTimeoutMs !== undefined) {
      result.load_timeout = params.loadTimeoutMs / 1000;
    }

    if (params.customTags) {
      result.custom_tags = params.customTags;
    }

    if (params.customTimers) {
      result.custom_timers = this.encodeCustomTimers(params.customTimers);
    }

    if (params.customAssets) {
      result.custom_assets = this.encodeCustomAssets(params.customAssets);
    }

    if (params.productPurchaseParams) {
      result.product_purchase_parameters = this.encodeProductPurchaseParams(
        params.productPurchaseParams,
      );
    }

    return result;
  }

  private encodeCustomTimers(
    timers: Record<string, Date>,
  ): Def['AdaptyUI.CustomTimersValues'] {
    const result: Record<string, string> = {};
    for (const key in timers) {
      if (timers.hasOwnProperty(key)) {
        const date = timers[key];
        if (date instanceof Date) {
          result[key] = formatDateUTC(date);
        }
      }
    }
    return result;
  }

  private encodeCustomAssets(
    assets: Record<string, AdaptyCustomAsset>,
  ): Def['AdaptyUI.CustomAssets'] {
    const getAssetId = (
      asset: { relativeAssetPath: string } | { fileLocation: FileLocation },
    ): string => {
      return resolveAssetId(asset, this.platform.OS) || '';
    };

    return Object.entries(assets)
      .map(([id, asset]): Def['AdaptyUI.CustomAssets'][number] | undefined => {
        switch (asset.type) {
          case 'image':
            return 'base64' in asset
              ? {
                  id,
                  type: 'image',
                  value: extractBase64Data(asset.base64),
                }
              : {
                  id,
                  type: 'image',
                  asset_id: getAssetId(asset),
                };

          case 'video':
            return {
              id,
              type: 'video',
              asset_id: getAssetId(asset),
            };

          case 'color':
            let value: string;

            if ('argb' in asset) {
              value = colorToHex.fromARGB(asset.argb);
            } else if ('rgba' in asset) {
              value = colorToHex.fromRGBA(asset.rgba);
            } else if ('rgb' in asset) {
              value = colorToHex.fromRGB(asset.rgb);
            } else {
              return undefined;
            }

            return {
              id,
              type: 'color',
              value,
            };

          case 'linear-gradient':
            const { values, points = {} } = asset;
            const { x0 = 0, y0 = 0, x1 = 1, y1 = 0 } = points;

            const colorStops = values
              .map(({ p, ...colorInput }) => {
                let color: string;

                if ('argb' in colorInput) {
                  color = colorToHex.fromARGB(colorInput.argb);
                } else if ('rgba' in colorInput) {
                  color = colorToHex.fromRGBA(colorInput.rgba);
                } else if ('rgb' in colorInput) {
                  color = colorToHex.fromRGB(colorInput.rgb);
                } else {
                  return undefined;
                }

                return { color, p };
              })
              .filter(
                (v): v is { color: string; p: number } => v !== undefined,
              );

            if (colorStops.length !== values.length) return undefined;

            return {
              id,
              type: 'linear-gradient',
              values: colorStops,
              points: { x0, y0, x1, y1 },
            };

          default:
            return undefined;
        }
      })
      .filter(
        (item): item is Def['AdaptyUI.CustomAssets'][number] =>
          item !== undefined,
      );
  }

  private encodeProductPurchaseParams(
    params: CreateFlowViewParamsInput['productPurchaseParams'],
  ): Def['AdaptyUI.ProductPurchaseParameters'] {
    if (!params) return {};

    const purchaseParamsCoder = new AdaptyPurchaseParamsCoder(this.platform);
    return Object.fromEntries(
      params.map(({ productId, params }) => [
        productId.adaptyProductId,
        purchaseParamsCoder.encode(params),
      ]),
    );
  }
}
