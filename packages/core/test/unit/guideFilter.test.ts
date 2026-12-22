import { describe, expect, it } from 'vitest';
import { filterGuideReply } from '../../src/ai/GuideFilter';

const EN = ['the', 'you', 'is', 'and', 'what'];
describe('filterGuideReply (ADR-0099)', () => {
  it('accepts a short question in the right script', () => {
    expect(filterGuideReply('¡Hola! ¿Qué fruta quieres hoy?', { script: 'latin', foreignWords: EN })).toEqual({ ok: true, text: '¡Hola! ¿Qué fruta quieres hoy?' });
    expect(filterGuideReply('こんにちは。何がほしいですか。', { script: 'cjk' }).ok).toBe(true);
  });
  it('rejects the wrong script and the wrong language', () => {
    expect(filterGuideReply('これは何ですか。', { script: 'latin' })).toMatchObject({ ok: false, reason: 'script' });
    expect(filterGuideReply('Hello, what is the weather like today?', { script: 'cjk' })).toMatchObject({ ok: false, reason: 'script' });
    expect(filterGuideReply('What is the price and do you like it?', { script: 'latin', foreignWords: EN })).toMatchObject({ ok: false, reason: 'foreign' });
    expect(filterGuideReply('Привет, как дела?', { script: 'latin' })).toMatchObject({ ok: false, reason: 'script' });
  });
  it('rejects links, markup, long and empty replies', () => {
    expect(filterGuideReply('Mira www.ejemplo.com ahora', { script: 'latin' })).toMatchObject({ reason: 'link' });
    expect(filterGuideReply('**Hola** amigo', { script: 'latin' })).toMatchObject({ reason: 'markup' });
    expect(filterGuideReply('Hola. Hola. Hola. Hola.', { script: 'latin' })).toMatchObject({ ok: false });
    expect(filterGuideReply('a'.repeat(300), { script: 'latin' })).toMatchObject({ reason: 'long' });
    expect(filterGuideReply('<think>x</think>', { script: 'latin' })).toMatchObject({ reason: 'empty' });
  });
  it('rejects a repeat of the previous reply and strips thinking text', () => {
    expect(filterGuideReply('¿Qué tal?', { script: 'latin', previous: ['¿Qué tal?'] })).toMatchObject({ reason: 'repeat' });
    expect(filterGuideReply('<think>hmm</think>¿Y tú?', { script: 'latin' })).toEqual({ ok: true, text: '¿Y tú?' });
  });
});
