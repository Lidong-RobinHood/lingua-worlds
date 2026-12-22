// ADR-0058 (Proposed) CornerKiosk: one tip of the day from the pack's Library corner, for the Night-train home.
// Exported, not mounted anywhere yet (the shell decides where it goes). Generic: everything comes from the pack.
import './corner-kiosk.css';
import { useEffect, useState } from 'react';
import { helpLangs, kioskPick, learnerLevelOf, pickText, tipsWithinReach, type KioskPick } from '@lw/core';
import { useTReader } from '../../reader/useTReader';
import { useI18n } from '../../../state/i18n';
import { useProfile } from '../../../state/profile';
import { useNav } from '../../../state/router';
import { useServices } from '../../../state/services';
import { placeLevelOf } from '../../journey/usePlaceLevel';
import { cornerPath, loadCorner } from './cornerData';

export interface CornerKioskProps {
  /** The pack language (manifest `lang`) whose corner to show. */
  lang: string;
  /** Local day key `YYYY-MM-DD` to pick for; default: today from the app Clock (the same tip all day). */
  dayKey?: string;
  /** Index of the learner's level in the pack's levels; default (ADR-0088): their self-rated level, else 0 (a beginner),
   * or the level their reading position already holds when higher. Items more than one level away are skipped (unless
   * that leaves nothing), and items starting more than one level above are never shown (then there is no tip). */
  learnerLevel?: number;
  /** Extra class on the card, for the host's layout. */
  className?: string;
}

/**
 * One easy article or one media card a day, picked deterministically from the day key (articles and media alternate),
 * with one button into the corner: "Read it" opens the article, "More in the corner" opens the card's tab. Renders
 * nothing while loading, when the pack has no corner, or when its data fails to load. No network: it never opens an
 * external link itself (only the corner's "Open" button does, on a tap).
 */
export function CornerKiosk({ lang, dayKey, learnerLevel, className }: CornerKioskProps) {
  const s = useServices();
  const { lang: uiLang } = useI18n();
  const t = useTReader();
  const { profile, langs } = useProfile();
  const nav = useNav();
  const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
  const [pick, setPick] = useState<KioskPick | undefined>();
  const day = dayKey ?? s.clock.localDayKey(s.clock.now());
  const levels = entry?.pack.manifest.levels ?? [];
  const selfRated = langs.find((l) => l.lang === lang)?.selfRatedLevel;

  useEffect(() => {
    let live = true;
    setPick(undefined);
    const pos = learnerLevel === undefined && profile ? placeLevelOf(s, profile.id, lang).catch(() => undefined) : Promise.resolve(undefined);
    void Promise.all([loadCorner(entry), pos]).then(
      ([c, position]) => {
        if (!live || !c) return;
        const level = learnerLevel ?? learnerLevelOf(levels, selfRated, position);
        setPick(kioskPick({ ...c, articles: tipsWithinReach(c.articles, level, levels), media: tipsWithinReach(c.media, level, levels) }, day, { levels, learnerLevel: level }));
      },
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [entry, day, learnerLevel, selfRated, profile?.id]); // levels follow entry

  if (!entry || !pick) return null;
  const tl = entry.pack.manifest.bcp47;
  const show = (x: string) => entry.pack.text.typography.display(x);
  const order = profile ? helpLangs(profile) : [uiLang]; // ADR-0059: the app language only
  const isArticle = pick.kind === 'article';
  const title = isArticle ? pick.article.title.text : pick.card.title.original;
  const sub = isArticle ? pickText(pick.article.title.gloss, order) : pickText(pick.card.description, order);
  const lvl = isArticle ? pick.article.level : pick.card.level;
  const tab = isArticle ? 'news' : pick.card.kind === 'series' ? 'film' : pick.card.kind;
  const go = () => nav.go(isArticle ? cornerPath.article(lang, pick.article.id) : cornerPath.home(lang, `?tab=${tab}&card=${encodeURIComponent(pick.card.id)}`));

  return (
    <section className={`card corner-kiosk${className ? ` ${className}` : ''}`} aria-label={t('corner.kiosk.title')} data-testid="corner-kiosk" data-kind={pick.kind}>
      <p className="corner-kiosk-eyebrow small">
        <span aria-hidden="true">{isArticle ? '✎' : '▶'}</span> {t('corner.kiosk.title')} · {t(isArticle ? 'corner.kiosk.article' : 'corner.kiosk.media')} · {lvl}
      </p>
      <p className="corner-kiosk-title tl" lang={tl}>
        {show(title)}
      </p>
      {sub && (
        // ADR-0087: an article keeps its title's meaning in view; a media card's description is for screen readers only
        <p className={isArticle ? 'corner-kiosk-sub small muted' : 'sr-only'} lang={sub.lang}>
          {sub.text}
        </p>
      )}
      <button type="button" className="btn" onClick={go} data-testid="corner-kiosk-go">
        {t(isArticle ? 'corner.kiosk.read' : 'corner.kiosk.more')}
      </button>
    </section>
  );
}
