// UI_SPEC §3.16 "AI & speech providers", PRIVACY §3.3–§4, PROMPTS §0.1, ADR-0031: passphrase first, then keys;
// per provider: use toggle (chain in the listed order, suggested Mistral → Groq), model, data-use badge, terms
// date, region note, key entry and "Test connection" (a learner action; consent sheet first). Speech: Groq Whisper
// (Groq key) and the browser's recogniser where it exists; the speech-recognition check per study pack.
import { useCallback, useEffect, useState } from 'react';
import { PROVIDER_IDS, STT_CHECK_SETTINGS_KEY, consentSheet, sttCheckPassed } from '@lw/core';
import type { ConsentRecord, ProviderConfig, ProviderConfigRow, ProviderKind, SttCheckSetting } from '@lw/core';
import { Screen } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { ConsentSheet, DataUse, UnlockPrompt } from '../ai/AiGate';
import { LocalSpeechCard, SpeechRouteLine } from '../speech/LocalSpeechCard';

interface VaultState {
  protected: boolean;
  unlocked: boolean;
}

export function AiSettings() {
  const s = useServices();
  const { ai } = s;
  const { t } = useI18n();
  const nav = useNav();
  const { profile, langs } = useProfile();
  const pid = profile?.id ?? '';
  const [vault, setVault] = useState<VaultState | null>(null);
  const [rows, setRows] = useState<ProviderConfigRow[]>([]);
  const [suggested, setSuggested] = useState(true);
  const [keys, setKeys] = useState<Record<string, boolean>>({});
  const [consent, setConsent] = useState<ConsentRecord>({});
  const [webSpeech, setWebSpeech] = useState(false);
  const [sttCheck, setSttCheck] = useState<SttCheckSetting | undefined>();
  const [msg, setMsg] = useState<Record<string, string>>({});
  const [sheetFor, setSheetFor] = useState<ProviderConfig | null>(null);
  const [lockPrompt, setLockPrompt] = useState(false);

  const refresh = useCallback(async () => {
    if (!pid) return;
    setVault({ protected: await ai.vault.isPassphraseProtected(), unlocked: ai.vault.isUnlocked() });
    const c = await ai.configsOrSuggested(pid);
    setRows(c.rows);
    setSuggested(c.suggested);
    const k: Record<string, boolean> = {};
    for (const p of ai.providers) if (p.meta.needsKey) k[p.keyId] = await ai.hasKey(pid, p.keyId);
    setKeys(k);
    setConsent(await ai.consent(pid));
    setSttCheck(await s.repos.core.getSetting<SttCheckSetting>(pid, STT_CHECK_SETTINGS_KEY));
  }, [ai, pid, s.repos]);

  useEffect(() => {
    void refresh();
    const lang = langs[0]?.lang;
    const bcp = s.packs.find((p) => p.pack.manifest.lang === lang)?.pack.manifest.bcp47 ?? '';
    void ai.sttAvailable(PROVIDER_IDS.webSpeech, bcp).then(setWebSpeech);
  }, [refresh, ai, langs, s.packs]);

  if (!profile || !vault) return null;
  const speechLang = s.packs.find((p) => p.pack.manifest.lang === langs[0]?.lang)?.pack.manifest.bcp47 ?? '';

  const rowOf = (kind: ProviderKind) => rows.find((r) => r.kind === kind && r.task === 'default');
  const inChain = (kind: ProviderKind, id: string) => !!rowOf(kind)?.enabled && !!rowOf(kind)?.chain.includes(id);
  // the speech check is offered only once an STT provider is really usable (saved, switched on, key present)
  const sttUsable = !suggested && !!rowOf('stt')?.enabled && (rowOf('stt')?.chain ?? []).some((id) => {
    const c = ai.providers.find((p) => p.meta.id === id);
    return !!c && (!c.meta.needsKey || !!keys[c.keyId]);
  });
  const say = (id: string, text: string) => setMsg((m) => ({ ...m, [id]: text }));

  async function saveRow(kind: ProviderKind, change: (r: ProviderConfigRow) => ProviderConfigRow) {
    // the first save stores every suggested row so the chains stay consistent
    const next = rows.map((r) => (r.kind === kind && r.task === 'default' ? change(r) : r));
    for (const r of next) await ai.saveConfig(r);
    await refresh();
  }

  function toggle(kind: ProviderKind, list: readonly ProviderConfig[], id: string, on: boolean) {
    void saveRow(kind, (r) => {
      const chain = list.map((p) => p.meta.id).filter((x) => (x === id ? on : r.chain.includes(x)));
      return { ...r, chain, enabled: chain.length > 0 };
    });
  }

  function setModel(id: string, model: string) {
    void saveRow('llm', (r) => {
      const m = { ...(r.modelOverrides ?? {}) };
      if (model.trim()) m[id] = model.trim();
      else delete m[id];
      return { ...r, modelOverrides: m };
    });
  }

  async function test(p: ProviderConfig, consented = false) {
    if (!consented && !consent[p.meta.id]) return setSheetFor(p);
    if (vault?.protected && !ai.vault.isUnlocked()) {
      await refresh();
      return setLockPrompt(true);
    }
    setLockPrompt(false);
    say(p.meta.id, t('ai.testing'));
    const r = await ai.testConnection(pid, p.meta.id);
    say(p.meta.id, r.ok ? t('ai.testOk') : t('ai.testFail', { detail: r.detail }));
  }

  return (
    <Screen title={t('ai.settings.title')} back={{ label: t('common.back'), onClick: () => nav.go('/settings/profile') }}>
      <p>{t('ai.settings.intro')}</p>

      <h2>{t('ai.vault.title')}</h2>
      <p className="muted small">{t('ai.vault.limits')}</p>
      {!vault.protected ? (
        <PassphraseSetup onDone={() => void refresh()} />
      ) : vault.unlocked ? (
        <div className="row">
          <span>{t('ai.vault.unlocked')}</span>
          <button type="button" className="btn" onClick={() => void ai.vault.lock().then(refresh)}>
            {t('ai.vault.lock')}
          </button>
        </div>
      ) : (
        <UnlockPrompt onUnlocked={() => void refresh()} onReset={() => void refresh()} />
      )}
      {lockPrompt && vault.protected && !vault.unlocked && <p role="status">{t('ai.unlock.first')}</p>}

      {sheetFor && (
        <ConsentSheet
          sheet={consentSheet(sheetFor.meta, sheetFor.meta.id === PROVIDER_IDS.groqWhisper || sheetFor.meta.id === PROVIDER_IDS.webSpeech ? 'audio' : 'text-and-exercise')}
          meta={sheetFor.meta}
          onAllow={() => {
            const p = sheetFor;
            setSheetFor(null);
            void ai.grantConsent(pid, p.meta.id).then(async (c) => {
              setConsent(c);
              if (ai.llmProviders.includes(p)) await test(p, true);
            });
          }}
          onCancel={() => setSheetFor(null)}
        />
      )}

      <h2>{t('ai.llm.title')}</h2>
      <p className="muted small">{t('ai.llm.help')}</p>
      {ai.llmProviders.map((p) => (
        <section key={p.meta.id} className="card stack" aria-labelledby={`prov-${p.meta.id}`} data-testid={`provider-${p.meta.id}`}>
          <div className="row">
            <h3 id={`prov-${p.meta.id}`}>{p.meta.label}</h3>
            {(p.meta.id === PROVIDER_IDS.mistral || p.meta.id === PROVIDER_IDS.groq) && <span className="badge">{t('ai.suggested')}</span>}
          </div>
          <label className="row">
            <input type="checkbox" checked={inChain('llm', p.meta.id)} onChange={(e) => toggle('llm', ai.llmProviders, p.meta.id, e.target.checked)} />
            <span>{t('ai.use', { provider: p.meta.label })}</span>
          </label>
          <DataUse meta={p.meta} />
          <ModelField p={p} value={rowOf('llm')?.modelOverrides?.[p.meta.id] ?? ''} onSave={(m) => setModel(p.meta.id, m)} />
          <KeyField p={p} has={!!keys[p.keyId]} vault={vault} onChange={() => void refresh()} />
          <div className="row">
            <button type="button" className="btn" disabled={!keys[p.keyId]} onClick={() => void test(p)}>
              {t('ai.test')}
            </button>
            {msg[p.meta.id] && <span role="status">{msg[p.meta.id]}</span>}
          </div>
        </section>
      ))}

      <h2>{t('ai.stt.title')}</h2>
      <p className="muted small">{t('ai.stt.help')}</p>
      <SpeechRouteLine lang={speechLang} stamp={rows} />
      <LocalSpeechCard onChange={() => void refresh()} />
      {ai.sttProviders
        .filter((p) => p.meta.privacy !== 'local' && (p.meta.id !== PROVIDER_IDS.webSpeech || webSpeech))
        .map((p) => (
          <section key={p.meta.id} className="card stack" aria-labelledby={`prov-${p.meta.id}`} data-testid={`provider-${p.meta.id}`}>
            <h3 id={`prov-${p.meta.id}`}>{p.meta.label}</h3>
            <label className="row">
              <input type="checkbox" checked={inChain('stt', p.meta.id)} onChange={(e) => toggle('stt', ai.sttProviders, p.meta.id, e.target.checked)} />
              <span>{t('ai.use', { provider: p.meta.label })}</span>
            </label>
            <DataUse meta={p.meta} />
            {p.meta.needsKey && <p className="small muted">{keys[p.keyId] ? t('ai.stt.sharedKeySaved') : t('ai.stt.sharedKey')}</p>}
          </section>
        ))}
      {sttUsable && (
        <>
          <h3>{t('stt.check.title')}</h3>
          <p className="muted small">{t('stt.check.help')}</p>
          {langs
            .filter((l) => l.role === 'study')
            .map((l) => {
              const m = s.packs.find((p) => p.pack.manifest.lang === l.lang)?.pack.manifest;
              const passed = (rowOf('stt')?.chain ?? []).some((id) => sttCheckPassed(sttCheck, l.lang, id));
              return (
                <div key={l.lang} className="row">
                  <strong lang={m?.bcp47}>{m?.displayName.native ?? l.lang}</strong>
                  <span className="muted small">{passed ? t('stt.check.passed') : t('stt.check.notYet')}</span>
                  <button type="button" className="linkbtn" onClick={() => nav.go(`/speech-check/${l.lang}`)}>
                    {t('stt.check.open')}
                  </button>
                </div>
              );
            })}
        </>
      )}

      <h2>{t('settings.netlog')}</h2>
      <button type="button" className="linkbtn" onClick={() => nav.go('/settings/netlog')}>
        {t('netlog.open')}
      </button>
    </Screen>
  );
}

