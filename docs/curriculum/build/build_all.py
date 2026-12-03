"""Assemble all packs: graph fixes (logged), clusters + continuity, spirals, manifests, JSON output.

Run:  python3 build/build_all.py   (from /home/claude/spec/curriculum)
"""
import re, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from common import *
import build_shared, build_ja, build_fr, build_es, teach, build_lexicon
from ja_prereq_pass import PASS as JA_PREREQ_PASS
from continuity_reasons import REASONS
from categories import CATEGORIES, MAP as CAT_MAP, categories_for

LOG = []

def log(lang, kind, item, detail):
    LOG.append({"lang": lang, "fix": kind, "item": item, "detail": detail})

def graph_nodes(p):
    return {x["id"]: x for x in p["items"] + p["script"] + p["pron"]}

def ancestors(nodes, nid, seen=None):
    seen = set() if seen is None else seen
    for q in nodes[nid]["prereqs"]:
        if q not in seen:
            seen.add(q); ancestors(nodes, q, seen)
    return seen

def fix_graph(lang, p):
    nodes = graph_nodes(p)
    # 1. spiralOf must also be a prerequisite (W15 4.3, W16 6.3, W17 A.4 all state this)
    for n in nodes.values():
        sp = n.get("spiralOf")
        if sp and sp not in n["prereqs"]:
            n["prereqs"].append(sp)
            log(lang, "spiralOf-added-to-prereqs", n["id"], sp)
    # 2. casual/formal variant needs the base variant as an ancestor (production gate, W18 2.2 rule 1)
    for vg in p["vg"]:
        base = [m["itemId"] for m in vg["members"] if m["base"]][0]
        for m in vg["members"]:
            if m["base"]:
                continue
            if base not in ancestors(nodes, m["itemId"]):
                nodes[m["itemId"]]["prereqs"].append(base)
                log(lang, "variant-base-added-to-prereqs", m["itemId"], base)
    # 3. difficulty monotonicity: raise an item to the max of its prereqs (propagates)
    changed = True
    while changed:
        changed = False
        for n in nodes.values():
            m = max([nodes[q]["difficulty"] for q in n["prereqs"]] + [0])
            if n["difficulty"] < m:
                log(lang, "difficulty-raised", n["id"], f"{n['difficulty']} -> {m} (max prereq)")
                n["difficulty"] = m; changed = True
    for n in nodes.values():  # keep derived CEFR label consistent with d
        for fl in n.get("frameworkLabels", []):
            if fl["framework"] == "CEFR":
                fl["label"] = label_of(n["difficulty"])
            if fl["framework"] in ("DELF_DALF", "DELE"):
                fl["label"] = main_label(n["difficulty"])
        n["prereqs"] = list(dict.fromkeys(n["prereqs"]))

def clusters_continuity(lang, p):
    out = []
    for c in p["clusters"]:
        mem = sorted([i for i in p["items"] if i["clusterId"] == c["id"]], key=lambda i: (i["difficulty"], i["id"]))
        bands = {lab: [i["id"] for i in mem if lo <= i["difficulty"] <= hi] for lab, lo, hi in CONTINUITY}
        missing = [b for b, v in bands.items() if not v]
        flags = []
        for b in missing:
            r = REASONS.get(lang, {}).get(c["code"], {}).get(b)
            flags.append({"band": b, "kind": r[0] if r else "UNFLAGGED", "reason": r[1] if r else ""})
        c.update({"itemCount": len(mem), "difficultySpan": [mem[0]["difficulty"], mem[-1]["difficulty"]] if mem else None,
                  "bands": bands, "thread": [i["id"] for i in mem],
                  "continuity": {"status": "continuous" if not missing else "flagged", "missingBands": missing, "flags": flags}})
        out.append(c)
    return out

CURATED = {
    "ja": ("W15_japanese_foundation.md", "### 4.3", "### 4.4", r"GF\d{3}|G\d{3}(?:-G\d{3})?"),
    "fr": ("W16_french_foundation.md", "### 7.1", "### 7.2", r"FF\d{3}|(?:PT|FU|SJ|CD|PR|RL|PS|PP|NM|CN|DR|MR|NG|GR|RG|AR|PV|AJ|SX|OR|MD)\d{2}"),
    "es": ("W17_spanish.md", "#### 3.2.2", "### 3.3", r"ES\d{3}"),
}

