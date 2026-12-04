// The speaking control loads when a screen first shows it, so it stays out of the start-up JavaScript and out of
// the lesson and reader chunks (UI_SPEC §10 budget; ADR-0055 decision 5).
import { lazy, Suspense, type ComponentProps } from 'react';

const SayItInner = lazy(async () => ({ default: (await import('./SayIt')).SayIt }));
const SpeakSheetInner = lazy(async () => ({ default: (await import('./SayIt')).SpeakSheet }));
const SpeakBoxInner = lazy(async () => ({ default: (await import('./SpeakBox')).SpeakBox }));

export function SayIt(props: ComponentProps<typeof SayItInner>) {
  return (
    <Suspense fallback={null}>
      <SayItInner {...props} />
    </Suspense>
  );
}

export function SpeakSheet(props: ComponentProps<typeof SpeakSheetInner>) {
  return (
    <Suspense fallback={null}>
      <SpeakSheetInner {...props} />
    </Suspense>
  );
}

export function SpeakBox(props: ComponentProps<typeof SpeakBoxInner>) {
  return (
    <Suspense fallback={null}>
      <SpeakBoxInner {...props} />
    </Suspense>
  );
}
