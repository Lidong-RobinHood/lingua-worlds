import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './Icon';
import { useI18n } from '../../state/i18n';

/** App screen (ADR-0048): sticky app bar (back + actions), large title, content. `skin` wraps the screen in the world
 * skin (UI_SPEC §3.2, §3.11): same content, world tokens and ornaments. */
export function Screen({ title, back, children, actions, skin, mascot }: { title: string; back?: { label: string; onClick(): void }; actions?: ReactNode; children: ReactNode; skin?: string; mascot?: ReactNode }) {
  return (
    <main className={`screen${skin ? ` world-skin skin-${skin}` : ''}`} {...(skin ? { 'data-skin': skin } : {})}>
      {(back || actions) && (
        <div className="appbar topbar">
          {back ? (
            <button type="button" className="backbtn" onClick={back.onClick}>
              <Icon name="back" /> {back.label}
            </button>
          ) : (
            <span />
          )}
          {actions && <div className="appbar-actions">{actions}</div>}
        </div>
      )}
      <h1>{title}</h1>
      {mascot}
      <div className="stack">{children}</div>
    </main>
  );
}

/** Segmented pill group (big, one-thumb). */
export function Pills<T extends string | number>({ label, options, value, onChange, render }: { label: string; options: readonly T[]; value: T | undefined; onChange(v: T): void; render(v: T): string }) {
  return (
    <div role="group" aria-label={label} className="row seg-group">
      {options.map((o) => (
        <button key={String(o)} type="button" className="pill" aria-pressed={o === value} onClick={() => onChange(o)}>
          {render(o)}
        </button>
      ))}
    </div>
  );
}

/** Bottom sheet (ADR-0048): modal dialog that slides up from the bottom edge; a close button, Escape or the backdrop
 * (full viewport) closes it; focus moves in and back. Long content scrolls inside; `actions` stay pinned at the bottom. */
export function Sheet({ label, onClose, children, testId, actions }: { label: string; onClose(): void; children: ReactNode; testId?: string; actions?: ReactNode }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  // swipe the handle area down to close (ADR-0052); the body keeps its own scrolling
  const dragFrom = useRef<number | undefined>(undefined);
  useEffect(() => {
    const prev = ref.current?.ownerDocument.activeElement as HTMLElement | null;
    ref.current?.focus();
    return () => prev?.focus?.();
  }, []);
  return (
    <>
      <div className="sheet-backdrop" onClick={onClose} aria-hidden="true" data-testid="sheet-backdrop" />
      <div
        ref={ref}
        className="sheet-panel"
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        {...(testId ? { 'data-testid': testId } : {})}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            onClose();
          }
        }}
      >
        <div
          className="sheet-head"
          onPointerDown={(e) => {
            if ((e.target as Element).closest('button')) return; // the close button keeps its own click
            dragFrom.current = e.clientY;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerCancel={() => (dragFrom.current = undefined)}
          onPointerUp={(e) => {
            const from = dragFrom.current;
            dragFrom.current = undefined;
            if (from !== undefined && e.clientY - from > 48) onClose();
          }}
        >
          <div className="sheet-grab" aria-hidden="true" />
          <button type="button" className="iconbtn sheet-close" aria-label={t('common.close')} onClick={onClose} data-testid="sheet-close">
            <Icon name="close" />
          </button>
        </div>
        {/* focusable so a long list can be scrolled with the keyboard (axe scrollable-region-focusable) */}
        <div className="sheet-body" tabIndex={0}>
          {children}
        </div>
        {actions && (
          <div className="sheet-actions stack" data-testid="sheet-actions">
            {actions}
          </div>
        )}
      </div>
    </>
  );
}

/** Skeleton placeholder while data loads (instead of "Loading…"); the label stays for screen readers. */
export function Skeleton({ label, lines = 3 }: { label: string; lines?: number }) {
  return (
    <div role="status" aria-label={label} data-testid="skeleton">
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className="skeleton" style={{ height: i === 0 ? 72 : 24, width: i === 0 ? '100%' : `${85 - i * 12}%` }} />
      ))}
    </div>
  );
}
