// ADR-0056 window view: a place seen from the train window — sky, a distant layer and the isometric scene, in a
// rounded window frame. The two layers drift a little against each other (gentle parallax, CSS only; off under
// reduced motion). Decoration for screen readers: one image with a text label. Colours come from the pack's scene
// palette (journey.css); nothing here knows a language.
import { useMemo, useState } from 'react';
import type { PackScene, ScenePart } from '@lw/core';
import { drawFar, drawParts, drawScene } from './iso';

const svg = (d: { body: string; box: [number, number, number, number] }) => ({ __html: d.body });

/** The bare isometric scene (also used small on the stamp card). */
export function SceneArt({ scene, people = true, className = '' }: { scene: PackScene; people?: boolean; className?: string }) {
  const d = useMemo(() => drawScene(scene, { people }), [scene, people]);
  return <svg className={`iso ${className}`} viewBox={d.box.join(' ')} aria-hidden="true" focusable="false" dangerouslySetInnerHTML={svg(d)} />;
}

/** ADR-0106: a painted poster from the app's own site. Invisible until it has arrived; never there offline (what is drawn below it stays). */
export function Poster({ src, onReady, testId = 'poster' }: { src: string; onReady?: () => void; testId?: string }) {
  const [state, setState] = useState<'wait' | 'ready' | 'none'>('wait');
  if (state === 'none') return null;
  return (
    <img
      className="j-poster"
      data-ready={state === 'ready' || undefined}
      data-testid={testId}
      src={src}
      alt=""
      decoding="async"
      onLoad={() => {
        setState('ready');
        onReady?.();
      }}
      onError={() => setState('none')}
    />
  );
}

/** `strip`: the low, wide header form (Journal home, lesson frame); the scene is cropped to its middle. */
export function WindowView({ scene, label, people = false, strip = false, poster }: { scene: PackScene; label: string; people?: boolean; strip?: boolean; /** address of the place's painted poster */ poster?: string | undefined }) {
  const far = useMemo(() => ({ __html: drawFar(scene.far) }), [scene.far]);
  return (
    <div className={`j-window${strip ? ' strip' : ''}`} role="img" aria-label={label} data-testid="window-view">
      <div className="j-sky" aria-hidden="true" />
      <svg className="j-far iso" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={far} />
      <div className="j-near">
        <SceneArt scene={scene} people={people} />
      </div>
      {poster && <Poster key={poster} src={poster} />}
      <div className="j-pane" aria-hidden="true" />
    </div>
  );
}

/** A little train in the pack's livery (the rail feel of the country comes from pack colours). */
export function TrainStrip({ label, cars = 3 }: { label: string; cars?: number }) {
  const d = useMemo(() => drawParts([{ kind: 'train', x: 0, y: 0, cars, axis: 'x' } satisfies ScenePart], 3), [cars]);
  return <svg className="iso j-train" viewBox={d.box.join(' ')} role="img" aria-label={label} focusable="false" dangerouslySetInnerHTML={svg(d)} />;
}
