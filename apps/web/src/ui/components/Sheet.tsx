import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from './Icon';
import { useI18n } from '../../state/i18n';

/** A modal keeps Tab inside: from its last control on to the first, and back. */
function keepTabInside(e: KeyboardEvent<HTMLDivElement>) {
  const panel = e.currentTarget;
  const stops = [...panel.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), select, textarea, [tabindex="0"]')].filter((x) => x.getClientRects().length > 0);
  const first = stops[0];
  const last = stops.at(-1);
  const at = panel.ownerDocument.activeElement;
  if (!first || !last) return;
  const leaving = e.shiftKey ? at === first || at === panel : at === last;
  if (!leaving) return;
  e.preventDefault();
  (e.shiftKey ? last : first).focus();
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
    ref.current?.focus({ preventScroll: true });
    return () => prev?.focus?.({ preventScroll: true });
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
          if (e.key === 'Tab') keepTabInside(e);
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
