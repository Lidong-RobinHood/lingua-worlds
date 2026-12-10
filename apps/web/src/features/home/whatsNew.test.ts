// ADR-0075: "What's new" shows after an update only — never on a first install, never twice.
import { describe, expect, it } from 'vitest';
import { RELEASES, releaseToShow } from './whatsNew';
import { en } from '../../i18n/en';

const rel = [{ id: 'b', lines: 2 }, { id: 'a', lines: 1 }];
describe('releaseToShow', () => {
  it('shows the newest release once to someone who saw an older one', () => {
    expect(releaseToShow('a', rel)?.id).toBe('b');
    expect(releaseToShow('b', rel)).toBeUndefined();
  });
  it('shows nothing on a first install', () => expect(releaseToShow(undefined, rel)).toBeUndefined());
  it('every line of every release has an English string', () => {
    for (const r of RELEASES) for (let i = 1; i <= r.lines; i++) expect((en as Record<string, string>)[`whatsNew.${r.id}.${i}`]).toBeTruthy();
  });
});
