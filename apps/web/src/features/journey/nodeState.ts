// The state of a group of units on the Trip (display only): any "needs refresh" first, all mastered, any started, else new.
import type { UnitMasteryState } from '@lw/core';

export function nodeState(units: readonly { state: UnitMasteryState }[]): UnitMasteryState {
  if (units.some((u) => u.state === 'needs-refresh')) return 'needs-refresh';
  if (units.length && units.every((u) => u.state === 'mastered')) return 'mastered';
  if (units.some((u) => u.state !== 'new')) return 'learning';
  return 'new';
}
