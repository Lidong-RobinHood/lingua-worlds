// ADR-0092 (Fable pass 2, item 13; WCAG 2.5.3 label in name, axe `label-content-name-mismatch`): every compact tool pill
// and the "not sure" button show a short word and carry a longer accessible name — that name must START with the
// visible word in every app language, so voice control ("tap Teile") and screen readers agree with what is seen.
import { describe, expect, it } from 'vitest';
import { en } from './en';
import { de } from './de';
import { zh } from './zh';
import { speechEn } from './speech';
import { speechDe } from './speech.de';
import { speechZh } from './speech.zh';

/** [visible short word, accessible name] — the pairs of ToolPill / CheckRow in the lesson cards. */
const PAIRS = [
  ['pieces.typeShort', 'pieces.typeInstead'],
  ['pieces.piecesShort', 'pieces.usePieces'],
  ['pretest.dontKnowShort', 'pretest.dontKnow'],
  ['quiet.listenShort', 'quiet.listen'],
  ['quiet.speakShort', 'quiet.speak'],
  ['session.notSureShort', 'session.checkUnsure'],
  ['floor.showText', 'floor.showText'],
] as const;
const SPEECH = [['speak.cantSpeakShort', 'speak.cantSpeak']] as const;

describe.each([
  ['en', en, speechEn],
  ['de', de, speechDe],
  ['zh', zh, speechZh],
] as const)('%s: pill names start with their visible word', (_l, cat, speech) => {
  it.each(PAIRS)('%s → %s', (short, name) => {
    expect(cat[name].toLocaleLowerCase().startsWith(cat[short].toLocaleLowerCase()), `"${cat[name]}" / "${cat[short]}"`).toBe(true);
  });
  it.each(SPEECH)('%s → %s', (short, name) => {
    expect(speech[name].toLocaleLowerCase().startsWith(speech[short].toLocaleLowerCase()), `"${speech[name]}" / "${speech[short]}"`).toBe(true);
  });
});
