// ADR-0056 Journey shell: stamps ("I was there": append-only, keyed by place, never revoked, never mastery), today's
// place, the journal line (the session's verified output) and the voice-note limits.
import { describe, expect, it } from 'vitest';
import { JOURNAL_VOICE, addStamps, base64ToBytes, bytesToBase64, journalId, makeStamp, passport, stampId, todayPlace, tripStops, verifiedLine, voiceNoteAllowed } from '../../src';
import type { OutputAttempt, StampRow } from '../../src';

const stamp = (placeId: string, sessionId: string, ts: number, dayKey: string, profileId = 'p1'): StampRow => makeStamp({ profileId, placeId, sessionId, ts, dayKey });
const places = [{ id: 'xx.place.a' }, { id: 'xx.place.b' }, { id: 'xx.place.c' }];

describe('stamps', () => {
  it('has a stable id per profile, place and session, so awarding twice is the same stamp', () => {
    expect(stampId('p1', 'xx.place.a', 's1')).toBe('stamp:p1:xx.place.a:s1');
    expect(stamp('xx.place.a', 's1', 10, '2026-12-07')).toEqual(stamp('xx.place.a', 's1', 10, '2026-12-07'));
    expect(journalId('p1', 's1')).toBe('journal:p1:s1');
  });

  it('folds into a passport: one entry per place, first and last visit, the number of visits, oldest place first', () => {
    const p = passport([stamp('xx.place.b', 's2', 20, '2026-12-02'), stamp('xx.place.a', 's1', 10, '2026-12-01'), stamp('xx.place.a', 's3', 30, '2026-12-03')]);
    expect(p).toEqual([
      { placeId: 'xx.place.a', firstTs: 10, firstDayKey: '2026-12-01', lastTs: 30, lastDayKey: '2026-12-03', visits: 2 },
      { placeId: 'xx.place.b', firstTs: 20, firstDayKey: '2026-12-02', lastTs: 20, lastDayKey: '2026-12-02', visits: 1 },
    ]);
  });

  it('only ever adds: the same stamp again changes nothing, an older copy is never replaced', () => {
    const a = stamp('xx.place.a', 's1', 10, '2026-12-01');
    const later = { ...a, ts: 99, dayKey: '2026-12-09' };
    expect(addStamps([a], [later])).toEqual([a]);
    expect(addStamps([a], [stamp('xx.place.b', 's2', 20, '2026-12-02')]).map((s) => s.placeId)).toEqual(['xx.place.a', 'xx.place.b']);
    expect(addStamps([], [])).toEqual([]);
  });

  it('keeps profiles apart', () => {
    const p = passport([stamp('xx.place.a', 's1', 10, '2026-12-01'), stamp('xx.place.b', 's2', 20, '2026-12-02', 'p2')].filter((s) => s.profileId === 'p1'));
    expect(p.map((x) => x.placeId)).toEqual(['xx.place.a']);
  });
});

describe('today’s place', () => {
  it('is the first place of the pack before any trip, with no earlier stop', () => {
    expect(todayPlace(places, [], '2026-12-07')).toEqual({ place: places[0], arrived: false });
  });

  it('is the next place not yet visited, coming from the last one stamped', () => {
    const t = todayPlace(places, [stamp('xx.place.a', 's1', 10, '2026-12-06')], '2026-12-07');
    expect(t).toEqual({ place: places[1], arrived: false, fromPlaceId: 'xx.place.a' });
  });

  it('shows "arrived" once a session was finished there today — and stays there for the day', () => {
    const t = todayPlace(places, [stamp('xx.place.a', 's1', 10, '2026-12-06'), stamp('xx.place.b', 's2', 20, '2026-12-07')], '2026-12-07');
    expect(t).toEqual({ place: places[1], arrived: true, fromPlaceId: 'xx.place.a' });
  });

  it('goes back to the place visited longest ago when every place has a stamp (a visit, never a debt)', () => {
    const all = [stamp('xx.place.a', 's1', 10, '2026-12-01'), stamp('xx.place.b', 's2', 20, '2026-12-02'), stamp('xx.place.c', 's3', 30, '2026-12-03'), stamp('xx.place.a', 's4', 40, '2026-12-04')];
    expect(todayPlace(places, all, '2026-12-07')).toEqual({ place: places[1], arrived: false, fromPlaceId: 'xx.place.a' });
  });

  it('works with one place (the first pack data): it is today’s place every day', () => {
    const one = [places[0]!];
    expect(todayPlace(one, [stamp('xx.place.a', 's1', 10, '2026-12-06')], '2026-12-07')).toEqual({ place: one[0], arrived: false, fromPlaceId: 'xx.place.a' });
    expect(todayPlace([], [], '2026-12-07')).toBeUndefined();
  });

  it('ignores stamps of places the pack no longer lists (a stamp is kept, the trip goes on)', () => {
    expect(todayPlace(places, [stamp('xx.place.gone', 's1', 10, '2026-12-06')], '2026-12-07')).toEqual({ place: places[0], arrived: false });
  });
});

