// ADR-0066: "Get on-device AI" — the one place the browser is asked to fetch its built-in model, always on a tap.
// Used in Settings → AI, in the onboarding AI step and in the gate sheet when a feature needs the model first.
import { useState } from 'react';
import { useI18n } from '../../state/i18n';
import { useServices } from '../../state/services';

export function OnDeviceGet({ onDone }: { onDone(): void }) {
  const { ai } = useServices();
  const { t } = useI18n();
  const [pct, setPct] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  async function get() {
    setFailed(false);
    setPct(0);
    try {
      await ai.downloadOnDevice((p) => setPct(Math.round(p * 100)));
      onDone();
    } catch {
      setFailed(true);
    } finally {
      setPct(null);
    }
  }
  return (
    <div className="stack">
      <button type="button" className="btn" disabled={pct !== null} onClick={() => void get()}>
        {t('ai.od.get')}
      </button>
      {pct !== null && (
        <p role="progressbar" aria-label={t('ai.od.get')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          {t('ai.od.progress', { pct })}
        </p>
      )}
      {failed && <p role="status">{t('ai.od.failed')}</p>}
    </div>
  );
}
