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
  "unitId": "es.gram.ES234",
  "kind": "grammar",
  "form": "causative and perception verbs + infinitive with clitics (le hice repetirlo, me dejó salir, la vi cruzar, lo oí llegar, mandar + inf)",
  "meaning": "making, letting, seeing or hearing someone do something",
  "examplePattern": "La vi cruzar la calle sin mirar.",
  "commonError": "[all] uses a subjunctive after a perception verb (*la vi que cruzara); [EN] adds a preposition (*la vi a cruzar); [all] attaches to the infinitive the pronoun that belongs to the main verb (*vi cruzarla for 'I saw her cross')",
  "contrastNote": "vs ES099: querer + inf vs querer que + subj; with hacer, dejar, ver, oír the infinitive is normal even with a different subject",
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
  "unitId": "es.gram.ES242",
  "kind": "grammar",
  "form": "verbs whose preposition changes the meaning: pensar en / pensar de, quedar en (agree to) / quedar con (Spain: arrange to meet), acabar con / de / por, dar con, contar con",
  "meaning": "the preposition decides the meaning of the verb",
  "examplePattern": "Pienso mucho en ti, pero ¿qué piensas de mi propuesta?",
  "commonError": "[all] mixes quedar con (meet someone) and quedar en (agree to); [EN/DE] calques 'think about someone' (*pensar sobre ti → pensar en ti)",
  "contrastNote": "vs ES106: verbs with one fixed preposition; here the preposition chooses the meaning. Quedar con 'meet' is typical of Spain (Mexico: quedar de verse con)",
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
  "unitId": "es.gram.ES210",
  "kind": "grammar",
  "form": "purpose connectors: con el fin de (que), con el objeto de (que), con vistas a, no sea que / no vaya a ser que + subj",
  "meaning": "formal purpose and purpose of avoiding something",
  "examplePattern": "Lleva el paraguas, no vaya a ser que llueva.",
  "commonError": "[all] uses the indicative after no sea que (*no sea que llueve); [all] uses an infinitive with a different subject (*con el fin de nosotros entender → con el fin de que entendamos)",
  "contrastNote": "vs ES081: para que / a fin de que; no sea que expresses a precaution against something unwanted",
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
  "unitId": "es.gram.ES211",
  "kind": "grammar",
  "form": "further concessives: si bien + ind, pese a (que), aun cuando + subj/ind, y eso que + ind",
  "meaning": "concession in formal and colloquial registers",
  "examplePattern": "Salimos a correr, y eso que llovía a mares.",
  "commonError": "[all] uses the subjunctive after y eso que (*y eso que lloviera); [all] writes aún cuando with an accent (aun without accent = even)",
  "contrastNote": "vs ES083: aunque, a pesar de que, por más que; si bien is formal and takes the indicative, y eso que is colloquial and adds surprise",
  "unitRegister": "neutral",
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
  "unitId": "es.gram.ES220",
  "kind": "grammar",
  "form": "el cual / la cual / los cuales / las cuales after prepositions and in non-restrictive clauses (la razón por la cual, el edificio delante del cual)",
  "meaning": "formal relative pronouns",
  "examplePattern": "Esa es la razón por la cual decidimos mudarnos.",
  "commonError": "[all] uses bare que after a long preposition (*delante que); [all] forgets agreement (*las ideas con el cual)",
  "contrastNote": "vs el que (ES032): interchangeable after prepositions; el cual sounds more formal and is preferred after long prepositions",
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
  "unitId": "es.gram.ES237",
  "kind": "grammar",
  "form": "reporting verbs with nuance and mood: afirmar, asegurar, reconocer, admitir, negar, sugerir, recomendar; advertir que + ind (warn that) vs + subj (warn to)",
  "meaning": "choosing precise reporting verbs and the mood they take",
  "examplePattern": "Nos advirtió que la carretera estaba cortada y nos recomendó que fuéramos en tren.",
  "commonError": "[all] uses decir for everything; [all] uses the indicative after sugerir/recomendar (*nos recomendó que íbamos); [all] uses the subjunctive after afirmar/asegurar",
  "contrastNote": "vs ES115: reported commands with pedir/decir que + subj",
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
  "unitId": "es.gram.ES231",
  "kind": "grammar",
  "form": "haber de + infinitive (formal obligation or expected future)",
  "meaning": "must / is to (formal)",
  "examplePattern": "Los candidatos han de presentar la solicitud antes del viernes.",
  "commonError": "[all] uses haber de in casual speech, where tener que is natural in Spain; [all] drops de (*han presentar)",
  "contrastNote": "vs ES048: tener que / deber; haber de is formal and mostly written in Spain",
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
  "unitId": "es.gram.ES245",
  "kind": "grammar",
  "form": "exclamatives and intensifying structures: ¡qué + noun + tan/más + adj!, ¡cuánta gente!, con lo + adj + que (con lo fácil que era…)",
  "meaning": "emotional emphasis and reproach",
  "examplePattern": "¡Con lo fácil que era y no lo hiciste!",
  "commonError": "[all] drops que (*con lo fácil era); [EN] translates 'such a' word for word (*¡tal un día! → ¡qué día tan bonito!)",
  "contrastNote": "vs ES112: basic ¡qué + adj!; vs ESP12: lo + adj + que after verbs of knowing",
  "unitRegister": "neutral",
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
  "unitId": "es.gram.ES202",
  "kind": "grammar",
  "form": "pluperfect subjunctive in noun clauses about an earlier past (me dolió que no me hubieras llamado; no creía que lo hubiera hecho)",
  "meaning": "feelings, doubts and judgements about an earlier past event",
  "examplePattern": "Me sorprendió que no hubieran avisado antes.",
  "commonError": "[all] uses the indicative pluperfect after an emotion trigger (*me sorprendió que no habían avisado); [all] uses the perfect subjunctive for an event before a past main verb (me sorprendió que no hayan avisado: heard in Latin America, but the pluperfect is the careful choice everywhere)",
  "contrastNote": "vs ES087: ojalá hubiera (a wish); here the trigger is a past verb of emotion, doubt or judgement",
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
  "unitId": "es.gram.ES215",
  "kind": "grammar",
  "form": "pluperfect subjunctive in the main clause (si lo hubiera sabido, te lo hubiera dicho = habría dicho)",
  "meaning": "-ra form as an alternative to the conditional perfect",
  "examplePattern": "Si me hubieras avisado, te hubiera esperado.",
  "commonError": "[all] puts the conditional into the si-clause (*si me habrías avisado); [all] thinks hubiera in the main clause is wrong (it is correct and very common in speech)",
  "contrastNote": "vs ES073: habría + participle in the main clause; both are correct",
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
  "unitId": "es.gram.ES240",
  "kind": "grammar",
  "form": "-quiera + que + subjunctive: cualquiera que sea, dondequiera que, quienquiera que, comoquiera que",
  "meaning": "whatever / wherever / whoever (formal)",
  "examplePattern": "Cualquiera que sea la respuesta, te apoyaremos.",
  "commonError": "[all] uses the indicative (*cualquiera que es); [all] forms a wrong plural (*cualquieras; the formal plural is cualesquiera)",
  "contrastNote": "vs ES204: lo que / donde + subj (everyday); -quiera forms are formal and written",
  "unitRegister": "formal",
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
  "unitId": "es.gram.ES212",
  "kind": "grammar",
  "form": "reduplicative concessives: digas lo que digas, pase lo que pase, vayas donde vayas, quieras o no",
  "meaning": "whatever / wherever – it makes no difference",
  "examplePattern": "Pase lo que pase, te llamo esta noche.",
  "commonError": "[all] mixes moods or persons in the pair (*pasa lo que pase, *digas lo que dices); [EN] calques 'no matter what' with the indicative (*no importa qué pasa)",
  "contrastNote": "vs ES089: fixed sea como sea, lo que sea; this item makes the pattern productive with any verb",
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
  "unitId": "es.gram.ES318",
  "kind": "grammar",
  "form": "deber + inf (obligation) vs deber de + inf (probability) in careful style",
  "meaning": "obligation vs inference with deber",
  "examplePattern": "Debe de haber salido ya, porque no contesta; debe llamarnos en cuanto llegue.",
  "commonError": "[all] uses deber de for obligation (*debes de estudiar más) — common in speech, rejected in careful writing; [EN] cannot tell the two 'must's apart",
  "contrastNote": "vs ES048: the norm also accepts deber + inf for probability, but not deber de + inf for obligation; haber de + inf is ES231",
  "unitRegister": "neutral",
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
  "unitId": "es.gram.ES326",
  "kind": "grammar",
  "form": "impersonal haber and hacer stay singular (había muchas personas, hubo quejas, hace dos años, tiene que haber soluciones)",
  "meaning": "the normative singular of impersonal haber and hacer",
  "examplePattern": "Hubo varias quejas y había muchas personas esperando.",
  "commonError": "[all] makes haber agree with the noun (*hubieron quejas, *habían muchas personas, *pueden haber problemas) — very frequent in speech, rejected by the formal norm",
  "contrastNote": "vs plural subjects with ser/estar: the noun after haber is its object, so the verb stays third person singular in every tense and with modals (debe haber, va a haber); the same holds for hace + time",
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
  "unitId": "es.gram.ES315",
  "kind": "grammar",
  "form": "ser passive in formal registers: news and legal texts (fue detenido, han sido aprobadas), agent with por / por parte de, its limits",
  "meaning": "the formal passive with ser",
  "examplePattern": "Los dos sospechosos fueron detenidos ayer por la policía.",
  "commonError": "[EN/DE] overuses the ser passive in speech and in the simple present for ongoing processes (*la casa es construida); [all] forgets participle agreement (*las leyes fueron aprobado)",
  "contrastNote": "vs ES121 / pasiva refleja: se + verb is the everyday passive; ser + participle is typical of news and legal style, mostly with completed events, and the participle agrees; vs estar + participle = resulting state (está detenido)",
  "unitRegister": "formal",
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
  "unitId": "es.gram.ES317",
  "kind": "grammar",
  "form": "pending-state periphrases: quedar por + inf, faltar por + inf, estar sin + inf (la cama está sin hacer), estar al + inf (mainly Spain)",
  "meaning": "what is still pending or about to happen",
  "examplePattern": "Quedan por resolver dos puntos y el informe sigue sin terminar; la directora está al llegar.",
  "commonError": "[EN/DE] calques 'unfinished' (*el informe está no terminado); [all] leaves quedar in the singular with a plural subject (*queda por resolver dos puntos)",
  "contrastNote": "vs ES103 (estar por/para): quedar/faltar por + inf = still to be done (the verb agrees with what is pending); estar/seguir sin + inf = not yet done, as a state; estar al + inf = imminent, mainly in Spain",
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
  "unitId": "es.gram.ES322",
  "kind": "grammar",
  "form": "formal consequence and reformulation markers: por consiguiente, por ende, así pues, en suma; a saber, esto es, dicho de otro modo",
  "meaning": "drawing conclusions and specifying in formal text",
  "examplePattern": "Los gastos se han duplicado; por consiguiente, hay que revisar el proyecto, esto es, reducir su alcance.",
  "commonError": "[all] uses por ende or a saber in casual talk; [EN] reads a saber as 'to know' or uses it without a following list",
  "contrastNote": "vs ES117 (así que, por eso): the same logic in written register; a saber introduces an enumeration (tres países, a saber: …), esto es / es decir / dicho de otro modo reformulate",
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
  "unitId": "es.gram.ES328",
  "kind": "grammar",
  "form": "intensifiers and attenuators: en absoluto, para nada, ni mucho menos, más bien, un tanto, algo + adj, de lo más + adj, sumamente",
  "meaning": "strengthening and toning down",
  "examplePattern": "—¿Te molestó la charla? —En absoluto; fue más bien larga, pero de lo más interesante.",
  "commonError": "[EN] reads en absoluto as 'absolutely' (yes); [all] uses para nada in formal writing",
  "contrastNote": "vs muy/bastante (ES007): en absoluto and para nada deny strongly (para nada is colloquial), ni mucho menos rejects an idea, más bien corrects or softens, un tanto and algo soften negative adjectives, de lo más + adj and sumamente intensify",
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
  "unitId": "es.gram.ES330",
  "kind": "grammar",
  "form": "formal support-verb collocations: llevar a cabo, poner de manifiesto, hacer hincapié en, dar lugar a, tener lugar, poner en marcha, dar pie a",
  "meaning": "verb + noun phrases of formal prose",
  "examplePattern": "El estudio pone de manifiesto que la medida dio lugar a nuevos problemas.",
  "commonError": "[all] mixes up the verbs (*hacer a cabo, *poner hincapié); [EN] calques 'take place' as *tomar lugar instead of tener lugar",
  "contrastNote": "vs simple verbs (realizar, mostrar, subrayar, causar): same meaning, more formal and fixed; the preposition belongs to the phrase (hacer hincapié en, dar lugar a, dar pie a)",
  "unitRegister": "formal",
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
  "unitId": "es.gram.ES302",
  "kind": "grammar",
  "form": "como + subjunctive as condition or warning (Como no llames…) vs fronted causal como + indicative",
  "meaning": "como as a threat or condition vs como as cause",
  "examplePattern": "Como no me llames esta noche, me voy a enfadar.",
  "commonError": "[all] reads como + subjunctive as a cause; [EN/DE] puts causal como after the main clause (*Me quedé en casa como llovía)",
  "contrastNote": "vs causal como + indicative (ES117), which must open the sentence (Como llovía, me quedé en casa); conditional como + subjunctive is colloquial and usually sounds like a warning",
  "unitRegister": "neutral",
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
