// ADR-0093 / LANGUAGE_PACK_SPEC §3.18: the Zod schema of a pack's dialogues (content/dialogue/dialogues.json). Imported
// by pack tests and tools only (`@lw/core/tutor-schema`) — the app never loads Zod for it.
import { z } from 'zod';

const gloss = z.record(z.string().min(1));
const audio = z.object({ clipHash: z.string().regex(/^[0-9a-f]{32}$/), durMs: z.number().int().positive() }).strict();
const text = z.object({ text: z.string().min(1), gloss, audio: audio.optional() }).strict();

const intent = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    meaning: gloss,
    accepts: z.array(z.string().min(1)).min(6).max(24),
    required: z.array(z.array(z.string().min(1)).min(1)).max(4).optional(),
    next: z.string().min(1),
    model: text,
    side: z.literal(true).optional(),
  })
  .strict();

const node = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    partner: text,
    again: text,
    intents: z.array(intent).max(5),
    end: z.enum(['goal', 'close']).optional(),
    surprise: z.literal(true).optional(),
  })
  .strict();

export const dialogueSchema = z
  .object({
    id: z.string().regex(/^[a-z-]+\.dlg\.[a-z0-9-]+$/),
    placeId: z.string().min(1),
    level: z.string().min(1),
    register: z.string().min(1),
    title: text,
    situation: gloss,
    goal: gloss,
    side: gloss.optional(),
    start: z.string().min(1),
    nodes: z.array(node).min(4).max(20),
    review: z.enum(['unreviewed', 'approved']),
    provenance: z.object({ stage: z.string().min(1), generator: z.string().min(1), generatedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).strict(),
  })
  .strict();

export const packDialoguesSchema = z.object({ version: z.literal(1), dialogues: z.array(dialogueSchema).min(1) }).strict();
export * from './chatSchema';
export { threadFileSchema } from './threadSchema';
