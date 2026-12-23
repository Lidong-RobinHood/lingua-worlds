// "Take a short walk" / "One more mini-round?" is offered only when that round has something in it: its address and its
// plan come from one place (walkRound.ts).
import { describe, expect, it } from 'vitest';
import { ContentUnavailable } from '@lw/core';
import { WALK_MINUTES, walkHasItems, walkHref } from './walkRound';

type Input = Parameters<typeof walkHasItems>[0];

function setup(result: () => Promise<unknown>) {
  const seen: Record<string, unknown>[] = [];
  const s = { runner: { prepareNext: async () => ({}), plan: async (a: Record<string, unknown>) => (seen.push(a), result()) } };
  const entry = { loadFloor: async () => undefined, pack: { manifest: { bcp47: 'x' }, text: {} } };
  const profile = { id: 'p', uiLang: 'en', repertoire: { languages: [] } };
  const input = { s, entry, profile, langs: [{ lang: 'xx', role: 'study', profile: 'grow' }], lang: 'xx', context: 'desk', place: 'a b' } as unknown as Input;
  return { input, seen };
}

describe('the extra mini-round', () => {
  it('one address for it: two minutes, the same context and place', () => {
    expect(walkHref({ lang: 'xx', context: 'desk', place: 'a b' })).toBe(`/session/new?lang=xx&minutes=${WALK_MINUTES}&context=desk&place=a%20b`);
    expect(walkHref({ lang: 'xx', context: 'home' })).toBe('/session/new?lang=xx&minutes=2&context=home');
  });

  it('is planned with what its address says, and offered when it has items', async () => {
    const { input, seen } = setup(async () => ({ steps: [{ task: { unitId: 'u' } }] }));
    await expect(walkHasItems(input)).resolves.toBe(true);
    expect(seen[0]).toMatchObject({ minutes: WALK_MINUTES, context: 'desk', place: 'a b', soundOff: false, lang: 'xx' });
  });

  it('is not offered when nothing is due or new', async () => {
    const { input } = setup(async () => ({ steps: [] }));
    await expect(walkHasItems(input)).resolves.toBe(false);
  });

  it('is not offered when the sentences cannot be fetched', async () => {
    const { input } = setup(async () => {
      throw new ContentUnavailable('piece');
    });
    await expect(walkHasItems(input)).resolves.toBe(false);
  });
});
