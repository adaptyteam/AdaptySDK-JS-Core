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

  it('routes the ask to the resolver with the matching id', async () => {
    const first = jest.fn(() => 'en');
    const second = jest.fn(() => 'pt');
    registry.register(first);
    const id = registry.register(second);

    await expect(registry.resolve(askEvent(id))).resolves.toBe('pt');
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith(['pt-BR', 'en'], {
      locales: ['en', 'pt'],
      defaultLocale: 'en',
    });
  });

  it('awaits async resolvers', async () => {
    const id = registry.register(async () => 'pt');

    await expect(registry.resolve(askEvent(id))).resolves.toBe('pt');
  });

  it.each([null, undefined, 42])(
    'returns undefined for a non-string answer (%p)',
    async answer => {
      const id = registry.register(
        () => answer as unknown as string | null | undefined,
      );

      await expect(registry.resolve(askEvent(id))).resolves.toBeUndefined();
    },
  );

  it('returns undefined for an unknown or unregistered resolver', async () => {
    const resolver = jest.fn(() => 'en');
    const id = registry.register(resolver);
    registry.unregister(id);

    expect(registry.has(id)).toBe(false);
    await expect(registry.resolve(askEvent(id))).resolves.toBeUndefined();
    await expect(
      registry.resolve(askEvent('unknown')),
    ).resolves.toBeUndefined();
    expect(resolver).not.toHaveBeenCalled();
  });

  it('rejects when the resolver throws', async () => {
    const id = registry.register(() => {
      throw new Error('boom');
    });

    await expect(registry.resolve(askEvent(id))).rejects.toThrow('boom');
  });

  it('does not let the resolver mutate the event', async () => {
    const event = askEvent(
      registry.register((preferred, source) => {
        preferred.push('fr');
        source.locales.push('fr');
        return 'en';
      }),
    );

    await registry.resolve(event);

    expect(event.preferredLocales).toStrictEqual(['pt-BR', 'en']);
    expect(event.source.locales).toStrictEqual(['en', 'pt']);
  });

  it('registers under a caller-chosen id', async () => {
    expect(registry.register(() => 'pt', 'fixed')).toBe('fixed');

    await expect(registry.resolve(askEvent('fixed'))).resolves.toBe('pt');
  });

  it('rebinding an id replaces the resolver', async () => {
    registry.register(() => 'en', 'fixed');
    registry.register(() => 'pt', 'fixed');

    await expect(registry.resolve(askEvent('fixed'))).resolves.toBe('pt');
  });

  it('gives distinct ids', () => {
    const ids = Array.from({ length: 50 }, () => registry.register(() => 'en'));

    expect(new Set(ids).size).toBe(ids.length);
  });
});
