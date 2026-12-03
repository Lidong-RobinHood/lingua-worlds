// ALGORITHMS §12 unit tests (M2b MVP): car episodes, TL opener, Pimsleur re-asks, gap formula, chapter actions,
// recap, silent rehearsal in transit, length tolerance.
import { describe, expect, it } from 'vitest';
import { EVIDENCE_WEIGHT, chapterOutcome, episodeSeconds, gapMs, planEpisode, recapOutcome, seededRng } from '../../src';
import type { DrillSource, EpisodeContext, FloorContent } from '../../src';

const floor: FloorContent = {
  scenes: [0, 1, 2].map((k) => ({ id: `s${k}`, text: 'w w w', gloss: {}, audio: { clipHash: `sc${k}`, durMs: 4000 + k * 500 } })),
  natural: [0, 1, 2, 3].map((k) => ({ id: `n${k}`, kind: 'line' as const, text: 'w '.repeat(40), gloss: {}, coverageAt: 0, audio: { clipHash: `na${k}`, durMs: 15000 + k * 4000 } })),
  culture: [0, 1].map((k) => ({ id: `c${k}`, kind: 'proverb', text: 'w w', gloss: {}, audio: { clipHash: `cu${k}`, durMs: 6000 } })),
};
const items = (n: number, stab = (k: number) => (k % 3) * 5 + 1): DrillSource[] =>
  Array.from({ length: n }, (_, k) => ({ unitId: `u${k}`, facet: 'R', contextId: `u${k}#1`, clip: { hash: `cl${k}`, durMs: 2500 + (k % 4) * 500 }, stability: stab(k), reps: 2 }));
const plan = (minutes: 10 | 15 | 20 | 30 | 45, ctx: EpisodeContext, n = 60, seed = 1) => planEpisode({ minutes, ctx, cadence: 'normal', items: items(n), floor, rng: seededRng(seed) });

describe('EpisodePlanner (§12, M2b)', () => {
  it('every episode starts with a TL opener and ends with a closer; floor slots are delivered (output prompted)', () => {
    for (const ctx of ['transit-audio', 'walk', 'gym', 'car', 'home'] as const) {
      const p = plan(15, ctx);
      expect(p.chapters[0]!.kind).toBe('opener');
      expect(p.chapters.at(-1)!.kind).toBe('closer');
      expect(p.floor).toMatchObject({ voiceFirst: 'audio', output: 'prompted' });
      for (const k of ['natural', 'culture'] as const) expect(p.chapters.some((c) => c.kind === k)).toBe(true);
    }
  });
  it('car: no item with stability < 7 d, auto grading; gym is auto too', () => {
    const p = plan(20, 'car');
    expect(p.grading).toBe('auto');
    for (const c of p.chapters.filter((x) => x.kind === 'drill')) expect(c.stability!).toBeGreaterThanOrEqual(7);
    expect(plan(15, 'gym').grading).toBe('auto');
    expect(plan(15, 'walk').grading).toBe('graded');
  });
  it('weak items are re-asked 20–60 s and 3–5 min after their first drill', () => {
    const p = plan(15, 'walk');
    const starts: number[] = [];
    let t = 0;
    for (const c of p.chapters) {
      starts.push(t);
      t += c.durMs;
    }
    const first = p.chapters.findIndex((c) => c.kind === 'drill' && c.stability! < 7 && !c.reask);
    const u = p.chapters[first]!.unitId;
    const end = starts[first]! + p.chapters[first]!.durMs;
    const re = p.chapters.map((c, k) => ({ c, k })).filter(({ c, k }) => c.reask && c.unitId === u && k > first).map(({ k }) => (starts[k]! - end) / 1000);
    expect(re.length).toBe(2);
    expect(re[0]!).toBeGreaterThanOrEqual(20);
    expect(re[0]!).toBeLessThanOrEqual(60 + 15);
    expect(re[1]!).toBeGreaterThanOrEqual(180);
    expect(re[1]!).toBeLessThanOrEqual(300 + 15);
  });
  it('gap formula: clamp(f × answer + 1 s, 2 s, 9 s) with f = 1.5 / 1.35 / 1.2', () => {
    expect(gapMs(2000, 'normal')).toBe(Math.round(1.35 * 2000 + 1000));
    expect(gapMs(2000, 'slow')).toBe(4000);
    expect(gapMs(2000, 'fast')).toBe(3400);
    expect(gapMs(100, 'fast')).toBe(2000);
    expect(gapMs(20000, 'slow')).toBe(9000);
  });
  it('length within ±10 % for 10/15/20/30/45 minutes', () => {
    for (const m of [10, 15, 20, 30, 45] as const) {
      const sec = episodeSeconds(plan(m, 'walk', 200));
      expect(sec).toBeGreaterThanOrEqual(m * 60 * 0.9);
      expect(sec).toBeLessThanOrEqual(m * 60 * 1.1);
    }
  });
  it('a short queue still fills the length (listening and repeats), and an empty queue still prompts output', () => {
    expect(episodeSeconds(plan(10, 'walk', 3))).toBeGreaterThanOrEqual(540);
    const empty = plan(10, 'walk', 0);
    expect(episodeSeconds(empty)).toBeGreaterThanOrEqual(540);
    expect(empty.chapters.some((c) => c.rehearsal)).toBe(true);
  });
  it('transit-audio gaps are silent rehearsal; walk is aloud', () => {
    expect(plan(10, 'transit-audio').chapters.filter((c) => c.rehearsal).every((c) => c.rehearsal === 'silent')).toBe(true);
    expect(plan(10, 'walk').chapters.filter((c) => c.rehearsal).every((c) => c.rehearsal === 'aloud')).toBe(true);
  });
  it('drill chapters: cue, gap, TL answer, 0.8 s; grading window starts at the answer', () => {
    const d = plan(10, 'walk').chapters.find((c) => c.kind === 'drill')!;
    expect(d.segs.map((s) => ('clip' in s ? 'clip' : 'gap'))).toEqual(['clip', 'gap', 'clip', 'gap']);
    const [cue, gap] = d.segs as [{ clip: { durMs: number } }, { silenceMs: number }];
    expect(d.gradingFromMs).toBe(cue.clip.durMs + gap.silenceMs);
    expect((d.segs[3] as { silenceMs: number }).silenceMs).toBe(800);
  });
});

