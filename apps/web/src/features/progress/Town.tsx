// ADR-0100: the Me town — a 3D town that grows, one house, tree or lamp for each word and pattern met (the count Me
// already shows), placed by the order they were met so nothing jumps. Tap an object: its word and meaning appear and
// it is said (the course recording where there is one, else the device voice). Words new since the last visit rise once.
// A list of the same words below the picture is the alternative for screen readers. Without WebGL the isometric
// drawing of the pack's first place stands in. Nothing here knows a language.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { introOf } from '@lw/core';
import type { ContentUnitRow, PackJourney } from '@lw/core';
import { Stage, type StageHandle, type StageLabel, type StageWorld } from '../../ui/stage/Stage';
import { paletteOf } from '../../ui/stage/palette';
import { useStageEnv } from '../../ui/stage/useStageEnv';
import { SceneArt } from '../../ui/components/journey/Scene';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import { helpLangs } from '@lw/core';
import { practiceContexts } from '../library/useLibrary';
import type { TJ } from '../journey/context';
import { DISTRICT, overview, spotOf } from './town';
import { shownFrom, townWorld } from './townWorld';

const seenKey = (lang: string) => `town:seen:${lang}`;

export function Town({ lang, tl, rows, journey, tj }: { lang: string; tl: string; rows: readonly ContentUnitRow[]; journey: PackJourney; tj: TJ }) {
  const s = useServices();
  const { profile } = useProfile();
  const env = useStageEnv();
  const handle = useRef<StageHandle>(null);
  const [whole, setWhole] = useState(false);
  const [rise, setRise] = useState(1);
  const [seen, setSeen] = useState<number | undefined>();
  const [pick, setPick] = useState<{ i: number; text: string; meaning: string; mLang: string } | undefined>();
  const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
  const ids = useMemo(() => rows.map((r) => r.id), [rows]);
  const n = ids.length;

  const describe = useCallback(
    (row: ContentUnitRow) => {
      const info = introOf(row, helpLangs(profile), entry?.pack.manifest.grammarFormLang);
      return { text: info.headline, meaning: info.meaning, mLang: info.meaningLang, reading: info.reading };
    },
    [profile, entry],
  );

  // what the learner saw last time: the words after it rise once (none on the very first look)
  useEffect(() => {
    if (!profile) return;
    let live = true;
    void s.repos.core.getSetting<number>(profile.id, seenKey(lang)).then(
      (v) => live && setSeen(typeof v === 'number' ? Math.min(v, n) : n),
      () => live && setSeen(n),
    );
    return () => {
      live = false;
    };
  }, [s, profile, lang]);
  useEffect(() => {
    if (seen === undefined || !profile) return;
    const save = () => void s.repos.core.putSetting({ profileId: profile.id, key: seenKey(lang), value: n, updatedAt: s.clock.now().getTime() }).catch(() => undefined);
    if (n <= seen || env.reduced) {
      setRise(1);
      if (n !== seen) save();
      return;
    }
    let id = 0;
    const t0 = performance.now();
    setRise(0);
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 1000);
      setRise(1 - (1 - k) * (1 - k));
      if (k < 1) id = requestAnimationFrame(step);
      else save();
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [seen, n, env.reduced]);

  const shapes = useMemo(() => [...new Set(journey.places.flatMap((p) => (p.scene.landmarks ?? []).map((l) => l.shape)))].sort(), [journey]);
  const pal = useMemo(() => paletteOf(journey.scenePalettes[env.night ? 'night' : 'day'], env.night), [journey, env.night]);
  const base = useMemo(() => (seen === undefined ? undefined : townWorld(pal, ids, seen, whole ? overview(n) : undefined, 1, shapes)), [pal, ids, seen, whole, n, shapes]);
  const world = useMemo<StageWorld | undefined>(() => base && { ...base, rise }, [base, rise]);

  const hear = async (row: ContentUnitRow, text: string, reading?: string) => {
    s.clips.stop();
    try {
      const ctx = (await practiceContexts(s, lang, row.id, 6)).find((c) => c.audio && s.clips.has(lang, c.audio.clipHash));
      if (ctx?.audio) return void (await s.clips.play(lang, ctx.audio.clipHash));
    } catch {
      /* fall through to the device voice */
    }
    void s.tts?.speak(text, { lang: tl, ...(reading ? { reading } : {}) });
  };

  const labels = useMemo<StageLabel[]>(() => {
    if (!pick) return [];
    const p = spotOf(pick.i, ids[pick.i]!);
    return [{ id: 'word', at: [p.x, 2, p.z], tone: 'word', node: <><b lang={pick.mLang === tl ? undefined : tl}>{pick.text}</b>{pick.meaning && pick.meaning !== pick.text && <small lang={pick.mLang}>{pick.meaning}</small>}</> }];
  }, [pick, ids, tl]);

  const choose = (i: number) => {
    const row = rows[i];
    if (!row) return;
    const d = describe(row);
    // a word picked from the list may live on an island the close view does not draw
    if (i < shownFrom(n, whole) * DISTRICT) setWhole(true);
    setPick({ i, text: d.text, meaning: d.meaning, mLang: d.mLang });
    void hear(row, d.text, d.reading);
  };
  useEffect(() => () => s.clips.stop(), [s]);

  if (!world)
    return (
      <div className="poster-window me-stage-wrap">
        <div className="stage me-stage" aria-busy="true" />
      </div>
    );
  const first = journey.places[0];
  return (
    <div className="poster-window me-stage-wrap" data-testid="town" data-count={n}>
      <Stage
        ref={handle}
        world={world}
        alt={tj('journey.stage.me.alt', { n })}
        {...(n > DISTRICT ? {} : { hint: n > 0 ? tj('journey.stage.me.hint') : tj('journey.stage.me.empty') })}
        labels={labels}
        className="me-stage"
        maxDpr={n > 1500 ? 1.5 : 2}
        fallback={first ? <SceneArt scene={first.scene} /> : null}
        onTap={(x, y, h) => {
          let best = -1;
          let bd = 44;
          for (let i = shownFrom(n, whole) * DISTRICT; i < n; i++) {
            const sp = spotOf(i, ids[i]!);
            const p = h.project([sp.x, 0.7, sp.z]);
            const d = p ? Math.hypot(p[0] - x, p[1] - y) : Infinity;
            if (d < bd) {
              bd = d;
              best = i;
            }
          }
          if (best >= 0) choose(best);
          else setPick(undefined);
        }}
      />
      {n > 0 && <TownList rows={rows} lang={lang} tl={tl} tj={tj} onPick={choose} />}
      {n > DISTRICT && (
        <button type="button" className="me-whole poster-plate" aria-pressed={whole} onClick={() => setWhole((v) => !v)}>
          {tj('journey.stage.me.all')}
        </button>
      )}
    </div>
  );
}

/** The same words as plain buttons (screen readers; also a way to hear a word without finding its house). */
function TownList({ rows, lang, tl, tj, onPick }: { rows: readonly ContentUnitRow[]; lang: string; tl: string; tj: TJ; onPick: (i: number) => void }) {
  const s = useServices();
  const { profile } = useProfile();
  const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
  const [shown, setShown] = useState(100);
  return (
    <details className="st-sr" data-testid="town-list">
      <summary className="sr-only">{tj('journey.stage.me.list')}</summary>
      <ul>
        {rows.slice(0, shown).map((r, i) => {
          const info = introOf(r, helpLangs(profile), entry?.pack.manifest.grammarFormLang);
          return (
            <li key={r.id}>
              <button type="button" aria-label={tj('journey.stage.me.hear', { word: info.headline })} onClick={() => onPick(i)}>
                <span lang={tl}>{info.headline}</span> · <span lang={info.meaningLang}>{info.meaning}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {shown < rows.length && (
        <button type="button" onClick={() => setShown((n) => n + 200)}>
          …
        </button>
      )}
    </details>
  );
}
