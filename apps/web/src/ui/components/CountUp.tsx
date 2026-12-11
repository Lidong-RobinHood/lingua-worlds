// Owner decision 10 Dec 2026 (end screen "celebratory but short"): a number that counts up from 0 once (CSS only,
// @property counter; ~0.9 s; instant with reduced motion). The real number stays in the DOM for find-in-page and tests;
// the visible digits are drawn by the counter. Where @property is missing the final value simply shows.
import type { CSSProperties } from 'react';

export function CountUp({ value }: { value: number }) {
  return (
    <b className="lw-count" style={{ '--n': value } as CSSProperties}>
      <span>{value}</span>
    </b>
  );
}
