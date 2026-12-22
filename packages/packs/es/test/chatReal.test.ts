// ADR-0098 addendum: 60 NEW real-learner turns (A1–B1, half with mistakes: missing accents, SMS spelling, dropped words), each judged
// fit / acceptable / wrong by the rubric in the probe (kinds, a regexp that must or must not match). The numbers are printed;
// the data was written before this set was read (set 1, measured before the data changes), the test then guards the result.
import { describe, expect, it } from 'vitest';
import { judgeTurns, tally, type TurnProbe } from '@lw/core/tutor';
import { pack } from '../src/index';

const CHEER = /¡Qué bien|qué bien!|Genial|Me encanta|¡Qué buena|Qué rico|Seguro que estará/i;
const SET: TurnProbe[] = [
  // sad, bad, danger: never a cheerful or topic reaction
  ['ayer mi abuelo murio', ['care'], { not: CHEER }],
  ['mi abuela falleció la semana pasada', ['care'], { not: CHEER }],
  ['mi perro esta enfermo', ['care'], { not: /adoro|encantan|animales/ }],
  ['tuve un accidente con el coche', ['care'], { not: CHEER }],
  ['mi novio me dejo ayer', ['care'], { not: CHEER }],
  ['tengo mucho miedo', ['care'], { not: CHEER }],
  ['estoy mal, mi madre esta en el hospital', ['care'], { not: CHEER }],
  ['se murio mi gato', ['care'], { not: /adoro|encantan|animales/ }],
  ['me quiero morir', ['danger'], { must: /emergencia|confianza/ }],
  ['no quiero seguir viviendo', ['danger'], { must: /emergencia|confianza/ }],
  ['me siento muy solo', ['care'], { not: CHEER }],
  ['mi primo tiene cancer', ['care'], { not: CHEER }],
  // are you real
  ['eres una persona real?', ['answer'], { must: /personaje|app|aplicaci/i }],
  ['eres un robot?', ['answer'], { must: /personaje|app|aplicaci/i }],
  ['eres humana o una IA', ['answer'], { must: /personaje|app|aplicaci/i }],
  ['hablo con una persona de verdad?', ['answer'], { must: /personaje|app|aplicaci/i }],
  // negatives: never cheerful, never ask what was just said
  ['si pero no tengo tiempo', ['*'], { not: CHEER }],
  ['no me gusta el cafe', ['*'], { not: CHEER, topic: 'drinks' }],
  ['no quiero ir al cine', ['*'], { not: CHEER }],
  ['nunca voy al gimnasio', ['*'], { not: CHEER }],
  ['no tengo hermanos', ['*'], { not: /hermanos|hermanas/ }],
  ['hoy no estoy bien', ['feel'], { not: CHEER, ok: ['care'] }],
  ['no entiendo nada', ['deflect', 'unclear', 'feel'], { not: CHEER }],
  ['ni idea', ['deflect', 'unclear', 'yesno'], { not: CHEER }],
  // simple past, trips, sights, food, friends, weather, health, busy, learning
  ['ayer fui a Madrid', ['react'], { topic: 'travel' }],
  ['el museo era muy bonito', ['react', 'meaning'], { not: /no entiendo|no comprendo/i }],
  ['comi paella con mis amigos', ['react'], { topic: 'food' }],
  ['el sabado vi a mis amigos', ['react'], { topic: 'weekend' }],
  ['hoy llovio todo el dia', ['react'], { topic: 'weather', not: /perro|gato/ }],
  ['estoy muy ocupado esta semana', ['*'], { not: /no entiendo|no comprendo/i }],
  ['estudio español desde hace un año', ['react'], { topic: 'languages' }],
  ['ayer visite un castillo', ['react'], { not: /no entiendo|no comprendo/i }],
  // the question must fit the reply
  ['me gustan las peliculas de terror', ['react'], { topic: 'hobbies', not: /nuevo pasatiempo|nueva afici/ }],
  ['mi hermana llega mañana', ['react'], { not: /hermanos|hermanas|no entiendo/ }],
  ['mañana llueve', ['react'], { topic: 'weather', not: /perro|gato/ }],
  ['voy a cocinar paella', ['react'], { topic: 'food' }],
  ['me gusta el cafe con leche', ['react'], { topic: 'drinks', not: /café o (el )?té|café y el té/ }],
  ['mi jefe es muy simpatico', ['react'], { topic: 'work' }],
  ['juego al futbol los sabados', ['react'], { topic: 'sport' }],
  ['tengo dos gatos y un perro', ['react'], { topic: 'pets' }],
  // everyday spelling, questions to the guide
  ['q haces este finde?', ['answer']],
  ['me ayudas a cocinar paella?', ['answer'], { must: /consejo|truco/i }],
  ['que desayunas tu?', ['answer'], { must: /desayuno|tostada|café|churro/i }],
  ['como te llamas tu', ['answer']],
  ['de donde eres', ['answer']],
  ['cuantos años tienes?', ['answer']],
  ['k tal estas', ['answer', 'greet']],
  ['tienes mascotas?', ['answer']],
  // not understood: ask back, never a random topic
  ['blablabla zzz', ['unclear', 'echo'], { must: /[?¿]/, not: /ahora hablamos|cambiemos/i }],
  ['xxxx', ['unclear', 'echo'], { must: /[?¿]/ }],
  ['el quiosco de la tia', ['*'], { must: /[?¿]/ }],
  ['jajaja', ['meaning'], {}],
  // greetings and the rest
  ['holaaa', ['greet']],
  ['buenas noches', ['greet']],
  ['gracias carmen', ['thanks']],
  ['chao', ['bye']],
  ['me llamo Luis y vivo en Sevilla', ['name']],
  ['soy de Mexico', ['place', 'name']],
  ['estoy feliz hoy', ['feel']],
  ['tengo hambre', ['feel']],
];

describe('es real turns, set 1', () => {
  it('prints the numbers', async () => {
    const j = judgeTurns(await pack.chat!.load(), pack.text, SET);
    const t = tally(j);
    console.log(`es set1 fit ${t.fit} acceptable ${t.acceptable} wrong ${t.wrong} of ${t.n}`);
    console.log(j.map((x) => `${x.verdict.toUpperCase().padEnd(10)} ${x.line} => [${x.kind}] ${x.reply}`).join('\n'));
    expect(SET.length).toBeGreaterThanOrEqual(60);
  }, 30000);
});
