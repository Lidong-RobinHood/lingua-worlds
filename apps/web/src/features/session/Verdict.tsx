// Learner check 9 Dec 2026 (UI_SPEC §3.3, §11 no guilt UI): one calm verdict in three states — "Right", "Right — mind
// the accents/spelling/register" (a slip that still counts) and a neutral "Not this time" for a miss (never "almost"
// for an unrelated answer, never red). The answer line names every accepted form; the guess-first card gets a verdict
// line too, with the guessed sentence still on screen.
import type { CheckResult, LanguagePack, RecallTask } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { Sentence } from './RecallCard';

type T = ReturnType<typeof useI18n>['t'];

/** The feedback headline for a checked answer. */
export function verdictTitle(t: T, check: Pick<CheckResult, 'correct' | 'partial'> | undefined): string {
  if (!check?.correct) return t('session.notThisTime');
  if (check.partial) return t(`session.rightMind.${check.partial}`);
  return `✓ ${t('session.correct')}`;
}

/** "Answer: X" and, when more forms are accepted, "Also right: Y · Z" (each in the answer's language). ADR-0082: `big`
 * shows the right answer alone and large after a miss (its label stays for screen readers); `more: false` leaves the
 * other accepted forms to the caller (folded under "Why?"). */
export function AnswerLines({ expected, lang, big, more: withMore = true }: { expected: readonly string[]; lang: string; big?: boolean; more?: boolean }) {
  const { t } = useI18n();
  const [main, ...more] = expected;
  return (
    <>
      {big ? (
        <p className="answer-big" data-testid="answer-line">
          <span className="sr-only">{t('session.rightAnswer')}: </span>
          <span lang={lang}>{main ?? ''}</span>
        </p>
      ) : (
        <p lang={lang} data-testid="answer-line">
          {t('session.answerWas', { a: main ?? '' })}
        </p>
      )}
      {withMore && more.length > 0 && (
        <p className="muted small" lang={lang} data-testid="also-accepted">
          {t('session.alsoAccepted', { a: more.join(' · ') })}
        </p>
      )}
    </>
  );
}

/** What the learner typed, after a miss or a slip that counted ("You wrote … — it is written …"). */
export function TypedLine({ typed, check, expected }: { typed: string; check: Pick<CheckResult, 'correct' | 'partial' | 'acceptedAs'>; expected: string }) {
  const { t } = useI18n();
  if (!typed.trim()) return null;
  if (check.correct && check.partial) return <p data-testid="partial">{t('session.partialDetail', { x: typed, y: check.acceptedAs ?? expected })}</p>;
  if (!check.correct) return <p className="muted small" data-testid="your-answer">{t('session.yourAnswer', { x: typed })}</p>;
  return null;
}

/** Guess-first verdict (§26.1): the guessed sentence with the answer in place, and one calm line about the guess. */
export function GuessVerdict({ pack, task, typed, check, expected }: { pack: LanguagePack; task: RecallTask; typed: string | null; check?: CheckResult | undefined; expected: readonly string[] }) {
  const { t } = useI18n();
  const right = expected[0] ?? '';
  const lang = task.checkWith === 'pack' ? pack.manifest.bcp47 : task.cueLang;
  const line =
    typed === null || !typed.trim()
      ? t('pretest.verdictDontKnow', { y: right })
      : check?.correct
        ? check.partial
          ? t('pretest.verdictRightMind', { y: check.acceptedAs ?? right })
          : t('pretest.verdictRight')
        : t('pretest.verdictMiss', { x: typed, y: right });
  return (
    <div className="card stack guess-verdict" data-testid="guess-verdict" data-correct={check?.correct ? 'true' : 'false'}>
      <Sentence pack={pack} task={task} reveal />
      <p role="status">
        {check?.correct && !check.partial ? '✓ ' : ''}
        <span>{line}</span>
      </p>
      {expected.length > 1 && (
        <p className="muted small" lang={lang}>
          {t('session.alsoAccepted', { a: expected.slice(1).join(' · ') })}
        </p>
      )}
    </div>
  );
}
