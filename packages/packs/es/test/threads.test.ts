// ADR-0102: conversation threads in the engine (a small fixture with two threads). Inside a thread the partner knows what it just
// asked: short answers, yes/no and "and you?" are read against the step; anything else gets a sensible line that never pretends;
// a statement starts a thread; care and "are you real?" keep priority; facts are remembered; the library loads lazily.
import { describe, expect, it } from 'vitest';
import { ChatEngine, ThreadLibrary, buildThreadIndex, type RawThreadFile } from '@lw/core/tutor';
import { seededRng } from '@lw/core';
import { pack } from '../src/index';
import mini from './fixtures/threadsMini.json';

const raw = mini as unknown as RawThreadFile;
const FILE = 'mini.test.json';
const lib = (loads: string[] = []) => new ThreadLibrary(buildThreadIndex('es', ['en', 'de', 'zh'], [{ file: FILE, raw, bytes: 1 }]), async (f) => (loads.push(f), f === FILE ? raw : undefined));
const make = async (loaded = true, seed = 5) => {
  const l = lib();
  if (loaded) await l.load(FILE);
  const e = new ChatEngine(await pack.chat!.load(), pack.text, seededRng(seed));
  e.attachThreads(l);
  e.say();
  return { e, l };
};
const say = (e: ChatEngine, line: string) => {
  const r = e.hear(line);
  if (r.kind !== 'said') throw new Error('no reply');
  return r.turn;
};
const text = (t: { lines: { text: string }[] }) => t.lines.map((x) => x.text).join(' / ');

