import { describe, expect, it } from 'vitest';
import { fromParam, safeFrom } from './from';

describe('safeFrom (where a round or test returns to)', () => {
  it('takes a local path and falls back otherwise', () => {
    expect(safeFrom('/levels/es', '/progress')).toBe('/levels/es');
    expect(safeFrom('/library/es?level=A1', '/x')).toBe('/library/es?level=A1');
    expect(safeFrom(undefined, '/progress')).toBe('/progress');
    expect(safeFrom('', '/progress')).toBe('/progress');
    expect(safeFrom('//evil.example', '/progress')).toBe('/progress');
    expect(safeFrom('https://evil.example', '/progress')).toBe('/progress');
  });
  it('encodes the path for a query', () => {
    expect(fromParam('/library/es?level=A1')).toBe('from=%2Flibrary%2Fes%3Flevel%3DA1');
  });
});
