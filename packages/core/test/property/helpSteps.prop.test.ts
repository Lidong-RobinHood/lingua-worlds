// ADR-0093 addendum: the staged help is monotonic and never skips a step, whatever the waiting, misses and "I'm stuck" taps.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { askHelp, helpStep, missHelp, startHelp, touchHelp } from '../../src/tutor/HelpSteps';
import type { Clock } from '../../src/ports/platform';

const clockAt = (t: { ms: number }): Clock => ({ now: () => new Date(t.ms), localDayKey: () => 'd', localHour: () => 12 }) as unknown as Clock;

describe('HelpSteps (property)', () => {
  it('never lower than what was shown; asking moves one step; nothing at the start', () => {
    fc.assert(
      fc.property(fc.array(fc.oneof(fc.constant('ask'), fc.constant('miss'), fc.constant('type'), fc.integer({ min: 0, max: 40000 })), { maxLength: 30 }), (ops) => {
        const t = { ms: 1_000_000 };
        const clock = clockAt(t);
        let st = startHelp(clock);
        expect(helpStep(st, clock)).toBe(0);
        let last = 0;
        for (const op of ops) {
          if (typeof op === 'number') t.ms += op;
          else if (op === 'ask') {
            const before = helpStep(st, clock);
            const a = askHelp(st, clock);
            expect(a.step).toBe(Math.min(3, before + 1));
            st = a.state;
          } else if (op === 'miss') st = missHelp(st, clock);
          else st = touchHelp(st, clock);
          const now = helpStep(st, clock);
          expect(now).toBeGreaterThanOrEqual(Math.min(last, st.shown));
          last = Math.max(last, st.shown);
          expect(now).toBeLessThanOrEqual(3);
        }
      }),
    );
  });
});
