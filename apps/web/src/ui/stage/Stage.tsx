// The 3D window (ADR-0100): a WebGL canvas with the poster look, real HTML labels over it, drag-to-turn that leaves
// vertical scrolling alone (`touch-action: pan-y`), arrow keys that turn it too, a redraw only when something changed
// (never a loop; nothing is drawn while the window is off screen), resize, a lost graphics context, and every buffer
// freed on leave. Where WebGL is missing the caller's `fallback` (the isometric drawing) takes its place.
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from 'react';
import { frameCam, keepApart, projectTo, type Cam, type FramePoint, type Plate } from './camera';
import { StageGL, type PartData } from './gl';
import type { RGB, V3 } from './mesh';
import './stage.css';

export interface StageWorld {
  cam: Cam;
  sky: RGB;
  parts: Record<string, PartData>;
  ink?: boolean;
  inkColour?: RGB;
  inkPx?: number;
  rise?: number;
  ground?: number;
  fit?: number;
  fog?: readonly [number, number];
  /** what must be inside the window whatever its shape: the view's distance and centre are then worked out from it */
  frame?: FramePoint[];
}
export interface StageLabel {
  id: string;
  at: V3;
  node: ReactNode;
  /** a label that does something is a real button */
  onClick?: () => void;
  name?: string;
  tone?: 'plain' | 'next' | 'word';
  /** a mark for the page's own styles, on the element as `data-kind`; such a name without a tap is only decoration */
  kind?: string;
  testId?: string;
  /** kept in the page but not shown (no room for it) */
  off?: boolean;
}
export interface StageHandle {
  /** asks for one redraw */
  draw(): void;
  place(id: string, offset: V3, yaw?: number): void;
  /** the first drawn frame's triangle count (for measuring) and the screen position of a world point */
  triangles(): number;
  project(p: V3): [number, number] | undefined;
  /** average milliseconds of a full draw including the card finishing it (for measuring; draws `n` times) */
  measure(n?: number): number;
  /** the view as drawn now (the turn included) */
  cam(): Cam;
  turn(yaw: number): void;
}