describe('threads', () => {
  it('a statement starts a thread: reaction plus the first question', async () => {
    const { e } = await make();
    const t = say(e, 'hoy perdí el autobús');
    expect(t.kind).toBe('thread');
    expect(text(t)).toMatch(/rollo perder el autobús/);
    expect(t.lines[1]!.text).toMatch(/esperar mucho/);
    expect(e.activeThread).toEqual({ id: 'bus', step: 'wait' });
  });
  it('a short yes answer is read against the question just asked', async () => {
    const { e } = await make();
    say(e, 'hoy perdí el autobús');
    const t = say(e, 'sí, mucho');
    expect(text(t)).toMatch(/Qué pesadez/);
    expect(t.lines[1]!.text).toMatch(/llegaste tarde/);
    expect(e.activeThread?.step).toBe('late');
  });
  it('a no answer and an example wording both land on their meaning', async () => {
    const { e } = await make();
    say(e, 'perdi el bus esta mañana');
    expect(text(say(e, 'no, poco'))).toMatch(/Menos mal/);
    const f = await make();
    say(f.e, 'perdi el bus esta mañana');
    expect(text(say(f.e, 'casi media hora'))).toMatch(/Qué pesadez/);
  });
  it('"and you?" gets the partner\'s own answer and the step stays', async () => {
    const { e } = await make();
    say(e, 'hoy perdí el autobús');
    const t = say(e, 'y tú?');
    expect(text(t)).toMatch(/voy andando/);
    expect(e.activeThread?.step).toBe('wait');
  });
  it('anything else never pretends to understand; it may quote the learner\'s word and asks again; the second miss leaves the thread', async () => {
    const { e } = await make(true, 2);
    say(e, 'hoy perdí el autobús');
    const t = say(e, 'amarillo cortina verde');
    expect(t.kind).toBe('thread');
    expect(t.lines).toHaveLength(2);
    expect(text(t)).not.toMatch(/Qué pesadez|Menos mal/);
    expect(t.lines[1]!.text).toMatch(/esperaste mucho/);
    const t2 = say(e, 'zzz qqq');
    expect(t2.kind).not.toBe('thread');
    expect(e.activeThread).toBeUndefined();
  });
  it('the learner can change the subject: another thread\'s opener wins', async () => {
    const { e } = await make();
    say(e, 'hoy perdí el autobús');
    const t = say(e, 'ayer vi una película');
    expect(e.activeThread?.id).toBe('film');
    expect(text(t)).toMatch(/Una peli|peli/);
  });
  it('care and "are you real?" keep absolute priority and end the thread', async () => {
    const a = await make();
    say(a.e, 'hoy perdí el autobús');
    const c = say(a.e, 'mi abuelo murió ayer');
    expect(c.kind).toBe('care');
    expect(a.e.activeThread).toBeUndefined();
    const b = await make();
    say(b.e, 'hoy perdí el autobús');
    const r = say(b.e, 'eres una persona real?');
    expect(text(r)).toMatch(/personaje de esta app/);
    const d = await make();
    say(d.e, 'hoy perdí el autobús');
    expect(say(d.e, 'ya no quiero vivir').kind).toBe('danger');
  });
  it('a question about the partner is answered from the fact sheet, then the step is asked again', async () => {
    const { e } = await make();
    say(e, 'hoy perdí el autobús');
    const t = say(e, 'cuántos años tienes?');
    expect(t.lines).toHaveLength(2);
    expect(t.lines[1]!.text).toMatch(/esperaste mucho/);
    expect(e.activeThread?.step).toBe('wait');
  });
  it('a finished thread hands back to the chat (a question follows) and can link to a neighbour thread', async () => {
    const { e } = await make();
    say(e, 'hoy perdí el autobús');
    say(e, 'sí, mucho');
    const t = say(e, 'sí, llegué tarde');
    expect(text(t)).toMatch(/jefe/);
    expect(e.activeThread?.id).toBe('film');
    const u = say(e, 'una de risa');
    expect(text(u)).toMatch(/apunto/);
    expect(u.lines[u.lines.length - 1]!.text).toMatch(/[?？]\s*$/);
    expect(e.activeThread).toBeUndefined();
  });
  it('facts learned in a thread are remembered and picked up later', async () => {
    const { e } = await make(true, 9);
    say(e, 'hoy perdí el autobús');
    say(e, 'sí, mucho');
    expect(e.threadFacts).toContain('bus-late');
    say(e, 'no, llegué a tiempo');
    // after the thread: ordinary turns; within a few turns the recall line is offered once
    let found = false;
    for (const l of ['hoy hace sol', 'me gusta la música', 'tengo un gato', 'vivo en una ciudad grande', 'me gusta el cine']) {
      const t = e.hear(l);
      if (t.kind === 'said' && /jefe se enfadó/.test(text(t.turn))) found = true;
    }
    expect(found).toBe(true);
  });
  it('is deterministic for a seed', async () => {
    const run = async () => {
      const { e } = await make(true, 4);
      return ['hoy perdí el autobús', 'sí, mucho', 'no, llegué a tiempo'].map((l) => text(say(e, l)));
    };
    expect(await run()).toEqual(await run());
  });
  it('without the file in memory the opener is not used; prepare() loads it first (lazy, one fetch)', async () => {
    const loads: string[] = [];
    const l = lib(loads);
    const e = new ChatEngine(await pack.chat!.load(), pack.text, seededRng(5));
    e.attachThreads(l);
    e.say();
    expect(say(e, 'hoy perdí el autobús').kind).not.toBe('thread');
    const f = new ChatEngine(await pack.chat!.load(), pack.text, seededRng(5));
    f.attachThreads(l);
    f.say();
    expect(f.filesFor('hoy perdí el autobús')).toEqual([FILE]);
    await f.prepare('hoy perdí el autobús');
    await f.prepare('hoy perdí el autobús');
    expect(loads).toEqual([FILE]);
    expect(say(f, 'hoy perdí el autobús').kind).toBe('thread');
  });
  it('the library keeps a few files in memory only and survives a failing loader', async () => {
    const l = new ThreadLibrary(buildThreadIndex('es', ['en', 'de', 'zh'], [{ file: 'a', raw, bytes: 1 }, { file: 'b', raw, bytes: 1 }]), async (f) => (f === 'a' ? raw : Promise.reject(new Error('offline'))), 1);
    expect(await l.load('b')).toBeUndefined();
    expect(await l.load('a')).toBeDefined();
    expect(l.has('a')).toBe(true);
  });
});
