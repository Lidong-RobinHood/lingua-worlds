// LANGUAGE_PACK_SPEC §3.17c (ADR-0053 Proposed): pack memory hooks, the theme of the day and the media corner.
// Small, self-contained slots: the new-item card, the feedback panel after a miss or an "almost", and the Library
// unit page show hooks; the floor opener shows the theme, the culture card the media tip. Never beside an open recall
// (core `hookMoment`). Everything is the pack's own AI-drafted wording; works are named, never quoted or linked.
import { useEffect, useState } from 'react';
import { hooksFor } from '@lw/core';
import type { LanguagePack, MediaTip, PackHook, PackThemes, SessionTheme } from '@lw/core';
import { useI18n } from '../../state/i18n';
import type { PackEntry } from '../../state/services';
import { TapText } from '../session/TapText';

const hookCache = new WeakMap<LanguagePack, Promise<PackHook[]>>();
const themeCache = new WeakMap<LanguagePack, Promise<PackThemes | undefined>>();

/** The pack's hooks, loaded once per pack on first use (a lazy chunk; a failed load just shows nothing). */
export function loadHooks(pack: LanguagePack): Promise<PackHook[]> {
  let p = hookCache.get(pack);
  if (!p) {
    p = pack.hooks ? pack.hooks.load().catch(() => []) : Promise.resolve([]);
    hookCache.set(pack, p);
  }
  return p;
}
export function loadThemes(pack: LanguagePack): Promise<PackThemes | undefined> {
  let p = themeCache.get(pack);
  if (!p) {
    p = pack.themes ? pack.themes.load().catch(() => undefined) : Promise.resolve(undefined);
    themeCache.set(pack, p);
  }
  return p;
}

export function usePackHooks(pack: LanguagePack | undefined): PackHook[] {
  const [hooks, setHooks] = useState<PackHook[]>([]);
  useEffect(() => {
    let live = true;
    if (pack) void loadHooks(pack).then((h) => live && setHooks(h));
    return () => {
      live = false;
    };
  }, [pack]);
  return hooks;
}

const pick = (m: Record<string, string>, support: readonly string[]): { text: string; lang: string } | undefined => {
  const lang = support.find((l) => m[l]) ?? Object.keys(m)[0];
  return lang ? { text: m[lang]!, lang } : undefined;
};

/** 1–2 memory hooks of a unit. Renders nothing when the pack has none for it. */
export function HookNotes({ pack, entry, unitId, support, quiet, labelExamples, className = 'hook-notes stack' }: { pack: LanguagePack; /** the card around it already carries the "AI-drafted, unreviewed" line: say it once per card */ quiet?: boolean; /** beside an answered sentence: a hook's own TL line is labelled "Another example" (learner check 9 Dec 2026) */ labelExamples?: boolean; /** with it, the TL anchor is tap-for-meaning (ADR-0052 addendum; only where no answer is pending) */ entry?: PackEntry | undefined; unitId: string; support: string[]; className?: string }) {
  const { t } = useI18n();
  const shown = hooksFor(usePackHooks(pack), unitId, support);
  if (shown.length === 0) return null;
  return (
    <aside className={className} data-testid="hook-notes" aria-label={t('hooks.title')}>
      <span className="badge">{t('hooks.title')}</span>
      {shown.map((h) => (
        <div key={h.id} data-kind={h.kind}>
          {h.tl && labelExamples && <p className="muted small" data-testid="hook-example-label">{t('hooks.anotherExample')}</p>}
          {h.tl &&
            (entry ? (
              <TapText entry={entry} text={h.tl} />
            ) : (
              <p className="tl" lang={pack.manifest.bcp47}>
                {pack.text.typography.display(h.tl)}
              </p>
            ))}
          <p lang={h.lang}>{h.text}</p>
          {h.notRechecked && <p className="muted small">{t('hooks.notRechecked')}</p>}
        </div>
      ))}
      {!quiet && <p className="muted small">{t('common.unreviewed')}</p>}
    </aside>
  );
}

/** §9.7 theme of the day on the opener: TL title, its meaning and the one-line through-line. */
export function ThemeNote({ pack, entry, theme, support }: { pack: LanguagePack; entry?: PackEntry | undefined; theme: SessionTheme; support: string[] }) {
  const { t } = useI18n();
  const gloss = pick(theme.title.gloss, support);
  const thread = pick(theme.thread, support);
  return (
    <aside className="hook-notes stack" data-testid="theme-note" aria-label={t('theme.today')}>
      <span className="badge">{t('theme.today')}</span>
      {entry ? (
        <>
          <TapText entry={entry} text={theme.title.text} gloss={theme.title.gloss} />
          {gloss && (
            <p className="muted" lang={gloss.lang}>
              {gloss.text}
            </p>
          )}
        </>
      ) : (
        <p className="tl" lang={pack.manifest.bcp47}>
          {pack.text.typography.display(theme.title.text)}
          {gloss && (
            <span className="muted" lang={gloss.lang}>
              {' · '}
              {gloss.text}
            </span>
          )}
        </p>
      )}
      {thread && (
        <p className="muted" lang={thread.lang}>
          {thread.text}
        </p>
      )}
    </aside>
  );
}

/** Media corner under the culture touch: a named work with its level and a short note. No link, no outbound call. */
export function MediaCorner({ pack, tip, support }: { pack: LanguagePack; tip: MediaTip; support: string[] }) {
  const { t } = useI18n();
  const note = pick(tip.note, support);
  return (
    <aside className="hook-notes stack" data-testid="media-corner" aria-label={t('media.corner')}>
      <span className="badge">{t('media.corner')}</span>
      <p>
        <strong lang={pack.manifest.bcp47}>{tip.title}</strong>
        <span className="muted"> · {tip.level}</span>
      </p>
      {note && <p lang={note.lang}>{note.text}</p>}
      {tip.factCheck === 'not-rechecked' && <p className="muted small">{t('hooks.notRechecked')}</p>}
    </aside>
  );
}
