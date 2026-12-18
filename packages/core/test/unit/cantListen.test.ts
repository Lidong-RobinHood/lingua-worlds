// ADR-0084: "Can't listen now" / "Can't speak now" re-map the steps still ahead to their sound-off / no-speaking versions.
import { describe, expect, it } from 'vitest';
import { NATURAL_MOMENT_MIN, buildDeepPlan, buildScreenPlan, cantListen, cantSpeak, countTokens, floorAfterSwitch, needsSound, needsSpeaking, quietClips, quietSfx, quietSwitchOffered, seededRng } from '../../src';
import type { ClipPlayer, DeepItem, FloorContent, FloorReport, PlanItem, SessionStep, Sfx } from '../../src';

const step = (id: string, facet: 'W' | 'R'): SessionStep => ({ task: { unitId: id, facet, contextId: `${id}#1`, taskType: facet === 'W' ? 'seed-cloze' : 'seed-meaning', text: 'Abc.', cue: '', cueLang: 'en', situation: '', expected: ['x'], checkWith: facet === 'W' ? 'pack' : 'gloss', unreviewed: true } });
const floor: FloorContent = {
  scenes: [{ id: 's0', text: 'una dos tres', gloss: {}, audio: { clipHash: 'a0', durMs: 4000 } }],
  natural: [
    // short audio line that meets the audio minimum but not the text minimum
    { id: 'n0', kind: 'line', text: 'w w w w w', gloss: {}, coverageAt: 0, audio: { clipHash: 'b0', durMs: 20000 } },
    { id: 'np', kind: 'passage', text: 'w '.repeat(160), gloss: {}, coverageAt: 0, audio: { clipHash: 'bp', durMs: 60000 } },
  ],
  culture: [{ id: 'c0', kind: 'proverb', text: 'w w w', gloss: {}, audio: { clipHash: 'c', durMs: 3000 } }],
};
const listen: PlanItem = { kind: 'listen', id: 'listen.x', seconds: 30, listen: { kind: 'meaning', id: 'listen.x', unitId: 'u', contextId: 'x', text: 'Hola.', gloss: 'Hi.', audio: { clipHash: 'h', durMs: 1000 }, options: ['Hi.', 'Bye.', 'Yes.'], answer: 0, lang: 'en' } };

function plan(minutes = 5) {
  const p = buildScreenPlan({ minutes, reviews: [step('r0', 'W'), step('r1', 'R'), step('r2', 'W')], newSteps: [], floor, soundOff: false, firstOfDay: true, readingPosition: 50, rng: seededRng(7) });
  const items: DeepItem[] = [...p.items];
  items.splice(2, 0, listen);
  return { p, items };
}

describe('cantListen (ADR-0084)', () => {
  it('turns every sound step from the tapped one on into its sound-off version; earlier steps stay', () => {
    const { items } = plan();
    expect(items.filter(needsSound).length).toBeGreaterThanOrEqual(3); // opener, listen, natural
    const after = cantListen(items, 2);
    expect(after).toHaveLength(items.length);
    expect(after.map((x) => x.id)).toEqual(items.map((x) => x.id));
    expect(after[0]).toBe(items[0]); // the opener was already heard
    expect(after.slice(2).some(needsSound)).toBe(false);
    const l = after[2]!;
    expect(l.kind === 'listen' && l.read).toBe(true);
    // the same exercise (same options, same answer): only the delivery changes
    expect(l.kind === 'listen' && l.listen).toEqual(listen.kind === 'listen' && listen.listen);
  });
  it('the natural-speed moment becomes TL text that meets the §9.1 text minimum', () => {
    const { items } = plan(5);
    const nat = items.find((x) => x.kind === 'natural')!;
    expect(nat.kind === 'natural' && nat.textFirst).toBe(false);
    const after = cantListen(items, 0).find((x) => x.kind === 'natural')!;
    if (after.kind !== 'natural') throw new Error('natural');
    expect(after.textFirst).toBe(true);
    expect(after.items.reduce((s, n) => s + countTokens(n.text), 0)).toBeGreaterThanOrEqual(NATURAL_MOMENT_MIN.textTokens[5]);
    expect(after.tokens).toBeGreaterThanOrEqual(NATURAL_MOMENT_MIN.textTokens[5]);
  });
  it('the opener drops its listening question and shows its scene as text', () => {
    const { items } = plan();
    const o = items[0]!;
    if (o.kind !== 'opener') throw new Error('opener');
    const withQ: DeepItem[] = [{ ...o, question: { kind: 'question', id: 'q', sceneId: 's0', text: 'una dos tres', audio: { clipHash: 'a0', durMs: 4000 }, format: 'choice', q: 'Who?', qLang: 'en', options: ['a', 'b', 'c'], answer: 0 } }, ...items.slice(1)];
    const after = cantListen(withQ, 0)[0]!;
    expect(after.kind === 'opener' && after.textFirst).toBe(true);
    expect(after.kind === 'opener' && after.question).toBeUndefined();
    expect(after.kind === 'opener' && after.scenes).toEqual(o.scenes);
  });
  it('is idempotent and leaves reviews, echo and culture untouched', () => {
    const { items } = plan();
    const once = cantListen(items, 1);
    expect(cantListen(once, 1)).toEqual(once);
    for (const [k, x] of items.entries()) if (x.kind === 'review' || x.kind === 'new' || x.kind === 'culture' || x.kind === 'echo') expect(once[k]).toBe(x);
  });
  it('deep plans: input text first, timed re-reading, written output', () => {
    const d = buildDeepPlan({ minutes: 45, reviews: [step('r0', 'W'), step('r1', 'R')], newSteps: [], floor, soundOff: false, firstOfDay: true, readingPosition: 50, canSpeak: true, llmAvailable: false, rng: seededRng(3) });
    expect(d.items.some(needsSound)).toBe(true);
    const after = cantListen(d.items, 0);
    expect(after.some(needsSound)).toBe(false);
    const out = after.find((x) => x.kind === 'output');
    expect(out?.kind === 'output' && out.mode).toBe('write');
    expect(out?.kind === 'output' && out.words).toBeDefined();
  });
});