def expand(tok):
    # W15 §4.3 link column names whole W9 blocks as ranges (e.g. C22 G272-G285); those blocks are not
    # passes of the one chain, so ranges are not expanded (the derived threads carry the exact links).
    if re.match(r"G\d{3}-G\d{3}", tok):
        return []
    return [tok]

def spirals(lang, p):
    nodes = {i["id"]: i for i in p["items"]}
    pre = {"ja": "ja.gram.", "fr": "fr.gram.", "es": "es.gram."}[lang]
    threads = []
    f, a, b, pat = CURATED[lang]
    lines = read(f)
    s = next(i for i, l in enumerate(lines) if l.startswith(a))
    e = next(i for i, l in enumerate(lines) if i > s and l.startswith(b))
    k = 0
    for ln in lines[s:e]:
        if not ln.startswith("| ") or ln.startswith("| chain") or ln.startswith("| thread") or ln.startswith("| Chain") or ln.startswith("|---"):
            continue
        c = cells(ln)
        toks = []
        for t in re.findall(pat, " ".join(c[1:])):
            toks += expand(t)
        ids = [pre + t for t in dict.fromkeys(toks) if pre + t in nodes]
        if len(ids) < 2:
            continue
        k += 1
        ids.sort(key=lambda x: (nodes[x]["difficulty"], x))
        threads.append({"id": f"{lang}.spiral.S{k:02d}", "lang": lang, "name": c[0], "origin": f"curated:{f} {a[4:]}",
                        "passes": [{"itemId": x, "difficulty": nodes[x]["difficulty"], "label": label_of(nodes[x]["difficulty"])} for x in ids],
                        "span": [label_of(nodes[ids[0]]["difficulty"]), label_of(nodes[ids[-1]]["difficulty"])],
                        "clusters": sorted({nodes[x]["clusterId"] for x in ids})})
    children = {}
    for i in p["items"]:
        if i["spiralOf"]:
            children.setdefault(i["spiralOf"], []).append(i["id"])
    roots = [x for x in children if not nodes[x]["spiralOf"]]
    k = 0
    for r in sorted(roots, key=lambda x: (nodes[x]["difficulty"], x)):
        stack, seen = [r], []
        while stack:
            x = stack.pop()
            seen.append(x)
            stack += children.get(x, [])
        seen.sort(key=lambda x: (nodes[x]["difficulty"], x))
        k += 1
        threads.append({"id": f"{lang}.spiral.D{k:03d}", "lang": lang, "name": nodes[r]["form"][:70], "origin": "derived:spiralOf-tree",
                        "root": r, "passes": [{"itemId": x, "difficulty": nodes[x]["difficulty"], "label": label_of(nodes[x]["difficulty"]),
                                               "spiralOf": nodes[x]["spiralOf"]} for x in seen],
                        "span": [label_of(nodes[seen[0]]["difficulty"]), label_of(nodes[seen[-1]]["difficulty"])],
                        "clusters": sorted({nodes[x]["clusterId"] for x in seen})})
    return threads

PACK_META = {
    "ja": {"name": "Japanese", "status": "A1-C1 grammar spine (unverified) with ai-drafted teaching fields; ceiling ≈ N1; lexicon slice N2-N1", "sources": ["W15_japanese_foundation.md", "W9_japanese_curriculum.md"],
           "frameworks": ["CEFR", "JLPT", "W9-stage"], "scripts": ["kana", "kanji"], "branchFlags": {"scriptBranch": ["hanzi-native", "kanji-new", "kana-only-for-now"]},
           "transform": "W15 (identity) + W9-derived"},
    "fr": {"name": "French", "status": "A1-B2 grammar spine (unverified) with ai-drafted teaching fields; ceiling ≈ B2 (C1 thin: 16 items); lexicon slice B1-B2", "sources": ["W16_french_foundation.md", "W10_french_curriculum.md"],
           "frameworks": ["CEFR", "DELF_DALF"], "scripts": ["latin"], "branchFlags": {}, "transform": "W16"},
    "es": {"name": "Spanish (Castilian; LatAm recognition)", "status": "pilot pack; ceiling ≈ B1; A1-B2 from W17, B2+/C1 skeleton (11 proposed patch items); ai-drafted teaching fields; lexicon slice A1-A2", "sources": ["W17_spanish.md"],
           "frameworks": ["CEFR", "DELE"], "scripts": ["latin"], "branchFlags": {"variety": ["es-ES", "es-419"], "frContrastModule": ["off", "on"]}, "transform": "W17"},
}

