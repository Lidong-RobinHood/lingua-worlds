// ROADMAP M5 core AI services (PROMPTS §0–§6, ALGORITHMS §3.1, ADR-0034) with mocked LLMs; no network.
import { describe, expect, it } from 'vitest';
import {
  ConversationSession,
  FeedbackLadder,
  STT_CHECK,
  configFor,
  consentSheet,
  evaluateSttCheck,
  gradeByTranscript,
  gradeWhy,
  limitCategories,
  mapTag,
  ngramSimilarity,
  planSttCheck,
  recordSttCheck,
  relocateSpan,
  requestWritingFeedback,
  resolveChain,
  splitForWriting,
  sttCheckPassed,
  suggestHooks,
  suggestMoreExamples,
  suggestedProviderConfigs,
  validateSpan,
  withConsent,
  writingOutcome,
  GEMINI,
  seededRng,
} from '../../src';
import type { CoreErrorGroup, ErrorItem, WritingFeedback } from '../../src';
import { CTX, MockLLM, NAMES, meta } from '../prompts/mockLlm';

const ladder = { prompt: 'look again', metalinguistic: 'rule', explicit: 'fix: reason' };
const item = (text: string, original: string, correction: string, tag = 'ACC'): ErrorItem => {
  const s = text.indexOf(original);
  return { span: [s, s + original.length], original, tag, severity: 'error', correction, ladder };
};
const lenient = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

describe('validation helpers', () => {
  it('keeps exact spans, re-anchors a unique original, drops the rest', () => {
    const t = 'uno dos tres dos';
    expect(validateSpan(t, { ...item(t, 'uno', 'x'), span: [0, 3] })!.span).toEqual([0, 3]);
    expect(validateSpan(t, { ...item(t, 'tres', 'x'), span: [0, 4] })!.span).toEqual([8, 12]);
    expect(validateSpan(t, { ...item(t, 'dos', 'x'), span: [0, 3] })).toBeNull(); // ambiguous
    expect(validateSpan(t, { ...item(t, 'uno', 'x'), original: 'cuatro' })).toBeNull();
  });
  it('maps pack tags; unknown tags by core prefix or dropped', () => {
    const tags: Record<string, CoreErrorGroup> = { 'SER-ESTAR': 'GR' };
    expect(mapTag('SER-ESTAR', tags)).toEqual({ tag: 'SER-ESTAR', group: 'GR' });
    expect(mapTag('LX-false-friend', tags)).toEqual({ tag: 'LX', group: 'LX' });
    expect(mapTag('ZZ-x', tags)).toBeNull();
  });
  it('n-gram similarity: identical 1, unrelated low, script-agnostic', () => {
    expect(ngramSimilarity('Hoy estoy muy cansada.', 'Hoy estoy muy cansada.')).toBe(1);
    expect(ngramSimilarity('Hoy estoy muy cansada.', 'El perro come pan.')).toBeLessThan(0.3);
    expect(ngramSimilarity('今日はとても疲れた', '今日はとても疲れた')).toBe(1);
  });
});

