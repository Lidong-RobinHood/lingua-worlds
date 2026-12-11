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

Input: the pack's texts (content/pd/retellings.json sentences, content/floor/{natural,culture,scenes}.json,
content/seed/contexts.json; held-out sentences too, for furigana and lookup inside lessons, ADR-0052 — the reader
list still leaves them out), and the other lines a lesson shows: unit examples (content/seed/units.json
`examplePattern`), memory-hook anchors and theme titles (content/hooks/*.json).
Output: packages/packs/<pack>/content/lookup/tokens.json =
  {textOrSentenceId: [[surface, lemma?, reading?, surfaceReading?, parts?], ...]}.
`lemma` is "" when it equals the surface; `reading` (hiragana, of the lemma) is present only when the lemma has a
kanji. ADR-0052: `surfaceReading` (hiragana of the word as written) is present when the surface has a kanji and reads
differently from `reading` (inflected words) — the pack aligns it over the kanji as furigana; `parts` describes an
inflected group for the word sheet: "piece/base/form|piece/base|…" (first piece = the head; `form` is a short code of
the UniDic conjugation form; `base` the kana dictionary form of an auxiliary).
Second output (build input for `pnpm content:glossary`, not shipped): tools/content-pipeline/generated/<pack>/token-pos.json
= {lemma: posCode} from the UniDic part of speech of each tap word's head.
Punctuation is not a tap word and is omitted; the app finds each surface in order in the text.

Pinned readings (ADR-0052): UniDic picks the formal reading for a few very common words (私 → わたくし, 日本 →
にっぽん, 明日 → あす/みょうにち, 今日 → こんにち). PINNED replaces them with the everyday reading that textbooks
teach; 何 reads なん before t/d/n sounds and counters, else なに. A short editorial list, not generated readings.
ADR-0052 addendum (4 Dec 2026): 塵 → ちり is pinned too, and お供する → おともする as a whole word (WORD_PINNED); a listed native noun that closes a
Sino-Japanese compound joins it with its voiced reading (COMPOUND_TAIL: 最終日 さいしゅうび); お/ご + verb stem used as
a noun is its own dictionary form (お願い, not お願う). Learner check (7 Dec 2026): 宝物 → たからもの (PINNED) and
茶畑 joined as one word ちゃばたけ (JOINED).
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
# 塵 written in kanji is ちり (塵も積もれば山となる; ごみ is written in kana).
# 宝物 in folk tales is たからもの (ほうもつ = temple treasures; learner check 7 Dec 2026).
PINNED = {"私": "わたし", "日本": "にほん", "明日": "あした", "今日": "きょう", "塵": "ちり", "宝物": "たからもの"}
# whole tap words UniDic reads as another word: お供する is お + 供 (とも) + する, not 供する (きょうする, "to offer")
WORD_PINNED = {"お供する": ("おきょう", "おとも")}
# A native noun that closes a Sino-Japanese compound takes its voiced reading there (最終日 さいしゅうび, 誕生日
# たんじょうび, 月曜日 げつようび); UniDic short units keep the free-standing reading (ひ) and mark the word as one
# whose first sound alternates (iType "ヒ混合"). Such a noun joins the compound as one tap word with the voiced
# reading. Editorial list (ADR-0052 addendum), kept to cases where the voiced reading is the only one.
COMPOUND_TAIL = {"日": ("ひ", "び")}
# Compounds UniDic short units split that are one word in a dictionary: the second unit joins the first with the
# listed reading (茶畑 ちゃばたけ, not 茶 ちゃ + 畑 はたけ; learner check 7 Dec 2026; 錦市場 にしきいちば, the place name,
# not 市場 しじょう, ADR-0062). Editorial list, ADR-0052 addendum.
JOINED = {"茶畑": "ばたけ", "錦市場": "いちば"}
NAN_NEXT = re.compile(r"^[たちつてとだぢづでどなにぬねの]")
# UniDic conjugation form (cForm prefix) → short code for the word sheet (the pack explains it)
CFORM = {"連用形": "i", "未然形": "a", "仮定形": "ba", "命令形": "imp", "意志推量形": "vol"}
TE_AUX = {"いる", "ある", "おる", "くる", "いく", "ゆく", "しまう", "みる", "おく", "あげる", "くれる", "もらう", "いただく", "くださる", "やる", "みせる"}


def hira(s: str) -> str:
    return "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in s)


def feat(w, name):
    v = getattr(w.feature, name, None)
    return v if v and v != "*" else None


def pos_code(w) -> str:
    """Short part-of-speech code of a tap word's head (the pack turns it into a label)."""
    pos1, pos2, ctype = w.feature.pos1, w.feature.pos2, feat(w, "cType") or ""
    if pos1 == "動詞":
        if "一段" in ctype:
            return "v1"
        if "五段" in ctype:
            return "v5"
        return "vi"
    if pos1 == "名詞":
        return {"固有名詞": "name", "数詞": "num"}.get(pos2, "n")
    return {"代名詞": "pron", "形容詞": "adj-i", "形状詞": "adj-na", "副詞": "adv", "助詞": "prt", "助動詞": "aux", "接続詞": "conj", "感動詞": "intj", "連体詞": "adn", "接頭辞": "pref", "接尾辞": "suf"}.get(pos1, "")


def kana_of(t, nxt, voiced=None) -> str:
    """Reading of one short unit as written (hiragana), with the pinned everyday readings."""
    if voiced and id(t) in voiced:
        return voiced[id(t)]
    if t.surface in PINNED:
        return PINNED[t.surface]
    if t.surface == "何":
        return "なん" if nxt is None or nxt.feature.pos1 in ("接尾辞",) or nxt.feature.pos2 in ("数詞",) or NAN_NEXT.match(hira(feat(nxt, "kana") or nxt.surface)) else "なに"
    return hira(feat(t, "kana") or t.surface)


def compound_tail(prev, w) -> bool:
    """`w` is a listed native noun (free-standing reading chosen, alternating first sound) right after a Sino-Japanese common noun."""
    tail = COMPOUND_TAIL.get(w.surface)
    if tail is None or prev is None:
        return False
    if hira(feat(w, "kana") or "") != tail[0] or "混合" not in (feat(w, "iType") or ""):
        return False
    return prev.feature.pos1 == "名詞" and prev.feature.pos2 == "普通名詞" and feat(prev, "goshu") == "漢"


def form_code(t) -> str:
    cf = feat(t, "cForm") or ""
    return next((v for k, v in CFORM.items() if cf.startswith(k)), "")


def words(tagger, text: str):
    """UniDic short units → tap words (list of dicts with surface, lemma, reading, sreading, parts, pos)."""
    groups = []  # each: {"toks": [...], "head": tok or None, "te": bool}
    prev_prefix = False
    units = list(tagger(text))
    nxt_of = {id(a): b for a, b in zip(units, units[1:])}
    voiced = {}  # id(short unit) → reading inside a compound (COMPOUND_TAIL)
    prev = None
    for w in units:
        pos1, pos2 = w.feature.pos1, w.feature.pos2
        # a long-vowel mark UniDic splits off as a symbol (dialect でーれー) belongs to the word before it
        if pos1 in PUNCT_POS and prev is not None and groups and groups[-1] is not None and set(w.surface) <= {"ー", "～", "〜"}:
            groups[-1]["toks"].append(w)
            prev = w
            continue
        if pos1 in PUNCT_POS:
            prev_prefix = False
            prev = None
            groups.append(None)
            continue
        g = groups[-1] if groups else None
        head = g["head"] if g else None
        attach = False
        if g is not None:
            if prev_prefix:
                attach = True
            elif len(g["toks"]) == 1 and prev is g["toks"][0] and prev.surface + w.surface in JOINED:
                attach = True
                voiced[id(w)] = JOINED[prev.surface + w.surface]
            elif compound_tail(prev, w) and head is not None and head.feature.pos1 == "名詞":
                attach = True
                voiced[id(w)] = COMPOUND_TAIL[w.surface][1]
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
        prev = w
    out = []
    for g in groups:
        if g is None:
            continue
        toks, head = g["toks"], g["head"]
        surface = "".join(t.surface for t in toks)
        sreading = "".join(kana_of(t, nxt_of.get(id(t)), voiced) for t in toks)
        parts = None
        pos = pos_code(head) if head is not None else ""
        # お/ご + a verb stem with nothing after it is a noun in use (お願い, お知らせ, お送り): the word is its own
        # dictionary form (UniDic alone would give お願う, お知る)
        nominal = head is not None and head.feature.pos1 == "動詞" and toks[0].feature.pos1 == "接頭辞" and (feat(toks[-1], "cForm") or "").startswith("連用形") and all(t.feature.pos1 != "助詞" for t in toks)
        if nominal:
            lemma, reading, pos = surface, sreading, "n"
        elif head is not None and head.feature.pos1 in INFLECTING:
            pre = toks[: toks.index(head)]
            base = feat(head, "orthBase") or head.surface
            lemma = "".join(t.surface for t in pre) + base
            reading = "".join(kana_of(t, nxt_of.get(id(t)), voiced) for t in pre) + hira(feat(head, "kanaBase") or base)
            post = toks[toks.index(head) + 1 :]
            if post or lemma != surface:
                head_piece = "".join(t.surface for t in pre) + head.surface
                parts = "|".join([f"{head_piece}//{form_code(head)}".rstrip("/")] + [f"{t.surface}/{hira(feat(t, 'kanaBase') or t.surface)}/{form_code(t)}".rstrip("/") for t in post])
        else:
            lemma = surface
            reading = sreading
            # UniDic short units do not apply numeral + counter sound changes (一本 → イチ+ポン, 三匹 → サン+ヒキ):
            # no reading rather than a wrong one
            if len(toks) > 1 and any(t.feature.pos2 == "数詞" for t in toks):
                reading = None
        if lemma in WORD_PINNED and reading:
            reading, sreading = (x.replace(*WORD_PINNED[lemma]) for x in (reading, sreading))
        if not (reading and KANJI.search(lemma)):
            reading = None
        out.append({"surface": surface, "lemma": lemma, "reading": reading, "sreading": sreading if reading and KANJI.search(surface) and sreading != reading else None, "parts": parts, "pos": pos})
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
        out += [(c["id"], c["text"]) for c in json.loads(p.read_text("utf8"))]
    # other target-language lines a lesson shows (ADR-0052 addendum): a unit's own example on the new-item card,
    # memory-hook anchors, theme titles. The app finds them by their text, so the key only has to be unique.
    p = d / "seed" / "units.json"
    if p.exists():
        for u in json.loads(p.read_text("utf8")):
            ex = ((u.get("json") or {}).get("record") or {}).get("examplePattern")
            if isinstance(ex, str) and ex.strip():
                out.append((u["id"] + "#example", ex.strip()))
    p = d / "hooks" / "hooks.json"
    if p.exists():
        out += [(h["id"] + "#tl", h["tl"]) for h in json.loads(p.read_text("utf8")) if h.get("tl")]
    p = d / "hooks" / "themes.json"
    if p.exists():
        out += [(t["id"] + "#title", t["title"]["text"]) for t in json.loads(p.read_text("utf8")).get("themes", [])]
    # ADR-0058 Library corner: article titles, sentences (by id) and open questions with their possible answers;
    # media-card phrases (found by their text)
    p = d / "corner" / "corner.json"
    if p.exists():
        c = json.loads(p.read_text("utf8"))
        for a in c.get("articles", []):
            out.append((a["id"] + "#title", a["title"]["text"]))
            out += [(s["id"], s["text"]) for para in a["paragraphs"] for s in para]
            for q in a.get("questions", []):
                out += [(q["id"] + "#prompt", q["prompt"]["text"]), (q["id"] + "#answer", q["answer"]["text"])]
        for m in c.get("media", []):
            out += [(f"{m['id']}#phrase{i + 1}", ph["text"]) for i, ph in enumerate(m.get("phrases", []))]
    # ADR-0062 story red thread: the journal's title, each chapter's goal, clue and scene lines (same ids as the app's
    # plot scenes: <chapterId>#goal, #clue, #start<n>, #end<n>; <threadId>#title)
    p = d / "journey" / "plot.json"
    if p.exists():
        plot = json.loads(p.read_text("utf8"))
        out.append(("plot#title", plot["title"]["text"]))
        threads = plot.get("threads", [])
        out += [(t["id"] + "#title", t["title"]["text"]) for t in threads]
        for ch in plot["chapters"] + [c for t in threads for c in t["chapters"]]:
            out += [(ch["id"] + "#goal", ch["goal"]["text"]), (ch["id"] + "#clue", ch["clue"]["text"])]
            for part in ("start", "end"):
                out += [(f"{ch['id']}#{part}{i + 1}", x["text"]) for i, x in enumerate(ch.get(part, []))]
    return out


def main():
    pack = sys.argv[1] if len(sys.argv) > 1 else ""
    if not (ROOT / "packages" / "packs" / pack).is_dir():
        sys.exit(f"unknown pack {pack!r}")
    tagger = fugashi.Tagger()
    res = {}
    pos = {}
    for tid, text in reader_texts(pack):
        toks = []
        at_ = 0
        for w in words(tagger, text):
            at = text.find(w["surface"], at_)
            if at < 0:
                sys.exit(f"{tid}: surface {w['surface']!r} not found after {at_}")
            at_ = at + len(w["surface"])
            row = [w["surface"], "" if w["lemma"] == w["surface"] else w["lemma"], w["reading"] or "", w["sreading"] or "", w["parts"] or ""]
            while len(row) > 1 and row[-1] == "":
                row.pop()
            toks.append(row)
            if w["pos"]:
                pos.setdefault(w["lemma"], {}).setdefault(w["pos"], 0)
                pos[w["lemma"]][w["pos"]] += 1
        res[tid] = toks
    out = ROOT / "packages" / "packs" / pack / "content" / "lookup" / "tokens.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    body = "{\n" + ",\n".join(f"{json.dumps(k, ensure_ascii=False)}:{json.dumps(v, ensure_ascii=False, separators=(',', ':'))}" for k, v in res.items()) + "\n}\n"
    out.write_text(body, "utf8")
    gen = ROOT / "tools" / "content-pipeline" / "generated" / pack / "token-pos.json"
    gen.write_text(json.dumps({k: max(v, key=v.get) for k, v in sorted(pos.items())}, ensure_ascii=False, separators=(",", ":")) + "\n", "utf8")
    print(f"{pack}: {len(res)} texts, {sum(len(v) for v in res.values())} words → {out.relative_to(ROOT)} ({len(body.encode()) // 1024} KB)")


if __name__ == "__main__":
    main()
