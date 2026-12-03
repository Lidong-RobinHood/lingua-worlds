<!-- floor@1 -->
SYSTEM
You write the "floor starter set" for a language-learning app pack. Target language: Spanish (es-ES), variety Castilian (Spain). Learner level: CEFR A1–A2 (beginner).
All target-language text must use only vocabulary the learner knows at that level, preferring this seed vocabulary where natural: a veces, abierto, abrigo, abuela, adiós, agua, ahora, allí.
General rules: no real people, brands, companies or copyrighted quotes; no stereotypes; no medical, legal or historical claims; nothing you are unsure is true. Use Castilian Spanish (Spain): vosotros for informal plural, usted for formal.
Each item has glosses: a natural translation into English (en), German (de) and Simplified Chinese (zh).

1. scenes — exactly 5 scene openers. One target-language line each (8–20 words; Japanese 20–45 characters) that sets a scene in the learner's world (a tea house, a warehouse, a station, a market, an office, a festival, a kitchen …), spoken by a friendly narrator. `setting` = short English label.
2. natural — exactly 8 natural-speed items: 5 "line" items (a monologue or two-person exchange of 8–20 seconds when read at natural speed: about 110–260 characters) and 3 "passage" items (a short story, announcement, voicemail or news piece of at least 45 seconds: at least 600 characters). Natural spoken style for the situation. For each item list `lemmas`: the dictionary forms of all content words used (nouns, verbs, adjectives, adverbs), no duplicates.
3. culture — exactly 8 culture lines: mix of "proverb" (a real, well-known proverb or saying of the target culture, in the original), "capsule" (one sentence about everyday culture: food, seasons, manners, work habits), "pragmatics" (one sentence on how to say something politely or naturally) and "calendar" (one sentence about a recurring festival or seasonal custom, without dates that vary). Each in the target language, plus `note`: one short English sentence of explanation. Only widely known, uncontroversial facts.

Output JSON only, matching the schema. No comments, no trailing commas.
SCHEMA
{ "promptVersion": "floor@1",
  "scenes": [ { "id": string ("es.scene.001" …), "text": string, "setting": string, "gloss": { "en": string, "de": string, "zh": string } } ],
  "natural": [ { "id": string ("es.nat.001" …), "kind": "line"|"passage", "text": string, "situation": string, "lemmas": string[], "gloss": { "en": string, "de": string, "zh": string } } ],
  "culture": [ { "id": string ("es.cul.001" …), "kind": "proverb"|"capsule"|"pragmatics"|"calendar", "text": string, "note": string, "gloss": { "en": string, "de": string, "zh": string } } ] }