ITEM_KEYS = ["id", "lang", "kind", "clusterId", "form", "meaning", "glosses", "examplePattern", "exampleTranslation", "commonError", "contrastNote", "confusedWith",
             "priority", "listedLevel", "difficulty", "difficultySource", "prereqs", "spiralOf", "skills", "register", "variety",
             "variantGroup", "cultureRefs", "canDoRefs", "taskTypes", "frameworkLabels", "source", "sources", "verification",
             "overlapWith", "gapRef", "fieldSources"]
TASK_KEYS = ["id", "code", "lang", "name", "coreType", "extension", "format", "perception", "reorder", "mockOnly", "formatNote", "skillsRaw", "modality", "session", "autoGrade", "notes",
             "optional", "gapRef", "sources", "verification"]
VARIETY = {"ja": "ja-JP (Tokyo standard)", "fr": "fr-FR", "es": "es-ES"}
LATIN = {"fr": [("ALPHABET", "Latin alphabet, letter names, spelling aloud", "FF093"), ("DIACRITICS", "Accents and cédille", "FF094"),
                ("PUNCT", "Punctuation and typography (spaces before : ; ? !, guillemets)", "FF097")],
         "es": [("ALPHABET", "Latin alphabet with ñ, ll, rr; letter names", "ES147"), ("DIACRITICS", "Tilde and diéresis", "ES127"),
                ("PUNCT", "Inverted ¿ ¡ and punctuation", "ES130")]}

SHAPES = {
    "bands": ["id", "lang", "legacyIds", "rankFrom", "rankTo", "difficultyWindow", "difficulty", "exitLabel", "approxSize", "coverage", "notes",
              "difficultySource", "prereqs", "spiralOf", "taskTypes", "frameworkLabels", "cultureRefs", "sources", "verification"],
    "lexsets": ["id", "lang", "name", "difficultyWindow", "status", "gapRef", "cultureRefs", "taskTypes", "sources", "verification"],
    "cando": ["id", "lang", "framework", "level", "cefrPivot", "skill", "text", "checkpoint", "difficulty", "difficultySource", "requires", "sources", "verification"],
    "pron": ["id", "lang", "kind", "label", "method", "difficulty", "difficultySource", "prereqs", "spiralOf", "continuesTo", "skills", "taskTypes",
             "frameworkLabels", "cultureRefs", "sources", "verification"],
    "script": ["id", "lang", "system", "label", "difficulty", "prereqs", "spiralOf", "taughtVia", "note", "skills", "taskTypes", "frameworkLabels",
               "cultureRefs", "sources", "verification"],
    "strands": ["id", "lang", "name", "threePs", "bandLabel", "opensAt", "hook", "sensitive", "review", "sources", "verification"],
}
RENAME = {"lexicalDifficultyAnchors": "notes", "openEnded": "notes"}
LEX_SOURCES = {"ja.lex.KOTOWAZA": ("W11_curriculum_benchmark.md", "§2"), "ja.lex.MIMETIC": ("W9_japanese_curriculum.md", "§3.4; W15 §5.2"),
               "ja.lex.YOJI": ("W9_japanese_curriculum.md", "§3.6"), "fr.lex.IDIOMS150": ("W10_french_curriculum.md", "§3.5"),
               "fr.lex.CONNECTORS90": ("W10_french_curriculum.md", "§3.7"), "es.lex.LATAM_PAIRS": ("W17_spanish.md", "§3.3"),
               "es.lex.IDIOMS24": ("W17_spanish.md", "§3.3")}