function PassphraseSetup({ onDone }: { onDone(): void }) {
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

function ModelField({ p, value, onSave }: { p: ProviderConfig; value: string; onSave(m: string): void }) {
  const { t } = useI18n();
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const required = !p.defaultModel;
  return (
    <div className="stack">
      <label className="stack">
        <span>{required ? t('ai.modelRequired') : t('ai.model')}</span>
        <input type="text" value={draft} placeholder={p.defaultModel ?? ''} onChange={(e) => setDraft(e.target.value)} onBlur={() => draft !== value && onSave(draft)} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
      </label>
      {required && !value && <p className="small muted">{t('ai.modelMissing')}</p>}
    </div>
  );
}

function KeyField({ p, has, vault, onChange }: { p: ProviderConfig; has: boolean; vault: VaultState; onChange(): void }) {
  const { ai } = useServices();
  const { profile } = useProfile();
  const { t } = useI18n();
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const pid = profile?.id ?? '';
  if (has)
    return (
      <div className="row">
        <span>{t('ai.keySaved')}</span>
        <button type="button" className="linkbtn" onClick={() => void ai.removeKey(pid, p.keyId).then(onChange)}>
          {t('ai.keyRemove')}
        </button>
      </div>
    );
  if (!vault.protected) return <p className="small muted">{t('ai.keyNeedsVault')}</p>;
  if (!vault.unlocked) return <p className="small muted">{t('ai.keyNeedsUnlock')}</p>;
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        setBusy(true);
        void ai.setKey(pid, p.keyId, draft).then(() => {
          setDraft('');
          setBusy(false);
          onChange();
        });
      }}
    >
      <label className="stack">
        <span>{t('ai.key', { provider: p.meta.label })}</span>
        <input type="password" autoComplete="off" value={draft} onChange={(e) => setDraft(e.target.value)} />
      </label>
      <p className="small muted">{t('ai.keyGuidance')}</p>
      <button type="submit" className="btn" disabled={busy || !draft.trim()}>
        {t('ai.keySave')}
      </button>
    </form>
  );
}
