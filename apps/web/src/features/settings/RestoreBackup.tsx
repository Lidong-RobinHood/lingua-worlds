// Import with preview (DATA_MODEL §6; UI_SPEC §3.16). Used in Settings and on the welcome screen (new device).
import { useState } from 'react';
import { parseBundle } from '@lw/core';
import type { BackupBundle, BackupPreview } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useServices } from '../../state/services';

export function RestoreBackup({ onDone, asLink }: { onDone(): void | Promise<void>; asLink?: boolean }) {
  const s = useServices();
  const { t, lang } = useI18n();
  const [msg, setMsg] = useState('');
  const [pending, setPending] = useState<{ bundle: BackupBundle; preview: BackupPreview } | undefined>();

  async function pick() {
    setMsg('');
    const f = await s.files.pickFile(['application/json', '.json']);
    if (!f) return;
    const parsed = await parseBundle(await f.text(), s.sha);
    if (!parsed.ok) return setMsg(parsed.error === 'newer-format' ? t('settings.importNewer') : t('settings.importError', { why: parsed.error }));
    setPending({ bundle: parsed.bundle, preview: await s.backup.preview(parsed.bundle) });
  }
  async function confirm() {
    if (!pending) return;
    await s.backup.import(pending.bundle);
    setPending(undefined);
    setMsg(t('settings.imported'));
    await onDone();
  }
  const events = pending?.preview.langs.reduce((n, l) => n + l.events, 0) ?? 0;
  const date = pending ? new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short' }).format(pending.preview.createdAt) : '';
  return (
    <>
      <button type="button" className={asLink ? 'linkbtn' : 'btn'} onClick={() => void pick()}>
        {t('settings.import')}
      </button>
      {msg && <p role="status">{msg}</p>}
      {pending && (
        <div className="card stack" data-testid="import-preview">
          <p>{t('settings.importPreview', { date, events, langs: pending.preview.langs.length })}</p>
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={() => void confirm()}>
              {t('settings.importConfirm')}
            </button>
            <button type="button" className="btn" onClick={() => setPending(undefined)}>
              {t('common.cancel')}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
