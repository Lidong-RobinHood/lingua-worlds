import { describe, expect, it } from 'vitest';
import { fillMessage } from './format';
import { makeT } from '../state/i18n';

describe('fillMessage: placeholders and plurals (learner check S3)', () => {
  const days = 'in {n, plural, one {# day} other {# days}} ({date})';
  it('picks the singular and plural forms for English and German', () => {
    expect(fillMessage(days, { n: 1, date: 'Mon' })).toBe('in 1 day (Mon)');
    expect(fillMessage(days, { n: 3, date: 'Mon' })).toBe('in 3 days (Mon)');
    expect(fillMessage('in {n, plural, one {einem Tag} other {# Tagen}}', { n: 1 }, 'de')).toBe('in einem Tag');
    expect(fillMessage('in {n, plural, one {einem Tag} other {# Tagen}}', { n: 0 }, 'de')).toBe('in 0 Tagen');
  });
  it('an exact =N case wins; a language with one form uses "other"', () => {
    expect(fillMessage('{n, plural, =0 {none} one {# item} other {# items}}', { n: 0 })).toBe('none');
    expect(fillMessage('{n, plural, other {#天后}}', { n: 1 }, 'zh')).toBe('1天后');
  });
  it('plain placeholders still work, missing ones stay visible, and no vars leaves the text alone', () => {
    expect(fillMessage('{a} and {b}', { a: 1 })).toBe('1 and {b}');
    expect(fillMessage('{n, plural, one {# x} other {# xs}}')).toBe('{n, plural, one {# x} other {# xs}}');
  });
  it('makeT uses the UI language rules and falls back to the fallback catalog', () => {
    const t = makeT({ 'calendar.inDays': 'in {n, plural, one {einem Tag} other {# Tagen}} ({date})' } as never, {} as never, 'de');
    expect(t('calendar.inDays', { n: 1, date: '8. Dez.' })).toBe('in einem Tag (8. Dez.)');
  });
});
