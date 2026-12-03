import type { ReactNode } from 'react';

export function Screen({ title, back, children, actions }: { title: string; back?: { label: string; onClick(): void }; actions?: ReactNode; children: ReactNode }) {
  return (
    <main>
      <div className="topbar">
        {back ? (
          <button type="button" className="linkbtn" onClick={back.onClick}>
            ← {back.label}
          </button>
        ) : (
          <span />
        )}
        {actions}
      </div>
      <h1>{title}</h1>
      <div className="stack">{children}</div>
    </main>
  );
}

export function Pills<T extends string | number>({ label, options, value, onChange, render }: { label: string; options: readonly T[]; value: T | undefined; onChange(v: T): void; render(v: T): string }) {
  return (
    <div role="group" aria-label={label} className="row">
      {options.map((o) => (
        <button key={String(o)} type="button" className="pill" aria-pressed={o === value} onClick={() => onChange(o)}>
          {render(o)}
        </button>
      ))}
    </div>
  );
}
