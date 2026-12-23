// Measures the pruned guide model in real Chromium (WebAssembly, one thread, as on GitHub Pages): load time, tokens per
// second, memory of the browser processes. Usage (run inside the repo; set LLM_NM to a node_modules folder that has @huggingface/transformers 4.x and onnxruntime-web):
//   node browser-bench.mjs MODELS_DIR MODEL_NAME
// Serves MODELS_DIR/MODEL_NAME at /models/MODEL_NAME and the library files from node_modules. No GPU is used or needed.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { chromium } from 'playwright';

const [modelsDir, name] = process.argv.slice(2);
const nm = path.resolve(process.env.LLM_NM ?? 'node_modules'); // folder holding @huggingface/transformers and onnxruntime-web
const routes = {
  '/transformers.web.js': `${nm}/@huggingface/transformers/dist/transformers.web.js`,
};
const mime = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.json': 'application/json', '.html': 'text/html' };
const page = `<!doctype html><meta charset=utf-8><script type=module>
import { pipeline, env } from '/transformers.web.js';
env.allowLocalModels = true; env.allowRemoteModels = false; env.localModelPath = '/models/'; env.useBrowserCache = false;
env.backends.onnx.wasm.wasmPaths = '/ort/'; env.backends.onnx.wasm.numThreads = 1;
window.run = async (name) => {
  const t0 = performance.now();
  const g = await pipeline('text-generation', name, { dtype: 'q4', device: 'wasm' });
  const load = (performance.now() - t0) / 1000;
  const msgs = [{ role: 'system', content: 'You are Carmen, a friendly story guide. Reply only in Spanish, one short simple sentence, then ask one simple question.' }, { role: 'user', content: 'Hola, quiero naranjas.' }];
  const t1 = performance.now();
  const r = await g(msgs, { max_new_tokens: 24, do_sample: false, repetition_penalty: 1.1, tokenizer_encode_kwargs: { enable_thinking: false } });
  const dt = (performance.now() - t1) / 1000;
  const reply = r[0].generated_text.at(-1).content;
  const n = g.tokenizer.encode(reply).length;
  return { load, reply, tokens: n, seconds: dt, tokPerSec: n / dt };
};
</script>`;
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  let f;
  if (u === '/') { res.setHeader('content-type', 'text/html'); return res.end(page); }
  if (routes[u]) f = routes[u];
  else if (u.startsWith('/models/')) f = path.join(modelsDir, u.slice(8));
  else if (u.startsWith('/ort/')) f = path.join(nm, 'onnxruntime-web/dist', u.slice(5));
  if (!f || !fs.existsSync(f)) { res.statusCode = 404; return res.end('nf'); }
  res.setHeader('content-type', mime[path.extname(f)] ?? 'application/octet-stream');
  fs.createReadStream(f).pipe(res);
}).listen(4781);
const b = await chromium.launch({ args: ['--no-sandbox'] });
const p = await b.newPage();
p.on('console', (m) => process.stderr.write(`[page] ${m.text()}\n`));
p.on('pageerror', (e) => process.stderr.write(`[pageerror] ${e}\n`));
await p.goto('http://localhost:4781/');
const rss = () => Number(execSync(`ps -eo rss,comm | awk '/chrom/ {s+=$1} END {print s}'`).toString().trim()) / 1024;
let peak = 0;
const timer = setInterval(() => (peak = Math.max(peak, rss())), 500);
const out = await p.evaluate((n) => globalThis.run(n), name);
clearInterval(timer);
peak = Math.max(peak, rss());
console.log(JSON.stringify({ ...out, peakChromeRssMb: Math.round(peak) }, null, 1));
await b.close();
srv.close();
