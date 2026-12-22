// PRIVACY P7 / UI_SPEC §3.16 Privacy: every outbound request (time, provider, purpose, size, result), newest first.
// The log never holds a key, a body or a full URL: only the origin.
import { useEffect, useState } from 'react';
import type { RequestLogRow } from '@lw/core';
import { Screen } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useTAi } from '../ai/useTAi';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';

export function NetworkLog() {
  const s = useServices();
  const { lang } = useI18n();
  const t = useTAi();
  const nav = useNav();
  const [rows, setRows] = useState<RequestLogRow[] | null>(null);
  useEffect(() => {
    void s.repos.core.listRequestLog().then(setRows);
  }, [s]);
  const label = (id?: string) => s.ai.providers.find((p) => p.meta.id === id)?.meta.label ?? id ?? '—';
  const fmt = (ms: number) => new Intl.DateTimeFormat(lang, { dateStyle: 'short', timeStyle: 'medium' }).format(ms);
  return (
    <Screen title={t('netlog.title')} back={{ label: t('common.back'), onClick: () => nav.go('/settings/profile') }}>
      <p className="muted small">{t('netlog.help')}</p>
      {rows === null ? null : rows.length === 0 ? (
        <p>{t('settings.netlogEmpty')}</p>
      ) : (
        <>
          <table data-testid="netlog">
            <thead>
              <tr>
                <th scope="col">{t('netlog.time')}</th>
                <th scope="col">{t('netlog.provider')}</th>
                <th scope="col">{t('netlog.purpose')}</th>
                <th scope="col">{t('netlog.origin')}</th>
                <th scope="col">{t('netlog.bytes')}</th>
                <th scope="col">{t('netlog.status')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.seq ?? r.ts}>
                  <td>{fmt(r.ts)}</td>
                  <td>{label(r.providerId)}</td>
                  <td>{r.purpose}</td>
                  <td>{r.origin}</td>
                  <td>{r.bytesOut}</td>
                  <td>{String(r.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button type="button" className="btn" onClick={() => void s.repos.core.clearRequestLog().then(() => setRows([]))}>
            {t('netlog.clear')}
          </button>
        </>
      )}
    </Screen>
  );
}
