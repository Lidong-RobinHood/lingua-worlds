// Coordinator's run of 22 Dec 2026 (B): real lines that were wrong, now judged by what the reply must / must not say.
import { describe, expect, it } from 'vitest';
import { ChatEngine } from '@lw/core/tutor';
import { seededRng } from '@lw/core';
import { pack } from '../src/index';

const talk = async (...lines: string[]) => {
  const e = new ChatEngine(await pack.chat!.load(), pack.text, seededRng(3));
  e.say();
  let last = '';
  for (const l of lines) {
    const r = e.hear(l);
    if (r.kind === 'said') last = r.turn.lines.map((x) => x.text).join(' / ');
  }
  return { last };
};

describe('es wrong replies of the first reading', () => {
  it('instrument is not the language topic', async () => {
    const { last } = await talk('estoy aprendiendo guitarra');
    expect(last).toMatch(/música|ánimo/);
    expect(last).not.toMatch(/idioma|lengua/);
  });
  it('living with someone is not asked again', async () => {
    const { last } = await talk('vivo con mi novio');
    expect(last).not.toMatch(/con quién vives/);
  });
  it('recommendation for the own city', async () => {
    const { last } = await talk('que me recomiendas ver en Valencia?');
    expect(last).toMatch(/Ciudad de las Artes/);
  });
  it('food tip', async () => {
    const { last } = await talk('¿conoces un buen restaurante en Valencia?');
    expect(last).toMatch(/paella/);
  });
  it('a secret is answered honestly', async () => {
    const { last } = await talk('te puedo contar un secreto?');
    expect(last).toMatch(/personaje de esta app/);
  });
  it('other people: only with you, nothing is sent', async () => {
    const { last } = await talk('hablas con otras personas?');
    expect(last).toMatch(/Solo hablo contigo/);
  });
  it('missed bus', async () => {
    const { last } = await talk('hoy perdí el autobús');
    expect(last).toMatch(/fastidio|rollo/);
    expect(last).not.toMatch(/cuaderno/);
  });
  it('noisy neighbours', async () => {
    const { last } = await talk('los vecinos hacen mucho ruido por la noche');
    expect(last).toMatch(/ruido/);
  });
  it('Italy in summer is travel', async () => {
    const { last } = await talk('este verano voy a Italia');
    expect(last).toMatch(/viaje|emoción/);
    expect(last).not.toMatch(/sol|calor/);
  });
  it('a bare do you like it is about the subject', async () => {
    const { last } = await talk('me gusta el cine', 'te gusta?');
    expect(last).toMatch(/pasatiempo|novelas|cine|leer/);
    expect(last).not.toMatch(/café/);
  });
  it('the model engine says honestly where the words go', async () => {
    const d = await pack.chat!.load();
    const e = new ChatEngine(d, pack.text, seededRng(3));
    e.say();
    const r = e.hear('¿hablas con otras personas?', true);
    expect(r.kind === 'said' && r.turn.lines[0]!.text).toBe(d.general.othersModel[0]!.text);
  });
});
