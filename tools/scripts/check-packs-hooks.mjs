// `pnpm check:packs <id>`, both tiers: memory hooks, session themes and media-corner tips (LANGUAGE_PACK_SPEC §3.17c
// capabilities `hooks` and `themes`, ADR-0053 Proposed). Optional until a pack ships content/hooks/hooks.json; then:
// unique ids, seed units, ≤ 2 hooks per unit, every support language, review labels, no links, provenance file, and
// themes that point at real floor items and media tips.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function hooksChecks(dir, check) {
  const file = resolve(dir, 'hooks/hooks.json');
  if (!existsSync(file)) return;
  const read = (p) => JSON.parse(readFileSync(resolve(dir, p), 'utf8'));
  const hooks = read('hooks/hooks.json');
  const support = JSON.parse(readFileSync(resolve(dir, '../src/manifest.ts'), 'utf8').match(/supportLanguages:\s*(\[[^\]]*\])/)?.[1]?.replace(/'/g, '"') ?? '["en","de","zh"]');
  const units = new Set(read('seed/units.json').map((u) => u.id));
  const link = /https?:|www\./i;
  const perUnit = new Map();
  for (const h of hooks) perUnit.set(h.unitId, (perUnit.get(h.unitId) ?? 0) + 1);
  check('hooks: unique ids on seed units, at most 2 per unit', new Set(hooks.map((h) => h.id)).size === hooks.length && hooks.every((h) => units.has(h.unitId)) && [...perUnit.values()].every((n) => n <= 2), `${hooks.length} hooks for ${perUnit.size} units`);
  const badText = hooks.filter((h) => support.some((l) => !h.text?.[l] || link.test(h.text[l])));
  check(`hooks: worded in ${support.join(', ')}, no links`, badText.length === 0, badText.slice(0, 5).map((h) => h.id).join(', '));
  check(
    'hooks: review label on every hook; media hooks name their work; media and culture facts marked not re-checked',
    hooks.every((h) => ['unreviewed', 'approved'].includes(h.review)) && hooks.filter((h) => h.kind === 'media').every((h) => h.work?.title) && hooks.filter((h) => h.kind === 'media' || h.kind === 'culture').every((h) => h.factCheck === 'not-rechecked' || h.review === 'approved'),
  );
  check('hooks: provenance recorded (content/hooks/PROVENANCE.md)', existsSync(resolve(dir, 'hooks/PROVENANCE.md')));
  if (!existsSync(resolve(dir, 'hooks/themes.json'))) return;
  const { themes, media } = read('hooks/themes.json');
  const scenes = new Set(read('floor/scenes.json').map((s) => s.id));
  const culture = new Set(read('floor/culture.json').map((c) => c.id));
  const mediaIds = new Set(media.map((m) => m.id));
  const badTheme = themes.filter((t) => !scenes.has(t.sceneId) || !culture.has(t.cultureId) || (t.mediaId && !mediaIds.has(t.mediaId)) || !t.title?.text || support.some((l) => !t.title.gloss?.[l] || !t.thread?.[l] || !t.output?.[l]));
  check('themes: every theme has a floor scene, a culture touch, and a thread and output prompt in every support language', badTheme.length === 0, badTheme.length ? badTheme.map((t) => t.id).join(', ') : `${themes.length} themes`);
  const badMedia = media.filter((m) => !m.title || !m.level || support.some((l) => !m.note?.[l] || link.test(m.note[l])));
  check('media corner: every tip has a title, a level and a note in every support language, no links', badMedia.length === 0, badMedia.length ? badMedia.map((m) => m.id).join(', ') : `${media.length} tips`);
}

/**
 * ADR-0059 task cues (capability `cues`, content/seed/cues.json): optional; when present every seed grammar unit has a
 * pattern and a plain meaning in every support language, the file says it is AI-drafted, and no meaning is a link.
 */
export function cuesChecks(dir, check) {
  const file = resolve(dir, 'seed/cues.json');
  if (!existsSync(file)) return;
  const cues = JSON.parse(readFileSync(file, 'utf8'));
  const support = JSON.parse(readFileSync(resolve(dir, '../src/manifest.ts'), 'utf8').match(/supportLanguages:\s*(\[[^\]]*\])/)?.[1]?.replace(/'/g, '"') ?? '["en","de","zh"]');
  const grammar = JSON.parse(readFileSync(resolve(dir, 'seed/units.json'), 'utf8')).filter((u) => u.kind === 'grammar').map((u) => u.id);
  const items = cues.items ?? {};
  const missing = grammar.filter((id) => !items[id]?.p || support.some((l) => !items[id]?.m?.[l] || /https?:|www\./i.test(items[id].m[l])));
  check(`cues: pattern + plain meaning in ${support.join(', ')} for every seed grammar unit`, missing.length === 0, missing.slice(0, 5).join(', '));
  check('cues: kind is means|shows and the file is marked AI-drafted', ['means', 'shows'].includes(cues.kind) && cues.verification === 'ai-drafted');
}
