// UI_SPEC §3.12 culture shelf (M6): the culture lines the learner has met in sessions (floor culture touches: proverbs,
// capsules, pragmatics notes, calendar facts), newest first, grouped by kind; each can be re-read and re-listened
// (audio through ClipPlayer). Re-reading changes nothing (no evidence, no `seen` count). Visibly unreviewed.
import { foodCultureOf, helpLangs } from '@lw/core';
import { useEffect, useState } from 'react';
import type { FloorCulture, SeenRow } from '@lw/core';
import { Screen, Skeleton } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { EmptyState } from '../../ui/components/EmptyState';

const KIND_KEYS = ['proverb', 'capsule', 'pragmatics', 'calendar'] as const;
type KnownKind = (typeof KIND_KEYS)[number];

export function CultureShelf({ lang }: { lang: string }) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { profile } = useProfile();
  const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
  const [items, setItems] = useState<{ item: FloorCulture; seen: SeenRow }[] | undefined>();
  const [playing, setPlaying] = useState<string | undefined>();

  useEffect(() => {
    if (!profile || !entry) return;
    let live = true;
    void (async () => {
      const [floor, seen, foods] = await Promise.all([entry.loadFloor(), s.fun.listSeen({ profileId: profile.id, lang }), entry.pack.food?.load().catch(() => []) ?? Promise.resolve([])]);
      // ADR-0076: a lesson at a trip place uses the dish's culture card, so it belongs on the shelf too
      const byId = new Map([...floor.culture, ...foods.map(foodCultureOf)].map((c) => [c.id, c]));
      const out = seen.flatMap((r) => {
        const item = byId.get(r.contentId);
        return item ? [{ item, seen: r }] : [];
      });
      out.sort((a, b) => b.seen.firstSeenAt - a.seen.firstSeenAt);
      if (live) setItems(out);
    })();
    return () => {
      live = false;
      s.clips.stop();
    };
  }, [s, profile, entry, lang]);

  if (!profile || !entry) return null;
  const pack = entry.pack;
  const support = helpLangs(profile);
  const kinds = [...new Set((items ?? []).map((x) => x.item.kind))];
  const kindLabel = (k: string) => ((KIND_KEYS as readonly string[]).includes(k) ? t(`shelf.kind.${k as KnownKind}`) : k);
  const listen = async (c: FloorCulture) => {
    if (!c.audio) return;
    setPlaying(c.id);
    try {
      await s.clips.play(lang, c.audio.clipHash);
    } finally {
      setPlaying(undefined);
    }
  };
  return (
    <Screen title={t('shelf.title', { lang: pack.manifest.displayName.native ?? lang })} back={{ label: t('common.back'), onClick: () => nav.go('/') }}>
      <p className="muted small">{t('shelf.help')}</p>
      {items === undefined ? (
        <Skeleton label={t('common.loading')} />
      ) : items.length === 0 ? (
        <EmptyState testId="shelf-empty">{t('shelf.empty')}</EmptyState>
      ) : (
        kinds.map((k) => (
          <section key={k} className="stack">
            <h2>{kindLabel(k)}</h2>
            <ul className="stack collectibles">
              {items
                .filter((x) => x.item.kind === k)
                .map(({ item }) => {
                  const gl = support.find((l) => item.gloss[l]) ?? Object.keys(item.gloss)[0];
                  return (
                    <li key={item.id} className="card stack" data-testid="shelf-item" data-id={item.id}>
                      <p className="tl" lang={pack.manifest.bcp47}>
                        {pack.text.typography.display(item.text)}
                      </p>
                      {item.audio && s.clips.has(lang, item.audio.clipHash) && (
                        <button type="button" className="btn" disabled={playing === item.id} onClick={() => void listen(item)}>
                          ▶ {t('session.listen')}
                        </button>
                      )}
                      {gl && (
                        <details>
                          <summary>{t('floor.meaning')}</summary>
                          <p lang={gl}>{item.gloss[gl]}</p>
                        </details>
                      )}
                      {item.note && <p className="muted small">{item.note}</p>}
                    </li>
                  );
                })}
            </ul>
          </section>
        ))
      )}
      <p className="muted small">{t('common.unreviewed')}</p>
    </Screen>
  );
}
