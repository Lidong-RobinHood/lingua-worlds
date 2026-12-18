// ADR-0085 (owner 18 Dec 2026): day train, night train or Auto (follow the phone). Two shapes of the same choice:
// `ModeToggle` — one round button for a screen's top bar (Journal; the Welcome screen may use it too): one tap
// switches day <-> night; it shows the look it switches TO (a moon by day, a sun by night). `ModeChoice` — the three
// choices (Day / Night / Auto) for Settings. The choice is a device preference (appearance prefs, read again before
// the first paint by boot-world.js), so the next start has no flash. No language data; no browser API (the
// appearance port resolves Auto against the phone).
import { useEffect, useState } from 'react';
import { TRAIN_CHOICES, type TrainChoice } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useServices } from '../../state/services';
import { useWorld } from '../../state/world';
import { Icon } from './Icon';
import { Pills } from './Screen';

/** The look in use now ('light' = day train), re-read when the phone's setting behind Auto changes. */
export function useTrainMode(): { choice: TrainChoice; mode: 'light' | 'dark'; set(c: TrainChoice): void } {
  const s = useServices();
  const w = useWorld();
  const [, setTick] = useState(0);
  useEffect(() => s.appearance.subscribe(() => setTick((n) => n + 1)), [s]);
  return { choice: w.prefs.train, mode: s.appearance.resolve(w.prefs).mode, set: (train) => w.setPrefs({ train }) };
}

export function ModeToggle({ testId = 'mode-toggle' }: { testId?: string }) {
  const { t } = useI18n();
  const m = useTrainMode();
  const toNight = m.mode === 'light';
  return (
    <button type="button" className="iconbtn mode-toggle" data-testid={testId} data-mode-now={toNight ? 'day' : 'night'} aria-label={t(toNight ? 'mode.toNight' : 'mode.toDay')} title={t(toNight ? 'mode.toNight' : 'mode.toDay')} onClick={() => m.set(toNight ? 'night' : 'day')}>
      <Icon name={toNight ? 'moon' : 'sun'} />
    </button>
  );
}

export function ModeChoice() {
  const { t } = useI18n();
  const m = useTrainMode();
  return (
    <div className="stack" data-testid="mode-choice">
      <Pills<TrainChoice> variant="seg" label={t('mode.label')} options={TRAIN_CHOICES} value={m.choice} onChange={m.set} render={(v) => t(`mode.${v}`)} />
      <p className="muted small">{t('mode.help')}</p>
    </div>
  );
}