describe('WritingCoach', () => {
  it('splits texts over 1,500 characters by paragraph and keeps offsets', () => {
    const p1 = 'a'.repeat(900);
    const p2 = 'b'.repeat(900);
    const text = `${p1}\n\n${p2}`;
    const chunks = splitForWriting(text);
    expect(chunks).toHaveLength(2);
    expect(chunks.map((c) => text.slice(c.start, c.start + c.text.length) === c.text)).toEqual([true, true]);
    expect(splitForWriting('short')).toEqual([{ start: 0, text: 'short' }]);
    expect(splitForWriting('x'.repeat(3100)).every((c) => c.text.length <= 1500)).toBe(true);
  });

  it('long text: one call per chunk, spans shifted back into the whole text, worst register fit kept', async () => {
    const p1 = `${'Hola. '.repeat(150)}Yo es feliz.`;
    const p2 = `${'Adiós. '.repeat(150)}No sé cual.`;
    const text = `${p1}\n\n${p2}`;
    const r1 = { errors: [item(p1, 'Yo es', 'Yo soy', 'GR-x')], registerFit: { target: 'neutral', detected: 'neutral', fit: 'good' }, naturalRewrite: 'r1', targetUses: [{ unitId: 'u', used: true, correct: true }], otherNotes: [] };
    const r2 = { errors: [item(p2, 'cual', 'cuál')], registerFit: { target: 'neutral', detected: 'casual', fit: 'ok' }, naturalRewrite: 'r2', targetUses: [{ unitId: 'u', used: true, correct: false }], otherNotes: ['n'] };
    const llm = new MockLLM('m', [r1, r2]);
    const out = await requestWritingFeedback([llm], { names: NAMES, ctx: CTX, taskPrompt: 'p', situation: 's', text, targetUnitIds: ['u'], packTags: { ACC: 'ACC' } });
    if (!out.ok) throw new Error(out.reason);
    expect(llm.calls).toHaveLength(2);
    expect(out.feedback.errors.map((e) => text.slice(e.span[0], e.span[1]))).toEqual(['Yo es', 'cual']);
    expect(out.feedback.registerFit.fit).toBe('ok');
    expect(out.feedback.targetUses).toEqual([{ unitId: 'u', used: true, correct: false }]);
    expect(out.feedback.naturalRewrite).toBe('r1\n\nr2');
  });

  it('a failing provider chain gives "unavailable" (the exercise still counts as self-review)', async () => {
    const out = await requestWritingFeedback([new MockLLM('m', [{}, {}])], { names: NAMES, ctx: CTX, taskPrompt: 'p', situation: 's', text: 'hola', targetUnitIds: [], packTags: {} });
    expect(out).toEqual({ ok: false, reason: 'unavailable' });
  });

  it('keeps at most 3 categories; the rest become short notes', () => {
    const t = 'a b c d';
    const errs = ['a', 'b', 'c', 'd'].map((x, i) => ({ ...item(t, x, x.toUpperCase(), `T${i}`), group: 'GR' as const }));
    const r = limitCategories(errs, ['T3'], []);
    expect(r.errors.map((e) => e.tag)).toEqual(['T0', 'T1', 'T3']); // categories T3, T0, T1; errors stay in text order
    expect(r.notes).toEqual(['c → C']);
  });

  it('relocates a span after unrelated edits elsewhere in the text', () => {
    expect(relocateSpan('Yo es feliz y no sé cual es.', 'Yo soy feliz y no sé cual es.', [21, 25])).toEqual([22, 26]);
  });

  it('feedback ladder: prompt → metalinguistic → explicit; local re-check with the strict pack normaliser', () => {
    const strict = (s: string) => s.normalize('NFC').toLowerCase().trim();
    const text = 'Mi hermana es en Madrid. No sé cual es.';
    const fb: WritingFeedback = {
      promptId: 'writing-correct@1',
      providerIds: ['m'],
      text,
      errors: [
        { ...item(text, 'es en', 'está en', 'SER-ESTAR'), group: 'GR', index: 0, ladder: { prompt: 'p1', metalinguistic: 'm1', explicit: 'e1' } },
        { ...item(text, 'cual', 'cuál'), group: 'ACC', index: 1, ladder: { prompt: 'p2', metalinguistic: 'm2', explicit: 'e2' } },
      ],
      registerFit: { target: 'neutral', detected: 'neutral', fit: 'good' },
      naturalRewrite: 'Mi hermana está en Madrid. No sé cuál es.',
      targetUses: [{ unitId: 'u.ser-estar', used: true, correct: true }],
      otherNotes: [],
    };
    const l = new FeedbackLadder(fb, strict);
    expect(l.view()).toMatchObject({ step: 1, showRewrite: false });
    expect(l.view().items.map((i) => i.hint)).toEqual(['p1', 'p2']);
    // Learner fixes the first error only (with a strict normaliser a missing accent is not a fix).
    const v2 = l.submitRevision('Mi hermana Está en Madrid. No sé cual es.');
    expect(v2.step).toBe(2);
    expect(v2.items.map((i) => [i.fixed, i.hint])).toEqual([
      [true, null],
      [false, 'm2'],
    ]);
    const v3 = l.reveal();
    expect(v3).toMatchObject({ step: 3, showRewrite: true, done: true });
    expect(v3.items[1]!.hint).toBe('e2');
    const o = l.finish();
    expect(o.ladderStep).toBe(3);
    expect(o.errorBank).toEqual([
      { tag: 'SER-ESTAR', category: 'GR', original: 'es en', corrected: 'está en', explanation: 'e1', source: 'writing' },
      { tag: 'ACC', category: 'ACC', original: 'cual', corrected: 'cuál', explanation: 'e2', source: 'writing' },
    ]);
    expect(o.transferUnitIds).toEqual(['u.ser-estar']);
    expect(o.revisions).toHaveLength(2);
    expect(writingOutcome({ ...fb, registerFit: { target: 'formal', detected: 'casual', fit: 'mismatch' } }, 1, text, []).transferUnitIds).toEqual([]);
  });

  it('fixing everything at step 1 ends the ladder with the rewrite shown', () => {
    const text = 'No sé cual.';
    const fb: WritingFeedback = { promptId: 'w', providerIds: [], text, errors: [{ ...item(text, 'cual', 'cuál'), group: 'ACC', index: 0 }], registerFit: { target: 'neutral', detected: 'neutral', fit: 'good' }, naturalRewrite: 'x', targetUses: [], otherNotes: [] };
    const l = new FeedbackLadder(fb, (s) => s);
    expect(l.submitRevision('No sé cuál.')).toMatchObject({ done: true, showRewrite: true });
    expect(l.finish().ladderStep).toBe(2);
  });
});

