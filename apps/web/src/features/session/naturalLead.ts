// ADR-0092 (Fable pass 2, item 11): the natural-speed moment read as text was a wall (two dialogues, or a long story).
// The card leads with one short passage; the rest of the planned text folds under More. The plan, the §9.1 text minimum
// and the FloorReport are unchanged — the whole text is still delivered on the card, one tap away (presentation only).
import { countTokens } from '@lw/core';

type Glossed = { text: string; gloss: Record<string, string>; audio?: { clipHash: string } };

/** A first passage up to this many tokens (the plan's measure, §9.1) leads whole. */
const LEAD_MAX_TOKENS = 40;
/** A longer one leads with its first sentences, at least this many tokens. */
const LEAD_MIN_TOKENS = 20;
/** Sentences: up to and including the end mark and any closing quotes or brackets after it. */
const SENTENCE = /[^.!?。！？]*[.!?。！？]+[」』”"»)）]*\s*/gu;

export function naturalLead<T extends Glossed>(items: readonly T[]): { lead: Glossed[]; more: Glossed[] } {
  const [first, ...rest] = items;
  if (!first) return { lead: [], more: [] };
  if (countTokens(first.text) <= LEAD_MAX_TOKENS) return { lead: [first], more: rest };
  const parts: string[] = [...(first.text.match(SENTENCE) ?? [])];
  const tail = first.text.slice(parts.join('').length);
  if (tail.trim()) parts.push(tail);
  let lead = '';
  let k = 0;
  while (k < parts.length && countTokens(lead) < LEAD_MIN_TOKENS) lead += parts[k++];
  const after = parts.slice(k).join('').trim();
  if (!after) return { lead: [first], more: rest };
  return { lead: [{ text: lead.trim(), gloss: {} }], more: [{ text: after, gloss: first.gloss }, ...rest] };
}
