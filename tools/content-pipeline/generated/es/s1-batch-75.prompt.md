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
  "unitId": "es.lexeme.categoría",
  "kind": "lexeme",
  "lemma": "categoría",
  "reading": null,
  "pos": "nf",
  "meaning": "category",
  "unitRegister": "neutral",
  "domain": "abstract nouns",
  "requiredSituations": [
   "supplier email",
   "quality meeting",
   "office small talk",
   "restaurant",
   "shopping",
   "weather and seasons"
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
  "unitId": "es.lexeme.clave",
  "kind": "lexeme",
  "lemma": "clave",
  "reading": null,
  "pos": "nf",
  "meaning": "key; password",
  "unitRegister": "neutral",
  "domain": "science and technology",
  "requiredSituations": [
   "news about the economy",
   "family weekend",
   "friend chat",
   "doctor appointment booking",
   "online review of a product",
   "logistics update"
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
  "unitId": "es.lexeme.colectivo",
  "kind": "lexeme",
  "lemma": "colectivo",
  "reading": null,
  "pos": "adj",
  "meaning": "collective",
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
  "unitId": "es.lexeme.comentar",
  "kind": "lexeme",
  "lemma": "comentar",
  "reading": null,
  "pos": "v",
  "meaning": "to comment; to mention",
  "unitRegister": "neutral",
  "domain": "communication and media",
  "requiredSituations": [
   "purchase order call",
   "production planning",
   "news about the economy",
   "family weekend",
   "friend chat",
   "doctor appointment booking"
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
  "unitId": "es.lexeme.competencia",
  "kind": "lexeme",
  "lemma": "competencia",
  "reading": null,
  "pos": "nf",
  "meaning": "competition; competence",
  "unitRegister": "neutral",
  "domain": "economy and business",
  "requiredSituations": [
   "business trip",
   "train announcement",
   "customer complaint",
   "hobby club",
   "supplier email",
   "quality meeting"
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
  "unitId": "es.lexeme.corrupción",
  "kind": "lexeme",
  "lemma": "corrupción",
  "reading": null,
  "pos": "nf",
  "meaning": "corruption",
  "unitRegister": "neutral",
  "domain": "law and crime",
  "requiredSituations": [
   "weather and seasons",
   "neighbourhood",
   "purchase order call",
   "production planning",
   "news about the economy",
   "family weekend"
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
  "unitId": "es.lexeme.costo",
  "kind": "lexeme",
  "lemma": "costo",
  "reading": null,
  "pos": "nm",
  "meaning": "cost",
  "unitRegister": "neutral",
  "domain": "money and shopping",
  "requiredSituations": [
   "logistics update",
   "tea tasting",
   "business trip",
   "train announcement",
   "customer complaint",
   "hobby club"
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
  "unitId": "es.lexeme.crecimiento",
  "kind": "lexeme",
  "lemma": "crecimiento",
  "reading": null,
  "pos": "nm",
  "meaning": "growth",
  "unitRegister": "neutral",
  "domain": "economy and business",
  "requiredSituations": [
   "restaurant",
   "shopping",
   "weather and seasons",
   "neighbourhood",
   "purchase order call",
   "production planning"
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
  "unitId": "es.lexeme.cristiano",
  "kind": "lexeme",
  "lemma": "cristiano",
  "reading": null,
  "pos": "adj",
  "meaning": "Christian",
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
  "unitId": "es.lexeme.definir",
  "kind": "lexeme",
  "lemma": "definir",
  "reading": null,
  "pos": "v",
  "meaning": "to define",
  "unitRegister": "neutral",
  "domain": "thinking and opinions",
  "requiredSituations": [
   "quality meeting",
   "office small talk",
   "restaurant",
   "shopping",
   "weather and seasons",
   "neighbourhood"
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
  "unitId": "es.lexeme.destruir",
  "kind": "lexeme",
  "lemma": "destruir",
  "reading": null,
  "pos": "v",
  "meaning": "to destroy",
  "unitRegister": "neutral",
  "domain": "actions and processes",
  "requiredSituations": [
   "family weekend",
   "friend chat",
   "doctor appointment booking",
   "online review of a product",
   "logistics update",
   "tea tasting"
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
  "unitId": "es.lexeme.digital",
  "kind": "lexeme",
  "lemma": "digital",
  "reading": null,
  "pos": "adj",
  "meaning": "digital",
  "unitRegister": "neutral",
  "domain": "science and technology",
  "requiredSituations": [
   "hobby club",
   "supplier email",
   "quality meeting",
   "office small talk",
   "restaurant",
   "shopping"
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
  "unitId": "es.lexeme.droga",
  "kind": "lexeme",
  "lemma": "droga",
  "reading": null,
  "pos": "nf",
  "meaning": "drug",
  "unitRegister": "neutral",
  "domain": "law and crime",
  "requiredSituations": [
   "production planning",
   "news about the economy",
   "family weekend",
   "friend chat",
   "doctor appointment booking",
   "online review of a product"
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
  "unitId": "es.lexeme.estatal",
  "kind": "lexeme",
  "lemma": "estatal",
  "reading": null,
  "pos": "adj",
  "meaning": "state; public",
  "unitRegister": "neutral",
  "domain": "society and politics",
  "requiredSituations": [
   "train announcement",
   "customer complaint",
   "hobby club",
   "supplier email",
   "quality meeting",
   "office small talk"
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
  "unitId": "es.lexeme.facultad",
  "kind": "lexeme",
  "lemma": "facultad",
  "reading": null,
  "pos": "nf",
  "meaning": "faculty; ability",
  "unitRegister": "neutral",
  "domain": "work and study",
  "requiredSituations": [
   "neighbourhood",
   "purchase order call",
   "production planning",
   "news about the economy",
   "family weekend",
   "friend chat"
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
  "unitId": "es.lexeme.firmar",
  "kind": "lexeme",
  "lemma": "firmar",
  "reading": null,
  "pos": "v",
  "meaning": "to sign",
  "unitRegister": "neutral",
  "domain": "work and study",
  "requiredSituations": [
   "tea tasting",
   "business trip",
   "train announcement",
   "customer complaint",
   "hobby club",
   "supplier email"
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
  "unitId": "es.lexeme.frío~adj",
  "kind": "lexeme",
  "lemma": "frío",
  "reading": null,
  "pos": "adj",
  "meaning": "cold",
  "unitRegister": "neutral",
  "domain": "weather, nature and home",
  "requiredSituations": [
   "shopping",
   "weather and seasons",
   "neighbourhood",
   "purchase order call",
   "production planning",
   "news about the economy"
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
  "unitId": "es.lexeme.funcionario",
  "kind": "lexeme",
  "lemma": "funcionario",
  "reading": null,
  "pos": "nm",
  "meaning": "civil servant; official",
  "unitRegister": "neutral",
  "domain": "jobs and places of work",
  "requiredSituations": [
   "online review of a product",
   "logistics update",
   "tea tasting",
   "business trip",
   "train announcement",
   "customer complaint"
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
  "unitId": "es.lexeme.gratis",
  "kind": "lexeme",
  "lemma": "gratis",
  "reading": null,
  "pos": "adv",
  "meaning": "free (of charge)",
  "unitRegister": "neutral",
  "domain": "money and shopping",
  "requiredSituations": [
   "office small talk",
   "restaurant",
   "shopping",
   "weather and seasons",
   "neighbourhood",
   "purchase order call"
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
  "unitId": "es.lexeme.habitante",
  "kind": "lexeme",
  "lemma": "habitante",
  "reading": null,
  "pos": "nm",
  "meaning": "inhabitant",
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
 }
]
SCHEMA
{ "promptVersion": "contexts@1", "units": [ { "unitId": string, "contexts": [ { "text": string, "register": "formal"|"neutral"|"casual", "situation": string (short English label), "medium": "speech"|"chat"|"email"|"story"|"news", "heldOut": boolean, "targetSpan": [number, number], "gloss": { "en": string, "de": string, "zh": string } } ] } ] }
