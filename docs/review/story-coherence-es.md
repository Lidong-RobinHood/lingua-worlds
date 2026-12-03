# Story coherence check — ES season 1 "Un verano en Puerto Alba" and the ES floor mini-stories

Date: 3 Dec 2026. Scope: `tools/content-pipeline/generated/es/story-season-1.json` (source) → `packages/packs/es/content/story/season-1.json` (assembled, with audio), and the floor starter set (`content/floor/{scenes,natural,culture}.json`). All content stays labelled "AI-drafted, unreviewed"; a native speaker has not checked it yet.

## How it was checked
- Read the premise, cast and all 8 chapters in order as a reader would (cultural beat → episode → reading → speaking → hook → next chapter), with the en/de/zh glosses side by side.
- Level: compared the grammar in each line with the curriculum difficulty (`docs/curriculum/es/grammar.json`, `d`) and the chapter's target units. Early chapters should stay around A1–A2 (d ≲ 30), later ones may rise slowly.
- Audio: for every line with a clip, recomputed the clip name from its text (`sha256(voiceId|text|rate|engineVersion)`, `tools/content-pipeline/src/audio/voices.ts`) and compared it with the stored `clipHash`, checked the manifest row and the `.m4a` file exist, the duration matches and is plausible for the text length (ms per character within 0.45–2.2× of the median), and loudness is −16 ± 1 LUFS. Before and after the edits: 0 mismatches, 0 missing files, 0 orphan clips, 0 clips outside −16 ± 1 LUFS. (The check proves each clip was rendered from exactly that text; it cannot hear mispronunciations — that is for the native-speaker review.)

## What was wrong and what changed

| Where | Problem | Change |
|---|---|---|
| Premise | "Cada semana llega una postal", but postcards arrive on day 1 and day 2 | "Al café llegan postales sin nombre…" |
| Cast: Ramón | Role "retired fisherman", but the plot makes him the former lighthouse keeper | Role "retired fisherman and former lighthouse keeper" (en/de/zh) |
| Ch 1 reading r03 | Lucía goes home and to the beach, yet suddenly stands at the café counter | "Por la tarde pasan por el café. Encima del mostrador hay una postal…" (same id) |
| Ch 2 e01 | Passive "se preparan" (d 43) in the second chapter | "Mira, aquí hacemos los cafés y en esa máquina, los tés." |
| Ch 2 r03 + hook | Postcard arrives "in the afternoon", but morning guest Don Ramón reacts to it in the hook | The postman brings it "antes de las doce", while Ramón is still at his table |
| Ch 3 e01, e06 | Two present subjunctives ("me ha pedido que te acompañe", "alguien que escriba", d 43+) in an A1–A2 chapter | "Hoy voy contigo al mercado. Es idea de Carmen." / "Oye, al café llegan postales sin nombre. ¿Tú sabes quién las escribe?" |
| Ch 3 e05 | Mateo says "tía" (slang "mate") — confusing, since "tía" means aunt Carmen everywhere else | "Y mucho mejores, ya verás." |
| Ch 3 r03 | "Al volver" (al + infinitive, d 37) | "De vuelta a casa, …" |
| Ch 4 e06 | "Una noche de tormenta como esta" — the storm is an afternoon storm (cultural beat) | "Durante una tormenta como esta, …" |
| Ch 4 hook | States as fact what Lucía only guesses | "Lucía está segura: una de esas chicas era la tía Carmen. ¿Y la otra?" |
| Ch 5 e03 | Subjunctive "hasta que se acabe la gente" (B1) | "Hasta muy tarde. A las cinco de la mañana hay chocolate con churros." |
| Ch 5 r02 | Pluperfect "nunca había bailado" — that is chapter 7's target grammar | "¡Nunca ha bailado tanto!" |
| Ch 6 e07–e08 | Mateo recognises the festival woman's smile, but only Lucía spoke to her | Mateo asks "¿Y la otra chica? ¿La conoces?" (new id `c6.e09`); Lucía answers with the smile and the handwriting (new id `c6.e10`) |
| Ch 6 reading | Cultural beat is about walking early before the heat; the chapter never says when they go | New first line "Lucía y Mateo salen temprano, antes del calor." (new id `c6.r04`) |
| Ch 7 e08 | "Las postales dicen que quiere volver" — no postcard ever said that | "Pues las postales también son suyas. Y creo que ya está aquí, en el pueblo." (new id `c7.e09`) — follows from the handwriting in ch 6 |
| Ch 8 e06 | Ramón, a guest, declares "¡Invita la casa!" in Carmen's café | "Carmen, ¿invita la casa?" |
| Floor `es.nat.006` | The voicemail is addressed to "Lucía" — the story heroine's name, in an unrelated scene | Addressee renamed "Sara" (text and glosses) |

Ids: lines whose meaning stayed keep their id; lines with a new meaning or speaker got new ids (`c6.e09`, `c6.e10`, `c6.r04`, `c7.e09`); the replaced ids (`c6.e07`, `c6.e08`, `c7.e08`) are no longer used. Nothing stores line ids (chapter marks use chapter ids).

Audio: 17 changed or new lines were rendered with the same voice (Kokoro `ef_dora`, same pipeline, −16 LUFS); the 16 clips of the old texts were removed and the manifest updated (`pnpm audio:render es`). Seed contexts were not touched.

## Checked and left as is
- Plot line: postcard (ch 1) → second postcard about the lighthouse (ch 2) → Ramón worked at the lighthouse (ch 3) → two girls in a storm (ch 4) → "Pilar" and the woman at the festival (ch 5) → photo and letters in the lighthouse, signed "P" (ch 6) → Carmen tells the story (ch 7) → Pilar orders the mint tea set up in ch 2 and ch 7's hook (ch 8). Every hook leads into the next chapter.
- Names, relationships and voice: Carmen calls Lucía "hija", Lucía says "tía", Lucía says "usted" to Don Ramón, who calls her "hija", Mateo says "venga/vale". Consistent.
- Timeline: one summer; Carmen and Pilar fell out "un verano" about thirty years ago (ch 7, ch 8); the lighthouse has been closed for years (ch 6) and is lit again on the last page (ch 8) — deliberate.
- Glosses en/de/zh match the Spanish (zh uses 姑姑/侄女 for aunt/niece consistently).
- The other floor scenes, natural-speed passages and culture lines are independent one-scene texts; none contradicts the season. They were not rewritten.

## For the native-speaker review
Whether "¿invita la casa?" (ch 8) and "Es idea de Carmen" (ch 3) sound natural in Spain; whether each clip pronounces the names (Puerto Alba, La Tetera Azul) well.
