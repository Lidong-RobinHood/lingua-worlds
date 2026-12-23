// ADR-0102: the Zod schema of a thread file (`content/threads/*.json`). Tools and pack tests only (`@lw/core/tutor-schema`).
import { z } from 'zod';

const slug = z.string().regex(/^[a-z0-9-]+$/);
/** `[text, gloss…]`: the text and one gloss per support language (checked against the pack by `checkThreads`). */
const line = z.array(z.string().min(1).max(260)).min(2).max(6);
const lines = (min: number) => z.array(line).min(min);
const keys = z.array(z.array(z.string().min(1)).min(1)).min(1);

const expectSchema = z
  .object({
    id: slug,
    answer: z.enum(['yes', 'no']).optional(),
    examples: z.array(z.string().min(1).max(160)).optional(),
    keys: keys.optional(),
    react: lines(1),
    next: z.string().regex(/^([a-z0-9-]+|@end|@thread:[a-z0-9-]+)$/),
    facts: z.array(slug).optional(),
  })
  .strict();
const stepSchema = z
  .object({
    id: slug,
    say: lines(1),
    expects: z.array(expectSchema).min(2),
    other: lines(2).optional(),
    again: lines(1),
    back: lines(1).optional(),
    takes: z.array(z.enum(['thing', 'person', 'place', 'time', 'amount', 'reason', 'feeling', 'yesno', 'any'])).min(1).optional(),
    then: z.string().regex(/^(@end|@thread:[a-z0-9-]+|[a-z0-9-]+)$/).optional(),
    taken: lines(3).optional(),
  })
  .strict();
const threadSchema = z
  .object({
    id: slug,
    level: z.enum(['A1', 'A2', 'B1']),
    title: line,
    opener: z.object({ examples: z.array(z.string().min(1).max(160)).min(5), keys: keys.optional(), react: lines(1), reactNeg: lines(1).optional(), negNext: z.string().regex(/^[a-z0-9-]+$/).optional(), next: z.string().regex(/^[a-z0-9-]+$/) }).strict(),
    when: z.enum(['past', 'plan', 'habit', 'any']).optional(),
    first: slug,
    start: lines(1).max(2).optional(),
    other: lines(3).optional(),
    steps: z.array(stepSchema).min(2).max(7),
    recall: z.array(z.tuple([slug]).rest(z.string().min(1).max(260))).optional(),
  })
  .strict();

export const threadFileSchema = z
  .object({
    version: z.literal(1),
    topic: slug,
    review: z.enum(['unreviewed', 'approved']),
    threads: z.array(threadSchema).min(1).max(12),
  })
  .strict();
