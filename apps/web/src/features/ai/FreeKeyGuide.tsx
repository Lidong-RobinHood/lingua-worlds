// ADR-0066 "Get a free AI key": an optional, skippable 2-minute step (onboarding and Settings → AI). It names the
// one free-tier provider (FREE_KEY_GUIDE), links to its key page, says plainly what is sent and to whom, sets the
// passphrase if needed, saves the pasted key into the encrypted vault, and offers "Test" (one tiny request, logged).
// Saving after this disclosure is the provider's one-time consent (PROMPTS §0.1); nothing is sent on save.
import { useCallback, useEffect, useState } from 'react';
import { FREE_KEY_GUIDE, PROVIDERS } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import { DataUse, UnlockPrompt } from './AiGate';

const cfg = PROVIDERS.find((p) => p.meta.id === FREE_KEY_GUIDE.providerId)!;

export function FreeKeyGuide({ onClose, onSaved }: { onClose(): void; onSaved?(): void }) {
  const { ai } = useServices();
  const { t } = useI18n();
  const { profile } = useProfile();
  const pid = profile?.id ?? '';
  const provider = cfg.meta.label;
  const [vault, setVault] = useState<{ protected: boolean; unlocked: boolean } | null>(null);
  const [has, setHas] = useState(false);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const refresh = useCallback(async () => {
    setVault({ protected: await ai.vault.isPassphraseProtected(), unlocked: ai.vault.isUnlocked() });
    if (pid) setHas(await ai.hasKey(pid, cfg.keyId));
  }, [ai, pid]);
  useEffect(() => void refresh(), [refresh]);
  if (!vault) return null;

  async function save() {
    setBusy(true);
    await ai.saveGuidedKey(pid, draft);
    setDraft('');
    setBusy(false);
    setMsg(t('ai.free.saved'));
    await refresh();
    onSaved?.();
  }
  async function test() {
    setMsg(t('ai.testing'));
    const r = await ai.testConnection(pid, cfg.meta.id);
    setMsg(r.ok ? t('ai.testOk') : t('ai.testFail', { detail: r.detail }));
  }

  return (
    <section className="card stack" aria-labelledby="free-key-title" data-testid="free-key-guide">
      <h2 id="free-key-title">{t('ai.free.title')}</h2>
      <p>{t('ai.free.intro', { provider })}</p>
      <p className="small" data-testid="free-key-sends">
        {t('ai.free.sends', { provider })}
      </p>
      <DataUse meta={cfg.meta} />
      <p>{t('ai.free.step1', { provider })}</p>
      <p>
        <a href={FREE_KEY_GUIDE.keyPageUrl} target="_blank" rel="noopener noreferrer">
          {t('ai.free.link', { provider })}
        </a>
      </p>
      {!vault.protected ? (
        <>
          <p>{t('ai.free.step2')}</p>
          <PassphraseSetup onDone={() => void refresh()} />
        </>
      ) : !vault.unlocked ? (
        <UnlockPrompt onUnlocked={() => void refresh()} onReset={() => void refresh()} />
      ) : has ? (
        <p role="status">{t('ai.keySaved')}</p>
      ) : (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <label className="stack">
            <span>{t('ai.free.step3')}</span>
            <input type="password" autoComplete="off" value={draft} onChange={(e) => setDraft(e.target.value)} />
          </label>
          <button type="submit" className="btn btn-primary" disabled={busy || !draft.trim()}>
            {t('ai.free.save')}
          </button>
        </form>
      )}
      {msg && <p role="status">{msg}</p>}
      <div className="row">
        {has && vault.unlocked && (
          <button type="button" className="btn" onClick={() => void test()}>
            {t('ai.free.test')}
          </button>
        )}
        <button type="button" className="linkbtn" onClick={onClose}>
          {has ? t('common.continue') : t('ai.free.skip')}
        </button>
      </div>
    </section>
  );
}

export function PassphraseSetup({ onDone }: { onDone(): void }) {
  const { ai } = useServices();
  const { t } = useI18n();
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [busy, setBusy] = useState(false);
  const short = a.length > 0 && a.length < 8;
  const mismatch = b.length > 0 && a !== b;
  return (
    <form
      className="card stack"
      data-testid="passphrase-setup"
      onSubmit={(e) => {
        e.preventDefault();
        setBusy(true);
        void ai.vault.setupPassphrase(a).then(() => {
          setBusy(false);
          setA('');
          setB('');
          onDone();
        });
      }}
    >
      <p>{t('ai.vault.setupBody')}</p>
      <label className="stack">
        <span>{t('ai.passphrase')}</span>
        <input type="password" autoComplete="new-password" value={a} onChange={(e) => setA(e.target.value)} />
      </label>
      <label className="stack">
        <span>{t('ai.passphraseRepeat')}</span>
        <input type="password" autoComplete="new-password" value={b} onChange={(e) => setB(e.target.value)} />
      </label>
      {short && <p className="small">{t('ai.vault.short')}</p>}
      {mismatch && <p className="small">{t('ai.vault.mismatch')}</p>}
      <button type="submit" className="btn btn-primary" disabled={busy || a.length < 8 || a !== b}>
        {t('ai.vault.setup')}
      </button>
    </form>
  );
}
