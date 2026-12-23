// ADR-0104: the guide's moving portrait. Hosted pictures (kit of the pack) on a WebGL canvas, a flat 2D canvas when WebGL is missing or lost,
// the drawn `GuidePortrait` when the pictures cannot be fetched (offline before the first call). Drawing: at most 30 frames a second,
// stops when nothing moves (no speech, no touch) and while the page is hidden; a still picture under reduced motion; everything is released
// on leaving. The numbers come from core's `FaceMotion`; this component only draws.
import { useEffect, useRef, useState } from 'react';
import { CALL } from '@lw/core';
import { FaceMotion } from '@lw/core/tutor';
import type { GuidePortrait as PortraitParts, PackPortrait } from '@lw/core';
import { GuidePortrait } from '../../ui/components/journey/Parts';
import { flatPainter, webglPainter, type KitUrls, type Painter } from './live';

export interface PortraitProps {
  kit: PackPortrait | undefined;
  urls: KitUrls | undefined;
  /** the drawn portrait (journey parts) shown while no picture is there */
  fallback?: PortraitParts | undefined;
  label: string;
  speaking: boolean;
  /** loudness 0..1 of what plays now, undefined when it cannot be measured (a rhythm is used) */
  level: () => number | undefined;
  /** raise to give a small nod (she understood) */
  nod: number;
  still: boolean;
  night: boolean;
  paused: boolean;
  /** a small round head (the face centred) instead of the whole picture */
  head?: boolean;
}

export function Portrait({ kit, urls, fallback, label, speaking, level, nod, still, night, paused, head = false }: PortraitProps) {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const live = useRef({ speaking, level, still, night, paused, drag: 0 });
  const wake = useRef<() => void>(() => undefined);
  const motion = useRef(new FaceMotion());
  const t0 = useRef(0);
  const nowSec = () => (t0.current ? (performance.now() - t0.current) / 1000 : 0);
  const [mode, setMode] = useState<'gl' | 'flat'>('gl');
  const [state, setState] = useState<'loading' | 'ok' | 'failed'>('loading');
  live.current = { ...live.current, speaking, level, still, night, paused };
  useEffect(() => {
    wake.current();
  }, [speaking, still, night, paused]);
  useEffect(() => {
    if (nod) {
      motion.current.nudge(nowSec());
      wake.current();
    }
  }, [nod]);

  useEffect(() => {
    const el = cv.current;
    if (!el || !kit || !urls) return;
    let painter: Painter | null = mode === 'gl' ? webglPainter(el, kit, urls, () => setMode('flat'), head) : flatPainter(el, kit, urls, head);
    if (!painter && mode === 'gl') {
      // no WebGL: the same picture on a 2D canvas needs a canvas that never had a webgl context
      setMode('flat');
      return;
    }
    if (!painter) {
      setState('failed');
      return;
    }
    let raf = 0;
    let last = -1;
    let alive = true;
    const p = painter;
    const frame = (now: number) => {
      raf = 0;
      if (!alive) return;
      const l = live.current;
      if (l.paused) return; // resumes through `wake`
      if (!t0.current) t0.current = now;
      const t = (now - t0.current) / 1000;
      if (now - last >= 1000 / CALL.maxFps - 2) {
        last = now;
        const f = motion.current.step({ t, speaking: l.speaking, level: l.speaking ? l.level() : undefined, drag: l.drag, still: l.still });
        p.draw(f, l.night);
      }
      // nothing moves: one last frame is on the canvas, the loop stops until something wakes it
      if (l.still || (motion.current.idle(t) && !l.speaking)) return;
      raf = requestAnimationFrame(frame);
    };
    wake.current = () => {
      if (!alive || raf || live.current.paused) return;
      motion.current.wake(nowSec());
      raf = requestAnimationFrame(frame);
    };
    p.ready.then(
      () => {
        if (!alive) return;
        setState('ok');
        wake.current();
      },
      () => alive && setState('failed'),
    );
    const resize = () => wake.current();
    const ro = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(resize);
    ro?.observe(el);
    return () => {
      alive = false;
      ro?.disconnect();
      if (raf) cancelAnimationFrame(raf);
      wake.current = () => undefined;
      p.release();
      painter = null;
    };
  }, [kit, urls, mode, head]);

  function turn(ev: React.PointerEvent) {
    const b = box.current?.getBoundingClientRect();
    if (!b) return;
    live.current.drag = Math.max(-1, Math.min(1, ((ev.clientX - b.left) / b.width - 0.5) * 2));
    wake.current();
  }
  const drawn = !kit || !urls || state === 'failed';
  return (
    <div className={head ? 'call-stage call-head-round' : 'call-stage'} ref={box} data-testid="call-portrait" data-state={drawn ? 'drawn' : state} data-mode={mode} data-speaking={speaking ? 'true' : 'false'} onPointerMove={turn} onPointerLeave={() => ((live.current.drag = 0), wake.current())}>
      {drawn ? (
        <span className="call-drawn" role="img" aria-label={label}>
          {fallback && <GuidePortrait parts={fallback} size={head ? 64 : 160} />}
        </span>
      ) : (
        <canvas key={mode} ref={cv} role="img" aria-label={label} className={night && mode === 'flat' ? 'is-night' : undefined} />
      )}
    </div>
  );
}
