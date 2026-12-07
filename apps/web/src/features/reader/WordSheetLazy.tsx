// The word sheet loads with the first tap, so it stays out of the initial JavaScript (UI_SPEC §10 budget).
import { lazy, Suspense, type ComponentProps } from 'react';

const Inner = lazy(async () => ({ default: (await import('./WordSheet')).WordSheet }));

export function WordSheet(props: ComponentProps<typeof Inner>) {
  return (
    <Suspense fallback={null}>
      <Inner {...props} />
    </Suspense>
  );
}
