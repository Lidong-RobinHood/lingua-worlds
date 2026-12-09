// Pack worlds (LANGUAGE_PACK_SPEC §3.16 and §7 World checklist, UI_SPEC §4.3/§4.4/§10): run over every pack, so the
// ES world is checked by the same code as JA and FR (golden rule 2).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MASCOT_EVENTS, MASCOT_EXPRESSIONS, MASCOT_SLOTS } from '@lw/core';
import type { LanguagePack } from '@lw/core';
import * as es from '@lw/pack-es';
import * as fr from '@lw/pack-fr';
import * as ja from '@lw/pack-ja';
import { UI_LANGS } from '../../i18n';

const ROOT = join(__dirname, '../../../../..');
const PACKS: LanguagePack[] = [ja.pack, fr.pack, es.pack];
const CATEGORIES = ['vocab', 'listening', 'reading', 'speaking', 'grammar', 'culture', 'variety'];
/** UI_SPEC §1.4 / §11: words that would make guilt copy. */
const GUILT = /\b(streaks?|lost|lose|missed|overdue|behind|wrong|fail(ed)?|hearts?|lives|verpasst|verloren|falsch|Serie)\b|错|失败|落后|连续/i;

describe.each(PACKS.map((p) => [p.manifest.id, p] as const))('world of pack %s', (_id, pack) => {
  const w = pack.world!;
  it('is declared and matches the manifest world summary (per-pack default world)', () => {
    expect(w).toBeDefined();
    expect(w.id).toBe(pack.manifest.id);
    expect(pack.manifest.world).toEqual({ id: w.id, mascots: w.mascots.map((m) => m.id), defaultMascot: w.defaultMascot });
    // park list: one mascot per world until after the ES pilot
    expect(w.mascots).toHaveLength(1);
    expect(['wipe', 'flip', 'fade']).toContain(w.transition);
  });
  it('ships no colour theme any more (ADR-0048 themes removed, owner decision 9 Dec 2026) and keeps its cultural review note', () => {
    expect(existsSync(join(ROOT, `packages/packs/${pack.manifest.id}/src/world/themes`))).toBe(false);
    expect(existsSync(join(ROOT, w.culturalReviewNote))).toBe(true);
  });
  it('mascot rig: all slots, 6 expressions, aria-hidden, ≤ 10 KB; ornaments ≤ 15 KB with the 7 symbols', async () => {
    const art = await w.loadArt();
    for (const m of w.mascots) {
      const svg = art.mascots[m.id]!;
      expect(svg, m.id).toBeDefined();
      expect(new TextEncoder().encode(svg).length).toBeLessThanOrEqual(10 * 1024);
      expect(svg).toMatch(/^<svg[^>]*aria-hidden="true"/);
      for (const s of MASCOT_SLOTS) expect(svg, `${m.id} #${s}`).toContain(`id="${s}"`);
      expect([...m.expressions]).toEqual([...MASCOT_EXPRESSIONS]);
      for (const x of MASCOT_EXPRESSIONS) {
        const shown = [...svg.matchAll(/data-x="([^"]+)"/g)].filter((r) => r[1]!.split(' ').includes(x));
        expect(shown.length, `${m.id} ${x}`).toBeGreaterThanOrEqual(2);
      }
      expect(svg).not.toMatch(/<script|<image|href="http/);
    }
    expect(new TextEncoder().encode(art.ornaments).length).toBeLessThanOrEqual(15 * 1024);
    for (const s of ['divider', 'corner', 'bullet', 'badge-frame', 'bubble-tail', 'pattern-a', 'pattern-b']) expect(art.ornaments).toContain(`id="orn-${s}"`);
  });
  it('progress metaphor: ≥ 12 collectibles with art, a TL phrase and a gloss in every support language', async () => {
    const art = await w.loadArt();
    const cs = w.progressMetaphor.collectibles;
    expect(cs.length).toBeGreaterThanOrEqual(12);
    expect(new Set(cs.map((c) => c.id)).size).toBe(cs.length);
    for (const c of cs) {
      expect(CATEGORIES).toContain(c.category);
      expect(c.phrase.trim()).not.toBe('');
      for (const l of pack.manifest.supportLanguages) expect(c.backText[l], `${c.id} ${l}`).toBeTruthy();
      expect(art.collectibles[c.id], c.id).toMatch(/^<svg[^>]*aria-hidden="true"/);
    }
    // every award category the engine can give has a design (ALGORITHMS §22)
    for (const k of CATEGORIES) expect(cs.some((c) => c.category === k), k).toBe(true);
    for (const l of UI_LANGS) expect(w.progressMetaphor.name[l]).toBeTruthy();
  });
  it('mascot copy for every event in every UI language, with no guilt words', () => {
    for (const e of MASCOT_EVENTS) {
      for (const l of UI_LANGS) {
        const lines = w.copy[e][l] ?? [];
        expect(lines.length, `${e} ${l}`).toBeGreaterThan(0);
        for (const line of lines) expect(line, `${e} ${l}`).not.toMatch(GUILT);
      }
    }
    for (const l of UI_LANGS) expect(w.name[l]).toBeTruthy();
  });
});
