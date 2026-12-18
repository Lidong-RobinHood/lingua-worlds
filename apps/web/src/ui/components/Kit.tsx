// Design-system pieces (ADR-0048 addendum 2): ONE list-row style (icon · title · subtitle · value · chevron) inside one
// card style, a switch, and the listen buttons that sit in the same place on every card. Generic: no language data.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { ClipPlayer } from '@lw/core';
import { Icon, type IconName } from './Icon';
import { InfoButton } from './InfoButton';
import { useI18n } from '../../state/i18n';

/** A card that holds list rows (hairlines between them, no inner padding). */
export function RowGroup({ children, label, testId }: { children: ReactNode; label?: string; testId?: string }) {
  return (
    <div className="card flush rows" {...(label ? { role: 'group', 'aria-label': label } : {})} {...(testId ? { 'data-testid': testId } : {})}>
      {children}
    </div>
  );
}

interface RowProps {
  icon?: IconName;
  tone?: 'accent' | 'ornament' | 'ok';
  title: ReactNode;
  subtitle?: ReactNode;
  /** short value at the right end (before the chevron) */
  value?: ReactNode;
  /** a control at the right end instead of the chevron (a switch, a small button) */
  trailing?: ReactNode;
  onClick?: () => void;
  testId?: string;
  titleLang?: string;
  disabled?: boolean;
  /** ADR-0087: the row's explanation behind ⓘ at its right end (outside the row's own button) */
  info?: ReactNode;
}

/** ADR-0087: a row and its ⓘ side by side (a button cannot hold a button, and a sheet inside a label would toggle it). */
function WithInfo({ about, info, children }: { about: string; info?: ReactNode; children: ReactNode }) {
  if (!info) return <>{children}</>;
  return (
    <div className="row-info">
      {children}
      <InfoButton about={about}>{info}</InfoButton>
    </div>
  );
}

/** The list row. With `onClick` it is one big button with a chevron; without, a plain row that can hold a control. */
export function Row({ icon, tone, title, subtitle, value, trailing, onClick, testId, titleLang, disabled, info }: RowProps) {
  const body = (
    <>
      {icon && (
        <span className="row-ico" {...(tone ? { 'data-tone': tone } : {})} aria-hidden="true">
          <Icon name={icon} />
        </span>
      )}
      <span className="row-main">
        <span className="row-title" {...(titleLang ? { lang: titleLang } : {})}>
          {title}
        </span>
        {subtitle && <span className="row-sub">{subtitle}</span>}
      </span>
      {value && <span className="row-value">{value}</span>}
      {trailing}
      {onClick && !trailing && (
        <span className="row-chev" aria-hidden="true">
          <Icon name="chevron" size={20} />
        </span>
      )}
    </>
  );
  return (
    <WithInfo about={typeof title === 'string' ? title : ''} info={info}>
      {onClick ? (
        <button type="button" className="list-row" onClick={onClick} disabled={disabled} {...(testId ? { 'data-testid': testId } : {})}>
          {body}
        </button>
      ) : (
        <div className="list-row" {...(testId ? { 'data-testid': testId } : {})}>
          {body}
        </div>
      )}
    </WithInfo>
  );
}

/** A switch row: the whole row is the label, so the tap target is the full width and ≥ 48 px high. */
export function SwitchRow({ icon, title, subtitle, checked, onChange, testId, info }: { icon?: IconName; title: string; subtitle?: string; checked: boolean; onChange(v: boolean): void; testId?: string; /** ADR-0087: the explanation behind ⓘ beside the switch */ info?: ReactNode }) {
  return (
    <WithInfo about={title} info={info}>
      <label className="list-row switch-row">
        {icon && (
          <span className="row-ico" aria-hidden="true">
            <Icon name={icon} />
          </span>
        )}
        <span className="row-main">
          <span className="row-title">{title}</span>
          {subtitle && <span className="row-sub">{subtitle}</span>}
        </span>
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} {...(testId ? { 'data-testid': testId } : {})} />
      </label>
    </WithInfo>
  );
}

/** Slower replay speed (display choice; the clip itself is unchanged). */
const SLOW_RATE = 0.75;

/** Listen + slow replay, always the first control of a card (same place on every lesson screen). Renders nothing when
 * this device has no clip. `onPlay` replaces the default single-clip playback (e.g. a scene of several lines). */
export function ListenButtons({ clips, lang, clipHash, onPlay, testId = 'listen', variant = 'wide' }: { clips: ClipPlayer; lang: string; clipHash?: string | undefined; onPlay?: (rate: number) => void | Promise<unknown>; testId?: string; /** ADR-0082 (design A): `hero` = one big round speaker (a listening card's main control), `icons` = two small round buttons (feedback, intro); the words stay their names */ variant?: 'wide' | 'hero' | 'icons' }) {
  const { t } = useI18n();
  // owner 10 Dec 2026: the buttons say what they do and show that the audio is playing (then "Listen again")
  const [state, setState] = useState<'idle' | 'playing' | 'played'>('idle');
  const alive = useRef(true);
  useEffect(() => () => void (alive.current = false), []);
  if (!onPlay && !(clipHash && clips.has(lang, clipHash))) return null;
  const play = async (rate: number) => {
    setState('playing');
    try {
      await (onPlay ? onPlay(rate) : clips.play(lang, clipHash!, { rate }));
    } finally {
      if (alive.current) setState('played');
    }
  };
  const label = state === 'playing' ? t('session.playing') : state === 'played' ? t('session.listenAgain') : t('session.listen');
  const round = variant !== 'wide';
  return (
    <div className={`listen-row${round ? ` listen-${variant}` : ''}`} data-state={state}>
      <button type="button" className={`btn listen-btn${state === 'idle' || variant === 'hero' ? ' btn-primary' : ''}`} data-testid={testId} title={round ? label : undefined} onClick={() => void play(1)}>
        <Icon name="speaker" size={variant === 'hero' ? 36 : 24} /> <span className={round ? 'sr-only' : undefined}>{label}</span>
      </button>
      <button type="button" className="btn listen-slow" data-testid={`${testId}-slow`} title={t('session.listenSlow')} onClick={() => void play(SLOW_RATE)}>
        <Icon name="slow" /> <span className={round ? 'sr-only' : undefined}>{t('session.slower')}</span>
      </button>
      <span className="sr-only" aria-live="polite">{state === 'playing' ? t('session.playing') : ''}</span>
    </div>
  );
}
