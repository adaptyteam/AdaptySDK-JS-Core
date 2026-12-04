import type { FlowDidAskLocalizationEvent } from '@/types/flow-events';
import { FlowLocalizationResolverRegistry } from './flow-localization-resolver-registry';

const askEvent = (resolverId: string): FlowDidAskLocalizationEvent => ({
  id: 'flow_view_did_ask_localization',
  eventId: 'evt-1',
  resolverId,
  preferredLocales: ['pt-BR', 'en'],
  source: { locales: ['en', 'pt'], defaultLocale: 'en' },
});

describe('FlowLocalizationResolverRegistry', () => {
  let registry: FlowLocalizationResolverRegistry;

  beforeEach(() => {
    registry = new FlowLocalizationResolverRegistry();
  });

  it('routes the ask to the resolver with the matching id', () => {
    const first = jest.fn(() => 'en');
    const second = jest.fn(() => 'pt');
    registry.register(first);
    const id = registry.register(second);

    expect(registry.resolve(askEvent(id))).toStrictEqual({ locale: 'pt' });
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith(['pt-BR', 'en'], {
      locales: ['en', 'pt'],
      defaultLocale: 'en',
    });
  });

  it('reports an unknown or unregistered resolver', () => {
    const resolver = jest.fn(() => 'en');
    const id = registry.register(resolver);
    registry.unregister(id);

    expect(registry.has(id)).toBe(false);
    expect(registry.resolve(askEvent(id))).toStrictEqual({
      reason: 'unknown_resolver',
    });
    expect(registry.resolve(askEvent('unknown'))).toStrictEqual({
      reason: 'unknown_resolver',
    });
    expect(resolver).not.toHaveBeenCalled();
  });

  it('reports undefined as no answer', () => {
    const id = registry.register(() => undefined);

    expect(registry.resolve(askEvent(id))).toStrictEqual({
      reason: 'no_answer',
    });
  });

  it.each([null, 42, {}, ['en']])('reports %p as an invalid answer', answer => {
    const id = registry.register(() => answer as unknown as string | undefined);

    expect(registry.resolve(askEvent(id))).toStrictEqual({
      reason: 'invalid_answer',
    });
  });

  it('reports a rejecting promise without an unhandled rejection', async () => {
    const id = registry.register(
      () => Promise.reject(new Error('late')) as unknown as string | undefined,
    );

    expect(registry.resolve(askEvent(id))).toStrictEqual({
      reason: 'promise',
    });
    await new Promise(setImmediate);
  });

  it('reports a thenable and gives it a rejection handler', async () => {
    const then = jest.fn();
    const id = registry.register(
      () => ({ then }) as unknown as string | undefined,
    );

    expect(registry.resolve(askEvent(id))).toStrictEqual({
      reason: 'promise',
    });
    await new Promise(setImmediate);
    expect(then).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
    );
  });

  it('reads then once and handles the rejection behind it', async () => {
    const rejected = Promise.reject(new Error('late'));
    const then = rejected.then.bind(rejected);
    let reads = 0;
    const answer = {
      get then() {
        reads++;
        return reads === 1 ? then : undefined;
      },
    };
    const onUnhandled = jest.fn();
    process.on('unhandledRejection', onUnhandled);
    try {
      const id = registry.register(
        () => answer as unknown as string | undefined,
      );

      expect(registry.resolve(askEvent(id))).toStrictEqual({
        reason: 'promise',
      });
      await new Promise(setImmediate);
      await new Promise(setImmediate);
      expect(reads).toBe(1);
      expect(onUnhandled).not.toHaveBeenCalled();
    } finally {
      process.off('unhandledRejection', onUnhandled);
    }
  });

  it('handles the rejection when the saved then has call = undefined', async () => {
    const rejected = Promise.reject(new Error('late'));
    const then = rejected.then.bind(rejected);
    Object.defineProperty(then, 'call', { value: undefined });
    const answer = { then };
    const onUnhandled = jest.fn();
    process.on('unhandledRejection', onUnhandled);
    try {
      const id = registry.register(
        () => answer as unknown as string | undefined,
      );

      expect(registry.resolve(askEvent(id))).toStrictEqual({
        reason: 'promise',
      });
      await new Promise(setImmediate);
      await new Promise(setImmediate);
      expect(onUnhandled).not.toHaveBeenCalled();
    } finally {
      process.off('unhandledRejection', onUnhandled);
    }
  });

  it('calls a thenable then with the thenable as this', async () => {
    const answer = {
      then: jest.fn(function (this: unknown) {
        return this;
      }),
    };
    const id = registry.register(() => answer as unknown as string | undefined);

    registry.resolve(askEvent(id));
    expect(answer.then).not.toHaveBeenCalled();
    await new Promise(setImmediate);
    expect(answer.then).toHaveBeenCalledTimes(1);
    expect(answer.then.mock.contexts[0]).toBe(answer);
  });

  it('survives a thenable whose then throws when called', async () => {
    const id = registry.register(
      () =>
        ({
          then() {
            throw new Error('then');
          },
        }) as unknown as string | undefined,
    );
    const onUnhandled = jest.fn();
    process.on('unhandledRejection', onUnhandled);
    try {
      expect(registry.resolve(askEvent(id))).toStrictEqual({
        reason: 'promise',
      });
      await new Promise(setImmediate);
      await new Promise(setImmediate);
      expect(onUnhandled).not.toHaveBeenCalled();
    } finally {
      process.off('unhandledRejection', onUnhandled);
    }
  });

  it('reports a throwing then getter as threw', () => {
    const error = new Error('getter');
    const answer = {
      get then(): never {
        throw error;
      },
    };
    const id = registry.register(() => answer as unknown as string | undefined);

    expect(registry.resolve(askEvent(id))).toStrictEqual({
      reason: 'threw',
      error,
    });
  });

  it('reports a throwing resolver with its error', () => {
    const error = new Error('boom');
    const id = registry.register(() => {
      throw error;
    });

    expect(registry.resolve(askEvent(id))).toStrictEqual({
      reason: 'threw',
      error,
    });
  });

  it('does not let the resolver mutate the event', () => {
    const event = askEvent(
      registry.register((preferred, source) => {
        preferred.push('fr');
        source.locales.push('fr');
        return 'en';
      }),
    );

    registry.resolve(event);

    expect(event.preferredLocales).toStrictEqual(['pt-BR', 'en']);
    expect(event.source.locales).toStrictEqual(['en', 'pt']);
  });

  it('registers under a caller-chosen id', () => {
    expect(registry.register(() => 'pt', 'fixed')).toBe('fixed');

    expect(registry.resolve(askEvent('fixed'))).toStrictEqual({ locale: 'pt' });
  });

  it('rebinding an id replaces the resolver', () => {
    registry.register(() => 'en', 'fixed');
    registry.register(() => 'pt', 'fixed');

    expect(registry.resolve(askEvent('fixed'))).toStrictEqual({ locale: 'pt' });
  });

  it('gives distinct ids', () => {
    const ids = Array.from({ length: 50 }, () => registry.register(() => 'en'));

    expect(new Set(ids).size).toBe(ids.length);
  });
});
