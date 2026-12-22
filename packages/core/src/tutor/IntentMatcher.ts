// ADR-0093 IntentMatcher: scores a learner line against the accepted forms of the open intents. Signals: the pack
// normaliser (strict and folded), token overlap with lemmas, character bigrams (the only signal for scripts without
// spaces), edit distance (typos, missing accents) and the intent's required word groups. It rejects off-topic lines
// instead of guessing. Pure and deterministic; never grades, never writes evidence.
import { HELP_STEPS, INTENT_MATCH } from '../config/defaults';
import { dice, diffTokens, prepare, rawTokens, slipDistance, tokenF1, type DiffPart, type Prepared } from './textTools';
import type { TutorPackText } from './types';

export interface MatchCandidate {
  id: string;
  accepts: readonly string[];
  required?: readonly (readonly string[])[] | undefined;
}

export type MatchHow = 'exact' | 'accents' | 'close' | 'keywords' | 'fuzzy';

export interface LineDiff {
  parts: DiffPart[];
  /** every word is there, in another order */
  reordered: boolean;
  /** only accents or case differ */
  accentsOnly: boolean;
}

export interface Match {
  id: string;
  confidence: number;
  /** the accepted form the line is closest to */
  closest: string;
  how: MatchHow;
  diff: LineDiff;
}

export interface MatchResult {
  /** two candidates fit equally well (verdict 'near') */
  tie?: boolean;
  /** `match` accept; `near` the line is probably this but not sure (ask "did you mean"); `none` off-topic or unclear */
  verdict: 'match' | 'near' | 'none';
  best?: Match;
  ranked: Match[];
}

export class IntentMatcher {
  private readonly cache = new Map<string, Prepared>();
  constructor(
    private readonly pack: TutorPackText,
    private readonly cfg = INTENT_MATCH,
  ) {}

  prep(text: string): Prepared {
    let p = this.cache.get(text);
    if (!p) {
      p = prepare(text, this.pack);
      if (this.cache.size > 2000) this.cache.clear();
      this.cache.set(text, p);
    }
    return p;
  }

  /** The first word or two of a text, cut from the original spelling (step 2 of the help: characters for unspaced scripts). */
  startOf(text: string): string {
    const { words, chars } = this.words(text);
    const n = chars ? HELP_STEPS.startChars : HELP_STEPS.startWords;
    let at = 0;
    for (const w of words.slice(0, n)) {
      const i = text.indexOf(w, at);
      if (i < 0) break;
      at = i + w.length;
    }
    return text.slice(0, at).trim();
  }

  /** Display words of a text and whether it is a script without spaces (for "the first word or two"). */
  words(text: string): { words: string[]; chars: boolean } {
    return { words: rawTokens(text, this.pack), chars: this.prep(text).chars };
  }

  /** Does a required group hold in the line? (a whole token, a token with one slip, or — without spaces — a substring) */
  private groupHit(line: Prepared, group: readonly string[]): boolean {
    for (const alt of group) {
      const a = this.prep(alt);
      if (!a.dense) continue;
      if (line.chars) {
        if (line.dense.includes(a.dense)) return true;
        continue;
      }
      if (a.tokens.length > 1) {
        if (` ${line.folded} `.includes(` ${a.folded} `)) return true;
        continue;
      }
      const t = a.tokens[0]!;
      if (line.tokens.some((x, i) => x === t || (Array.from(t).length >= 4 && Array.from(x).length >= 4 && slipDistance(x, t, 1) <= 1) || (Array.from(t).length >= 4 && line.lemmas[i]!.has(t)))) return true;
    }
    return false;
  }

  private scoreForm(line: Prepared, form: string): { score: number; how: MatchHow } {
    const f = this.prep(form);
    if (line.strict === f.strict) return { score: 1, how: 'exact' };
    if (line.folded === f.folded) return { score: this.cfg.accents, how: 'accents' };
    const maxLen = Math.max(Array.from(line.dense).length, Array.from(f.dense).length) || 1;
    const ed = slipDistance(line.dense, f.dense, Math.ceil(maxLen * 0.5));
    const editSim = Math.max(0, 1 - ed / maxLen);
    const gram = dice(line.grams, f.grams);
    const tok = line.chars || f.chars ? gram : tokenF1(line, f);
    const base = line.chars || f.chars ? 0.65 * gram + 0.35 * editSim : 0.35 * gram + 0.4 * tok + 0.25 * editSim;
    // a small slip in a longer line is a typo, not a fuzzy match
    if (editSim >= this.cfg.closeEdit && ed <= Math.max(1, Math.floor(maxLen / 7))) return { score: Math.max(base, 0.92 - 0.04 * ed), how: 'close' };
    return { score: Math.max(base, editSim * 0.9), how: 'fuzzy' };
  }

  match(line: string, candidates: readonly MatchCandidate[]): MatchResult {
    const l = this.prep(line);
    if (!l.dense) return { verdict: 'none', ranked: [] };
    const ranked: Match[] = [];
    for (const c of candidates) {
      let best: { score: number; how: MatchHow; form: string } | undefined;
      for (const form of c.accepts) {
        const s = this.scoreForm(l, form);
        if (!best || s.score > best.score) best = { ...s, form };
      }
      if (!best) continue;
      let { score, how } = best;
      if (c.required?.length && how !== 'exact' && how !== 'accents') {
        const hits = c.required.filter((g) => this.groupHit(l, g)).length;
        const frac = hits / c.required.length;
        if (frac < 1) score *= 0.5 + 0.35 * frac;
        else if (score < this.cfg.match) {
          // every key group is there: a free phrasing of the same thing, as long as it stays near the topic
          const fp = this.prep(best.form);
          const gram = dice(l.grams, fp.grams);
          if (gram >= this.cfg.keywordGram && (l.chars || tokenF1(l, fp) >= this.cfg.keywordF1) && l.tokens.length <= fp.tokens.length + this.cfg.extraWords) {
            score = Math.max(score, this.cfg.keywords);
            how = 'keywords';
          }
        }
      }
      ranked.push({ id: c.id, confidence: Math.round(score * 1000) / 1000, closest: best.form, how, diff: this.diff(line, best.form) });
    }
    ranked.sort((a, b) => b.confidence - a.confidence || a.id.localeCompare(b.id));
    const top = ranked[0];
    if (!top) return { verdict: 'none', ranked };
    const second = ranked[1];
    let verdict: MatchResult['verdict'] = top.confidence >= this.cfg.match ? 'match' : top.confidence >= this.cfg.near ? 'near' : 'none';
    const tie = verdict === 'match' && !!second && top.confidence < 1 && top.confidence - second.confidence < this.cfg.margin && second.confidence >= this.cfg.match;
    if (tie) verdict = 'near';
    return verdict === 'none' ? { verdict, ranked } : { verdict, best: top, ranked, ...(tie ? { tie } : {}) };
  }

  /** What differs between a line and an accepted form (words only; never a verdict). */
  diff(line: string, form: string): LineDiff {
    const a = this.prep(line);
    const b = this.prep(form);
    const parts = diffTokens(a, b, rawTokens(line, this.pack), rawTokens(form, this.pack));
    const sameBag = a.tokens.length === b.tokens.length && [...a.tokens].sort().join(' ') === [...b.tokens].sort().join(' ');
    return { parts, reordered: sameBag && a.folded !== b.folded, accentsOnly: a.folded === b.folded && a.strict !== b.strict };
  }
}
