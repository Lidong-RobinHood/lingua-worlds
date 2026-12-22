// ADR-0104: the guide's portrait brought to life. WebGL: a depth map gives a small 3D turn and breathing, two small layers give the
// mouth, one gives the blink; drawn on a canvas. Without WebGL (or after a lost context) `Portrait2D` draws the same picture and layers
// flat, with a slight shift. Both take the numbers of core's `FaceMotion` and know nothing else. Pictures: the pack's hosted kit.
import type { FaceFrame } from '@lw/core/tutor';
import type { PackPortrait } from '@lw/core';

export interface KitUrls {
  base: string;
  depth: string;
  mouth1?: string;
  mouth2?: string;
  blink?: string;
}
export interface Painter {
  /** resolves when the pictures are loaded (a missing optional layer is simply not drawn); rejects when the base picture cannot be loaded */
  ready: Promise<void>;
  draw(f: FaceFrame, night: boolean): void;
  /** gives the canvas and the graphics memory back */
  release(): void;
}

const VERT = 'attribute vec2 q;varying vec2 t;void main(){t=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0.,1.);}';
// face uniforms: fit = visible part of the picture, rm / re = mouth and eye rectangles, fc = face ellipse (depth boost, where the head turns)
const FRAG = `precision highp float;varying vec2 t;uniform sampler2D a,d,m1,m2,ey;uniform vec4 fit,rm,re,fc;uniform vec3 v;uniform vec4 w;uniform float ng,br;
float D(vec2 p){float r=length((p-fc.xy)/fc.zw);return texture2D(d,clamp(p,.002,.998)).r-.72+.16*max(0.,1.-r*r);}
vec4 L(sampler2D s,vec2 p,vec4 r){vec2 u=(p-r.xy)/r.zw;return any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))?vec4(0.):texture2D(s,u);}
void main(){vec2 u=fit.xy+t*fit.zw,p=u;for(int i=0;i<10;i++){float z=D(p),n=smoothstep(fc.y+fc.w*1.35,fc.y+fc.w*.2,p.y)*smoothstep(-.62,.02,z);vec2 c=p-vec2(fc.x,fc.y+fc.w*1.2);
 p=u-v.xy*z-n*v.z*vec2(-c.y*1.333,c.x*.75)-vec2(0.,br*.0035*smoothstep(-.3,.1,z)*smoothstep(fc.y,1.,p.y));}
vec3 c=texture2D(a,clamp(p,.001,.999)).rgb;vec4 e=L(ey,p,re);c=mix(c,e.rgb,e.a*w.x);vec4 k=L(m1,p,rm);c=mix(c,k.rgb,k.a*w.y);k=L(m2,p,rm);c=mix(c,k.rgb,k.a*w.z);
float bg=smoothstep(.62,.42,texture2D(d,p).g);float l=dot(c,vec3(.3,.6,.1));vec3 n=mix(mix(vec3(l),c,.9)*vec3(.80,.66,.62),pow(c,vec3(1.35))*vec3(.36,.30,.50)+vec3(.02,.015,.05),bg);n*=1.-.35*smoothstep(.55,1.05,t.y);c=mix(c,n,ng);gl_FragColor=vec4(c,1.);}`;

function load(src: string | undefined, optional: boolean): Promise<HTMLImageElement | null> {
  return new Promise((ok, no) => {
    if (!src) return optional ? ok(null) : no(new Error('no picture'));
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => ok(im);
    im.onerror = () => (optional ? ok(null) : no(new Error('picture failed')));
    im.src = src;
  });
}

/** The visible part of the 3:4 picture for a canvas of this shape: [x, y, width, height] as fractions of the picture (top-weighted, slightly zoomed). */
export function fitOf(canvasAspect: number, face: PackPortrait['face'], pictureAspect = 0.75, head = false): [number, number, number, number] {
  if (head) {
    // a round head next to the talk: the face centred, with a little hair and shoulder around it
    const w = Math.min(1, face[2] * 3.1);
    const h = Math.min(1, (w * pictureAspect) / canvasAspect);
    return [Math.min(1 - w, Math.max(0, face[0] - w / 2)), Math.min(1 - h, Math.max(0, face[1] + 0.02 - h / 2)), w, h];
  }
  const z = 1.07;
  let w = 1 / z;
  let h = 1 / z;
  if (canvasAspect < pictureAspect) w *= canvasAspect / pictureAspect;
  else h *= pictureAspect / canvasAspect;
  return [Math.min(1 - w, Math.max(0, face[0] - w / 2)), (1 - h) * 0.3, w, h];
}

function size(cv: HTMLCanvasElement, maxDpr: number): [number, number] {
  const r = Math.min(maxDpr, globalThis.devicePixelRatio || 1);
  const W = Math.floor(cv.clientWidth * r);
  const H = Math.floor(cv.clientHeight * r);
  if (cv.width !== W || cv.height !== H) {
    cv.width = W;
    cv.height = H;
  }
  return [W, H];
}

