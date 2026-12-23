// ADR-0090 (item 17): the accent keys are equal columns — one row while each key keeps its minimum width, otherwise the
// fewest rows with the keys spread evenly (no lone key on a second row).
import { describe, expect, it } from 'vitest';
import { accentColumns } from './AccentBar';

describe('accentColumns', () => {
  it('nine keys stay one row on a 412 px phone (380 px bar)', () => expect(accentColumns(9, 380)).toBe(9));
  it('nine keys stay one row on a 360 px phone (328 px bar)', () => expect(accentColumns(9, 328)).toBe(9));
  it('nine keys take two even rows (5 + 4) on a 320 px phone (288 px bar)', () => expect(accentColumns(9, 288)).toBe(5));
  it('fifteen keys split 8 + 7, never 14 + 1', () => expect(accentColumns(15, 380)).toBe(8));
  it('before the bar is measured every key is in one row', () => expect(accentColumns(9, 0)).toBe(9));
  it('a very narrow bar still gives at least one column', () => expect(accentColumns(3, 10)).toBe(1));
});
