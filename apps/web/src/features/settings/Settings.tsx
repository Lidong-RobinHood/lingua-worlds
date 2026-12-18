// UI_SPEC §3.16, M1 subset: UI language, pack roles, backup export/import with preview, storage status,
// network log, delete all data (export offered first).
import { useEffect, useState } from 'react';
import type { RequestLogRow } from '@lw/core';
import { Pills, Screen, Sheet } from '../../ui/components/Screen';
import { Row, RowGroup, SwitchRow } from '../../ui/components/Kit';
import { HeadInfo, InfoButton } from '../../ui/components/InfoButton';
import { useToast } from '../../state/toast';
import { languageName, useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { parsePath, useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { RestoreBackup } from './RestoreBackup';
import { Appearance } from './Appearance';
import { WeeklyGoalSetting } from '../rewards/WeeklyGoalSetting';
import { GOAL_CHOICES, useDailyGoal } from '../../state/goal';
import { InfoButton } from '../../ui/components/InfoButton';

function dateStr(ms: number, lang: string): string {
  return new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short' }).format(ms);
}

export function Settings() {
  const s = useServices();
  const { t, lang: uiLang, setLang } = useI18n();
  const nav = useNav();
  const toast = useToast();
  const { profile, langs, reload } = useProfile();
  const [persisted, setPersisted] = useState<boolean | undefined>();
  const [lastBackup, setLastBackup] = useState<number | undefined>();
  const [log, setLog] = useState<RequestLogRow[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [update, setUpdate] = useState(false);
  const [evening, setEvening] = useState(true);
  const [pieces, setPieces] = useState(true);
  const [romanised, setRomanised] = useState(false);
  // ADR-0086: the daily goal, keeping data and the install tip moved here from the first run
  const goal = useDailyGoal();
  /** Back returns where Settings was opened from: Me (the Progress tab) or Today */
  const backTo = parsePath(nav.path).query.from === 'me' ? '/progress' : '/';

  useEffect(() => {
    void s.persistence.persisted().then(setPersisted);
    void s.repos.core.getMeta<number>('lastBackupAt').then(setLastBackup);
    void s.repos.core.listRequestLog(50).then(setLog);
    return s.updateReady.subscribe(setUpdate);
  }, [s]);
  useEffect(() => {
    if (profile) void s.repos.core.getSetting<boolean>(profile.id, 'eveningNew').then((v) => setEvening(v ?? true));
    if (profile) void s.repos.core.getSetting<boolean>(profile.id, 'offerPieces').then((v) => setPieces(v ?? true));
    if (profile) void s.repos.core.getSetting<boolean>(profile.id, 'showRomanised').then((v) => setRomanised(v ?? false));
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
    toast.show(t('settings.exported'));
    return true;
  }

  async function changeUiLang(l: string) {
    setLang(l);
    await s.repos.core.putProfile({ ...profile!, uiLang: l, updatedAt: s.clock.now().getTime() });
    await reload();
  }

  const putSetting = (key: string, value: boolean) => {
    void s.repos.core.putSetting({ profileId: profile.id, key, value, updatedAt: s.clock.now().getTime() });
    toast.show(t('toast.saved'));
  };
  // ADR-0052 addendum 2: "Show romaji"-type setting, offered only when an enabled pack declares a romanisation
  const romanNames = [
    ...new Set(
      langs
        .filter((l) => l.enabled)
        .map((l) => s.packs.find((p) => p.pack.manifest.lang === l.lang)?.pack.romanisation?.name)
        .filter((x): x is string => !!x),
    ),
  ].join(' / ');
  const langNames = langs
    .filter((l) => l.enabled)
    .map((l) => s.packs.find((p) => p.pack.manifest.lang === l.lang)?.pack.manifest.displayName.native ?? l.lang)
    .join(' · ');

  return (
    <Screen title={t('settings.title')} back={{ label: t('common.back'), onClick: () => nav.go(backTo) }}>
      {update && (
        <div className="card stack">
          <p>{t('settings.update')}</p>
          <button type="button" className="btn btn-primary" onClick={() => s.updateReady.apply()}>
            {t('settings.updateNow')}
          </button>
        </div>
      )}

      <h2 className="section-title">{t('settings.profile')}</h2>
      <RowGroup>
        <Row icon="globe" title={t('langs.title')} subtitle={langNames} onClick={() => nav.go('/languages')} />
        <Row icon="chat" title={t('settings.known')} subtitle={t('settings.knownHelp')} testId="known-row" onClick={() => nav.go('/settings/known')} />
        <div className="list-row row-block">
          <span className="title-row">
            <span className="row-title" id="ui-lang-label">
              {t('settings.uiLang')}
            </span>
            <InfoButton about={t('settings.uiLang')} testId="ui-lang-info">
              <p data-testid="ui-lang-help">{t('settings.uiLangHelp')}</p>
            </InfoButton>
          </span>
          <Pills variant="seg" label={t('settings.uiLang')} options={s.uiLangs} value={uiLang} onChange={(l) => void changeUiLang(l)} render={(l) => languageName(l, l)} />
        </div>
      </RowGroup>

      <Appearance />

      <h2 className="section-title">{t('settings.study')}</h2>
      <RowGroup>
        {/* rendered once the stored goal is read, so the chosen pill does not fade in under a contrast check */}
        {goal && (
          <div className="list-row row-block" data-testid="daily-goal-setting">
            <span className="row-title">{t('goal.title')}</span>
            <Pills label={t('goal.title')} options={GOAL_CHOICES} value={goal.chosen ?? goal.goal} onChange={(n) => goal.choose(n)} render={(n) => t('home.min', { n })} />
          </div>
        )}
        <WeeklyGoalSetting />
        <SwitchRow
          icon="clock"
          title={t('settings.eveningNew')}
          info={<p>{t('settings.eveningNewHelp')}</p>}
          checked={evening}
          onChange={(v) => {
            setEvening(v);
            putSetting('eveningNew', v);
          }}
        />
        <SwitchRow
          icon="sparkle"
          title={t('settings.offerPieces')}
          info={<p>{t('settings.offerPiecesHelp')}</p>}
          testId="offer-pieces"
          checked={pieces}
          onChange={(v) => {
            setPieces(v);
            putSetting('offerPieces', v);
          }}
        />
        {romanNames && (
          <SwitchRow
            icon="globe"
            title={t('settings.showRomanised', { name: romanNames })}
            info={<p>{t('settings.showRomanisedHelp')}</p>}
            testId="show-romanised"
            checked={romanised}
            onChange={(v) => {
              setRomanised(v);
              putSetting('showRomanised', v);
            }}
          />
        )}
      </RowGroup>

      <HeadInfo
        title={t('settings.backup')}
        info={
          <>
            {persisted && <p data-testid="persist-status">{t('settings.persisted')}</p>}
            <p>{t('welcome.persist')}</p>
            <p className="muted small">{t('welcome.install')}</p>
          </>
        }
      />
      <RowGroup>
        <Row icon="save" tone="ok" title={t('settings.export')} subtitle={t('settings.lastBackup', { date: lastBackup ? dateStr(lastBackup, uiLang) : t('settings.never') })} onClick={() => void exportBackup()} />
        <div className="list-row row-block">
          <RestoreBackup
            onDone={async () => {
              await reload();
            }}
          />
        </div>
      </RowGroup>
      {/* ADR-0087: the calm "kept" note and the how-to sit behind the Backup heading's ⓘ; the "may clear" warning and
          the "Keep my data" button (ADR-0086, moved here from the first run) stay in view */}
      {persisted === false && (
        <div className="row" style={{ alignItems: 'center', gap: 'var(--s-2)', flexWrap: 'wrap' }}>
          <p className="muted small grow" data-testid="persist-status" role="status">
            {t('settings.notPersisted')}
          </p>
          <button type="button" className="btn" data-testid="persist-ask" onClick={() => void s.persistence.persist().then((ok) => (setPersisted(ok), toast.show(ok ? t('welcome.persistOk') : t('welcome.persistNo'))))}>
            {t('welcome.persistButton')}
          </button>
        </div>
      )}

      <HeadInfo title={t('ai.settings.title')} info={<p>{t('ai.settings.short')}</p>} />
      <RowGroup>
        <Row icon="bolt" tone="accent" title={t('ai.settings.open')} onClick={() => nav.go('/settings/ai')} />
      </RowGroup>

      <h2 className="section-title">{t('settings.privacy')}</h2>
      <RowGroup>
        <Row icon="shield" tone="ok" title={t('settings.netlog')} subtitle={log.length === 0 ? t('settings.netlogEmpty') : undefined} value={log.length > 0 ? String(log.length) : undefined} onClick={() => nav.go('/settings/netlog')} />
        <Row icon="info" title={t('home.about')} subtitle={t('about.version', { v: s.appVersion })} onClick={() => nav.go('/about')} />
      </RowGroup>

      <button type="button" className="linkbtn quiet" onClick={() => setConfirmDelete(true)}>
        {t('settings.delete')}
      </button>
      {confirmDelete && (
        <Sheet
          label={t('settings.delete')}
          onClose={() => setConfirmDelete(false)}
          testId="delete-sheet"
          actions={
            <>
              <button type="button" className="btn btn-primary btn-wide" onClick={() => void exportBackup()}>
                {t('settings.deleteExport')}
              </button>
              <button
                type="button"
                className="btn btn-wide"
                onClick={() =>
                  void s.deleteAll().then(() => {
                    nav.go('/welcome', { replace: true });
                    s.reload();
                  })
                }
              >
                {t('settings.deleteNow')}
              </button>
            </>
          }
        >
          <h2>{t('settings.delete')}</h2>
          <p>{t('settings.deleteAsk')}</p>
        </Sheet>
      )}
    </Screen>
  );
}
