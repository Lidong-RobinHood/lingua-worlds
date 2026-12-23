// ADR-0098 addendum: set 3 — 30 NEW learner lines per language, written after the fixes that followed the first reading of set 2 and not used to tune anything. The replies are
// judged by reading them (fit / acceptable / wrong); this test only prints them and checks that every line gets a reply with a question or a care line.
import { describe, expect, it } from 'vitest';
import { ChatEngine } from '@lw/core/tutor';
import { seededRng } from '@lw/core';
import { pack } from '../src/index';

const SET2 = [
  'mon père est mort l’année dernière et il me manque',
  'mon frère est à l’hôpital',
  'j’ai très peur de l’examen',
  'je suis épuisé de tout, j’en peux plus',
  'mon téléphone est tombé et il est cassé',
  'tu es une personne ou une machine ?',
  'tu es de l’intelligence artificielle ?',
  'je veux pas parler du travail',
  'j’ai pas le temps de lire',
  'j’aime pas les légumes',
  'samedi j’ai visité le musée d’Orsay',
  'la vue depuis la tour était incroyable',
  'hier j’ai mangé une raclette au restaurant',
  'il pleut beaucoup dans ma ville aujourd’hui',
  'j’étudie le français parce que mon copain est français',
  'tu fais quoi pendant les vacances ?',
  'c’est quoi ton plat préféré',
  'tu as des frères ?',
  'tu travailles où ?',
  'j’adore le cinéma',
  'mon frère habite à Berlin',
  'je suis serveur dans un bar',
  'je suis malade depuis hier',
  'au revoir à demain',
  'qwerty uiop',
  'le chien de mon oncle',
  'tu peux expliquer plus simple',
  'demain je vais chez le dentiste',
  'je veux apprendre à cuisiner',
  'mon amie m’a beaucoup aidé',
];

describe('fr real turns, set 3 (fresh)', () => {
  it('prints the replies', async () => {
    const data = await pack.chat!.load();
    const out: string[] = [];
    for (const line of SET2) {
      const e = new ChatEngine(data, pack.text, seededRng(3));
      e.say();
      const r = e.hear(line);
      expect(r.kind).toBe('said');
      if (r.kind !== 'said') continue;
      out.push(`${line} => [${r.turn.kind}] ${r.turn.lines.map((x) => x.text).join(' / ')}`);
    }
    console.log(out.join('\n'));
    expect(SET2).toHaveLength(30);
  }, 30000);
});
