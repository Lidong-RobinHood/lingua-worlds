"""Prunes the vocabulary of onnx-community/Qwen3.5-0.8B-ONNX (Apache-2.0) for a text-only chat guide (ADR-0099).

Usage: prune_qwen.py SRC_DIR OUT_DIR [--top N] [--minc M]  (M = a corpus token must occur at least M times)
SRC_DIR holds config.json, generation_config.json, tokenizer.json, tokenizer_config.json, onnx/embed_tokens_q4.onnx(+_data),
onnx/decoder_model_merged_q4.onnx(+_data). The vision encoder is not read (it is a separate file; a text chat never loads it).
Keeps: all special tokens, the first N ids of the BPE vocabulary (the most frequent merges, incl. the 256 byte tokens), every
token the tokenizer produces on the course texts (es, fr, ja with en/de/zh glosses) and dialogues, and the merge ancestors of
all of them. The embedding table and the (tied) lm_head rows are cut to the kept ids, so the model cannot even produce a
removed token. Writes a model folder transformers.js / onnxruntime can load with dtype q4.
"""
import json
import shutil
import sys
from pathlib import Path

import numpy as np
import onnx
from onnx import TensorProto, numpy_helper
from tokenizers import Tokenizer

REPO = Path(__file__).resolve().parents[4]
PACKS = REPO / "packages" / "packs"
LANGS = ["es", "fr", "ja"]


def corpus():
    for lang in LANGS:
        for r in json.loads((PACKS / lang / "content" / "seed" / "contexts.json").read_text("utf-8")):
            yield r["text"]
            yield from (v for v in r.get("gloss", {}).values() if v)
        for d in json.loads((PACKS / lang / "content" / "dialogue" / "dialogues.json").read_text("utf-8"))["dialogues"]:
            for n in d["nodes"]:
                yield n["partner"]["text"]
                yield n["again"]["text"]
                for it in n["intents"]:
                    yield from it["accepts"]
                    yield from it["meaning"].values()


def main() -> None:
    src, out = Path(sys.argv[1]), Path(sys.argv[2])
    top = int(sys.argv[sys.argv.index("--top") + 1]) if "--top" in sys.argv else 12000
    (out / "onnx").mkdir(parents=True, exist_ok=True)
    tok = json.loads((src / "tokenizer.json").read_text("utf-8"))
    vocab: dict[str, int] = tok["model"]["vocab"]
    merges = [tuple(m) if isinstance(m, list) else tuple(m.split(" ")) for m in tok["model"]["merges"]]
    added = tok["added_tokens"]
    ref = Tokenizer.from_file(str(src / "tokenizer.json"))
    from collections import Counter

    minc = int(sys.argv[sys.argv.index("--minc") + 1]) if "--minc" in sys.argv else 3
    cnt: Counter = Counter()
    n = 0
    for t in corpus():
        cnt.update(ref.encode(t).ids)
        n += 1
    used = {i for i, c in cnt.items() if c >= minc}
    keep = {a["id"] for a in added} | {i for i in range(len(vocab)) if i < top} | {i for i in used if i < len(vocab)}
    id2tok = {i: t for t, i in vocab.items()}
    produced = {}  # token -> list of (a, b)
    for a, b in merges:
        produced.setdefault(a + b, []).append((a, b))
    stack = [id2tok[i] for i in keep if i in id2tok]
    seen = set()
    while stack:
        t = stack.pop()
        if t in seen:
            continue
        seen.add(t)
        for a, b in produced.get(t, []):
            stack += [a, b]
    keep |= {vocab[t] for t in seen if t in vocab}
    kept = sorted(keep)
    new_id = {old: i for i, old in enumerate(kept)}
    new_vocab = {id2tok[o]: new_id[o] for o in kept if o in id2tok}
    kept_tokens = set(new_vocab)
    new_merges = [[a, b] for a, b in merges if a in kept_tokens and b in kept_tokens and a + b in kept_tokens]
    tok["model"]["vocab"] = new_vocab
    tok["model"]["merges"] = new_merges
    for a in added:
        a["id"] = new_id[a["id"]]
    (out / "tokenizer.json").write_text(json.dumps(tok, ensure_ascii=False), "utf-8")
    shutil.copy(src / "tokenizer_config.json", out / "tokenizer_config.json")
    cfg = json.loads((src / "config.json").read_text("utf-8"))
    cfg["text_config"]["vocab_size"] = len(kept)
    # text only: the vision tower files are never shipped; the config block stays because transformers.js reads it
    old_eos = cfg["text_config"].get("eos_token_id")
    if isinstance(old_eos, int) and old_eos in new_id:
        cfg["text_config"]["eos_token_id"] = new_id[old_eos]
    (out / "config.json").write_text(json.dumps(cfg, indent=1), "utf-8")
    gen = json.loads((src / "generation_config.json").read_text("utf-8"))
    for k in ("bos_token_id", "pad_token_id"):
        if gen.get(k) in new_id:
            gen[k] = new_id[gen[k]]
    gen["eos_token_id"] = [new_id[i] for i in gen["eos_token_id"]]
    (out / "generation_config.json").write_text(json.dumps(gen, indent=1), "utf-8")
    rows = np.array(kept, dtype=np.int64)
    rows_ok = rows[rows < 248320]

    def cut(model_path: Path, dest: Path, names: dict[str, str]):
        m = onnx.load(str(model_path), load_external_data=True)
        for init in m.graph.initializer:
            if init.name in names:
                a = numpy_helper.to_array(init)
                b = np.ascontiguousarray(a[rows_ok])
                init.CopyFrom(numpy_helper.from_array(b, init.name))
        for node in m.graph.node:
            if node.op_type == "MatMulNBits" and any(i in names for i in node.input):
                for at in node.attribute:
                    if at.name == "N":
                        at.i = len(rows_ok)
        for vi in list(m.graph.output) + list(m.graph.value_info):
            for d in vi.type.tensor_type.shape.dim:
                if d.dim_value == 248320:
                    d.dim_value = len(kept)
        data = dest.name + "_data"
        for p in (dest, dest.parent / data):
            p.unlink(missing_ok=True)
        onnx.save(m, str(dest), save_as_external_data=True, all_tensors_to_one_file=True, location=data, size_threshold=1024)

    cut(src / "onnx" / "embed_tokens_q4.onnx", out / "onnx" / "embed_tokens_q4.onnx", {"model_embed_tokens_weight_quant", "model_embed_tokens_weight_scales", "model_embed_tokens_weight_zp"})
    cut(src / "onnx" / "decoder_model_merged_q4.onnx", out / "onnx" / "decoder_model_merged_q4.onnx", {"lm_head_MatMul_weight_quant", "lm_head_MatMul_weight_scales", "lm_head_MatMul_weight_zp"})
    print(json.dumps({"texts": n, "original_vocab": len(vocab) + len(added), "kept": len(kept), "merges": len(new_merges)}))


if __name__ == "__main__":
    main()
