# /// script
# requires-python = ">=3.11"
# dependencies = ["fugashi==1.5.2", "unidic-lite==1.0.8"]
# ///
"""`uv run py/tokenise_ja.py <pack>` (LANGUAGE_PACK_SPEC §3.1 "pre-tokenised at build time", ADR-0051).

Tokenises every reader text of a Japanese-script pack with fugashi + UniDic (unidic-lite 1.0.8 = UniDic 2.1.2,
BSD-3; the dictionary is a build tool and is not shipped, only the derived surface/lemma/reading per word). UniDic
short units are grouped into tap words: a prefix joins the next word, a suffix the previous one, and a verb or
adjective keeps its auxiliaries, connective て/で and a following auxiliary verb (流れてきました → lemma 流れる).
Readings come from UniDic only, never from an LLM (LANGUAGE_PACK_SPEC §3.1); a numeral + counter group gets no
reading, because UniDic short units do not apply the counter sound changes (一本 would read いちぽん).

Input: the pack's reader texts (content/pd/retellings.json sentences, content/floor/{natural,culture,scenes}.json,
content/seed/contexts.json without held-out sentences).
Output: packages/packs/<pack>/content/lookup/tokens.json = {textOrSentenceId: [[surface, lemma?, reading?], ...]}.
`lemma` is "" when it equals the surface; `reading` (hiragana) is present only when the lemma has a kanji.
Punctuation is not a tap word and is omitted; the app finds each surface in order in the text.
"""
import json
import re
import sys
from pathlib import Path

import fugashi

ROOT = Path(__file__).resolve().parents[3]
KANJI = re.compile(r"[㐀-鿿々]")
PUNCT_POS = {"補助記号", "空白"}
INFLECTING = {"動詞", "形容詞"}
TE = {"て", "で"}
# auxiliary verbs that join a て-form (〜ている, 〜てしまう …); other 非自立可能 verbs (切る in 読み切る) stay separate words
TE_AUX = {"いる", "ある", "おる", "くる", "いく", "ゆく", "しまう", "みる", "おく", "あげる", "くれる", "もらう", "いただく", "くださる", "やる", "みせる"}


def hira(s: str) -> str:
    return "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in s)


def feat(w, name):
    v = getattr(w.feature, name, None)
    return v if v and v != "*" else None


def words(tagger, text: str):
    """UniDic short units → tap words (list of dicts with surface, lemma, reading)."""
    groups = []  # each: {"toks": [...], "head": tok or None, "te": bool}
    prev_prefix = False
    for w in tagger(text):
        pos1, pos2 = w.feature.pos1, w.feature.pos2
        if pos1 in PUNCT_POS:
            prev_prefix = False
            groups.append(None)
            continue
        g = groups[-1] if groups else None
        head = g["head"] if g else None
        attach = False
        if g is not None:
            if prev_prefix:
                attach = True
            elif pos1 == "接尾辞" and head is not None:
                attach = True
            elif head is not None and head.feature.pos1 in INFLECTING:
                if pos1 == "助動詞":
                    attach = True
                elif pos1 == "助詞" and pos2 == "接続助詞" and w.surface in TE:
                    attach = True
                elif pos1 in INFLECTING and pos2 == "非自立可能" and g["te"] and hira(feat(w, "kanaBase") or "") in TE_AUX:
                    attach = True
        if attach:
            g["toks"].append(w)
            if g["head"] is None and pos1 != "接頭辞":
                g["head"] = w
            g["te"] = pos1 == "助詞" and w.surface in TE
        else:
            groups.append({"toks": [w], "head": None if pos1 == "接頭辞" else w, "te": False})
        prev_prefix = pos1 == "接頭辞"
    out = []
    for g in groups:
        if g is None:
            continue
        toks, head = g["toks"], g["head"]
        surface = "".join(t.surface for t in toks)
        if head is not None and head.feature.pos1 in INFLECTING:
            pre = toks[: toks.index(head)]
            base = feat(head, "orthBase") or head.surface
            lemma = "".join(t.surface for t in pre) + base
            reading = hira("".join(feat(t, "kana") or t.surface for t in pre) + (feat(head, "kanaBase") or base))
        else:
            lemma = surface
            reading = hira("".join(feat(t, "kana") or t.surface for t in toks))
            # UniDic short units do not apply numeral + counter sound changes (一本 → イチ+ポン, 三匹 → サン+ヒキ):
            # no reading rather than a wrong one
            if len(toks) > 1 and any(t.feature.pos2 == "数詞" for t in toks):
                reading = None
        out.append({"surface": surface, "lemma": lemma, "reading": reading if reading and KANJI.search(lemma) else None})
    return out


def reader_texts(pack: str):
    d = ROOT / "packages" / "packs" / pack / "content"
    out = []
    pd = d / "pd" / "retellings.json"
    if pd.exists():
        for t in json.loads(pd.read_text("utf8")):
            out.append((t["id"] + "#title", t["title"]["text"]))
            out += [(s["id"], s["text"]) for s in t["sentences"]]
    for f in ("natural", "culture", "scenes"):
        p = d / "floor" / f"{f}.json"
        if p.exists():
            out += [(x["id"], x["text"]) for x in json.loads(p.read_text("utf8"))]
    p = d / "seed" / "contexts.json"
    if p.exists():
        out += [(c["id"], c["text"]) for c in json.loads(p.read_text("utf8")) if not c.get("heldOut")]
    return out


def main():
    pack = sys.argv[1] if len(sys.argv) > 1 else ""
    if not (ROOT / "packages" / "packs" / pack).is_dir():
        sys.exit(f"unknown pack {pack!r}")
    tagger = fugashi.Tagger()
    res = {}
    for tid, text in reader_texts(pack):
        toks = []
        pos = 0
        for w in words(tagger, text):
            at = text.find(w["surface"], pos)
            if at < 0:
                sys.exit(f"{tid}: surface {w['surface']!r} not found after {pos}")
            pos = at + len(w["surface"])
            row = [w["surface"], "" if w["lemma"] == w["surface"] else w["lemma"]]
            if w["reading"]:
                row.append(w["reading"])
            elif row[1] == "":
                row.pop()
            toks.append(row)
        res[tid] = toks
    out = ROOT / "packages" / "packs" / pack / "content" / "lookup" / "tokens.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    body = "{\n" + ",\n".join(f"{json.dumps(k, ensure_ascii=False)}:{json.dumps(v, ensure_ascii=False, separators=(',', ':'))}" for k, v in res.items()) + "\n}\n"
    out.write_text(body, "utf8")
    print(f"{pack}: {len(res)} texts, {sum(len(v) for v in res.values())} words → {out.relative_to(ROOT)} ({len(body.encode()) // 1024} KB)")


if __name__ == "__main__":
    main()
