// ADR-0055, Settings → AI & speech: the on-device speech model (download only on this tap, from the app's own
// site; size said up front; removable) and one line that says which speaking route this device uses right now.
import { useCallback, useEffect, useState } from 'react';
import { WHISPER_LOCAL } from '@lw/core';
import type { LocalSpeechModelStatus } from '@lw/core';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import { useSpeechRoute } from './SpeakBox';
import { useTSpeak, type SpeechKey } from './useTSpeak';
import './speech.css';

const ERRORS: Record<string, SpeechKey> = { offline: 'speak.model.err.offline', 'not-published': 'speak.model.err.notPublished', 'no-space': 'speak.model.err.noSpace' };
const VIA: Record<string, SpeechKey> = { onDevice: 'speak.via.onDevice', browser: 'speak.via.browser', cloud: 'speak.via.cloud' };
const mb = (bytes: number) => Math.round(bytes / 1_000_000);

/** "On this device now: …" — the route the microphone button will take. `stamp` changes when settings do. */
export function SpeechRouteLine({ lang, stamp }: { lang: string; stamp: unknown }) {
  const t = useTSpeak();
  const { route, refresh } = useSpeechRoute(lang);
  useEffect(() => refresh(), [stamp, refresh]);
  if (!route) return null;
  const key: SpeechKey = route.kind === 'recognise' ? VIA[route.via]! : route.kind === 'selfCheck' ? 'speak.via.selfCheck' : 'speak.via.none';
  return (
    <p className="small" data-testid="speech-route" data-route={route.kind === 'recognise' ? route.via : route.kind}>
      <strong>{t('speak.routeNow')}:</strong> {t(key)}
    </p>
  );
}

export function LocalSpeechCard({ onChange }: { onChange(): void }) {
  const { ai } = useServices();
  const t = useTSpeak();
  const { profile } = useProfile();
  const [status, setStatus] = useState<LocalSpeechModelStatus | undefined>();
  const [pct, setPct] = useState<number | undefined>();
  const [error, setError] = useState<SpeechKey | undefined>();
  const load = useCallback(() => void ai.localSpeech.status().then(setStatus), [ai]);
  useEffect(load, [load]);
  if (!profile || !status) return null;
  const id = WHISPER_LOCAL.meta.id;

  async function download() {
    setError(undefined);
    setPct(0);
    try {
      await ai.localSpeech.download(profile!.id, (done, total) => setPct(total ? Math.floor((done / total) * 100) : 0));
    } catch (e) {
      setError(ERRORS[e instanceof Error ? e.message : ''] ?? 'speak.model.err.other');
    }
    setPct(undefined);
    load();
    onChange();
  }

  return (
    <section className="card stack" aria-labelledby={`prov-${id}`} data-testid={`provider-${id}`}>
      <h3 id={`prov-${id}`}>{t('speak.model.title')}</h3>
      <p className="small">{t('speak.model.body')}</p>
      {status.state === 'unsupported' ? (
        <p className="muted small">{t('speak.model.unsupported')}</p>
      ) : status.state === 'ready' ? (
        <div className="row">
          <span>{t('speak.model.ready', { mb: mb(status.bytes) })}</span>
          <button
            type="button"
            className="linkbtn"
            onClick={() =>
              void ai.localSpeech.remove(profile.id).then(() => {
                load();
                onChange();
              })
            }
          >
            {t('speak.model.remove')}
          </button>
        </div>
      ) : pct !== undefined ? (
        <div className="stack">
          <progress className="speak-progress" max={100} value={pct} aria-label={t('speak.model.title')} />
          <p role="status" className="small">
            {t('speak.model.progress', { pct })}
          </p>
        </div>
      ) : (
        <button type="button" className="btn" onClick={() => void download()}>
          {t('speak.model.download', { mb: mb(status.bytes) })}
        </button>
      )}
      {error && <p role="status">{t(error)}</p>}
    </section>
  );
}
