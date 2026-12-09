<!-- contexts@1 -->
SYSTEM
You write example sentences for a language-learning app. Target language: Spanish (es-ES), variety Castilian (Spain).
Rules:
- For EACH unit below write exactly 6 different sentences that use the target unit naturally. Never explain the grammar inside the sentence.
- Vary situation, speaker, medium and register as listed for the unit. Register ranks: formal, neutral, casual. No slang, never vulgar.
- Use only vocabulary at or below the learner's level except the target. Allowed vocabulary sample (provisional, before frequency ranks exist): a veces, abierto, abrigo, abuela, adiós, agua, ahora, allí, amarillo, abuelo, buenas noches, arroz, antes, alto, azul, amiga, buenas tardes, autobús, ayer, aquí, blanco, amigo, buenos días, avión, año, bajo, camiseta, chica, de nada, azúcar, cien, barato, chaqueta, chico, encantado, baño, cinco, bien, color, compañero, gracias, billete, cuatro, bonito, falda, esposa, hasta luego, café, después, bueno, gris, familia, hola, calle, diez, cansado, jersey, gente, lo siento, cama, domingo, caro, marrón, hermana, no, carne, dos, cerrado, negro, hermano, perdón, casa, día, contento, rojo, hija, por favor, cena, fin de semana, corto, rosa, hijo, sí, cerveza, hora, difícil, sombrero, hombre, vale, ciudad, hoy, enfermo, verde, madre, clase, jueves, feo, vestido, marido, coche, lunes, fácil, zapatillas, mujer, cocina, martes, grande, niña, comida, mañana, joven, niño, desayuno, mes, largo, novia, dinero, mil, libre, novio, escuela, minuto, mal, padre, fruta, miércoles, malo, padres, habitación, momento, menos, persona, huevo, noche, mismo, primo, leche, nunca, mucho, señor, libro, primero, muy, señora, mercado, pronto, más, tía, mesa, semana, nuevo, tío, móvil, siempre, ocupado, vecino, oficina, sábado, otro, ordenador, tarde, pequeño, pan, temprano, poco, país, tres, también, pescado, uno, tampoco, piso, veinte, todavía, precio, viernes, todo, pueblo, último, viejo, puerta, ya, queso, sal, silla, teléfono, tienda, trabajo, tren, té, ventana, verdura, vino, ser, estar, haber, tener, ir, hacer, poder, querer, decir, saber, conocer, ver, dar, venir, llegar, salir, volver, pasar, llevar, traer, poner, dejar, encontrar, buscar, pensar, creer, hablar, llamar, preguntar, pedir, contestar, escuchar, mirar, leer, escribir, comer, beber, vivir, trabajar, estudiar, aprender, entender, comprar, pagar, abrir, cerrar, empezar, terminar, esperar, necesitar, gustar, ayudar, usar, tomar, coger, jugar, dormir, despertarse, levantarse, ducharse, lavar, cocinar, viajar, conducir, caminar, correr, nadar, bailar, cantar, acabar, aceptar, acompañar, acordarse, acostarse, alquilar, andar, apagar, aparcar, bajar, cambiar, cenar, cobrar, compartir, conseguir, contar, costar, crecer, cruzar, cuidar, cumplir, deber, decidir, desayunar, descansar, devolver, dibujar, divertirse, doler, elegir, enseñar, enviar, explicar, faltar, ganar, gastar, invitar, limpiar.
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
  "unitId": "es.gram.ESP04",
  "kind": "grammar",
  "form": "Modal/approximative periphrases (venir a + inf, dar por + participio, tener/llevar + participio)",
  "meaning": "modal and approximative periphrases",
  "examplePattern": "Viene a costar unos mil euros; doy por terminado el asunto.",
  "commonError": "[all] reads venir a as movement",
  "contrastNote": "vs ES052: aspectual periphrases",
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
  "unitId": "es.gram.ESP06",
  "kind": "grammar",
  "form": "Punctuation and typography of formal texts (commas in incisos, raya, comillas « », abbreviations, capitals) per RAE",
  "meaning": "formal punctuation and typography",
  "examplePattern": "El director —según dijo— firmará el «acuerdo» hoy.",
  "commonError": "[EN/DE] uses English quotes and hyphens for incisos",
  "contrastNote": "vs ES130: basic punctuation",
  "unitRegister": "formal",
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
  "unitId": "es.gram.ESP08",
  "kind": "grammar",
  "form": "Prepositional regime of formal verbs and (de)queísmo (incidir en, abogar por, constar de; *pienso de que)",
  "meaning": "prepositional regime and (de)queísmo",
  "examplePattern": "Pienso que tienes razón y me alegro de que vengas.",
  "commonError": "[all] *pienso de que (dequeísmo), *me alegro que in formal writing",
  "contrastNote": "vs ES106: verb + preposition",
  "unitRegister": "neutral",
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
  "unitId": "es.gram.ESP02",
  "kind": "grammar",
  "form": "Conditional of reported information in media (según fuentes, el ministro habría dimitido) vs conjecture",
  "meaning": "reporting conditional in the media",
  "examplePattern": "Según fuentes oficiales, el ministro habría dimitido.",
  "commonError": "[EN/DE] reads habría dimitido as hypothetical",
  "contrastNote": "vs ES069: conjecture vs reported fact",
  "unitRegister": "formal",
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
  "unitId": "es.gram.ESP05",
  "kind": "grammar",
  "form": "Nominal style: el hecho de que + subj/ind, nominal chains in formal register",
  "meaning": "nominal style with el hecho de que",
  "examplePattern": "El hecho de que llegue tarde no es excusa.",
  "commonError": "[all] always uses indicative after el hecho de que",
  "contrastNote": "vs que-clause: nominalised subject",
  "unitRegister": "formal",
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
  "unitId": "es.gram.ESP09",
  "kind": "grammar",
  "form": "Non-finite clauses in formal style: gerundio de posterioridad (normative), infinitivo compuesto, al + inf compuesto",
  "meaning": "non-finite clauses in formal style",
  "examplePattern": "Tras haber revisado el contrato, lo firmó.",
  "commonError": "[all] uses the gerundio de posterioridad (*cayó, rompiéndose la pierna) which the norm rejects",
  "contrastNote": "vs ES098: gerund basics",
  "unitRegister": "formal",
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
  "unitId": "es.gram.ESP01",
  "kind": "grammar",
  "form": "Textual cohesion for synthesis: anaphoric chains (este último, dicho, el citado), nominal reference",
  "meaning": "cohesion through anaphoric chains",
  "examplePattern": "El ministro y el director se reunieron; este último dimitió.",
  "commonError": "[all] repeats nouns or uses él ambiguously",
  "contrastNote": "vs ES119: pronoun vs nominal reference",
  "unitRegister": "formal",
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
  "unitId": "es.gram.ESP10",
  "kind": "grammar",
  "form": "Mood in argumentation: el que + subj (que lo diga no significa…), de ahí que + subj, no porque + subj",
  "meaning": "mood in argumentation",
  "examplePattern": "Que lo diga no significa que sea verdad.",
  "commonError": "[all] uses indicative after el que / de ahí que",
  "contrastNote": "vs ES083: concessive mood",
  "unitRegister": "formal",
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
  "unitId": "es.gram.ESP03",
  "kind": "grammar",
  "form": "se and clitic nuance: aspectual se (se lo leyó entero), ethical dative (no me le grites), clitic resumption",
  "meaning": "aspectual and ethical se",
  "examplePattern": "Se leyó el libro entero en una noche.",
  "commonError": "[all] drops se, losing the completion nuance",
  "contrastNote": "vs ES029: other se uses",
  "unitRegister": "neutral",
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
  "unitId": "es.gram.ESP07",
  "kind": "grammar",
  "form": "Register shifting across settings and varieties (formal / coloquial / pan-Hispanic neutral) in mediation",
  "meaning": "shift register across settings and varieties",
  "examplePattern": "Formal: «Le ruego que espere». Coloquial: «Espera un momento, porfa».",
  "commonError": "[all] keeps one register throughout a mediation task",
  "contrastNote": "vs ES133–ES136: single-register items",
  "unitRegister": "neutral",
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
 },
 {
  "unitId": "es.gram.ES090",
  "kind": "grammar",
  "form": "C1 nuance: mood changing meaning (dice que viene/dice que vengas), no es que + subj, lo cual, presupposition",
  "meaning": "mood that changes meaning",
  "examplePattern": "Dice que viene / dice que vengas.",
  "commonError": "[all] misses the report vs command contrast",
  "contrastNote": "vs ES078: same verb, two meanings — FR<->ES (optional module, default off): FR no equivalent",
  "unitRegister": "neutral",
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
 }
]
SCHEMA
{ "promptVersion": "contexts@1", "units": [ { "unitId": string, "contexts": [ { "text": string, "register": "formal"|"neutral"|"casual", "situation": string (short English label), "medium": "speech"|"chat"|"email"|"story"|"news", "heldOut": boolean, "targetSpan": [number, number], "gloss": { "en": string, "de": string, "zh": string } } ] } ] }
