#!/usr/bin/env node
// `pnpm speech:fetch` (ADR-0055): puts the on-device speech model under packs-dist/speech/<id>/ so the deploy
// publishes it at /packs/speech/<id>/ of our own site. The app downloads it from there, on the learner's tap.
// Build time only: the files come from a pinned Hugging Face revision and every weight file is checked against
// a pinned SHA-256. Nothing here runs in the app. Licence: licence-ledger.csv rows `whisper-base-onnx`.
// Needs: curl. Skips files that are already present with the right checksum.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const MODELS = {
  'whisper-base-q8': {
    repo: 'Xenova/whisper-base',
    revision: '64da57285918e20ea79ea5c88eed7197933abaa8',
    weights: {
      'encoder.onnx': { from: 'onnx/encoder_model_quantized.onnx', sha256: '3e345e977b55620a37c0c2b2af0644e019afdfad562dcf71eb929bb7274285f9' },
      'decoder.onnx': { from: 'onnx/decoder_model_merged_quantized.onnx', sha256: 'a6beb6baabb66f00b6a686d828c95ffca6146d51900cbad0266cad38f64cf861' },
    },
  },
};

const id = process.argv[2] ?? 'whisper-base-q8';
const model = MODELS[id];
if (!model) {
  console.error(`speech:fetch: unknown model "${id}" (known: ${Object.keys(MODELS).join(', ')})`);
  process.exit(1);
}
const root = new URL('../..', import.meta.url).pathname;
const out = join(root, 'packs-dist/speech', id);
mkdirSync(out, { recursive: true });
const url = (f) => `https://huggingface.co/${model.repo}/resolve/${model.revision}/${f}`;
const sha256 = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
function download(from, to) {
  const tmp = `${to}.part`;
  execFileSync('curl', ['-fsSL', '--retry', '3', '-o', tmp, url(from)], { stdio: ['ignore', 'inherit', 'inherit'] });
  renameSync(tmp, to);
}

const files = [];
for (const [name, w] of Object.entries(model.weights)) {
  const p = join(out, name);
  if (!existsSync(p) || sha256(p) !== w.sha256) {
    console.log(`speech:fetch: ${name} ← ${model.repo}@${model.revision.slice(0, 8)}/${w.from}`);
    download(w.from, p);
  }
  const got = sha256(p);
  if (got !== w.sha256) {
    rmSync(p);
    console.error(`speech:fetch: ${name} has SHA-256 ${got}, expected ${w.sha256}. Nothing was published.`);
    process.exit(1);
  }
  files.push({ name, bytes: statSync(p).size, sha256: got });
}

// small JSON files: read, reduce to what the app needs, and write next to the weights
const json = (f) => {
  const tmp = join(out, '.tmp.json');
  execFileSync('curl', ['-fsSL', '--retry', '3', '-o', tmp, url(f)], { stdio: ['ignore', 'inherit', 'inherit'] });
  const v = JSON.parse(readFileSync(tmp, 'utf8'));
  rmSync(tmp);
  return v;
};
const config = json('config.json');
const gen = json('generation_config.json');
const vocab = json('vocab.json');
const tokens = new Array(config.eos_token_id).fill('');
for (const [text, tokenId] of Object.entries(vocab)) if (tokenId < tokens.length) tokens[tokenId] = text;
const tokensPath = join(out, 'tokens.json');
writeFileSync(tokensPath, JSON.stringify(tokens));
files.push({ name: 'tokens.json', bytes: statSync(tokensPath).size, sha256: sha256(tokensPath) });

const manifest = {
  id,
  revision: model.revision,
  files,
  layers: config.decoder_layers,
  heads: config.decoder_attention_heads,
  dModel: config.d_model,
  sot: gen.decoder_start_token_id,
  eot: gen.eos_token_id,
  transcribe: gen.task_to_id.transcribe,
  noSpeech: gen.no_timestamps_token_id - 1,
  noTimestamps: gen.no_timestamps_token_id,
  langToId: Object.fromEntries(Object.entries(gen.lang_to_id).map(([k, v]) => [k.replace(/[<|>]/g, ''), v])),
  suppress: gen.suppress_tokens,
  beginSuppress: gen.begin_suppress_tokens,
};
writeFileSync(join(out, 'model.json'), JSON.stringify(manifest));
const mb = (files.reduce((t, f) => t + f.bytes, 0) / 1e6).toFixed(1);
console.log(`speech:fetch: ${id} ready in packs-dist/speech/${id} (${mb} MB, ${files.length} files + model.json)`);
