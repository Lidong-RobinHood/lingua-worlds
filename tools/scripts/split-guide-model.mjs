#!/usr/bin/env node
// ADR-0099: cuts a model folder into parts of at most 50 MB for our own site and writes manifest.json with the size and
// SHA-256 of every part and of every whole file. The worker downloads the parts, checks each, and joins them in memory.
// Usage: node tools/scripts/split-guide-model.mjs MODEL_DIR OUT_DIR [id]   (OUT_DIR is normally packs-dist/llm/<id>/)
// Build time only. Nothing here runs in the app.
import { createHash } from 'node:crypto';
import { closeSync, mkdirSync, openSync, readSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const PART = 50_000_000;
const [src, out, id = 'guide-qwen35-0_8b-lite'] = process.argv.slice(2);
if (!src || !out) {
  console.error('usage: split-guide-model.mjs MODEL_DIR OUT_DIR [id]');
  process.exit(1);
}
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const files = [];
for (const p of walk(src).sort()) {
  const rel = relative(src, p).split('\\').join('/');
  const size = statSync(p).size;
  const whole = createHash('sha256');
  const parts = [];
  const fd = openSync(p, 'r');
  const buf = Buffer.alloc(Math.min(PART, size) || 1);
  for (let off = 0, i = 0; off < size || (size === 0 && i === 0); off += PART, i++) {
    const n = size === 0 ? 0 : readSync(fd, buf, 0, Math.min(PART, size - off), off);
    const chunk = buf.subarray(0, n);
    whole.update(chunk);
    const name = size > PART ? `${rel}.part${String(i).padStart(2, '0')}` : rel;
    mkdirSync(join(out, name, '..'), { recursive: true });
    writeFileSync(join(out, name), chunk);
    parts.push({ name, bytes: n, sha256: createHash('sha256').update(chunk).digest('hex') });
    if (size === 0) break;
  }
  closeSync(fd);
  files.push({ path: rel, bytes: size, sha256: whole.digest('hex'), parts });
}
const total = files.reduce((t, f) => t + f.bytes, 0);
writeFileSync(join(out, 'manifest.json'), JSON.stringify({ id, version: 1, totalBytes: total, partBytes: PART, files }, null, 1));
console.log(`split-guide-model: ${files.length} files, ${total} bytes, ${files.reduce((t, f) => t + f.parts.length, 0)} parts -> ${out}`);