def reshape(coll, keys):
    for x in coll:
        for old, new in RENAME.items():
            if old in x:
                v = x.pop(old)
                x[new] = v if not isinstance(v, bool) else ("open-ended top band" if v else None)
        for k in keys:
            x.setdefault(k, None)
        extra = set(x) - set(keys)
        assert not extra, (x["id"], extra)
        y = {k: x[k] for k in keys}
        x.clear(); x.update(y)

# ---------------------------------------------------------------- task answer formats (REVIEW_FABLE F-06)
# Pack-level format overrides and renames; default = the core type's binding format (build_shared.CORE_FORMAT).
TASK_FORMAT = {  # code: dict(format=..., perception=..., name=...) — only the keys that change
    "ja": {"T02": dict(name="Audio-to-kanji: type the word with the IME (homophone candidates) (KJ2)"),
           "T15": dict(name="Contrast pair: type the form that fits (confused-with partner shown on reveal)"),
           "T16": dict(name="Sentence ordering with ★ blank, typed (N1 sentence-composition style)"),
           "T21": dict(name="Mimetic scene card: type the mimetic that fits, then describe the scene"),
           "T26": dict(name="Quick response (即時応答 style): say a natural reply"),
           "T27": dict(name="Aizuchi listening: type the function you heard (comprehension rule)"),
           "T44": dict(name="Connective cloze / repair (typed)"),
           "T51": dict(format="choice", perception=True, name="Kana recognition (audio -> kana choice with near-miss glyphs; kana -> type the reading)"),
           "T57": dict(name="Particle cloze (は/が/を/に/で/へ/と/も), typed"),
           "T58": dict(name="Sentence builder (typed reordering, kana or kanji)"),
           "T59": dict(name="Transitive/intransitive pair: type the verb that fits"),
           "T60": dict(name="Dialogue completion (type the reply)"),
           "K3": dict(format="spoken", name="Who-is-raised / who-is-lowered: say the keigo form for the situation"),
           "K8": dict(format="spoken", name="Cushion phrase: say the cushion phrase for the situation")},
    "fr": {"T01": dict(name="Gender-with-article card (hear/see noun; type article + noun)"),
           "T05": dict(name="Subjonctif trigger cloze (type the form)"),
           "T06": dict(name="Mood choice: type the verb in indicatif, subjonctif or infinitif"),
           "T07": dict(name="Faux-ami trap card (produce the right word in a context that triggers the faux ami)"),
           "T10": dict(name="Connector cloze (type the relation-appropriate connector)")},
    "es": {"ST04": dict(name="Stem-change/irregular spotter (type the correct form)"),
           "ST07": dict(name="Perfecto vs indefinido: type the form the time marker requires (LatAm toggle)"),
           "ST09": dict(name="Subjunctive trigger: type the verb in the right mood"),
           "ST11": dict(name="cuando + subj/ind: type the verb (EN/DE present-for-future trap)"),
           "ST13": dict(name="Leísmo norm: type the object pronoun (le accepted for masculine DO, laísmo rejected)"),
           "ST18": dict(name="OPTIONAL FR<->ES contrast card: type the Spanish form (module off by default, 2.7)")},
}

def apply_formats(lang, p):
    core = build_shared.CORE_FORMAT
    for t in p["tasks"]:
        fmt, alt, perc, reo, mock, note = core[t["coreType"]]
        o = TASK_FORMAT.get(lang, {}).get(t["code"], {})
        if "format" in o and o["format"] != fmt:
            log(lang, "task-format-override", t["id"], f"{fmt} -> {o['format']} (listed alternative or stricter format, LANGUAGE_PACK_SPEC §3.13a)")
            note = f"pack override of core default {fmt}" + (f"; {note}" if note else "")
            fmt = o["format"]
        if "perception" in o:
            perc = o["perception"]
        if "name" in o:
            log(lang, "task-renamed", t["id"], f"'{t['name']}' -> '{o['name']}' (F-06: no choice or tiles outside perception)")
            t["name"] = o["name"]
        t.update(format=fmt, perception=perc, reorder=reo, mockOnly=mock, formatNote=note)

