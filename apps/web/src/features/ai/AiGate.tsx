// PROMPTS §0.1 / UI_SPEC §3.7–§3.8, §11: the one-time consent sheet per provider, the unlock prompt for a locked
// passphrase vault, and `useAiGate`, which runs a learner action only once the chain is `ready`. Nothing here
// calls a provider: the action passed to `request` does, and only after the learner pressed its button.
import { useState } from 'react';
import type { ReactNode } from 'react';
import { PROVIDER_IDS, consentSheet, termsChecked } from '@lw/core';
import type { AiTask, ConsentSheet as Sheet, LLM, ProviderMeta, STT } from '@lw/core';
import type { MessageKey } from '../../i18n';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import { OnDeviceGet } from './OnDeviceGet';

const REGION_KEYS: Record<string, MessageKey> = { [PROVIDER_IDS.gemini]: 'ai.region.gemini', [PROVIDER_IDS.webSpeech]: 'ai.region.webSpeech' };
const TRAINS_KEYS: Record<ProviderMeta['trainsOnInput'], MessageKey> = { yes: 'ai.trains.yes', no: 'ai.trains.no', unknown: 'ai.trains.unknown' };

/** Data-use badge + "terms checked on" line + region note (Settings → AI and the consent sheet). */
export function DataUse({ meta, noRegion }: { meta: ProviderMeta; noRegion?: boolean }) {
  const { t } = useI18n();
  return (
    <div className="stack small">
      <p>
        <span className="badge">{t('ai.trainsBadge', { answer: t(TRAINS_KEYS[meta.trainsOnInput]) })}</span>
      </p>
      <p className="muted">
        {t('ai.termsChecked', { date: termsChecked(meta) ? meta.termsCheckedOn : t('ai.termsNotChecked') })}
        {meta.termsUrl && (
          <>
            {' · '}
            <a href={meta.termsUrl} target="_blank" rel="noopener noreferrer">
              {t('ai.terms')}
            </a>
          </>
        )}
      </p>
      {!noRegion && <RegionNote meta={meta} />}
    </div>
  );
}

/** The regional restriction of a provider (shown whether or not it is switched on: it is the reason not to). */
export function RegionNote({ meta }: { meta: ProviderMeta }) {
  const { t } = useI18n();
  const region = meta.regionNotes ? REGION_KEYS[meta.id] : undefined;
  return meta.regionNotes ? <p className="small" data-testid={`region-${meta.id}`}>{region ? t(region) : meta.regionNotes}</p> : null;
}

export function ConsentSheet({ sheet, meta, onAllow, onCancel }: { sheet: Sheet; meta: ProviderMeta; onAllow(): void; onCancel(): void }) {
  const { t } = useI18n();
  return (
    <div className="card stack" role="dialog" aria-modal="true" aria-labelledby="consent-title" data-testid="consent-sheet">
      <h2 id="consent-title">{t('ai.consent.title', { provider: sheet.providerLabel })}</h2>
      <p>{t(sheet.sends === 'audio' ? 'ai.consent.sendsAudio' : 'ai.consent.sendsText')}</p>
      <DataUse meta={meta} />
      <p className="muted small">{t('ai.consent.once')}</p>
      <div className="row">
        <button type="button" className="btn btn-primary" onClick={onAllow}>
          {t('ai.consent.allow')}
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          {t('common.cancel')}
        </button>
      </div>
    </div>
  );
}

