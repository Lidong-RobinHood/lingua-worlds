// ADR-0047 word pieces (UI_SPEC §3.3 answer area): tapped pieces land on the answer line, tapping a placed piece
// returns it to the bank, Check (sure / not sure) submits the built answer. "Type instead" lives in RecallCard.
// ADR-0082 (design A): rounded chips at the bottom, no instruction lines (they are behind the card's ⓘ).
import { useEffect, useState, type KeyboardEvent, type ReactNode } from 'react';
import { joinPieces, type LanguagePack, type PiecesJoin } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { CheckRow } from './CardBits';
import './pieces.css';

export function PiecesAnswer({ pack, pieces, lang, display, disabled, explicit = false, resetKey, onSubmit, footer, grow = false, head }: {
  pack: LanguagePack;
  pieces: { options: string[]; join: PiecesJoin };
  /** BCP 47 tag of the answer language (set on every piece). */
  lang: string;
  /** Pack typography on the labels (display only) — TL answers only. */
  display: boolean;
  disabled: boolean;
  explicit?: boolean;
  resetKey: string;
  onSubmit(answer: string, confidence: 'sure' | 'unsure'): void;
  /** shown under the Check buttons, inside the dock that stays on screen ("Type instead") */
  footer?: ReactNode;
  /** ADR-0092: the bank grows with its pieces (no inner scroll; the card scrolls, Check stays docked) — "Copy the line" */
  grow?: boolean;
  /** ADR-0092: shown above the answer line and kept with it (the line to copy, pinned together with what is built) */
  head?: ReactNode;
}) {
  const { t } = useI18n();
  /** Indices into `pieces.options`, in the order the learner placed them. */
  const [placed, setPlaced] = useState<number[]>([]);
  useEffect(() => setPlaced([]), [resetKey]);
  const label = (p: string) => (display ? pack.text.typography.display(p) : p);
  const submit = (c: 'sure' | 'unsure') => {
    if (!disabled && placed.length) onSubmit(joinPieces(placed.map((k) => pieces.options[k]!), pieces.join), c);
  };
  const onChoiceKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!explicit || (e.key !== '1' && e.key !== '2')) return;
    e.preventDefault();
    submit(e.key === '1' ? 'sure' : 'unsure');
  };
  return (
    // learner check S2-1: the dock holds whatever the current answer mode needs — with pieces that is the answer
    // line, the bank AND Check, so no piece can sit below the screen edge or under the buttons
    <div className="answer-dock pieces-dock" data-testid="pieces-check">
      <div className="stack pieces" data-testid="pieces">
        <div className="pieces-head">
        {head}
        <div className="pieces-line" role="group" aria-label={t('pieces.line')} data-testid="pieces-line" lang={lang}>
          {placed.length === 0 && <span className="sr-only">{t('pieces.empty')}</span>}
          {placed.map((k, pos) => (
            <button key={`${k}:${pos}`} type="button" className="piece piece-placed" lang={lang} aria-label={t('pieces.remove', { p: label(pieces.options[k]!) })} disabled={disabled} onClick={() => setPlaced(placed.filter((_, q) => q !== pos))}>
              {label(pieces.options[k]!)}
            </button>
          ))}
        </div>
        </div>
        {/* ADR-0092 (axe scrollable-region-focusable): a bank that can scroll on a short screen is itself focusable, so the
            keyboard can scroll it; a growing bank never scrolls */}
        <div className={`pieces-bank${grow ? ' pieces-bank-grow' : ''}`} role="group" aria-label={t('pieces.bank')} data-testid="pieces-bank" lang={lang} {...(grow ? {} : { tabIndex: 0 })}>
          {pieces.options.map((p, k) =>
            placed.includes(k) ? (
              <span key={k} className="piece piece-gap" aria-hidden="true">
                {label(p)}
              </span>
            ) : (
              <button key={k} type="button" className="piece" lang={lang} disabled={disabled} onClick={() => setPlaced([...placed, k])}>
                {label(p)}
              </button>
            ),
          )}
        </div>
      </div>
      <div className="dock-foot">
        <CheckRow onCheck={submit} disabled={disabled || !placed.length} onKeyDown={onChoiceKey} />
        {footer}
      </div>
    </div>
  );
}
