# ADR-0076 — A food stop at every trip place, and the dish as the lesson's culture card

- Status: Accepted (owner, 10 Dec 2026)
- Context: ADR-0056 (Journey shell, places), ADR-0062 §5 (level + visits), ALGORITHMS §9 (immersion floor: culture touch),
  LANGUAGE_PACK_SPEC §3.17d

## Context
Learner feedback: along the shinkansen line, show regional food too (takoyaki in Osaka …), for all languages and from
beginner to advanced. The owner chose "a food stop per city" plus "culture cards in lessons".

## Decision
1. New optional pack capability `food: { load(): Promise<PlaceFood[]> }`: one local dish per trip place with the dish
   (text, reading where the script needs one, glosses), its kind (dish / sweet / street food), five short lines
   (2 beginner, 2 intermediate, 1 advanced), four words and a culture card (sentence + note in every app language).
2. The place screen shows the food stop while the place is open: the dish, the lines up to the learner's band
   (`FOOD_BAND`: intermediate from reading position 35, advanced from 62; no estimate = beginner), each translated on
   tap and read by the device voice when it has one, and the four words.
3. A lesson at a place puts the dish's culture card into the floor and uses it as the culture touch (`cultureFirst`,
   before the theme of the day). The floor rules are unchanged; the card has no clip yet (text first).
4. Content: AI-drafted own content (`generated/<pack>/food.json` → `pnpm content:food <pack>` with QC → `content/journey/food.json`);
   no brands, prices or health claims; unsure points are listed for the owner. ES 11, FR 8, JA 8 places.

## Consequences
- Generic: every pack with a journey can add food data; core has no language branch.
- The food lines are not units: they are read and heard, never graded, and give no evidence.