describe('ConversationSession', () => {
  const persona = { id: 'p', name: 'Lucía', role: 'flatmate', register: 'casual' as const, slangLevel: 1 as const };
  const scenario = { id: 's', situation: 'flat', goal: 'dinner' };
  const setup = { names: NAMES, ctx: CTX, persona, scenario, recasts: false, targetUnitIds: [], packTags: {} };

  it('sends only the last 12 turns, learner text delimited, at conversation temperature', async () => {
    const s = new ConversationSession(setup);
    const llm = new MockLLM('m', Array.from({ length: 15 }, (_, i) => ({ text: `r${i}` })));
    for (let i = 0; i < 15; i++) await s.send([llm], `l${i}`);
    const last = llm.calls[14]!;
    expect(last.messages).toHaveLength(23); // 11 full turns + the new learner line
    expect(last.messages![last.messages!.length - 1]).toEqual({ role: 'user', content: '<learner_text>\nl14\n</learner_text>' });
    expect(last.messages![0]).toEqual({ role: 'user', content: '<learner_text>\nl3\n</learner_text>' });
    expect(last.messages![1]).toEqual({ role: 'assistant', content: 'r3' });
    expect(last.temperature).toBe(0.7);
    expect(last.purpose).toBe('conversation turn');
  });

  it('stops at 30 learner turns and rolls back a failed turn', async () => {
    const s = new ConversationSession(setup);
    const llm = new MockLLM('m', Array.from({ length: 30 }, () => ({ text: 'ok' })));
    for (let i = 0; i < 30; i++) expect((await s.send([llm], 'x')).ok).toBe(true);
    expect(await s.send([llm], 'x')).toEqual({ ok: false, reason: 'turn-limit' });
    const s2 = new ConversationSession(setup);
    expect(await s2.send([new MockLLM('m', [{ text: '' }])], 'hola')).toEqual({ ok: false, reason: 'unavailable' });
    expect(s2.transcript).toHaveLength(0);
    expect(await s2.send([], 'hola')).toEqual({ ok: false, reason: 'no-provider' });
    expect(await s2.send([], '  ')).toEqual({ ok: false, reason: 'empty' });
    expect(await s2.finish([])).toEqual({ ok: false, reason: 'empty' });
  });

  it('native-say returns the parsed alternative', async () => {
    const s = new ConversationSession(setup);
    const out = await s.nativeSay([new MockLLM('m', [{ natural: '¿Quieres cenar?', registerLabel: 'casual' }])], '¿Usted quiere cenar?');
    expect(out).toEqual({ ok: true, value: { natural: '¿Quieres cenar?', registerLabel: 'casual' } });
  });
});

