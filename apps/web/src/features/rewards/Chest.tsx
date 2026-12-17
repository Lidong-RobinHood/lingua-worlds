// ADR-0083 surprise chest on the rail: earned when the daily ring fills (once a day) and when the chosen weekly goal is
// reached (once a week); it waits on the rail until tapped, then opens (lid, sparks, a soft sound) to a collectible of
// the current pack's world — a postcard of one of its places, or a piece of its progress metaphor (UI_SPEC §4.4).
// Cosmetic only: one core setting, picked with the injected Rng (core ChestService); nothing here touches review
// events, cards, ratings or mastery. Nothing expires and nothing is "missed" (golden rule 11). The album is in Me.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChestService, chestAlbum, waitingChest } from '@lw/core';
import type { ChestEarn, ChestSignals, ChestState, PackJourney } from '@lw/core';
import { useProfile } from '../../state/profile';
import { useServices, type PackEntry } from '../../state/services';
import { CollectibleArt } from '../../ui/components/Collectibles';
import { Sheet } from '../../ui/components/Screen';
import { ChestArt } from '../../ui/components/journey/ChestArt';
import { SceneArt } from '../../ui/components/journey/Scene';
import { useTRewards } from './useTRewards';
import './chest.css';

/** What a chest of this pack can hold: postcards of its places, then the pieces of its progress metaphor. */
export function chestCatalog(entry: PackEntry | undefined, journey: PackJourney | undefined): string[] {
  return [...(journey?.places.map((p) => `postcard:${p.id}`) ?? []), ...(entry?.pack.world?.progressMetaphor.collectibles.map((c) => `tile:${c.id}`) ?? [])];
}

export interface ChestApi {
  /** the chest waiting on the rail (only when this pack has something to give) */
  waiting?: ChestEarn;
  /** opens the waiting chest; `count` = how many of that find the learner has now */
  open(): Promise<{ earn: ChestEarn; count: number } | undefined>;
}

/** Syncs the chests the signals earn and offers the waiting one. `signals` undefined = not known yet (no write). */
export function useChest(lang: string | undefined, catalog: readonly string[], signals: ChestSignals | undefined): ChestApi {
  const s = useServices();
  const { profile } = useProfile();
  const svc = useMemo(() => new ChestService(s.repos.core, s.clock, s.rng), [s]);
  const [state, setState] = useState<ChestState | undefined>();
  const ring = signals?.ringFullDay;
  const week = signals?.weekReached;
  const known = !!signals;
  useEffect(() => {
    if (!profile || !known) return;
    let live = true;
    void svc.sync(profile.id, { ...(ring ? { ringFullDay: ring } : {}), ...(week ? { weekReached: week } : {}) }).then((r) => live && setState(r.state), () => undefined);
    return () => {
      live = false;
    };
  }, [svc, profile, known, ring, week]);
  const waiting = state && catalog.length && lang ? waitingChest(state) : undefined;
  const open = useCallback(async () => {
    if (!profile || !lang || !waiting) return undefined;
    const earn = await svc.open(profile.id, waiting.id, lang, catalog);
    const next = await svc.state(profile.id);
    setState(next);
    return earn?.item ? { earn, count: chestAlbum(next, lang).find((f) => f.item === earn.item)?.count ?? 1 } : undefined;
  }, [svc, profile, lang, waiting, catalog]);
  return { ...(waiting ? { waiting } : {}), open };
}

