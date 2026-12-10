// ADR-0077: the script-course QC blocks broken data; assembly maps the sound and adds accepted spellings.
import { describe, expect, it } from 'vitest';
import { assembleCourse, qcCourse, type CourseSrcGroup } from '../src/script/qc.ts';

const c = (char: string, romaji: string, word = char) => ({ char, romaji, mnemonic: { en: 'm', de: 'm' }, word: { text: word, romaji, gloss: { en: 'w', de: 'w' } } });
const g: CourseSrcGroup = { id: 'g1', script: 's', label: { en: 'G', de: 'G' }, chars: [c('X', 'shi'), c('Y', 'ya')] };
const codes = (gs: CourseSrcGroup[]) => qcCourse({ groups: gs, langs: ['en', 'de'], scripts: ['s'] }).map((f) => f.code);

describe('qcCourse (ADR-0077)', () => {
  it('clean data passes', () => expect(codes([g])).toEqual([]));
  it('blocks duplicates, unknown scripts, missing languages and a word without its character', () => {
    expect(codes([g, g])).toEqual(['dup-group', 'dup-char', 'dup-char']);
    expect(codes([{ ...g, script: 'q' }])).toEqual(['script']);
    expect(codes([{ ...g, chars: [{ ...c('X', 'a'), mnemonic: { en: 'm' } }] }])).toEqual(['lang']);
    expect(codes([{ ...g, chars: [c('X', 'a', 'Z')] }])).toEqual(['word']);
  });
  it('maps romaji to the sound and adds the alternatives', () => {
    const out = assembleCourse([g], [{ id: 's', name: { en: 'S' } }], { shi: ['si'] });
    expect(out.groups[0]!.chars[0]).toMatchObject({ char: 'X', sound: 'shi', accept: ['si'], word: { sound: 'shi' } });
    expect(out.groups[0]!.chars[1]).not.toHaveProperty('accept');
  });
});
