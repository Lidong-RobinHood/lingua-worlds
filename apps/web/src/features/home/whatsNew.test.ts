// ADR-0075: "What's new" shows after an update only — never on a fresh install, never twice.
import { describe, expect, it } from 'vitest';
import { RELEASES, WHATS_NEW_SEEN, releaseToShow, seenAtCreation } from './whatsNew';
import { en } from '../../i18n/en';

const rel = [{ id: 'b', lines: 2 }, { id: 'a', lines: 1 }];
describe('releaseToShow', () => {
  it('shows the newest release once to someone who saw an older one', () => {
    expect(releaseToShow('a', true, rel)?.id).toBe('b');
    expect(releaseToShow('b', true, rel)).toBeUndefined();
  });
  it('shows nothing on a fresh install', () => expect(releaseToShow(undefined, false, rel)).toBeUndefined());
  it('shows the newest release to a profile used before, even without a seen mark', () => expect(releaseToShow(undefined, true, rel)?.id).toBe('b'));
  it('every line of every release has an English string', () => {
    for (const r of RELEASES) for (let i = 1; i <= r.lines; i++) expect((en as Record<string, string>)[`whatsNew.${r.id}.${i}`]).toBeTruthy();
  });
  it('ADR-0089: a profile made now has already seen the newest release (a new learner never gets the changelog)', () => {
    expect(WHATS_NEW_SEEN).toBe('whatsNewSeen');
    expect(seenAtCreation(rel)).toBe('b');
    expect(releaseToShow(seenAtCreation(rel), true, rel)).toBeUndefined();
    expect(seenAtCreation([])).toBeUndefined();
  });
});
