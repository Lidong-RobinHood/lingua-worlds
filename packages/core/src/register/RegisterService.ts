// ALGORITHMS §20 register service: production gate, the two D routes (text and audio), the natural-layer default,
// register dose and production grading. Pure and generic: registers and freshness are curriculum data.
import {
  NATURAL_LAYER_POSITION,
  PRODUCTION_ADJACENT_AFTER,
  REGISTER_GATE_D_STABILITY_DAYS,
  REGISTER_VARIANT_NEW_SHARE,
  SLANG_PER_SESSION,
} from '../config/defaults';
import type { FacetCode, Rating, RegisterValue, TaskFormat } from '../model/enums';
import type { RegisterFlag } from '../model/unit';

export type Freshness = 'current' | 'volatile' | 'dated' | 'regional' | 'online_only';
export type SlangSetting = 'off' | 'recognition' | 'on';
/** LANGUAGE_PACK_SPEC §2 voice engines. */
export type VoiceEngine = 'voicevox' | 'piper' | 'kokoro' | 'human' | 'browser';

/** The fields of a register-variant unit the service reads. */
export interface RegisterUnit {
  id: string;
  kind: string;
  register?: RegisterValue;
  registerFlags?: readonly RegisterFlag[];
  recognitionOnly?: boolean;
  /** slang units only (§20 freshness). */
  freshness?: Freshness;
}

/** §20 freshness: `dated` and `volatile` slang (and anything flagged `dated`) is recognition-only. */
export function isRecognitionOnly(u: RegisterUnit): boolean {
  return (
    u.recognitionOnly === true ||
    u.register === 'vulgar' ||
    u.freshness === 'dated' ||
    u.freshness === 'volatile' ||
    (u.registerFlags ?? []).includes('dated')
  );
}

/** Production facets a register variant may get once the gate opens. */
export const REGISTER_PRODUCTION_FACETS: readonly FacetCode[] = ['S', 'W'];

/** May this unit ever have S/W (production) cards? (dated slang never does.) */
export function mayProduce(u: RegisterUnit): boolean {
  return !isRecognitionOnly(u);
}

export type DRoute = 'text' | 'audio';

export type GateBlock = 'recognition-only' | 'slang-setting' | 'base-not-mastered' | 'd-stability' | 'rotations';

export interface ProductionGateInput {
  unit: RegisterUnit;
  /** the group's base (neutral / textbook) member is mastered (§8). */
  baseMastered: boolean;
  /** stability (days) of the variant's D cards per route; either route opens the gate. */
  dStability: Partial<Record<DRoute, number>>;
  /** successful context rotations of the variant (§5). */
  successfulRotations: number;
  slang: SlangSetting;
}

/**
 * §20 production gate for a variant's V/S facets: base mastered, D stability ≥ 7 d (text or audio route),
 * ≥ 2 successful rotations, slang setting `on` for slang, and not recognition-only / vulgar / dated / volatile.
 */
export function productionGate(i: ProductionGateInput): { open: boolean; blocks: GateBlock[] } {
  const blocks: GateBlock[] = [];
  if (isRecognitionOnly(i.unit)) blocks.push('recognition-only');
  if (i.unit.register === 'slang' && i.slang !== 'on') blocks.push('slang-setting');
  if (!i.baseMastered) blocks.push('base-not-mastered');
  const d = Math.max(0, i.dStability.text ?? 0, i.dStability.audio ?? 0);
  if (d < REGISTER_GATE_D_STABILITY_DAYS) blocks.push('d-stability');
  if (i.successfulRotations < PRODUCTION_ADJACENT_AFTER) blocks.push('rotations');
  return { open: blocks.length === 0, blocks };
}

/** A natural-layer recording of a context (`naturalClipHash` with the voice's engine). */
export interface NaturalClip {
  hash: string;
  engine: VoiceEngine;
}

/** §20 audio route only from human recordings (TTS cannot produce authentic reduced speech, CONTENT_PIPELINE §5.2). */
export function audioRouteClip(clip: NaturalClip | undefined): string | undefined {
  return clip && clip.engine === 'human' ? clip.hash : undefined;
}