def apply_ja_prereq_pass(p):
    nodes = graph_nodes(p)
    for short, pres in JA_PREREQ_PASS.items():
        nid = f"ja.gram.{short}"
        for q in pres:
            qid = f"ja.gram.{q}"
            n, m = nodes[nid], nodes[qid]
            if qid in n["prereqs"]:
                continue
            if m["difficulty"] > n["difficulty"]:
                log("ja", "prereq-pass-skipped", nid, f"{qid} d={m['difficulty']} > d={n['difficulty']} (would break monotonicity)")
                continue
            if nid in ancestors(nodes, qid) or nid == qid:
                log("ja", "prereq-pass-skipped", nid, f"{qid} would create a cycle")
                continue
            n["prereqs"].append(qid)
            log("ja", "prereq-pass-added", nid, qid)

def normalise(lang, p):
    """Make every pack use exactly the same record shapes (binding rule: ES is the test)."""
    for it in p["items"]:
        it.setdefault("variety", VARIETY[lang])
        for k in ITEM_KEYS:
            it.setdefault(k, None)
        extra = set(it) - set(ITEM_KEYS)
        assert not extra, (it["id"], extra)
        it_sorted = {k: it[k] for k in ITEM_KEYS}
        it.clear(); it.update(it_sorted)
    for t in p["tasks"]:
        t.setdefault("optional", False); t.setdefault("gapRef", None)
        for k in TASK_KEYS:
            t.setdefault(k, None)
        ts = {k: t[k] for k in TASK_KEYS}
        t.clear(); t.update(ts)
    if not p["script"] and lang in LATIN:
        by = {i["id"]: i for i in p["items"]}
        for sid, lab, via in LATIN[lang]:
            v = by[f"{lang}.gram.{via}"]
            p["script"].append({"id": f"{lang}.script.{sid}", "lang": lang, "system": "latin", "label": lab, "difficulty": v["difficulty"],
                                "prereqs": [], "spiralOf": None, "taughtVia": v["id"], "note": "taught through the linked grammar/orthography item; kept so every pack has the same script layer",
                                "skills": {"reading": {"offset": 0}, "written_production": {"offset": 6}}, "taskTypes": list(v["taskTypes"]),
                                "frameworkLabels": fw_labels(v["difficulty"]), "sources": v["sources"], "verification": UNVERIFIED})
    for c in p["clusters"]:
        c["categoryIds"] = categories_for(lang, c["code"])
    for b in p["bands"]:
        b["frameworkLabels"] = fw_labels(b["difficulty"])
        b["exitLabel"] = label_of(min(b["difficultyWindow"][1], 100))
        b.setdefault("cultureRefs", [])
    for l in p["lexsets"]:
        f, sec = LEX_SOURCES[l["id"]]
        l["sources"] = [{"file": f, "section": sec}]
    for x in p["pron"] + p["script"]:
        x.setdefault("cultureRefs", [])
    reshape(p["bands"], SHAPES["bands"]); reshape(p["lexsets"], SHAPES["lexsets"]); reshape(p["cando"], SHAPES["cando"])
    reshape(p["pron"], SHAPES["pron"]); reshape(p["script"], SHAPES["script"]); reshape(p["strands"], SHAPES["strands"])

CONTENT_CEILING = {  # LANGUAGE_PACK_SPEC §9.4 (CHANGES_AFTER_REVIEW §3.7)
    "ja": {"label": "≈ N1 (grammar); vocabulary to rank 10,000", "d": 97,
           "note": "548 grammar items to C1; N2-N1 prerequisites now include a first item-level pass (build/ja_prereq_pass.py, ai-drafted); lexicon slice of about 1,500 lemmas (about 820 in ranks 5,001-10,000 after the band correction, about 300 hand-curated seed lexemes); vocabulary beyond the slice is band-only until S0 ranks exist (M3)"},
    "fr": {"label": "≈ B2", "d": 80, "note": "only 16 C1 items (hardest d 89); 8 of 23 clusters continuous A1-C1; C1 needs the French C1 authoring pass before any content with d >= 81"},
    "es": {"label": "≈ B1 (pilot)", "d": 62, "note": "pilot slice A1-B1; 4 B2+ and 13 C1 items (incl. 11 proposed patch items) form a skeleton only; lexicon slice A1-A2"},
}

