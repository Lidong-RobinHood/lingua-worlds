// Toasts (ADR-0048 addendum 2): one short confirmation above the tab bar for saved actions, with an optional Undo.
// Calm by design: no stacking (the newest replaces the last), a polite live region, gone after a few seconds.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

export interface ToastAction {
  label: string;
  run(): void;
}
export interface ToastApi {
  show(message: string, action?: ToastAction): void;
}
const ToastContext = createContext<ToastApi>({ show: () => undefined });
export const useToast = (): ToastApi => useContext(ToastContext);

const SHOW_MS = 3200;
/** an Undo stays long enough to be read and tapped */
const SHOW_ACTION_MS = 6000;

export function ToastHost({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string; action?: ToastAction } | undefined>();
  const seq = useRef(0);
  const show = useCallback((message: string, action?: ToastAction) => setToast({ id: ++seq.current, message, ...(action ? { action } : {}) }), []);
  useEffect(() => {
    if (!toast) return;
    const h = setTimeout(() => setToast((t) => (t?.id === toast.id ? undefined : t)), toast.action ? SHOW_ACTION_MS : SHOW_MS);
    return () => clearTimeout(h);
  }, [toast]);
  const api = useMemo(() => ({ show }), [show]);
  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toast-host" aria-live="polite" aria-atomic="true" data-testid="toast">
        {toast && (
          <div key={toast.id} className="toast">
            <span className="toast-msg">{toast.message}</span>
            {toast.action && (
              <button
                type="button"
                className="toast-act"
                onClick={() => {
                  toast.action!.run();
                  setToast(undefined);
                }}
              >
                {toast.action.label}
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
