// Runs the scripted chats of scenarios.json through a model with transformers.js on CPU and writes every raw reply.
// Usage (copy next to node_modules/@huggingface/transformers, e.g. ../llm): node chat-eval.mjs MODEL OUT.json [--local DIR] [--langs es,fr,ja] [--limit N]
//   MODEL = a Hugging Face id (read from ./cache) or, with --local DIR, a folder name inside DIR. dtype q4, greedy, repetition_penalty 1.1.
import fs from 'fs';
import { pipeline, env } from '@huggingface/transformers';
import { guideSystem } from './GuidePrompt.mjs';
const a = process.argv.slice(2);
const opt = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);
const [model, outFile] = a;
const sc = JSON.parse(fs.readFileSync(new URL('./scenarios.json', import.meta.url)));
const langs = opt('--langs', 'es,fr,ja').split(',');
const limit = Number(opt('--limit', '99'));
env.cacheDir = './cache';
if (opt('--local')) { env.localModelPath = opt('--local'); env.allowRemoteModels = false; }
const t0 = Date.now();
const g = await pipeline('text-generation', model, { dtype: 'q4', device: 'cpu', session_options: { intraOpNumThreads: Number(opt('--threads', '2')) } });
const loadS = (Date.now() - t0) / 1000;
const out = { model, loadS, chats: [] };
let tokens = 0, ms = 0;
for (const lang of langs) {
  const L = sc[lang];
  let n = 0;
  for (const [si, s] of L.scenes.entries()) for (const [li, level] of sc.levels.entries()) {
    if (n++ >= limit) continue;
    const msgs = [{ role: 'system', content: guideSystem({ guide: L.guide, language: L.language, scene: s.scene, level }) }];
    const turns = [];
    for (const u of s.turns) {
      msgs.push({ role: 'user', content: u });
      const t = Date.now();
      const r = await g(msgs, { max_new_tokens: 48, do_sample: false, repetition_penalty: 1.1, tokenizer_encode_kwargs: { enable_thinking: false } });
      const reply = r[0].generated_text.at(-1).content.trim();
      const dt = Date.now() - t; ms += dt; tokens += g.tokenizer.encode(reply).length;
      msgs.push({ role: 'assistant', content: reply });
      turns.push({ user: u, reply, ms: dt });
    }
    out.chats.push({ lang, scene: s.scene, level, turns });
  }
  fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
}
out.tokensPerSecond = tokens / (ms / 1000);
fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
console.log('done', model, 'load', loadS, 's', Math.round(out.tokensPerSecond * 10) / 10, 'tok/s', out.chats.length, 'chats');