def max_offset(lang, p):
    offs = [v["offset"] for x in p["items"] + p["script"] + p["pron"] for v in (x.get("skills") or {}).values()]
    return max(offs or [0])

def write_pack(lang, p):
    apply_formats(lang, p)
    normalise(lang, p)
    fix_graph(lang, p)
    if lang == "ja":
        apply_ja_prereq_pass(p)
    lex = build_lexicon.build(lang, p["bands"])
    LOG.extend(build_lexicon.FIXES)
    cl = clusters_continuity(lang, p)
    sp = spirals(lang, p)
    dump(f"{lang}/grammar.json", {"lang": lang, "schema": "GrammarItem", "count": len(p["items"]), "items": p["items"]})
    dump(f"{lang}/clusters.json", {"lang": lang, "schema": "Cluster", "count": len(cl), "clusters": cl})
    dump(f"{lang}/spirals.json", {"lang": lang, "schema": "SpiralThread", "count": len(sp), "threads": sp})
    dump(f"{lang}/vocab_bands.json", {"lang": lang, "schema": "VocabBand", "bands": p["bands"], "lexicalSets": p["lexsets"]})
    dump(f"{lang}/task_types.json", {"lang": lang, "schema": "TaskType", "taxonomy": "shared/task_taxonomy.json", "count": len(p["tasks"]), "taskTypes": p["tasks"]})
    dump(f"{lang}/cando.json", {"lang": lang, "schema": "CanDo", "count": len(p["cando"]), "canDos": p["cando"]})
    dump(f"{lang}/culture_strands.json", {"lang": lang, "schema": "CultureStrand", "count": len(p["strands"]), "strands": p["strands"]})
    dump(f"{lang}/register_variants.json", {"lang": lang, "schema": "VariantGroup", "groups": p["vg"]})
    dump(f"{lang}/pronunciation.json", {"lang": lang, "schema": "PronunciationTarget", "targets": p["pron"]})
    dump(f"{lang}/lexicon_slice.json", lex)
    files = ["grammar.json", "clusters.json", "spirals.json", "vocab_bands.json", "task_types.json", "cando.json",
             "culture_strands.json", "register_variants.json", "pronunciation.json", "lexicon_slice.json"]
    if p["script"]:
        dump(f"{lang}/script_units.json", {"lang": lang, "schema": "ScriptUnit", "units": p["script"]})
        files.append("script_units.json")
    m = PACK_META[lang]
    from collections import Counter
    counts = {"grammarItems": len(p["items"]), "bySource": dict(Counter(i["source"] for i in p["items"])),
              "proposed": sum(1 for i in p["items"] if i["source"] == "proposed"),
              "aiDraftedItems": sum(1 for i in p["items"] if i["verification"]["status"] == "ai-drafted"),
              "lexiconSlice": lex["count"],
              "taskFormats": dict(sorted(Counter(t["format"] for t in p["tasks"]).items())),
              "clusters": len(cl), "clustersContinuous": sum(1 for c in cl if c["continuity"]["status"] == "continuous"),
              "spiralThreads": len(sp), "spiralOfLinks": sum(1 for i in p["items"] if i["spiralOf"]),
              "vocabBands": len(p["bands"]), "taskTypes": len(p["tasks"]), "canDos": len(p["cando"]), "cultureStrands": len(p["strands"]),
              "variantGroups": len(p["vg"]), "pronunciationTargets": len(p["pron"]), "scriptUnits": len(p["script"]),
              "byLabel": dict(sorted(Counter(label_of(i["difficulty"]) for i in p["items"]).items()))}
    dump(f"{lang}/manifest.json", {
        "id": f"{lang}.pack", "lang": lang, "name": m["name"], "version": "0.1.0", "built": BUILD_DATE, "status": m["status"],
        "milestones": "../shared/milestones.json", "taskTaxonomy": "../shared/task_taxonomy.json", "registerModel": "../shared/register_model.json",
        "scaleTransform": {"source": m["transform"], "knots": {k: TRANSFORMS[k]["knots"] for k in TRANSFORMS if k in m["transform"] or (k == "W9-derived" and lang == "ja")}},
        "frameworks": m["frameworks"], "scripts": m["scripts"], "branchFlags": m["branchFlags"],
        "skillOffsets": {"ja": build_ja.OFFSETS, "fr": build_fr.offsets("PT"), "es": build_es.OFFSETS}[lang],
        "skillOffsetOverrides": {"fr": {"cluster:OR,AR,AJ": {"written_production": 8}, "cluster:PP": {"written_production": 12}}}.get(lang, {}),
        "frontier": {"targetSuccess": 0.85, "band": [0.80, 0.90], "widenTo": [0.70, 0.95], "prereqThreshold": {"ja": 0.70, "fr": 0.60, "es": 0.70}[lang],
                     "delta": 13.5, "thetaMax": 100 + max_offset(lang, p),
                     "note": "θ = d_eff predicts 85 % (FRONTIER_DELTA 13.5, ALGORITHMS §6.1, ADR-0025); thetaMax = 100 + the pack's largest skill offset, so every non-recognition unit satisfies d + offset <= thetaMax (validator V21); prereqThreshold per-pack source values kept, harmonise after calibration (SPINE.md §8)"},
        "immersionFloor": {"minTargetLanguageShare": "every session offers a natural-speed moment as defined in ALGORITHMS §9.1 (ADR-0030): target-language audio at 1.0x from a full-sentence recording or render, >= 8 / 15 / 45 s in 2-min / 5-min / >=10-min sessions, or in text-first fallback >= 25 / 50 / 150 TL tokens without glosses, with lexical coverage for the learner >= 0.95",
                           "source": "ALGORITHMS §9.1 NATURAL_SPEED_MOMENT; project principle 7"},
        "contentCeiling": CONTENT_CEILING[lang],
        "files": files, "sourceFiles": m["sources"], "counts": counts,
        "verification": {"status": "ai-drafted", "basis": "structure from model knowledge in the research files (unverified); grammar teaching fields and lexicon slice ai-drafted by the curriculum-data builder 2026-12-02; validate.py checks structure and field presence, not correctness; needs native review"},
    })
    return cl, sp, counts, p

