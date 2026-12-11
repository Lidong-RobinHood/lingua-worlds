// `pnpm check:packs <id>`, both tiers: the Library corner (LANGUAGE_PACK_SPEC §3.17e capability `corner`, ADR-0058
// Proposed). Optional until a pack ships content/corner/corner.json; then: ≥ 6 articles across ≥ 2 levels and ≥ 6 media
// cards with stable ids, every text worded in every support language, no links in any text, 3–5 own phrases per card,
// one plain https link per card without tracking parameters and a checked date, a link kind that matches the link
// (trailer / official / wikipedia / channel; ADR-0058 decision 1), review labels, and a provenance file.
// (The full shape and cross-checks — lengths, levels, quotes, media tips — run in the pack's corner.test.ts.)
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function cornerChecks(dir, id, check) {
  const file = resolve(dir, 'corner/corner.json');
  if (!existsSync(file)) return;
  const c = JSON.parse(readFileSync(file, 'utf8'));
  const support = JSON.parse(readFileSync(resolve(dir, '../src/manifest.ts'), 'utf8').match(/supportLanguages:\s*(\[[^\]]*\])/)?.[1]?.replace(/'/g, '"') ?? '["en","de","zh"]');
  const link = /https?:|www\./i;
  const articles = c.articles ?? [];
  const media = c.media ?? [];
  const ids = [...articles.map((a) => a.id), ...media.map((m) => m.id)];
  check('corner: ≥ 6 articles across ≥ 2 levels and ≥ 6 media cards; unique ids', articles.length >= 6 && new Set(articles.map((a) => a.level)).size >= 2 && media.length >= 6 && new Set(ids).size === ids.length, `${articles.length} articles, ${media.length} media cards`);
  check('corner: ids carry the pack (articles <id>.corner.a.*, media <id>.corner.m.*)', articles.every((a) => a.id?.startsWith(`${id}.corner.a.`)) && media.every((m) => m.id?.startsWith(`${id}.corner.m.`)));
  const texts = articles.flatMap((a) => [a.title, ...(a.paragraphs ?? []).flat(), ...(a.questions ?? []).flatMap((q) => [q.prompt, q.answer])]);
  const badText = texts.filter((t) => !t?.text || link.test(t.text) || support.some((l) => !t.gloss?.[l] || link.test(t.gloss[l])));
  const badNotes = articles.flatMap((a) => a.notes ?? []).filter((n) => !n.tl || support.some((l) => !n.note?.[l]));
  check(`corner: article texts and notes worded in ${support.join(', ')}, no links`, badText.length === 0 && badNotes.length === 0, `${texts.length} texts`);
  const badCard = media.filter((m) => !['youtube', 'film', 'series', 'anime'].includes(m.kind) || !m.title?.original || (m.creator !== undefined && (!m.creator || / and others$/.test(m.creator))) || support.some((l) => !m.description?.[l] || !m.why?.[l] || link.test(m.description[l]) || link.test(m.why[l])) || !(m.phrases?.length >= 3 && m.phrases.length <= 5) || m.phrases.some((p) => !p.text || link.test(p.text) || support.some((l) => !p.gloss?.[l])));
  check(`corner: media cards have kind, title, creator, description and "why" in ${support.join(', ')}, 3–5 own phrases`, badCard.length === 0, badCard.map((m) => m.id).join(', '));
  const tracking = /[?&](utm_|fbclid=|gclid=|ref=|ref_src=|tag=|aff|si=)/i;
  const badUrl = media.filter((m) => !/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(m.url ?? '') || tracking.test(m.url) || /\s/.test(m.url) || !/^\d{4}-\d{2}-\d{2}$/.test(m.checked ?? ''));
  check('corner: one plain https link per card (no tracking or affiliate parameters) with a checked date', badUrl.length === 0, badUrl.map((m) => m.id).join(', '));
  const host = (u) => /^https:\/\/([^/?#]+)/i.exec(u ?? '')?.[1]?.toLowerCase() ?? '';
  const on = (h, d) => h === d || h.endsWith(`.${d}`);
  const badKind = media.filter((m) => {
    const h = host(m.url);
    const yt = on(h, 'youtube.com');
    const wiki = on(h, 'wikipedia.org');
    if (!['trailer', 'official', 'wikipedia', 'channel'].includes(m.linkKind)) return true;
    if (m.kind === 'youtube') return m.linkKind !== 'channel' || !yt;
    if (m.linkKind === 'trailer' || m.linkKind === 'channel') return !yt;
    if (m.linkKind === 'wikipedia') return !wiki;
    return yt || wiki;
  });
  const kinds = ['trailer', 'official', 'wikipedia', 'channel'].map((k) => `${media.filter((m) => m.linkKind === k).length} ${k}`).join(', ');
  check('corner: every card says what its link opens (trailer / official / wikipedia / channel) and it matches the link', badKind.length === 0, badKind.length ? badKind.map((m) => m.id).join(', ') : kinds);
  check('corner: review label on everything; articles AI-drafted; facts marked not re-checked until someone did', [...articles, ...media].every((x) => ['unreviewed', 'approved'].includes(x.review) && ['not-rechecked', 'checked'].includes(x.factCheck)) && articles.every((a) => a.provenance === 'ai-drafted'));
  check('corner: provenance recorded (content/corner/PROVENANCE.md)', existsSync(resolve(dir, 'corner/PROVENANCE.md')));
}
