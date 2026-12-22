// ADR-0099: output filter for the story-guide chat model. A small model sometimes answers in the wrong language or
// script, pastes a link, rambles or repeats itself; the caller then says a built-in line instead. Pure; the language
// facts (script, English marker words) come from the pack, never from this file. It never grades or corrects.
export interface GuideFilterOpts {
  /** The script the guide must write in: `cjk` = kana and han, `latin` = Latin letters (any accents). */
  script: 'cjk' | 'latin';
  /** Longest reply in characters (default 240). */
  maxChars?: number;
  /** Most sentences (default 3). */
  maxSentences?: number;
  /** Words of the support language that must not dominate the reply (for example English `the`, `you`, `is`). */
  foreignWords?: readonly string[];
  /** The guide's previous replies, to catch repeats. */
  previous?: readonly string[];
}
export type GuideVerdict = { ok: true; text: string } | { ok: false; reason: 'empty' | 'script' | 'foreign' | 'link' | 'long' | 'repeat' | 'markup' };

const CJK = /[\u3040-\u30ff\u3400-\u9fff\uff66-\uff9f]/g;
const LATIN = /[A-Za-z\u00c0-\u024f]/g;
const OTHER = /[\u0400-\u04ff\u0600-\u06ff\uac00-\ud7af\u0e00-\u0e7f]/g;
const sentences = (t: string): string[] => t.split(/(?<=[.!?。！？])\s*/u).filter((s) => s.trim());

export function filterGuideReply(raw: string, o: GuideFilterOpts): GuideVerdict {
  const text = raw.replace(/<think>[\s\S]*?<\/think>/g, '').replace(/\s*\n+\s*/g, ' ').trim();
  if (!text) return { ok: false, reason: 'empty' };
  if (/https?:|www\.|@\w|\.(com|org|net)\b|[`*#_]{2,}|<\/?\w+>|^\s*[-*]\s|\|/.test(text)) return { ok: false, reason: /https?:|www\.|@\w|\.(com|org|net)\b/.test(text) ? 'link' : 'markup' };
  if (text.length > (o.maxChars ?? 240) || sentences(text).length > (o.maxSentences ?? 3)) return { ok: false, reason: 'long' };
  const cjk = (text.match(CJK) ?? []).length;
  const latin = (text.match(LATIN) ?? []).length;
  const other = (text.match(OTHER) ?? []).length;
  const letters = cjk + latin + other;
  if (other > 0) return { ok: false, reason: 'script' };
  if (o.script === 'cjk' ? cjk < 0.5 * letters || cjk < 2 : cjk > 0) return { ok: false, reason: 'script' };
  if (o.foreignWords?.length) {
    const words = text.toLowerCase().match(/[\p{L}']+/gu) ?? [];
    const bad = new Set(o.foreignWords.map((w) => w.toLowerCase()));
    if (words.length && words.filter((w) => bad.has(w)).length >= Math.max(2, words.length * 0.2)) return { ok: false, reason: 'foreign' };
  }
  const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  if (o.previous?.some((p) => norm(p) === norm(text))) return { ok: false, reason: 'repeat' };
  const ss = sentences(text).map(norm);
  if (new Set(ss).size < ss.length) return { ok: false, reason: 'repeat' };
  return { ok: true, text };
}