def main():
    build_shared.build()
    summary, packs = {}, {}
    for lang, mod in (("ja", build_ja), ("fr", build_fr), ("es", build_es)):
        p = mod.build()
        teach.apply(lang, p["items"])
        cl, sp, counts, p = write_pack(lang, p)
        packs[lang] = p
        summary[lang] = {"counts": counts,
                         "unflagged": [(c["code"], f["band"]) for c in cl for f in c["continuity"]["flags"] if f["kind"] == "UNFLAGGED"]}
    cat_out = []
    for cid, name in CATEGORIES:
        row = {"id": cid, "name": name, "languages": {}}
        for lang, p in packs.items():
            cls = [c for c in p["clusters"] if cid in c["categoryIds"]]
            prim = [c["id"] for c in cls if c["categoryIds"][0] == cid]
            ds = [i["difficulty"] for c in cls for i in p["items"] if i["clusterId"] == c["id"]]
            row["languages"][lang] = {"clusters": [c["id"] for c in cls], "primaryOf": prim,
                                      "bandsCovered": [b for b, lo, hi in CONTINUITY if any(lo <= d <= hi for d in ds)]}
        cat_out.append(row)
    dump("shared/cluster_categories.json", {"id": "shared.cluster_categories", "version": "1.0",
        "rule": "every language cluster maps to >= 1 category (first = primary); a new pack adds its own clusters and one mapping row each",
        "categories": cat_out,
        "mapping": {lang: {code: categories_for(lang, code) for code in m} for lang, m in CAT_MAP.items()}})
    from collections import Counter
    LOG[:0] = build_shared.FORMAT_LOG + teach.FIX_LOG
    dump("build/build_log.json", {"built": BUILD_DATE, "fixCounts": dict(Counter(f"{x['lang']}:{x['fix']}" for x in LOG)), "fixes": LOG})
    for k, v in summary.items():
        print(k, v["counts"]["grammarItems"], "items;", v["counts"]["clustersContinuous"], "/", v["counts"]["clusters"], "continuous; unflagged gaps:", v["unflagged"])
    print("fixes:", dict(Counter(f"{x['lang']}:{x['fix']}" for x in LOG)))

if __name__ == "__main__":
    main()
