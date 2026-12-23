// The 3D kit's renderer (ADR-0100): plain WebGL 1, no library. One buffer per part, two passes (the fill, then the ink
// outline from the back faces), a faint paper grain in the fragment shader, a fog into the sky at the horizon. It draws
// only when asked (`draw`), never in a loop. The canvas comes from the caller; nothing here reads the page.
import { viewProj, type Cam } from './camera';
import type { Packed, RGB } from './mesh';

const VS = `attribute vec3 p;attribute vec4 c;uniform mat4 m;uniform vec3 o;uniform float r,rise,g,px,pass;uniform vec3 ink;varying vec3 v;varying float w;
void main(){float s=sin(r),k=cos(r);vec3 q=vec3(p.x*k+p.z*s,p.y,-p.x*s+p.z*k);bool up=c.a>.5;if(up)q.y=g+(q.y-g)*rise;q+=o;v=c.rgb;
if(pass>.5){float a=c.a*255.;if(up)a-=128.;vec3 n=c.rgb*2.-1.;vec3 nr=vec3(n.x*k+n.z*s,n.y,-n.x*s+n.z*k);vec4 t=m*vec4(q,1.);q+=nr*(a/100.)*px*t.w;v=ink;}
gl_Position=m*vec4(q,1.);w=gl_Position.w;}`;
const FS = `precision mediump float;varying vec3 v;varying float w;uniform vec3 f;uniform vec2 fog;uniform float gr;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 col=v+(h(floor(gl_FragCoord.xy/1.5))-.5)*gr;gl_FragColor=vec4(mix(col,f,clamp((w-fog.x)/fog.y,0.,1.)),1.);}`;

export interface PartData {
  mesh: Packed;
  offset?: readonly [number, number, number];
  yaw?: number;
}
export interface DrawOpts {
  cam: Cam;
  sky: RGB;
  /** 0 … 1: how far the flagged ("new") vertices have risen */
  rise?: number;
  /** height of the land the rise grows from */
  ground?: number;
  /** false leaves the outline out (a very large town seen from far away) */
  ink?: boolean;
  /** the outline's colour and thickness in screen pixels */
  inkColour?: RGB;
  inkPx?: number;
  grain?: number;
  /** the window shape the camera frames as is (wider than this, the view stays; narrower, it zooms out to keep the width) */
  fit?: number;
  /** where the far sea begins to fade into the sky (behind the centre) and over what distance */
  fog?: readonly [number, number];
}

interface Slot {
  buf: WebGLBuffer;
  fill: number;
  total: number;
  offset: readonly [number, number, number];
  yaw: number;
}

export class StageGL {
  private gl: WebGLRenderingContext;
  private prog: WebGLProgram;
  private slots = new Map<string, Slot>();
  private loc: Record<string, WebGLUniformLocation | null> = {};
  private attr: { p: number; c: number };
  /** the last matrix (for projecting labels) */
  matrix: Float32Array = new Float32Array(16);
  width = 0;
  height = 0;
  lost = false;
  /** triangles drawn by the last call, for measuring */
  drawn = 0;

