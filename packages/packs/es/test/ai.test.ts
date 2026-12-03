// LANGUAGE_PACK_SPEC §3.4, §3.12, §3.14 for the ES pilot (TEST_PLAN §8 M5 ES proof: ES tags ACC, SER-ESTAR, INT-FR;
// tú/usted/vosotros register; ES transcript-sensitive list exists).
import { describe, expect, it } from 'vitest';
import { CORE_ERROR_GROUPS, packTagMap } from '@lw/core';
import { pack } from '../src';
import units from '../content/seed/units.json';

const unitIds = new Set((units as { id: string }[]).map((u) => u.id));

describe('ES AI profile', () => {
  it('every error tag maps to a core group and carries en/de/zh labels', () => {
    const tags = pack.errors!.tags;
    expect(Object.keys(tags)).toEqual(expect.arrayContaining(['ACC', 'SER-ESTAR', 'INT-FR', 'RG-TU-USTED']));
    for (const [tag, v] of Object.entries(tags)) {
      expect(CORE_ERROR_GROUPS, tag).toContain(v.group);
      for (const l of pack.manifest.supportLanguages) expect(v.label[l], `${tag} ${l}`).toBeTruthy();
    }
    expect(packTagMap(pack.errors)['SER-ESTAR']).toBe('GR');
  });

  it('scenarios use declared personas; tasks and scenarios point at seed units; register targets cover tú and usted', () => {
    const ai = pack.ai!;
    const personas = new Set(ai.personas.map((p) => p.id));
    for (const s of ai.scenarios) {
      expect(personas.has(s.personaId), s.id).toBe(true);
      for (const u of s.targetUnitIds) expect(unitIds.has(u), u).toBe(true);
    }
    for (const w of ai.writingTasks) {
      expect(w.modelAnswer.length).toBeGreaterThan(20);
      for (const u of w.targetUnitIds) expect(unitIds.has(u), u).toBe(true);
    }
    expect(new Set(ai.personas.map((p) => p.register))).toEqual(new Set(['casual', 'formal']));
    expect(ai.varietyRule).toMatch(/vosotros/);
  });

  it('the transcript-sensitive list exists and names seed units', () => {
    expect(pack.speech!.transcriptSensitive.length).toBeGreaterThan(0);
    for (const id of pack.speech!.transcriptSensitive) expect(unitIds.has(id), id).toBe(true);
  });
});
