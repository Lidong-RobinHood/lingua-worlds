// UI_SPEC §3.3 recall card (ADR-0059; ADR-0082 design A): a short kicker with an icon (the instruction sentence behind
// ⓘ), the TL sentence big in the middle with round tool buttons under it (meaning, pattern, memory hook), then the
// answer. "Fill the gap" is a help ladder: blank first (typed from memory) →
// "Show the pattern" (counts as a hint, ALGORITHMS §3.3) → "Choose from pieces" (ADR-0047 easier step) — "I don't
// know" stays available where the card offers it. Confidence stays (§3.1): "Check" = sure, "Check — I'm not sure".
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import type { LanguagePack, RecallTask, SessionStep, TaskCue } from '@lw/core';
import { languageName, useI18n } from '../../state/i18n';
import { AccentBar } from '../../ui/components/AccentBar';
import { PiecesAnswer } from './PiecesAnswer';
import { AidSentence } from './AidSentence';
import type { PackEntry } from '../../state/services';
import { CardHead, CheckRow, ToolPill } from './CardBits';
import './tasks.css';

const MARK = '⁣'; // invisible separator: survives typography, split afterwards

/** Splits the display string around the [start, end) span after the pack's typography ran on the whole sentence. */
export function displayParts(pack: LanguagePack, text: string, span: [number, number] | undefined, blank: boolean): [string, string, string] {
  if (!span) return [pack.text.typography.display(text), '', ''];
  const inner = blank ? '▁' : text.slice(span[0], span[1]);
  const shown = pack.text.typography.display(text.slice(0, span[0]) + MARK + inner + MARK + text.slice(span[1]));
  const [a = '', b = '', c = ''] = shown.split(MARK);
  return [a, blank ? '' : b, c];
}

export function Sentence({ pack, task, reveal }: { pack: LanguagePack; task: RecallTask; reveal?: boolean }) {
  const span = task.blank ?? task.highlight;
  const isBlank = !!task.blank && !reveal;
  const [a, b, c] = displayParts(pack, task.text, span, isBlank);
  return (
    <p className="tl" lang={pack.manifest.bcp47}>
      {a}
      {isBlank ? <span className="gap">
          <span className="sr-only">___</span>
        </span> : span ? <mark className="mark">{b}</mark> : null}
      {c}
    </p>
  );
}

/** "Use the pattern 〜に限って — “just when (unluckily)”": the TL pattern and its meaning, each with its own `lang`. */
export function PatternLine({ pack, cue }: { pack: LanguagePack; cue: TaskCue & { pattern: string } }) {
  const { t } = useI18n();
  return (
    <p className="pattern-line" data-testid="pattern-line" aria-live="polite">
      {t('session.patternLead')}{' '}
      <strong lang={pack.manifest.bcp47}>{pack.text.typography.display(cue.pattern)}</strong>
      {' — '}
      <span lang={cue.meaningLang}>{cue.kind === 'means' ? t('session.quoted', { m: cue.meaning }) : cue.meaning}</span>
    </p>
  );
}

/**
 * `explicit` (ALGORITHMS §3.4): Enter alone does nothing; 1 = sure, 2 = not sure (touch buttons unchanged).
 * `pieces` (ADR-0047 addendum 4, owner 16 Dec 2026): when offered, the card starts with the pieces; "Type it instead"
 * switches to the keyboard (and "Choose from pieces" back).
 * `cue` (ADR-0059): with a pattern, "Show the pattern" reveals it and reports a hint (`onHint`).
 */
