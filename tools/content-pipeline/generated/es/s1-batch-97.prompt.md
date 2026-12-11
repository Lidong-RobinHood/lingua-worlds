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
  "unitId": "es.lexeme.agradecer",
  "kind": "lexeme",
  "lemma": "agradecer",
  "reading": null,
  "pos": "v",
  "meaning": "to thank; to be grateful for",
  "unitRegister": "neutral",
  "domain": "greetings and courtesy",
  "requiredSituations": [
   "supplier email",
   "quality meeting",
   "office small talk",
   "restaurant",
   "shopping",
   "weather and seasons"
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
  "unitId": "es.lexeme.alianza",
  "kind": "lexeme",
  "lemma": "alianza",
  "reading": null,
  "pos": "nf",
  "meaning": "alliance; wedding ring",
  "unitRegister": "neutral",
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
  "unitId": "es.lexeme.amenaza",
  "kind": "lexeme",
  "lemma": "amenaza",
  "reading": null,
  "pos": "nf",
  "meaning": "threat",
  "unitRegister": "neutral",
  "domain": "law and crime",
  "requiredSituations": [
   "customer complaint",
   "hobby club",
   "supplier email",
   "quality meeting",
   "office small talk",
   "restaurant"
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
  "unitId": "es.lexeme.analizar",
  "kind": "lexeme",
  "lemma": "analizar",
  "reading": null,
  "pos": "v",
  "meaning": "to analyse",
  "unitRegister": "neutral",
  "domain": "thinking and opinions",
  "requiredSituations": [
   "purchase order call",
   "production planning",
   "news about the economy",
   "family weekend",
   "friend chat",
   "doctor appointment booking"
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
  "unitId": "es.lexeme.apuntar",
  "kind": "lexeme",
  "lemma": "apuntar",
  "reading": null,
  "pos": "v",
  "meaning": "to note down; to aim; to sign up",
  "unitRegister": "neutral",
  "domain": "actions and processes",
  "requiredSituations": [
   "business trip",
   "train announcement",
   "customer complaint",
   "hobby club",
   "supplier email",
   "quality meeting"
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
  "unitId": "es.lexeme.as",
  "kind": "lexeme",
  "lemma": "as",
  "reading": null,
  "pos": "nm",
  "meaning": "ace",
  "unitRegister": "neutral",
  "domain": "sport and games",
  "requiredSituations": [
   "weather and seasons",
   "neighbourhood",
   "purchase order call",
   "production planning",
   "news about the economy",
   "family weekend"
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
  "unitId": "es.lexeme.asesino",
  "kind": "lexeme",
  "lemma": "asesino",
  "reading": null,
  "pos": "nm",
  "meaning": "murderer; killer",
  "unitRegister": "neutral",
  "domain": "law and crime",
  "requiredSituations": [
   "logistics update",
   "tea tasting",
   "business trip",
   "train announcement",
   "customer complaint",
   "hobby club"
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
  "unitId": "es.lexeme.asimismo",
  "kind": "lexeme",
  "lemma": "asimismo",
  "reading": null,
  "pos": "adv",
  "meaning": "likewise; also",
  "unitRegister": "formal",
  "domain": "connectors and question words",
  "requiredSituations": [
   "restaurant",
   "shopping",
   "weather and seasons",
   "neighbourhood",
   "purchase order call",
   "production planning"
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
  "unitId": "es.lexeme.atender",
  "kind": "lexeme",
  "lemma": "atender",
  "reading": null,
  "pos": "v",
  "meaning": "to serve; to attend to; to answer",
  "unitRegister": "neutral",
  "domain": "work and study",
  "requiredSituations": [
   "doctor appointment booking",
   "online review of a product",
   "logistics update",
   "tea tasting",
   "business trip",
   "train announcement"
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
  "unitId": "es.lexeme.bar",
  "kind": "lexeme",
  "lemma": "bar",
  "reading": null,
  "pos": "nm",
  "meaning": "bar; café",
  "unitRegister": "neutral",
  "domain": "food, shopping and restaurants",
  "requiredSituations": [
   "quality meeting",
   "office small talk",
   "restaurant",
   "shopping",
   "weather and seasons",
   "neighbourhood"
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
  "unitId": "es.lexeme.británico",
  "kind": "lexeme",
  "lemma": "británico",
  "reading": null,
  "pos": "adj",
  "meaning": "British",
  "unitRegister": "neutral",
  "domain": "society and politics",
  "requiredSituations": [
   "family weekend",
   "friend chat",
   "doctor appointment booking",
   "online review of a product",
   "logistics update",
   "tea tasting"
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
  "unitId": "es.lexeme.caber",
  "kind": "lexeme",
  "lemma": "caber",
  "reading": null,
  "pos": "v",
  "meaning": "to fit; to be possible",
  "unitRegister": "neutral",
  "domain": "actions and processes",
  "requiredSituations": [
   "hobby club",
   "supplier email",
   "quality meeting",
   "office small talk",
   "restaurant",
   "shopping"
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
  "unitId": "es.lexeme.caída",
  "kind": "lexeme",
  "lemma": "caída",
  "reading": null,
  "pos": "nf",
  "meaning": "fall; drop",
  "unitRegister": "neutral",
  "domain": "actions and processes",
  "requiredSituations": [
   "production planning",
   "news about the economy",
   "family weekend",
   "friend chat",
   "doctor appointment booking",
   "online review of a product"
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
  "unitId": "es.lexeme.circunstancia",
  "kind": "lexeme",
  "lemma": "circunstancia",
  "reading": null,
  "pos": "nf",
  "meaning": "circumstance",
  "unitRegister": "formal",
  "domain": "abstract nouns",
  "requiredSituations": [
   "train announcement",
   "customer complaint",
   "hobby club",
   "supplier email",
   "quality meeting",
   "office small talk"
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
  "unitId": "es.lexeme.clima",
  "kind": "lexeme",
  "lemma": "clima",
  "reading": null,
  "pos": "nm",
  "meaning": "climate; weather",
  "unitRegister": "neutral",
  "domain": "weather, nature and home",
  "requiredSituations": [
   "neighbourhood",
   "purchase order call",
   "production planning",
   "news about the economy",
   "family weekend",
   "friend chat"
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
  "unitId": "es.lexeme.colonia",
  "kind": "lexeme",
  "lemma": "colonia",
  "reading": null,
  "pos": "nf",
  "meaning": "colony; cologne; neighbourhood",
  "unitRegister": "neutral",
  "domain": "society and politics",
  "requiredSituations": [
   "tea tasting",
   "business trip",
   "train announcement",
   "customer complaint",
   "hobby club",
   "supplier email"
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
  "unitId": "es.lexeme.comandante",
  "kind": "lexeme",
  "lemma": "comandante",
  "reading": null,
  "pos": "nm",
  "meaning": "commander; major",
  "unitRegister": "neutral",
  "domain": "society and politics",
  "requiredSituations": [
   "shopping",
   "weather and seasons",
   "neighbourhood",
   "purchase order call",
   "production planning",
   "news about the economy"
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
  "unitId": "es.lexeme.comparar",
  "kind": "lexeme",
  "lemma": "comparar",
  "reading": null,
  "pos": "v",
  "meaning": "to compare",
  "unitRegister": "neutral",
  "domain": "actions and processes",
  "requiredSituations": [
   "online review of a product",
   "logistics update",
   "tea tasting",
   "business trip",
   "train announcement",
   "customer complaint"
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
  "unitId": "es.lexeme.complicado",
  "kind": "lexeme",
  "lemma": "complicado",
  "reading": null,
  "pos": "adj",
  "meaning": "complicated; difficult",
  "unitRegister": "neutral",
  "domain": "feelings and descriptions",
  "requiredSituations": [
   "office small talk",
   "restaurant",
   "shopping",
   "weather and seasons",
   "neighbourhood",
   "purchase order call"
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
  "unitId": "es.lexeme.conclusión",
  "kind": "lexeme",
  "lemma": "conclusión",
  "reading": null,
  "pos": "nf",
  "meaning": "conclusion",
  "unitRegister": "neutral",
  "domain": "thinking and opinions",
  "requiredSituations": [
   "friend chat",
   "doctor appointment booking",
   "online review of a product",
   "logistics update",
   "tea tasting",
   "business trip"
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
 }
]
SCHEMA
{ "promptVersion": "contexts@1", "units": [ { "unitId": string, "contexts": [ { "text": string, "register": "formal"|"neutral"|"casual", "situation": string (short English label), "medium": "speech"|"chat"|"email"|"story"|"news", "heldOut": boolean, "targetSpan": [number, number], "gloss": { "en": string, "de": string, "zh": string } } ] } ] }
