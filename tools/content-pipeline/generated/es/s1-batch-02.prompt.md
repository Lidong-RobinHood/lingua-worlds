<!-- contexts@1 -->
SYSTEM
You write example sentences for a language-learning app. Target language: Spanish (es-ES), variety Castilian (Spain).
Rules:
- For EACH unit below write exactly 6 different sentences that use the target unit naturally. Never explain the grammar inside the sentence.
- Vary situation, speaker, medium and register as listed for the unit. Register ranks: formal, neutral, casual. No slang, never vulgar.
- Use only vocabulary at or below the learner's level except the target. Allowed vocabulary sample (provisional, before frequency ranks exist): a veces, abierto, abrigo, abuela, adiós, agua, ahora, allí, ser, estar, haber, tener, ir, hacer, poder, querer, decir, saber, conocer, ver, dar, venir, llegar, salir, volver, pasar, llevar, traer, poner, dejar, encontrar, buscar, pensar, creer, hablar, llamar, preguntar, pedir, contestar, escuchar, mirar, leer, escribir, comer, beber, vivir, trabajar, estudiar, aprender, entender, comprar, pagar, abrir, cerrar, empezar, terminar, esperar, necesitar, gustar, ayudar, usar, tomar, coger, jugar, dormir, despertarse, levantarse, ducharse, lavar, cocinar, viajar, conducir, caminar, correr, nadar, bailar, cantar, persona, hombre, mujer, niño, niña, chico, chica, familia, padre, madre, padres, hijo, hija, hermano, hermana, abuelo, tío, tía, primo, marido, esposa, novio, novia, amigo, amiga, compañero, vecino, gente, señor, señora, día, semana, mes, año, hora, minuto, momento, mañana, tarde, noche, hoy, ayer, siempre, nunca, pronto, temprano, después, antes, lunes, martes, miércoles, jueves, viernes, sábado, domingo, fin de semana, uno, dos, tres, cuatro, cinco, diez, veinte, cien, mil, primero, último, casa, piso, habitación, cocina, baño, puerta, ventana, mesa, silla, cama, pan, leche, café, té, comida, desayuno, cena, fruta, verdura, carne, pescado, huevo, arroz, queso, azúcar, sal, cerveza, vino, dinero, precio, tienda, mercado, calle, ciudad, pueblo, país, trabajo, oficina, escuela, clase, coche, tren, autobús, avión, billete, teléfono, móvil, ordenador, libro, bueno, malo, grande, pequeño, nuevo, viejo, joven, bonito, feo, alto, bajo, largo, corto, caro, barato, fácil, difícil, contento, cansado, enfermo, ocupado, libre, cerrado, mucho, poco, todo, otro, mismo, muy, bien, mal, aquí, también, tampoco, ya, todavía, más, menos, hola, buenos días, buenas tardes, buenas noches, por favor, gracias, de nada, perdón, lo siento, encantado, hasta luego, vale, sí, no, acabar, aceptar, acompañar, acordarse, acostarse, alquilar, andar, apagar, aparcar, bajar, cambiar, cenar, cobrar, compartir, conseguir, contar, costar, crecer, cruzar, cuidar, cumplir, deber, decidir, desayunar, descansar, devolver, dibujar, divertirse, doler, elegir, enseñar, enviar, explicar, faltar, ganar, gastar, invitar, limpiar, llenar, llover, mandar, mejorar, mentir, morir, mostrar, mover, nacer, olvidar, parecer, pasear, perder, permitir, preferir, preparar, probar.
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
  "unitId": "es.gram.ES009",
  "kind": "grammar",
  "form": "comparatives and superlatives (más/menos…que, tan…como, el más…de, mejor/peor/mayor/menor)",
  "meaning": "comparatives and superlatives",
  "examplePattern": "Ana es más alta que yo, pero menos que su hermano.",
  "commonError": "[EN] *más bueno → mejor; [all] *más que dos → más de dos (before numbers)",
  "contrastNote": "vs más de: numbers take de — FR<->ES (optional module, default off): plus/moins → más/menos; que vs de (más de dos)",
  "unitRegister": "neutral",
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
   "formal",
   "neutral"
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
  "unitId": "es.gram.ES010",
  "kind": "grammar",
  "form": "irregular gender/number (la mano, el día, el mapa; -z → -ces; stress shift joven/jóvenes, examen/exámenes; lunes)",
  "meaning": "irregular gender and plural",
  "examplePattern": "La mano y el día; un examen, dos exámenes.",
  "commonError": "[all] *el mano, *los examenes (missing accent)",
  "contrastNote": "vs regular -o/-a pattern — FR<->ES (optional module, default off): different from FR plural rules",
  "unitRegister": "neutral",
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
  "unitId": "es.lexeme.a veces",
  "kind": "lexeme",
  "lemma": "a veces",
  "reading": null,
  "pos": "adv",
  "meaning": "sometimes",
  "unitRegister": "neutral",
  "domain": "time and numbers",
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
  "unitId": "es.lexeme.abierto",
  "kind": "lexeme",
  "lemma": "abierto",
  "reading": null,
  "pos": "adj",
  "meaning": "open",
  "unitRegister": "neutral",
  "domain": "basic adjectives and adverbs",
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
   "formal",
   "neutral"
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
  "unitId": "es.lexeme.abrigo",
  "kind": "lexeme",
  "lemma": "abrigo",
  "reading": null,
  "pos": "nm",
  "meaning": "coat",
  "unitRegister": "neutral",
  "domain": "colours and clothes",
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
  "unitId": "es.lexeme.abuela",
  "kind": "lexeme",
  "lemma": "abuela",
  "reading": null,
  "pos": "nf",
  "meaning": "grandmother",
  "unitRegister": "neutral",
  "domain": "people and family",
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
  "unitId": "es.lexeme.adiós",
  "kind": "lexeme",
  "lemma": "adiós",
  "reading": null,
  "pos": "int",
  "meaning": "goodbye",
  "unitRegister": "neutral",
  "domain": "greetings and courtesy",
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
  "unitId": "es.lexeme.agua",
  "kind": "lexeme",
  "lemma": "agua",
  "reading": null,
  "pos": "nf",
  "meaning": "water",
  "unitRegister": "neutral",
  "domain": "home, food and daily life",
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
  "unitId": "es.lexeme.ahora",
  "kind": "lexeme",
  "lemma": "ahora",
  "reading": null,
  "pos": "adv",
  "meaning": "now",
  "unitRegister": "neutral",
  "domain": "time and numbers",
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
  "unitId": "es.lexeme.allí",
  "kind": "lexeme",
  "lemma": "allí",
  "reading": null,
  "pos": "adv",
  "meaning": "there",
  "unitRegister": "neutral",
  "domain": "basic adjectives and adverbs",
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
   "formal",
   "neutral"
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
