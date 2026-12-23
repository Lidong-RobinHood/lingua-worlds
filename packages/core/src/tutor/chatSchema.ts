// ADR-0098 / LANGUAGE_PACK_SPEC §3.20: the Zod schema of a pack's chat data (content/chat/chat.json). Pack tests and tools only
// (`@lw/core/tutor-schema`): the app never loads Zod for it.
import { z } from 'zod';

const gloss = z.record(z.string().min(1));
const audio = z.object({ clipHash: z.string().regex(/^[0-9a-f]{32}$/), durMs: z.number().int().positive() }).strict();
const line = z.object({ id: z.string().regex(/^[a-z]+\.chat\.[A-Za-z0-9.-]+$/), text: z.string().min(1).max(240), gloss, audio: audio.optional() }).strict();
const lines = (min: number) => z.array(line).min(min);
const pattern = z.object({ re: z.string().min(1), cap: z.boolean().optional() }).strict();
const phrases = z.array(z.string().min(1)).min(1);

const topic = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: gloss,
    words: z.array(z.string().min(1)).min(8),
    open: lines(1),
    ask: lines(2),
    about: z.array(z.object({ words: z.array(z.string().min(1)).min(1), line }).strict()).optional(),
    react: z.object({ like: lines(1), dislike: lines(1), mention: lines(1), plan: lines(1), past: lines(1) }).strict(),
    mine: lines(1),
    recall: lines(1),
    tries: lines(2),
  })
  .strict();

export const packChatSchema = z
  .object({
    version: z.literal(1),
    persona: z.object({ id: z.string().regex(/^[a-z]+\.guide\.[a-z0-9-]+$/), name: z.string().min(1), role: gloss }).strict(),
    firstTopic: z.string().min(1),
    cues: z
      .object({
        like: phrases,
        dislike: phrases,
        plan: phrases,
        past: phrases,
        yes: phrases,
        no: phrases,
        greet: phrases,
        thanks: phrases,
        bye: phrases,
        ask: phrases,
        back: phrases,
        feelGood: phrases,
        feelBad: phrases,
        dunno: phrases,
        lost: phrases.optional(),
        neg: phrases,
        negOk: z.array(z.string().min(1)),
        change: phrases.optional(),
        name: z.array(pattern).min(1),
        place: z.array(pattern).min(1),
      })
      .strict(),
    about: z.object(Object.fromEntries(['real', 'breakfast', 'cook', 'alone', 'since', 'name', 'age', 'from', 'live', 'how', 'job', 'like', 'family', 'pet', 'hobby', 'food', 'weekend', 'language', 'tipFood', 'tipSee', 'secret', 'others'].map((k) => [k, z.object({ ask: phrases, say: line }).strict()]))).strict(),
    general: z
      .object({
        start: lines(2),
        greet: lines(2),
        thanks: lines(2),
        bye: lines(2),
        feelGood: lines(2),
        feelBad: lines(2),
        yes: lines(3),
        no: lines(3),
        nameKnown: lines(2),
        placeKnown: lines(2),
        unclear: lines(4),
        deflect: lines(3),
        dunno: lines(2),
        bridge: lines(3),
        bridgeName: lines(2),
        close: lines(2),
        already: lines(2),
        ack: lines(5),
        echo: lines(2),
        tries: lines(4),
        negAck: lines(3),
        plain: lines(5),
        likeAny: lines(2),
        dislikeAny: lines(2),
        planAny: lines(2),
        pastAny: lines(3),
        detailPast: lines(3),
        detailPlan: lines(3),
        detailLike: lines(3),
        choice: lines(3),
        wordAsk: lines(2),
        switch: lines(3),
        realModel: lines(1),
        othersModel: lines(1),
      })
      .strict(),
    care: z.array(z.object({ id: z.enum(['danger', 'despair', 'upset', 'loss', 'illness', 'accident', 'breakup', 'fear', 'check']), cues: phrases, lines: lines(1) }).strict()).min(6),
    threadRules: z.object({ forbid: z.array(z.string()), requireEnd: z.array(z.string()), allowEnd: z.array(z.string()), facts: z.array(z.string()), formula: z.array(z.string()) }).strict().optional(),
    safetyModel: z.object({ v: z.literal(1), bits: z.number().int().min(8).max(18), scale: z.tuple([z.number(), z.number()]), bias: z.tuple([z.number(), z.number()]), tDanger: z.number(), tAny: z.number(), tMaybe: z.number(), tCheck: z.number().optional(), notSlips: z.array(z.string().min(1)).optional(), lex: z.record(z.array(z.string().min(1))).optional(), w: z.string().min(4) }).strict().optional(),
    shared: z.any().optional(),
    cheer: z.array(z.string().min(1)).optional(),
    sour: z.array(z.string().min(1)).optional(),
    positive: z.array(z.string().min(1)).optional(),
    danger: z.object({ parts: z.record(z.array(z.string().min(1)).min(1)), rules: z.array(z.array(z.string().min(1)).min(1)).min(3), window: z.number().int().min(3).max(20), benign: z.array(z.string().min(1)), story: z.array(z.string().min(1)), self: z.array(z.string().min(1)), benignRe: z.array(z.string().min(1)).optional(), things: z.array(z.string().min(1)).optional(), thingCues: z.array(z.string().min(1)).optional(), despair: z.object({ parts: z.record(z.array(z.string().min(1)).min(1)), rules: z.array(z.array(z.string().min(1)).min(1)) }).strict().optional(), heavy: z.array(z.string().min(1)).optional(), sensitive: z.array(z.string().min(1)).min(50).optional(), pairs: z.array(z.object({ id: z.string().min(1), urgent: z.boolean().optional(), a: z.array(z.string().min(1)).min(1), b: z.array(z.string().min(1)).min(1).optional() }).strict()).optional(), fallback: z.object({ self: z.array(z.string().min(1)).min(1), bad: z.array(z.string().min(1)).min(1) }).strict().optional() }).strict().optional(),
    takes: z.object({ words: z.record(z.array(z.string().min(1))), taken: z.record(lines(3)), samples: z.record(z.array(z.string().min(1)).min(8)), frames: z.array(z.string().min(1)).max(6).optional() }).strict().optional(),
    rewrites: z.array(z.tuple([z.string().min(1), z.string().min(1)])),
    topics: z.array(topic).min(12).max(20),
    meanings: z.array(z.object({ id: z.string().regex(/^[A-Za-z0-9-]+$/), examples: z.array(z.string().min(1)).min(4), react: lines(2), ask: lines(1).optional() }).strict()).min(12),
    review: z.enum(['unreviewed', 'approved']),
    provenance: z.object({ stage: z.string().min(1), generator: z.string().min(1), generatedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).strict(),
  })
  .strict();
