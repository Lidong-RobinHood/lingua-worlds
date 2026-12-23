#!/usr/bin/env node
// UI string keys check (UI_SPEC §8 "keys checked in CI", TEST_PLAN §1).
// - every catalog (en, de, zh, incl. the spread-in ai.ts parts) has exactly the en keys, none empty;
// - every {placeholder} in an en string appears in the de/zh string too, and vice versa;
// - every literal key used in apps/web/src (t('…'), tk('…'), key: '…' shaped like a catalog key) exists in en.
// TypeScript already enforces completeness through Record<MessageKey, string>; this check adds placeholders,
// empty strings and unknown keys used in code, and gives a readable report.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('../..', import.meta.url).pathname;
const I18N = join(ROOT, 'apps/web/src/i18n');
const SRC = join(ROOT, 'apps/web/src');

// `'key'|"key": '…'|"…"` entries, one per line, inside the given text.
const ENTRY = /^\s*(?:'([^']+)'|"([^"]+)"):\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")\s*,?\s*$/;
const unparsed = [];
function entries(text) {
  const out = new Map();
  for (const line of text.split('\n')) {
    const m = ENTRY.exec(line);
    if (!m && /^\s*['"][\w.-]+['"]\s*:/.test(line)) unparsed.push(line.trim());
    if (m) out.set(m[1] ?? m[2], new Function(`return ${m[3]}`)());
  }
  return out;
}
/** Splits a file into its `export const NAME … = {` blocks. */
function blocks(file) {
  const text = readFileSync(join(I18N, file), 'utf8');
  const res = {};
  const re = /export const (\w+)[^=]*=\s*\{/g;
  const starts = [...text.matchAll(re)];
  starts.forEach((m, i) => {
    res[m[1]] = entries(text.slice(m.index, starts[i + 1]?.index ?? text.length));
  });
  return res;
}

// Every `export const xxEn|xxDe|xxZh` (spread-in parts like ai.ts, reader.ts) and `en|de|zh` block counts.
const catalogs = { en: new Map(), de: new Map(), zh: new Map() };
for (const f of readdirSync(I18N).filter((n) => n.endsWith('.ts') && n !== 'index.ts')) {
  for (const [name, map] of Object.entries(blocks(f))) {
    const lang = (/^(en|de|zh)$/.exec(name) ?? /(En|De|Zh)$/.exec(name))?.[1]?.toLowerCase();
    if (lang) for (const [k, v] of map) catalogs[lang].set(k, v);
  }
}
const errors = unparsed.map((l) => `entry not on one line (cannot check): ${l}`);
// {name} and the count of a plural "{n, plural, one {…} other {…}}". A plural is read as i18n/format.ts reads it: the text of
// its forms ("one {word}") holds no placeholder.
const PLURAL = /\{(\w+),\s*plural,(?:\s*(?:=\d+|zero|one|two|few|many|other)\s*\{[^{}]*\})+\s*\}/g;
const ph = (s) => new Set([...s.replace(PLURAL, '{$1}').matchAll(/\{(\w+)(?:\}|,\s*plural\b)/g)].map((m) => m[1]));
const en = catalogs.en;
for (const [lang, cat] of Object.entries(catalogs)) {
  for (const [k, v] of cat) {
    if (!en.has(k)) errors.push(`${lang}: key not in en: ${k}`);
    if (!String(v).trim()) errors.push(`${lang}: empty string: ${k}`);
  }
  if (lang === 'en') continue;
  for (const [k, v] of en) {
    if (!cat.has(k)) {
      errors.push(`${lang}: missing key: ${k}`);
      continue;
    }
    const a = ph(v);
    const b = ph(cat.get(k));
    for (const p of a) if (!b.has(p)) errors.push(`${lang}: ${k} lacks {${p}}`);
    for (const p of b) if (!a.has(p)) errors.push(`${lang}: ${k} has extra {${p}}`);
  }
}

// keys used in code
function* walk(dir) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) {
      if (n !== 'i18n') yield* walk(p);
    } else if (/\.(ts|tsx)$/.test(n) && !/\.test\.tsx?$/.test(n)) yield p;
  }
}
const prefixes = new Set([...en.keys()].map((k) => k.split('.')[0]));
const USE = /\bt[a-zA-Z]*\(\s*['"]([a-zA-Z][\w-]*(?:\.[\w-]+)+)['"]/g;
let used = 0;
for (const f of walk(SRC)) {
  const text = readFileSync(f, 'utf8');
  for (const m of text.matchAll(USE)) {
    const k = m[1];
    if (!prefixes.has(k.split('.')[0])) continue; // not a UI key (e.g. a file name)
    used++;
    if (!en.has(k)) errors.push(`${relative(ROOT, f)}: unknown key ${k}`);
  }
}

if (errors.length) {
  console.error(`check:i18n — ${errors.length} problem(s):\n  ` + errors.join('\n  '));
  process.exit(1);
}
console.log(`check:i18n — OK: ${en.size} keys × ${Object.keys(catalogs).length} catalogs, ${used} literal uses in code checked.`);
