// UI_SPEC §3.3 recall card: situation line, TL sentence (pack typography), cue, IME-safe input, sure / not sure.
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { LanguagePack, RecallTask, SessionStep } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { AccentBar } from '../../ui/components/AccentBar';
import { TapLine } from '../reader/TapWords';
import type { WordLookup } from '../reader/useWordLookup';
import { PiecesAnswer } from './PiecesAnswer';

const MARK = '⁣'; // invisible separator: survives typography, split afterwards

/** Splits the display string around the [start, end) span after the pack's typography ran on the whole sentence. */
export function displayParts(pack: LanguagePack, text: string, span: [number, number] | undefined, blank: boolean): [string, string, string] {
  if (!span) return [pack.text.typography.display(text), '', ''];
  const inner = blank ? '▁' : text.slice(span[0], span[1]);
  const shown = pack.text.typography.display(text.slice(0, span[0]) + MARK + inner + MARK + text.slice(span[1]));
  const [a = '', b = '', c = ''] = shown.split(MARK);
  return [a, blank ? '' : b, c];
}

/**
 * The task sentence. With `lookup` (ADR-0052) its words can be tapped for the word sheet and carry the pack's reading
 * aids. Honest mastery (ALGORITHMS §3): until the answer is revealed the target span is not tappable and shows no aid,
 * a lookup whose hit would cover it is refused, the sheet shows no translation of the sentence, and every lookup is
 * reported through `onLookup` so the attempt counts as helped (hintsUsed).
 */
export function Sentence({ pack, task, reveal, lookup, onLookup }: { pack: LanguagePack; task: RecallTask; reveal?: boolean; lookup?: WordLookup; onLookup?(): void }) {
  const span = task.blank ?? task.highlight;
  const isBlank = !!task.blank && !reveal;
  if (lookup?.ready) {
    const gap = (
      <span className="gap">
        <span className="sr-only">___</span>
      </span>
    );
    const source = { id: task.contextId, text: task.text, gloss: reveal ? { [task.cueLang]: task.cue } : {}, origin: 'session' as const };
    return (
      <p className="tl" lang={pack.manifest.bcp47} data-testid="task-sentence">
        <TapLine pack={pack} lookup={lookup} source={source} {...(span && !reveal ? { blocked: span } : {})} {...(isBlank ? { hidden: gap } : {})} {...(span && !isBlank ? { highlight: span } : {})} guarded={!reveal} {...(onLookup && !reveal ? { onLookup } : {})} />
      </p>
    );
  }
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

/**
 * `explicit` (ALGORITHMS §3.4): Enter alone does nothing; 1 = sure, 2 = not sure (touch buttons unchanged).
 * `pieces` (ADR-0047): the answer starts as word pieces with a "Type instead" link; typing stays one tap away.
 */
export function RecallCard({ pack, task, onSubmit, disabled, explicit = false, onDontKnow, hook, onHint, testId, pieces, lookup }: { lookup?: WordLookup; pack: LanguagePack; task: RecallTask; disabled: boolean; explicit?: boolean; onSubmit(answer: string, confidence: 'sure' | 'unsure', format?: 'typed' | 'pieces'): void; onDontKnow?: () => void; hook?: { text: string; hidden: boolean }; onHint?: () => void; testId?: string; pieces?: SessionStep['pieces'] }) {
  const testIdent = testId ?? (onDontKnow ? 'pretest' : 'recall');
  const { t } = useI18n();
  const [value, setValue] = useState('');
  const [hintShown, setHintShown] = useState(false);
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
    setUsePieces(!!pieces);
    if (!pieces) ref.current?.focus();
  }, [task.contextId, task.facet, pieces]);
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
  const answerLang = task.checkWith === 'pack' ? pack.manifest.bcp47 : task.cueLang;
  return (
    <div className="stack" data-testid={testIdent} data-context={task.contextId} data-check={task.checkWith}>
      <p className="muted small">{task.taskType === 'seed-cloze' ? t('session.fill') : t('session.meaning')}</p>
      <Sentence pack={pack} task={task} {...(lookup ? { lookup } : {})} {...(onHint ? { onLookup: onHint } : {})} />
      {task.checkWith === 'pack' && task.cue && (
        <p className="muted" lang={task.cueLang}>
          {task.cue}
        </p>
      )}
      {hook && (!hook.hidden || hintShown) && (
        <p className="muted small" data-testid="hook">
          {t('hook.label')}: {hook.text}
        </p>
      )}
      {hook?.hidden && !hintShown && (
        <button
          type="button"
          className="linkbtn"
          onClick={() => {
            setHintShown(true);
            onHint?.();
          }}
        >
          {t('hook.hint')}
        </button>
      )}
      {pieces && usePieces ? (
        <>
          <p className="muted small" data-testid="pieces-easier">{t('pieces.easier')}</p>
          <PiecesAnswer pack={pack} pieces={pieces} lang={answerLang} display={task.checkWith === 'pack'} disabled={disabled} explicit={explicit} resetKey={`${task.contextId}|${task.facet}`} onSubmit={(a, c) => onSubmit(a, c, 'pieces')} />
          <button type="button" className="linkbtn" data-testid="type-instead" onClick={() => { setUsePieces(false); setTimeout(() => ref.current?.focus(), 0); }}>
            {t('pieces.typeInstead')}
          </button>
        </>
      ) : (
      <>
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
      <div className="row" onKeyDown={onChoiceKey}>
        <button ref={sureRef} type="button" className="btn btn-primary btn-study" onClick={() => submit('sure')} disabled={disabled || !value.trim()}>
          {t('session.checkSure')}
        </button>
        <button type="button" className="btn btn-study" onClick={() => submit('unsure')} disabled={disabled || !value.trim()}>
          {t('session.checkUnsure')}
        </button>
      </div>
      {pieces && (
        <button type="button" className="linkbtn" data-testid="use-pieces" onClick={() => setUsePieces(true)}>
          {t('pieces.usePieces')}
        </button>
      )}
      </>
      )}
      {onDontKnow && (
        <button type="button" className="linkbtn" onClick={onDontKnow} disabled={disabled}>
          {t('pretest.dontKnow')}
        </button>
      )}
      {explicit ? <p className="muted small" data-testid="explicit-tip">{t('session.explicitTip')}</p> : !(pieces && usePieces) && <p className="muted small">{t('session.keys')}</p>}
    </div>
  );
}
