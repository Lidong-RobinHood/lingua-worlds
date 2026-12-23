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
  "unitId": "es.gram.ES233",
  "kind": "grammar",
  "form": "verbs of change, second pass: choosing ponerse, volverse, hacerse, quedarse, convertirse en by kind of change and by what follows (adjective vs noun)",
  "meaning": "choosing the right verb of change",
  "examplePattern": "Se quedó sin palabras y luego se puso muy serio.",
  "commonError": "[all] uses ponerse with a noun (*se puso médico → se hizo médico); [EN/DE] uses volverse for a passing mood (*se volvió nervioso en el examen → se puso nervioso)",
  "contrastNote": "vs ES050: first pass with the verbs; here the criteria (temporary/permanent, effort, sudden result) and fixed collocations (quedarse ciego, hacerse rico, volverse loco)",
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
  "unitId": "es.gram.ES203",
  "kind": "grammar",
  "form": "subjunctive in relatives with an unknown or non-existent antecedent in past narration (buscaba una casa que tuviera jardín; no había nadie que supiera)",
  "meaning": "describing what was looked for or did not exist, in the past",
  "examplePattern": "Buscábamos una casa que tuviera jardín y no encontramos ninguna.",
  "commonError": "[all] uses the imperfect indicative for a house nobody has found yet (que tenía = a specific house the speaker knows); [EN] mixes in the present subjunctive (*que tenga)",
  "contrastNote": "vs ES082: the same rule with a present main verb (busco a alguien que hable…)",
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
  "unitId": "es.gram.ES207",
  "kind": "grammar",
  "form": "mientras + subj (as long as / while, future) vs mientras + ind (while, fact); tan pronto como, una vez que, nada más + infinitive",
  "meaning": "time and duration conditions",
  "examplePattern": "Te llamo nada más llegar, y mientras estés fuera, cuido yo de la casa.",
  "commonError": "[all] uses the indicative for 'as long as / while' about the future (*mientras estás fuera, cuido yo…); [all] uses a subjunctive after tan pronto como for a past habit",
  "contrastNote": "vs ES080: cuando/en cuanto + subj for the future; mientras also changes meaning with the mood",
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
  "unitId": "es.gram.ES221",
  "kind": "grammar",
  "form": "lo cual / lo que referring to a whole clause (Llegó tarde, lo cual me molestó)",
  "meaning": "which (referring back to a whole idea)",
  "examplePattern": "No contestó a mis mensajes, lo que me pareció muy raro.",
  "commonError": "[EN] uses que or el cual for 'which' referring to a clause (*…, que me pareció raro; *…, el cual me pareció raro); [all] uses lo cual without a preceding clause (*Lo cual me preocupa es el precio → Lo que me preocupa es el precio)",
  "contrastNote": "vs ES013: lo que = 'what' at the start (lo que quiero es…); here it refers back to a whole clause",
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
  "unitId": "es.gram.ES224",
  "kind": "grammar",
  "form": "leísmo de cortesía: le with usted as direct object (¿Le acompaño?, le saludo atentamente); Spain vs Latin America",
  "meaning": "le for a usted direct object as a politeness habit",
  "examplePattern": "Señora, ¿le acompaño hasta la puerta?",
  "commonError": "[all] extends le to things (*el libro, ¿le tienes? → ¿lo tienes?); [all] uses laísmo (*la dije a usted que…)",
  "contrastNote": "vs ES026: leísmo for a male person (le vi); here le is used with usted for men and women alike",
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
  "unitId": "es.gram.ES226",
  "kind": "grammar",
  "form": "pasiva refleja agreement: se necesitan voluntarios, se venden casas (careful use avoids *se vende casas), se prohíbe fumar; impersonal se + a + person (se ayuda a los vecinos)",
  "meaning": "agreement of the verb in se-passives",
  "examplePattern": "Se necesitan voluntarios para el festival.",
  "commonError": "[all] leaves the verb singular with a plural subject (*se necesita voluntarios, frequent on signs but avoided in careful writing); [all] makes the verb plural with an infinitive subject (*se prohíben fumar)",
  "contrastNote": "vs ES027: first pass; vs ESP13: se with persons (se les vio)",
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
  "unitId": "es.gram.ES227",
  "kind": "grammar",
  "form": "pronominal verbs with a change of meaning: acordar/acordarse de, negar/negarse a, parecer/parecerse a, ocurrir/ocurrírsele a alguien, quedar/quedarse con",
  "meaning": "se plus a preposition changes the verb's meaning",
  "examplePattern": "Acordamos vernos el lunes, pero no me acordé.",
  "commonError": "[all] drops se and changes the meaning (*no acordé = I didn't agree); [all] forgets de after acordarse (*me acordé la cita)",
  "contrastNote": "vs ES029: ir/irse, dormir/dormirse; this pass adds verbs where se + preposition changes the meaning",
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
  "unitId": "es.gram.ES235",
  "kind": "grammar",
  "form": "modal uses of the imperfecto: courtesy (quería pedirte un favor), cancelled plans (mañana me iba, pero…), play and dreams (yo era el capitán), asking again for known information (¿cómo te llamabas?)",
  "meaning": "the imperfect for politeness and for plans that did not happen",
  "examplePattern": "Quería preguntarte si puedes ayudarme el sábado.",
  "commonError": "[EN/DE] uses the present for a polite request where Spanish prefers the softer imperfect (quiero preguntarte sounds direct); [all] reads quería as a past wish that no longer holds",
  "contrastNote": "vs ES060: imperfecto as past background; here it softens requests or marks plans that did not happen",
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
  "unitId": "es.gram.ES236",
  "kind": "grammar",
  "form": "reported speech with full backshift and deixis: presente → imperfecto, indefinido/perfecto → pluscuamperfecto, futuro → condicional, futuro perfecto → condicional perfecto; aquí → allí, mañana → al día siguiente, este → ese/aquel",
  "meaning": "reporting statements with tense and reference shifts",
  "examplePattern": "Me dijo que al día siguiente habría terminado el informe.",
  "commonError": "[all] keeps the original time words (*me dijo que mañana… when that day has passed); [all] backshifts mechanically even when the content is still valid (dijo que Madrid es / era muy grande: both possible)",
  "contrastNote": "vs ES114: first pass (presente → imperfecto); vs ES115: reported commands",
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
  "unitId": "es.gram.ES238",
  "kind": "grammar",
  "form": "argument markers for addition and reformulation: además, es más, incluso, asimismo, o sea, es decir, mejor dicho, en otras palabras",
  "meaning": "adding and restating points in an argument",
  "examplePattern": "El plan es caro; es más, nadie sabe si funcionará.",
  "commonError": "[EN] opens with *también for 'moreover' (además, asimismo); [all] confuses es decir (restating) with mejor dicho (correcting oneself)",
  "contrastNote": "vs ES119: ordering and contrast markers (en primer lugar, no obstante)",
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
  "unitId": "es.gram.ES239",
  "kind": "grammar",
  "form": "lo + adjective + es que + mood: lo bueno / lo malo / lo curioso es que + ind; lo importante / lo mejor / lo más probable es que + subj",
  "meaning": "mood after 'the good/important thing is that'",
  "examplePattern": "Lo importante es que estés bien; lo malo es que ya no queda ningún tren.",
  "commonError": "[all] treats every lo + adjective alike: judgements of value or likelihood (lo importante, lo mejor, lo más probable) normally take the subjunctive, statements of fact (lo bueno, lo malo, lo curioso) the indicative",
  "contrastNote": "vs ES013 and ESP12: lo + adjective as a noun and as an intensifier; here the mood after es que",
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
 },
 {
  "unitId": "es.gram.ES241",
  "kind": "grammar",
  "form": "preposition clusters: a por (Spain: ir a por), de entre, para con, por entre",
  "meaning": "two prepositions combined with a precise meaning",
  "examplePattern": "Voy a por pan; ¿quieres algo?",
  "commonError": "[EN] uses para (*voy para pan); [all] takes para con (= towards someone, es muy amable para con todos) for an error",
  "contrastNote": "vs ES102/ES103: por and para alone",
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
  "unitId": "es.gram.ES205",
  "kind": "grammar",
  "form": "opinion verbs beyond 'no creo que': negative commands (no pienses que + subj), negative questions (¿no crees que es…? + ind), no niego que + ind/subj",
  "meaning": "mood after opinion verbs in commands, questions and denials",
  "examplePattern": "¿No crees que es demasiado tarde para cambiar el plan?",
  "commonError": "[all] applies 'negative → subjunctive' mechanically: a speaker who believes the point uses the indicative in a negative question (¿no crees que es…?); [all] uses the indicative after no pienses que",
  "contrastNote": "vs ES078: no creo que + subj (the speaker denies); a negative question invites agreement, so the indicative is normal",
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
  "unitId": "es.gram.ES216",
  "kind": "grammar",
  "form": "hypothesis and advice without si: yo que tú, yo en tu lugar, con/sin + noun → conditional (sin tu ayuda no lo habría conseguido)",
  "meaning": "advice and hypotheses without a si-clause",
  "examplePattern": "Yo que tú, no aceptaría ese trabajo.",
  "commonError": "[all] uses the present or future after yo que tú (*yo que tú, no acepto); [EN] adds a verb (*yo que soy tú)",
  "contrastNote": "vs ES072: a full si-clause (si yo fuera tú, …)",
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
  "unitId": "es.gram.ES222",
  "kind": "grammar",
  "form": "quien/quienes as a free relative; hay quien + indicative (hay quien dice que…), no hay quien + subjunctive (no hay quien lo entienda); quien lo sepa, que lo diga",
  "meaning": "whoever / there's nobody who",
  "examplePattern": "No hay quien entienda estas instrucciones.",
  "commonError": "[all] uses the indicative after no hay quien (*no hay quien entiende); [all] uses a plural verb after hay quien (*hay quien piensan); [EN] uses que without an antecedent (*que lo sepa, que lo diga)",
  "contrastNote": "vs ES031/ES120: quien after a preposition or in clefts; here quien has no antecedent",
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
  "unitId": "es.gram.ES230",
  "kind": "grammar",
  "form": "inceptive periphrases: ponerse a, echarse a (+ llorar/reír), echar a (+ correr/andar), romper a + infinitive",
  "meaning": "starting something suddenly",
  "examplePattern": "Cuando lo vio, se echó a llorar.",
  "commonError": "[EN/DE] uses empezar a for everything and loses the 'sudden' meaning; [all] uses romper a with any verb (it goes almost only with llorar, reír, llover, hablar); [all] mixes the usual pairings: echarse a llorar/reír, echar a correr/andar",
  "contrastNote": "vs ES051: empezar a / ponerse a (neutral start); echarse a and romper a stress a sudden start",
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
  "unitId": "es.gram.ES206",
  "kind": "grammar",
  "form": "conditional connectors with subjunctive (siempre que / siempre y cuando = provided that, con tal de que, a condición de que, a no ser que, a menos que, salvo que, en caso de que)",
  "meaning": "conditions and exceptions other than si",
  "examplePattern": "Te presto el dinero siempre que me lo devuelvas el lunes.",
  "commonError": "[all] uses the indicative after en caso de que or a no ser que (*en caso de que llueve); [EN] puts the present subjunctive after si (*si llueva); [all] reads siempre que + subj as 'whenever' (that is siempre que + ind)",
  "contrastNote": "vs ES081 (con tal de que) and ES071 (si): si never takes the present subjunctive; these connectors always do when they state a condition",
  "unitRegister": "neutral",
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
  "unitId": "es.gram.ES218",
  "kind": "grammar",
  "form": "modal + haber + participle for reproach and regret (podrías haberme avisado, deberías haberlo dicho, me habría gustado verlo)",
  "meaning": "reproach and regret about the past",
  "examplePattern": "Podrías haberme avisado de que llegabas tarde.",
  "commonError": "[EN] uses the simple conditional (*podrías avisarme = could you tell me); [all] splits the pronouns (*podríasme haber avisado)",
  "contrastNote": "vs ES070: habría + participle for hypotheses; here the modal + haber carries a reproach or regret",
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
  "unitId": "es.gram.ES219",
  "kind": "grammar",
  "form": "cuyo/cuya/cuyos/cuyas: agreement with the possessed noun; fixed formulas en cuyo caso, por cuya razón",
  "meaning": "whose (possessive relative)",
  "examplePattern": "Es una autora cuyas novelas se leen en todo el mundo.",
  "commonError": "[all] makes cuyo agree with the owner (*cuya novelas → cuyas novelas); [all] uses que + su (*una autora que sus novelas…), common in speech but avoided in writing",
  "contrastNote": "vs ES032: first pass; here agreement and the fixed formulas",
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
  "unitId": "es.gram.ES229",
  "kind": "grammar",
  "form": "negated periphrases with idiomatic meaning: no acabar de + inf (not quite), no dejar de + inf (be sure to / keep on), volver a + inf vs otra vez",
  "meaning": "periphrases whose meaning shifts under negation",
  "examplePattern": "No acabo de entender por qué se fue.",
  "commonError": "[all] reads no acabo de as 'I haven't just…'; [all] misreads no dejes de visitar el museo (= be sure to visit) as a prohibition; [EN] uses only otra vez, never volver a",
  "contrastNote": "vs ES047/ES051: acabar de = have just, dejar de = stop; with no they gain new meanings",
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