describe('AiAccess (PROMPTS §0.1)', () => {
  const a = { meta: meta('mistral') };
  const b = { meta: meta('groq') };
  const rows = suggestedProviderConfigs('p1', 1);
  it('suggested chain is Mistral → Groq; STT Groq Whisper; per-task rows fall back to default', () => {
    expect(configFor(rows, 'llm', 'writing')!.chain).toEqual(['mistral', 'groq']);
    expect(configFor(rows, 'stt')!.chain).toEqual(['groq-whisper']);
    expect(configFor([], 'llm')).toBeUndefined();
  });
  it('no row / disabled → none; missing consent → consent-needed for every unconfirmed provider; then ready', () => {
    expect(resolveChain([a, b], undefined, {})).toEqual({ kind: 'none' });
    expect(resolveChain([a, b], { ...rows[0]!, enabled: false }, {})).toEqual({ kind: 'none' });
    expect(resolveChain([], rows[0], {})).toEqual({ kind: 'none' });
    const c1 = withConsent({}, 'mistral', '2026-12-03');
    expect(resolveChain([a, b], rows[0], c1)).toEqual({ kind: 'consent-needed', providers: [b] });
    expect(resolveChain([b, a], rows[0], withConsent(c1, 'groq', '2026-12-03'))).toEqual({ kind: 'ready', chain: [a, b] });
  });
  it('consent sheet carries terms date, data-use note and the Gemini region warning', () => {
    const s = consentSheet(GEMINI.meta, 'text-and-exercise');
    expect(s).toMatchObject({ providerId: 'gemini', trainsOnInput: 'unknown', termsUrl: GEMINI.meta.termsUrl });
    expect(s.regionNotes).toContain('EEA');
  });
});

describe('Speech grading (ALGORITHMS §3.1, ADR-0034)', () => {
  const speech = { transcriptSensitive: ['es.gram.SER_ESTAR', 'es.task.T1'] };
  it('grades only transcript-sensitive items, by normalised target presence; never pronunciation', () => {
    const g = gradeByTranscript({ speech, ids: ['es.gram.SER_ESTAR'], targets: ['está'], transcript: 'Mi hermana Está en Madrid', normalise: lenient });
    expect(g).toEqual({ route: 'stt', correct: true, transcript: 'Mi hermana Está en Madrid' });
    expect(Object.keys(g)).not.toContain('pronunciation');
    expect(gradeByTranscript({ speech, ids: ['es.gram.SER_ESTAR'], targets: ['está'], transcript: 'Mi hermana es en Madrid', normalise: lenient })).toMatchObject({ correct: false });
    expect(gradeByTranscript({ speech, ids: ['es.lex.casa'], targets: ['casa'], transcript: 'casa', normalise: lenient })).toEqual({ route: 'not-transcript-sensitive' });
  });
  it('accuracy check: 40 prompts (20/20), thresholds 0.95 / 0.90, stored per pack × provider', () => {
    const plan = planSttCheck(speech, seededRng(7));
    expect(plan).toHaveLength(STT_CHECK.utterances);
    expect(plan.filter((p) => p.sayCorrectly)).toHaveLength(20);
    expect(planSttCheck({ transcriptSensitive: [] }, seededRng(1))).toEqual([]);
    const res = (acc: number, rej: number) => [...Array.from({ length: 20 }, (_, i) => ({ sayCorrectly: true, accepted: i < acc })), ...Array.from({ length: 20 }, (_, i) => ({ sayCorrectly: false, accepted: i >= rej }))];
    expect(evaluateSttCheck(res(19, 18))).toMatchObject({ passed: true, acceptCorrect: 0.95, rejectWrong: 0.9 });
    expect(evaluateSttCheck(res(18, 20)).passed).toBe(false);
    expect(evaluateSttCheck(res(20, 17)).passed).toBe(false);
    expect(evaluateSttCheck(res(20, 20).slice(5)).passed).toBe(false); // incomplete sample
    const s = recordSttCheck(undefined, 'es', 'groq-whisper', '2026-12-03', true);
    expect(sttCheckPassed(s, 'es', 'groq-whisper')).toBe(true);
    expect(sttCheckPassed(s, 'es', 'web-speech')).toBe(false);
    expect(sttCheckPassed(undefined, 'es', 'groq-whisper')).toBe(false);
  });
});

