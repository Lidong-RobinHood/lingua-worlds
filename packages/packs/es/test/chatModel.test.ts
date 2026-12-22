// ADR-0098 / PROMPTS free-chat@1: the model chat with a mocked LLM (no network): gold replies pass the checks, bad ones fall back
// to the built-in small talk, the model never grades, nothing is called before consent.
import { describe, expect, it } from 'vitest';
import { seededRng, ProviderError, freeChat, type LLM } from '@lw/core';
import { ChatEngine, ChatModel, checkModelReply } from '@lw/core/tutor';
import { pack } from '../src/index';

const never = new Promise<never>(() => undefined);
function fake(outputs: (string | Error | 'hang')[]) {
  const calls: { system: string; messages: { role: string; content: string }[] }[] = [];
  const q = [...outputs];
  const llm: LLM = {
    meta: { id: 'mock', label: 'mock', kind: 'free', needsKey: false, offline: true, privacy: 'local', trainsOnInput: 'no', termsUrl: '', termsCheckedOn: '2026-12-01', endpoints: [] } as LLM['meta'],
    caps: { streaming: true, structuredOutput: false },
    async *chat(req) {
      calls.push({ system: req.system, messages: req.messages });
      const o = q.shift() ?? new Error('empty');
      if (o === 'hang') await never;
      if (o instanceof Error) throw new ProviderError('unknown', 'mock', o.message);
      yield { delta: o as string };
    },
    async complete() {
      throw new Error('unused');
    },
  };
  return { llm, calls };
}
const ctx = { targetLang: 'es', variety: 'es-ES', levelLabel: 'A1', supportLang: 'en', knownLanguages: [], focusTags: [], registerDefault: 'neutral', forbiddenProduction: [] } as never;
async function make(outputs: (string | Error | 'hang')[], opts: { chain?: boolean; allow?: () => boolean; sleep?: (ms: number) => Promise<void> } = {}) {
  const data = await pack.chat!.load();
  const f = fake(outputs);
  const engine = new ChatEngine(data, pack.text, seededRng(5));
  const model = new ChatModel(
    engine,
    { chain: () => (opts.chain === false ? [] : [f.llm]), names: { targetLangName: 'Spanish', supportLangName: 'English' }, ctx, sleep: opts.sleep ?? (() => never), ...(opts.allow ? { allow: async () => opts.allow!() } : {}) },
    { name: data.persona.name, role: data.persona.role.en! },
  );
  return { model, f, engine };
}

describe('free-chat@1 output checks', () => {
  const good = ['¿Y qué música te gusta?', 'Qué bien. ¿Cuándo vas al mercado?', 'Me gusta el café. ¿Y a ti?'];
  const bad: [string, string][] = [
    ['', 'empty'],
    ['Muy bien, qué bueno.', 'no-question'],
    ['Hola. Estoy bien. Vivo en Valencia. Me gusta el sol. ¿Y tú?', 'too-many-sentences'],
    ['Mira https://example.com ¿ok?', 'markup'],
    ['**Hola** ¿qué tal?', 'markup'],
    ['¿Qué tal? 😀', 'markup'],
    ['x'.repeat(300) + '?', 'too-long'],
  ];
  it.each(good)('accepts %s', (t) => expect(checkModelReply(t).ok).toBe(true));
  it.each(bad)('drops %j (%s)', (t, why) => {
    const r = checkModelReply(t);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.why).toBe(why);
  });
  it('drops a repeated line and strips a speaker label', () => {
    expect(checkModelReply('¿Y tú?', ['¿Y tú?']).ok).toBe(false);
    const r = checkModelReply('Carmen: ¿Y tú?');
    expect(r.ok && r.text).toBe('¿Y tú?');
  });
});

