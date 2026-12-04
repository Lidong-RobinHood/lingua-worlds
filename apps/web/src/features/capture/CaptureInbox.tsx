// UI_SPEC §3.10 (M3): the capture inbox. Each kept word shows its source sentence; "add" makes a user unit of kind
// 'captured' with that sentence as its first context (labelled "learning" until it has CAPTURE_LEARNING_CONTEXTS
// sentences, TEST_PLAN E8); "let it go" dismisses it. Edit and "add all" are not built yet (ADR-0042).
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CAPTURE_LEARNING_CONTEXTS, capturedStatus } from '@lw/core';
import type { CaptureRow, CapturedUnitJson, UserUnitRow } from '@lw/core';
import { Screen, Skeleton } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { EmptyState } from '../../ui/components/EmptyState';

interface LangInbox {
  lang: string;
  tl: string;
  name: string;
  inbox: CaptureRow[];
  units: UserUnitRow[];
}

export function CaptureInbox() {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  // ADR-0048 addendum 2: the inbox of THE current language only
  const { profile, langs: allLangs, currentLang } = useProfile();
  const langs = useMemo(() => allLangs.filter((l) => l.lang === currentLang), [allLangs, currentLang]);
  const [data, setData] = useState<LangInbox[] | undefined>();
  const [status, setStatus] = useState('');
  const load = useCallback(async () => {
    if (!profile) return;
    const out: LangInbox[] = [];
    for (const l of langs.filter((x) => x.enabled)) {
      const m = s.packs.find((p) => p.pack.manifest.lang === l.lang)?.pack.manifest;
      if (!m) continue;
      const [inbox, units] = await Promise.all([s.reader.inbox(profile.id, l.lang), s.reader.capturedUnits(profile.id, l.lang)]);
      out.push({ lang: l.lang, tl: m.bcp47, name: m.displayName.native ?? l.lang, inbox: inbox.sort((a, b) => b.ts - a.ts), units: units.sort((a, b) => b.updatedAt - a.updatedAt) });
    }
    setData(out);
  }, [s, profile, langs]);
  useEffect(() => {
    void load();
  }, [load]);
  if (!profile) return null;

  const add = async (lang: string, c: CaptureRow) => {
    await s.reader.addCapture(profile.id, lang, c);
    setStatus(t('capture.added', { n: CAPTURE_LEARNING_CONTEXTS }));
    await load();
  };
  const dismiss = async (lang: string, c: CaptureRow) => {
    await s.reader.dismissCapture(lang, c);
    setStatus(t('capture.dismissed'));
    await load();
  };
  const empty = data && data.every((d) => d.inbox.length === 0);
  return (
    <Screen title={t('capture.title')} back={{ label: t('common.back'), onClick: () => nav.go('/practice') }}>
      <p className="small">{t('capture.intro')}</p>
      <p role="status" aria-live="polite" className="small">
        {status}
      </p>
      {!data && <Skeleton label={t('common.loading')} />}
      {empty && <EmptyState>{t('capture.empty')}</EmptyState>}
      {data?.map((d) => (
        <section key={d.lang} aria-labelledby={data.length > 1 ? `cap-${d.lang}` : undefined} className="stack">
          {data.length > 1 && (
            <h2 id={`cap-${d.lang}`} lang={d.tl}>
              {d.name}
            </h2>
          )}
          {d.inbox.length > 0 && (
            <ul className="plain stack" data-testid={`inbox-${d.lang}`}>
              {d.inbox.map((c) => (
                <li key={c.id} className="card stack" data-testid="capture-item">
                  <strong className="tl" lang={d.tl}>
                    {c.text}
                  </strong>
                  {c.context && (
                    <span className="small" lang={d.tl}>
                      {c.context}
                    </span>
                  )}
                  <span className="muted small">{t(`capture.source.${c.source}`)}</span>
                  <span className="row">
                    <button type="button" className="btn btn-primary" onClick={() => void add(d.lang, c)} aria-label={`${t('capture.add')}: ${c.text}`}>
                      {t('capture.add')}
                    </button>
                    <button type="button" className="btn" onClick={() => void dismiss(d.lang, c)} aria-label={`${t('capture.dismiss')}: ${c.text}`}>
                      {t('capture.dismiss')}
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {d.units.length > 0 && (
            <>
              <h3 id={`mine-${d.lang}`}>{t('capture.mine')}</h3>
              <ul className="plain stack" aria-labelledby={`mine-${d.lang}`} data-testid={`mine-${d.lang}`}>
                {d.units.map((u) => {
                  const j = u.json as CapturedUnitJson;
                  const st = capturedStatus(j);
                  return (
                    <li key={u.id} className="row" data-testid="captured-unit" data-status={st}>
                      <span className="tl" lang={d.tl}>
                        {j.text}
                      </span>
                      <span className="badge">{st === 'learning' ? t('capture.learning', { n: j.contexts.length, m: CAPTURE_LEARNING_CONTEXTS }) : t('capture.ready', { n: j.contexts.length })}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>
      ))}
    </Screen>
  );
}
