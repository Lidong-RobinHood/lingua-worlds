// `pnpm check:packs <id>`: the free chat's data (LANGUAGE_PACK_SPEC §3.19 capability `chat`, ADR-0098). Optional until a pack ships
// content/chat/chat.json; then: the persona is the pack's story guide, ≥ 12 topics each complete (every reaction pool filled, so no
// line is unreachable), ≥ 150 distinct partner lines, a gloss in each support language, slots only {name} {place} {word}, no
// duplicate id or text, every question pool ends in a question, review "unreviewed" until a person approves. The reading checks
// (every topic word, possible reply and example is understood) run in the pack's chat.test.ts, which imports the engine.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function chatChecks(dir, id, check) {
  const file = resolve(dir, 'chat/chat.json');
  if (!existsSync(file)) return;
  const d = JSON.parse(readFileSync(file, 'utf8'));
  const support = JSON.parse(readFileSync(resolve(dir, '../src/manifest.ts'), 'utf8').match(/supportLanguages:\s*(\[[^\]]*\])/)?.[1]?.replace(/'/g, '"') ?? '["en","de","zh"]');
  const journeyFile = resolve(dir, 'journey/journey.json');
  const journey = existsSync(journeyFile) ? readFileSync(journeyFile, 'utf8') : '';
  check('chat: the persona is the pack story guide (ADR-0062)', !!d.persona?.id && d.persona.id.startsWith(`${id}.guide.`) && (!journey || journey.includes(`"${d.persona.id}"`)), d.persona?.id);
  const topics = d.topics ?? [];
  check('chat: 12–20 topics with unique ids; the first topic exists', topics.length >= 12 && topics.length <= 20 && new Set(topics.map((t) => t.id)).size === topics.length && topics.some((t) => t.id === d.firstTopic), `${topics.length} topics`);
  const pools = [];
  const lines = [];
  const add = (name, ls) => {
    pools.push([name, ls ?? []]);
    lines.push(...(ls ?? []));
  };
  for (const [k, ls] of Object.entries(d.general ?? {})) add(`general.${k}`, ls);
  for (const [k, a] of Object.entries(d.about ?? {})) add(`about.${k}`, a?.say ? [a.say] : []);
  for (const t of topics) {
    for (const k of ['open', 'ask', 'mine', 'recall', 'tries']) add(`${t.id}.${k}`, t[k]);
    for (const m of ['like', 'dislike', 'mention', 'plan', 'past']) add(`${t.id}.react.${m}`, t.react?.[m]);
  }
  for (const m of d.meanings ?? []) add(`meaning.${m.id}`, m.react);
  const empty = pools.filter(([, ls]) => !ls.length).map(([n]) => n);
  check('chat: every pool is filled (no unreachable pool: open, ask, react by mood, mine, recall, tries)', empty.length === 0, empty.slice(0, 4).join(', '));
  const unreachable = topics.filter((t) => !(t.words?.length >= 8) || !(t.ask?.length >= 2) || !(t.tries?.length >= 2)).map((t) => t.id);
  check('chat: each topic has ≥ 8 words, ≥ 2 questions, ≥ 2 possible replies', unreachable.length === 0, unreachable.join(', '));
  check('chat: ≥ 150 partner lines, ≥ 12 learner meanings', lines.length >= 150 && (d.meanings?.length ?? 0) >= 12, `${lines.length} lines, ${d.meanings?.length ?? 0} meanings`);
  const noGloss = lines.filter((l) => !l?.text || support.some((s) => !l.gloss?.[s]));
  check(`chat: every partner line has a gloss in ${support.join(', ')}`, noGloss.length === 0, noGloss[0]?.id);
  const badSlot = lines.filter((l) => [...l.text.matchAll(/\{(\w+)\}/g)].some((m) => !['name', 'place', 'word'].includes(m[1])));
  check('chat: slots are only {name}, {place}, {word}', badSlot.length === 0, badSlot[0]?.id);
  const ids = new Set();
  const texts = new Set();
  const dup = [];
  for (const l of lines) {
    if (ids.has(l.id) || texts.has(l.text)) dup.push(l.id);
    ids.add(l.id);
    texts.add(l.text);
  }
  check('chat: no duplicate id or text', dup.length === 0, dup.slice(0, 3).join(', '));
  const q = /[?？]\s*$/;
  const notQ = pools.filter(([n]) => /\.(open|ask|recall)$|^general\.(unclear|echo|deflect|dunno|placeKnown)$/.test(n)).flatMap(([, ls]) => ls).filter((l) => !q.test(l.text));
  check('chat: lines that end a turn are questions (no dead end)', notQ.length === 0, notQ[0]?.id);
  check('chat: review "unreviewed" until a person approves; generator recorded', ['unreviewed', 'approved'].includes(d.review) && !!d.provenance?.generator);
  const silent = new Set(lines.filter((l) => !l.audio && !/\{/.test(l.text)).map((l) => l.text));
  // a missing clip is a warning, not a failure: a line without a clip is shown as text (and spoken by the browser voice)
  check('chat: slot-free partner lines have a rendered clip (warning only)', true, silent.size ? `WARNING ${silent.size} lines without a clip (text only until rendered: pnpm audio:render)` : 'all voiced');
}
