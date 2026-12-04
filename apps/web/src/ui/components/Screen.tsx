import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { LangSwitch, OfflineBadge } from './LangSwitch';
import { MascotSlot } from './Mascot';

/**
 * App screen (ADR-0048, addendum 2 — the design system). Two shapes only:
 * - `hub` (the five tabs): top bar with the language switcher (left) and the screen's actions (right), then a scene
 *   header — the world's scene art with the mascot as a guide, the title and one short line.
 * - sub-screen: top bar with Back, then the title.
 * `skin` wraps the screen in the world skin (UI_SPEC §3.2, §3.11): same content, world tokens and ornaments.
 */
export function Screen({ title, back, children, actions, skin, mascot, hub, lead, titleLang }: { title: string; back?: { label: string; onClick(): void }; actions?: ReactNode; children: ReactNode; skin?: string; mascot?: ReactNode; /** a tab's top-level screen */ hub?: boolean; /** one short line under the title (hub scene) */ lead?: ReactNode; /** language of a target-language title */ titleLang?: string }) {
  return (
    <main className={`screen${skin ? ` world-skin skin-${skin}` : ''}`} {...(skin ? { 'data-skin': skin } : {})}>
      {hub ? (
        <div className="appbar topbar hubbar">
          <LangSwitch />
          <div className="appbar-actions">
            <OfflineBadge />
            {actions}
          </div>
        </div>
      ) : (
        (back || actions) && (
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
        )
      )}
      {hub ? (
        <header className="scene" data-testid="scene">
          <div className="scene-text">
            <h1 {...(titleLang ? { lang: titleLang } : {})}>{title}</h1>
            {lead && <div className="scene-lead">{lead}</div>}
          </div>
          {mascot ?? <MascotSlot expression="happy" size={56} />}
        </header>
      ) : (
        <>
          <h1 {...(titleLang ? { lang: titleLang } : {})}>{title}</h1>
          {mascot}
        </>
      )}
      <div className="stack">{children}</div>
    </main>
  );
}

/**
 * One choice out of a few (design system): `seg` = a segmented control (equal columns on one line, for 2–5 short
 * options); `wrap` (default) = chips that wrap, for longer or many options. Buttons with `aria-pressed` in a group.
 */
export function Pills<T extends string | number>({ label, options, value, onChange, render, variant = 'wrap' }: { label: string; options: readonly T[]; value: T | undefined; onChange(v: T): void; render(v: T): string; variant?: 'seg' | 'wrap' }) {
  return (
    <div role="group" aria-label={label} className={variant === 'seg' ? 'seg-ctl' : 'row seg-group'} style={variant === 'seg' ? { ['--n' as string]: options.length } : undefined}>
      {options.map((o) => (
        <button key={String(o)} type="button" className={variant === 'seg' ? 'seg-opt' : 'pill'} aria-pressed={o === value} onClick={() => onChange(o)}>
          {render(o)}
        </button>
      ))}
    </div>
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

export { Sheet } from './Sheet';
