import { describe, expect, it } from 'vitest';
import { resumeFor, resumePoint } from './resume';

const base = { lang: 'xx', plannedMinutes: 15, context: 'home', soundOff: false, dayKey: '2026-12-04' };

describe('resume an interrupted lesson', () => {
  it('keeps the time that was left, never less than the shortest session', () => {
    expect(resumePoint({ ...base, done: 5, total: 15 })).toEqual({ lang: 'xx', minutes: 10, context: 'home', done: 5, total: 15, dayKey: '2026-12-04' });
    expect(resumePoint({ ...base, plannedMinutes: 5, done: 7, total: 8 })?.minutes).toBe(2);
    expect(resumePoint({ ...base, soundOff: true, done: 1, total: 4 })?.sound).toBe('off');
  });
  it('remembers the opening scenes already shown, once each', () => {
    expect(resumePoint({ ...base, done: 2, total: 8, scenes: ['s1', 's2', 's1'] })?.scenes).toEqual(['s1', 's2']);
    expect(resumePoint({ ...base, done: 2, total: 8, scenes: [] })).not.toHaveProperty('scenes');
  });
  it('offers nothing for a lesson that was not started or was finished', () => {
    expect(resumePoint({ ...base, done: 0, total: 8 })).toBeNull();
    expect(resumePoint({ ...base, done: 8, total: 8 })).toBeNull();
    expect(resumePoint({ ...base, done: 0, total: 0 })).toBeNull();
  });
  it('is offered for the same language on the same day only', () => {
    const r = resumePoint({ ...base, done: 3, total: 8 })!;
    expect(resumeFor(r, 'xx', '2026-12-04')).toBe(r);
    expect(resumeFor(r, 'yy', '2026-12-04')).toBeUndefined();
    expect(resumeFor(r, 'xx', '2026-12-05')).toBeUndefined();
    expect(resumeFor(null, 'xx', '2026-12-04')).toBeUndefined();
    expect(resumeFor({ ...r, done: 9 }, 'xx', '2026-12-04')).toBeUndefined();
  });
});
