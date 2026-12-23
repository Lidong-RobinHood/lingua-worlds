// ADR-0093 DialogueRunner: runs an authored dialogue graph one partner line at a time. On no match the partner
// asks again in the target language, then a hint, then a model line to say; the learner can always skip a line, so
// nobody gets stuck. The end report has the goal, the lines said alone and at most three gentle notes. No score, no
// grade, no FSRS evidence (golden rule 6: the built-in partner never feeds mastery).
import { DIALOGUE } from '../config/defaults';
import type { IntentMatcher, LineDiff } from './IntentMatcher';
import type { PartnerRunner } from './PartnerRunner';
import type { Dialogue, DialogueIntent, DialogueNode, TutorText } from './types';

export interface TranscriptEntry {
  speaker: 'partner' | 'learner';
  text: string;
  /** partner lines (and model lines) carry their gloss and clip */
  line?: TutorText;
  /** the learner said it after seeing the model line, or skipped with it */
  helped?: boolean;
}

export type Reply =
  | { kind: 'advance'; intentId: string; confidence: number; ended: boolean; slip?: Note }
  /** step 1: the partner says it again (`say` = the "sorry?" line, `repeat` = the partner line to play again) */
  | { kind: 'again'; say: TutorText; repeat: TutorText }
  /** step 2: the first word or two of a possible reply */
  | { kind: 'hint'; starts: string }
  /** step 3: a whole line (a line said after it is assisted) */
  | { kind: 'model'; model: TutorText }
  /** probably this intent, not sure: the UI asks "did you mean …?" and calls `confirm` */
  | { kind: 'confirm'; intentId: string; form: string; diff: LineDiff }
  | { kind: 'empty' };

export interface Note {
  /** what the learner wrote and the course form it is close to */
  typed: string;
  suggestion: string;
  /** only accents differed */
  accents: boolean;
}

export interface DialogueReport {
  goalReached: boolean;
  sideReached: boolean;
  /** lines the learner said without the model line at that point */
  said: { text: string; nodeId: string }[];
  /** lines said after the model line or skipped */
  helped: number;
  turns: number;
  /** at most three gentle "did you mean" notes */
  notes: Note[];
}

export class DialogueRunner implements PartnerRunner<Reply, Reply, DialogueReport> {
  private readonly nodes = new Map<string, DialogueNode>();
  private nodeId: string;
  private rung = 0;
  private pending: { intent: DialogueIntent; line: string; closest: string } | undefined;
  readonly transcript: TranscriptEntry[] = [];
  private readonly said: { text: string; nodeId: string }[] = [];
  private readonly notes: Note[] = [];
  private helped = 0;
  private turns = 0;
  private side = false;
  private goal = false;
  private finished = false;

  constructor(
    readonly dialogue: Dialogue,
    private readonly matcher: IntentMatcher,
  ) {
    for (const n of dialogue.nodes) this.nodes.set(n.id, n);
    this.nodeId = dialogue.start;
    this.arrive();
  }

  get node(): DialogueNode {
    return this.nodes.get(this.nodeId)!;
  }
  get ended(): boolean {
    return this.finished;
  }
  /** How far up the ladder the current line is: 0 nothing, 1 asked again, 2 hint, 3 model line. */
  get helpRung(): number {
    return this.rung;
  }
  /** Learner turns so far / learner turns in the longest path is not known here; the UI shows turns only. */
  get turnCount(): number {
    return this.turns;
  }

  private arrive(): void {
    const n = this.node;
    this.rung = 0;
    this.pending = undefined;
    this.transcript.push({ speaker: 'partner', text: n.partner.text, line: n.partner });
    if (!n.intents.length) {
      this.finished = true;
      this.goal = n.end === 'goal';
    }
  }

  /** PartnerRunner: the partner line now. */
  say(): readonly TutorText[] {
    return [this.node.partner];
  }
  /** PartnerRunner: a learner line (same as `submit`). */
  hear(line: string): Reply {
    return this.submit(line);
  }
  /** PartnerRunner: the end report (same as `report`). */
  end(): DialogueReport {
    return this.report();
  }