/** D routes available for a variant context: text always (written natural form), audio only with a human clip. */
export function availableDRoutes(clip: NaturalClip | undefined): DRoute[] {
  return audioRouteClip(clip) ? ['text', 'audio'] : ['text'];
}

export interface DTask {
  route: DRoute;
  facet: 'D';
  taskFormat: Extract<TaskFormat, 'typedShort'>;
  /** what is shown/played: the reduced (natural) form; the learner types the careful form. */
  cue: { kind: 'natural-text'; contextId: string } | { kind: 'natural-audio'; contextId: string; clipHash: string };
}

/**
 * Builds the D task for a context. The audio route is used only when `preferAudio` and a human clip exists; otherwise the
 * text route (read the reduced form as written in chat/subtitle → type the careful form).
 */
export function buildDTask(contextId: string, clip: NaturalClip | undefined, preferAudio: boolean): DTask {
  const hash = audioRouteClip(clip);
  if (preferAudio && hash) return { route: 'audio', facet: 'D', taskFormat: 'typedShort', cue: { kind: 'natural-audio', contextId, clipHash: hash } };
  return { route: 'text', facet: 'D', taskFormat: 'typedShort', cue: { kind: 'natural-text', contextId } };
}

export type NaturalLayer = 'textbookFirst' | 'naturalFirst' | 'naturalOnly';

/**
 * §20 "How natives say it" default by the displayed listening position (§6.5) for that language:
 * < 20 textbook first (natural on tap); 20–50 natural first (textbook on tap); > 50 natural only (textbook on tap).
 * The toggle swaps text and audio together.
 */
export function naturalLayerDefault(listeningPosition: number): NaturalLayer {
  if (listeningPosition < NATURAL_LAYER_POSITION.textbookBelow) return 'textbookFirst';
  if (listeningPosition <= NATURAL_LAYER_POSITION.naturalOnlyAbove) return 'naturalFirst';
  return 'naturalOnly';
}

export interface DoseOptions {
  /** new items already introduced today in this language, and how many of them were register variants. */
  priorNew?: number;
  priorVariants?: number;
  /** slang items already in this session. */
  slangInSession?: number;
  /** what counts as a register variant (default: unit kind 'variant'). */
  isVariant?: (u: RegisterUnit) => boolean;
}

/**
 * §20 dose over an ordered list of new picks (order kept, excess dropped): register variants ≤ 15 % of the new items
 * (counted over the day: prior + this list), slang ≤ 2 per session, vulgar never as a new item (recognition in story
 * contexts only, handled by the story reader with a mute option).
 */
export function applyRegisterDose<T extends { unit: RegisterUnit }>(picks: readonly T[], o: DoseOptions = {}): T[] {
  const isVariant = o.isVariant ?? ((u: RegisterUnit) => u.kind === 'variant');
  const total = (o.priorNew ?? 0) + picks.length;
  let variants = o.priorVariants ?? 0;
  let slang = o.slangInSession ?? 0;
  const cap = Math.floor(REGISTER_VARIANT_NEW_SHARE * total + 1e-9);
  const out: T[] = [];
  for (const p of picks) {
    if (p.unit.register === 'vulgar') continue;
    if (p.unit.register === 'slang') {
      if (slang >= SLANG_PER_SESSION) continue;
    }
    if (isVariant(p.unit)) {
      if (variants >= cap) continue;
      variants++;
    }
    if (p.unit.register === 'slang') slang++;
    out.push(p);
  }
  return out;
}

export interface RegisterGrade {
  rating?: Rating;
  /** re-queue the item later in the same session with a situation hint. */
  requeue: boolean;
  hint?: 'situation';
}

/**
 * §20 production grading: correctness and register fit are separate. Correct form + wrong register (`partial: 'register'`)
 * → Hard, re-queued in the same session with a situation hint. Other outcomes are left to the evidence service.
 */
export function gradeRegisterFit(r: { correct: boolean; partial?: 'register' | 'accent' | 'minor' | null }): RegisterGrade {
  if (r.correct && r.partial === 'register') return { rating: 2, requeue: true, hint: 'situation' };
  return { requeue: false };
}