export function RecallCard({ pack, task, onSubmit, disabled, explicit = false, onDontKnow, hook, onHint, testId, pieces, cue, intro, tag, reask, aidsFrom, noAutoFocus }: { /** ADR-0101: the embedded Revise deck does not open the phone keyboard on arrival */ noAutoFocus?: boolean; /** ADR-0088 addendum (item 7): the pack entry whose reading aids (furigana) go over the prompt, under the learner's mode */ aidsFrom?: PackEntry | undefined; /** ADR-0088: a re-ask of a missed item (marked for the walk-throughs) */ reask?: boolean; /** ADR-0082: a small chip in the card head ("Guess first") */ tag?: ReactNode; pack: LanguagePack; task: RecallTask; disabled: boolean; explicit?: boolean; onSubmit(answer: string, confidence: 'sure' | 'unsure', format?: 'typed' | 'pieces'): void; onDontKnow?: () => void; hook?: { text: string; hidden: boolean }; onHint?: () => void; testId?: string; pieces?: SessionStep['pieces']; cue?: TaskCue | undefined; /** a line above the title (the guess-first card says why it asks) */ intro?: string }) {
  const testIdent = testId ?? (onDontKnow ? 'pretest' : 'recall');
  const { t, lang: uiLang } = useI18n();
  const [value, setValue] = useState('');
  const [hintShown, setHintShown] = useState(false);
  const [patternShown, setPatternShown] = useState(false);
  // ADR-0069 (owner 10 Dec 2026): the sentence meaning is hidden until tapped; the first look counts as a hint
  const [meaningShown, setMeaningShown] = useState(false);
  const [usePieces, setUsePieces] = useState(!!pieces);
  const ref = useRef<HTMLInputElement>(null);
  const sureRef = useRef<HTMLButtonElement>(null);
  const onChoiceKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!explicit || e.target === ref.current) return;
    if (e.key === '1' || e.key === '2') {
      e.preventDefault();
      submit(e.key === '1' ? 'sure' : 'unsure');
    }
  };
  useEffect(() => {
    setValue('');
    setHintShown(false);
    setPatternShown(false);
    setMeaningShown(false);
    setPatternOpen(false);
    setUsePieces(!!pieces);
    if (!noAutoFocus) ref.current?.focus();
  }, [task.contextId, task.facet]);
  const submit = (c: 'sure' | 'unsure') => {
    if (!disabled && value.trim()) onSubmit(value, c);
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    // Japanese and Chinese IMEs confirm with Enter: never treat that as a submit (CLAUDE.md known traps).
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (explicit) {
      // Enter only leaves the field; the choice is made with 1 / 2 (or the buttons).
      if (e.key === 'Enter') {
        e.preventDefault();
        sureRef.current?.focus();
      }
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      submit(e.shiftKey ? 'unsure' : 'sure');
    }
  };
  const cloze = task.taskType === 'seed-cloze';
  const answerLang = task.checkWith === 'pack' ? pack.manifest.bcp47 : task.cueLang;
  const pattern = task.checkWith === 'pack' && cue?.pattern ? (cue as TaskCue & { pattern: string }) : undefined;
  const [patternOpen, setPatternOpen] = useState(false);
  const tipRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  // learner check S2-1: the opened tip (and later the pieces bank) must not open under the sticky answer dock — scroll
  // it just into view above the dock (its height is the scroll margin)
  useEffect(() => {
    const id = setTimeout(() => {
      // closed: the toggle itself (a long sentence plus the frame strip can push it under the dock on a phone)
      const el = patternOpen ? tipRef.current : cardRef.current?.querySelector<HTMLElement>('[data-testid="show-pattern"]');
      if (!el) return;
      // learner check round 6 N1: on a short screen the prompt card is its own small scroll box — there the sentence
      // comes first, so a closed tip never scrolls the card past the gap (the open tip, asked for, still may)
      const prompt = cardRef.current?.querySelector<HTMLElement>('.prompt-card');
      if (!patternOpen && prompt && prompt.scrollHeight > prompt.clientHeight + 1) {
        prompt.scrollTop = 0;
        return;
      }
      const dock = cardRef.current?.querySelector<HTMLElement>('.answer-dock');
      el.style.scrollMarginBottom = `${(dock?.offsetHeight ?? 0) + 8}px`;
      el.scrollIntoView?.({ block: 'nearest' });
    }, 0);
    return () => clearTimeout(id);
  }, [patternOpen, usePieces, task.contextId]);
  const togglePattern = () => {
    if (!patternShown) {
      setPatternShown(true);
      onHint?.(); // the first look counts as a hint (ALGORITHMS §3.3); hiding and showing again changes nothing
    }
    setPatternOpen((o) => !o);
  };
  const toolsRow =
    pieces || onDontKnow ? (
      <div className="help-row tools-row" data-testid="help-row">
        {pieces &&
          (usePieces ? (
            <ToolPill icon="keyboard" short={t('pieces.typeShort')} label={t('pieces.typeInstead')} testId="type-instead" onClick={() => { setUsePieces(false); setTimeout(() => ref.current?.focus(), 0); }} />
          ) : (
            <ToolPill icon="pieces" short={t('pieces.piecesShort')} label={t('pieces.usePieces')} testId="use-pieces" onClick={() => setUsePieces(true)} disabled={disabled} />
          ))}
        {onDontKnow && <ToolPill icon="quiz" short={t('pretest.dontKnowShort')} label={t('pretest.dontKnow')} testId="dont-know" onClick={onDontKnow} disabled={disabled} />}
      </div>
    ) : null;
  const title = cloze ? t('session.fill') : t('session.meaning');
  // ADR-0082: the instruction sentence, the guess-first line and the pieces caption live behind ⓘ
  const info = (
    <div className="stack">
      {intro && <p data-testid="task-intro">{intro}</p>}
      {pieces && usePieces ? (
        <>
          <p data-testid="task-help">{t('pieces.hint')}</p>
          <p className="muted" data-testid="pieces-easier">{t('pieces.easier')}</p>
        </>
      ) : (
        <p data-testid="task-help">{cloze ? t('session.fillHelp') : t('session.meaningHelp', { lang: languageName(task.cueLang, uiLang) })}</p>
      )}
    </div>
  );
  const meaningOpen = task.checkWith === 'pack' && !!task.cue && meaningShown;
  const hookShown = !!hook && (!hook.hidden || hintShown);
  return (
    <div className="stack ask-card" ref={cardRef} data-testid={testIdent} data-context={task.contextId} data-check={task.checkWith} data-reask={reask ? '1' : undefined}>
      {/* the question block: with a short viewport or the keyboard open the prompt stays pinned under the top bar, and
          only as far as this block reaches — so it can never slide over the answer dock below it */}
      <div className="stack ask-top">
      <CardHead icon={cloze ? 'pen' : 'globe'} label={title} testId="task-title" info={info}>
        {tag}
      </CardHead>
      <div className="card prompt-card">
        {aidsFrom?.pack.readingAids ? <AidSentence entry={aidsFrom} task={task} plain={<Sentence pack={pack} task={task} />} /> : <Sentence pack={pack} task={task} />}
        {meaningOpen && (
          <p className="muted meaning-line" lang={task.cueLang} data-testid="task-meaning">
            {task.cue}
          </p>
        )}
        {pattern && patternOpen && (
          <div id="pattern-tip-body" ref={tipRef}>
            <PatternLine pack={pack} cue={pattern} />
          </div>
        )}
        {hookShown && (
          <p className="muted small" data-testid="hook">
            {t('hook.label')}: {hook!.text}
          </p>
        )}
        {((task.checkWith === 'pack' && task.cue && !meaningShown) || pattern || (hook?.hidden && !hintShown)) && (
          <div className="card-tools">
            {task.checkWith === 'pack' && task.cue && !meaningShown && (
              <ToolPill
                icon="globe"
                label={t('session.showMeaning')}
                testId="show-meaning"
                disabled={disabled}
                onClick={() => {
                  setMeaningShown(true);
                  onHint?.(); // ALGORITHMS §3.3: a looked-up meaning caps the rating at Hard
                  ref.current?.focus({ preventScroll: true });
                }}
              />
            )}
            {pattern && (
              // owner (7 Dec 2026): the pattern is a tip — hidden until tapped, and it can be closed again
              <span className="tip" data-testid="pattern-tip">
                <ToolPill icon="bulb" label={patternOpen ? t('session.hidePattern') : t('session.showPattern')} testId="show-pattern" expanded={patternOpen} controls="pattern-tip-body" onClick={togglePattern} disabled={disabled} />
              </span>
            )}
            {hook?.hidden && !hintShown && (
              <ToolPill
                icon="sparkle"
                label={t('hook.hint')}
                onClick={() => {
                  setHintShown(true);
                  onHint?.();
                  ref.current?.focus(); // the answer field keeps the focus
                }}
              />
            )}
          </div>
        )}
      </div>
      </div>
      {pieces && usePieces ? (
        <PiecesAnswer pack={pack} pieces={pieces} lang={answerLang} display={task.checkWith === 'pack'} disabled={disabled} explicit={explicit} resetKey={`${task.contextId}|${task.facet}`} onSubmit={(a, c) => onSubmit(a, c, 'pieces')} footer={toolsRow} />
      ) : (
      <div className="answer-dock stack">
      <label className="sr-only" htmlFor="answer">
        {t('session.answer')}
      </label>
      <input
        id="answer"
        ref={ref}
        type="text"
        lang={answerLang}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        placeholder={t('session.answer')}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKey}
        disabled={disabled}
      />
      {task.checkWith === 'pack' && !disabled && <AccentBar chars={pack.input?.accentBar} lang={pack.manifest.bcp47} target={ref} value={value} onChange={setValue} label={t('session.accents')} />}
      <CheckRow onCheck={submit} disabled={disabled || !value.trim()} onKeyDown={onChoiceKey} sureRef={sureRef} />
      {toolsRow}
      </div>
      )}
      {explicit ? <p className="muted small keys-tip" data-testid="explicit-tip">{t('session.explicitTip')}</p> : !(pieces && usePieces) && <p className="muted small keys-tip" data-keys="1">{t('session.keys')}</p>}
    </div>
  );
}
