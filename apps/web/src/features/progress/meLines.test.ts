// The Me tab's counting lines read correctly for one and for several (no "1 stamps, 0 finds").
import { describe, expect, it } from 'vitest';
import { fillMessage } from '../../i18n/format';
import { journeyEn } from '../../i18n/journey';
import { journeyDe } from '../../i18n/journey.de';
import { journeyZh } from '../../i18n/journey.zh';

const line = (c: Record<string, string>, lang: string, key: string, vars: Record<string, number>) => fillMessage(c[key]!, vars, lang);

describe('Me counting lines', () => {
  const value = 'journey.stage.me.collection.value';
  it('stamps and finds', () => {
    expect(line(journeyEn, 'en', value, { stamps: 1, finds: 0 })).toBe('1 stamp, 0 finds');
    expect(line(journeyEn, 'en', value, { stamps: 2, finds: 1 })).toBe('2 stamps, 1 find');
    expect(line(journeyDe, 'de', value, { stamps: 1, finds: 1 })).toBe('1 Stempel, 1 Fund');
    expect(line(journeyDe, 'de', value, { stamps: 2, finds: 0 })).toBe('2 Stempel, 0 Funde');
    expect(line(journeyZh, 'zh', value, { stamps: 1, finds: 0 })).toBe('1 枚印章，0 件收获');
  });
  it('the words beside the big number and the town description', () => {
    for (const key of ['journey.stage.me.toward', 'journey.stage.me.first']) {
      expect(line(journeyEn, 'en', key, { met: 1, n: 9, goal: 10 })).toMatch(/^word\. 9 more/);
      expect(line(journeyEn, 'en', key, { met: 2, n: 8, goal: 10 })).toMatch(/^words\. 8 more/);
      expect(line(journeyDe, 'de', key, { met: 1, n: 9, goal: 10 })).toMatch(/^Wort\. Noch 9/);
      expect(line(journeyDe, 'de', key, { met: 2, n: 8, goal: 10 })).toMatch(/^Wörter\. Noch 8/);
      expect(line(journeyZh, 'zh', key, { met: 1, n: 9, goal: 10 })).not.toContain('{');
    }
    expect(line(journeyEn, 'en', 'journey.stage.me.alt', { n: 1 })).toContain('for your first word.');
    expect(line(journeyEn, 'en', 'journey.stage.me.alt', { n: 3 })).toContain('for each of your 3 words.');
    expect(line(journeyDe, 'de', 'journey.stage.me.alt', { n: 1 })).toContain('für dein erstes Wort.');
  });
});
