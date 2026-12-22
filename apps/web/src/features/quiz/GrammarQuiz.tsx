// ADR-0061 grammar quiz (UI_SPEC §3.19): 8 mixed questions over met grammar points — options, ★ ordering with pieces,
// tap the mistake — then calm feedback with the explanation in the app language. Counts a little (Hard / Again at 0.5),
// never toward mastery. No score colours, amber "Not quite" (golden rule 11). A lazy chunk; reuses the lesson shell.
import { useEffect, useRef, useState } from 'react';
import { quizCorrect, type PackQuizItem, type QuizAnswer, type QuizGloss, type QuizQuestion } from '@lw/core';
import { FALLBACK_UI_LANG } from '../../i18n';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { safeFrom } from '../../state/from';
import { useNav } from '../../state/router';
import { usePack, useServices } from '../../state/services';
import { EmptyState } from '../../ui/components/EmptyState';
import { Screen } from '../../ui/components/Screen';
import { FeedbackPanel, LessonShell } from '../session/Lesson';
import '../session/pieces.css';

type Run = { id: string; qs: QuizQuestion[]; join: string; i: number; right: number };

/** `level` (ADR-0064): the round only uses that Library level's met grammar points. */
export function GrammarQuiz({ lang, level, from }: { lang: string; level?: string; /** the page that started the quiz: close returns there */ from?: string }) {
  const s = useServices();
  const { t, lang: ui } = useI18n();
  const nav = useNav();
  const { profile, langs } = useProfile();
  const entry = usePack(lang);
  const [run, setRun] = useState<Run | null>();
  const [ok, setOk] = useState<boolean>();
  const [placed, setPlaced] = useState<number[]>([]);
  const shownAt = useRef(0);
  const pack = entry?.pack;
  const start = () => {
    if (!pack?.quiz || !profile) return setRun(null);
    void pack.quiz.load().then(async (quiz) => {
      const levels = level ? (await pack.library?.load())?.levels : undefined;
      const r = await s.quiz.build({ profileId: profile.id, lang, quiz, ...(level ? { level: { label: level, levels: levels ?? [] } } : {}) });
      shownAt.current = s.clock.now().getTime();
      setRun(r.questions.length ? { id: r.sessionId, qs: r.questions, join: quiz.join, i: 0, right: 0 } : null);
    });
  };
  useEffect(start, [pack, profile, lang, s, level]);
  if (!pack || !profile) return null;
  const close = () => nav.go(safeFrom(from, level ? `/library/${encodeURIComponent(lang)}?level=${encodeURIComponent(level)}` : '/practice'));
  if (!run)
    return (
      <Screen title={t('quiz.link', { lang: pack.manifest.displayName.native ?? lang })} back={{ label: t('common.back'), onClick: close }}>
        {run === null && <EmptyState testId="quiz-empty">{t('quiz.empty')}</EmptyState>}
      </Screen>
    );

  const tl = { lang: pack.manifest.bcp47 };
  const show = (x: string) => pack.text.typography.display(x);
  const gl = (g: QuizGloss) => g[ui] ?? g[FALLBACK_UI_LANG] ?? '';
  const n = run.qs.length;
  const label = t('session.progress', { i: Math.min(run.i + 1, n), n });
  if (run.i >= n)
    return (
      <LessonShell i={n} n={n} label={label} closeLabel={t('common.close')} onClose={close}>
        <section className="stack" data-testid="quiz-result">
          <p className="task-label">{t('quiz.result', { right: run.right, total: n })}</p>
          <p className="muted small">{t('quiz.note')}</p>
          <button type="button" className="btn btn-primary btn-wide" onClick={() => (setRun(undefined), start())}>
            {t('exam.again')}
          </button>
          <button type="button" className="btn btn-wide" onClick={close}>
            {t('common.close')}
          </button>
        </section>
      </LessonShell>
    );

  const { item, shown } = run.qs[run.i]!;
  const done = ok !== undefined;
  const answer = (a: QuizAnswer) => {
    if (done) return;
    const right = quizCorrect(item, a);
    setOk(right);
    setRun({ ...run, right: run.right + (right ? 1 : 0) });
    void s.quiz.answer({ profileId: profile.id, lang, sessionId: run.id, profile: langs.find((l) => l.lang === lang)?.profile ?? 'grow', item, answer: a, rtMs: s.clock.now().getTime() - shownAt.current });
  };
  const next = () => {
    setOk(undefined);
    setPlaced([]);
    shownAt.current = s.clock.now().getTime();
    setRun({ ...run, i: run.i + 1 });
  };
  const gap = (k: number, star?: boolean) => (
    <span key={k} className="quiz-gap" aria-label={star ? '★' : '___'}>
      {star ? '＿★＿' : '＿＿'}
    </span>
  );
  const full = (it: PackQuizItem) =>
    it.type === 'order' ? it.before + it.pieces.join(run.join) + it.after : it.type === 'mistake' ? it.parts.map((p, k) => (k === it.wrong ? it.fix : p)).join(run.join) : it.before + it.options[it.answer] + it.after;

  let body;
  if (item.type === 'mistake')
    body = (
      <p className="tl" {...tl} data-testid="quiz-sentence">
        {item.parts.map((p, k) => (
          <span key={k}>
            {k > 0 && run.join}
            {done ? (
              <span className={k === item.wrong ? 'mark' : undefined}>{show(p)}</span>
            ) : (
              <button type="button" className="seg seg-tap" data-testid="quiz-part" onClick={() => answer({ tap: k })}>
                {show(p)}
              </button>
            )}
          </span>
        ))}
      </p>
    );
  else if (item.type === 'order')
    body = (
      <>
        <p className="tl" {...tl} data-testid="quiz-sentence">
          {show(item.before)}
          {item.pieces.map((_, k) => (k > 0 && run.join ? [run.join, gap(k, k === item.star)] : gap(k, k === item.star)))}
          {show(item.after)}
        </p>
        <div className="pieces-line" role="group" aria-label={t('pieces.line')} {...tl}>
          {placed.length === 0 && <span className="muted small pieces-empty">{t('pieces.empty')}</span>}
          {placed.map((k, pos) => (
            <button key={k} type="button" className="piece piece-placed" disabled={done} aria-label={t('pieces.remove', { p: show(item.pieces[k]!) }) + (pos === item.star ? ' ★' : '')} onClick={() => setPlaced(placed.filter((x) => x !== k))}>
              {pos === item.star && '★ '}
              {show(item.pieces[k]!)}
            </button>
          ))}
        </div>
        <div className="pieces-bank" role="group" aria-label={t('pieces.bank')} {...tl}>
          {shown.map((k) => (
            <button key={k} type="button" className={`piece${placed.includes(k) ? ' piece-gap' : ''}`} data-testid="quiz-piece" disabled={done || placed.includes(k)} onClick={() => setPlaced([...placed, k])}>
              {show(item.pieces[k]!)}
            </button>
          ))}
        </div>
        {!done && (
          <button type="button" className="btn btn-primary btn-wide" data-testid="quiz-check" disabled={placed.length < item.pieces.length} onClick={() => answer({ order: placed })}>
            {t('session.checkSure')}
          </button>
        )}
      </>
    );
  else
    body = (
      <>
        {item.type === 'nuance' && <p>{gl(item.situation)}</p>}
        <p className="tl" {...tl} data-testid="quiz-sentence">
          {show(item.before)}
          {gap(0)}
          {show(item.after)}
        </p>
        <div className="stack" role="group" aria-label={t(item.type === 'nuance' ? 'quiz.nuance' : 'quiz.pick')}>
          {shown.map((k) => (
            <button key={k} type="button" className="btn btn-wide" {...tl} aria-pressed={done && k === item.answer} data-testid="quiz-option" disabled={done} onClick={() => answer({ choice: k })}>
              {show(item.options[k]!)}
            </button>
          ))}
        </div>
      </>
    );

  return (
    <LessonShell
      i={run.i}
      n={n}
      label={label}
      closeLabel={t('common.close')}
      onClose={close}
      overlay={
        done && (
          <FeedbackPanel
            tone={ok ? 'ok' : 'retry'}
            title={ok ? `✓ ${t('session.correct')}` : t('session.notThisTime')}
            action={
              <button type="button" className="btn btn-primary btn-wide" autoFocus data-testid="quiz-next" onClick={next}>
                {run.i + 1 >= n ? t('exam.finish') : t('session.next')}
              </button>
            }
          >
            <p className="tl" {...tl} data-testid="quiz-answer">
              {show(full(item))}
            </p>
            <p data-testid="quiz-explain">{gl(item.explain)}</p>
            {'notes' in item && item.notes && (
              <ul className="stack">
                {item.notes.map((g, k) => (
                  <li key={k}>
                    <b {...tl}>{show(item.options[k]!)}</b> — {gl(g)}
                  </li>
                ))}
              </ul>
            )}
          </FeedbackPanel>
        )
      }
    >
      <div className="stack" data-testid="quiz-item" data-type={item.type}>
        <p className="muted small">{t('quiz.note')}</p>
        <p className="task-label">{t(item.type === 'choose' || item.type === 'particle' ? 'quiz.pick' : (`quiz.${item.type}` as const))}</p>
        {body}
      </div>
    </LessonShell>
  );
}
