// ADR-0082 (owner 17 Dec 2026, design A "Night train, polished"): the small parts every lesson card shares — one short
// kicker with an icon instead of an instruction sentence (the sentence lives behind ⓘ), compact tool pills with an
// icon and a word or two (their accessible names stay the full phrases), and the Check row: one big primary Check and a
// compact "not sure" beside it (ALGORITHMS §3.1 confidence stays, only the look is lighter).
import type { KeyboardEvent, ReactNode, Ref } from 'react';
import { Icon, type IconName } from '../../ui/components/Icon';
import { InfoButton } from '../../ui/components/InfoButton';
import { useI18n } from '../../state/i18n';

/** The card's kicker: icon + a short title; `info` (help sentences, tips, captions) opens behind ⓘ. */
export function CardHead({ icon, label, info, testId, className, children }: { icon: IconName; label: string; info?: ReactNode; testId?: string; className?: string; /** quiet extras on the right (e.g. a step counter) */ children?: ReactNode }) {
  return (
    <div className="card-head">
      <p className={`card-kicker${className ? ` ${className}` : ''}`} {...(testId ? { 'data-testid': testId } : {})}>
        <Icon name={icon} size={18} />
        <span>{label}</span>
      </p>
      {children}
      {info && (
        <InfoButton about={label} testId="card-info">
          {info}
        </InfoButton>
      )}
    </div>
  );
}

/** A compact tool: icon + a word or two on screen, the full phrase as its name (label-in-name holds: the short word is part of it). */
export function ToolPill({ icon, short, label, onClick, disabled, testId, pressed, expanded, controls }: { icon: IconName; short?: string; label: string; onClick(): void; disabled?: boolean; testId?: string; pressed?: boolean; expanded?: boolean; controls?: string }) {
  return (
    <button
      type="button"
      className={`tool${short ? '' : ' tool-round'}`}
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      {...(testId ? { 'data-testid': testId } : {})}
      {...(pressed !== undefined ? { 'aria-pressed': pressed } : {})}
      {...(expanded !== undefined ? { 'aria-expanded': expanded } : {})}
      {...(controls ? { 'aria-controls': controls } : {})}
    >
      <Icon name={icon} size={20} />
      {short && <span aria-hidden="true">{short}</span>}
    </button>
  );
}

/** One big Check (= sure) and a compact "not sure" (ALGORITHMS §3.1; keys 1 / 2 in the explicit mode). */
export function CheckRow({ onCheck, disabled, onKeyDown, sureRef }: { onCheck(c: 'sure' | 'unsure'): void; disabled: boolean; onKeyDown?: (e: KeyboardEvent<HTMLDivElement>) => void; sureRef?: Ref<HTMLButtonElement> }) {
  const { t } = useI18n();
  return (
    // "Check" first in the tab order; "Not sure" still shows on its left (CSS order)
    <div className="row check-row" onKeyDown={onKeyDown}>
      <button ref={sureRef} type="button" className="btn btn-primary btn-study btn-check" onClick={() => onCheck('sure')} disabled={disabled}>
        {t('session.checkSure')}
      </button>
      <button type="button" className="btn btn-study btn-unsure" aria-label={t('session.checkUnsure')} title={t('session.checkUnsure')} onClick={() => onCheck('unsure')} disabled={disabled}>
        <Icon name="unsure" size={20} />
        <span aria-hidden="true">{t('session.notSureShort')}</span>
      </button>
    </div>
  );
}

/** Numbered steps as a row of small icons (the current one lit); each step's sentence stays its text for screen readers. */
export function StepDots({ steps, current, testId }: { steps: readonly { icon: IconName; text: string }[]; current: number; testId: string }) {
  return (
    <ol className="step-dots" data-testid={testId}>
      {steps.map((s, k) => (
        <li key={k} aria-current={k === current ? 'step' : undefined} data-done={k < current ? '1' : undefined}>
          <Icon name={s.icon} size={18} />
          <span className="sr-only">{s.text}</span>
        </li>
      ))}
    </ol>
  );
}

/** ADR-0090: the card's extras (notes, hooks, culture, the scene's title) folded under one "More"; open on a tap,
 * nothing lost for screen readers (native details/summary). */
export function CardMore({ children, testId }: { children: ReactNode; testId: string }) {
  const { t } = useI18n();
  return (
    <details className="fb-more card-more" data-testid={testId}>
      <summary data-testid={`${testId}-open`}>
        <Icon name="info" size={18} />
        <span>{t('session.more')}</span>
      </summary>
      <div className="stack">{children}</div>
    </details>
  );
}