describe('cantSpeak (ADR-0084)', () => {
  it('removes every speaking step ahead (write instead of speak, re-listen instead of shadowing), sound stays', () => {
    const d = buildDeepPlan({ minutes: 45, reviews: [step('r0', 'W')], newSteps: [], floor, soundOff: false, firstOfDay: true, readingPosition: 50, canSpeak: true, llmAvailable: false, rng: seededRng(3) });
    expect(d.items.some(needsSpeaking)).toBe(true);
    const after = cantSpeak(d.items, 0);
    expect(after.some(needsSpeaking)).toBe(false);
    const fl = after.find((x) => x.kind === 'fluency');
    if (fl?.kind === 'fluency') expect(fl.activity).toBe('relisten-faster');
    expect(after.filter(needsSound).length).toBe(d.items.filter(needsSound).length);
  });
  it('steps before the tap stay as they were', () => {
    const d = buildDeepPlan({ minutes: 45, reviews: [step('r0', 'W')], newSteps: [], floor, soundOff: false, firstOfDay: true, readingPosition: 50, canSpeak: true, llmAvailable: false, rng: seededRng(3) });
    const k = d.items.findIndex((x) => x.kind === 'output');
    expect(cantSpeak(d.items, k + 1)[k]).toBe(d.items[k]);
  });
});

describe('floorAfterSwitch and where the switches are offered', () => {
  const report: FloorReport = { slots: { voiceFirst: 'opener', scene: 'opener', natural: 'natural', culture: 'culture', output: 'r:r0|W' }, voiceFirst: 'audio', naturalSource: 'tts', output: 'verified' };
  it('slots already delivered keep their report; slots ahead are text; the switch point is recorded once', () => {
    const { items } = plan();
    const n = items.findIndex((x) => x.kind === 'natural');
    const late = floorAfterSwitch(report, items, n + 1, 'listen');
    expect(late).toMatchObject({ voiceFirst: 'audio', naturalSource: 'tts', soundOffAt: items[n + 1]!.id });
    const mid = floorAfterSwitch(report, items, 1, 'listen');
    expect(mid).toMatchObject({ voiceFirst: 'audio', naturalSource: 'text', soundOffAt: items[1]!.id });
    const first = floorAfterSwitch(report, items, 0, 'listen');
    expect(first).toMatchObject({ voiceFirst: 'text-fallback', naturalSource: 'text', soundOffAt: 'opener' });
    expect(floorAfterSwitch(first, items, 3, 'listen').soundOffAt).toBe('opener');
    // the slots and the verified output never change
    expect(first.slots).toEqual(report.slots);
    expect(first.output).toBe('verified');
    expect(floorAfterSwitch(report, items, 2, 'speak')).toEqual({ ...report, speakingOffAt: items[2]!.id });
  });
  it('only in screen lessons with sound on (never car or the other audio-only contexts)', () => {
    expect(quietSwitchOffered('home', false)).toBe(true);
    expect(quietSwitchOffered('desk', false)).toBe(true);
    expect(quietSwitchOffered('transit-screen', false)).toBe(true);
    expect(quietSwitchOffered('home', true)).toBe(false);
    for (const c of ['car', 'walk', 'gym', 'transit-audio'] as const) expect(quietSwitchOffered(c, false)).toBe(false);
  });
});

describe('quiet audio for the rest of the lesson', () => {
  it('no clip is offered or played; stop reaches the real player', async () => {
    const calls: string[] = [];
    const real: ClipPlayer = { has: () => true, play: async () => (calls.push('play'), true), stop: () => calls.push('stop'), url: () => 'u' };
    const q = quietClips(real);
    expect(q.has('es', 'h')).toBe(false);
    expect(await q.play('es', 'h')).toBe(false);
    expect(q.url('es', 'h')).toBeUndefined();
    q.stop();
    expect(calls).toEqual(['stop']);
  });
  it('no sting or chime; a waiting cue is still dropped; the Sounds setting is untouched', () => {
    const calls: string[] = [];
    const real: Sfx = { play: (c) => calls.push(`play:${c}`), card: () => calls.push('card'), drive: () => calls.push('drive'), cancel: () => calls.push('cancel'), setEnabled: (on) => calls.push(`enabled:${on}`) };
    const q = quietSfx(real);
    q.play('correct');
    q.card(1, 5);
    q.drive(2);
    q.setEnabled(true);
    q.cancel();
    expect(calls).toEqual(['cancel']);
  });
});