describe('the journal line = the session’s verified output', () => {
  const cloze = (response: string, o: Partial<OutputAttempt> = {}): OutputAttempt => ({ text: 'Hoy compro naranjas en el mercado.', blank: [11, 19], response, correct: true, exact: true, format: 'typed', ...o });

  it('puts the learner’s own checked answer back into the sentence', () => {
    expect(verifiedLine([cloze(' naranjas ')])).toEqual({ line: 'Hoy compro naranjas en el mercado.', format: 'typed' });
    expect(verifiedLine([cloze('NARANJAS')])?.line).toBe('Hoy compro NARANJAS en el mercado.');
  });

  it('shows the model sentence when the answer was accepted with a slip (accent, small typo)', () => {
    expect(verifiedLine([cloze('naranjaz', { exact: false })])?.line).toBe('Hoy compro naranjas en el mercado.');
  });

  it('never uses an answer that was not checked correct', () => {
    expect(verifiedLine([cloze('manzanas', { correct: false })])).toBeUndefined();
    expect(verifiedLine([])).toBeUndefined();
  });

  it('prefers a typed answer over word pieces, and the latest of each', () => {
    const typed1 = cloze('naranjas');
    const typed2: OutputAttempt = { text: 'Un kilo, por favor.', response: 'Un kilo, por favor.', correct: true, exact: true, format: 'typed' };
    const pieces = cloze('naranjas', { format: 'pieces', text: 'Compro naranjas.', blank: [7, 15] });
    expect(verifiedLine([typed1, typed2, pieces])).toEqual({ line: 'Un kilo, por favor.', format: 'typed' });
    expect(verifiedLine([pieces, cloze('x', { correct: false })])).toEqual({ line: 'Compro naranjas.', format: 'pieces' });
  });

  it('takes a whole typed line (no blank) as written', () => {
    expect(verifiedLine([{ text: '¡Hola!', response: ' ¡Hola! ', correct: true, exact: true, format: 'typed' }])?.line).toBe('¡Hola!');
  });

  it('keeps a copy-typed echo line apart: used only when nothing was recalled or built, and marked as copied', () => {
    const echo: OutputAttempt = { text: '¡Hola!', response: '¡Hola!', correct: true, exact: true, format: 'echo' };
    const pieces = cloze('naranjas', { format: 'pieces', text: 'Compro naranjas.', blank: [7, 15] });
    expect(verifiedLine([echo])).toEqual({ line: '¡Hola!', format: 'echo' });
    expect(verifiedLine([cloze('naranjas'), echo])).toEqual({ line: 'Hoy compro naranjas en el mercado.', format: 'typed' });
    expect(verifiedLine([echo, pieces])).toEqual({ line: 'Compro naranjas.', format: 'pieces' });
    expect(verifiedLine([{ ...echo, correct: false }])).toBeUndefined();
  });
});

describe('voice notes', () => {
  it('round-trips bytes through base64 (backup files are JSON)', () => {
    for (const n of [0, 1, 2, 3, 4, 255, 1000]) {
      const bytes = Uint8Array.from({ length: n }, (_, i) => (i * 37 + n) % 256);
      const text = bytesToBase64(bytes);
      expect(text).toMatch(/^[A-Za-z0-9+/]*={0,2}$/);
      expect([...base64ToBytes(text)]).toEqual([...bytes]);
    }
    expect(bytesToBase64(Uint8Array.from([77, 97, 110]))).toBe('TWFu');
    expect(bytesToBase64(Uint8Array.from([77, 97]))).toBe('TWE=');
  });

  it('accepts short notes only (they live in the database and in backups)', () => {
    expect(voiceNoteAllowed({ bytes: 1, durMs: 1000 })).toBe(true);
    expect(voiceNoteAllowed({ bytes: JOURNAL_VOICE.maxBytes, durMs: JOURNAL_VOICE.maxMs })).toBe(true);
    expect(voiceNoteAllowed({ bytes: JOURNAL_VOICE.maxBytes + 1, durMs: 1000 })).toBe(false);
    expect(voiceNoteAllowed({ bytes: 10, durMs: JOURNAL_VOICE.maxMs + 1 })).toBe(false);
    expect(voiceNoteAllowed({ bytes: 0, durMs: 1000 })).toBe(false);
  });
});

