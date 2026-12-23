// UI_SPEC §3.15 Mock-Exam room (M6; ADR-0005, ADR-0041): the only place with multiple choice. A short practice set
// from met units; each answer is stored as a 'mock' event (weight 0.3, no rating, never mastery) and never touches
// cards. Optional timed mode: the deadline is checked per answer (no ticking clock on screen, no pressure copy).
// The result is a small skill map. Not an official exam format (F-34); visibly unreviewed.
import { useEffect, useState } from 'react';
import { MOCK_ITEMS, MOCK_SEC_PER_ITEM, mockResult, type MockItem, type MockSection } from '@lw/core';
import { Screen } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { EmptyState } from '../../ui/components/EmptyState';

type Answer = { item: MockItem; choice: string | null };
type Run = { sessionId: string; items: MockItem[]; idx: number; answers: Answer[]; shownAt: number; deadline?: number; picked?: string; timeUp?: boolean };
const SECTIONS: MockSection[] = ['words', 'grammar'];

export function MockExam({ lang }: { lang: string }) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { profile } = useProfile();
  const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
  const [timed, setTimed] = useState(false);
  const [run, setRun] = useState<Run | undefined>();
  const [empty, setEmpty] = useState(false);
  const [busy, setBusy] = useState(false);

  // an empty exam (nothing met yet) is said at once, not after the Start tap (review of 22 Dec 2026); the build only reads
  useEffect(() => {
    if (!profile || run) return;
    let live = true;
    void s.mockExam.build({ profileId: profile.id, lang }).then(
      (b) => live && setEmpty(b.items.length === 0),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [s, profile?.id, lang, run]);

  if (!profile || !entry) return null;
  const pack = entry.pack;
  const now = () => s.clock.now().getTime();
  const done = run !== undefined && (run.timeUp === true || run.idx >= run.items.length);

  const start = async () => {
    setBusy(true);
    try {
      const { sessionId, items } = await s.mockExam.build({ profileId: profile.id, lang });
      if (items.length === 0) {
        setEmpty(true);
        return;
      }
      const t0 = now();
      setRun({ sessionId, items, idx: 0, answers: [], shownAt: t0, ...(timed ? { deadline: t0 + items.length * MOCK_SEC_PER_ITEM * 1000 } : {}) });
    } finally {
      setBusy(false);
    }
  };

  const pick = async (choice: string) => {
    if (!run || run.picked !== undefined) return;
    const at = now();
    if (run.deadline !== undefined && at > run.deadline) {
      setRun({ ...run, timeUp: true, answers: [...run.answers, ...run.items.slice(run.idx).map((item) => ({ item, choice: null }))] });
      return;
    }
    const item = run.items[run.idx]!;
    setRun({ ...run, picked: choice, answers: [...run.answers, { item, choice }] });
    await s.mockExam.answer({ profileId: profile.id, lang, sessionId: run.sessionId, item, choice, rtMs: Math.max(0, at - run.shownAt) });
  };

  const next = () => {
    if (!run) return;
    const { picked: _p, ...rest } = run;
    setRun({ ...rest, idx: run.idx + 1, shownAt: now() });
  };

  const header = (
    <>
      <p className="card" data-testid="exam-banner" role="note">
        {t('exam.banner')}
      </p>
      <p className="muted small">{t('exam.notOfficial')}</p>
    </>
  );

  let body;
  if (!run) {
    body = empty ? (
      <EmptyState testId="exam-empty">{t('exam.empty')}</EmptyState>
    ) : (
      <div className="stack">
        <label className="row">
          <input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} />
          {t('exam.timed', { min: Math.round((MOCK_ITEMS * MOCK_SEC_PER_ITEM) / 60) })}
        </label>
        <button type="button" className="btn btn-primary btn-wide" disabled={busy} onClick={() => void start()} data-testid="exam-start">
          {t('exam.start')}
        </button>
      </div>
    );
  } else if (done) {
    const res = mockResult(run.answers);
    body = (
      <section className="stack" data-testid="exam-result">
        <h2>{t('exam.result')}</h2>
        {run.timeUp && <p className="muted">{t('exam.timeUp')}</p>}
        <ul className="stack">
          {SECTIONS.filter((k) => res[k].asked > 0).map((k) => (
            <li key={k} className="card row" data-testid={`exam-section-${k}`}>
              <strong>{t(`exam.section.${k}`)}</strong>
              <span>{t('exam.sectionScore', { right: res[k].right, asked: res[k].asked })}</span>
            </li>
          ))}
        </ul>
        <button type="button" className="btn" onClick={() => setRun(undefined)}>
          {t('exam.again')}
        </button>
      </section>
    );
  } else {
    const item = run.items[run.idx]!;
    const last = run.idx + 1 >= run.items.length;
    body = (
      <section className="stack" data-testid="exam-item">
        <p className="muted small">{t('exam.progress', { n: run.idx + 1, total: run.items.length })}</p>
        <p className="tl" lang={pack.manifest.bcp47} data-testid="exam-prompt">
          {pack.text.typography.display(item.before)}
          <span aria-label="___">＿＿＿</span>
          {pack.text.typography.display(item.after)}
        </p>
        <div className="stack" role="group" aria-label={t('exam.progress', { n: run.idx + 1, total: run.items.length })}>
          {item.options.map((o) => (
            <button
              key={o}
              type="button"
              className={`btn btn-wide${run.picked === o ? ' btn-primary' : ''}`}
              lang={pack.manifest.bcp47}
              disabled={run.picked !== undefined}
              data-testid="exam-option"
              onClick={() => void pick(o)}
            >
              {pack.text.typography.display(o)}
            </button>
          ))}
        </div>
        {run.picked !== undefined && (
          <div className="stack" data-testid="exam-feedback">
            <p>
              {run.picked === item.answer ? (
                <span className="ok">{t('exam.right')}</span>
              ) : (
                <>
                  {t('exam.answerWas')} <span lang={pack.manifest.bcp47}>{pack.text.typography.display(item.answer)}</span>
                </>
              )}
            </p>
            <button type="button" className="btn btn-primary" onClick={next} data-testid="exam-next">
              {last ? t('exam.finish') : t('exam.next')}
            </button>
          </div>
        )}
      </section>
    );
  }

  return (
    <Screen title={t('exam.title', { lang: pack.manifest.displayName.native ?? lang })} back={{ label: t('common.back'), onClick: () => nav.go('/') }} info={<p>{t('exam.help', { n: MOCK_ITEMS })}</p>}>
      {header}
      {body}
      <p className="muted small">{t('common.unreviewed')}</p>
    </Screen>
  );
}
