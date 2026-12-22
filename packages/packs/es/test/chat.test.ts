import { describe, expect, it } from 'vitest';
import { ChatEngine, type ChatProbe, checkChat } from '@lw/core/tutor';
import { packChatSchema } from '@lw/core/tutor-schema';
import { seededRng } from '@lw/core';
import { pack } from '../src/index';

const PROBES: ChatProbe[] = [
  ['Hola', 'greet'], ['Buenas tardes', 'greet'], ['Buenos días', 'greet'],
  ['Me llamo Pedro', 'name'], ['Soy Ana y vivo en Berlín', 'name'], ['Vivo en Madrid', 'place'], ['Mi nombre es Laura', 'name'],
  ['Me gusta la música', 'react'], ['Me encanta el fútbol', 'react'], ['No me gusta el café', 'react'], ['Odio el frío', 'react'],
  ['Mañana voy a comer paella', 'react'], ['Ayer vi una película', 'react'], ['Tengo un perro', 'react'], ['Mi madre trabaja en un banco', 'react'],
  ['Estoy cansado', 'feel'], ['Estoy muy bien', 'feel'], ['Estoy triste', ['feel', 'care']], ['Estoy contenta', 'feel'],
  ['Gracias', 'thanks'], ['Muchas gracias', 'thanks'],
  ['¿Cómo te llamas?', 'answer'], ['¿Cuántos años tienes?', 'answer'], ['¿Dónde vives?', 'answer'], ['¿De dónde eres?', 'answer'], ['¿Tienes hermanos?', 'answer'],
  ['¿Y tú?', 'answer'],
  ['Tengo una buena noticia', 'meaning'], ['Perdón', 'meaning'], ['Más despacio, por favor', 'meaning'], ['Espera un momento', 'meaning'], ['¡Qué bien!', ['meaning', 'feel']],
  ['No entiendo', ['feel', 'meaning', 'unclear', 'deflect']], ['No sé', ['yesno', 'deflect']],
  ['Sí', 'yesno'], ['No', 'yesno'],
  ['asdf qwerty', 'unclear'], ['xyz', 'unclear'], ['¿Cuál es la capital de Mongolia?', ['deflect', 'unclear']],
  ['Adiós', 'bye'], ['Hasta luego', 'bye'],
];

describe('es chat data', () => {
  it('matches the schema and the data checks', async () => {
    const data = await pack.chat!.load();
    expect(packChatSchema.safeParse(data).success).toBe(true);
    expect(checkChat(data, pack.text, ['en', 'de', 'zh'])).toEqual([]);
  }, 30000);
  it('is the pack story guide (Carmen)', async () => {
    const data = await pack.chat!.load();
    expect(data.persona.id).toBe('es.guide.carmen');
    expect(data.persona.name).toBe('Carmen');
  });
  it('reacts to at least 85 % of the 40+ probe lines in the expected way', async () => {
    const data = await pack.chat!.load();
    let fit = 0;
    const miss: string[] = [];
    for (const [line, want] of PROBES) {
      const e = new ChatEngine(data, pack.text, seededRng(3));
      e.say();
      const r = e.hear(line);
      const kind = r.kind === 'said' ? r.turn.kind : 'x';
      if ((Array.isArray(want) ? want : [want]).includes(kind as never)) fit++;
      else miss.push(`${line} -> ${kind}`);
    }
    console.log(`es probes fit ${fit}/${PROBES.length}`, miss.join('; '));
    expect(PROBES.length).toBeGreaterThanOrEqual(40);
    expect(fit / PROBES.length).toBeGreaterThanOrEqual(0.85);
  });
  it('runs ten-turn sample chats without a repeat or a dead end', async () => {
    const data = await pack.chat!.load();
    const chats = [
      ['Hola', 'Me llamo Pedro y vivo en Berlín', 'Me gusta el fútbol', '¿Y tú?', 'Mañana voy a comer paella', 'Estoy cansado', 'Tengo un perro', 'Gracias', 'No me gusta el frío', 'Adiós'],
      ['Buenos días', 'Soy Ana', 'Me encanta la música', 'Ayer fui a un concierto', '¿Dónde vives?', 'Tengo una buena noticia', 'Me gusta viajar', 'asdf', 'Quiero comer pizza', 'Hasta luego'],
      ['Hola', 'Estoy contenta', 'No me gusta el trabajo', 'Mi madre cocina bien', '¿Cuántos años tienes?', 'Perdón', 'Mañana voy al mercado', 'Me gusta el té', '¿Y tú?', 'Adiós'],
    ];
    for (const c of chats) {
      const e = new ChatEngine(data, pack.text, seededRng(11));
      const said = new Set(e.say().map((l) => l.text));
      for (const l of c) {
        const r = e.hear(l);
        if (r.kind !== 'said') continue;
        for (const x of r.turn.lines) {
          expect(said.has(x.text), `repeat: ${x.text}`).toBe(false);
          said.add(x.text);
        }
        if (!r.turn.ended) expect(r.turn.lines.at(-1)!.text).toMatch(/[?？]$/);
      }
    }
  });
});
