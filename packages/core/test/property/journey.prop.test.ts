// ADR-0056 §3 invariants (golden rule 6 stays intact): a passport stamp means "I was there" — it is append-only,
// keyed by place, never revoked and never mastery. Whatever happens afterwards (more visits, the same stamps arriving
// again from a backup, in any order), no place ever leaves the passport and no first-visit date moves later.
// The journal line is only ever an answer that was checked correct.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { addStamps, makeStamp, passport, todayPlace, tripStops, verifiedLine } from '../../src';
import type { OutputAttempt, StampRow } from '../../src';

const placeIds = ['xx.place.a', 'xx.place.b', 'xx.place.c', 'xx.place.d'];
const stampArb: fc.Arbitrary<StampRow> = fc
  .record({ placeId: fc.constantFrom(...placeIds), sessionId: fc.string({ minLength: 1, maxLength: 4 }), ts: fc.integer({ min: 0, max: 10_000 }), day: fc.integer({ min: 1, max: 28 }) })
  .map((x) => makeStamp({ profileId: 'p1', placeId: x.placeId, sessionId: x.sessionId, ts: x.ts, dayKey: `2026-12-${String(x.day).padStart(2, '0')}` }));
const stampsArb = fc.array(stampArb, { maxLength: 30 });

describe('passport stamps (property)', () => {
  it('never lose a place, a visit or an earlier first date when stamps are added', () => {
    fc.assert(
      fc.property(stampsArb, stampsArb, (have, more) => {
        const before = passport(addStamps([], have));
        const after = passport(addStamps(addStamps([], have), more));
        for (const b of before) {
          const a = after.find((x) => x.placeId === b.placeId);
          expect(a, b.placeId).toBeDefined();
          expect(a!.visits).toBeGreaterThanOrEqual(b.visits);
          expect(a!.firstTs).toBeLessThanOrEqual(b.firstTs);
          expect(a!.lastTs).toBeGreaterThanOrEqual(b.lastTs);
        }
      }),
    );
  });

  it('are the same passport in any order and with duplicates (two devices, a restored backup)', () => {
    fc.assert(
      fc.property(
        stampsArb.chain((stamps) => {
          const base = addStamps([], stamps);
          return fc.tuple(fc.constant(base), fc.shuffledSubarray(base, { minLength: base.length }));
        }),
        ([base, shuffled]) => {
        const again = addStamps(addStamps([], shuffled), base);
        expect(passport(again)).toEqual(passport(base));
        expect(again.length).toBe(base.length);
        },
      ),
    );
  });

  it('count one visit per stamp id and never more places than were visited', () => {
    fc.assert(
      fc.property(stampsArb, (stamps) => {
        const all = addStamps([], stamps);
        const p = passport(all);
        expect(p.reduce((n, x) => n + x.visits, 0)).toBe(all.length);
        expect(new Set(p.map((x) => x.placeId))).toEqual(new Set(all.map((s) => s.placeId)));
      }),
    );
  });

  it('today’s place is always one of the pack’s places and "arrived" only with a stamp from today', () => {
    fc.assert(
      fc.property(stampsArb, fc.integer({ min: 1, max: 28 }), fc.integer({ min: 1, max: 4 }), (stamps, day, n) => {
        const places = placeIds.slice(0, n).map((id) => ({ id }));
        const dayKey = `2026-12-${String(day).padStart(2, '0')}`;
        const t = todayPlace(places, stamps, dayKey)!;
        expect(places).toContain(t.place);
        expect(t.arrived).toBe(stamps.some((s) => s.dayKey === dayKey && s.placeId === t.place.id));
      }),
    );
  });
});

