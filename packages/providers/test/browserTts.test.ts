// ARCHITECTURE §3.3 BrowserTTS (ADR-0052): local voices only (golden rule 9), nothing spoken without a voice.
import { describe, expect, it } from 'vitest';
import { BrowserTTS } from '../src/platform/web/BrowserTTS';
import type { SynthLike } from '../src/platform/web/BrowserTTS';

const voices = [
  { voiceURI: 'net-ja', name: 'Network JA', lang: 'ja-JP', localService: false },
  { voiceURI: 'local-ja', name: 'Local JA', lang: 'ja-JP', localService: true },
  { voiceURI: 'local-fr-ca', name: 'Local FR-CA', lang: 'fr-CA', localService: true },
  { voiceURI: 'local-fr', name: 'Local FR', lang: 'fr_FR', localService: true },
];
function fake() {
  const spoken: { text: string; voice: string | undefined; lang: string; rate: number }[] = [];
  let cancelled = 0;
  const synth: SynthLike = {
    getVoices: () => voices,
    speak: (u) => {
      spoken.push({ text: (u as unknown as { text: string }).text, voice: u.voice?.voiceURI, lang: u.lang, rate: u.rate });
      u.onend?.();
    },
    cancel: () => void cancelled++,
  };
  const tts = new BrowserTTS(synth, (text) => ({ text, lang: '', rate: 1, voice: null, onend: null, onerror: null }) as never);
  return { tts, spoken, cancelled: () => cancelled };
}

describe('BrowserTTS', () => {
  it('ADR-0078: tries the region fallbacks in order before any voice of the language', async () => {
    const { tts, spoken } = fake();
    await (await tts.speak('a', { lang: 'fr-BE' })).done;
    await (await tts.speak('b', { lang: 'fr-BE', langFallbacks: ['fr-CH', 'fr-FR'] })).done;
    expect(spoken.map((x) => x.voice)).toEqual(['local-fr-ca', 'local-fr']);
  });
  it('lists only local voices of the language', async () => {
    const { tts } = fake();
    expect((await tts.listVoices('ja-JP')).map((v) => v.id)).toEqual(['local-ja']);
    expect((await tts.listVoices('fr-FR')).map((v) => v.id)).toEqual(['local-fr-ca', 'local-fr']);
    expect(await tts.listVoices('es-ES')).toEqual([]);
  });
  it('speaks with the local voice that matches the region, never a network voice', async () => {
    const { tts, spoken } = fake();
    await (await tts.speak('流れる', { lang: 'ja-JP' })).done;
    await (await tts.speak('maison', { lang: 'fr-FR', rate: 0.8 })).done;
    expect(spoken).toEqual([
      { text: '流れる', voice: 'local-ja', lang: 'ja-JP', rate: 1 },
      { text: 'maison', voice: 'local-fr', lang: 'fr_FR', rate: 0.8 },
    ]);
  });
  it('does nothing without a voice or without platform speech', async () => {
    const { tts, spoken } = fake();
    await (await tts.speak('casa', { lang: 'es-ES' })).done;
    expect(spoken).toEqual([]);
    const none = new BrowserTTS(undefined, () => ({}) as never);
    expect(await none.listVoices('ja-JP')).toEqual([]);
    await (await none.speak('x', { lang: 'ja-JP' })).done;
  });
});
