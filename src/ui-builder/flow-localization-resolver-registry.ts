import { generateId } from '@/utils/generate-id';
import type { FlowDidAskLocalizationEvent } from '@/types/flow-events';
import type { FlowCustomLocalizationResolver } from './types';

/**
 * The outcome of asking a custom localization resolver: the chosen
 * localization, or the reason there is none.
 */
export type FlowLocalizationResolution =
  | { locale: string }
  | {
      locale?: undefined;
      reason:
        | 'unknown_resolver'
        | 'no_answer'
        | 'invalid_answer'
        | 'promise'
        | 'threw';
      /** What the resolver (or its `then` getter) threw. */
      error?: unknown;
    };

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
   * Asks the resolver the event is addressed to, synchronously.
   *
   * @returns the chosen localization id, or the reason there is none, so that
   * the caller answers without a result and native uses the fallback resolver.
   * Never throws: a throwing resolver or `then` getter gives `threw`; a
   * thenable gives `promise` and gets a no-op rejection handler.
   */
  resolve(event: FlowDidAskLocalizationEvent): FlowLocalizationResolution {
    const resolver = this.resolvers.get(event.resolverId);
    if (!resolver) {
      return { reason: 'unknown_resolver' };
    }

    let answer: unknown;
    try {
      answer = resolver([...event.preferredLocales], {
        ...event.source,
        locales: [...event.source.locales],
      });
      if (typeof answer === 'string') {
        return { locale: answer };
      }
      if (answer === undefined) {
        return { reason: 'no_answer' };
      }
      // `then` is read once: a getter may answer differently on a second read
      const then =
        (typeof answer === 'object' || typeof answer === 'function') &&
        answer !== null
          ? (answer as { then?: unknown }).then
          : undefined;
      if (typeof then === 'function') {
        silenceThenable(answer, then);
        return { reason: 'promise' };
      }
    } catch (error) {
      return { reason: 'threw', error };
    }
    return { reason: 'invalid_answer' };
  }
}

const noop = () => undefined;

// Attaches no-op handlers asynchronously, like Promise resolution; a throwing call is swallowed.
// Reflect.apply: an own `call` on the saved function can't skip the handlers.
function silenceThenable(thenable: unknown, then: Function): void {
  Promise.resolve()
    .then(() => {
      Reflect.apply(then, thenable, [noop, noop]);
    })
    .catch(noop);
}
