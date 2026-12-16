// ADR-0080: the app shows exactly as many praise words as core picks from (REWARDS.praiseWords), each a distinct key.
import { describe, expect, it } from 'vitest';
import { REWARDS } from '@lw/core';
import { PRAISE } from './praise';

describe('praise words', () => {
  it('match REWARDS.praiseWords, one distinct i18n key each', () => {
    expect(PRAISE.length).toBe(REWARDS.praiseWords);
    expect(new Set(PRAISE).size).toBe(PRAISE.length);
  });
});
