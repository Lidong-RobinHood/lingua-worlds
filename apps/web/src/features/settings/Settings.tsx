// UI_SPEC §3.16, M1 subset: UI language, pack roles, backup export/import with preview, storage status,
// network log, delete all data (export offered first).
import { useEffect, useState } from 'react';
import type { RequestLogRow } from '@lw/core';
import { Pills, Screen } from '../../ui/components/Screen';
import { languageName, useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { RestoreBackup } from './RestoreBackup';
import { Appearance } from './Appearance';

function dateStr(ms: number, lang: string): string {
  return new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short' }).format(ms);
}

export function Settings() {
  const s = useServices();
  const { t, lang: uiLang, setLang } = useI18n();
  const nav = useNav();
  const { profile, langs, reload } = useProfile();
  const [msg, setMsg] = useState('');
  const [persisted, setPersisted] = useState<boolean | undefined>();
  const [lastBackup, setLastBackup] = useState<number | undefined>();
  const [log, setLog] = useState<RequestLogRow[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [update, setUpdate] = useState(false);
  const [evening, setEvening] = useState(true);
  const [pieces, setPieces] = useState(true);

  useEffect(() => {
    void s.persistence.persisted().then(setPersisted);
    void s.repos.core.getMeta<number>('lastBackupAt').then(setLastBackup);
    void s.repos.core.listRequestLog(50).then(setLog);
    return s.updateReady.subscribe(setUpdate);
  }, [s]);
  useEffect(() => {
    if (profile) void s.repos.core.getSetting<boolean>(profile.id, 'eveningNew').then((v) => setEvening(v ?? true));
    if (profile) void s.repos.core.getSetting<boolean>(profile.id, 'offerPieces').then((v) => setPieces(v ?? true));
  }, [s, profile]);

  if (!profile) return null;

  async function exportBackup(): Promise<boolean> {
    const bundle = await s.backup.export();
    const text = JSON.stringify(bundle);
    const now = s.clock.now();
    const name = `lingua-worlds-backup-${s.clock.localDayKey(now)}.json`;
    const r = await s.files.saveFile(name, new Blob([text], { type: 'application/json' }));
    if (r === 'cancelled') return false;
    await s.repos.core.setMeta('lastBackupAt', now.getTime());
    await s.repos.core.putBackupMeta({ id: `${now.getTime()}`, ts: now.getTime(), kind: 'file', bytes: text.length, includedSecrets: false });
    setLastBackup(now.getTime());
    setMsg(t('settings.exported'));
    return true;
  }

  async function setRole(lang: string, role: 'study' | 'trial') {
    const row = langs.find((l) => l.lang === lang);
    if (!row) return;
    await s.repos.core.putProfileLang({ ...row, role, updatedAt: s.clock.now().getTime() });
    await reload();
  }

  async function changeUiLang(l: string) {
    setLang(l);
    await s.repos.core.putProfile({ ...profile!, uiLang: l, updatedAt: s.clock.now().getTime() });
    await reload();
  }

  return (
    <Screen title={t('settings.title')} back={{ label: t('common.back'), onClick: () => nav.go('/') }}>
      {msg && <p role="status">{msg}</p>}
      {update && (
        <div className="card row">
          <span>{t('settings.update')}</span>
          <button type="button" className="btn" onClick={() => s.updateReady.apply()}>
            {t('settings.updateNow')}
          </button>
        </div>
      )}

      <h2>{t('settings.profile')}</h2>
      <p>{t('settings.uiLang')}</p>
      <Pills label={t('settings.uiLang')} options={s.uiLangs} value={uiLang} onChange={(l) => void changeUiLang(l)} render={(l) => languageName(l, l)} />
      <p>{t('settings.packs')}</p>
      {langs.map((l) => {
        const m = s.packs.find((p) => p.pack.manifest.lang === l.lang)?.pack.manifest;
        return (
          <div key={l.lang} className="row">
            <strong lang={m?.bcp47}>{m?.displayName.native ?? l.lang}</strong>
            <span className="muted">
              {t(l.role === 'study' ? 'settings.role.study' : 'settings.role.trial')}
              {l.selfRatedLevel ? ` · ${l.selfRatedLevel}` : ''}
            </span>
            <button type="button" className="linkbtn" onClick={() => void setRole(l.lang, l.role === 'study' ? 'trial' : 'study')}>
              {t(l.role === 'study' ? 'settings.makeTrial' : 'settings.makeStudy')}
            </button>
            {l.role === 'study' && (
              <button type="button" className="linkbtn" onClick={() => nav.go(`/placement/${l.lang}`)}>
                {t('placement.check')}
              </button>
            )}
          </div>
        );
      })}

      <Appearance />

      <h2>{t('settings.study')}</h2>
      <label className="row">
        <input
          type="checkbox"
          checked={evening}
          onChange={(e) => {
            setEvening(e.target.checked);
            void s.repos.core.putSetting({ profileId: profile.id, key: 'eveningNew', value: e.target.checked, updatedAt: s.clock.now().getTime() });
          }}
        />
        <span>{t('settings.eveningNew')}</span>
      </label>
      <p className="muted small">{t('settings.eveningNewHelp')}</p>
      <label className="row">
        <input
          type="checkbox"
          data-testid="offer-pieces"
          checked={pieces}
          onChange={(e) => {
            setPieces(e.target.checked);
            void s.repos.core.putSetting({ profileId: profile.id, key: 'offerPieces', value: e.target.checked, updatedAt: s.clock.now().getTime() });
          }}
        />
        <span>{t('settings.offerPieces')}</span>
      </label>
      <p className="muted small">{t('settings.offerPiecesHelp')}</p>

      <h2>{t('settings.backup')}</h2>
      <p className="muted small">{t('settings.lastBackup', { date: lastBackup ? dateStr(lastBackup, uiLang) : t('settings.never') })}</p>
      <div className="row">
        <button type="button" className="btn" onClick={() => void exportBackup()}>
          {t('settings.export')}
        </button>
        <RestoreBackup
          onDone={async () => {
            await reload();
            setMsg(t('settings.imported'));
          }}
        />
      </div>

      <h2>{t('settings.storage')}</h2>
      <p className="muted small">{persisted ? t('settings.persisted') : t('settings.notPersisted')}</p>

      <h2>{t('ai.settings.title')}</h2>
      <p className="muted small">{t('ai.settings.short')}</p>
      <button type="button" className="btn" onClick={() => nav.go('/settings/ai')}>
        {t('ai.settings.open')}
      </button>

      <h2>{t('settings.privacy')}</h2>
      <h3>{t('settings.netlog')}</h3>
      <button type="button" className="linkbtn" onClick={() => nav.go('/settings/netlog')}>
        {t('netlog.open')}
      </button>
      {log.length === 0 ? (
        <p className="muted small">{t('settings.netlogEmpty')}</p>
      ) : (
        <table>
          <tbody>
            {log.map((r) => (
              <tr key={r.seq ?? r.ts}>
                <td>{dateStr(r.ts, uiLang)}</td>
                <td>{r.purpose}</td>
                <td>{r.origin}</td>
                <td>{String(r.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {!confirmDelete ? (
        <button type="button" className="btn" onClick={() => setConfirmDelete(true)}>
          {t('settings.delete')}
        </button>
      ) : (
        <div className="card stack" role="alertdialog" aria-label={t('settings.delete')}>
          <p>{t('settings.deleteAsk')}</p>
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={() => void exportBackup()}>
              {t('settings.deleteExport')}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() =>
                void s.deleteAll().then(() => {
                  nav.go('/welcome', { replace: true });
                  s.reload();
                })
              }
            >
              {t('settings.deleteNow')}
            </button>
            <button type="button" className="btn" onClick={() => setConfirmDelete(false)}>
              {t('common.cancel')}
            </button>
          </div>
        </div>
      )}
    </Screen>
  );
}
