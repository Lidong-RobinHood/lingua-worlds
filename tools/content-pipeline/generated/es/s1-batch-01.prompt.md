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
  "unitId": "es.gram.ES147",
  "kind": "grammar",
  "form": "alphabet, letter names, sound–spelling basics, spelling a name aloud",
  "meaning": "alphabet and spelling aloud",
  "examplePattern": "Me llamo Ñúñez: ene con tilde, u, ene…",
  "commonError": "[EN/DE] pronounces j as [dʒ]/[j] and v as [v]",
  "contrastNote": "vs EN/DE letter names — FR<->ES (optional module, default off): G/H/J/V/LL/Ñ/RR",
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
  "unitId": "es.gram.ES148",
  "kind": "grammar",
  "form": "greetings and courtesy (hola, buenos días, por favor, gracias, de nada, perdón)",
  "meaning": "greetings and courtesy",
  "examplePattern": "Hola, buenos días. Gracias. —De nada.",
  "commonError": "[EN] uses buenas noches as a greeting in the afternoon (buenas tardes)",
  "contrastNote": "vs informal hola/chao",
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
  "unitId": "es.gram.ES149",
  "kind": "grammar",
  "form": "cognate rules (-ción/-tion, -dad/-ty, -oso/-ous) and cognate spotting",
  "meaning": "cognate rules and cognate spotting",
  "examplePattern": "La información es necesaria y la universidad es famosa.",
  "commonError": "[EN] trusts false friends (embarazada ≠ embarrassed)",
  "contrastNote": "vs false friends: check meaning — FR<->ES (optional module, default off): false-friend warning",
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
  "unitId": "es.gram.ES016",
  "kind": "grammar",
  "form": "subject pronouns, pro-drop, usted/ustedes",
  "meaning": "subject pronouns, pro-drop, usted",
  "examplePattern": "¿Usted es el señor García? —Sí, soy yo.",
  "commonError": "[EN/DE] uses subject pronouns everywhere (Yo soy Ana. Yo tengo… Yo voy… sounds emphatic; drop yo)",
  "contrastNote": "vs pro-drop: pronouns only for contrast — FR<->ES (optional module, default off): FR requires subject; drop it in Spanish",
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
  "unitId": "es.gram.ES017",
  "kind": "grammar",
  "form": "vosotros/vosotras vs ustedes; Spain uses both",
  "meaning": "vosotros vs ustedes",
  "examplePattern": "¿Vosotros venís a la fiesta?",
  "commonError": "[all] uses ustedes with friends in Spain, or vosotros forms with ustedes",
  "contrastNote": "vs ustedes: formal in Spain, all contexts in LatAm — FR<->ES (optional module, default off): no FR counterpart for vos tros; LatAm uses ustedes only",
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
  "unitId": "es.gram.ES019",
  "kind": "grammar",
  "form": "indirect object le/les, me/te/nos/os; gustar-type verbs (me gusta, le duele, nos encanta)",
  "meaning": "indirect object pronouns and gustar-type verbs",
  "examplePattern": "Me gusta el café, pero a mi madre le duele el estómago.",
  "commonError": "[EN] *yo gusto el café; [all] *me gustan el café",
  "contrastNote": "vs gustar: the thing liked is the subject — FR<->ES (optional module, default off): plaire à constructions reversed (like FR)",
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
  "unitId": "es.gram.ES018",
  "kind": "grammar",
  "form": "prepositional pronouns (mí, ti, conmigo, contigo, consigo; entre tú y yo)",
  "meaning": "prepositional pronouns",
  "examplePattern": "¿Vienes conmigo? Entre tú y yo, no me gusta.",
  "commonError": "[all] *con mí, *entre ti y mí",
  "contrastNote": "vs subject pronouns: mí/ti after prepositions — FR<->ES (optional module, default off): moi/toi; con + mí = conmigo",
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
  "unitId": "es.gram.ES022",
  "kind": "grammar",
  "form": "reflexives (levantarse, llamarse)",
  "meaning": "reflexive verbs",
  "examplePattern": "Me levanto a las siete y me ducho.",
  "commonError": "[EN] omits the reflexive (*levanto a las siete)",
  "contrastNote": "vs non-reflexive: levantar algo — FR<->ES (optional module, default off): FR se lever same logic; more verbs reflexive in ES",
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
  "unitId": "es.gram.ES020",
  "kind": "grammar",
  "form": "direct object lo/la/los/las, me/te/nos/os",
  "meaning": "direct object pronouns",
  "examplePattern": "¿El libro? Lo compré ayer.",
  "commonError": "[EN] uses le for things (*le compré)",
  "contrastNote": "vs le: lo/la for things — FR<->ES (optional module, default off): le/la/les same",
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
  "unitId": "es.gram.ES021",
  "kind": "grammar",
  "form": "personal a (veo a Marta; no a la mesa)",
  "meaning": "personal a",
  "examplePattern": "Veo a Marta, pero no veo la mesa.",
  "commonError": "[EN/DE] omits a before people (*veo Marta)",
  "contrastNote": "vs things: no a — FR<->ES (optional module, default off): not in FR; omit before things",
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
  "unitId": "es.gram.ES030",
  "kind": "grammar",
  "form": "indefinites and negatives (alguien/nadie, algo/nada, algún/ningún, alguno/ninguno)",
  "meaning": "indefinites and negatives",
  "examplePattern": "No hay nadie y no tengo nada.",
  "commonError": "[EN] avoids double negatives (*no hay alguien)",
  "contrastNote": "vs alguien/algo: positive sentences — FR<->ES (optional module, default off): FR personne/rien with ne",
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
  "unitId": "es.gram.ES031",
  "kind": "grammar",
  "form": "relatives: que, donde, quien (after a preposition), cuando",
  "meaning": "basic relatives",
  "examplePattern": "La ciudad donde vivo es la que te dije.",
  "commonError": "[EN] drops que (*el libro compré)",
  "contrastNote": "vs quien: after prepositions for people — FR<->ES (optional module, default off): que for qui/que; dont → del que/cuyo",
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
  "unitId": "es.gram.ES001",
  "kind": "grammar",
  "form": "gender and number of nouns (-o/-a, -s/-es); el/la agree",
  "meaning": "noun gender and plural",
  "examplePattern": "El problema y los viajes son caros.",
  "commonError": "[all] treats every -a noun as feminine (*la problema, *la día); [EN] forgets article-noun agreement",
  "contrastNote": "vs -ma/-aje words: masculine despite -a — FR<->ES (optional module, default off): like FR; -ma/-aje words masculine (el problema, el viaje) where FR varies",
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
  "unitId": "es.gram.ES002",
  "kind": "grammar",
  "form": "articles el/la/los/las, un/una/unos/unas; el + stressed a- (el agua, las aguas)",
  "meaning": "definite and indefinite articles",
  "examplePattern": "El agua está fría y las aguas son claras.",
  "commonError": "[EN] omits articles with generic nouns (*agua es vida); [all] *la agua",
  "contrastNote": "vs zero article: como pan (mass nouns) — FR<->ES (optional module, default off): no partitive du/de la; zero article for mass nouns (como pan)",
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
  "unitId": "es.gram.ES003",
  "kind": "grammar",
  "form": "adjective agreement and default post-noun position (una casa grande)",
  "meaning": "adjective agreement and position",
  "examplePattern": "Vivo en una casa grande y bonita.",
  "commonError": "[EN/DE] puts adjectives before the noun (*una grande casa for 'a big house')",
  "contrastNote": "vs gran casa: pre-noun position changes meaning — FR<->ES (optional module, default off): like FR; meaning-changing positions less than FR",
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
  "unitId": "es.gram.ES005",
  "kind": "grammar",
  "form": "unstressed possessives mi/tu/su/nuestro/vuestro (agree with the noun, su = ambiguous)",
  "meaning": "unstressed possessives",
  "examplePattern": "Mi hermana vive con su novio.",
  "commonError": "[EN] chooses su by the owner's gender only; [all] *mis hermana",
  "contrastNote": "vs su ambiguity: his/her/your/their — FR<->ES (optional module, default off): su = son/sa/leur/votre; vuestro for vosotros",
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
  "unitId": "es.gram.ES004",
  "kind": "grammar",
  "form": "demonstratives este/ese/aquel (three-way)",
  "meaning": "three-way demonstratives",
  "examplePattern": "Este libro es mío, ese es tuyo y aquel es de Ana.",
  "commonError": "[EN/DE] uses only este/ese, never aquel",
  "contrastNote": "vs ese/aquel: near listener vs far from both — FR<->ES (optional module, default off): FR has two (ce/ce…là): ese vs aquel is new",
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
  "unitId": "es.gram.ES006",
  "kind": "grammar",
  "form": "contractions al/del; article use with days, body parts, languages; no article before professions",
  "meaning": "contractions; articles with days, body parts, languages",
  "examplePattern": "El lunes voy al médico porque me duele la cabeza.",
  "commonError": "[EN] *en lunes, *mi cabeza duele; [all] *soy un médico",
  "contrastNote": "vs possessive: body parts take the article — FR<->ES (optional module, default off): like FR au/du; no article: soy médico",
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
  "unitId": "es.gram.ES007",
  "kind": "grammar",
  "form": "quantifiers mucho/poco/bastante/demasiado/todo/cada/otro (invariable before adjectives)",
  "meaning": "quantifiers",
  "examplePattern": "Tengo muchos amigos pero poco tiempo.",
  "commonError": "[EN/DE] leaves mucho invariable before nouns (*mucho personas)",
  "contrastNote": "vs muy: muy + adjective, mucho + noun/verb — FR<->ES (optional module, default off): beaucoup de → mucho/a; mucho agrees with noun",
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
  "unitId": "es.gram.ES008",
  "kind": "grammar",
  "form": "apocope: un, algún, ningún, buen, mal, primer, tercer, gran, san, cien",
  "meaning": "shortened forms before nouns",
  "examplePattern": "Es un buen amigo y el primer día fue un gran éxito.",
  "commonError": "[all] *un bueno amigo, *el primero día",
  "contrastNote": "vs gran/grande: before noun = great — FR<->ES (optional module, default off): FR no apocope; gran vs grande",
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
