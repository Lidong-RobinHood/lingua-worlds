// ALGORITHMS §26.6: rotate the cue language (support languages known at ≥ B2 that the glosses cover) and the cue
// mode. The cue never affects grading.
import { CUE_ROTATION_BONUS } from '../config/defaults';
import type { Rng } from '../ports/platform';

export type CueMode = 'text' | 'paraphrase' | 'audio' | 'picture';
const STRONG = new Set(['native', 'B2', 'C1', 'C2']);

export function cueLanguages(supportLangs: readonly string[], repertoire: readonly { lang: string; level: string }[]): string[] {
  return supportLangs.filter((l) => repertoire.some((k) => k.lang === l && STRONG.has(k.level)));
}

export function chooseCue(i: { langs: readonly string[]; modes: readonly CueMode[]; last?: { lang: string; mode: CueMode }; rng: Rng }): { lang: string; mode: CueMode } {
  const modes = i.modes.length ? i.modes : (['text'] as const);
  const langs = i.langs.length ? i.langs : [''];
  let best: { lang: string; mode: CueMode }[] = [];
  let top = -Infinity;
  for (const lang of langs)
    for (const mode of modes) {
      const s = 1 + (i.last && lang !== i.last.lang ? CUE_ROTATION_BONUS : 0) + (i.last && mode !== i.last.mode ? 0.3 : 0);
      if (s > top + 1e-9) {
        top = s;
        best = [{ lang, mode }];
      } else if (Math.abs(s - top) <= 1e-9) best.push({ lang, mode });
    }
  return best[Math.floor(i.rng.next() * best.length)]!;
}
