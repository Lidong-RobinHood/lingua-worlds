import type { ReactNode } from 'react';

/** `skin` wraps the screen in the world skin (UI_SPEC §3.2, §3.11): same content, world tokens and ornaments. */
export function Screen({ title, back, children, actions, skin, mascot }: { title: string; back?: { label: string; onClick(): void }; actions?: ReactNode; children: ReactNode; skin?: string; mascot?: ReactNode }) {
  return (
    <main {...(skin ? { className: `world-skin skin-${skin}`, 'data-skin': skin } : {})}>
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
      {mascot}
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