describe('trip stops (property)', () => {
  it('list every place once in pack order, exactly one is today’s, "visited" means stamped, and nothing is ever locked', () => {
    fc.assert(
      fc.property(stampsArb, fc.integer({ min: 1, max: 28 }), fc.integer({ min: 1, max: 4 }), (stamps, day, n) => {
        const places = placeIds.slice(0, n).map((id) => ({ id }));
        const dayKey = `2026-12-${String(day).padStart(2, '0')}`;
        const t = tripStops(places, stamps, dayKey);
        expect(t.map((x) => x.place)).toEqual(places);
        expect(t.filter((x) => x.state === 'today').map((x) => x.place)).toEqual([todayPlace(places, stamps, dayKey)!.place]);
        for (const x of t) {
          expect(['today', 'visited', 'open']).toContain(x.state);
          const mine = addStamps([], stamps).filter((s) => s.placeId === x.place.id);
          expect(x.visits).toBe(mine.length);
          if (x.state !== 'today') expect(x.state).toBe(mine.length ? 'visited' : 'open');
        }
      }),
    );
  });

  it('a visited place stays visited (or today’s) when more stamps arrive: a stamp is never taken away', () => {
    fc.assert(
      fc.property(stampsArb, stampsArb, (a, b) => {
        const places = placeIds.map((id) => ({ id }));
        const before = tripStops(places, a, '2026-12-28');
        const after = tripStops(places, addStamps(a, b), '2026-12-28');
        before.forEach((x, i) => {
          if (x.visits > 0) expect(after[i]!.visits).toBeGreaterThanOrEqual(x.visits);
          if (x.state === 'visited') expect(['visited', 'today']).toContain(after[i]!.state);
        });
      }),
    );
  });
});

describe('upcoming cities on the trip (property; owner decision 9 Dec 2026)', () => {
  const upIds = ['xx.upcoming.p', 'xx.upcoming.q', 'xx.upcoming.r'];
  // stamps may even carry an upcoming id (a corrupt backup): it must never show as a visit
  const anyStampsArb = fc.array(
    fc
      .record({ placeId: fc.constantFrom(...placeIds, ...upIds), sessionId: fc.string({ minLength: 1, maxLength: 4 }), ts: fc.integer({ min: 0, max: 10_000 }), day: fc.integer({ min: 1, max: 28 }) })
      .map((x) => makeStamp({ profileId: 'p1', placeId: x.placeId, sessionId: x.sessionId, ts: x.ts, dayKey: `2026-12-${String(x.day).padStart(2, '0')}` })),
    { maxLength: 30 },
  );

  it('are never visited or today’s, carry no visits, keep their order after the places, and leave the real places unchanged', () => {
    fc.assert(
      fc.property(anyStampsArb, fc.integer({ min: 1, max: 28 }), fc.integer({ min: 0, max: 4 }), fc.shuffledSubarray(upIds), (stamps, day, n, up) => {
        const places = placeIds.slice(0, n).map((id) => ({ id }));
        const upcoming = up.map((id) => ({ id }));
        const dayKey = `2026-12-${String(day).padStart(2, '0')}`;
        const t = tripStops(places, stamps, dayKey, upcoming);
        expect(t.map((x) => x.place)).toEqual([...places, ...upcoming]);
        expect(t.slice(0, places.length)).toEqual(tripStops(places, stamps, dayKey));
        for (const x of t.slice(places.length)) {
          expect(x.state).toBe('unwritten');
          expect(x.visits).toBe(0);
          expect(x.arrived).toBe(false);
          expect(x.firstTs).toBeUndefined();
        }
        expect(t.filter((x) => x.state === 'unwritten').length).toBe(upcoming.length);
      }),
    );
  });
});

describe('journal line (property)', () => {
  const rank = { typed: 0, pieces: 1, echo: 2 } as const;
  const attemptArb: fc.Arbitrary<OutputAttempt> = fc.record({
    text: fc.string({ minLength: 4, maxLength: 20 }),
    response: fc.string({ maxLength: 8 }),
    correct: fc.boolean(),
    exact: fc.boolean(),
    format: fc.constantFrom('typed' as const, 'pieces' as const, 'echo' as const),
  });

  it('exists only when some answer was checked correct, and is never empty', () => {
    fc.assert(
      fc.property(fc.array(attemptArb, { maxLength: 8 }), (attempts) => {
        const v = verifiedLine(attempts);
        const ok = attempts.filter((a) => a.correct && (a.exact ? a.response.trim() : a.text.trim()));
        if (ok.length === 0) expect(v).toBeUndefined();
        else {
          expect(v).toBeDefined();
          expect(v!.line.trim().length).toBeGreaterThan(0);
        }
      }),
    );
  });
  it('is labelled with the most honest source there is: a recall before word pieces before a copied echo', () => {
    fc.assert(
      fc.property(fc.array(attemptArb, { maxLength: 8 }), (attempts) => {
        const v = verifiedLine(attempts);
        if (!v) return;
        const ok = attempts.filter((a) => a.correct && (a.exact ? a.response.trim() : a.text.trim()));
        expect(rank[v.format]).toBe(Math.min(...ok.map((a) => rank[a.format])));
      }),
    );
  });
});
