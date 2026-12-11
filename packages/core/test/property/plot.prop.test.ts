// ADR-0062 invariants of the story red thread: stamps are append-only (ADR-0056 §3), so the story only moves forward —
// a closed chapter stays closed and the current chapter never moves back; nothing is ever locked (every written
// chapter can be visited and the next step always names a real place); a coming chapter never counts as read; and the
// result depends only on the set of stamps and the day (any order, duplicates from a backup, the injected clock).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { addStamps, makeStamp, plotProgress } from '../../src';
import type { PackJourneyPlot, PlotChapter, StampRow } from '../../src';

const t = (text: string) => ({ text, gloss: { xx: text } });
const placeIds = ['xx.place.a', 'xx.place.b', 'xx.place.c'];
const upIds = ['xx.upcoming.d', 'xx.upcoming.e'];
const places = placeIds.map((id) => ({ id }));
const stop = fc.constantFrom(...placeIds, ...upIds, 'xx.place.gone');
const stampArb: fc.Arbitrary<StampRow> = fc
  .record({ placeId: stop, sessionId: fc.string({ minLength: 1, maxLength: 4 }), ts: fc.integer({ min: 0, max: 10_000 }), day: fc.integer({ min: 1, max: 28 }) })
  .map((x) => makeStamp({ profileId: 'p1', placeId: x.placeId, sessionId: x.sessionId, ts: x.ts, dayKey: `2026-12-${String(x.day).padStart(2, '0')}` }));
const stampsArb = fc.array(stampArb, { maxLength: 30 });
const chapterArb = (i: number): fc.Arbitrary<PlotChapter> =>
  fc.record({ stop, visits: fc.integer({ min: 1, max: 5 }) }).map(({ stop: s, visits }) =>
    s.includes('.place.') ? { id: `xx.chapter.${i}`, stop: s, goal: t('g'), clue: t('c'), visits, start: [t('a'), t('b'), t('c')], end: [t('x'), t('y'), t('z')] } : { id: `xx.chapter.${i}`, stop: s, goal: t('g'), clue: t('c') },
  );
const plotArb: fc.Arbitrary<PackJourneyPlot> = fc.integer({ min: 1, max: 6 }).chain((k) => fc.tuple(...Array.from({ length: k }, (_, i) => chapterArb(i))).map((chapters) => ({ version: 1 as const, review: 'unreviewed' as const, title: t('j'), chapters })));
const dayArb = fc.integer({ min: 1, max: 28 }).map((d) => `2026-12-${String(d).padStart(2, '0')}`);

describe('story red thread (property)', () => {
  it('never goes back: with more stamps a closed chapter stays closed and the current chapter never moves earlier', () => {
    fc.assert(
      fc.property(plotArb, stampsArb, stampsArb, dayArb, (plot, have, more, day) => {
        const a = plotProgress(plot, places, addStamps([], have), day)!;
        const b = plotProgress(plot, places, addStamps(addStamps([], have), more), day)!;
        expect(b.at).toBeGreaterThanOrEqual(a.at);
        a.chapters.forEach((c, i) => {
          if (c.state === 'done') expect(b.chapters[i]!.state).toBe('done');
          expect(b.chapters[i]!.visits).toBeGreaterThanOrEqual(c.visits);
        });
      }),
    );
  });

  it('never locks: every written chapter is done, current or open; the next step always names a real place', () => {
    fc.assert(
      fc.property(plotArb, stampsArb, dayArb, (plot, stamps, day) => {
        const p = plotProgress(plot, places, stamps, day)!;
        for (const c of p.chapters) {
          const real = placeIds.includes(c.chapter.stop);
          if (real) expect(['done', 'current', 'open']).toContain(c.state);
          else expect(c.state).toBe('coming');
          if (real) expect(c.placeId).toBe(c.chapter.stop);
        }
        expect(placeIds).toContain(p.step.placeId);
        expect(p.chapters.filter((c) => c.state === 'current').length).toBeLessThanOrEqual(1);
      }),
    );
  });

  it('a coming chapter is never read or counted, whatever the stamps say', () => {
    fc.assert(
      fc.property(plotArb, stampsArb, dayArb, (plot, stamps, day) => {
        for (const c of plotProgress(plot, places, stamps, day)!.chapters) if (c.state === 'coming') expect([c.visits, c.need]).toEqual([0, 0]);
      }),
    );
  });

  it('is the same story in any stamp order and with duplicates (two devices, a restored backup)', () => {
    fc.assert(
      fc.property(
        plotArb,
        stampsArb.chain((raw) => {
          const s = addStamps([], raw);
          return fc.tuple(fc.constant(s), fc.shuffledSubarray([...s, ...s], { minLength: s.length * 2 }));
        }),
        dayArb,
        (plot, [stamps, shuffled], day) => {
          expect(plotProgress(plot, places, shuffled, day)).toEqual(plotProgress(plot, places, stamps, day));
        },
      ),
    );
  });
});
