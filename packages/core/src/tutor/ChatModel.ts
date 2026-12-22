// ADR-0098: the model chat. A model (a ready on-device model, or the learner's own cloud key with consent) writes the replies; it
// never corrects, grades or writes evidence. The built-in small talk (ChatEngine) stays underneath: it starts the chat, keeps the
// chat's memory, and answers instead whenever the model is missing, too slow, offline, over its limit, or its reply fails the
// output checks (`checkModelReply`). Depends only on the LLM port and the prompt; no network, no timers of its own (`sleep` is injected).
import { CHAT } from '../config/defaults';
import type { LLM, ChatMsg } from '../ports/providers';
import type { AbortSignalLike } from '../ports/binary';
import { freeChat, type FreeChatInput } from '../prompts/freeChat';
import { runChat, type CallThrottle } from '../prompts/runner';
import { wrapLearnerText } from '../prompts/shared';
import type { ChatEngine } from './ChatEngine';
import type { ChatHelp, ChatReply, ChatReport, ModelFallback, PartnerTurn } from './chatTypes';
import type { PartnerRunner } from './PartnerRunner';
import type { TutorText } from './types';

export interface ChatModelDeps {
  /** The ready, already consented providers in order (local first); empty = none. Resolved by the app from the AI access chain. */
  chain(): readonly LLM[];
  names: FreeChatInput['names'];
  ctx: FreeChatInput['ctx'];
  /** Resolves after `ms` (the app passes a timer; tests pass a fake). */
  sleep(ms: number): Promise<void>;
  /** Called before each model call: false = the learner has not consented yet or the call is not allowed (the built-in answers). */
  allow?(): boolean | Promise<boolean>;
  signal?: AbortSignalLike;
  throttle?: CallThrottle;
  /** Optional extra check from the app (e.g. the reply is in the target script); false = reject. */
  accept?(text: string): boolean;
}

const SENTENCE_END = /[.!?。！？…]+/u;
const QUESTION_END = /[?？]["”»'’)\s]*$/u;
const BAD = /https?:\/\/|www\.|[*_`#<>[\]{}|\\]|\p{Extended_Pictographic}|learner_text/u;

/** The output checks of a model reply (ADR-0098): the cleaned reply, or why it was dropped. */
export function checkModelReply(raw: string, earlier: readonly string[] = [], accept?: (t: string) => boolean): { ok: true; text: string } | { ok: false; why: string } {
  let t = raw.replace(/\s+/g, ' ').trim();
  t = t.replace(/^["“«]\s*|\s*["”»]$/gu, '').trim();
  if (!t) return { ok: false, why: 'empty' };
  if (Array.from(t).length > CHAT.modelMaxChars) return { ok: false, why: 'too-long' };
  if (BAD.test(t)) return { ok: false, why: 'markup' };
  if (/^\p{L}{1,20}\s*:/u.test(t) && t.split(':')[0]!.split(/\s+/).length <= 2) t = t.slice(t.indexOf(':') + 1).trim(); // a speaker label
  const sentences = t.split(SENTENCE_END).filter((x) => x.trim().length > 1);
  if (sentences.length > CHAT.modelMaxSentences) return { ok: false, why: 'too-many-sentences' };
  if (!QUESTION_END.test(t)) return { ok: false, why: 'no-question' };
  if (earlier.some((e) => e.trim() === t)) return { ok: false, why: 'repeat' };
  if (accept && !accept(t)) return { ok: false, why: 'rejected' };
  return { ok: true, text: t };
}

export class ChatModel implements PartnerRunner<ChatReply, ChatHelp, ChatReport> {
  private fails = 0;
  private suspended = false;
  private usedModel = false;

  constructor(
    readonly engine: ChatEngine,
    private readonly deps: ChatModelDeps,
    private readonly guide: FreeChatInput['guide'],
  ) {}

  /** The pack's story guide this chat is with. */
  get guideId(): string {
    return this.engine.guideId;
  }
  get ended(): boolean {
    return this.engine.ended;
  }
  /** True once the model has written at least one turn of this chat. */
  get modelWrote(): boolean {
    return this.usedModel;
  }
  /** The model failed twice in a row: for the rest of this chat the built-in small talk answers without waiting for it. */
  get modelSuspended(): boolean {
    return this.suspended;
  }
  say(): readonly TutorText[] {
    return this.engine.say();
  }
  help(step: number): ChatHelp {
    return this.engine.help(step);
  }
  /** "New topic": a prepared topic opener (complete lines with clips), in a model chat too. */
  changeTopic(): PartnerTurn {
    return this.engine.changeTopic();
  }
  end(): ChatReport {
    return this.engine.end();
  }

  private history(text: string): ChatMsg[] {
    const msgs: ChatMsg[] = [];
    for (const e of this.engine.transcript.slice(-CHAT.modelHistoryTurns * 2)) msgs.push(e.speaker === 'learner' ? { role: 'user', content: wrapLearnerText(e.line.text) } : { role: 'assistant', content: e.line.text });
    while (msgs[0]?.role === 'assistant') msgs.shift();
    msgs.push({ role: 'user', content: wrapLearnerText(text) });
    return msgs;
  }

  private builtIn(text: string, why: ModelFallback): ChatReply {
    const r = this.engine.hear(text, this.usedModel);
    if (r.kind === 'said') r.turn.fallback = why;
    return r;
  }

  async hear(text: string): Promise<ChatReply> {
    if (this.engine.ended || !text.trim()) return { kind: 'empty' };
    const chain = this.deps.chain();
    if (!chain.length || this.suspended) return this.builtIn(text, 'offline');
    if (this.engine.end().turns >= CHAT.modelMaxLearnerTurns) return this.builtIn(text, 'limit');
    if (this.deps.allow && !(await this.deps.allow())) return this.builtIn(text, 'offline');

    const reading = this.engine.read(text);
    // sad or dangerous news and "are you real?" are never left to a model: the prepared, checked answers come first
    if (reading.care || reading.asks.includes('real')) return this.engine.hear(text, true);
    const memory = { ...(reading.name ? { name: reading.name } : {}), ...(reading.place ? { place: reading.place } : {}) };
    const system = freeChat.system({ names: this.deps.names, ctx: this.deps.ctx, guide: this.guide, memory: { ...this.engine.memory(), ...memory } });
    const call = runChat(chain, { purpose: freeChat.purpose, system, messages: this.history(text), maxTokens: CHAT.modelMaxTokens, temperature: freeChat.temperature }, { ...(this.deps.signal ? { signal: this.deps.signal } : {}), ...(this.deps.throttle ? { throttle: this.deps.throttle } : {}) });
    const timeout = this.deps.sleep(CHAT.modelTimeoutMs).then(() => 'slow' as const);
    const won = await Promise.race([call, timeout]);
    let why: ModelFallback = 'error';
    if (won === 'slow') {
      why = 'slow';
      void call.catch(() => undefined); // a late reply is dropped
    } else if (won.ok) {
      const earlier = this.engine.transcript.filter((e) => e.speaker === 'partner').map((e) => e.line.text);
      const c = checkModelReply(won.text, earlier, this.deps.accept);
      if (c.ok) {
        this.fails = 0;
        this.usedModel = true;
        const turn: PartnerTurn = this.engine.observe(text, [c.text]);
        return { kind: 'said', turn };
      }
      why = 'checks';
    } else if (won.attempts.some((a) => a.outcome === 'offline')) why = 'offline';
    this.fails += 1;
    if (this.fails >= 2) this.suspended = true;
    return this.builtIn(text, why);
  }
}
