// ADR-0047 word pieces (UI_SPEC §3.3 answer area): tapped pieces land on the answer line, tapping a placed piece
// returns it to the bank, Check (sure / not sure) submits the built answer. "Type instead" lives in RecallCard.
import { useEffect, useState, type KeyboardEvent, type ReactNode } from 'react';
import { joinPieces, type LanguagePack, type PiecesJoin } from '@lw/core';
import { useI18n } from '../../state/i18n';
import './pieces.css';

export function PiecesAnswer({ pack, pieces, lang, display, disabled, explicit = false, resetKey, onSubmit, footer, lead }: {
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
  /** a short line at the top of the dock (the recall card's "the easier step" note) */
  lead?: ReactNode;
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
        {lead}
        <p className="muted small pieces-hint">{t('pieces.hint')}</p>
        <div className="pieces-line" role="group" aria-label={t('pieces.line')} data-testid="pieces-line" lang={lang}>
          {placed.length === 0 && <span className="muted small pieces-empty">{t('pieces.empty')}</span>}
          {placed.map((k, pos) => (
            <button key={`${k}:${pos}`} type="button" className="piece piece-placed" lang={lang} aria-label={t('pieces.remove', { p: label(pieces.options[k]!) })} disabled={disabled} onClick={() => setPlaced(placed.filter((_, q) => q !== pos))}>
              {label(pieces.options[k]!)}
            </button>
          ))}
        </div>
        <div className="pieces-bank" role="group" aria-label={t('pieces.bank')} data-testid="pieces-bank" lang={lang}>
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
      <div className="row check-row" onKeyDown={onChoiceKey}>
        <button type="button" className="btn btn-primary btn-study" onClick={() => submit('sure')} disabled={disabled || !placed.length}>
          {t('session.checkSure')}
        </button>
        <button type="button" className="btn btn-study" onClick={() => submit('unsure')} disabled={disabled || !placed.length}>
          {t('session.checkUnsure')}
        </button>
      </div>
      {footer}
    </div>
  );
}