describe('chapter outcomes (§12, ADR-0007)', () => {
  const drill = { kind: 'drill' as const, gradingFromMs: 5000 };
  it('previous inside the grading window → self_report again (rating 1, weight 1.0) + replay; outside → replay only', () => {
    expect(chapterOutcome({ chapter: drill, action: 'previous', atMs: 6000, grading: 'graded' })).toEqual({ event: { kind: 'self_report', selfReport: 'again' }, replay: true });
    expect(chapterOutcome({ chapter: drill, action: 'previous', atMs: 1000, grading: 'graded' })).toEqual({ replay: true });
  });
  it('next → skip logged as exposure (no rating); no action → exposure at chapter end; knew on screen → Hard 0.6', () => {
    expect(chapterOutcome({ chapter: drill, action: 'next', atMs: 6000, grading: 'graded' })).toEqual({ event: { kind: 'exposure' }, skip: true });
    expect(chapterOutcome({ chapter: drill, action: 'end', atMs: 9000, grading: 'graded' })).toEqual({ event: { kind: 'exposure' } });
    expect(chapterOutcome({ chapter: drill, action: 'knew', atMs: 6000, grading: 'graded' })).toEqual({ event: { kind: 'self_report', selfReport: 'knew' } });
  });
  it('auto grading (car, gym): buttons only navigate — never again or knew', () => {
    expect(chapterOutcome({ chapter: drill, action: 'previous', atMs: 6000, grading: 'auto' })).toEqual({ replay: true });
    expect(chapterOutcome({ chapter: drill, action: 'knew', atMs: 6000, grading: 'auto' })).toEqual({});
    expect(chapterOutcome({ chapter: drill, action: 'end', atMs: 9000, grading: 'auto' })).toEqual({ event: { kind: 'exposure' } });
  });
  it('non-drill chapters log nothing', () => {
    expect(chapterOutcome({ chapter: { kind: 'natural' }, action: 'end', atMs: 1, grading: 'graded' })).toEqual({});
  });
  it('recap: knew → self_report knew (Hard, weight 0.6); untouched → no event', () => {
    expect(recapOutcome('knew')).toEqual({ kind: 'self_report', selfReport: 'knew' });
    expect(recapOutcome('notYet')).toEqual({ kind: 'self_report', selfReport: 'again' });
    expect(recapOutcome(undefined)).toBeUndefined();
    expect(EVIDENCE_WEIGHT.self_report).toBeCloseTo(0.6);
  });
});
