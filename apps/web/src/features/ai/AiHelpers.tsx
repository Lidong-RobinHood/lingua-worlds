// ADR-0066: the two AI switches, shown at the top of Settings → AI and in the onboarding AI step.
// "On-device AI": on by default where the browser has a built-in model, "not available on this device" otherwise.
// "Cloud AI": usable once a key is saved (then on by default); "Get a free AI key (2 min)" opens the guided step.
import { useCallback, useEffect, useState } from 'react';
import type { AiSwitches, OnDeviceModelState } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import { FreeKeyGuide } from './FreeKeyGuide';
import { OnDeviceGet } from './OnDeviceGet';
import '../models/models.css';

const OD_LINE: Record<OnDeviceModelState, 'ai.od.ready' | 'ai.od.needsDownload' | 'ai.od.downloading' | 'ai.od.none'> = {
  available: 'ai.od.ready',
  downloadable: 'ai.od.needsDownload',
  downloading: 'ai.od.downloading',
  unavailable: 'ai.od.none',
};

/** `stamp`: any value that changes when keys change elsewhere on the screen (re-reads the state). */
export function AiHelpers({ onChange, stamp }: { onChange?(): void; stamp?: unknown }) {
  const { ai } = useServices();
  const { t } = useI18n();
  const { profile } = useProfile();
  const pid = profile?.id ?? '';
  const [od, setOd] = useState<OnDeviceModelState | null>(null);
  const [sw, setSw] = useState<AiSwitches | null>(null);
  const [hasKey, setHasKey] = useState(false);
  const [guide, setGuide] = useState(false);

  const refresh = useCallback(async () => {
    if (!pid) return;
    setOd(await ai.onDeviceStatus());
    setSw(await ai.switches(pid));
    let any = false;
    for (const p of ai.llmProviders) any ||= await ai.hasKey(pid, p.keyId);
    setHasKey(any);
  }, [ai, pid]);
  useEffect(() => void refresh(), [refresh, stamp]);
  if (!od || !sw) return null;

  const set = (which: keyof AiSwitches, on: boolean) =>
    void ai.setSwitch(pid, which, on).then(async () => {
      await refresh();
      onChange?.();
    });
  const odOn = sw.onDevice && od !== 'unavailable';

  return (
    <div className="stack" data-testid="ai-helpers">
      <section className="card stack" aria-labelledby="ai-od-title" data-testid="ai-ondevice">
        <h2 id="ai-od-title">{t('ai.od.title')}</h2>
        <label className="ai-switch">
          <input type="checkbox" role="switch" checked={odOn} disabled={od === 'unavailable'} onChange={(e) => set('onDevice', e.target.checked)} />
          <span>{t('ai.od.switch')}</span>
          <span className="muted small" aria-hidden="true">{odOn ? t('ai.switch.on') : t('ai.switch.off')}</span>
        </label>
        <p className="small" role="status">
          {t(OD_LINE[od])}
        </p>
        {odOn && od !== 'available' && <OnDeviceGet onDone={() => void refresh()} />}
        <p className="muted small">{t('ai.od.help')}</p>
      </section>
      <section className="card stack" aria-labelledby="ai-cloud-title" data-testid="ai-cloud">
        <h2 id="ai-cloud-title">{t('ai.cloud.title')}</h2>
        <label className="ai-switch">
          <input type="checkbox" role="switch" checked={sw.cloud && hasKey} disabled={!hasKey} onChange={(e) => set('cloud', e.target.checked)} />
          <span>{t('ai.cloud.switch')}</span>
          <span className="muted small" aria-hidden="true">{sw.cloud && hasKey ? t('ai.switch.on') : t('ai.switch.off')}</span>
        </label>
        <p className="muted small">{hasKey ? t('ai.cloud.help') : t('ai.cloud.noKey')}</p>
        {guide ? (
          <FreeKeyGuide
            onClose={() => setGuide(false)}
            onSaved={() =>
              void refresh().then(() => {
                onChange?.();
              })
            }
          />
        ) : (
          !hasKey && (
            <button type="button" className="btn" onClick={() => setGuide(true)}>
              {t('ai.free.open')}
            </button>
          )
        )}
      </section>
      <p className="muted small">{t('ai.priority')}</p>
    </div>
  );
}
