// ADR-0105 round 2: the safety data for the languages a learner may write in when in need: the shared classifier (data/safety/shared.json,
// trained by tools/safety from hand-written ideas in en, de, zh and the learning languages), the way to recognise each language and the help
// line in it. Loaded lazily with the chat, never at start-up. Types live in core (tutor/chatTypes.ts); this file only hands the data over.
import own from '../data/safety/own.json';

export interface SafetyData {
  model: { v: 1; bits: number; scale: [number, number]; bias: [number, number]; tDanger: number; tAny: number; tMaybe: number; tCheck?: number; w: string };
  langs: { id: string; script?: string; words: string[]; rules?: string[]; self?: string[]; benign?: string[]; sensitive?: string[]; check?: { text: string; gloss: Record<string, string> }; help: { text: string; gloss: Record<string, string> } }[];
  t2s: string;
}

export async function loadSafety(): Promise<SafetyData> {
  const model = (await import('../data/safety/shared.json')).default as unknown as SafetyData['model'];
  return { model, langs: own.langs as SafetyData['langs'], t2s: own.t2s };
}