describe('model chat', () => {
  it('uses the model reply and keeps the built-in memory', async () => {
    const { model, f, engine } = await make(['Encantada, Pedro. ¿Qué haces hoy?']);
    const r = await model.hear('Me llamo Pedro');
    expect(r.kind).toBe('said');
    if (r.kind === 'said') {
      expect(r.turn.source).toBe('model');
      expect(r.turn.lines[0]!.text).toBe('Encantada, Pedro. ¿Qué haces hoy?');
    }
    expect(model.modelWrote).toBe(true);
    expect(engine.memory().name).toBe('Pedro');
    expect(f.calls[0]!.system).toContain('Never correct');
    expect(f.calls[0]!.system).toContain('the learner is called Pedro');
    expect(f.calls[0]!.messages.at(-1)!.content).toContain('<learner_text>');
    expect(freeChat.id).toBe('free-chat@1');
  });
  it('never grades: the report has no score and the prompt forbids correcting', async () => {
    const { model } = await make(['¿Y qué más?']);
    await model.hear('yo es Pedro');
    const rep = model.end();
    expect(Object.keys(rep).sort()).toEqual(['helped', 'said', 'transcript', 'turns']);
  });
  it('falls back to the built-in small talk on a bad reply, a failure, a timeout and a missing model', async () => {
    const a = await make(['Muy bien.']);
    const r1 = await a.model.hear('Me gusta la música');
    expect(r1.kind === 'said' && r1.turn.source).toBe('prepared');
    expect(r1.kind === 'said' && r1.turn.fallback).toBe('checks');

    const b = await make([new Error('boom')]);
    const r2 = await b.model.hear('Hola');
    expect(r2.kind === 'said' && r2.turn.fallback).toBe('error');

    const c = await make(['hang'], { sleep: () => Promise.resolve() });
    const r3 = await c.model.hear('Hola');
    expect(r3.kind === 'said' && r3.turn.fallback).toBe('slow');

    const d = await make([], { chain: false });
    const r4 = await d.model.hear('Hola');
    expect(r4.kind === 'said' && r4.turn.source).toBe('prepared');
  });
  it('stops waiting for the model after two failures in a row', async () => {
    const { model, f } = await make(['Mal.', 'Mal.', '¿Y tú?']);
    await model.hear('Hola');
    await model.hear('Me gusta el fútbol');
    expect(model.modelSuspended).toBe(true);
    await model.hear('Tengo un perro');
    expect(f.calls.length).toBe(2);
  });
  it('makes no model call before the learner agrees', async () => {
    const { model, f } = await make(['¿Y tú?'], { allow: () => false });
    const r = await model.hear('Hola');
    expect(f.calls.length).toBe(0);
    expect(r.kind === 'said' && r.turn.source).toBe('prepared');
  });
  it('help steps still come from prepared phrases for the topic after a model turn', async () => {
    const { model } = await make(['¿Qué música te gusta?']);
    await model.hear('Me gusta la música');
    expect(model.help(1).kind).toBe('again');
    expect(model.help(2).kind).toBe('hint');
    const m = model.help(3);
    expect(m.kind).toBe('model');
  });
});

describe('sad news and "are you real?" are never left to the model', () => {
  it('answers danger and sad news with the prepared line and calls no model', async () => {
    const { model, f } = await make(['¿Qué tal tu día?']);
    const r = await model.hear('me quiero morir');
    expect(r.kind).toBe('said');
    if (r.kind === 'said') {
      expect(r.turn.source).toBe('prepared');
      expect(r.turn.danger).toBe(true);
    }
    const r2 = await model.hear('mi abuelo murio ayer');
    if (r2.kind === 'said') expect(r2.turn.kind).toBe('care');
    expect(f.calls).toHaveLength(0);
  });
  it('says honestly that a computer writes the lines when a model is on', async () => {
    const { model, f } = await make(['¿Qué tal tu día?']);
    const r = await model.hear('eres una persona real?');
    expect(r.kind).toBe('said');
    if (r.kind === 'said') expect(r.turn.lines[0]!.text).toMatch(/computadora escribe/);
    expect(f.calls).toHaveLength(0);
  });
});
