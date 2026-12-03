// CONTENT_PIPELINE §1.3: stage output schemas (Q1).
import { z } from 'zod';

const gloss = z.object({ en: z.string().min(1), de: z.string().min(1), zh: z.string().min(1) }).strict();

export const s1ContextSchema = z
  .object({
    text: z.string().min(2),
    register: z.enum(['formal', 'neutral', 'casual']),
    situation: z.string().min(2),
    medium: z.enum(['speech', 'chat', 'email', 'story', 'news']),
    heldOut: z.boolean(),
    targetSpan: z.tuple([z.number().int().nonnegative(), z.number().int().positive()]),
    gloss,
  })
  .strict();
export const s1OutputSchema = z.object({ promptVersion: z.literal('contexts@1'), units: z.array(z.object({ unitId: z.string(), contexts: z.array(s1ContextSchema) }).strict()) }).strict();
export type S1Output = z.infer<typeof s1OutputSchema>;
export type S1Context = z.infer<typeof s1ContextSchema>;

export const floorOutputSchema = z
  .object({
    promptVersion: z.literal('floor@1'),
    scenes: z.array(z.object({ id: z.string(), text: z.string().min(2), setting: z.string(), gloss }).strict()),
    natural: z.array(z.object({ id: z.string(), kind: z.enum(['line', 'passage']), text: z.string().min(2), situation: z.string(), lemmas: z.array(z.string()).min(1), gloss }).strict()),
    culture: z.array(z.object({ id: z.string(), kind: z.enum(['proverb', 'capsule', 'pragmatics', 'calendar']), text: z.string().min(2), note: z.string(), gloss }).strict()),
  })
  .strict();
export type FloorOutput = z.infer<typeof floorOutputSchema>;

// S4 story season (CONTENT_PIPELINE §5.3; shape recorded in ADR-0045, Proposed): one file per season, no branching.
const storyText = z.object({ text: z.string().min(2), gloss }).strict();
const storyLine = z.object({ id: z.string(), speaker: z.string().optional(), text: z.string().min(2), gloss }).strict();
export const storyOutputSchema = z
  .object({
    promptVersion: z.literal('story@1'),
    id: z.string(),
    title: storyText,
    premise: storyText,
    cast: z.array(z.object({ id: z.string(), name: z.string(), role: gloss, voiceProfile: z.object({ register: z.string(), fillers: z.array(z.string()), avoid: z.array(z.string()) }).strict() }).strict()).min(1),
    chapters: z
      .array(
        z
          .object({
            id: z.string(),
            n: z.number().int().positive(),
            title: storyText,
            targetUnitIds: z.array(z.string()).min(1),
            culturalBeat: storyText,
            episode: z.array(storyLine).min(1),
            reading: z.array(storyLine).min(1),
            speaking: z.object({ prompt: storyText, model: storyText }).strict(),
            hook: storyText,
          })
          .strict(),
      )
      .min(1),
  })
  .strict();
export type StoryOutput = z.infer<typeof storyOutputSchema>;