  constructor(private canvas: HTMLCanvasElement, private maxDpr = 2) {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'low-power' });
    if (!gl) throw new Error('no webgl');
    this.gl = gl;
    const prog = gl.createProgram()!;
    for (const [t, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) {
      const sh = gl.createShader(t)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error('shader');
      gl.attachShader(prog, sh);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
    gl.useProgram(prog);
    this.prog = prog;
    this.attr = { p: gl.getAttribLocation(prog, 'p'), c: gl.getAttribLocation(prog, 'c') };
    for (const k of ['m', 'o', 'r', 'rise', 'g', 'f', 'fog', 'gr', 'px', 'pass', 'ink']) this.loc[k] = gl.getUniformLocation(prog, k);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
  }

  /** Puts (or replaces) a part; `null` removes it. */
  set(id: string, part: PartData | null): void {
    const gl = this.gl;
    const old = this.slots.get(id);
    if (!part) {
      if (old) gl.deleteBuffer(old.buf);
      this.slots.delete(id);
      return;
    }
    const buf = old?.buf ?? gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, part.mesh.data as BufferSource, gl.STATIC_DRAW);
    this.slots.set(id, { buf, fill: part.mesh.fill, total: part.mesh.total, offset: part.offset ?? [0, 0, 0], yaw: part.yaw ?? 0 });
  }
  /** Moves a part without touching its geometry. */
  place(id: string, offset: readonly [number, number, number], yaw = 0): void {
    const s = this.slots.get(id);
    if (s) {
      s.offset = offset;
      s.yaw = yaw;
    }
  }

  resize(cssW: number, cssH: number): void {
    const r = Math.min(this.maxDpr, globalThis.devicePixelRatio || 1);
    const [W, H] = [Math.max(1, Math.round(cssW * r)), Math.max(1, Math.round(cssH * r))];
    if (this.canvas.width !== W || this.canvas.height !== H) {
      this.canvas.width = W;
      this.canvas.height = H;
    }
    this.width = cssW;
    this.height = cssH;
  }

  draw(o: DrawOpts): void {
    const gl = this.gl;
    if (this.lost || !this.width || !this.height) return;
    const { sky, cam } = o;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(sky[0], sky[1], sky[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.matrix = viewProj(cam, this.width / this.height, o.fit);
    gl.uniformMatrix4fv(this.loc['m']!, false, this.matrix);
    gl.uniform3f(this.loc['f']!, sky[0], sky[1], sky[2]);
    gl.uniform2f(this.loc['fog']!, cam.dist + (o.fog?.[0] ?? 14), o.fog?.[1] ?? 26);
    gl.uniform1f(this.loc['rise']!, o.rise ?? 1);
    gl.uniform1f(this.loc['g']!, o.ground ?? 0);
    gl.uniform1f(this.loc['gr']!, o.grain ?? 0.04);
    const f = Math.min(1, this.width / this.height / (o.fit ?? 1.02)) / Math.tan(cam.fov / 2);
    gl.uniform1f(this.loc['px']!, ((o.inkPx ?? 1.5) * 2) / (f * this.height));
    const ic = o.inkColour ?? [0.1, 0.07, 0.14];
    gl.uniform3f(this.loc['ink']!, ic[0], ic[1], ic[2]);
    this.drawn = 0;
    for (const pass of [0, 1] as const) {
      if (pass === 1 && o.ink === false) break;
      gl.cullFace(pass === 0 ? gl.BACK : gl.FRONT);
      for (const s of this.slots.values()) {
        const n = pass === 0 ? s.fill : s.total - s.fill;
        if (n <= 0) continue;
        gl.bindBuffer(gl.ARRAY_BUFFER, s.buf);
        gl.enableVertexAttribArray(this.attr.p);
        gl.enableVertexAttribArray(this.attr.c);
        gl.vertexAttribPointer(this.attr.p, 3, gl.FLOAT, false, 16, 0);
        gl.vertexAttribPointer(this.attr.c, 4, gl.UNSIGNED_BYTE, true, 16, 12);
        gl.uniform3f(this.loc['o']!, s.offset[0], s.offset[1], s.offset[2]);
        gl.uniform1f(this.loc['r']!, s.yaw);
        gl.uniform1f(this.loc['pass']!, pass);
        gl.drawArrays(gl.TRIANGLES, pass === 0 ? 0 : s.fill, n);
        this.drawn += n / 3;
      }
    }
  }

  /** Drops every part not in `ids`. */
  keep(ids: ReadonlySet<string>): void {
    for (const id of [...this.slots.keys()]) if (!ids.has(id)) this.set(id, null);
  }

  /** waits for the graphics card to finish what was drawn (for measuring only) */
  finish(): void {
    this.gl.finish();
  }

  /** The browser took the context away: nothing is drawn until the caller makes a new one. */
  markLost(lost: boolean): void {
    this.lost = lost;
  }

  /** Frees the buffers and gives the context back to the browser. */
  dispose(): void {
    const gl = this.gl;
    for (const s of this.slots.values()) gl.deleteBuffer(s.buf);
    this.slots.clear();
    gl.deleteProgram(this.prog);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
