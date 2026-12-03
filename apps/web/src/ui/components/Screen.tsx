import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './Icon';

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

/** Bottom sheet (ADR-0048): modal dialog that slides up; Escape or the backdrop closes it; focus moves in and back. */
export function Sheet({ label, onClose, children, testId }: { label: string; onClose(): void; children: ReactNode; testId?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = ref.current?.ownerDocument.activeElement as HTMLElement | null;
    ref.current?.focus();
    return () => prev?.focus?.();
  }, []);
  return (
    <>
      <div className="sheet-backdrop" onClick={onClose} aria-hidden="true" />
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
        <div className="sheet-grab" aria-hidden="true" />
        {children}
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
