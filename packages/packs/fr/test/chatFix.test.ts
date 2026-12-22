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

describe('fr wrong replies of the first reading', () => {
  it('instrument is not the language topic', async () => {
    const { last } = await talk('ça fait trois ans que j’apprends la guitare');
    expect(last).toMatch(/musique/);
    expect(last).not.toMatch(/langue/);
  });
  it('living with someone is not asked again', async () => {
    const { last } = await talk('j’habite avec mon copain');
    expect(last).not.toMatch(/avec qui/);
  });
  it('food tip in the own city', async () => {
    const { last } = await talk('tu connais un bon resto à Lyon ?');
    expect(last).toMatch(/bouchon/);
  });
  it('sights tip', async () => {
    const { last } = await talk('que me conseilles-tu de voir à Lyon ?');
    expect(last).toMatch(/Vieux Lyon/);
  });
  it('a secret is answered honestly', async () => {
    const { last } = await talk('je peux te dire un secret ?');
    expect(last).toMatch(/personnage de cette appli/);
  });
  it('other people: only with you, nothing is sent', async () => {
    const { last } = await talk('tu parles avec d’autres personnes ?');
    expect(last).toMatch(/qu’avec toi/);
  });
  it('missed bus', async () => {
    const { last } = await talk('j’ai raté mon bus');
    expect(last).toMatch(/galère/);
    expect(last).not.toMatch(/carnet/);
  });
  it('noisy neighbours', async () => {
    const { last } = await talk('ils font trop de bruit la nuit');
    expect(last).toMatch(/bruit/);
  });
  it('the model engine says honestly where the words go', async () => {
    const d = await pack.chat!.load();
    const e = new ChatEngine(d, pack.text, seededRng(3));
    e.say();
    const r = e.hear('tu parles avec d’autres personnes ?', true);
    expect(r.kind === 'said' && r.turn.lines[0]!.text).toBe(d.general.othersModel[0]!.text);
  });
});
