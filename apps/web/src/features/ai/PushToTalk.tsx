// UI_SPEC §3.8 / PROMPTS §3.1 / ADR-0034: optional push-to-talk. Shown only when a speech-recognition provider is
// set up for this profile; tap to record, tap again to stop; the transcript lands in the text field, where the
// learner checks and edits it before sending. The first use shows the provider's consent sheet (audio).
// Recognisers autocorrect learner errors: the transcript never judges pronunciation.
import { useEffect, useRef, useState } from 'react';
import { ProviderError } from '@lw/core';
import type { SttSession } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import { useAiGate } from './AiGate';

export function useSttUsable(lang: string): boolean {
  const { ai } = useServices();
  const { profile } = useProfile();
  const [usable, setUsable] = useState(false);
  useEffect(() => {
    if (!profile) return;
    let live = true;
    void ai.resolveStt(profile.id, lang).then((r) => live && setUsable(r.kind !== 'none'));
    return () => {
      live = false;
    };
  }, [ai, profile, lang]);
  return usable;
}

export function PushToTalk({ lang, onText, onProvider }: { lang: string; onText(text: string): void; onProvider?(providerId: string): void }) {
  const { t } = useI18n();
  const usable = useSttUsable(lang);
  const gate = useAiGate();
  const [state, setState] = useState<'idle' | 'recording' | 'transcribing'>('idle');
  const [note, setNote] = useState('');
  const session = useRef<SttSession | null>(null);
  if (!usable) return null;

  async function start() {
    setNote('');
    await gate.requestStt(lang, {
      sends: 'audio',
      run: async (chain) => {
        const stt = chain[0]!;
        try {
          session.current = await stt.start(
            { lang },
            {
              final: (r) => {
                setState('idle');
                onProvider?.(stt.meta.id);
                onText(r.text);
              },
              error: () => {
                setState('idle');
                setNote(t('ptt.failed'));
              },
            },
          );
          setState('recording');
        } catch (e) {
          setState('idle');
          setNote(e instanceof ProviderError && e.message === 'no-recorder' ? t('ptt.noMic') : t('ptt.failed'));
        }
      },
    });
  }

  async function stop() {
    setState('transcribing');
    await session.current?.stop();
    session.current = null;
  }

  return (
    <div className="stack">
      {gate.gate}
      <div className="row">
        {state === 'recording' ? (
          <button type="button" className="btn btn-primary" onClick={() => void stop()} aria-pressed="true">
            ■ {t('ptt.stop')}
          </button>
        ) : (
          <button type="button" className="btn" disabled={state === 'transcribing' || gate.busy} onClick={() => void start()}>
            ● {state === 'transcribing' ? t('ptt.transcribing') : t('ptt.speak')}
          </button>
        )}
        <span className="muted small">{t('ptt.help')}</span>
      </div>
      {note && <p role="status">{note}</p>}
    </div>
  );
}
