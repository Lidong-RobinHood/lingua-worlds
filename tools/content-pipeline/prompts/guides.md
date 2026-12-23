# Brief: grammar guides (ADR-0109, `guides@1`)

You write one file: `packages/packs/<lang>/content/guides/<clusterId>.json`, the guide of one topic cluster of
`docs/curriculum/<lang>/clusters.json`, with **one point per grammar unit of that cluster** (all items of `grammar.json`
whose `clusterId` is it). Models to read first: `es.cl.PP`, `fr.cl.FU`, `ja.cl.C06`.

## What a guide is
A learner reads it before or after a lesson and can use the point afterwards. A picture, not a lecture: coloured form
blocks, three real sentences, one typical slip, the look-alike. If a line does not help to understand or to use the
point, delete it.

## Tone
Plain, warm, exact. Short sentences. No jargon without need ("the person who did it" beats "agent"). No praise, no
warnings in capitals, no "simply" or "just remember". en, de (du, not Sie) and zh (simplified) say the same thing; write
each as a native would, do not translate word for word. Quote target-language words as they are.

## Truth
No invented rules. If usage differs by region or register, or grammarians disagree, say so in `note`
("often", "in Spain", "many speakers"). Never call the other variety wrong (ADR-0078). Check the curriculum's
`commonError`, `contrastNote` and `confusedWith` of the unit: they are your starting point, not your text.

## Schema (limits in characters; `L` = `{"en","de","zh"}`; de may be 30 % longer)
```jsonc
{ "schema": "guide@1", "cluster": "es.cl.PP", "lang": "es", "status": "ai-draft",
  "title": L40, "purpose": L170,                      // what the topic is for, 1-2 sentences
  "table": { "head": [cell, cell, cell], "rows": [[cell, cell, cell]] },  // only where points are mixed up; 2-3 columns, 2-8 rows
  "points": [ {
    "unit": "es.gram.ES102",
    "label": "por / para",                            // 32: the point in the target language or as a formula
    "gist": L80,                                      // one line
    "forms": [[ {"tl": "para"}, {"slot": L22-26} ]],  // 1-4 rows of 1-5 blocks: fixed text or a named slot
    "use": [L90],                                     // 1-3 points
    "examples": [ {"ctx": "es.gram.ES102#2"}, ... ],  // exactly 3
    "match": ["\\b(por|para)\\b"],                    // regex (case-insensitive) every example and `right` must match
    "mistake": { "wrong": "...", "right": "...", "why": L150 },
    "contrast": { "unit": "es.gram.ES103", "label": "por / para +", "text": L150 },  // the difference in one sentence
    "hook": L80,                                      // optional, one memorable line
    "note": L170                                      // optional: register, region, debated usage
  } ] }
```
`cell` is `{"tl": "..."}` (target text, shown once) or an `L` (40).

**Examples.** Prefer a course sentence of the unit (`packages/packs/<lang>/content/seed/contexts.json`), written as
`{"ctx": "<id>"}` only: `--fill` copies the text, the three translations and the recording. Never a `heldOut` sentence.
If none fits, write your own: `{"tl": "...", "tr": L160}` (120 for `tl`); add `"variety"` when it belongs to one.
Three different situations, at the unit's level, natural.

**Mistake.** A slip learners really make; `wrong` must be really wrong (not merely less usual), `right` must contain the
form, `why` explains the rule, not the sentence.

## Good and bad
Good `why`: "Thanks are for something that already is the reason: por."
Bad `why`: "This is incorrect. Please remember that the preposition por is used in expressions of gratitude, which is a
very important rule of Spanish grammar." (long, no reason, lecturing)

Good `use`: "dans deux jours: two days from now". Bad `use`: "Used with time." (says nothing)

## Self-check before you finish
1. Would a native speaker say every example and every `right`? Is every `wrong` really wrong?
2. Does each rule hold without exception? If not, "often" or a `note`.
3. Do en, de and zh say the same?
4. Is the contrast the one learners really confuse?
5. Read it on a phone in your head: no sentence you would skip.
6. Hold every rule against your own three examples and the point's other course sentences. If one of them breaks the rule,
   the rule is wrong or too strict (seen: "それから starts a new sentence" next to the example まず色を見て、それから…).
7. `wrong` must be wrong in every reading. If it is only odd or belongs to another register, say so in `why` or pick another slip.

## Run
```
pnpm content:guides <lang> <clusterId> --fill     # fills ctx examples, checks the file, rewrites topics.json
npx vitest run tools/content-pipeline/test/guides.test.ts --maxWorkers=1
```
The check finds: unknown ids, units of another cluster, a missing language, an example without the form, doubles, the
wrong language, a changed course sentence and over-long fields. Units still without a guide are listed as INFO.
