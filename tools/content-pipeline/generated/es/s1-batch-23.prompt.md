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
  "unitId": "es.gram.ES313",
  "kind": "grammar",
  "form": "agreement ad sensum: la mayoría de + plural noun, el 40 % de los…, uno de los que, soy de los que",
  "meaning": "singular or plural verb with group expressions",
  "examplePattern": "La mayoría de los vecinos votaron en contra; yo soy de los que piensan que fue un error.",
  "commonError": "[all] treats only the singular as correct after la mayoría de los…; [all] uses first person after soy de los que (soy de los que pienso), frequent but less recommended in careful writing",
  "contrastNote": "vs ES140 (collective noun alone → singular: la gente dice): with quantity noun + de + plural noun both singular and plural are correct, the plural being more frequent when the plural noun is close to the verb",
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
  "unitId": "es.gram.ES316",
  "kind": "grammar",
  "form": "aspectual nuance: ir + gerundio (gradual), venir + gerundio (from a past point up to now), andar + gerundio (here and there, often critical)",
  "meaning": "gradual, cumulative and scattered progress",
  "examplePattern": "Lo vengo diciendo desde hace meses: la situación va empeorando.",
  "commonError": "[EN/DE] replaces all of them with estar + gerundio and loses the nuance; [all] uses venir + gerundio without a time span that reaches the present",
  "contrastNote": "vs ES051/ES052 (llevar/seguir + gerundio): ir = step-by-step progress (ve poniendo la mesa = start laying the table), venir = repeated or continuous from a past point until now, andar = scattered activity, often disapproving (anda diciendo mentiras)",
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
  "unitId": "es.gram.ES325",
  "kind": "grammar",
  "form": "absolute participle formulas: dicho esto, visto lo visto, dicho sea de paso, hecha esta salvedad, vistas las cifras",
  "meaning": "fixed participle clauses that structure discourse",
  "examplePattern": "Hecha esta salvedad, pasemos a las conclusiones; dicho sea de paso, el informe llegó tarde.",
  "commonError": "[all] forgets agreement (*hecho esta salvedad, *visto las cifras); [EN] calques 'having said that' as a clumsy habiendo dicho esto everywhere",
  "contrastNote": "vs ES100 (free participial clauses): these are fixed formulas for structuring talk and text; the participle agrees with its noun (hecha la salvedad, vistas las cifras); visto lo visto = given what we have seen",
  "unitRegister": "formal",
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
  "unitId": "es.gram.ES305",
  "kind": "grammar",
  "form": "subjunctive in relatives after superlatives, ordinals and único (el mejor libro que haya leído; la primera vez que lo vea)",
  "meaning": "subjunctive after superlative or unique antecedents",
  "examplePattern": "Es la película más extraña que haya visto nunca.",
  "commonError": "[EN/DE] thinks only the indicative is possible after a definite antecedent; [all] thinks the indicative is wrong here, although both are correct",
  "contrastNote": "vs ES082 (indefinite antecedent → subjunctive): here the antecedent is definite; the indicative (que he visto) states a fact, the subjunctive adds an emphatic 'in all my experience' tone; la primera vez que lo vi (past fact) vs la primera vez que lo vea (future)",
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
  "unitId": "es.gram.ES314",
  "kind": "grammar",
  "form": "stylistic adjective anteposition: epithets and evaluative adjectives before the noun (la blanca nieve, un grave error, sus enormes ojos)",
  "meaning": "adjective before the noun for style and emphasis",
  "examplePattern": "El ministro reconoció un grave error en la gestión de la crisis.",
  "commonError": "[EN/DE] puts every adjective before the noun; [all] anteposes classifying adjectives (*la española economía, *el municipal servicio)",
  "contrastNote": "vs ES003 (default post-position, which classifies): anteposed adjectives express an inherent or evaluative quality and are frequent in press and literature; adjectives that change meaning with position (pobre, antiguo, cierto) are a separate point",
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
  "unitId": "es.gram.ES324",
  "kind": "grammar",
  "form": "gerund clauses with concessive, conditional and causal value (aun siendo caro…, siguiendo así…, siendo festivo…)",
  "meaning": "the gerund as 'even though', 'if' or 'since'",
  "examplePattern": "Aun siendo caro, el abono compensa; siguiendo así, lo amortizarás en tres meses.",
  "commonError": "[all] writes aunque + gerund (*aunque siendo caro) instead of aun + gerund; [EN] puts the gerund's subject before it (*ella siendo la jefa)",
  "contrastNote": "vs ES098 (gerund = 'by / while'): with aun the gerund concedes; at the start of the sentence without aun it means 'if' or 'since' depending on context; its own subject follows it (siendo ella la jefa…)",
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
  "unitId": "es.gram.ES327",
  "kind": "grammar",
  "form": "impersonal formal predicates: cabe + inf, conviene (que), urge, basta con, consta que, se trata de (with no subject)",
  "meaning": "subjectless predicates for formal comment",
  "examplePattern": "Cabe destacar que el libro trata de la emigración; se trata de una obra clave.",
  "commonError": "[all] gives se trata de a subject (*el libro se trata de la emigración → el libro trata de…); [EN/DE] uses the indicative after conviene que / urge que",
  "contrastNote": "vs ES079 (es importante que): these verbs work without a subject: conviene / urge / basta con que + subjunctive, consta que + indicative (fact), cabe + inf (it is worth / possible to)",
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
  "unitId": "es.gram.ES336",
  "kind": "grammar",
  "form": "emphatic markers in conversation: exclamatory si (¡Pero si ya te lo dije!), sí que + verb, bien que + verb, vaya si",
  "meaning": "emphasis and protest in conversation",
  "examplePattern": "¡Pero si ya te lo dije ayer! Y tú bien que lo sabías.",
  "commonError": "[EN/DE] reads si as 'if' and waits for a main clause; [all] uses these markers in formal writing",
  "contrastNote": "vs ES123 (dislocation): exclamatory si protests against something obvious, sí que reinforces an affirmation, bien que insists the other person knew or did it, vaya si = and how",
  "unitRegister": "casual",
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
  "unitId": "es.gram.ES307",
  "kind": "grammar",
  "form": "concession in argument: aunque + subjunctive for a known but dismissed fact (aunque sea tu jefe…); mood choice with aun cuando and pese a que; si bien in formal text",
  "meaning": "conceding a point in argument",
  "examplePattern": "Si bien el proyecto es caro, sus beneficios son evidentes.",
  "commonError": "[all] uses the subjunctive after si bien (*si bien sea caro); [EN/DE] assumes aunque + subjunctive always means a hypothesis, but Aunque sea tu jefe, no puede hablarte así concedes a known fact",
  "contrastNote": "vs ES083: si bien and y eso que take only the indicative; aun cuando and pese a que behave like aunque (indicative = fact asserted, subjunctive = fact conceded or hypothetical); si bien is formal, y eso que colloquial",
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
  "unitId": "es.gram.ES310",
  "kind": "grammar",
  "form": "relatives after complex prepositions in formal text (en virtud de la cual, a raíz de lo cual, tras lo cual, gracias a los cuales); cuyo after a preposition (en cuyo interior, a cuyo cargo); avoid que su",
  "meaning": "formal relative linking",
  "examplePattern": "Se aprobó una ley en virtud de la cual los alquileres quedan congelados.",
  "commonError": "[all] uses que su instead of cuyo (*un vecino que su hija es médica); [EN/DE] makes cuyo agree with the owner (*el autor cuyo novelas) — cuyo agrees with the thing owned",
  "contrastNote": "vs ES032: after long prepositions (en virtud de, a raíz de, gracias a, tras) use el cual / la cual / lo cual rather than bare que; cuyo is formal, and speech often rephrases (un vecino que tiene una hija médica)",
  "unitRegister": "formal",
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
  "unitId": "es.gram.ES312",
  "kind": "grammar",
  "form": "nominalised infinitive: el + infinitive (el ir y venir, su constante quejarse, el haber llegado tarde)",
  "meaning": "the infinitive used as a noun",
  "examplePattern": "Su constante quejarse acabó cansando a todo el equipo.",
  "commonError": "[EN] uses a gerund as a subject (*Quejándose constantemente cansa a todos); [all] pluralises verbal infinitives (*sus quejarses)",
  "contrastNote": "vs the gerund (ES098): the Spanish '-ing noun' is the infinitive; with article, possessive or adjective it gains a formal or literary tone; some are full nouns with a plural (los deberes, los amaneceres)",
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
  "unitId": "es.gram.ES323",
  "kind": "grammar",
  "form": "counter-argument markers: ahora bien, con todo, aun así, antes bien, por el contrario vs en cambio, sea como fuere",
  "meaning": "objecting and correcting in argument",
  "examplePattern": "La propuesta es atractiva. Ahora bien, nadie ha calculado lo que cuesta.",
  "commonError": "[all] uses por el contrario for a plain contrast between two people or things, where en cambio fits; [EN/DE] uses antes bien without a preceding negative",
  "contrastNote": "vs ES118 (sin embargo, en cambio): ahora bien adds a reservation, con todo / aun así = in spite of that, antes bien and por el contrario correct a previous negative (No es barato; antes bien, es carísimo), en cambio contrasts two items; sea como fuere fossilises the future subjunctive",
  "unitRegister": "formal",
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
  "unitId": "es.gram.ES329",
  "kind": "grammar",
  "form": "mitigation in formal disagreement: yo no diría tanto, habría que matizar, no sé hasta qué punto, cabría preguntarse si, me temo que, con todo respeto",
  "meaning": "disagreeing politely and indirectly",
  "examplePattern": "Yo no diría tanto; habría que matizar esa cifra, y no sé hasta qué punto es comparable.",
  "commonError": "[EN/DE] disagrees bluntly in formal settings (Eso es falso), which sounds aggressive; [all] stacks conditionals in every sentence and sounds evasive",
  "contrastNote": "vs ESP07 (switching register as a whole): this is a toolkit of conditionals, impersonal phrasing and hedges for disagreeing in meetings, debates and academic writing",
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
  "unitId": "es.gram.ES331",
  "kind": "grammar",
  "form": "idiomatic verbal locutions: dar por sentado, echar en falta, echar en cara, caer en la cuenta de, dar con, quedarse en blanco, salirse con la suya",
  "meaning": "fixed verb phrases with figurative meaning",
  "examplePattern": "Di por sentado que vendrías y no caí en la cuenta de que era festivo.",
  "commonError": "[all] adds or drops prepositions (*dar por sentado de que; caer en la cuenta que, frequent but non-standard); [EN] translates literally (*tomar por concedido)",
  "contrastNote": "vs ESP04 (dar por + participle as a pattern): these are fixed chunks to learn whole; echar en falta / echar de menos = to miss",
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
  "unitId": "es.gram.ES337",
  "kind": "grammar",
  "form": "colloquial counterfactuals: present for the past (Si lo sé, no vengo), yo que tú + imperfect/conditional, imperfect in the main clause",
  "meaning": "everyday alternatives to the standard if-clause",
  "examplePattern": "Si lo sé, no vengo. Yo que tú, me iba ahora mismo.",
  "commonError": "[EN/DE] reads Si lo sé as a real present condition; [all] uses these forms in formal writing",
  "contrastNote": "vs ES073/ES074 (standard: si lo hubiera sabido, no habría venido): colloquial speech, especially in Spain, uses the present or the imperfect for hypotheses; recognise them and use them only in casual talk",
  "unitRegister": "casual",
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
  "unitId": "es.gram.ES338",
  "kind": "grammar",
  "form": "formal complex prepositions: en aras de, a raíz de, en virtud de, de cara a, a tenor de, so pena de, con miras a",
  "meaning": "prepositional phrases of formal and legal text",
  "examplePattern": "A raíz de la crisis, y en aras de la transparencia, la empresa publicará sus cuentas.",
  "commonError": "[all] confuses a raíz de (as a result of) with a partir de (from); [EN/DE] treats en aras de as a place expression",
  "contrastNote": "vs ES107 (con respecto a, mediante): more formal and fixed; de cara a = with a view to, a tenor de = according to, so pena de = on pain of",
  "unitRegister": "formal",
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
  "unitId": "es.gram.ES311",
  "kind": "grammar",
  "form": "clefts with adverbial and prepositional focus: es aquí donde, fue entonces cuando, es así como, es por eso por lo que, es de esto de lo que",
  "meaning": "focusing place, time, manner and cause",
  "examplePattern": "Fue entonces cuando entendí que me había equivocado.",
  "commonError": "[EN] uses que in every cleft (fue entonces que, es aquí que) — frequent in Latin American speech but avoided in formal Spain style; [all] drops the repeated preposition (es de esto que quería hablar → es de esto de lo que)",
  "contrastNote": "vs ES120 (fue Pedro quien): the relative matches the focus — donde for place, cuando for time, como for manner, preposition + lo que / el que for prepositional phrases; es por eso que is widespread, but formal style prefers por eso… or es por eso por lo que",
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
  "unitId": "es.gram.ES339",
  "kind": "grammar",
  "form": "reporting verbs and mood: negar que + subjunctive, admitir/reconocer que + indicative, desmentir, alegar, sostener; negated reporting verb + subjunctive",
  "meaning": "precise reporting verbs and the mood they select",
  "examplePattern": "El portavoz negó que hubiera recortes, aunque reconoció que el presupuesto había bajado.",
  "commonError": "[all] uses the indicative after negar que without meaning to (negó que había recortes signals that the writer believes there were cuts); [EN/DE] repeats decir for every quotation",
  "contrastNote": "vs ES115 (dijo que viniera): negar takes the subjunctive, admitir / reconocer / sostener / alegar the indicative; a negated reporting verb (no dijo que fuera cierto) usually takes the subjunctive",
  "unitRegister": "formal",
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
  "unitId": "es.gram.ES304",
  "kind": "grammar",
  "form": "-ra vs -se where they are not interchangeable: only -ra for courtesy and modal verbs (quisiera, debiera) and as a former pluperfect indicative in press style (la que fuera ministra)",
  "meaning": "limits of -ra/-se interchangeability",
  "examplePattern": "Quisiera hablar con la directora, la que fuera ministra de Cultura.",
  "commonError": "[all] uses the -se form for courtesy or with modal verbs (*quisiese hablar, *debiese descansar); [EN/DE] reads la que fuera ministra as 'whoever might be minister'",
  "contrastNote": "vs ES091: in subordinate clauses -ra and -se alternate freely; only -ra can stand for the conditional of querer, deber and poder (quisiera, debiera, pudiera) and only -ra keeps the old pluperfect-indicative value (= había sido) in formal written Spanish; hubiera and hubiese both alternate with habría",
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
  "unitId": "es.gram.ES306",
  "kind": "grammar",
  "form": "verbs whose meaning changes with mood: sentir, comprender/entender, temer vs temerse",
  "meaning": "mood selects the verb's sense",
  "examplePattern": "Siento que no me escuchas, y siento mucho que no puedas venir.",
  "commonError": "[EN/DE] uses the subjunctive after sentir = perceive (*siento que no me escuches for 'I sense'); [all] reads comprendo que estés cansado as 'I realise you are tired'",
  "contrastNote": "vs ES090 (decir/insistir: report vs request): sentir + indicative = perceive, + subjunctive = regret; comprender/entender + indicative = realise, + subjunctive = find it understandable; me temo que + indicative = polite bad news, temo que + subjunctive = real fear",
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
