# ADR-0095 — Optional open language models to download (free chat only)

- Status: Accepted (owner, 22 Dec 2026: "own engine + optional model but it should list the options of open model to
  download"; later the same day: "as much as it can be should be hosted on web so it does not drain the smartphone
  memory except private data"). Un-parks `WebLLM` (ROADMAP park list, ARCHITECTURE §3.3) in this form.
- Context: ADR-0055 (on-device Whisper: download on tap, resume, SHA-256, remove), ADR-0066 (on-device AI, chain order),
  PRIVACY_AND_LICENSES §1 P2/P7, §3.3, PROMPTS §0, golden rules 3, 6, 9, 10, 11

## Decision
1. **A short, optional list under Settings → AI** ("Download a language model (optional)"), collapsed behind one row and
   never suggested anywhere else. Its first line says the built-in partner needs no download and is recommended. Each
   row shows plain name, size on the device (model + runtime), free space (or "not reported"), languages tried, one
   plain line, and a state: Not downloaded / 43 % / Ready / In use / Not possible on this device (with the reason, and
   the built-in partner as the way). **At most one model on the device**: downloading another replaces the first
   (after the new one is verified). "Remove" is always shown for a downloaded model and deletes the model **and**
   the shared runtime when it was the last one.
2. **Free chat only. These models never grade, correct, write evidence or touch mastery; their output is labelled
   "(may be wrong)".** Measured 22 Dec 2026 (same 6-7 faulty and 3-4 correct sentences per language, q4, temperature 0):
   Qwen3.5-2B fixed Spanish 1/6, French 2/7, Japanese 1/6 and left e.g. "Me gusta los gatos", "Je suis faim" and
   "友達を会いました" unchanged; Qwen3-1.7B fixed 1/6, 2/7, 0/6 and changed 2 of 3 correct French lines. Every catalogue
   entry therefore has `corrections: false`; `localModelTakes` gives a local model the `conversation` task only. A
   local model is not asked for writing feedback even when no cloud key exists, and `LocalLLM.complete()` always
   refuses (structured output is not offered). The conversation report must not present its output as corrections.
   Qwen2.5 0.5B/1.5B and Qwen3 0.6B failed the tests and are not listed; LFM3 and Gemma are out for licence reasons.
3. **Catalogue** (`packages/language-data/src/localModels.ts`): id, name, vendor, repo, **pinned revision**, licence
   (Apache-2.0 or MIT only), needs, builds with every file's byte size and SHA-256. Order, best first: Qwen3.5 2B
   (about 1.4 GB), Qwen3 1.7B (about 1.4 GB), Qwen3.5 0.8B ("smallest, basic chat only", about 0.6 GB). The ONNX
   cards of the 2B and 1.7B carry no licence line; the base cards (Qwen/Qwen3.5-2B, Qwen/Qwen3-1.7B) say apache-2.0
   (recorded in `licenceFrom`, ledger notes). **Open risk: owner to confirm a conversion inherits the base licence.**
4. **Runtime**: transformers.js 4.3.2 web build (`@huggingface/transformers`, Apache-2.0) with onnxruntime-web 1.31.1
   (MIT, already a dependency). A `.pnpmfile.cjs` hook drops its optional native `onnxruntime-node` and `sharp`
   dependencies and pins onnxruntime-web, so the install adds three packages (transformers, tokenizers 0.2.0 Apache-2.0,
   jinja 0.5.13 MIT; about 17 MB in `node_modules`, none shipped except what the worker bundles). Chunks, all lazy and
   **not precached** (`**/assets/llmWorker-*.js` in `globIgnores`): worker about 568 KB raw / 167 KB gz, adapter
   `localllm` about 13 KB. The WebAssembly runtime (28.7 MB `asyncify` build of the WebGPU bundle) is served by the app's
   own site and stored with the first model download, removed with the last model.
5. **Runs in a worker**, WebGPU first. A build for chips without 16-bit shader maths (`q4`) exists for the 0.8B model.
   Streaming, abort, timeout (180 s), unload after 3 min idle, after 60 s in the background and on out-of-memory /
   lost GPU; "thinking" output is stripped (`enable_thinking: false` plus a page-side filter). Network is blocked
   inside the worker (`env.fetch` throws): a model can only run from what the store holds.
6. **Download = straight from Hugging Face, only on the learner's tap** after a sheet (what, from whom, how big,
   Wi-Fi advised, nothing written is sent, removable). Pinned revision URLs; hosts in `LOCAL_MODEL_HOSTS`
   (`huggingface.co`, `us.aws.cdn.hf.co`) are the only additions to CSP `connect-src`. One request-log row per file
   (P7). Free storage is checked first (bytes + runtime + 200 MB), persistent storage is requested, each file is
   streamed into its own Cache Storage bucket while an own incremental SHA-256 runs, a bad or partial file is deleted,
   resume is per file, **cancel removes everything stored so far**. Nothing is stored or requested before the tap;
   looking at the list creates no bucket. No update checks, ever. Buckets start with `lingua-worlds` so "Delete all
   data" removes them.
7. **Chain**: a downloaded, selected local model comes first for `conversation` only, before the browser's built-in
   model and the cloud; `corner` stays cloud-only (ADR-0066). Not in the chain for writing, why-grade, hooks,
   transfer or contexts.
8. **Two defects fixed**: switch labels no longer contain their state ("Cloud AI", state shown beside it) and have a
   44 px tap area; the "may use your text to improve their models: unknown" badge appears once per provider, only when
   the learner turns that provider on.

## Limits and open risks
- Only the 0.8B model could be run in this build environment, and only on software graphics (see progress note).
- Resume is per file (a 1.4 GB single file restarts if interrupted).
- The Hugging Face CDN may serve from another host than `us.aws.cdn.hf.co`; CSP would then block the download (clear
  error, nothing stored).
- `needs` values (memory, GPU buffer) are estimates, except the 0.8B model's.
- Browsers have no memory-pressure event; the unload rules above are the substitute.
