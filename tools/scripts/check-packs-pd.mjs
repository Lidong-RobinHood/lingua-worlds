// `pnpm check:packs <id>`, both tiers: PD retellings (LANGUAGE_PACK_SPEC capability `pdTexts`, ADR-0050 Proposed).
// Optional until a pack ships content/pd/retellings.json; then: unique ids, glosses in every support language,
// provenance file, and a rendered clip (manifest row + file, −16 ± 1 LUFS) for every sentence that claims audio.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function pdChecks(dir, check) {
  const file = resolve(dir, 'pd/retellings.json');
  if (!existsSync(file)) return;
  const texts = JSON.parse(readFileSync(file, 'utf8'));
  const support = JSON.parse(readFileSync(resolve(dir, '../src/manifest.ts'), 'utf8').match(/supportLanguages:\s*(\[[^\]]*\])/)?.[1]?.replace(/'/g, '"') ?? '["en","de","zh"]');
  const ids = texts.flatMap((t) => [t.id, ...t.sentences.map((s) => s.id)]);
  check('pd retellings: unique ids', new Set(ids).size === ids.length, `${texts.length} texts, ${ids.length - texts.length} sentences`);
  const noGloss = texts.flatMap((t) => [t.title, ...t.sentences].filter((x) => support.some((l) => !x.gloss?.[l])).map((x) => x.id ?? t.id));
  const noNote = texts.filter((t) => support.some((l) => !t.note?.[l]));
  check(`pd retellings: title, sentences and culture note glossed in ${support.join(', ')}`, noGloss.length === 0 && noNote.length === 0, [...noGloss, ...noNote.map((t) => t.id)].slice(0, 5).join(', '));
  check('pd retellings: review label on every text', texts.every((t) => t.review === 'unreviewed' || t.review === 'approved'));
  check('pd retellings: provenance recorded (content/pd/PROVENANCE.md names every work)', existsSync(resolve(dir, 'pd/PROVENANCE.md')) && texts.every((t) => readFileSync(resolve(dir, 'pd/PROVENANCE.md'), 'utf8').includes(t.workId)));
  const man = existsSync(resolve(dir, 'audio/manifest.json')) ? JSON.parse(readFileSync(resolve(dir, 'audio/manifest.json'), 'utf8')) : {};
  const claimed = texts.flatMap((t) => t.sentences.filter((s) => s.audio));
  const bad = claimed.filter((s) => !man[s.audio.clipHash] || !existsSync(resolve(dir, '../audio', `${s.audio.clipHash}.m4a`)) || Math.abs(man[s.audio.clipHash].loudness + 16) > 1);
  const total = texts.reduce((n, t) => n + t.sentences.length, 0);
  check('pd retellings: a rendered clip at −16 ± 1 LUFS for every sentence that claims audio', bad.length === 0, bad.length ? bad.slice(0, 3).map((s) => s.id).join(', ') : `${claimed.length} of ${total} sentences voiced`);
}
