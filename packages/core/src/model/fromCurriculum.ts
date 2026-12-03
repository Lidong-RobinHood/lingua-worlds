// Maps curriculum records (packages/curriculum-schema, never edited here) to the engine's UnitRef
// (ARCHITECTURE §6). Known data deviations are absorbed here, not in the schema (golden rule 12):
// - JA grammar `priority: "V"` (outside the schema's A|B|C) — priority is not used by the engine.
import type { GrammarItem, LexiconEntry, SkillFacets } from '@lw/curriculum-schema';
import type { FacetCode, Skill } from './enums';
import type { UnitRef } from './unit';

/** ALGORITHMS §2.1. */
export const FACET_SKILL: Record<FacetCode, Skill> = {
  R: 'reading',
  L: 'listening',
  S: 'spoken_production',
  W: 'written_production',
  D: 'listening',
  V: 'spoken_interaction',
  A: 'listening',
  C: 'reading',
  P: 'spoken_interaction',
  H: 'written_production',
};

function facetOffsets(skills: SkillFacets): Partial<Record<FacetCode, number>> {
  const out: Partial<Record<FacetCode, number>> = {};
  for (const [facet, skill] of Object.entries(FACET_SKILL) as [FacetCode, Skill][]) {
    const o = skills[skill]?.offset;
    if (o !== undefined) out[facet] = o;
  }
  return out;
}

export function unitFromGrammar(g: GrammarItem, order?: number): UnitRef {
  return {
    id: g.id,
    lang: g.lang,
    kind: 'grammar',
    difficulty: g.difficulty,
    prereqs: [...g.prereqs],
    ...(g.spiralOf ? { spiralOf: g.spiralOf } : {}),
    clusterId: g.clusterId,
    skills: Object.keys(g.skills) as Skill[],
    skillOffsets: facetOffsets(g.skills),
    register: g.register.value,
    registerFlags: [...g.register.flags],
    ...(g.variantGroup ? { variantGroupId: g.variantGroup } : {}),
    contexts: [],
    recognitionOnly: g.register.recognitionOnly,
    tier: 'tracked',
    ...(order !== undefined ? { order } : {}),
  };
}

export function lemmaKeyOf(e: Pick<LexiconEntry, 'lemma' | 'reading' | 'pos'>): string {
  return `${e.lemma}|${e.reading ?? ''}|${e.pos}`;
}

export function unitFromLexeme(e: LexiconEntry, order?: number): UnitRef {
  return {
    id: e.id,
    lang: e.lang,
    kind: 'lexeme',
    difficulty: e.difficulty,
    prereqs: [],
    skills: ['reading', 'listening', ...(e.active ? (['written_production', 'spoken_production'] as Skill[]) : [])],
    register: e.register.value,
    registerFlags: [...e.register.flags],
    contexts: [],
    lemmaKey: lemmaKeyOf(e),
    recognitionOnly: e.register.value === 'vulgar',
    active: e.active,
    tier: e.active ? 'tracked' : 'receptive',
    ...(order !== undefined ? { order } : {}),
  };
}
