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
  "unitId": "es.gram.ES403",
  "kind": "grammar",
  "form": "place adverbs aquí/ahí/allí (and acá/allá); pairing with este/ese/aquel",
  "meaning": "here / there / over there",
  "examplePattern": "Aquí está mi casa, ahí tienes la parada y allí, al fondo, está el mar.",
  "commonError": "[EN/DE] uses only two degrees (aquí/allí) and loses the 'near you' ahí; [all] *ahí for 'over there' far away",
  "contrastNote": "vs este/ese/aquel: aquí ~ este (near me), ahí ~ ese (near you), allí ~ aquel (far from both)",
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
  "unitId": "es.gram.ES402",
  "kind": "grammar",
  "form": "muy vs mucho; bien/mal vs bueno/malo (adverb vs adjective)",
  "meaning": "muy/mucho and bien/bueno",
  "examplePattern": "La paella está muy buena y hoy he comido mucho; tu hermano cocina bien.",
  "commonError": "[EN] *mucho bueno, *muy dinero; [all] *cocina bueno, *es muy bien",
  "contrastNote": "vs mucho: muy goes before adjectives and adverbs (muy bueno, muy bien), mucho modifies nouns and verbs (mucho dinero, como mucho); bien/mal describe how, bueno/malo describe what",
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
  "unitId": "es.gram.ES401",
  "kind": "grammar",
  "form": "ustedes as the only plural 'you' in Latin America (verb 3pl; los/les/se; su/suyo; imperative pasen)",
  "meaning": "plural 'you' in Latin America",
  "examplePattern": "Chicos, ¿ustedes vienen a la fiesta? Los espero en mi casa.",
  "commonError": "[all] mixes vosotros forms into ustedes (*ustedes venís, *os espero); [EN] thinks ustedes is always formal",
  "contrastNote": "vs vosotros (Spain, informal plural): in Latin America ustedes covers friends and strangers alike; everything agrees in the 3rd person plural (vienen, los/les/se, su)",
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
  "unitId": "es.gram.ES404",
  "kind": "grammar",
  "form": "gustar-type verbs beyond gustar (encantar, interesar, molestar, importar, parecer, quedar bien); agreeing: a mí también / tampoco / sí / no",
  "meaning": "liking, interest and opinion verbs; agreeing and disagreeing",
  "examplePattern": "Me encantan los idiomas y me molesta el ruido. —A mí también. —Pues a mí no.",
  "commonError": "[all] *yo también after a gustar verb (should be a mí también); [all] *me molestan el ruido; [all] uses también to agree with a negative (should be tampoco)",
  "contrastNote": "vs gustar alone: same pattern (thing = subject, person = indirect object); agree with también (positive) or tampoco (negative), disagree with sí / no",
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
  "unitId": "es.gram.ES408",
  "kind": "grammar",
  "form": "sequencing connectors in narration (primero, luego, después, entonces, más tarde, al final, por último)",
  "meaning": "first, then, finally",
  "examplePattern": "Primero desayuné, luego fui al trabajo y al final volví a casa muy tarde.",
  "commonError": "[EN] *al fin for 'in the end' of a sequence (use al final; al fin = at last); [all] chains every step with y entonces",
  "contrastNote": "vs cause connectors (por eso, así que): these only order events in time",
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
  "unitId": "es.gram.ES405",
  "kind": "grammar",
  "form": "soler + infinitive for habits (present suelo; past solía)",
  "meaning": "usually / used to",
  "examplePattern": "Los domingos suelo comer con mis padres; de niño solía ir al pueblo.",
  "commonError": "[EN/DE] *suelo a comer; [all] uses soler in the indefinido (*solí); [all] adds normalmente and soler twice",
  "contrastNote": "vs normalmente + present: same meaning; soler is used almost only in the present and the imperfecto (no indefinido, no future)",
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
  "unitId": "es.gram.ES407",
  "kind": "grammar",
  "form": "hay in other tenses (había, hubo, ha habido, habrá, va a haber); always singular",
  "meaning": "there was / there will be",
  "examplePattern": "Ayer había mucha gente en la plaza y mañana va a haber un concierto.",
  "commonError": "[all] *habían muchas personas (agreement with the noun); [EN] *estaba mucha gente for 'there was'",
  "contrastNote": "vs estar: haber introduces something new (había un bar); había (background) vs hubo (event: hubo un accidente)",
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
  "unitId": "es.gram.ES406",
  "kind": "grammar",
  "form": "past progressive estaba + gerundio (background, interrupted action) vs estuve + gerundio (bounded stretch)",
  "meaning": "was doing",
  "examplePattern": "Estaba cocinando cuando sonó el teléfono; ayer estuve trabajando hasta las diez.",
  "commonError": "[EN] uses estaba + gerundio for every 'was -ing'; [all] *estuve cocinando cuando sonó (background needs estaba)",
  "contrastNote": "vs imperfecto alone: estaba + gerundio stresses the action in progress; estuve + gerundio for a closed period (hasta las diez, dos horas)",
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
  "unitId": "es.gram.ES201",
  "kind": "grammar",
  "form": "conditional main clause + imperfect subjunctive (me gustaría que, preferiría que, sería mejor que, haría falta que)",
  "meaning": "wishes and advice in the conditional followed by the imperfect subjunctive",
  "examplePattern": "Me gustaría que vinieras a la cena del sábado.",
  "commonError": "[all] keeps the present subjunctive after a conditional (*me gustaría que vengas in careful Spain usage); [EN/DE] uses an infinitive with a different subject (*me gustaría tú venir)",
  "contrastNote": "vs ES085: a past main verb triggers the imperfect subjunctive; here the trigger is a conditional of wish or advice",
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
  "unitId": "es.gram.ES208",
  "kind": "grammar",
  "form": "causal connectors: puesto que, dado que, debido a (que), en vista de que, a causa de, gracias a, por + infinitive",
  "meaning": "giving causes in more formal speech and writing",
  "examplePattern": "Dado que el tren no llegaba, tomamos un taxi.",
  "commonError": "[all] puts a verb after debido a without que (*debido a llovía); [EN] opens the sentence with porque for a known cause (como, dado que or puesto que go first)",
  "contrastNote": "vs ES117: porque/como/ya que; puesto que and dado que are more formal and usually open the sentence",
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
  "unitId": "es.gram.ES213",
  "kind": "grammar",
  "form": "independent que + subjunctive: wishes (¡que te mejores!), indirect commands (que pase), insistence (¡que te calles!)",
  "meaning": "wishes and orders without a main verb",
  "examplePattern": "¡Que te diviertas mucho en la boda!",
  "commonError": "[EN/DE] uses the indicative (*¡que te diviertes!); [all] drops que (*¡te diviertas!)",
  "contrastNote": "vs ES077: ojalá + subj; vs ES092: a direct imperative to the listener",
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
  "unitId": "es.gram.ES214",
  "kind": "grammar",
  "form": "real conditions about the past with the indicative (si lo sabías, ¿por qué no lo dijiste?; si salió a las ocho, ya habrá llegado)",
  "meaning": "open conditions about past facts",
  "examplePattern": "Si lo sabías, ¿por qué no me lo dijiste?",
  "commonError": "[all] switches to the subjunctive whenever si refers to the past (*si lo hubieras sabido, where the speaker assumes you did know)",
  "contrastNote": "vs ES072/ES073: hypothetical si + subjunctive; here the condition may be true, so the indicative stays",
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
  "unitId": "es.gram.ES217",
  "kind": "grammar",
  "form": "probability questions and wondering: ¿dónde estará?, ¿quién habrá llamado?, ¿qué hora sería? (present → future, recent past → future perfect, past → conditional)",
  "meaning": "wondering and guessing across time frames",
  "examplePattern": "¿Quién habrá llamado tan tarde?",
  "commonError": "[all] picks the wrong time frame (*¿dónde estaría ahora? for a guess about now); [EN/DE] keeps the present and adds probablemente instead",
  "contrastNote": "vs ES067/ES070: statements of probability; here the same tenses ask open questions",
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
  "unitId": "es.gram.ES223",
  "kind": "grammar",
  "form": "clitics in complex verb groups: se me olvidó decírselo; no te lo voy a repetir / no voy a repetírtelo; tienes que dejármelo",
  "meaning": "keeping pronoun order and placement across several verbs",
  "examplePattern": "Se me olvidó decírselo a tu hermano.",
  "commonError": "[all] splits a cluster between two verbs (*te voy a repetirlo); [all] forgets the written accent on infinitive + two pronouns (*decirselo)",
  "contrastNote": "vs ES023/ES024: one verb; here accidental se, an infinitive and a modal combine",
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
  "unitId": "es.gram.ES228",
  "kind": "grammar",
  "form": "duration: llevar + time + gerundio, llevar + time + sin + infinitive, hace + time + que, desde hace",
  "meaning": "how long something has (not) been going on",
  "examplePattern": "Llevo tres semanas sin tomar café.",
  "commonError": "[EN/DE] uses the perfect for an ongoing state (*no he tomado café desde tres semanas); [all] uses desde for a length of time (*desde tres semanas → desde hace tres semanas)",
  "contrastNote": "vs ES051: llevar + gerundio (positive); this pass adds llevar sin + infinitive and the choice between hace … que and desde hace",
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
  "unitId": "es.gram.ES232",
  "kind": "grammar",
  "form": "ser/estar with adjectives, second pass: ser/estar atento, despierto, delicado, interesado, orgulloso; estar bueno/malo (taste, health; colloquially: attractive)",
  "meaning": "further adjectives whose meaning shifts with ser or estar",
  "examplePattern": "Es un chico muy atento, pero hoy en clase no estaba atento.",
  "commonError": "[all] keeps one dictionary meaning and misses the shift (ser atento = considerate, estar atento = paying attention); [all] says *es bueno for food that tastes good (está bueno)",
  "contrastNote": "vs ES036: first set (aburrido, listo, rico, abierto, verde, vivo)",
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
  "unitId": "es.gram.ES244",
  "kind": "grammar",
  "form": "adjective position changing meaning: un gran hombre / un hombre grande; pobre, viejo, nuevo, cierto, mismo, simple, único",
  "meaning": "adjectives whose meaning depends on position",
  "examplePattern": "Es un viejo amigo, aunque no es un amigo viejo.",
  "commonError": "[EN/DE] puts adjectives before the noun as at home and changes the meaning; [all] forgets apocope (*un grande hombre → un gran hombre)",
  "contrastNote": "vs ES003: default post-noun position; vs ES008: apocope gran",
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
  "unitId": "es.gram.ES204",
  "kind": "grammar",
  "form": "free relatives with subjunctive for an open choice (haz lo que quieras; quien quiera, que venga; donde tú digas; como prefieras)",
  "meaning": "whatever, whoever, wherever, however (open choice)",
  "examplePattern": "Nos vemos donde tú digas y a la hora que prefieras.",
  "commonError": "[EN/DE] uses the indicative for a choice that is still open (haz lo que quieres = do the specific thing you want); [EN] translates 'whoever' with que (*que quiera, que venga)",
  "contrastNote": "vs ES082: relative with an antecedent (alguien que…); here lo que, quien, donde, como stand without one",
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
  "unitId": "es.gram.ES209",
  "kind": "grammar",
  "form": "consecutive connectors: por (lo) tanto, por consiguiente, así pues, de modo/manera que + ind, tan/tanto … que, conque",
  "meaning": "expressing consequences",
  "examplePattern": "Había tanto tráfico que llegamos tarde; por lo tanto, perdimos el principio.",
  "commonError": "[all] uses the subjunctive after de modo que for a result (*de modo que llegáramos tarde = so that we would arrive late); [EN] writes *tan tráfico instead of tanto tráfico",
  "contrastNote": "vs ES081: de modo que + subj = purpose; + ind = result",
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
  "unitId": "es.gram.ES225",
  "kind": "grammar",
  "form": "neuter lo as a pro-form for predicates and clauses (¿Estás cansada? —Sí, lo estoy; parece fácil, pero no lo es; ya lo sé)",
  "meaning": "lo standing for an adjective, noun predicate or a whole idea",
  "examplePattern": "Parece fácil, pero no lo es.",
  "commonError": "[EN/DE] drops lo (*parece fácil, pero no es); [all] makes it agree (*¿Estás cansada? —Sí, la estoy)",
  "contrastNote": "vs ES020: lo as a direct object for a masculine noun; here lo stands for an adjective or a clause and never changes",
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