/** Passphrase prompt for a locked vault; "forgot" deletes the vault and every key (after a confirm). */
export function UnlockPrompt({ onUnlocked, onCancel, onReset }: { onUnlocked(): void; onCancel?(): void; onReset?(): void }) {
  const { ai } = useServices();
  const { t } = useI18n();
  const [pw, setPw] = useState('');
  const [wrong, setWrong] = useState(false);
  const [busy, setBusy] = useState(false);
  const [askReset, setAskReset] = useState(false);
  async function unlock() {
    setBusy(true);
    const ok = await ai.vault.unlock(pw);
    setBusy(false);
    setPw('');
    if (ok) onUnlocked();
    else setWrong(true);
  }
  return (
    <div className="card stack" role="dialog" aria-labelledby="unlock-title" data-testid="unlock-prompt">
      <h2 id="unlock-title">{t('ai.unlock.title')}</h2>
      <p className="small">{t('ai.unlock.body')}</p>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          void unlock();
        }}
      >
        <label className="stack">
          <span>{t('ai.passphrase')}</span>
          <input type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} />
        </label>
        {wrong && <p role="status">{t('ai.unlock.wrong')}</p>}
        <div className="row">
          <button type="submit" className="btn btn-primary" disabled={!pw || busy}>
            {t('ai.unlock.button')}
          </button>
          {onCancel && (
            <button type="button" className="btn" onClick={onCancel}>
              {t('common.cancel')}
            </button>
          )}
        </div>
      </form>
      {!askReset ? (
        <button type="button" className="linkbtn" onClick={() => setAskReset(true)}>
          {t('ai.forgot')}
        </button>
      ) : (
        <div className="stack" role="alertdialog" aria-label={t('ai.forgot')}>
          <p>{t('ai.forgotAsk')}</p>
          <div className="row">
            <button
              type="button"
              className="btn"
              onClick={() =>
                void ai.vault.resetVault().then(() => {
                  setAskReset(false);
                  onReset?.();
                })
              }
            >
              {t('ai.forgotConfirm')}
            </button>
            <button type="button" className="btn" onClick={() => setAskReset(false)}>
              {t('common.cancel')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

type Pending =
  | { kind: 'consent'; meta: ProviderMeta; sends: Sheet['sends']; retry(): void }
  | { kind: 'unlock'; retry(): void }
  | { kind: 'download'; retry(): void; cancel(): void }
  | null;

export interface GateRequest<T> {
  sends: Sheet['sends'];
  run(chain: T[]): Promise<void> | void;
  /** No provider set up (or the learner cancelled): the offline path. */
  onNone?(): void;
}

/**
 * `requestLlm(task, …)` / `requestStt(lang, …)`: resolve → consent sheet (once per provider) → unlock → run.
 * Render `gate` where the sheet/prompt should appear.
 */
export function useAiGate(): {
  gate: ReactNode;
  busy: boolean;
  requestLlm(task: AiTask, req: GateRequest<LLM>): Promise<void>;
  requestStt(lang: string, req: GateRequest<STT>): Promise<void>;
} {
  const { ai } = useServices();
  const { t } = useI18n();
  const { profile } = useProfile();
  const [pending, setPending] = useState<Pending>(null);
  const [busy, setBusy] = useState(false);
  const profileId = profile?.id ?? '';

  async function go<T>(resolve: () => ReturnType<typeof ai.resolveLlm> | ReturnType<typeof ai.resolveStt>, req: GateRequest<T>): Promise<void> {
    const r = await resolve();
    const retry = () => {
      setPending(null);
      void go(resolve, req);
    };
    if (r.kind === 'none') return req.onNone?.();
    if (r.kind === 'consent-needed') return setPending({ kind: 'consent', meta: r.providers[0]!.meta, sends: req.sends, retry });
    if (r.kind === 'locked') return setPending({ kind: 'unlock', retry });
    if (r.kind === 'download-needed')
      return setPending({
        kind: 'download',
        retry,
        cancel: () => {
          setPending(null);
          req.onNone?.();
        },
      });
    setBusy(true);
    try {
      await req.run(r.chain as T[]);
    } finally {
      setBusy(false);
    }
  }

  let gate: ReactNode = null;
  if (pending?.kind === 'consent')
    gate = (
      <ConsentSheet
        sheet={consentSheet(pending.meta, pending.sends)}
        meta={pending.meta}
        onAllow={() => void ai.grantConsent(profileId, pending.meta.id).then(pending.retry)}
        onCancel={() => setPending(null)}
      />
    );
  else if (pending?.kind === 'download')
    gate = (
      <div className="card stack" role="dialog" aria-modal="true" aria-labelledby="od-title" data-testid="ondevice-sheet">
        <h2 id="od-title">{t('ai.od.ask')}</h2>
        <p>{t('ai.od.needsDownload')}</p>
        <OnDeviceGet onDone={pending.retry} />
        <button type="button" className="btn" onClick={pending.cancel}>
          {t('common.cancel')}
        </button>
      </div>
    );
  else if (pending?.kind === 'unlock') gate = <UnlockPrompt onUnlocked={pending.retry} onCancel={() => setPending(null)} onReset={() => setPending(null)} />;

  return {
    gate,
    busy,
    requestLlm: (task, req) => go(() => ai.resolveLlm(profileId, task), req),
    requestStt: (lang, req) => go(() => ai.resolveStt(profileId, lang), req),
  };
}