/** A find's picture and its name: a postcard (the place's scene, its name in the target language) or a world piece. */
export function FindArt({ item, entry, journey, size = 'big' }: { item: string; entry: PackEntry | undefined; journey: PackJourney | undefined; size?: 'big' | 'small' }) {
  const [kind, id] = [item.slice(0, item.indexOf(':')), item.slice(item.indexOf(':') + 1)];
  const tl = entry?.pack.manifest.bcp47 ?? '';
  if (kind === 'postcard') {
    const place = journey?.places.find((p) => p.id === id);
    if (!place) return null;
    return (
      <figure className={`find find-postcard ${size}`}>
        <SceneArt scene={place.scene} people={size === 'big'} />
        <figcaption lang={tl}>{place.city.text}</figcaption>
      </figure>
    );
  }
  const piece = entry?.pack.world?.progressMetaphor.collectibles.find((c) => c.id === id);
  if (!piece || !entry?.pack.world) return null;
  return (
    <figure className={`find find-tile ${size}`}>
      <CollectibleArt worldId={entry.pack.world.id} designId={piece.id} />
      {size === 'big' && <figcaption lang={tl}>{entry.pack.text.typography.display(piece.phrase)}</figcaption>}
    </figure>
  );
}

/** The accessible name of a find. */
export function findName(item: string, entry: PackEntry | undefined, journey: PackJourney | undefined, postcard: (place: string) => string): string {
  const id = item.slice(item.indexOf(':') + 1);
  if (item.startsWith('postcard:')) {
    const p = journey?.places.find((x) => x.id === id);
    return p ? postcard(p.city.text) : id;
  }
  const piece = entry?.pack.world?.progressMetaphor.collectibles.find((c) => c.id === id);
  return piece ? (entry?.pack.text.typography.display(piece.phrase) ?? piece.phrase) : id;
}

/** The opened chest: the lid lifts, the find shows, one button keeps it. */
export function ChestReveal({ earn, count, entry, journey, onClose }: { earn: ChestEarn; count: number; entry: PackEntry | undefined; journey: PackJourney | undefined; onClose(): void }) {
  const tr = useTRewards();
  const name = findName(earn.item ?? '', entry, journey, (place) => tr('chest.postcard', { place }));
  return (
    <Sheet label={tr('chest.title')} onClose={onClose} testId="chest-reveal">
      <div className="chest-reveal" data-item={earn.item}>
        <ChestArt open size={88} />
        <h2>{tr('chest.title')}</h2>
        {earn.item && <FindArt item={earn.item} entry={entry} journey={journey} />}
        <p className="sr-only">{name}</p>
        <p className="muted small">{tr(earn.reason === 'week' ? 'chest.week' : 'chest.ring')}</p>
        {count > 1 && <p className="muted small">{tr('chest.again', { n: count })}</p>}
        <button type="button" className="btn btn-primary btn-wide" data-testid="chest-keep" onClick={onClose}>
          {tr('chest.keep')}
        </button>
      </div>
    </Sheet>
  );
}

/** Me: the finds of the current pack, each with its picture (a second one of the same shows "2 times"). */
export function ChestAlbum({ lang, entry, journey }: { lang: string; entry: PackEntry | undefined; journey: PackJourney | undefined }) {
  const s = useServices();
  const { profile } = useProfile();
  const tr = useTRewards();
  const [state, setState] = useState<ChestState | undefined>();
  useEffect(() => {
    if (!profile) return;
    let live = true;
    void new ChestService(s.repos.core, s.clock, s.rng).state(profile.id).then((x) => live && setState(x));
    return () => {
      live = false;
    };
  }, [s, profile]);
  if (!state) return null;
  const finds = chestAlbum(state, lang);
  return (
    <section className="card stack" data-testid="chest-album" aria-labelledby="chest-album-h">
      <h3 className="card-kicker" id="chest-album-h">
        {tr('album.title')}
      </h3>
      {finds.length === 0 ? (
        <p className="muted small chest-album-empty">
          <ChestArt size={32} /> {tr('album.empty')}
        </p>
      ) : (
        <ul className="chest-album">
          {finds.map((f) => (
            <li key={f.item} data-testid="chest-find">
              <span className="sr-only">{`${findName(f.item, entry, journey, (place) => tr('chest.postcard', { place }))}${f.count > 1 ? ` · ${tr('album.count', { n: f.count })}` : ''}`}</span>
              <FindArt item={f.item} entry={entry} journey={journey} size="small" />
              {f.count > 1 && (
                <span className="chest-count" aria-hidden="true">
                  ×{f.count}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
