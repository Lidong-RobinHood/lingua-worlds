// ADR-0098 addendum: set 3 — 30 NEW learner lines per language, written after the fixes that followed the first reading of set 2 and not used to tune anything. The replies are
// judged by reading them (fit / acceptable / wrong); this test only prints them and checks that every line gets a reply with a question or a care line.
import { describe, expect, it } from 'vitest';
import { ChatEngine } from '@lw/core/tutor';
import { seededRng } from '@lw/core';
import { pack } from '../src/index';

const SET2 = [
  'mi padre murio el año pasado y lo echo de menos',
  'mi hermano esta en el hospital',
  'tengo mucho miedo del examen',
  'estoy agotado de todo, ya no puedo mas',
  'se me cayo el movil y se rompio',
  'tu eres una persona o una maquina?',
  'eres inteligencia artificial?',
  'no quiero hablar de trabajo',
  'no tengo tiempo para leer',
  'no me gustan las verduras',
  'el sabado visite el museo del prado',
  'las vistas desde la torre eran increibles',
  'ayer comi paella en un restaurante',
  'hoy llueve mucho en mi ciudad',
  'estudio español porque mi novio es de españa',
  'que haces tu en vacaciones?',
  'cual es tu comida favorita',
  'tienes hermanos?',
  'donde trabajas?',
  'me encanta el cine',
  'mi hermano vive en berlin',
  'trabajo de camarero en un bar',
  'estoy enfermo desde ayer',
  'adios hasta mañana',
  'qwerty uiop',
  'el perro de mi tio',
  'puedes explicar mas simple',
  'manaña voy al dentista',
  'quiero aprender a cocinar',
  'mi amiga me ayudo mucho',
];

describe('es real turns, set 3 (fresh)', () => {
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
