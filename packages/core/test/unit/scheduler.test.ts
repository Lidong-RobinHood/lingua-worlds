// ALGORITHMS §1 unit tests 1–4 (test 5 is the replay property in test/property).
import { describe, expect, it } from 'vitest';
import type { CardRow, Rating } from '../../src';
import { SchedulerService, newCardRow } from '../../src/scheduler/SchedulerService';

const T0 = new Date(Date.UTC(2026, 11, 3, 8, 0));
const svc = () => new SchedulerService({ maxIntervalDays: 365, fuzz: true, shortTerm: true });
const DAY = 86_400_000;

function reviewUntilReview(s: SchedulerService, dr: number): { card: CardRow; at: Date } {
  let card = newCardRow('p1', 'es.gram.ES001', 'W', T0);
  let at = T0;
  for (let i = 0; i < 6 && card.state !== 2; i++) {
    card = s.apply(card, 3, at, dr).next;
    at = new Date(card.due);
  }
  return { card, at };
}

describe('SchedulerService (ALGORITHMS §1)', () => {
  it('1. new card + Good at DR 0.90 → Learning/Review and due > now', () => {
    const r = svc().apply(newCardRow('p1', 'u', 'R', T0), 3, T0, 0.9);
    expect([1, 2]).toContain(r.next.state);
    expect(r.next.due).toBeGreaterThan(T0.getTime());
    expect(r.r).toBe(0);
    expect(r.before.state).toBe(0);
    expect(r.after.state).toBe(r.next.state);
  });

  it('2. lower retention gives a due date at least as late after a Review-state Good', () => {
    const s = svc();
    const a = reviewUntilReview(s, 0.9);
    const b = reviewUntilReview(s, 0.8);
    expect(a.card.state).toBe(2);
    const at = new Date(Math.max(a.at.getTime(), b.at.getTime()) + 10 * DAY);
    const dueHigh = s.apply(a.card, 3, at, 0.9).next.due;
    const dueLow = s.apply(a.card, 3, at, 0.8).next.due;
    expect(dueLow).toBeGreaterThanOrEqual(dueHigh);
  });

  it('3. retentionFor: maintain/C/ok = 0.80; grow/W/severe = 0.87', () => {
    const s = svc();
    expect(s.retentionFor('maintain', 'C', 'ok')).toBe(0.8);
    expect(s.retentionFor('grow', 'W', 'severe')).toBe(0.87);
    expect(s.retentionFor('pause', 'C', 'severe')).toBe(0.8); // floor
  });

  it('4. scheduledDays ≤ 365 for 50 consecutive Easy ratings', () => {
    const s = svc();
    let card = newCardRow('p1', 'u', 'R', T0);
    for (let i = 0; i < 50; i++) {
      card = s.apply(card, 4 as Rating, new Date(card.due), 0.9).next;
      expect(card.scheduledDays).toBeLessThanOrEqual(365);
    }
  });

  it('retrievability is 0 for New cards and decays with time', () => {
    const s = svc();
    const c0 = newCardRow('p1', 'u', 'R', T0);
    expect(s.retrievability(c0, T0)).toBe(0);
    const { card, at } = reviewUntilReview(s, 0.9);
    expect(s.retrievability(card, new Date(at.getTime() + 30 * DAY))).toBeLessThan(s.retrievability(card, at));
  });

  it('records the scheduler version on the card', () => {
    const r = svc().apply(newCardRow('p1', 'u', 'R', T0), 3, T0, 0.9);
    expect(r.next.schedulerVersion).toMatch(/^ts-fsrs@5\.4\.2:fsrs6:default$/);
  });
});
