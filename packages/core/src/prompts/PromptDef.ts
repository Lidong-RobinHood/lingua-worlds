// PROMPTS header: each prompt id is `<name>@<n>`; changing any text bumps n. JSON Schema is generated from Zod
// and passed to `LLM.complete({ jsonSchema })`.
import { z } from 'zod/v4';

export interface BuiltPrompt {
  system: string;
  user: string;
}

export interface JsonPromptDef<I, O> {
  /** `<name>@<n>`; stored with every AI-graded event. */
  id: string;
  name: string;
  version: number;
  /** Shown in the request log (Settings → Privacy → Network log). */
  purpose: string;
  temperature: number;
  maxTokens: number;
  schema: z.ZodType<O>;
  jsonSchema: Record<string, unknown>;
  build(input: I): BuiltPrompt;
  /** Deterministic repair before rejecting: drops invalid array items and caps array lengths. */
  repair?(raw: unknown): unknown;
}

export function promptId(name: string, version: number): string {
  return `${name}@${version}`;
}

export function defineJsonPrompt<I, O>(d: Omit<JsonPromptDef<I, O>, 'id' | 'jsonSchema'>): JsonPromptDef<I, O> {
  return { ...d, id: promptId(d.name, d.version), jsonSchema: z.toJSONSchema(d.schema) as Record<string, unknown> };
}

/** A streaming plain-text prompt (conversation turns). */
export interface ChatPromptDef<I> {
  id: string;
  name: string;
  version: number;
  purpose: string;
  temperature: number;
  maxTokens: number;
  system(input: I): string;
}

export type ArrayRepairSpec = Record<string, { item: z.ZodType; max: number }>;

/**
 * Drops invalid items of the named arrays (dotted paths, e.g. `registerReport.lines`) and caps their length.
 * Non-object input is returned unchanged so the strict parse reports the real problem.
 */
export function repairArrays(raw: unknown, spec: ArrayRepairSpec): unknown {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw;
  const copy = structuredCloneJson(raw) as Record<string, unknown>;
  for (const [path, { item, max }] of Object.entries(spec)) {
    const keys = path.split('.');
    let parent: Record<string, unknown> | undefined = copy;
    for (const k of keys.slice(0, -1)) {
      const next: unknown = parent?.[k];
      parent = next && typeof next === 'object' && !Array.isArray(next) ? (next as Record<string, unknown>) : undefined;
    }
    const last = keys[keys.length - 1]!;
    const arr = parent?.[last];
    if (parent && Array.isArray(arr)) parent[last] = arr.filter((x) => item.safeParse(x).success).slice(0, max);
  }
  return copy;
}

function structuredCloneJson(x: unknown): unknown {
  return JSON.parse(JSON.stringify(x)) as unknown;
}
