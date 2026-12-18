// ADR-0072 (owner 10 Dec 2026): a listening exercise in the lesson — clear numbered steps, the audio first (text hidden),
// then three options or a short typed answer. After the check: the verdict, what was said and what it means.
// ADR-0082 (design A): the steps are three small icons, the big round speaker is the main control, the help lines are
// behind ⓘ.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { checkListen } from '@lw/core';
import type { ClipPlayer, LanguagePack, ListenTask } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { ListenButtons } from '../../ui/components/Kit';
import { verdictTitle } from './Verdict';
import { CardHead, StepDots } from './CardBits';
import { Icon } from '../../ui/components/Icon';
import './tasks.css';

export function ListenCard({ task, pack, clips, now, onAnswer, onDone, opener, reveal, read, tool, testId = 'listen-card' }: { /** ADR-0084: the reading version after "Can't listen now" — the sentence is shown, no audio (graded as the no-audio fallback) */ read?: boolean; /** ADR-0084: the "Can't listen now" tool in the card head */ tool?: ReactNode; /** ADR-0072 addendum: the lesson's opening scene ("listen, then answer"): its badge and three steps */ opener?: boolean; /** shown after the check instead of the plain transcript (the opener: tap-for-meaning text, theme note, Say it) */ reveal?: ReactNode; testId?: string; task: ListenTask; pack: LanguagePack; clips: ClipPlayer; now: () => number; onAnswer(r: { correct: boolean; choice?: number; text?: string; rtMs: number; replays: number }): void; onDone(): void }) {
  const { t } = useI18n();
  const lang = pack.manifest.lang;
  const playable = !read && clips.has(lang, task.audio.clipHash);
  const [played, setPlayed] = useState(false);
  const [failed, setFailed] = useState(!playable);
  const [choice, setChoice] = useState<number | undefined>();
  const [typed, setTyped] = useState('');
  const [done, setDone] = useState<boolean | undefined>();
  const replays = useRef(0);
  const shownAt = useRef(now());
  useEffect(() => () => clips.stop(), [clips]);
  const play = async (rate: number) => {
    if (played) replays.current++;
    const ok = await clips.play(lang, task.audio.clipHash, { rate });
    if (!ok) setFailed(true);
    setPlayed(true);
    return ok;
  };
  const choiceTask = task.kind === 'meaning' || task.format !== 'typed';
  const options = choiceTask ? (task as { options: string[] }).options : [];
  const optLang = task.kind === 'meaning' ? task.lang : task.format === 'tl-choice' ? pack.manifest.bcp47 : task.qLang;
  const ready = played || failed;
  const submit = (c?: number) => {
    const response = c ?? typed;
    const correct = checkListen(task, response);
    setDone(correct);
    onAnswer({ correct, ...(c !== undefined ? { choice: c } : { text: typed }), rtMs: now() - shownAt.current, replays: replays.current });
  };
  const step = done !== undefined ? 3 : ready ? 2 : 1;
  const answerStep = task.kind === 'meaning' ? t('listen.step.meaning') : task.format === 'typed' ? t('listen.step.type') : t('listen.step.answer');
  const steps = opener
    ? [
        { icon: 'speaker' as const, text: t('floor.step.listen') },
        { icon: 'quiz' as const, text: t('floor.step.answer') },
        { icon: 'book' as const, text: t('floor.step.readAfter') },
      ]
    : [
        read ? { icon: 'book' as const, text: t('quiet.readIt') } : { icon: 'speaker' as const, text: t('listen.step.play') },
        { icon: task.kind !== 'meaning' && task.format === 'typed' ? ('keyboard' as const) : ('quiz' as const), text: answerStep },
      ];
  // ADR-0090 (item 12): after "Can't listen now" nothing on the card speaks of listening — the kicker says Read, the
  // meaning question asks what the line means, and the "read it" instruction is said once (the step, for screen readers)
  const title = opener ? t('floor.scene') : read ? t('quiet.readBadge') : t('listen.badge');
  const meaningQ = read ? t('quiet.readQuestion') : t('listen.meaningTitle');
  return (
    <div className="stack listen-card" data-locked={ready ? undefined : '1'} data-testid={testId} data-kind={task.kind} data-format={task.kind === 'meaning' ? 'meaning' : task.format} data-read={read ? '1' : undefined}>
      <CardHead icon={read ? 'book' : 'headphones'} label={title} info={<ol className="stack info-steps">{steps.map((x, k) => <li key={k}>{x.text}</li>)}</ol>}>
        <StepDots steps={steps} current={Math.min(step, steps.length) - 1} testId="listen-steps" />
        {done === undefined && tool}
      </CardHead>
      {playable && <ListenButtons clips={clips} lang={lang} testId={opener ? 'floor-listen' : 'listen-play'} onPlay={play} variant="hero" />}
      {failed && done === undefined && (
        <div className="stack" {...(read ? { 'data-testid': 'listen-read' } : {})}>
          {!read && <p className="muted small" data-testid="listen-no-audio">{t('listen.noAudio')}</p>}
          <p className="tl" lang={pack.manifest.bcp47}>{pack.text.typography.display(task.text)}</p>
        </div>
      )}
      <p className="task-label" data-testid="listen-question" lang={task.kind === 'meaning' ? undefined : task.qLang || undefined}>
        {task.kind === 'meaning' ? meaningQ : task.q}
      </p>
      {choiceTask ? (
        <div className="choice-list" role="group" aria-label={task.kind === 'meaning' ? meaningQ : task.q}>
          {options.map((o, k) => (
            <button
              key={k}
              type="button"
              className="choice"
              data-testid="listen-option"
              aria-pressed={choice === k}
              data-right={done !== undefined && k === (task as { answer: number }).answer ? '1' : undefined}
              disabled={!ready || done !== undefined}
              onClick={() => {
                setChoice(k);
                submit(k);
              }}
            >
              <span className="choice-main" lang={optLang}>{o}</span>
            </button>
          ))}
        </div>
      ) : (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            if (typed.trim() && done === undefined) submit();
          }}
        >
          <label className="sr-only" htmlFor="listen-answer">{t('listen.typedLabel')}</label>
          <input id="listen-answer" type="text" className="input" placeholder={t('listen.typedLabel')} lang={task.kind === 'question' ? task.qLang : undefined} value={typed} disabled={!ready || done !== undefined} autoComplete="off" onChange={(e) => setTyped(e.target.value)} />
          <button type="submit" className="btn btn-primary btn-wide" disabled={!ready || !typed.trim() || done !== undefined}>
            {t('floor.check')}
          </button>
        </form>
      )}
      {!ready && <p className="sr-only" data-testid="listen-first">{t('listen.listenFirst')}</p>}
      {done !== undefined && (
        <div className="stack listen-result" data-testid="listen-result" data-correct={done ? '1' : '0'} role="status">
          <p className="verdict-line" data-tone={done ? 'ok' : 'retry'}>
            <Icon name={done ? 'check' : 'sparkle'} size={22} />
            <span>{done ? t('session.correct') : verdictTitle(t, { correct: false, partial: null })}</span>
          </p>
          {task.kind === 'question' && task.format === 'typed' && !done && <p data-testid="listen-accepted">{t('session.answerWas', { a: task.accept[0] ?? '' })}</p>}
          {!read && (
            <p className="said-kicker">
              <Icon name="ear" size={16} />
              <span className="sr-only">{t('listen.whatWasSaid')}</span>
            </p>
          )}
          {reveal ?? (
            <>
              <p className="tl" lang={pack.manifest.bcp47} data-testid="listen-transcript">{pack.text.typography.display(task.text)}</p>
              {task.kind === 'meaning' && <p className="muted" lang={task.lang}>{task.gloss}</p>}
            </>
          )}
          <button type="button" className="btn btn-primary btn-wide bottom" ref={(el) => el?.focus({ preventScroll: true })} onClick={onDone}>
            {t('session.next')}
          </button>
        </div>
      )}
    </div>
  );
}
