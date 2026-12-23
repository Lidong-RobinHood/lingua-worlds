// ADR-0076 (owner, 10 Dec 2026): a food stop at every place of the trip — the local dish, a few short lines at the
// learner's level (each translated on tap, read by the device voice when it has one), four words for the table and
// the culture card. Pack data only (`pack.food`), own content, AI-drafted; no links, no outbound calls.
import { useEffect, useState } from 'react';
import { foodLinesFor, voiceOf } from '@lw/core';
import type { PlaceFood, PlaceFoodText } from '@lw/core';
import { useServices, type PackEntry } from '../../state/services';
import { Icon } from '../../ui/components/Icon';
import { useJourney } from './context';
import { placeLevelOf } from './usePlaceLevel';
import { useProfile } from '../../state/profile';

export default function FoodStop({ entry, placeId, variety, gloss }: { entry: PackEntry; placeId: string; /** ADR-0078: the place's variety */ variety?: string | undefined; gloss(x: { gloss: Record<string, string> }): string }) {
  const s = useServices();
  const { tj } = useJourney();
  const pack = entry.pack;
  const v = voiceOf(pack.manifest, undefined, { variety });
  const tl = v.lang;
  const show = (x: string) => pack.text.typography.display(x);
  const [food, setFood] = useState<PlaceFood | undefined>();
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set());
  const [voice, setVoice] = useState(false);
  const [level, setLevel] = useState<number | undefined>();
  const { profile } = useProfile();
  useEffect(() => {
    let live = true;
    // the same level estimate the trip uses (the displayed reading position)
    if (profile) void placeLevelOf(s, profile.id, pack.manifest.lang).then((l) => live && setLevel(l), () => undefined);
    void (pack.food?.load() ?? Promise.resolve([])).then((all) => live && setFood(all.find((f) => f.placeId === placeId))).catch(() => undefined);
    void (s.tts?.listVoices(tl) ?? Promise.resolve([])).then((v) => live && setVoice(v.length > 0), () => undefined);
    return () => {
      live = false;
    };
  }, [s, pack, placeId, tl, profile]);
  if (!food) return null;
  const say = (x: PlaceFoodText) => void s.tts?.speak(x.text, { ...v, ...(x.reading ? { reading: x.reading } : {}) });
  const lines = foodLinesFor(food, level);
  const toggle = (k: number) =>
    setOpen((v) => {
      const n = new Set(v);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });
  return (
    <section className="j-card j-food" data-testid="food-stop" aria-labelledby="food-title">
      <h2 className="j-label" id="food-title">
        {tj('journey.food.title')}
      </h2>
      <p className="j-food-dish">
        <span className="tl" lang={tl} data-testid="food-dish">
          {show(food.dish.text)}
        </span>
        {food.dish.reading && food.dish.reading !== food.dish.text && (
          <small className="j-quiet" lang={tl}>
            {' '}
            {food.dish.reading}
          </small>
        )}
      </p>
      <p className="j-quiet">
        {gloss(food.dish)} · {tj(`journey.food.kind.${food.kind}` as 'journey.food.title')}
      </p>
      <ul className="j-food-lines">
        {lines.map((l, k) => (
          <li key={k} data-band={l.band}>
            <p className="j-line">
              {voice && (
                <button type="button" className="linkbtn j-food-say" aria-label={`${tj('journey.food.say')}: ${show(l.text)}`} onClick={() => say(l)}>
                  <Icon name="play" size={16} />
                </button>
              )}
              <span lang={tl}>{show(l.text)}</span>
              <button type="button" className="linkbtn j-food-tr" data-testid="food-translate" aria-expanded={open.has(k)} aria-label={`${tj(open.has(k) ? 'journey.food.hide' : 'journey.food.translate')}: ${show(l.text)}`} onClick={() => toggle(k)}>
                <Icon name="globe" size={16} />
              </button>
            </p>
            {l.reading && l.reading !== l.text && (
              <p className="j-quiet small" lang={tl}>
                {l.reading}
              </p>
            )}
            {open.has(k) && (
              <p className="j-quiet" data-testid="food-gloss">
                {gloss(l)}
              </p>
            )}
          </li>
        ))}
      </ul>
      <h3 className="j-label">{tj('journey.food.words')}</h3>
      <ul className="j-food-words" data-testid="food-words">
        {food.words.map((w, k) => (
          <li key={k}>
            <span lang={tl}>{show(w.text)}</span>
            {w.reading && w.reading !== w.text && (
              <span className="j-quiet small" lang={tl}>
                {' '}
                ({w.reading})
              </span>
            )}
            <span className="j-quiet"> · {gloss(w)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
