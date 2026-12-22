# ADR-0099 — Our own small chat model: tried, measured, not shipped

- Status: **Accepted as a record** (22 Dec 2026). Nothing from this decision is in the app; the built-in chat (ADR-0093, ADR-0098) stays the default.
- Owner words: "use or train a small AI model hostable on its own app website"; "it should do its own sentences as the data transfer is 100 GB per month so it should host it".
- Concerns: ADR-0055 (own-site model hosting), ADR-0066 (on-device AI), ADR-0095 (optional downloadable models, `feat/models-1222`), PRIVACY_AND_LICENSES §5, golden rules 6 and 9.

## What was asked, and the first turn
The first brief was an *understanding* model (a pruned multilingual sentence encoder, fine-tuned on course data) as a second opinion after `IntentMatcher`. That work was stopped before any measurement when the goal changed to a model that writes its own sentences. Nothing of it was committed.

## What was built (tools only, kept under `tools/`)
- `tools/content-pipeline/py/llm/prune_qwen.py` cuts the vocabulary of the ONNX export of Qwen3.5 (embedding rows, the tied output layer, tokenizer vocabulary and merges, config ids). The model then cannot even produce a removed token.
- `tools/content-pipeline/llm-eval/` (`scenarios.json`, `chat-eval.mjs`, `analyze.py`, `browser-bench.mjs`): 14 scenes x 3 levels = 42 scripted three-turn chats per language (typos, missing accents, English words, "I do not understand", nonsense), a fixed short instruction, greedy decoding; rule checks (script, language words, ends with a question, length) over the raw replies.
- `tools/scripts/split-guide-model.mjs`: cuts a model folder into parts of at most 50 MB with a manifest of sizes and SHA-256 (works; the app side was not built because nothing passed).

## Base and licence (read on 22 Dec 2026)
`onnx-community/Qwen3.5-0.8B-ONNX` (front matter `license: apache-2.0`) and its base `Qwen/Qwen3.5-0.8B` (apache-2.0). `Qwen/Qwen3.5-2B` (apache-2.0; its ONNX card names no licence, see ADR-0095). Not used: Qwen3-0.6B and Qwen2.5 (failed the earlier tests), LFM3 and Gemma (licence). No output of a commercial AI service was used as data.

## Measurements
| Item | Result |
|---|---|
| 0.8B q4, untouched (decoder 485 MB + embeddings 163 MB) | 648 MB |
| 0.8B q4, vocabulary 248,320 -> 18,121 | **348 MB** (vision tower never shipped; embeddings and output layer are each 33 MB lighter than a 70k vocabulary would need; q4f16 would be about 320 MB, not built) |
| 2B q4, untouched | 1,535 MB. Pruned to 70k tokens about 1.07 GB, to 18k about 0.93 GB (computed from the layer sizes, not built) |
| Speed in Node on the CPU (2 threads, machine otherwise quiet) | 0.8B 6.1 tokens/s, 2B 3.1 tokens/s. Under heavy load the same 0.8B run gave 1.4 tokens/s. **Not measured in a browser or on a phone** |
| Training step (Qwen-shaped 0.8B, 2 threads, loaded machine) | 2.1 s per 128 tokens (60 tokens/s) |
| Rule-clean replies, 0.8B pruned, 42 chats per language | es 98 %, fr 47 %, ja 56 % |
| Rule-clean replies, 0.8B untouched, first 15 chats | es 93 %, fr 93 %, ja 58 % |
| Rule-clean replies, 2B untouched, first 15 chats | es 96 %, fr 53 %, ja 40 % |
The rule checks only look at script, English words, a closing question and length. They say nothing about whether the sentence is right. **Reading the raw replies (I am not a native checker):**
- 0.8B pruned: wrong or odd in roughly half the replies, and pruning did damage: 0 of 135 replies equal the untouched model's, and the pruned one produces broken words ("Anna" -> "Annana", "Barce loña", "petit-déjournement"), a stray Chinese character in French, and repeated Japanese boilerplate. 18,121 tokens was too few (the model needs the pieces of rarer words and names).
- 0.8B untouched: mixes "tu" and "vous", answers next to the question, wrong facts ("Tu as beaucoup d'amis" after "deux frères et une soeur").
- 2B untouched: clearly better French and Spanish, but still in a large share of replies it answers a different question, miscounts ("tienes tres hermanos en total"), invents course facts (prices, stations, opening hours: "Il coûte 3 euros", "東京駅", "7:00 AM"), gives odd corrections, or fails to ask a question (Japanese). By my reading a third to a half of the replies have a clear fault in every language. The bar was "wrong in more than about 1 of 20 replies is not good enough to switch on by default".

## Training: skipped, with numbers
Training needs (a) training pairs from an open teacher and (b) a LoRA step and an export of the merged weights into the same ONNX graph. (a) Qwen3.5-2B writes about 3 tokens per second on this machine: about 3,000 filtered replies of 35 tokens take roughly 10 hours of generation (the budget was 6 hours for everything). (b) 60 tokens per second of training gives about 0.9 million tokens in 6 hours, enough for a few thousand short samples, but re-quantising merged LoRA weights into the exact MatMulNBits layout of the hybrid (Gated DeltaNet) graph has no tested route here. The two together do not fit, and a small fine-tune would not remove invented facts or wrong counts. Training was not attempted.

## Decision
1. **Ship nothing; the built-in chat stays the default.** No model entry, no download, no catalogue change, no code in `core`, `providers` or the app (the output filter and manifest helper written on the way were reverted again: commits `41410f9`, `d903da4`, `3df8dfb`).
2. **Next best step, only if the owner wants a self-writing guide anyway:** the 2B model, pruned gently (about 70,000 tokens) and re-judged token by token against the untouched one, hosted as ADR-0095 does it but from our own site in parts of at most 50 MB (about 1.1 GB, so about 90 full downloads per 100 GB of monthly traffic; the 0.8B at 348 MB would be about 280). Even then it would stay an optional download labelled "may be wrong", used with an output filter (wrong script or language, links, length, repeats) falling back to built-in lines, and it must be judged by a native speaker first.
3. **Hosting of self-made weights:** they have no public pinned source; weights must not go into git. If this is ever done: publish the pruned model in a Hugging Face repository owned by the owner (Apache-2.0, modified-work notice), pin revision and SHA-256 in the deploy script like `speech:fetch`, and let the deploy run `split-guide-model.mjs` into `packs-dist/llm/<id>/`.

## Limits
- One scripted set of 42 chats per language and one reader (me, not a native speaker); the untouched 0.8B and the 2B were judged on the first 15 chats per language only.
- Greedy decoding with a repetition penalty of 1.1; other settings might change details but not the picture.
- Browser load time, memory and phone speed were not measured because no candidate passed.
