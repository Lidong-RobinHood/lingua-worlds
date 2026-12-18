// LANGUAGE_PACK_SPEC §3.7 (ja reading aids, ADR-0052 Proposed): furigana from the build-time token readings (fugashi +
// UniDic, never from an LLM). `alignRuby` puts the reading over each kanji run and leaves okurigana and other kana
// outside the ruby (食べる → 食[た]べる); when the kana of the word do not fit the reading there is no furigana rather
// than a wrong one. Per kanji run, not per kanji: splitting a run needs per-kanji reading data the pack does not ship.
import type { ReadingAids, ReadingAnnotation } from '@lw/core';

const KANA = /[぀-ヿ]/u;
const HAS_KANJI = /[㐀-鿿々]/u;
const hira = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Ruby spans over the non-kana runs of `surface` so that kana + ruby spell `reading` (hiragana); undefined if they cannot. */
export function alignRuby(surface: string, reading: string): ReadingAnnotation[] | undefined {
  if (!reading || !HAS_KANJI.test(surface)) return undefined;
  const runs: { start: number; end: number; kana: boolean }[] = [];
  for (let i = 0; i < surface.length; i++) {
    const kana = KANA.test(surface[i]!);
    const last = runs[runs.length - 1];
    if (last && last.kana === kana) last.end = i + 1;
    else runs.push({ start: i, end: i + 1, kana });
  }
  // small ヶ between kanji reads が, か or け (鬼ヶ島)
  const literal = (s: string) => [...s].map((c) => (c === 'ヶ' || c === 'ケ' ? '[がかけ]' : esc(hira(c)))).join('');
  const m = new RegExp(`^${runs.map((r) => (r.kana ? literal(surface.slice(r.start, r.end)) : '(.+?)')).join('')}$`, 'u').exec(hira(reading));
  if (!m) return undefined;
  let g = 1;
  return runs.filter((r) => !r.kana).map((r) => ({ start: r.start, end: r.end, ruby: m[g++]! }));
}

/**
 * Show all / smart (hide for known words) / none (ADR-0052). Owner decision 10 Dec 2026 (ADR-0073): furigana on every
 * word below N3 (N5–N4, and before any level estimate), off from N3 up; the learner's own pick always wins.
 */
export const N3_D0 = 44;
export const readingAids: ReadingAids = {
  modes: ['always', 'auto-known', 'never'],
  defaultMode: 'never',
  levelDefault: { below: N3_D0, mode: 'always' },
  annotate: (seg) => alignRuby(seg.text, seg.surfaceReading ?? seg.reading ?? ''),
};
