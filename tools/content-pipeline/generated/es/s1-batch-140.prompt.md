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
  "unitId": "es.lexeme.ideología",
  "kind": "lexeme",
  "lemma": "ideología",
  "reading": null,
  "pos": "nf",
  "meaning": "ideology",
  "unitRegister": "neutral",
  "domain": "society and politics",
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
  "unitId": "es.lexeme.institucional",
  "kind": "lexeme",
  "lemma": "institucional",
  "reading": null,
  "pos": "adj",
  "meaning": "institutional",
  "unitRegister": "formal",
  "domain": "society and politics",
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
   "formal",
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
  "unitId": "es.lexeme.integración",
  "kind": "lexeme",
  "lemma": "integración",
  "reading": null,
  "pos": "nf",
  "meaning": "integration",
  "unitRegister": "neutral",
  "domain": "society and politics",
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
  "unitId": "es.lexeme.jurado",
  "kind": "lexeme",
  "lemma": "jurado",
  "reading": null,
  "pos": "nm",
  "meaning": "jury",
  "unitRegister": "neutral",
  "domain": "law and crime",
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
  "unitId": "es.lexeme.lobo",
  "kind": "lexeme",
  "lemma": "lobo",
  "reading": null,
  "pos": "nm",
  "meaning": "wolf",
  "unitRegister": "neutral",
  "domain": "weather, nature and home",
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
  "unitId": "es.lexeme.lógico",
  "kind": "lexeme",
  "lemma": "lógico",
  "reading": null,
  "pos": "adj",
  "meaning": "logical; natural",
  "unitRegister": "neutral",
  "domain": "thinking and opinions",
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
  "unitId": "es.lexeme.masculino",
  "kind": "lexeme",
  "lemma": "masculino",
  "reading": null,
  "pos": "adj",
  "meaning": "male; masculine",
  "unitRegister": "neutral",
  "domain": "people and family",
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
  "unitId": "es.lexeme.misterio",
  "kind": "lexeme",
  "lemma": "misterio",
  "reading": null,
  "pos": "nm",
  "meaning": "mystery",
  "unitRegister": "neutral",
  "domain": "culture, art and leisure",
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
  "unitId": "es.lexeme.mágico",
  "kind": "lexeme",
  "lemma": "mágico",
  "reading": null,
  "pos": "adj",
  "meaning": "magic; magical",
  "unitRegister": "neutral",
  "domain": "culture, art and leisure",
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
  "unitId": "es.lexeme.oficialmente",
  "kind": "lexeme",
  "lemma": "oficialmente",
  "reading": null,
  "pos": "adv",
  "meaning": "officially",
  "unitRegister": "neutral",
  "domain": "society and politics",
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
  "unitId": "es.lexeme.ola",
  "kind": "lexeme",
  "lemma": "ola",
  "reading": null,
  "pos": "nf",
  "meaning": "wave",
  "unitRegister": "neutral",
  "domain": "weather, nature and home",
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
  "unitId": "es.lexeme.paciencia",
  "kind": "lexeme",
  "lemma": "paciencia",
  "reading": null,
  "pos": "nf",
  "meaning": "patience",
  "unitRegister": "neutral",
  "domain": "feelings and descriptions",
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
   "neutral",
   "casual"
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
  "unitId": "es.lexeme.pantalón",
  "kind": "lexeme",
  "lemma": "pantalón",
  "reading": null,
  "pos": "nm",
  "meaning": "trousers; pants",
  "unitRegister": "neutral",
  "domain": "colours and clothes",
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
   "casual",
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
  "unitId": "es.lexeme.patio",
  "kind": "lexeme",
  "lemma": "patio",
  "reading": null,
  "pos": "nm",
  "meaning": "courtyard; playground",
  "unitRegister": "neutral",
  "domain": "house and everyday objects",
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
  "unitId": "es.lexeme.periodismo",
  "kind": "lexeme",
  "lemma": "periodismo",
  "reading": null,
  "pos": "nm",
  "meaning": "journalism",
  "unitRegister": "neutral",
  "domain": "communication and media",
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
  "unitId": "es.lexeme.plano~adj",
  "kind": "lexeme",
  "lemma": "plano",
  "reading": null,
  "pos": "adj",
  "meaning": "flat; level",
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
  "unitId": "es.lexeme.posesión",
  "kind": "lexeme",
  "lemma": "posesión",
  "reading": null,
  "pos": "nf",
  "meaning": "possession",
  "unitRegister": "formal",
  "domain": "abstract nouns",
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
   "formal",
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
  "unitId": "es.lexeme.preparación",
  "kind": "lexeme",
  "lemma": "preparación",
  "reading": null,
  "pos": "nf",
  "meaning": "preparation; training",
  "unitRegister": "neutral",
  "domain": "work and study",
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
  "unitId": "es.lexeme.privilegio",
  "kind": "lexeme",
  "lemma": "privilegio",
  "reading": null,
  "pos": "nm",
  "meaning": "privilege",
  "unitRegister": "neutral",
  "domain": "society and politics",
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
  "unitId": "es.lexeme.propaganda",
  "kind": "lexeme",
  "lemma": "propaganda",
  "reading": null,
  "pos": "nf",
  "meaning": "propaganda; advertising",
  "unitRegister": "neutral",
  "domain": "society and politics",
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
