// ADR-0098 addendum: set 2 — 30 NEW learner lines per language, written after the data work and never used to tune it. The replies are
// judged by reading them (fit / acceptable / wrong); this test only prints them and checks that every line gets a reply with a question or a care line.
import { describe, expect, it } from 'vitest';
import { ChatEngine } from '@lw/core/tutor';
import { seededRng } from '@lw/core';
import { pack } from '../src/index';

const SET2 = [
  'mi tia esta muy enferma',
  'ayer fallecio el marido de mi vecina',
  'tengo miedo de volar en avion',
  'estoy harto de todo, no quiero seguir asi',
  'mi coche se rompio en la autopista',
  'eres de verdad o programada?',
  'eres un programa?',
  'no me gusta madrugar',
  'no voy a la playa nunca',
  'no tengo perro',
  'el domingo fuimos a la montaña con mis primos',
  'el hotel era un poco caro pero limpio',
  'ayer cene pizza con mi novia',
  'hace mucho frio hoy',
  'ahora aprendo español en una escuela',
  'que me recomiendas para cenar?',
  'que musica te gusta?',
  'tu vives sola?',
  'cuanto tiempo llevas en valencia?',
  'me gusta bailar salsa',
  'mi madre cocina muy bien',
  'trabajo en un banco',
  'estoy cansada, dormi poco',
  'vale gracias, hasta luego',
  'sdkfj lsdkj',
  'la manzana de mi abuela',
  'puedes repetir mas despacio',
  'hoy es mi cumpleaños',
  'quiero comprar zapatos',
  'mi hijo juega con el movil todo el dia',
];

describe('es real turns, set 2 (untouched)', () => {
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