describe('why / more-examples / hooks client checks', () => {
  it('why: no provider or not available → reference explanation for self-compare', async () => {
    const input = { names: NAMES, ctx: CTX, unit: { form: 'f', function: 'g', contrastWith: [] }, contextSentence: 'c', learnerForm: 'l', reason: 'r', referenceExplanation: 'REF' };
    expect(await gradeWhy([], input)).toEqual({ ok: true, verdict: 'self', referenceExplanation: 'REF' });
    expect(await gradeWhy([new MockLLM('m', [{}, {}])], input)).toEqual({ ok: true, verdict: 'self', referenceExplanation: 'REF' });
  });
  it('more-examples: target present and not a copy; the second becomes the held-out context', async () => {
    const input = { names: NAMES, variety: 'es-ES', unitForm: 'quedar', firstSentence: '¿Quedamos mañana a las cinco?', levelLabel: 'A2', registerDefault: 'tú' };
    const rec = { sentences: [{ text: 'Hemos quedado en el bar de siempre.', register: 'casual', situation: 'amigos' }, { text: 'Si quedamos pronto, llegamos al cine.', register: 'neutral', situation: 'planes' }] };
    const out = await suggestMoreExamples([new MockLLM('m', [rec])], input, { targetPresent: (t: string) => /qued/i.test(t), maxChars: 120 });
    if (!out.ok) throw new Error(out.reason);
    expect(out.sentences).toHaveLength(2);
    expect(out.heldOut!.text).toBe('Si quedamos pronto, llegamos al cine.');
    expect(out.sentences.every((s) => s.label === 'ai-drafted')).toBe(true);
    const bad = { sentences: [{ text: '¿Quedamos mañana a las cinco?', register: 'casual', situation: 'x' }, { text: 'Me gusta el pan.', register: 'casual', situation: 'y' }] };
    const out2 = await suggestMoreExamples([new MockLLM('m', [bad])], input, { targetPresent: (t: string) => /qued/i.test(t), maxChars: 120 });
    expect(out2).toMatchObject({ ok: true, sentences: [], heldOut: null });
  });
  it('hooks: keyword hooks need phonetic similarity ≥ 0.5; blocklist and line limits apply; saved as suggested', async () => {
    const input = { names: NAMES, unit: { form: 'perro', pronunciation: 'pero', meaning: 'dog' }, hardClass: 'x', knownLanguages: CTX.knownLanguages, existingHooks: [] };
    const rec = {
      hooks: [
        { type: 'keyword', text: 'A pear-o rolls toward a dog.', keyword: 'pear', keywordLang: 'en', keywordPronunciation: 'peroh' },
        { type: 'keyword', text: 'Far away.', keyword: 'far', keywordLang: 'en', keywordPronunciation: 'fa' },
        { type: 'scene', text: 'A brandname dog sells shoes.' },
      ],
    };
    const out = await suggestHooks([new MockLLM('m', [rec])], input, { blocklist: ['brandname'], maxLines: 2, phoneticKey: (p) => p.toLowerCase() });
    if (!out.ok) throw new Error(out.reason);
    expect(out.hooks).toEqual([{ type: 'keyword', text: 'A pear-o rolls toward a dog.', keyword: 'pear', status: 'suggested' }]);
  });
});
