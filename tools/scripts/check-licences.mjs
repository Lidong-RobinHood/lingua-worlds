// `pnpm check:licences` (PRIVACY_AND_LICENSES §5.1): every ledger row has its licence file; no non-commercial data
// is committed; every committed pack clip is listed in its pack's audio manifest and its voice maps to a ledger row
// (VOICE_ROWS); every other committed audio file sits under a ledger-covered path (PATH_ROWS); every committed image
// or font has a DESIGN_PROVENANCE.md entry or a ledger row; NOTICE and CREDITS exist; derived data files (DATA_ROWS)
// map to ledger rows, and share-alike ones carry a LICENSE notice and their attribution in CREDITS and NOTICE.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

/** pack audio manifest voiceId → ledger row id. A new voice needs a row here and in the ledger. */
const VOICE_ROWS = { 'voicevox:2': 'voicevox-shikoku-metan', 'kokoro:ff_siwis': 'kokoro-82m-fr', 'kokoro:ef_dora': 'kokoro-82m-es', 'kokoro:ef_dora:es-419': 'kokoro-82m-es' };
/**
 * Committed data files derived from a third-party dataset → its ledger row ids (PRIVACY_AND_LICENSES §5.1). A share-alike
 * row needs a LICENSE notice next to the file that names the licence and carries the row's attribution, and its
 * attribution in CREDITS.md and NOTICE (ADR-0052 addendum 2: JMdict / KANJIDIC2).
 */
const DATA_ROWS = {
  'packages/packs/ja/content/lookup/glossary.json': ['jmdict', 'unidic-2.1.2'],
  'packages/packs/es/content/freq/ranks.json': ['wordfreq-3.1.1'],
  'packages/packs/ja/content/lookup/script.json': ['kanjidic2', 'unidic-2.1.2'],
  'packages/packs/ja/content/lookup/tokens.json': ['unidic-2.1.2'],
  // ADR-0063: gap readings (kana) come from the same tokens
  'packages/packs/ja/content/seed/accept.json': ['unidic-2.1.2'],
};
/** committed path prefix → ledger row id, for files outside the pack audio folders. */
const PATH_ROWS = { 'spike/public/audio/': 'kokoro-82m-spike-es' };
const AUDIO = /\.(m4a|mp3|ogg|opus|wav|flac)$/i;
const ART = /\.(png|jpe?g|gif|webp|svg|avif|woff2?|ttf|otf)$/i;

function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const [header, ...rows] = parseCsv(readFileSync('licence-ledger.csv', 'utf8')).filter((r) => r.length > 1);
const col = (name) => header.indexOf(name);
const errors = [];
for (const r of rows) {
  const id = r[col('id')];
  if (!r[col('licence_file')] || !existsSync(r[col('licence_file')])) errors.push(`${id}: licence_file missing`);
  if (r[col('nc')] === 'y' && r[col('class')] === 'commit') errors.push(`${id}: NC data must not be committed`);
  if (!r[col('verified_on')]) errors.push(`${id}: verified_on empty`);
}
const ids = new Set(rows.map((r) => r[col('id')]));
const files = execSync('git ls-files', { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 }).split('\n').filter(Boolean);
const manifests = new Map();
const manifestOf = (pack) => {
  if (!manifests.has(pack)) {
    const p = `packages/packs/${pack}/content/audio/manifest.json`;
    manifests.set(pack, existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {});
  }
  return manifests.get(pack);
};
let clips = 0;
for (const f of files.filter((x) => AUDIO.test(x))) {
  const m = /^packages\/packs\/([^/]+)\/audio\/([^/]+)\.[a-z0-9]+$/i.exec(f);
  if (m) {
    const entry = manifestOf(m[1])[m[2]];
    if (!entry) errors.push(`${f}: not in packages/packs/${m[1]}/content/audio/manifest.json`);
    else if (!ids.has(VOICE_ROWS[entry.voiceId])) errors.push(`${f}: voice ${entry.voiceId} has no ledger row (VOICE_ROWS)`);
    clips++;
    continue;
  }
  const prefix = Object.keys(PATH_ROWS).find((p) => f.startsWith(p));
  if (!prefix || !ids.has(PATH_ROWS[prefix])) errors.push(`${f}: audio not covered by a ledger row`);
}
const provenance = readFileSync('DESIGN_PROVENANCE.md', 'utf8');
for (const f of files.filter((x) => ART.test(x) && !x.startsWith('assets/LICENSES/'))) {
  const name = f.split('/').pop();
  if (!provenance.includes(f) && !provenance.includes(name)) errors.push(`${f}: no DESIGN_PROVENANCE.md entry`);
}
for (const f of ['NOTICE', 'CREDITS.md']) if (!existsSync(f)) errors.push(`${f} missing`);
const flat = (t) => t.replace(/[*_`]/g, '').replace(/\s+/g, ' ');
const credits = existsSync('CREDITS.md') ? flat(readFileSync('CREDITS.md', 'utf8')) : '';
const notice = existsSync('NOTICE') ? flat(readFileSync('NOTICE', 'utf8')) : '';
let dataFiles = 0;
for (const [f, rowIds] of Object.entries(DATA_ROWS)) {
  if (!files.includes(f)) continue;
  dataFiles++;
  for (const id of rowIds) {
    const r = rows.find((x) => x[col('id')] === id);
    if (!r) {
      errors.push(`${f}: ledger row ${id} missing`);
      continue;
    }
    if (r[col('share_alike')] !== 'y') continue;
    const dir = f.slice(0, f.lastIndexOf('/'));
    const lic = `${dir}/LICENSE`;
    const attr = flat(r[col('attribution_text')]).split(' (licence:')[0];
    if (!existsSync(lic)) errors.push(`${f}: share-alike data (${id}) needs ${lic}`);
    else {
      const text = flat(readFileSync(lic, 'utf8'));
      if (!text.includes(r[col('licence')].split(' (')[0])) errors.push(`${lic}: does not name ${r[col('licence')]}`);
      if (!text.includes(f.slice(dir.length + 1))) errors.push(`${lic}: does not name ${f}`);
      if (!text.includes(attr.slice(0, 80))) errors.push(`${lic}: attribution of ${id} missing`);
    }
    if (!credits.includes(attr.slice(0, 80))) errors.push(`CREDITS.md: attribution of ${id} missing`);
    if (!notice.includes(attr.slice(0, 80))) errors.push(`NOTICE: attribution of ${id} missing`);
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`licences: ${rows.length} ledger rows ok; ${clips} pack clips covered; ${dataFiles} derived data files covered; art and fonts have provenance`);
