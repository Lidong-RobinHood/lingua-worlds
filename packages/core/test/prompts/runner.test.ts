// PROMPTS §0.4 / TEST_PLAN §5 invalid-JSON path: first output invalid → retry once → fallback provider →
// graceful "not available". Plus deterministic repair, provider errors, throttling and abort.
import { describe, expect, it } from 'vitest';
import { ProviderError, RETRY_INSTRUCTION, RateLimiter, runChat, runJsonPrompt, whyGrade } from '../../src';
import type { Clock } from '../../src';
import { CTX, MockLLM, NAMES } from './mockLlm';

const input = { names: NAMES, ctx: CTX, unit: { form: 'estar', function: 'state', contrastWith: ['ser'] }, contextSentence: 'Hoy ___ cansada.', learnerForm: 'estoy', reason: 'temporary', referenceExplanation: 'estar = state' };
const good = { verdict: 'ok', feedback: 'Yes.' };

describe('runJsonPrompt', () => {
  it('returns the parsed value, provider and prompt id; binds the request-log purpose', async () => {
    const a = new MockLLM('a', [good]);
    const out = await runJsonPrompt([a], whyGrade, input);
    expect(out).toMatchObject({ ok: true, value: good, providerId: 'a', promptId: 'why-grade@1', repaired: false });
    expect(a.calls[0]!.purpose).toBe('check my reason');
    expect(a.calls[0]!.temperature).toBe(0.2);
  });

  it('retries once with the validation error appended, then succeeds', async () => {
    const a = new MockLLM('a', [{ verdict: 'maybe', feedback: 'x' }, good]);
    const out = await runJsonPrompt([a], whyGrade, input);
    expect(out.ok).toBe(true);
    expect(a.calls).toHaveLength(2);
    expect(a.calls[1]!.user).toContain(RETRY_INSTRUCTION);
    expect(a.calls[1]!.user).toContain('verdict');
    expect(a.calls[0]!.user).not.toContain(RETRY_INSTRUCTION);
  });

  it('after two invalid outputs falls back to the next provider', async () => {
    const a = new MockLLM('a', [{ nope: 1 }, { nope: 2 }]);
    const b = new MockLLM('b', [good]);
    const out = await runJsonPrompt([a, b], whyGrade, input);
    expect(out).toMatchObject({ ok: true, providerId: 'b' });
    if (out.ok) expect(out.attempts.map((x) => `${x.providerId}:${x.outcome}`)).toEqual(['a:invalid', 'a:invalid', 'b:ok']);
  });

  it('gives "not available" when every provider fails; "no-provider" for an empty chain', async () => {
    const a = new MockLLM('a', [{}, {}]);
    const b = new MockLLM('b', [new ProviderError('offline', 'b', 'network'), {}]);
    const out = await runJsonPrompt([a, b], whyGrade, input);
    expect(out).toMatchObject({ ok: false, reason: 'unavailable' });
    expect(b.calls).toHaveLength(1); // offline → straight to the next provider, no retry
    expect(await runJsonPrompt([], whyGrade, input)).toMatchObject({ ok: false, reason: 'no-provider' });
  });

  it('invalid_output from the adapter (not JSON) is retried on the same provider', async () => {
    const a = new MockLLM('a', [new ProviderError('invalid_output', 'a', 'Output was not valid JSON.'), good]);
    const out = await runJsonPrompt([a], whyGrade, input);
    expect(out.ok).toBe(true);
    expect(a.calls[1]!.user).toContain('Output was not valid JSON.');
  });

  it('auth errors (e.g. vault locked) move on and keep the detail for the UI', async () => {
    const a = new MockLLM('a', [new ProviderError('auth', 'a', 'vault-locked')]);
    const b = new MockLLM('b', [good]);
    const out = await runJsonPrompt([a, b], whyGrade, input);
    expect(out.attempts[0]).toEqual({ providerId: 'a', outcome: 'auth', detail: 'vault-locked' });
  });

  it('repairs by dropping invalid array items before rejecting', async () => {
    const a = new MockLLM('a', [{ verdict: 'partial', feedback: 'f', missing: ['ok', 7, 'x'.repeat(200), 'b', 'c'] }]);
    const out = await runJsonPrompt([a], whyGrade, input);
    expect(out).toMatchObject({ ok: true, repaired: true, value: { missing: ['ok', 'b', 'c'] } });
  });

  it('stops on abort without trying other providers', async () => {
    const a = new MockLLM('a', [new ProviderError('aborted', 'a')]);
    const b = new MockLLM('b', [good]);
    expect(await runJsonPrompt([a, b], whyGrade, input)).toMatchObject({ ok: false, reason: 'aborted' });
    expect(b.calls).toHaveLength(0);
    expect(await runJsonPrompt([b], whyGrade, input, { signal: { aborted: true } })).toMatchObject({ ok: false, reason: 'aborted' });
  });

  it('skips a throttled provider and cools a provider down after a 429', async () => {
    let t = 0;
    const clock: Clock = { now: () => new Date(t), localDayKey: () => 'd' };
    const lim = new RateLimiter(clock, { perMinute: 1, cooldownSecAfter429: 60 });
    const a = new MockLLM('a', [good, good]);
    const b = new MockLLM('b', [good]);
    expect(await runJsonPrompt([a, b], whyGrade, input, { throttle: lim })).toMatchObject({ providerId: 'a' });
    expect(await runJsonPrompt([a, b], whyGrade, input, { throttle: lim })).toMatchObject({ providerId: 'b' });
    expect(lim.waitSec('a')).toBe(60);
    t = 61_000;
    const c = new MockLLM('c', [new ProviderError('rate_limit', 'c', 'http-429')]);
    await runJsonPrompt([c], whyGrade, input, { throttle: lim });
    expect(lim.tryAcquire('c')).toBe(false);
    t = 122_000;
    expect(lim.tryAcquire('c')).toBe(true);
  });
});

describe('runChat', () => {
  it('streams deltas, falls back before any text, and rolls nothing over between providers', async () => {
    const a = new MockLLM('a', [new ProviderError('offline', 'a')]);
    const b = new MockLLM('b', [{ text: '¡Hola!' }]);
    const deltas: string[] = [];
    const out = await runChat([a, b], { purpose: 'conversation turn', system: 's', messages: [{ role: 'user', content: 'hi' }], maxTokens: 10, temperature: 0.7 }, { onDelta: (d) => deltas.push(d) });
    expect(out).toMatchObject({ ok: true, text: '¡Hola!', providerId: 'b' });
    expect(deltas).toEqual(['¡Hola!']);
    expect(b.calls[0]!.purpose).toBe('conversation turn');
  });
  it('an empty reply counts as invalid', async () => {
    expect(await runChat([new MockLLM('a', [{ text: '  ' }])], { purpose: 'p', system: 's', messages: [], maxTokens: 1, temperature: 0 })).toMatchObject({ ok: false, reason: 'unavailable' });
  });
});
