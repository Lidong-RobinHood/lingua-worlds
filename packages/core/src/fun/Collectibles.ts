// ALGORITHMS §22 collectibles: awarded for variety and real milestones, never for raw volume or streak length; never
// removed; idempotent per trigger (DATA_MODEL `collectibles`). Calm mode hides surprise rewards, wardrobe and quests.
import { COLLECTIBLE_MASTERED_WORDS, COLLECTIBLE_CONVERSATION_MINUTES } from '../config/defaults';

export type CollectibleCategory = 'vocab' | 'listening' | 'reading' | 'speaking' | 'grammar' | 'culture' | 'variety';

/** DATA_MODEL §2 `collectibles` row. */
export interface CollectibleRow {
  id: string;
  profileId: string;
  world: string;
  category: CollectibleCategory;
  designId: string;
  earnedAt: number;
  source: string;
}

/** Signals the app reports after a session; each maps to at most one trigger key. */
export type CollectibleSignal =
  /** a completed session of this kind (first of each kind is a variety award). */
  | { kind: 'sessionKind'; sessionKind: 'listening' | 'reading' | 'speaking' | 'writing' | 'culture' | 'audio' }
  /** current count of mastered words (lexemes) in the pack; awards at the milestone thresholds only. */
  | { kind: 'masteredWords'; count: number }
  /** a finished conversation and its length. */
  | { kind: 'conversation'; minutes: number }
  /** a unit that had lapsed (needs refresh / revoked) became mastered again. */
  | { kind: 'remastered'; unitId: string; category: CollectibleCategory };

interface Award {
  key: string;
  category: CollectibleCategory;
}

const SESSION_CATEGORY: Record<Extract<CollectibleSignal, { kind: 'sessionKind' }>['sessionKind'], CollectibleCategory> = {
  listening: 'listening', audio: 'listening', reading: 'reading', speaking: 'speaking', writing: 'variety', culture: 'culture',
};

/** Trigger keys a signal earns (milestones and firsts; never volume). */
export function triggersOf(s: CollectibleSignal): Award[] {
  switch (s.kind) {
    case 'sessionKind':
      return [{ key: `first-${s.sessionKind}-session`, category: SESSION_CATEGORY[s.sessionKind] }];
    case 'masteredWords':
      return COLLECTIBLE_MASTERED_WORDS.filter((m) => s.count >= m).map((m) => ({ key: `mastered-words-${m}`, category: 'vocab' as const }));
    case 'conversation':
      return s.minutes >= COLLECTIBLE_CONVERSATION_MINUTES ? [{ key: `first-conversation-${COLLECTIBLE_CONVERSATION_MINUTES}min`, category: 'speaking' }] : [];
    case 'remastered':
      return [{ key: `remastered-${s.unitId}`, category: s.category }];
  }
}

/** Stable id per (profile, world, trigger): re-awarding is a no-op. */
export function collectibleId(profileId: string, world: string, triggerKey: string): string {
  return `${profileId}:${world}:${triggerKey}`;
}

/**
 * Returns only the newly earned rows (existing ones are never touched or removed).
 * `designFor` picks the world's progress-metaphor design for a category/trigger (LANGUAGE_PACK_SPEC §3.16).
 */
export function awardCollectibles(i: {
  signals: readonly CollectibleSignal[];
  existing: readonly Pick<CollectibleRow, 'id'>[];
  profileId: string;
  world: string;
  now: number;
  designFor: (category: CollectibleCategory, triggerKey: string) => string;
}): CollectibleRow[] {
  const have = new Set(i.existing.map((r) => r.id));
  const out: CollectibleRow[] = [];
  for (const s of i.signals) {
    for (const a of triggersOf(s)) {
      const id = collectibleId(i.profileId, i.world, a.key);
      if (have.has(id)) continue;
      have.add(id);
      out.push({ id, profileId: i.profileId, world: i.world, category: a.category, designId: i.designFor(a.category, a.key), earnedAt: i.now, source: a.key });
    }
  }
  return out;
}

/** Calm mode: hides surprise rewards, wardrobe and quests; keeps story and skill map (collectibles are still earned silently). */
export function funVisibility(calm: boolean): { surpriseRewards: boolean; wardrobe: boolean; quests: boolean; story: true; skillMap: true } {
  return { surpriseRewards: !calm, wardrobe: !calm, quests: !calm, story: true, skillMap: true };
}