export function webglPainter(cv: HTMLCanvasElement, kit: PackPortrait, urls: KitUrls, onLost: () => void, head = false): Painter | null {
  const g = cv.getContext('webgl', { antialias: false });
  if (!g) return null;
  const prog = g.createProgram()!;
  for (const [type, src] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = g.createShader(type)!;
    g.shaderSource(sh, src);
    g.compileShader(sh);
    if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) return null;
    g.attachShader(prog, sh);
  }
  g.linkProgram(prog);
  if (!g.getProgramParameter(prog, g.LINK_STATUS)) return null;
  g.useProgram(prog);
  const buf = g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER, buf);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
  const q = g.getAttribLocation(prog, 'q');
  g.enableVertexAttribArray(q);
  g.vertexAttribPointer(q, 2, g.FLOAT, false, 0, 0);
  const u = (k: string) => g.getUniformLocation(prog, k);
  const names = ['a', 'd', 'm1', 'm2', 'ey'] as const;
  names.forEach((k, i) => g.uniform1i(u(k), i));
  g.uniform4fv(u('rm'), kit.mouth);
  g.uniform4fv(u('re'), kit.eyes);
  g.uniform4fv(u('fc'), kit.face);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const textures: (WebGLTexture | null)[] = [];
  let ok = false;
  let released = false;
  const srcs = [urls.base, urls.depth, urls.mouth1, urls.mouth2, urls.blink];
  const ready = Promise.all(srcs.map((s, i) => load(s, i > 0))).then((ims) => {
    if (released) return;
    ims.forEach((im, i) => {
      g.activeTexture(g.TEXTURE0 + i);
      const t = g.createTexture();
      textures.push(t);
      g.bindTexture(g.TEXTURE_2D, t);
      if (im) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im);
      else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4));
      for (const p of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, p, g.LINEAR);
      for (const p of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, p, g.CLAMP_TO_EDGE);
    });
    ok = true;
  });
  const lost = (e: Event) => {
    e.preventDefault();
    onLost();
  };
  cv.addEventListener('webglcontextlost', lost);
  return {
    ready,
    draw(f, night) {
      if (!ok || released || !cv.clientWidth) return;
      const [W, H] = size(cv, 2);
      g.viewport(0, 0, W, H);
      g.uniform4fv(u('fit'), fitOf(W / H, kit.face, kit.size[0] / kit.size[1], head));
      g.uniform3fv(u('v'), f.v);
      g.uniform4fv(u('w'), f.w);
      g.uniform1f(u('ng'), night ? 1 : 0);
      g.uniform1f(u('br'), f.br);
      g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    },
    release() {
      released = true;
      cv.removeEventListener('webglcontextlost', lost);
      for (const t of textures) g.deleteTexture(t);
      g.deleteBuffer(buf);
      g.deleteProgram(prog);
      g.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}

/** The same picture without WebGL: the base drawn flat with the layers on top and a slight shift for the turn. */
export function flatPainter(cv: HTMLCanvasElement, kit: PackPortrait, urls: KitUrls, head = false): Painter | null {
  const c = cv.getContext('2d');
  if (!c) return null;
  let ims: (HTMLImageElement | null)[] = [];
  let released = false;
  const ready = Promise.all([load(urls.base, false), load(urls.mouth1, true), load(urls.mouth2, true), load(urls.blink, true)]).then((x) => {
    if (!released) ims = x;
  });
  return {
    ready,
    draw(f) {
      const [base, m1, m2, ey] = ims;
      if (!base || released || !cv.clientWidth) return;
      const [W, H] = size(cv, 2);
      const [fx, fy, fw, fh] = fitOf(W / H, kit.face, kit.size[0] / kit.size[1], head);
      const bw = base.naturalWidth;
      const bh = base.naturalHeight;
      const sx = Math.min(bw * (1 - fw), Math.max(0, bw * fx - f.v[0] * bw * 0.6));
      const sy = bh * fy;
      c.drawImage(base, sx, sy, bw * fw, bh * fh, 0, 0, W, H);
      const place = (im: HTMLImageElement | null, box: readonly number[], alpha: number) => {
        if (!im || alpha <= 0.02) return;
        const k = W / (bw * fw);
        c.globalAlpha = Math.min(1, alpha);
        c.drawImage(im, (box[0]! * bw - sx) * k, (box[1]! * bh - sy) * k, box[2]! * bw * k, box[3]! * bh * k);
        c.globalAlpha = 1;
      };
      place(ey ?? null, kit.eyes, f.w[0]);
      place(m1 ?? null, kit.mouth, f.w[1]);
      place(m2 ?? null, kit.mouth, f.w[2]);
    },
    release() {
      released = true;
      ims = [];
    },
  };
}
