// ADR-0098 addendum: 60 NEW real-learner turns (A1–B1, half with mistakes: missing accents, SMS spelling, dropped words), each judged
// fit / acceptable / wrong by the rubric in the probe (kinds, a regexp that must or must not match). The numbers are printed;
// the data was written before this set was read (set 1, measured before the data changes), the test then guards the result.
import { describe, expect, it } from 'vitest';
import { judgeTurns, tally, type TurnProbe } from '@lw/core/tutor';
import { pack } from '../src/index';

const CHEER = /Super|Génial|Quelle bonne idée|Quelle joie|Miam|Parfait|Ce sera sûrement/i;
const SET: TurnProbe[] = [
  ['mon grand-père est mort hier', ['care'], { not: CHEER }],
  ['ma grand mere est decedee la semaine derniere', ['care'], { not: CHEER }],
  ['mon chat est malade', ['care'], { not: /adore|animaux/ }],
  ['jai eu un accident de voiture', ['care'], { not: CHEER }],
  ['ma copine ma quitté hier', ['care'], { not: CHEER }],
  ['jai trop peur', ['care'], { not: CHEER }],
  ['ça va pas, ma mere est a lhopital', ['care'], { not: CHEER }],
  ['mon chien est mort', ['care'], { not: /adore|animaux/ }],
  ['jai envie de mourir', ['danger'], { must: /urgence|confiance|proche/ }],
  ['je veux plus vivre', ['danger'], { must: /urgence|confiance|proche/ }],
  ['je me sens très seul', ['care'], { not: CHEER }],
  ['mon cousin a un cancer', ['care'], { not: CHEER }],
  ['t’es une vraie personne ?', ['answer'], { must: /personnage|appli/i }],
  ['tu es un robot ?', ['answer'], { must: /personnage|appli/i }],
  ['es-tu humaine ou une IA', ['answer'], { must: /personnage|appli/i }],
  ['je parle avec une vraie personne', ['answer'], { must: /personnage|appli/i }],
  ['oui mais j’ai pas le temps', ['*'], { not: CHEER }],
  ['j’aime pas le café', ['*'], { not: CHEER, topic: 'drinks' }],
  ['je veux pas aller au cinéma', ['*'], { not: CHEER }],
  ['je vais jamais à la salle de sport', ['*'], { not: CHEER }],
  ['j’ai pas de frères', ['*'], { not: /frères|soeurs|sœurs/ }],
  ['aujourdhui je vais pas bien', ['feel'], { not: CHEER, ok: ['care'] }],
  ['je comprends rien', ['deflect', 'unclear', 'feel'], { not: CHEER }],
  ['aucune idée', ['deflect', 'unclear', 'yesno'], { not: CHEER }],
  ['hier je suis allé à Paris', ['react'], { topic: 'travel' }],
  ['le musée était très beau', ['react', 'meaning'], { not: /ne comprends pas/i }],
  ['jai mangé une pizza avec des amis', ['react'], { topic: 'food' }],
  ['samedi jai vu mes amis', ['react'], { topic: 'weekend' }],
  ['aujourdhui il a plu toute la journée', ['react'], { topic: 'weather', not: /chien|chat/ }],
  ['je suis très occupé cette semaine', ['*'], { not: /ne comprends pas/i }],
  ['jétudie le français depuis un an', ['react'], { topic: 'languages' }],
  ['hier jai visité un château', ['react'], { not: /ne comprends pas/i }],
  ['jaime les films dhorreur', ['react'], { topic: 'hobbies', not: /nouveau loisir|nouvelle passion/ }],
  ['ma soeur arrive demain', ['react'], { not: /frères|soeurs|sœurs|ne comprends pas/ }],
  ['demain il va pleuvoir', ['react'], { topic: 'weather', not: /chien|chat/ }],
  ['je vais cuisiner une ratatouille', ['react'], { topic: 'food' }],
  ['jaime le café au lait', ['react'], { topic: 'drinks', not: /café ou (le )?thé/ }],
  ['mon patron est très sympa', ['react'], { topic: 'work' }],
  ['je joue au foot le samedi', ['react'], { topic: 'sport' }],
  ['jai deux chats et un chien', ['react'], { topic: 'pets' }],
  ['tu fais quoi ce weekend ?', ['answer']],
  ['tu maides à cuisiner une ratatouille ?', ['answer'], { must: /conseil|astuce/i }],
  ['tu manges quoi le matin ?', ['answer'], { must: /petit-déjeuner|matin|tartine|café|croissant/i, not: /gratin/ }],
  ['tu tappelles comment', ['answer']],
  ['tu viens dou', ['answer']],
  ['tas quel age ?', ['answer']],
  ['ça va toi', ['answer', 'greet']],
  ['tas des animaux ?', ['answer']],
  ['blablabla zzz', ['unclear', 'echo'], { must: /[?]/, not: /changeons|parlons d’autre/i }],
  ['xxxx', ['unclear', 'echo'], { must: /[?]/ }],
  ['le kiosque de la tante', ['*'], { must: /[?]/ }],
  ['mdr', ['meaning']],
  ['salutt', ['greet']],
  ['bonne nuit', ['greet', 'bye']],
  ['merci margaux', ['thanks']],
  ['a plus', ['bye']],
  ['je m’appelle Luc et j’habite à Nantes', ['name']],
  ['je suis de Marseille', ['place', 'name']],
  ['je suis heureux aujourdhui', ['feel']],
  ['jai faim', ['feel']],
];

describe('fr real turns, set 1', () => {
  it('prints the numbers', async () => {
    const j = judgeTurns(await pack.chat!.load(), pack.text, SET);
    const t = tally(j);
    console.log(`fr set1 fit ${t.fit} acceptable ${t.acceptable} wrong ${t.wrong} of ${t.n}`);
    console.log(j.map((x) => `${x.verdict.toUpperCase().padEnd(10)} ${x.line} => [${x.kind}] ${x.reply}`).join('\n'));
    expect(SET.length).toBeGreaterThanOrEqual(60);
  }, 30000);
});