  private primary(): DialogueIntent | undefined {
    return this.node.intents[0];
  }

  private ladder(rung: number): Reply {
    const n = this.node;
    const p = this.primary()!;
    if (rung <= DIALOGUE.againAt) return { kind: 'again', say: n.again, repeat: n.partner };
    if (rung < DIALOGUE.modelAt) {
      return { kind: 'hint', starts: this.matcher.startOf(p.model.text) };
    }
    return { kind: 'model', model: p.model };
  }

  /** Raises the help to at least `step` (the timer, "I'm stuck", or a miss) and returns what to show; never lower, never
   *  straight to the whole line from nothing. Nothing is suggested before this is called. */
  help(step: number): Reply {
    if (this.finished || !this.primary()) return { kind: 'empty' };
    this.rung = Math.min(DIALOGUE.modelAt, Math.max(this.rung, Math.min(step, this.rung + 1)));
    return this.rung === 0 ? { kind: 'empty' } : this.ladder(this.rung);
  }

  /** A learner line. */
  submit(line: string): Reply {
    if (this.finished) return { kind: 'empty' };
    if (!line.trim()) return { kind: 'empty' };
    const res = this.matcher.match(line, this.node.intents);
    if (res.verdict === 'match' && res.best) return this.take(res.best.id, line, res.best.closest, res.best.how === 'exact' ? undefined : res.best.diff.accentsOnly, res.best.confidence, res.best.how);
    if (res.verdict === 'near' && res.best) {
      const intent = this.node.intents.find((i) => i.id === res.best!.id)!;
      this.pending = { intent, line, closest: res.best.closest };
      return { kind: 'confirm', intentId: intent.id, form: res.best.closest, diff: res.best.diff };
    }
    this.rung = Math.min(DIALOGUE.modelAt, this.rung + 1);
    return this.ladder(this.rung);
  }

  /** "Yes, that" after a `confirm`: the form is taken as the learner's line, noted as a slip. */
  confirm(): Reply {
    const p = this.pending;
    if (!p) return { kind: 'empty' };
    return this.take(p.intent.id, p.closest, p.closest, undefined, 0.6, 'fuzzy', p.line);
  }

  /** Skip with the model line: only once the whole line was shown (step 3); counted as helped. */
  skip(): Reply {
    const p = this.primary();
    if (this.finished || !p) return { kind: 'empty' };
    if (this.rung < DIALOGUE.modelAt) return this.help(this.rung + 1);
    this.helped++;
    this.turns++;
    this.transcript.push({ speaker: 'learner', text: p.model.text, line: p.model, helped: true });
    return this.go(p);
  }

  private take(intentId: string, line: string, closest: string, accentsOnly: boolean | undefined, confidence: number, how: string, typed?: string): Reply {
    const intent = this.node.intents.find((i) => i.id === intentId)!;
    const helped = this.rung >= DIALOGUE.modelAt;
    let slip: Note | undefined;
    const shown = typed ?? line;
    if (how === 'accents' || how === 'close' || typed) {
      const accents = how === 'accents' || accentsOnly === true;
      slip = { typed: shown, suggestion: closest, accents };
      if (this.notes.length < DIALOGUE.maxNotes && shown !== closest) this.notes.push(slip);
    }
    this.turns++;
    if (helped) this.helped++;
    else this.said.push({ text: shown, nodeId: this.nodeId });
    this.transcript.push({ speaker: 'learner', text: shown, ...(helped ? { helped: true } : {}) });
    const r = this.go(intent);
    return r.kind === 'advance' ? { ...r, confidence, ...(slip ? { slip } : {}) } : r;
  }

  private go(intent: DialogueIntent): Reply {
    if (intent.side) this.side = true;
    this.nodeId = intent.next;
    this.arrive();
    return { kind: 'advance', intentId: intent.id, confidence: 1, ended: this.finished };
  }

  report(): DialogueReport {
    return { goalReached: this.goal, sideReached: this.side, said: this.said, helped: this.helped, turns: this.turns, notes: this.notes.slice(0, DIALOGUE.maxNotes) };
  }
}
