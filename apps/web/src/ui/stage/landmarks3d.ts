// The generic landmark shapes of a place (ADR-0100): the one recognisable thing it is known for, built from the same boxes and
// frusta as everything else. A shape knows nothing of any city or language: the pack names a shape, a place and a scale.
import type { SceneLandmark } from '@lw/core';
import { hex, mix, scale, type Mesh, type RGB, type V3 } from './mesh';
import type { Pal } from './palette';

/** Stand a landmark at ground point (x, z) on land height `Y`; `k` scales it (1 = about 2.6 tiles across). */
export function addLandmark(m: Mesh, lm: SceneLandmark, pal: Pal, x: number, z: number, Y: number): void {
  const k = (lm.s ?? 1) * 1.0;
  const wall = pal.wall;
  const stone = pal.stone;
  const roof = pal.roof;
  const blue: RGB = scale(pal.water, 0.8);
  const lamp = (y: number, r: number): void => {
    m.glow = true;
    m.cyl(x, y, z, r, r * 0.85, 0.3 * k, pal.night ? pal.glow : pal.goods, 8, 0.03);
    m.glow = false;
  };
  const sh = (w: number, d: number, h: number): void => m.shadow(x, z, w * k, d * k, h * k, Y + 0.008, pal.shade);
  switch (lm.shape) {
    case 'dome': {
      sh(2.4, 1.9, 2);
      m.box(x, Y, z, 2.3 * k, 0.95 * k, 1.8 * k, wall, 0.06);
      m.box(x, Y + 0.95 * k, z, 2.42 * k, 0.1 * k, 1.92 * k, roof, 0.04);
      for (const o of [-0.7, 0, 0.7]) m.poly([[x + (o - 0.2) * k, Y + 0.3 * k, z + 0.906 * k], [x + (o + 0.2) * k, Y + 0.3 * k, z + 0.906 * k], [x + (o + 0.2) * k, Y + 0.75 * k, z + 0.906 * k], [x + (o - 0.2) * k, Y + 0.75 * k, z + 0.906 * k]], pal.night ? pal.glow : pal.glass, [0, 0, 1]);
      m.cyl(x, Y + 1.05 * k, z, 0.8 * k, 0.8 * k, 0.4 * k, wall, 12, 0.05);
      m.cyl(x, Y + 1.45 * k, z, 0.86 * k, 0.62 * k, 0.28 * k, blue, 12, 0.05);
      m.cyl(x, Y + 1.73 * k, z, 0.62 * k, 0.3 * k, 0.26 * k, blue, 12, 0.05);
      m.cyl(x, Y + 1.99 * k, z, 0.3 * k, 0.06 * k, 0.2 * k, blue, 12, 0.04);
      m.cyl(x, Y + 2.19 * k, z, 0.04 * k, 0.03 * k, 0.4 * k, pal.accent, 5, 0.02);
      return;
    }
    case 'amphitheatre': {
      // an OPEN half ring of stone steps around an arena, the open side facing the viewer (front, +z)
      sh(2.8, 2.2, 0.9);
      m.cyl(x, Y, z, 0.95 * k, 0.95 * k, 0.06 * k, pal.land2, 18, 0.03);
      for (let r = 0; r < 4; r++) {
        const [r0, r1] = [(1.0 + r * 0.26) * k, (1.26 + r * 0.26) * k];
        const n = 12;
        for (let i = 0; i < n; i++) {
          const a0 = Math.PI + (i / n) * Math.PI;
          const a1 = Math.PI + ((i + 1) / n) * Math.PI;
          const [c0, s0, c1, s1] = [Math.cos(a0), Math.sin(a0), Math.cos(a1), Math.sin(a1)];
          const hh = (0.16 + r * 0.17) * k;
          const col = r % 2 ? scale(stone, 1.08) : stone;
          m.solid([[x + c0 * r0, Y, z + s0 * r0], [x + c1 * r0, Y, z + s1 * r0], [x + c1 * r1, Y, z + s1 * r1], [x + c0 * r1, Y, z + s0 * r1], [x + c0 * r0, Y + hh, z + s0 * r0], [x + c1 * r0, Y + hh, z + s1 * r0], [x + c1 * r1, Y + hh, z + s1 * r1], [x + c0 * r1, Y + hh, z + s0 * r1]], [[3, 2, 1, 0], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], col, 0.03);
        }
      }
      m.box(x - 1.45 * k, Y, z, 0.18 * k, 0.9 * k, 0.5 * k, stone, 0.04);
      m.box(x + 1.45 * k, Y, z, 0.18 * k, 0.9 * k, 0.5 * k, stone, 0.04);
      return;
    }
    case 'lighthouse': {
      sh(0.9, 0.9, 2.4);
      m.cyl(x, Y, z, 0.62 * k, 0.5 * k, 0.5 * k, stone, 10, 0.05);
      m.cyl(x, Y + 0.5 * k, z, 0.5 * k, 0.4 * k, 0.8 * k, wall, 10, 0.05);
      m.cyl(x, Y + 1.3 * k, z, 0.41 * k, 0.34 * k, 0.5 * k, pal.accent, 10, 0.05);
      m.cyl(x, Y + 1.8 * k, z, 0.4 * k, 0.4 * k, 0.1 * k, pal.trunk, 10, 0.03);
      lamp(Y + 1.9 * k, 0.24 * k);
      m.cyl(x, Y + 2.2 * k, z, 0.34 * k, 0, 0.36 * k, roof, 10, 0.04);
      return;
    }
    case 'cathedral': {
      sh(2.4, 1.8, 2.2);
      m.box(x, Y, z - 0.1 * k, 1.5 * k, 0.8 * k, 1.5 * k, wall, 0.06);
      m.gable(x, Y + 0.8 * k, z - 0.1 * k, 1.6 * k, 0.45 * k, 1.6 * k, roof, 0.05);
      for (const o of [-0.8, 0.8]) {
        m.box(x + o * k, Y, z + 0.55 * k, 0.55 * k, 1.8 * k, 0.55 * k, wall, 0.06);
        m.cyl(x + o * k, Y + 1.8 * k, z + 0.55 * k, 0.46 * k, 0, 0.8 * k, pal.stone, 4, 0.05);
      }
      m.cyl(x, Y + 1.25 * k, z - 0.15 * k, 0.5 * k, 0.3 * k, 0.3 * k, blue, 10, 0.04);
      m.cyl(x, Y + 1.55 * k, z - 0.15 * k, 0.3 * k, 0.05 * k, 0.3 * k, blue, 10, 0.04);
      return;
    }
    case 'arches': {
      sh(2.6, 0.9, 1.2);
      m.box(x, Y + 0.85 * k, z, 2.6 * k, 0.22 * k, 0.7 * k, stone, 0.05);
      m.box(x, Y + 1.07 * k, z, 2.7 * k, 0.1 * k, 0.8 * k, roof, 0.04);
      for (let i = 0; i < 5; i++) m.box(x + (i - 2) * 0.62 * k, Y, z, 0.28 * k, 0.86 * k, 0.6 * k, i % 2 ? wall : pal.wall2, 0.05);
      return;
    }
    case 'tower': {
      sh(0.9, 0.9, 2.6);
      m.box(x, Y, z, 0.8 * k, 1.9 * k, 0.8 * k, wall, 0.06);
      m.box(x, Y + 1.9 * k, z, 0.94 * k, 0.1 * k, 0.94 * k, stone, 0.04);
      m.box(x, Y + 2.0 * k, z, 0.66 * k, 0.5 * k, 0.66 * k, pal.wall2, 0.05);
      m.cyl(x, Y + 2.5 * k, z, 0.55 * k, 0, 0.55 * k, roof, 4, 0.05);
      m.poly([[x - 0.12 * k, Y + 2.1 * k, z + 0.335 * k], [x + 0.12 * k, Y + 2.1 * k, z + 0.335 * k], [x + 0.12 * k, Y + 2.4 * k, z + 0.335 * k], [x - 0.12 * k, Y + 2.4 * k, z + 0.335 * k]], pal.night ? pal.glow : pal.glass, [0, 0, 1]);
      return;
    }
    case 'cenote': {
      sh(2.2, 2.2, 0.2);
      m.cyl(x, Y, z, 1.2 * k, 1.1 * k, 0.16 * k, stone, 16, 0.05);
      m.plate(x, z, 0.92 * k, Y + 0.17 * k, scale(pal.water, 0.9), 2, 16);
      m.plate(x, z, 0.5 * k, Y + 0.175 * k, pal.water, 2, 12);
      return;
    }
    case 'pyramid': {
      sh(2.6, 2.6, 2);
      const t = [2.5, 2.05, 1.6, 1.15, 0.7];
      t.forEach((w, i) => m.box(x, Y + i * 0.4 * k, z, w * k, 0.4 * k, w * k, i % 2 ? scale(stone, 1.05) : stone, 0.05));
      m.box(x, Y + 2.0 * k, z, 0.5 * k, 0.32 * k, 0.5 * k, wall, 0.04);
      m.poly([[x - 0.14 * k, Y, z + 1.26 * k], [x + 0.14 * k, Y, z + 1.26 * k], [x + 0.14 * k, Y + 2.0 * k, z + 0.36 * k], [x - 0.14 * k, Y + 2.0 * k, z + 0.36 * k]], pal.wall2, [0, 0.6, 1]);
      return;
    }
    case 'fountain': {
      sh(2.2, 2.2, 1.2);
      m.cyl(x, Y, z, 1.15 * k, 1.05 * k, 0.28 * k, stone, 16, 0.05);
      m.plate(x, z, 0.98 * k, Y + 0.29 * k, pal.water, 2, 16);
      m.cyl(x, Y + 0.28 * k, z, 0.14 * k, 0.1 * k, 0.7 * k, stone, 8, 0.04);
      m.cyl(x, Y + 0.9 * k, z, 0.42 * k, 0.2 * k, 0.16 * k, stone, 12, 0.04);
      m.plate(x, z, 0.36 * k, Y + 1.07 * k, pal.water, 2, 12);
      m.cyl(x, Y + 1.06 * k, z, 0.05 * k, 0.03 * k, 0.3 * k, pal.paper, 6, 0.02);
      return;
    }
    case 'gateway': {
      sh(2.2, 0.6, 1.8);
      for (const o of [-0.8, 0.8]) m.cyl(x + o * k, Y, z, 0.12 * k, 0.1 * k, 1.8 * k, pal.accent, 8, 0.04);
      m.box(x, Y + 1.35 * k, z, 1.9 * k, 0.12 * k, 0.18 * k, pal.accent, 0.03);
      m.box(x, Y + 1.8 * k, z, 2.5 * k, 0.16 * k, 0.28 * k, pal.accent, 0.04);
      m.box(x, Y + 1.96 * k, z, 2.7 * k, 0.07 * k, 0.34 * k, pal.trunk, 0.03);
      return;
    }
    case 'keepWhite':
    case 'keepBlack':
    case 'keepGreen': {
      // a tiered castle keep on a stone base: white walls with grey roofs, black walls, or white with green roofs
      sh(2.6, 2.4, 2.6);
      const [w0, r0] = lm.shape === 'keepBlack' ? [scale(stone, 0.3), scale(stone, 0.2)] : lm.shape === 'keepGreen' ? [hex('#fbf8ef'), hex('#4f8a63')] : [hex('#fdfbf4'), scale(stone, 0.42)];
      m.box(x, Y, z, 2.5 * k, 0.45 * k, 2.3 * k, scale(stone, 0.8), 0.05);
      let y = Y + 0.45 * k;
      [[1.5, 0.5], [1.22, 0.46], [0.94, 0.42], [0.66, 0.38]].forEach(([w, h]) => {
        m.box(x, y, z, w! * k, h! * k, w! * k, w0, 0.05);
        const f = w! * 0.5 * k + 0.006;
        for (const o of [-0.28, 0.28]) m.poly([[x + o * w! * k - 0.07 * k, y + 0.14 * k, z + f], [x + o * w! * k + 0.07 * k, y + 0.14 * k, z + f], [x + o * w! * k + 0.07 * k, y + 0.34 * k, z + f], [x + o * w! * k - 0.07 * k, y + 0.34 * k, z + f]], pal.night ? pal.glow : scale(stone, 0.3), [0, 0, 1]);
        m.box(x, y + h! * k, z, (w! + 0.75) * k, 0.07 * k, (w! + 0.75) * k, r0, 0.04);
        m.gable(x, y + (h! + 0.07) * k, z, (w! + 0.5) * k, 0.24 * k, (w! + 0.5) * k, r0, 0.05);
        y += (h! + 0.2) * k;
      });
      m.cyl(x, y, z, 0.04 * k, 0.03 * k, 0.4 * k, pal.accent, 5, 0.02);
      return;
    }
    case 'portTower': {
      // a red steel tower with a narrow waist and a viewing deck (an hourglass)
      sh(1.2, 1.2, 3);
      const red = hex('#c8402e');
      m.cyl(x, Y, z, 0.62 * k, 0.2 * k, 1.1 * k, red, 6, 0.05);
      m.cyl(x, Y + 1.1 * k, z, 0.2 * k, 0.2 * k, 0.5 * k, red, 6, 0.05);
      m.cyl(x, Y + 1.6 * k, z, 0.2 * k, 0.52 * k, 0.5 * k, red, 6, 0.05);
      m.cyl(x, Y + 2.1 * k, z, 0.56 * k, 0.5 * k, 0.2 * k, pal.paper, 6, 0.04);
      m.cyl(x, Y + 2.3 * k, z, 0.36 * k, 0.06 * k, 0.4 * k, red, 6, 0.04);
      return;
    }
    case 'seaGate': {
      // a big vermilion torii standing in its own pool of water
      sh(3.0, 2.2, 0.2);
      m.cyl(x, Y, z, 1.45 * k, 1.4 * k, 0.1 * k, pal.water, 18, 0.04);
      const red = hex('#d2492d');
      for (const o of [-0.8, 0.8]) m.cyl(x + o * k, Y + 0.05 * k, z, 0.15 * k, 0.12 * k, 2.1 * k, red, 8, 0.04);
      m.box(x, Y + 1.5 * k, z, 2.1 * k, 0.13 * k, 0.2 * k, red, 0.03);
      m.box(x, Y + 2.05 * k, z, 2.8 * k, 0.18 * k, 0.3 * k, red, 0.04);
      m.box(x, Y + 2.23 * k, z, 3.0 * k, 0.08 * k, 0.36 * k, scale(stone, 0.3), 0.03);
      return;
    }
    case 'glassTower': {
      sh(0.9, 0.9, 3);
      m.box(x, Y, z, 0.8 * k, 0.5 * k, 0.8 * k, stone, 0.05);
      m.cyl(x, Y + 0.5 * k, z, 0.3 * k, 0.24 * k, 2.2 * k, mix(pal.glass, hex('#bfe4ee'), 0.5), 6, 0.05);
      m.cyl(x, Y + 2.7 * k, z, 0.24 * k, 0.02 * k, 0.6 * k, pal.paper, 6, 0.04);
      for (let i = 0; i < 4; i++) m.poly([[x - 0.12 * k, Y + (0.8 + i * 0.5) * k, z + 0.27 * k], [x + 0.12 * k, Y + (0.8 + i * 0.5) * k, z + 0.27 * k], [x + 0.12 * k, Y + (1.05 + i * 0.5) * k, z + 0.27 * k], [x - 0.12 * k, Y + (1.05 + i * 0.5) * k, z + 0.27 * k]], pal.night ? pal.glow : pal.paper, [0, 0, 1]);
      return;
    }
    case 'basilica': {
      // a white church on a small hill with a central dome, a tall bell tower and four corner towers
      sh(2.6, 2.2, 2.4);
      m.cyl(x, Y, z, 1.35 * k, 1.05 * k, 0.45 * k, pal.grass2, 14, 0.04);
      const yy = Y + 0.45 * k;
      m.box(x, yy, z, 1.7 * k, 0.9 * k, 1.3 * k, pal.paper, 0.05);
      m.gable(x, yy + 0.9 * k, z, 1.8 * k, 0.4 * k, 1.4 * k, pal.roof, 0.05);
      for (const [a, b] of [[-0.85, -0.65], [0.85, -0.65], [-0.85, 0.65], [0.85, 0.65]] as const) {
        m.box(x + a * k, yy, z + b * k, 0.32 * k, 1.3 * k, 0.32 * k, pal.paper, 0.05);
        m.cyl(x + a * k, yy + 1.3 * k, z + b * k, 0.28 * k, 0, 0.45 * k, pal.roof, 4, 0.04);
      }
      m.cyl(x, yy + 1.3 * k, z, 0.4 * k, 0.34 * k, 0.4 * k, pal.paper, 10, 0.04);
      m.cyl(x, yy + 1.7 * k, z, 0.38 * k, 0.04 * k, 0.5 * k, pal.roof, 10, 0.04);
      return;
    }
    case 'bandstand': {
      sh(1.8, 1.8, 1.5);
      m.cyl(x, Y, z, 0.95 * k, 0.9 * k, 0.16 * k, stone, 12, 0.04);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        m.cyl(x + Math.cos(a) * 0.72 * k, Y + 0.16 * k, z + Math.sin(a) * 0.72 * k, 0.06 * k, 0.05 * k, 1.0 * k, pal.paper, 5, 0.03);
      }
      m.cyl(x, Y + 1.16 * k, z, 1.05 * k, 0.6 * k, 0.12 * k, pal.accent, 12, 0.04);
      m.cyl(x, Y + 1.28 * k, z, 0.6 * k, 0.1 * k, 0.45 * k, pal.roof, 12, 0.04);
      return;
    }
    case 'palace': {
      // a Gothic palace: tall stone walls with battlements and square towers
      sh(2.8, 1.8, 2.2);
      const st = scale(pal.wall, 0.95);
      m.box(x, Y, z, 2.6 * k, 1.1 * k, 1.1 * k, st, 0.06);
      for (let i = 0; i < 9; i++) m.box(x + (i - 4) * 0.29 * k, Y + 1.1 * k, z + 0.45 * k, 0.15 * k, 0.16 * k, 0.15 * k, st, 0.03);
      for (const o of [-1.2, 1.2]) {
        m.box(x + o * k, Y, z, 0.7 * k, 1.9 * k, 0.8 * k, st, 0.06);
        for (let i = 0; i < 4; i++) m.box(x + o * k + ((i % 2) - 0.5) * 0.5 * k, Y + 1.9 * k, z + (Math.floor(i / 2) - 0.5) * 0.5 * k, 0.16 * k, 0.16 * k, 0.16 * k, st, 0.03);
      }
      m.box(x, Y + 1.1 * k, z - 0.1 * k, 0.8 * k, 1.1 * k, 0.8 * k, st, 0.06);
      m.cyl(x, Y + 2.2 * k, z - 0.1 * k, 0.6 * k, 0, 0.5 * k, pal.roof, 4, 0.05);
      for (const o of [-0.5, 0.5]) m.poly([[x + o * k - 0.1 * k, Y + 0.3 * k, z + 0.556 * k], [x + o * k + 0.1 * k, Y + 0.3 * k, z + 0.556 * k], [x + o * k + 0.1 * k, Y + 0.8 * k, z + 0.556 * k], [x + o * k - 0.1 * k, Y + 0.8 * k, z + 0.556 * k]], pal.night ? pal.glow : scale(stone, 0.35), [0, 0, 1]);
      return;
    }
    case 'sailboats': {
      sh(2.6, 1.4, 1.6);
      [[-0.8, -0.3, 1], [0.5, 0.35, 0.8], [1.0, -0.5, 0.65]].forEach(([ox, oz, sc]) => {
        const q = k * sc!;
        m.box(x + ox! * k, Y + 0.02, z + oz! * k, 1.1 * q, 0.22 * q, 0.42 * q, pal.wood, 0.04);
        m.cyl(x + ox! * k, Y + 0.2 * q, z + oz! * k, 0.04 * q, 0.03 * q, 1.5 * q, pal.trunk, 5, 0.03);
        for (const f of [1, -1]) m.poly([[x + ox! * k + 0.06 * q, Y + 0.3 * q, z + oz! * k + 0.02 * f], [x + ox! * k + 0.55 * q, Y + 0.3 * q, z + oz! * k + 0.02 * f], [x + ox! * k + 0.06 * q, Y + 1.6 * q, z + oz! * k + 0.02 * f]], pal.paper, [0, 0, f]);
      });
      return;
    }
    case 'stripeChurch': {
      sh(1.6, 1.4, 2.6);
      m.cyl(x, Y, z, 1.0 * k, 0.8 * k, 0.4 * k, pal.grass2, 12, 0.04);
      const yy = Y + 0.4 * k;
      m.box(x, yy, z, 1.2 * k, 0.9 * k, 0.9 * k, pal.paper, 0.05);
      for (let i = 0; i < 4; i++) m.box(x, yy + (0.1 + i * 0.22) * k, z, 1.22 * k, 0.1 * k, 0.92 * k, pal.accent, 0);
      m.gable(x, yy + 0.9 * k, z, 1.3 * k, 0.35 * k, 1.0 * k, pal.roof, 0.05);
      m.box(x + 0.75 * k, yy, z, 0.42 * k, 1.9 * k, 0.42 * k, pal.paper, 0.05);
      m.cyl(x + 0.75 * k, yy + 1.9 * k, z, 0.38 * k, 0, 0.6 * k, pal.roof, 4, 0.05);
      return;
    }
    case 'ship': {
      sh(3.0, 1.2, 1.4);
      m.box(x, Y + 0.02, z, 2.6 * k, 0.45 * k, 0.9 * k, scale(pal.stone, 0.45), 0.05);
      m.box(x - 0.1 * k, Y + 0.47 * k, z, 2.0 * k, 0.1 * k, 0.8 * k, pal.paper, 0.03);
      m.box(x - 0.3 * k, Y + 0.57 * k, z, 1.0 * k, 0.5 * k, 0.7 * k, pal.paper, 0.05);
      m.box(x + 0.2 * k, Y + 1.07 * k, z, 0.5 * k, 0.4 * k, 0.55 * k, pal.paper, 0.05);
      m.cyl(x - 0.3 * k, Y + 1.07 * k, z, 0.17 * k, 0.15 * k, 0.5 * k, pal.accent, 8, 0.04);
      for (let i = 0; i < 5; i++) m.box(x - 0.8 * k + i * 0.32 * k, Y + 0.7 * k, z + 0.351 * k, 0.12 * k, 0.12 * k, 0.01, pal.night ? pal.glow : pal.glass, 0);
      return;
    }
    case 'beach': {
      // palms and striped parasols on the sand
      sh(2.6, 1.8, 1.8);
      [[-0.9, -0.2], [0.1, -0.5], [1.0, 0.1]].forEach(([ox, oz], i) => {
        const hh = (1.5 + i * 0.15) * k;
        m.cyl(x + ox! * k, Y, z + oz! * k, 0.1 * k, 0.07 * k, hh, pal.trunk, 6, 0.03);
        const [cx, cy, cz] = [x + ox! * k, Y + hh, z + oz! * k];
        for (let j = 0; j < 7; j++) {
          const a = (j / 7) * Math.PI * 2 + i;
          const [c, s] = [Math.cos(a), Math.sin(a)];
          const tip: V3 = [cx + c * 0.8 * k, cy - 0.38 * k, cz + s * 0.8 * k];
          const mid = (t: number, side: number): V3 => [cx + c * t * k - s * side * k, cy + 0.1 * k - 0.1 * k * t, cz + s * t * k + c * side * k];
          m.poly([[cx, cy, cz], mid(0.4, 0.13), tip, mid(0.4, -0.13)], j % 2 ? pal.leaf : pal.leaf2, [0, 1, 0]);
        }
      });
      [[-0.2, 0.6, 0], [0.7, 0.75, 1], [-1.0, 0.5, 1]].forEach(([ox, oz, c]) => {
        m.cyl(x + ox! * k, Y, z + oz! * k, 0.03 * k, 0.03 * k, 0.7 * k, pal.trunk, 4, 0.02);
        m.cyl(x + ox! * k, Y + 0.65 * k, z + oz! * k, 0.38 * k, 0.04 * k, 0.16 * k, c ? blue : pal.accent, 8, 0.03);
      });
      return;
    }
    case 'hotelDome': {
      // a white hotel with a pink dome and a blue-striped front
      sh(2.4, 1.6, 2);
      m.box(x, Y, z, 2.3 * k, 1.0 * k, 1.2 * k, pal.paper, 0.06);
      for (let i = 0; i < 4; i++) m.poly([[x + (-0.9 + i * 0.6) * k, Y + 0.35 * k, z + 0.606 * k], [x + (-0.65 + i * 0.6) * k, Y + 0.35 * k, z + 0.606 * k], [x + (-0.65 + i * 0.6) * k, Y + 0.8 * k, z + 0.606 * k], [x + (-0.9 + i * 0.6) * k, Y + 0.8 * k, z + 0.606 * k]], pal.night ? pal.glow : pal.glass, [0, 0, 1]);
      m.cyl(x, Y + 1.0 * k, z, 0.7 * k, 0.7 * k, 0.3 * k, pal.paper, 12, 0.05);
      const pink = hex('#e58aa6');
      m.cyl(x, Y + 1.3 * k, z, 0.72 * k, 0.55 * k, 0.3 * k, pink, 12, 0.05);
      m.cyl(x, Y + 1.6 * k, z, 0.55 * k, 0.2 * k, 0.3 * k, pink, 12, 0.05);
      m.cyl(x, Y + 1.9 * k, z, 0.2 * k, 0.03 * k, 0.3 * k, pink, 12, 0.04);
      return;
    }
    case 'spires': {
      // a church with several tall pointed spires
      sh(2.4, 1.6, 3);
      m.box(x, Y, z, 2.0 * k, 0.9 * k, 1.1 * k, pal.wall2, 0.06);
      [[-0.8, 2.4], [-0.27, 2.9], [0.27, 2.9], [0.8, 2.4]].forEach(([o, h]) => {
        m.box(x + o! * k, Y, z, 0.4 * k, (h! - 0.7) * k, 0.4 * k, pal.wall2, 0.05);
        m.cyl(x + o! * k, Y + (h! - 0.7) * k, z, 0.3 * k, 0, 0.7 * k, pal.stone, 4, 0.05);
      });
      m.poly([[x - 0.25 * k, Y, z + 0.556 * k], [x + 0.25 * k, Y, z + 0.556 * k], [x + 0.25 * k, Y + 0.6 * k, z + 0.556 * k], [x - 0.25 * k, Y + 0.6 * k, z + 0.556 * k]], scale(stone, 0.35), [0, 0, 1]);
      return;
    }
    case 'arcade': {
      // a yellow courtyard: three walls with arcades
      sh(2.6, 2.2, 1.2);
      const yellow = hex('#f0c24a');
      m.box(x, Y, z - 0.9 * k, 2.6 * k, 1.0 * k, 0.5 * k, yellow, 0.05);
      for (const o of [-1.05, 1.05]) m.box(x + o * k, Y, z, 0.5 * k, 1.0 * k, 1.8 * k, yellow, 0.05);
      for (let i = 0; i < 5; i++) m.poly([[x + (i - 2) * 0.46 * k - 0.14 * k, Y, z - 0.646 * k], [x + (i - 2) * 0.46 * k + 0.14 * k, Y, z - 0.646 * k], [x + (i - 2) * 0.46 * k + 0.14 * k, Y + 0.55 * k, z - 0.646 * k], [x + (i - 2) * 0.46 * k - 0.14 * k, Y + 0.55 * k, z - 0.646 * k]], scale(yellow, 0.5), [0, 0, 1]);
      for (const o of [-1.05, 1.05, 0]) m.box(x + o * k, Y + 1.0 * k, o ? z : z - 0.9 * k, o ? 0.6 * k : 2.7 * k, 0.1 * k, o ? 1.9 * k : 0.6 * k, pal.roof, 0.04);
      return;
    }
  }
}
