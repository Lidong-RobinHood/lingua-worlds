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
  "unitId": "es.gram.ES107",
  "kind": "grammar",
  "form": "complex prepositions (con respecto a, en cuanto a, a través de, mediante, según)",
  "meaning": "complex prepositions",
  "examplePattern": "Con respecto a tu pregunta, según el informe, todo va bien.",
  "commonError": "[all] *según a, *en cuanto de",
  "contrastNote": "vs sobre: neutral 'about'",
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
  "unitId": "es.gram.ES115",
  "kind": "grammar",
  "form": "reported commands (dijo que viniera/me pidió que), reported with subj",
  "meaning": "reported commands",
  "examplePattern": "Me pidió que viniera.",
  "commonError": "[all] uses an infinitive where que + subjunctive is needed (*le dije venir → le dije que viniera)",
  "contrastNote": "vs ES114: commands use subjunctive",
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
  "unitId": "es.gram.ES120",
  "kind": "grammar",
  "form": "clefts (fue Pedro quien…, lo que me gusta es…, es que)",
  "meaning": "cleft sentences",
  "examplePattern": "Fue Pedro quien lo dijo; lo que me gusta es su humor.",
  "commonError": "[EN] *fue Pedro que lo dijo",
  "contrastNote": "vs neutral order — FR<->ES (optional module, default off): c'est…qui",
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
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral"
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
  "unitId": "es.gram.ES138",
  "kind": "grammar",
  "form": "spoken reductions (pa', to, na, -ao, esque, ¿qué dice?)",
  "meaning": "spoken reductions",
  "examplePattern": "Voy pa' casa, que estoy cansao.",
  "commonError": "[all] writes reduced forms in formal texts",
  "contrastNote": "vs full forms: para, cansado",
  "unitRegister": "casual",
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
  "unitId": "es.gram.ES083",
  "kind": "grammar",
  "form": "concessive: aunque + ind/subj, a pesar de que, por más que, por mucho que",
  "meaning": "concessive clauses",
  "examplePattern": "Aunque llueva, iré.",
  "commonError": "[all] ignores the ind/subj meaning difference after aunque",
  "contrastNote": "vs aunque + indicative: real fact — FR<->ES (optional module, default off): FR bien que + subj; aunque + ind ok",
  "unitRegister": "neutral",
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
  "unitId": "es.gram.ESP11",
  "kind": "grammar",
  "form": "Presente histórico / narrative present in news and biography",
  "meaning": "historical present in news and biography",
  "examplePattern": "En 1492, Colón llega a América.",
  "commonError": "[EN/DE] reads the present as current time",
  "contrastNote": "vs indefinido: same events, vivid style",
  "unitRegister": "neutral",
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
  "unitId": "es.gram.ES038",
  "kind": "grammar",
  "form": "ser/estar in discourse (es que, está siendo, ser de/estar de, está de moda)",
  "meaning": "ser/estar in discourse",
  "examplePattern": "Es que estoy de vacaciones y está de moda viajar.",
  "commonError": "[all] *soy de vacaciones",
  "contrastNote": "vs ES036: fixed expressions",
  "unitRegister": "neutral",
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
  "unitId": "es.gram.ES119",
  "kind": "grammar",
  "form": "advanced discourse markers (en primer lugar, por otra parte, cabe señalar, no obstante, en definitiva)",
  "meaning": "advanced discourse markers",
  "examplePattern": "En primer lugar, cabe señalar que, no obstante, los datos son claros.",
  "commonError": "[all] stacks markers or uses them in casual speech",
  "contrastNote": "vs ES135: colloquial markers",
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
  "unitId": "es.gram.ES123",
  "kind": "grammar",
  "form": "emphasis and dislocation (A mí, eso no me gusta; es que…)",
  "meaning": "emphasis and dislocation",
  "examplePattern": "A mí, eso no me gusta nada.",
  "commonError": "[all] omits the resumptive pronoun",
  "contrastNote": "vs neutral order",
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
  "unitId": "es.gram.ESP12",
  "kind": "grammar",
  "form": "Neuter lo as intensifier: lo + adj/adv + que (no sabes lo difícil que es), lo de + noun",
  "meaning": "neuter lo as intensifier",
  "examplePattern": "No sabes lo difícil que es.",
  "commonError": "[EN] drops que after lo + adjective (*no sabes lo difícil es → no sabes lo difícil que es)",
  "contrastNote": "vs ES013: lo + adjective as noun",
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
  "unitId": "es.gram.ESP14",
  "kind": "grammar",
  "form": "Accent marks in compounds, -mente adverbs, stress-shift plurals and monosyllables (guion, fue) per RAE 2010",
  "meaning": "accent marks in compounds, -mente and monosyllables",
  "examplePattern": "Lo hizo fácilmente; «guion» y «fue» no llevan tilde.",
  "commonError": "[all] *fué, *guión (pre-2010 norm)",
  "contrastNote": "vs ES127: general rules",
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
  "unitId": "es.gram.ES087",
  "kind": "grammar",
  "form": "pluscuamperfecto de subj (hubiera + part.): ojalá hubiera…",
  "meaning": "pluperfect subjunctive",
  "examplePattern": "Ojalá hubiera estudiado más.",
  "commonError": "[all] *ojalá había estudiado",
  "contrastNote": "vs ES086: past counterfactual — FR<->ES (optional module, default off): FR rare",
  "unitRegister": "neutral",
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
  "unitId": "es.gram.ES136",
  "kind": "grammar",
  "form": "formal writing formulas (Estimado señor, le agradecería que, quedo a su disposición)",
  "meaning": "formal writing formulae",
  "examplePattern": "Estimado señor: le agradecería que me enviara el presupuesto.",
  "commonError": "[EN/DE] uses Querido or tú forms in formal letters",
  "contrastNote": "vs informal email: hola, un saludo",
  "unitRegister": "formal",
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
  "unitId": "es.gram.ESP13",
  "kind": "grammar",
  "form": "Impersonal/passive se with persons: se les vio, se le considera; le/les in impersonal se",
  "meaning": "impersonal se with persons",
  "examplePattern": "Se les vio salir juntos.",
  "commonError": "[all] misreads se vieron salir a los ministros as reciprocal ('they saw each other leave') instead of impersonal",
  "contrastNote": "vs ES027: pasiva refleja with things",
  "unitRegister": "neutral",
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
  "unitId": "es.gram.ES073",
  "kind": "grammar",
  "form": "si + pluscuamperfecto subj → condicional perfecto",
  "meaning": "past counterfactual",
  "examplePattern": "Si hubiera sabido, habría venido.",
  "commonError": "[all] *si habría sabido",
  "contrastNote": "vs ES072: past vs present — FR<->ES (optional module, default off): FR plus-que-parfait; subj in ES",
  "unitRegister": "neutral",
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
  "unitId": "es.gram.ES088",
  "kind": "grammar",
  "form": "sequence of tenses (concordancia) with all four subj tenses",
  "meaning": "sequence of tenses",
  "examplePattern": "Me dijo que esperaba que lo hubieras visto.",
  "commonError": "[all] mixes present subjunctive after past main verbs",
  "contrastNote": "vs present main verb sequence",
  "unitRegister": "neutral",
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
  "unitId": "es.gram.ES124",
  "kind": "grammar",
  "form": "hedging, modalization, epistemic adverbs (seguramente, por lo visto, al parecer)",
  "meaning": "hedging and epistemic adverbs",
  "examplePattern": "Al parecer, el envío llegará mañana.",
  "commonError": "[all] uses seguro as certain when it hedges",
  "contrastNote": "vs claro: certainty",
  "unitRegister": "formal",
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
  "unitId": "es.gram.ES089",
  "kind": "grammar",
  "form": "quizá/tal vez/acaso + subj/ind; sea como sea, lo que sea, por muy…que, como + subj",
  "meaning": "maybe + subjunctive/indicative; reduplicated forms",
  "examplePattern": "Quizá venga mañana; sea como sea, lo haremos.",
  "commonError": "[all] uses only indicative after quizá",
  "contrastNote": "vs a lo mejor: always indicative",
  "unitRegister": "neutral",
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
   "formal",
   "neutral"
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
  "unitId": "es.gram.ES074",
  "kind": "grammar",
  "form": "mixed conditionals, como si + subj, de + infinitive (de saberlo…), y si…",
  "meaning": "mixed conditionals and como si",
  "examplePattern": "Habla como si lo supiera todo.",
  "commonError": "[all] uses indicative after como si (*como si lo sabe)",
  "contrastNote": "vs si: como si always takes subjunctive",
  "unitRegister": "neutral",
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
  "unitId": "es.gram.ES100",
  "kind": "grammar",
  "form": "participial clauses (una vez terminado el trabajo, …)",
  "meaning": "participial clauses",
  "examplePattern": "Una vez terminado el trabajo, nos fuimos.",
  "commonError": "[all] fails to agree the participle",
  "contrastNote": "vs cuando + verb: compact formal style — FR<->ES (optional module, default off): FR participes absolus",
  "unitRegister": "formal",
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