export const Stage = forwardRef<StageHandle, { world: StageWorld | undefined; alt: string; hint?: string; labels?: StageLabel[]; onTap?: (x: number, y: number, h: StageHandle) => void; fallback: ReactNode; className?: string; maxDpr?: number }>(function Stage({ world, alt, hint, labels = [], onTap, fallback, className = '', maxDpr }, ref) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const gl = useRef<StageGL | null>(null);
  const worldRef = useRef(world);
  worldRef.current = world;
  const yaw = useRef<number | undefined>(undefined);
  const dirty = useRef(false);
  const visible = useRef(true);
  const raf = useRef(0);
  const labelEls = useRef(new Map<string, HTMLElement>());
  const labelsRef = useRef(labels);
  labelsRef.current = labels;
  const [failed, setFailed] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const tapRef = useRef(onTap);
  tapRef.current = onTap;

  const framed = useRef<{ w: StageWorld; key: string; cam: Cam } | null>(null);
  const cam = useCallback((): Cam => {
    const w = worldRef.current!;
    const base = { ...w.cam, yaw: yaw.current ?? w.cam.yaw };
    const g = gl.current;
    if (!w.frame || !g?.width) return base;
    // worked out at the turn of the moment (so turning never pushes anything out of the window), and remembered
    const key = `${base.yaw} ${g.width} ${g.height}`;
    if (framed.current?.w !== w || framed.current.key !== key) framed.current = { w, key, cam: frameCam(base, w.frame, g.width, g.height) };
    return framed.current.cam;
  }, []);

  const paint = useCallback(() => {
    raf.current = 0;
    const g = gl.current;
    const w = worldRef.current;
    if (!g || !w || !dirty.current || !visible.current) return;
    dirty.current = false;
    g.draw({ cam: cam(), sky: w.sky, ...(w.ink === undefined ? {} : { ink: w.ink }), ...(w.inkColour ? { inkColour: w.inkColour } : {}), ...(w.inkPx ? { inkPx: w.inkPx } : {}), ...(w.rise === undefined ? {} : { rise: w.rise }), ...(w.ground === undefined ? {} : { ground: w.ground }), ...(w.fit === undefined ? {} : { fit: w.fit }), ...(w.fog ? { fog: w.fog } : {}) });
    const box = wrap.current;
    if (!box) return;
    const shown: { el: HTMLElement; plate: Plate }[] = [];
    for (const l of labelsRef.current) {
      const el = labelEls.current.get(l.id);
      const p = el && projectTo(g.matrix, l.at, g.width, g.height);
      if (!el || l.off) continue;
      if (!p) {
        el.style.visibility = 'hidden';
        continue;
      }
      el.style.visibility = '';
      shown.push({ el, plate: { x: p[0], y: p[1], w: el.offsetWidth, h: el.offsetHeight } });
    }
    keepApart(shown.map((x) => x.plate), g.width, g.height).forEach((p, i) => (shown[i]!.el.style.transform = `translate(${p.x}px, ${p.y}px)`));
  }, [cam]);
  const draw = useCallback(() => {
    dirty.current = true;
    if (!raf.current) raf.current = requestAnimationFrame(paint);
  }, [paint]);

  const handle = useRef<StageHandle>({ draw, place: () => undefined, triangles: () => 0, measure: () => 0, project: () => undefined, cam, turn: () => undefined });
  handle.current.place = (id, o, r = 0) => gl.current?.place(id, o, r);
  handle.current.triangles = () => gl.current?.drawn ?? 0;
  handle.current.measure = (n = 5) => {
    const g = gl.current;
    const w = worldRef.current;
    if (!g || !w) return 0;
    const t0 = performance.now();
    for (let i = 0; i < n; i++) {
      g.draw({ cam: cam(), sky: w.sky, ...(w.ink === undefined ? {} : { ink: w.ink }), ...(w.inkColour ? { inkColour: w.inkColour } : {}), ...(w.inkPx ? { inkPx: w.inkPx } : {}), ...(w.ground === undefined ? {} : { ground: w.ground }), ...(w.fit === undefined ? {} : { fit: w.fit }), ...(w.fog ? { fog: w.fog } : {}) });
      g.finish();
    }
    return (performance.now() - t0) / n;
  };
  handle.current.project = (p) => (gl.current ? projectTo(gl.current.matrix, p, gl.current.width, gl.current.height) : undefined);
  handle.current.turn = (y) => {
    yaw.current = y;
    draw();
  };
  useImperativeHandle(ref, () => handle.current, []);

  // the context: made once per mount (and again when the browser gives a lost one back), freed on leave
  useEffect(() => {
    const c = canvas.current;
    const box = wrap.current;
    if (!c || !box) return;
    let g: StageGL;
    try {
      g = new StageGL(c, maxDpr);
    } catch {
      setFailed(true);
      return;
    }
    gl.current = g;
    setFailed(false);
    const size = () => {
      g.resize(box.clientWidth, box.clientHeight);
      draw();
    };
    const ro = new ResizeObserver(size);
    ro.observe(box);
    const io = new IntersectionObserver((e) => {
      visible.current = !!e[e.length - 1]?.isIntersecting;
      if (visible.current) draw();
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }); // drawn again while it scrolls in and out (release check S3)
    io.observe(box);
    const lose = (e: Event) => {
      e.preventDefault();
      g.markLost(true);
      setFailed(true);
    };
    const back = () => setEpoch((n) => n + 1);
    c.addEventListener('webglcontextlost', lose);
    c.addEventListener('webglcontextrestored', back);
    size();
    return () => {
      ro.disconnect();
      io.disconnect();
      c.removeEventListener('webglcontextlost', lose);
      c.removeEventListener('webglcontextrestored', back);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      g.dispose();
      gl.current = null;
    };
  }, [draw, maxDpr, epoch]);

  // the parts: uploaded when the world changes (a theme switch, a new lesson), removed when gone
  useEffect(() => {
    const g = gl.current;
    if (!g || !world) return;
    g.keep(new Set(Object.keys(world.parts)));
    for (const [id, p] of Object.entries(world.parts)) g.set(id, p);
    draw();
  }, [world?.parts, draw, epoch, failed]);
  // anything else about the world (the rise, the view) needs a redraw, not a new upload
  useEffect(() => draw(), [world, draw]);

  useEffect(() => draw(), [labels, draw]);

  // drag to turn: only a mostly horizontal move takes over, a vertical one stays the page's scroll
  const drag = useRef<{ x: number; y: number; yaw: number; on: boolean; id: number } | null>(null);
  const down = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, yaw: cam().yaw, on: false, id: e.pointerId };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const [dx, dy] = [e.clientX - d.x, e.clientY - d.y];
    if (!d.on && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
      d.on = true;
      e.currentTarget.setPointerCapture(d.id);
    }
    if (d.on) {
      yaw.current = d.yaw + dx * 0.009;
      draw();
    }
  };
  const up = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (d && !d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7) {
      const r = e.currentTarget.getBoundingClientRect();
      tapRef.current?.(e.clientX - r.left, e.clientY - r.top, handle.current);
    }
  };
  const key = (e: React.KeyboardEvent) => {
    const k = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    if (!k) return;
    e.preventDefault();
    yaw.current = cam().yaw + k * 0.25;
    draw();
  };

  return (
    <div ref={wrap} className={`stage ${className}`} role="group" aria-label={alt} tabIndex={0} onKeyDown={key} data-testid="stage" data-gl={failed ? 'off' : 'on'}>
      {failed ? (
        <div className="stage-fallback">{fallback}</div>
      ) : (
        <>
          <canvas ref={canvas} className="stage-canvas" aria-hidden="true" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => (drag.current = null)} />
          {labels.map((l) => {
            const Tag = l.onClick ? 'button' : 'span';
            return (
              <Tag key={l.id} ref={(el: HTMLElement | null) => void (el ? labelEls.current.set(l.id, el) : labelEls.current.delete(l.id))} className="stage-label poster-plate" data-tone={l.tone ?? 'plain'} data-kind={l.kind} data-testid={l.testId} hidden={l.off} aria-hidden={l.kind && !l.onClick ? true : undefined} {...(l.onClick ? { type: 'button', onClick: l.onClick, ...(l.name ? { 'aria-label': l.name } : {}) } : {})}>
                {l.node}
              </Tag>
            );
          })}
          {hint && (
            <span className="stage-hint poster-plate" aria-hidden="true">
              {hint}
            </span>
          )}
        </>
      )}
    </div>
  );
});
