<!-- contexts@1 -->
SYSTEM
You write example sentences for a language-learning app. Target language: Spanish (es-ES), variety Castilian (Spain).
Rules:
- For EACH unit below write exactly 6 different sentences that use the target unit naturally. Never explain the grammar inside the sentence.
- Vary situation, speaker, medium and register as listed for the unit. Register ranks: formal, neutral, casual. No slang, never vulgar.
- Use only vocabulary at or below the learner's level except the target. Allowed vocabulary sample (provisional, before frequency ranks exist): a veces, abierto, abrigo, abuela, adiós, agua, ahora, allí, amarillo, abuelo, buenas noches, arroz, antes, alto, azul, amiga, buenas tardes, autobús, ayer, aquí, blanco, amigo, buenos días, avión, año, bajo, camiseta, chica, de nada, azúcar, cien, barato, chaqueta, chico, encantado, baño, cinco, bien, color, compañero, gracias, billete, cuatro, bonito, falda, esposa, hasta luego, café, después, bueno, gris, familia, hola, calle, diez, cansado, jersey, gente, lo siento, cama, domingo, caro, marrón, hermana, no, carne, dos, cerrado, negro, hermano, perdón, casa, día, contento, rojo, hija, por favor, cena, fin de semana, corto, rosa, hijo, sí, cerveza, hora, difícil, sombrero, hombre, vale, ciudad, hoy, enfermo, verde, madre, clase, jueves, feo, vestido, marido, coche, lunes, fácil, zapatillas, mujer, cocina, martes, grande, niña, comida, mañana, joven, niño, desayuno, mes, largo, novia, dinero, mil, libre, novio, escuela, minuto, mal, padre, fruta, miércoles, malo, padres, habitación, momento, menos, persona, huevo, noche, mismo, primo, leche, nunca, mucho, señor, libro, primero, muy, señora, mercado, pronto, más, tía, mesa, semana, nuevo, tío, móvil, siempre, ocupado, vecino, oficina, sábado, otro, ordenador, tarde, pequeño, pan, temprano, poco, país, tres, también, pescado, uno, tampoco, piso, veinte, todavía, precio, viernes, todo, pueblo, último, viejo, puerta, ya, queso, sal, silla, teléfono, tienda, trabajo, tren, té, ventana, verdura, vino, así, solo, donde, estado, mucho, tan, caso, forma, poco, tanto, grupo, nacional, santo, general, mayor, punto, social, solo, tipo, acuerdo, derecho, dios, fin, hecho, manera, servicio, sistema, ahí, casi, español, existir, medio, medio, presidente, tema, artículo, aún, centro, crear, dentro, entrar, guerra, información, junto, millón, obra, político, proyecto, segundo, unido, considerar, diferente, embargo, estudio, favor, fuerza, incluir, internacional, muerte, nivel, programa, real, relación, tierra, amor, claro, comenzar, frente, humano, línea, política, principal, publicar, realidad, resultado, situación, través, utilizar, zona, acción, base, económico, especial, imagen, incluso, oficial, personal, proceso, uso, video, actividad, aparecer, caer, dato, elección, final, fuera, importar, lista, mayoría, paso, principio, seguridad, sentido, aire, camino, cuanto.
- Sentences 1–5 are practice; the last 1 must use a NEW situation not similar to the others (held-out transfer probe).
- Each sentence 6–25 words (Japanese: 15–45 characters). One sentence per context (two short sentences only if a dialogue turn needs it).
- No real people, brands, companies or copyrighted quotes. No stereotypes. No medical, legal or historical claims.
- Glosses: a natural translation of the whole sentence in English (en), German (de) and Simplified Chinese (zh).
- targetSpan: [start, end) character offsets (JavaScript UTF-16 indices) of the part of `text` that realises the target unit (for a split pattern, cover from its first to its last part).
- Output JSON only, matching the schema. No comments, no trailing commas.
Use Castilian Spanish (Spain): vosotros for informal plural, usted for formal.
USER
Units (one object per unit, in this order):
[
 {
  "unitId": "es.lexeme.funcional",
  "kind": "lexeme",
  "lemma": "funcional",
  "reading": null,
  "pos": "adj",
  "meaning": "functional",
  "unitRegister": "neutral",
  "domain": "feelings and descriptions",
  "requiredSituations": [
   "supplier email",
   "quality meeting",
   "office small talk",
   "restaurant",
   "shopping",
   "weather and seasons"
  ],
  "requiredRegisters": [
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal"
  ],
  "requiredMedia": [
   "speech",
   "chat",
   "email",
   "story",
   "news",
   "speech"
  ]
 },
 {
  "unitId": "es.lexeme.gallego",
  "kind": "lexeme",
  "lemma": "gallego",
  "reading": null,
  "pos": "adj",
  "meaning": "Galician",
  "unitRegister": "neutral",
  "domain": "people and family",
  "requiredSituations": [
   "news about the economy",
   "family weekend",
   "friend chat",
   "doctor appointment booking",
   "online review of a product",
   "logistics update"
  ],
  "requiredRegisters": [
   "casual",
   "formal",
   "neutral",
   "casual",
   "neutral",
   "formal"
  ],
  "requiredMedia": [
   "email",
   "story",
   "news",
   "speech",
   "chat",
   "email"
  ]
 },
 {
  "unitId": "es.lexeme.gama",
  "kind": "lexeme",
  "lemma": "gama",
  "reading": null,
  "pos": "nf",
  "meaning": "range (of products)",
  "unitRegister": "neutral",
  "domain": "money and shopping",
  "requiredSituations": [
   "customer complaint",
   "hobby club",
   "supplier email",
   "quality meeting",
   "office small talk",
   "restaurant"
  ],
  "requiredRegisters": [
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual"
  ],
  "requiredMedia": [
   "news",
   "speech",
   "chat",
   "email",
   "story",
   "news"
  ]
 },
 {
  "unitId": "es.lexeme.geografía",
  "kind": "lexeme",
  "lemma": "geografía",
  "reading": null,
  "pos": "nf",
  "meaning": "geography",
  "unitRegister": "neutral",
  "domain": "work and study",
  "requiredSituations": [
   "purchase order call",
   "production planning",
   "news about the economy",
   "family weekend",
   "friend chat",
   "doctor appointment booking"
  ],
  "requiredRegisters": [
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal"
  ],
  "requiredMedia": [
   "chat",
   "email",
   "story",
   "news",
   "speech",
   "chat"
  ]
 },
 {
  "unitId": "es.lexeme.gigante~nm",
  "kind": "lexeme",
  "lemma": "gigante",
  "reading": null,
  "pos": "nm",
  "meaning": "giant",
  "unitRegister": "neutral",
  "domain": "culture, art and leisure",
  "requiredSituations": [
   "business trip",
   "train announcement",
   "customer complaint",
   "hobby club",
   "supplier email",
   "quality meeting"
  ],
  "requiredRegisters": [
   "casual",
   "formal",
   "neutral",
   "casual",
   "neutral",
   "formal"
  ],
  "requiredMedia": [
   "story",
   "news",
   "speech",
   "chat",
   "email",
   "story"
  ]
 },
 {
  "unitId": "es.lexeme.golfo",
  "kind": "lexeme",
  "lemma": "golfo",
  "reading": null,
  "pos": "nm",
  "meaning": "gulf",
  "unitRegister": "neutral",
  "domain": "weather, nature and home",
  "requiredSituations": [
   "weather and seasons",
   "neighbourhood",
   "purchase order call",
   "production planning",
   "news about the economy",
   "family weekend"
  ],
  "requiredRegisters": [
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual"
  ],
  "requiredMedia": [
   "speech",
   "chat",
   "email",
   "story",
   "news",
   "speech"
  ]
 },
 {
  "unitId": "es.lexeme.hectárea",
  "kind": "lexeme",
  "lemma": "hectárea",
  "reading": null,
  "pos": "nf",
  "meaning": "hectare",
  "unitRegister": "neutral",
  "domain": "time and numbers",
  "requiredSituations": [
   "logistics update",
   "tea tasting",
   "business trip",
   "train announcement",
   "customer complaint",
   "hobby club"
  ],
  "requiredRegisters": [
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal"
  ],
  "requiredMedia": [
   "email",
   "story",
   "news",
   "speech",
   "chat",
   "email"
  ]
 },
 {
  "unitId": "es.lexeme.heredero",
  "kind": "lexeme",
  "lemma": "heredero",
  "reading": null,
  "pos": "nm",
  "meaning": "heir",
  "unitRegister": "neutral",
  "domain": "people and family",
  "requiredSituations": [
   "restaurant",
   "shopping",
   "weather and seasons",
   "neighbourhood",
   "purchase order call",
   "production planning"
  ],
  "requiredRegisters": [
   "casual",
   "formal",
   "neutral",
   "casual",
   "neutral",
   "formal"
  ],
  "requiredMedia": [
   "news",
   "speech",
   "chat",
   "email",
   "story",
   "news"
  ]
 },
 {
  "unitId": "es.lexeme.hispano",
  "kind": "lexeme",
  "lemma": "hispano",
  "reading": null,
  "pos": "adj",
  "meaning": "Hispanic; Spanish-speaking",
  "unitRegister": "neutral",
  "domain": "people and family",
  "requiredSituations": [
   "doctor appointment booking",
   "online review of a product",
   "logistics update",
   "tea tasting",
   "business trip",
   "train announcement"
  ],
  "requiredRegisters": [
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual"
  ],
  "requiredMedia": [
   "chat",
   "email",
   "story",
   "news",
   "speech",
   "chat"
  ]
 },
 {
  "unitId": "es.lexeme.historial",
  "kind": "lexeme",
  "lemma": "historial",
  "reading": null,
  "pos": "nm",
  "meaning": "record, history (medical, browsing)",
  "unitRegister": "neutral",
  "domain": "science and technology",
  "requiredSituations": [
   "quality meeting",
   "office small talk",
   "restaurant",
   "shopping",
   "weather and seasons",
   "neighbourhood"
  ],
  "requiredRegisters": [
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal"
  ],
  "requiredMedia": [
   "story",
   "news",
   "speech",
   "chat",
   "email",
   "story"
  ]
 },
 {
  "unitId": "es.lexeme.hueco",
  "kind": "lexeme",
  "lemma": "hueco",
  "reading": null,
  "pos": "nm",
  "meaning": "hole, gap; space",
  "unitRegister": "neutral",
  "domain": "house and everyday objects",
  "requiredSituations": [
   "family weekend",
   "friend chat",
   "doctor appointment booking",
   "online review of a product",
   "logistics update",
   "tea tasting"
  ],
  "requiredRegisters": [
   "casual",
   "formal",
   "neutral",
   "casual",
   "neutral",
   "formal"
  ],
  "requiredMedia": [
   "speech",
   "chat",
   "email",
   "story",
   "news",
   "speech"
  ]
 },
 {
  "unitId": "es.lexeme.imbécil",
  "kind": "lexeme",
  "lemma": "imbécil",
  "reading": null,
  "pos": "adj",
  "meaning": "idiot, imbecile",
  "unitRegister": "casual",
  "domain": "everyday expressions",
  "requiredSituations": [
   "hobby club",
   "supplier email",
   "quality meeting",
   "office small talk",
   "restaurant",
   "shopping"
  ],
  "requiredRegisters": [
   "formal",
   "neutral",
   "casual",
   "formal",
   "casual",
   "neutral"
  ],
  "requiredMedia": [
   "email",
   "story",
   "news",
   "speech",
   "chat",
   "email"
  ]
 },
 {
  "unitId": "es.lexeme.implementar",
  "kind": "lexeme",
  "lemma": "implementar",
  "reading": null,
  "pos": "v",
  "meaning": "to implement",
  "unitRegister": "formal",
  "domain": "economy and business",
  "requiredSituations": [
   "production planning",
   "news about the economy",
   "family weekend",
   "friend chat",
   "doctor appointment booking",
   "online review of a product"
  ],
  "requiredRegisters": [
   "neutral",
   "casual",
   "formal",
   "neutral",
   "formal",
   "casual"
  ],
  "requiredMedia": [
   "news",
   "speech",
   "chat",
   "email",
   "story",
   "news"
  ]
 },
 {
  "unitId": "es.lexeme.inauguración",
  "kind": "lexeme",
  "lemma": "inauguración",
  "reading": null,
  "pos": "nf",
  "meaning": "inauguration; opening",
  "unitRegister": "neutral",
  "domain": "culture, art and leisure",
  "requiredSituations": [
   "train announcement",
   "customer complaint",
   "hobby club",
   "supplier email",
   "quality meeting",
   "office small talk"
  ],
  "requiredRegisters": [
   "casual",
   "formal",
   "neutral",
   "casual",
   "neutral",
   "formal"
  ],
  "requiredMedia": [
   "chat",
   "email",
   "story",
   "news",
   "speech",
   "chat"
  ]
 },
 {
  "unitId": "es.lexeme.inclusión",
  "kind": "lexeme",
  "lemma": "inclusión",
  "reading": null,
  "pos": "nf",
  "meaning": "inclusion",
  "unitRegister": "neutral",
  "domain": "society and politics",
  "requiredSituations": [
   "neighbourhood",
   "purchase order call",
   "production planning",
   "news about the economy",
   "family weekend",
   "friend chat"
  ],
  "requiredRegisters": [
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual"
  ],
  "requiredMedia": [
   "story",
   "news",
   "speech",
   "chat",
   "email",
   "story"
  ]
 },
 {
  "unitId": "es.lexeme.inevitable",
  "kind": "lexeme",
  "lemma": "inevitable",
  "reading": null,
  "pos": "adj",
  "meaning": "inevitable",
  "unitRegister": "neutral",
  "domain": "feelings and descriptions",
  "requiredSituations": [
   "tea tasting",
   "business trip",
   "train announcement",
   "customer complaint",
   "hobby club",
   "supplier email"
  ],
  "requiredRegisters": [
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal"
  ],
  "requiredMedia": [
   "speech",
   "chat",
   "email",
   "story",
   "news",
   "speech"
  ]
 },
 {
  "unitId": "es.lexeme.inseguridad",
  "kind": "lexeme",
  "lemma": "inseguridad",
  "reading": null,
  "pos": "nf",
  "meaning": "insecurity; lack of safety",
  "unitRegister": "neutral",
  "domain": "feelings and descriptions",
  "requiredSituations": [
   "shopping",
   "weather and seasons",
   "neighbourhood",
   "purchase order call",
   "production planning",
   "news about the economy"
  ],
  "requiredRegisters": [
   "casual",
   "formal",
   "neutral",
   "casual",
   "neutral",
   "formal"
  ],
  "requiredMedia": [
   "email",
   "story",
   "news",
   "speech",
   "chat",
   "email"
  ]
 },
 {
  "unitId": "es.lexeme.invisible",
  "kind": "lexeme",
  "lemma": "invisible",
  "reading": null,
  "pos": "adj",
  "meaning": "invisible",
  "unitRegister": "neutral",
  "domain": "feelings and descriptions",
  "requiredSituations": [
   "online review of a product",
   "logistics update",
   "tea tasting",
   "business trip",
   "train announcement",
   "customer complaint"
  ],
  "requiredRegisters": [
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual"
  ],
  "requiredMedia": [
   "news",
   "speech",
   "chat",
   "email",
   "story",
   "news"
  ]
 },
 {
  "unitId": "es.lexeme.justamente",
  "kind": "lexeme",
  "lemma": "justamente",
  "reading": null,
  "pos": "adv",
  "meaning": "precisely, exactly; fairly",
  "unitRegister": "neutral",
  "domain": "connectors and question words",
  "requiredSituations": [
   "office small talk",
   "restaurant",
   "shopping",
   "weather and seasons",
   "neighbourhood",
   "purchase order call"
  ],
  "requiredRegisters": [
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal"
  ],
  "requiredMedia": [
   "chat",
   "email",
   "story",
   "news",
   "speech",
   "chat"
  ]
 },
 {
  "unitId": "es.lexeme.lamentar",
  "kind": "lexeme",
  "lemma": "lamentar",
  "reading": null,
  "pos": "v",
  "meaning": "to regret, be sorry; to mourn",
  "unitRegister": "neutral",
  "domain": "feelings and descriptions",
  "requiredSituations": [
   "friend chat",
   "doctor appointment booking",
   "online review of a product",
   "logistics update",
   "tea tasting",
   "business trip"
  ],
  "requiredRegisters": [
   "casual",
   "formal",
   "neutral",
   "casual",
   "neutral",
   "formal"
  ],
  "requiredMedia": [
   "story",
   "news",
   "speech",
   "chat",
   "email",
   "story"
  ]
 }
]
SCHEMA
{ "promptVersion": "contexts@1", "units": [ { "unitId": string, "contexts": [ { "text": string, "register": "formal"|"neutral"|"casual", "situation": string (short English label), "medium": "speech"|"chat"|"email"|"story"|"news", "heldOut": boolean, "targetSpan": [number, number], "gloss": { "en": string, "de": string, "zh": string } } ] } ] }
