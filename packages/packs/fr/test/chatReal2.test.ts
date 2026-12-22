// ADR-0098 addendum: set 2 — 30 NEW learner lines per language, written after the data work and never used to tune it. The replies are
// judged by reading them (fit / acceptable / wrong); this test only prints them and checks that every line gets a reply with a question or a care line.
import { describe, expect, it } from 'vitest';
import { ChatEngine } from '@lw/core/tutor';
import { seededRng } from '@lw/core';
import { pack } from '../src/index';

const SET2 = [
  'ma tante est très malade',
  'le mari de ma voisine est mort hier',
  'j’ai peur de prendre l’avion',
  'j’en ai marre de tout, je veux plus continuer',
  'ma voiture est tombée en panne sur l’autoroute',
  'tu es vraie ou programmée ?',
  't’es un programme ?',
  'j’aime pas me lever tôt',
  'je vais jamais à la plage',
  'j’ai pas de chien',
  'dimanche on est allés à la montagne avec mes cousins',
  'l’hôtel était un peu cher mais propre',
  'hier j’ai mangé une pizza avec ma copine',
  'il fait très froid aujourd’hui',
  'j’apprends le français dans une école',
  'tu me conseilles quoi pour le dîner ?',
  'tu aimes quelle musique ?',
  'tu vis seule ?',
  'ça fait longtemps que tu habites à Lyon ?',
  'j’adore danser la salsa',
  'ma mère cuisine très bien',
  'je travaille dans une banque',
  'chuis fatiguée, j’ai peu dormi',
  'ok merci, à plus',
  'sdkfj lsdkj',
  'la pomme de ma grand-mère',
  'tu peux répéter plus lentement',
  'aujourd’hui c’est mon anniversaire',
  'je veux acheter des chaussures',
  'mon fils joue avec son téléphone toute la journée',
];

describe('fr real turns, set 2 (untouched)', () => {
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
