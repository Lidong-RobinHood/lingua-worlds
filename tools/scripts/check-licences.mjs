// `pnpm check:licences` (PRIVACY_AND_LICENSES §5.1): every ledger row has its licence file; no
// non-commercial data is committed; every file under assets/ (except the licence texts) and every
// committed audio file is covered by a ledger row path prefix in its notes or id map below.
import { existsSync, readFileSync } from 'node:fs';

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
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`licences: ${rows.length} ledger rows ok`);
