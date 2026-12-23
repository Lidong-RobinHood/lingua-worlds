import { describe, expect, it } from 'vitest';
import { ChatEngine, type ChatProbe, checkChat } from '@lw/core/tutor';
import { packChatSchema } from '@lw/core/tutor-schema';
import { seededRng } from '@lw/core';
import { pack } from '../src/index';

const PROBES: ChatProbe[] = [
  ['Bonjour', 'greet'], ['Bonsoir', 'greet'], ['Salut', 'greet'],
  ['Je m’appelle Paul', 'name'], ['Moi, c’est Marie', 'name'], ['J’habite à Lyon', 'place'], ['Je suis Julien et j’habite à Berlin', 'name'],
  ['J’aime la musique', 'react'], ['J’adore le football', 'react'], ['Je n’aime pas le café', 'react'], ['Je déteste le froid', 'react'],
  ['Demain je vais manger une pizza', 'react'], ['Hier j’ai vu un film', 'react'], ['J’ai un chien', 'react'], ['Ma mère travaille dans une banque', 'react'],
  ['Je suis fatigué', 'feel'], ['Je vais très bien', 'feel'], ['Je suis triste', ['feel', 'care']], ['Je suis content', 'feel'],
  ['Merci', 'thanks'], ['Merci beaucoup', 'thanks'],
  ['Comment tu t’appelles ?', 'answer'], ['Quel âge as-tu ?', 'answer'], ['Où habites-tu ?', 'answer'], ['D’où viens-tu ?', 'answer'], ['Tu as des frères et sœurs ?', 'answer'],
  ['Et toi ?', 'answer'],
  ['J’ai une bonne nouvelle', 'meaning'], ['Pardon', 'meaning'], ['Plus lentement, s’il te plaît', 'meaning'], ['Attends un moment', 'meaning'], ['Quelle chance !', ['meaning', 'feel']],
  ['Je ne comprends pas', ['feel', 'meaning', 'unclear', 'deflect']], ['Je ne sais pas', ['yesno', 'deflect']],
  ['Oui', 'yesno'], ['Non', 'yesno'],
  ['asdf qwerty', 'unclear'], ['xyz', 'unclear'], ['Quelle est la capitale de la Mongolie ?', ['deflect', 'unclear']],
  ['Au revoir', 'bye'], ['À bientôt', 'bye'],
];

describe('fr chat data', () => {
  it('matches the schema and the data checks', async () => {
    const data = await pack.chat!.load();
    expect(packChatSchema.safeParse(data).success).toBe(true);
    expect(checkChat(data, pack.text, ['en', 'de', 'zh'])).toEqual([]);
  }, 30000);
  it('is the pack story guide (Margaux)', async () => {
    const data = await pack.chat!.load();
    expect(data.persona.id).toBe('fr.guide.margaux');
    expect(data.persona.name).toBe('Margaux');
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
    console.log(`fr probes fit ${fit}/${PROBES.length}`, miss.join('; '));
    expect(PROBES.length).toBeGreaterThanOrEqual(40);
    expect(fit / PROBES.length).toBeGreaterThanOrEqual(0.85);
  });
  it('runs ten-turn sample chats without a repeat or a dead end', async () => {
    const data = await pack.chat!.load();
    const chats = [["Bonjour", "Je m’appelle Paul et j’habite à Lyon", "J’aime le football", "Et toi ?", "Demain je vais manger une pizza", "Je suis fatigué", "J’ai un chien", "Merci", "Je n’aime pas le froid", "Au revoir"], ["Bonsoir", "Moi, c’est Marie", "J’adore la musique", "Hier je suis allée à un concert", "Où habites-tu ?", "J’ai une bonne nouvelle", "J’aime voyager", "asdf", "Je veux manger une pizza", "À bientôt"], ["Salut", "Je suis content", "Je n’aime pas le travail", "Ma mère cuisine bien", "Quel âge as-tu ?", "Pardon", "Demain je vais au marché", "J’aime le thé", "Et toi ?", "Au revoir"]];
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
