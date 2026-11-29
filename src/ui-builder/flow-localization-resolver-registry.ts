import { generateId } from '@/utils/generate-id';
import type { FlowDidAskLocalizationEvent } from '@/types/flow-events';
import type { FlowCustomLocalizationResolver } from './types';

/**
 * Keeps the custom localization resolvers of flow views being created, so that
 * `flow_view_did_ask_localization` can be routed to the right one.
 *
 * @remarks
 * The ask arrives before the view exists, so it is matched by the resolver id
 * sent in `localization_strategy.custom_id`, not by view id. A wrapper registers
 * the resolver before `adapty_ui_create_flow_view`, passes the id to the params
 * coder, and unregisters it once the request settles.
 *
 * @internal
 */
export class FlowLocalizationResolverRegistry {
  private readonly resolvers = new Map<
    string,
    FlowCustomLocalizationResolver
  >();

  /**
   * Registers `resolver` and returns its id for `localization_strategy.custom_id`.
   * Pass `id` to keep it stable across re-registrations (rebinding replaces the resolver).
   */
  register(resolver: FlowCustomLocalizationResolver, id?: string): string {
    let resolvedId = id ?? generateId();
    while (id === undefined && this.resolvers.has(resolvedId)) {
      resolvedId = generateId();
    }
    this.resolvers.set(resolvedId, resolver);
    return resolvedId;
  }

  unregister(id: string): void {
    this.resolvers.delete(id);
  }

  has(id: string): boolean {
    return this.resolvers.has(id);
  }

  /**
   * Asks the resolver the event is addressed to.
   *
   * @returns the chosen localization id, or `undefined` to let the native
   * fallback resolver choose (unknown resolver id, or a non-string answer).
   * Rejects if the resolver throws; answer without a result then.
   */
  async resolve(
    event: FlowDidAskLocalizationEvent,
  ): Promise<string | undefined> {
    const resolver = this.resolvers.get(event.resolverId);
    if (!resolver) {
      return undefined;
    }

    const result = await resolver([...event.preferredLocales], {
      ...event.source,
      locales: [...event.source.locales],
    });
    return typeof result === 'string' ? result : undefined;
  }
}
