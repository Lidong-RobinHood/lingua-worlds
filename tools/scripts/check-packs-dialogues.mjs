// `pnpm check:packs <id>`, both tiers: the built-in partner's dialogues (LANGUAGE_PACK_SPEC §3.18 capability `dialogues`, ADR-0093).
// Optional until a pack ships content/dialogue/dialogues.json; then: ≥ 6 dialogues, ids carry the pack, every partner/model line
// has a gloss in each support language, ≥ 6 accepted forms per intent, review "unreviewed" until a person approves, and every
// partner / model line has a rendered clip (missing clips are listed as a warning in the detail, not a failure: text-only is allowed).
// (The graph rules — reachable, can finish, forms match only their own intent — run in the pack's tutor.test.ts.)
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function dialogueChecks(dir, id, check) {
  const file = resolve(dir, 'dialogue/dialogues.json');
  if (!existsSync(file)) return;
  const d = JSON.parse(readFileSync(file, 'utf8')).dialogues ?? [];
  const support = JSON.parse(readFileSync(resolve(dir, '../src/manifest.ts'), 'utf8').match(/supportLanguages:\s*(\[[^\]]*\])/)?.[1]?.replace(/'/g, '"') ?? '["en","de","zh"]');
  check('dialogues: ≥ 6 with unique ids that carry the pack (<id>.dlg.*)', d.length >= 6 && new Set(d.map((x) => x.id)).size === d.length && d.every((x) => x.id?.startsWith(`${id}.dlg.`)), `${d.length} dialogues`);
  const lines = d.flatMap((x) => x.nodes.flatMap((n) => [n.partner, n.again, ...n.intents.map((i) => i.model)]));
  const noGloss = lines.filter((l) => !l?.text || support.some((s) => !l.gloss?.[s]));
  check(`dialogues: every partner, "again" and model line has a gloss in ${support.join(', ')}`, noGloss.length === 0, `${lines.length} lines`);
  const thin = d.flatMap((x) => x.nodes.flatMap((n) => n.intents.filter((i) => (i.accepts?.length ?? 0) < 6).map((i) => `${x.id}/${n.id}/${i.id}`)));
  check('dialogues: ≥ 6 accepted forms for every intent', thin.length === 0, thin.slice(0, 3).join(', '));
  check('dialogues: review "unreviewed" until a person approves; generator recorded', d.every((x) => ['unreviewed', 'approved'].includes(x.review) && x.provenance?.generator));
  const silent = new Set(lines.filter((l) => !l.audio).map((l) => l.text));
  check('dialogues: partner and model lines have a rendered clip', silent.size === 0, silent.size ? `${silent.size} distinct lines without a clip (text only)` : `${lines.length} lines voiced`);
}