describe('passport ties (CI counterexample, seed 408636528)', () => {
  it('gives the same first/last day in any order when two stamps share a timestamp', () => {
    const a: StampRow = { id: 'stamp:p1:xx.place.d: ', profileId: 'p1', placeId: 'xx.place.d', sessionId: ' ', ts: 4, dayKey: '2026-12-02' };
    const b: StampRow = { id: 'stamp:p1:xx.place.d:!', profileId: 'p1', placeId: 'xx.place.d', sessionId: '!', ts: 4, dayKey: '2026-12-01' };
    expect(passport([a, b])).toEqual(passport([b, a]));
    expect(passport([a, b])[0]).toMatchObject({ firstDayKey: '2026-12-01', lastDayKey: '2026-12-02', visits: 2 });
  });
});

// ADR-0056 phase 4: the trip map — every place of the pack in pack order, each with an honest state. Nothing is locked.
describe('trip stops', () => {
  it('lists every place once, in pack order; before any trip the first is today’s and the rest are open', () => {
    const t = tripStops(places, [], '2026-12-07');
    expect(t.map((x) => [x.place.id, x.state, x.visits])).toEqual([
      ['xx.place.a', 'today', 0],
      ['xx.place.b', 'open', 0],
      ['xx.place.c', 'open', 0],
    ]);
    expect(t[0]).not.toHaveProperty('firstTs');
  });

  it('marks stamped places as visited with first and last visit, and today’s place by the same rule as the Journal', () => {
    const st = [stamp('xx.place.a', 's1', 10, '2026-12-01'), stamp('xx.place.a', 's2', 30, '2026-12-03'), stamp('xx.place.b', 's3', 20, '2026-12-02')];
    const t = tripStops(places, st, '2026-12-07');
    expect(t.map((x) => x.state)).toEqual(['visited', 'visited', 'today']);
    expect(t[0]).toMatchObject({ visits: 2, firstTs: 10, lastTs: 30, firstDayKey: '2026-12-01', lastDayKey: '2026-12-03' });
    expect(t[2]).toMatchObject({ visits: 0 });
  });

  it('keeps today’s place where a session was finished today, with its visits', () => {
    const st = [stamp('xx.place.a', 's1', 10, '2026-12-01'), stamp('xx.place.b', 's2', 20, '2026-12-07')];
    const t = tripStops(places, st, '2026-12-07');
    expect(t.map((x) => x.state)).toEqual(['visited', 'today', 'open']);
    expect(t[1]).toMatchObject({ visits: 1, arrived: true });
    expect(t[0]!.arrived).toBe(false);
  });

  it('ignores stamps of places the pack no longer lists, and is empty for a pack without places', () => {
    expect(tripStops(places, [stamp('xx.place.gone', 's1', 10, '2026-12-01')], '2026-12-07').map((x) => x.state)).toEqual(['today', 'open', 'open']);
    expect(tripStops([], [stamp('xx.place.a', 's1', 10, '2026-12-01')], '2026-12-07')).toEqual([]);
  });

  // owner decision 9 Dec 2026 (ADR-0056 P11): cities further along the line are "not written yet"
  it('puts upcoming cities after the places, in their order, as "not written yet": no visits, never today, never arrived', () => {
    const up = [{ id: 'xx.upcoming.d' }, { id: 'xx.upcoming.e' }];
    const t = tripStops(places, [], '2026-12-07', up);
    expect(t.map((x) => [x.place.id, x.state, x.visits, x.arrived])).toEqual([
      ['xx.place.a', 'today', 0, false],
      ['xx.place.b', 'open', 0, false],
      ['xx.place.c', 'open', 0, false],
      ['xx.upcoming.d', 'unwritten', 0, false],
      ['xx.upcoming.e', 'unwritten', 0, false],
    ]);
    expect(t[3]).not.toHaveProperty('firstTs');
  });

  it('never counts a stamp for an upcoming city, even one that carries its id, and leaves the places as they were', () => {
    const st = [stamp('xx.upcoming.d', 's1', 10, '2026-12-07'), stamp('xx.place.b', 's2', 5, '2026-12-01')];
    const t = tripStops(places, st, '2026-12-07', [{ id: 'xx.upcoming.d' }]);
    expect(t[3]).toMatchObject({ state: 'unwritten', visits: 0, arrived: false });
    expect(t.slice(0, 3)).toEqual(tripStops(places, st, '2026-12-07'));
  });

  it('lists a separate line of upcoming cities on its own (no places at all)', () => {
    expect(tripStops([], [], '2026-12-07', [{ id: 'xx.upcoming.f' }, { id: 'xx.upcoming.g' }]).map((x) => x.state)).toEqual(['unwritten', 'unwritten']);
  });
});
