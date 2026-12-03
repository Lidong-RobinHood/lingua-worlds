#!/usr/bin/env python3
"""Structural validator for the curriculum spine (all language packs + shared files).

Usage:  python3 validate.py [--json report.json]
Exit code 0 = all checks pass. Checks (numbered as in SPINE.md §5):
  V01 unique ids across every pack and shared file
  V02 every prereq / spiralOf / taskType / cultureRef / canDoRef / variantGroup / requires id resolves
  V03 no cycles in the prereq + spiralOf graph (per pack)
  V04 difficulty(item) >= max difficulty(prereqs) and >= difficulty(spiralOf)
  V05 spiralOf target is also a prerequisite
  V06 every cluster has items in A1, A2, B1, B2, C1 or each missing band carries a reason (intentional | open-gap)
  V07 every graph item (grammar, script, pronunciation, vocab band) has >= 1 task type; every task type maps to a shared core type
  V08 provenance: every item has >= 1 source and a verification status from the allowed set
  V09 register: valid value, rank matches, vulgar => recognitionOnly; recognitionOnly items have no production facets
  V10 variant groups: exactly one base; base is an ancestor of every other member (production gate)
  V11 derived CEFR label equals the band of the item's difficulty; difficulty in 0..100 and integer
  V12 vocab bands: contiguous ranks, non-decreasing windows, prereq = previous band
  V13 cross-language uniformity: identical key sets for grammar items, task types, clusters and manifests in every pack
  V14 every cluster maps to >= 1 shared cluster category; categories resolve
  V15 spiral threads: passes sorted by difficulty; derived threads follow spiralOf links
  V16 JSON records use exactly the field names declared in schema.ts (required fields present, no undeclared fields)
  V17 teaching fields present on every grammar item: meaning, glosses (en, de; zh for ja), examplePattern,
      exampleTranslation, commonError (REVIEW_FABLE F-03)
  V18 meaning is a real gloss: not equal to form, not a slug (e.g. md.avoir_expr), equal to glosses.en
      (V17/V18 are errors for every item: all grammar items are filled, so no release-slice exemption is needed)
  V19 answer formats (LANGUAGE_PACK_SPEC §3.13a): valid TaskDef.format on every core and task type; 'choice' only with
      perception or mockOnly; a task never relaxes its core mapping; no tile/word-bank/MC wording in names or notes;
      every grammar item has >= 1 graded task that is neither mockOnly nor exposure-only (F-06)
  V20 lexicon slice: schema, unique ids, kana readings (ja), pitchAccent null, glosses, register, transfer flags,
      band resolves and difficulty lies in the band window, CEFR label matches; active/seed are booleans, seed => active,
      file-level seedList = exactly the seed entries, study packs (ja, fr) hold 250-350 seed lexemes in the owner-level
      bands (SEED_BANDS), es holds none (REVIEW_FABLE_CONFIRMATION N-5)
  V21 frontier reachability: every non-recognition unit has d + max skill offset <= manifest frontier.thetaMax
      (ALGORITHMS §6.1, delta 13.5); units with d + offset > 95 are listed in the report for awareness (F-01)
"""
import re
import json, os, sys
from collections import defaultdict

ROOT = os.path.dirname(os.path.abspath(__file__))
LANGS = ["ja", "fr", "es"]
STATUS = {"unverified", "partially-verified", "verified", "proposed", "ai-drafted", "stub"}
FORMATS = {"choice", "typedShort", "typedSentence", "spoken", "listenOnly", "readOnly", "free"}
STRICT = {"typedShort": 1, "typedSentence": 2, "spoken": 3, "free": 3}
EXPOSURE = {"readOnly", "listenOnly"}
KANA_RE = re.compile(r"^[\u3040-\u30ffー・]+$")
SLUG_RE = re.compile(r"^[a-z]{2}\.[a-z_0-9]+$")
TRANSFER = {"cognate", "false-friend", "partial", "none"}
REG_RANK = {"formal": 0, "neutral": 1, "casual": 2, "slang": 3, "vulgar": 4}
SEED_BANDS = {"ja": {"B05", "B06", "B07", "B08"}, "fr": {"B04", "B05", "B06", "B07"}, "es": set()}  # owner level: JA N2, FR B1
SEED_COUNT = {"ja": (250, 350), "fr": (250, 350), "es": (0, 0)}
PRODUCTION = {"spoken_interaction", "spoken_production", "written_interaction", "written_production", "mediation", "online_interaction"}

def load(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as fh:
        return json.load(fh)

class Report:
    def __init__(self):
        self.errors = defaultdict(list); self.stats = {}; self.info = {}
    def err(self, code, msg):
        self.errors[code].append(msg)

def main():
    R = Report()
    ms = load("shared/milestones.json")
    bands = [(b["label"], b["from"], b["to"]) for b in ms["bands"]]
    cont = [(b["label"], b["from"], b["to"]) for b in ms["continuityBands"]]
    def label_of(d):
        return next(l for l, a, b in bands if a <= d <= b)
    tax = load("shared/task_taxonomy.json")
    core = {c["id"] for c in tax["coreTypes"]}
    exts = {e["id"] for e in tax["extensions"]}
    cats = {c["id"] for c in load("shared/cluster_categories.json")["categories"]}
    all_ids = defaultdict(list)
    shapes = defaultdict(dict)
    for lang in LANGS:
        man = load(f"{lang}/manifest.json")
        P = {f: load(f"{lang}/{f}") for f in man["files"]}
        items = P["grammar.json"]["items"]
        script = P.get("script_units.json", {}).get("units", [])
        pron = P["pronunciation.json"]["targets"]
        vb = P["vocab_bands.json"]["bands"]
        lex = P["vocab_bands.json"]["lexicalSets"]
        tasks = P["task_types.json"]["taskTypes"]
        cls = P["clusters.json"]["clusters"]
        cds = P["cando.json"]["canDos"]
        strands = P["culture_strands.json"]["strands"]
        vgs = P["register_variants.json"]["groups"]
        threads = P["spirals.json"]["threads"]
        graph = items + script + pron + vb
        for coll, name in ((items, "item"), (script, "script"), (pron, "pron"), (vb, "vband"), (lex, "lexset"), (tasks, "task"),
                           (cls, "cluster"), (cds, "cando"), (strands, "strand"), (vgs, "vgroup"), (threads, "thread")):
            for x in coll:
                all_ids[x["id"]].append(f"{lang}:{name}")
        node = {x["id"]: x for x in graph}
        task_ids = {t["id"] for t in tasks}
        cd_ids = {c["id"] for c in cds}
        st_ids = {s["id"] for s in strands}
        vg_ids = {v["id"] for v in vgs}
        cl_ids = {c["id"] for c in cls}
        # V02 resolution
        for x in graph:
            for q in x.get("prereqs", []):
                if q not in node: R.err("V02", f"{x['id']}: prereq {q} unresolved")
            if x.get("spiralOf") and x["spiralOf"] not in node: R.err("V02", f"{x['id']}: spiralOf {x['spiralOf']} unresolved")
            for t in x.get("taskTypes", []):
                if t not in task_ids: R.err("V02", f"{x['id']}: taskType {t} unresolved")
            for c in x.get("cultureRefs", []) or []:
                if c not in st_ids: R.err("V02", f"{x['id']}: cultureRef {c} unresolved")
            for c in x.get("canDoRefs", []) or []:
                if c not in cd_ids: R.err("V02", f"{x['id']}: canDoRef {c} unresolved")
            if x.get("variantGroup") and x["variantGroup"] not in vg_ids: R.err("V02", f"{x['id']}: variantGroup unresolved")
        for it in items:
            if it["clusterId"] not in cl_ids: R.err("V02", f"{it['id']}: cluster unresolved")
            if it.get("overlapWith") and it["overlapWith"] not in node: R.err("V02", f"{it['id']}: overlapWith unresolved")
        for c in cds:
            for g in c.get("requires", {}).get("grammar", []):
                if g not in node: R.err("V02", f"{c['id']}: requires {g} unresolved")
            for g in c.get("requires", {}).get("clusters", []):
                if g not in cl_ids: R.err("V02", f"{c['id']}: requires cluster {g} unresolved")
        for l in lex:
            for t in l["taskTypes"]:
                if t not in task_ids: R.err("V02", f"{l['id']}: taskType {t} unresolved")
        # V03 cycles
        WHITE, GREY, BLACK = 0, 1, 2
        col = {k: WHITE for k in node}
        sys.setrecursionlimit(10000)
        def dfs(u, path):
            col[u] = GREY
            for v in node[u].get("prereqs", []) + ([node[u]["spiralOf"]] if node[u].get("spiralOf") else []):
                if v not in node: continue
                if col[v] == GREY: R.err("V03", f"cycle: {' -> '.join(path + [u, v])}")
                elif col[v] == WHITE: dfs(v, path + [u])
            col[u] = BLACK
        for k in node:
            if col[k] == WHITE: dfs(k, [])
        # V04 / V05 / V11
        for x in graph:
            d = x["difficulty"]
            if not isinstance(d, int) or not 0 <= d <= 100: R.err("V11", f"{x['id']}: bad difficulty {d}")
            for q in x.get("prereqs", []):
                if q in node and node[q]["difficulty"] > d:
                    R.err("V04", f"{x['id']} d={d} < prereq {q} d={node[q]['difficulty']}")
            sp = x.get("spiralOf")
            if sp and sp in node:
                if node[sp]["difficulty"] > d: R.err("V04", f"{x['id']} d={d} < spiralOf {sp}")
                if sp not in x["prereqs"]: R.err("V05", f"{x['id']}: spiralOf {sp} not in prereqs")
            for fl in x.get("frameworkLabels", []):
                if fl["framework"] == "CEFR" and fl["label"] != label_of(min(d, 100)):
                    R.err("V11", f"{x['id']}: CEFR label {fl['label']} != band of d={d}")
        # V06 continuity
        for c in cls:
            mem = [i for i in items if i["clusterId"] == c["id"]]
            for lab, a, b in cont:
                has = any(a <= i["difficulty"] <= b for i in mem)
                if not has:
                    fl = [f for f in c["continuity"]["flags"] if f["band"] == lab]
                    if not fl or fl[0]["kind"] not in ("intentional", "open-gap") or not fl[0]["reason"]:
                        R.err("V06", f"{c['id']}: no item in {lab} and no reasoned flag")
                elif lab in c["continuity"]["missingBands"]:
                    R.err("V06", f"{c['id']}: {lab} marked missing but covered")
        # V07 task types
        for x in graph:
            if not x.get("taskTypes"): R.err("V07", f"{x['id']}: no task type")
        for t in tasks:
            if t["coreType"] not in core: R.err("V07", f"{t['id']}: core type {t['coreType']} unknown")
            if t["extension"] and t["extension"] not in exts: R.err("V07", f"{t['id']}: extension {t['extension']} unknown")
        # V08 provenance
        for x in graph + tasks + cds + strands + lex:
            if not x.get("sources") and x.get("verification", {}).get("status") != "proposed":
                R.err("V08", f"{x['id']}: no sources")
            if x.get("verification", {}).get("status") not in STATUS: R.err("V08", f"{x['id']}: verification status missing/invalid")
        # V09 register
        for it in items:
            rg = it["register"]
            if rg["value"] not in REG_RANK or rg["rank"] != REG_RANK[rg["value"]]: R.err("V09", f"{it['id']}: bad register")
            if rg["value"] == "vulgar" and not rg["recognitionOnly"]: R.err("V09", f"{it['id']}: vulgar not recognition-only")
            if rg["recognitionOnly"] and PRODUCTION & set(it["skills"]): R.err("V09", f"{it['id']}: recognition-only item has production facets")
        # V10 variant groups
        def anc(nid, seen=None):
            seen = set() if seen is None else seen
            for q in node[nid]["prereqs"]:
                if q not in seen: seen.add(q); anc(q, seen)
            return seen
        for v in vgs:
            base = [m for m in v["members"] if m["base"]]
            if len(base) != 1: R.err("V10", f"{v['id']}: {len(base)} base variants"); continue
            for m in v["members"]:
                if m["itemId"] not in node: R.err("V10", f"{v['id']}: member {m['itemId']} unresolved"); continue
                if node[m["itemId"]].get("variantGroup") != v["id"]: R.err("V10", f"{m['itemId']}: variantGroup field mismatch")
                if not m["base"] and base[0]["itemId"] not in anc(m["itemId"]):
                    R.err("V10", f"{m['itemId']}: base {base[0]['itemId']} is not an ancestor")
        # V12 vocab bands
        for a, b in zip(vb, vb[1:]):
            if b["rankFrom"] != a["rankTo"] + 1: R.err("V12", f"{b['id']}: rank gap after {a['id']}")
            if b["difficultyWindow"][0] < a["difficultyWindow"][0] or b["difficultyWindow"][1] < a["difficultyWindow"][1]:
                R.err("V12", f"{b['id']}: window decreases")
            if b["prereqs"] != [a["id"]]: R.err("V12", f"{b['id']}: prereq is not the previous band")
        # V13 shapes
        shapes["item"][lang] = sorted({k for it in items for k in it})
        shapes["task"][lang] = sorted({k for t in tasks for k in t})
        shapes["cluster"][lang] = sorted({k for c in cls for k in c})
        shapes["manifest"][lang] = sorted(man)
        shapes["files"][lang] = sorted(man["files"])
        for nm, coll in (("cando", cds), ("pron", pron), ("script", script), ("vband", vb), ("lexset", lex), ("strand", strands), ("thread", threads)):
            shapes[nm][lang] = sorted({k for c in coll for k in c} - ({"root"} if nm == "thread" else set()))
        for kind in ("item", "task", "cluster"):
            coll = {"item": items, "task": tasks, "cluster": cls}[kind]
            ref = set(shapes[kind][lang])
            for x in coll:
                if set(x) != ref: R.err("V13", f"{x['id']}: key set differs within {lang} {kind}s")
        # V14 categories
        for c in cls:
            if not c.get("categoryIds"): R.err("V14", f"{c['id']}: no category")
            for k in c.get("categoryIds", []):
                if k not in cats: R.err("V14", f"{c['id']}: category {k} unknown")
        # V15 spirals
        for t in threads:
            ds = [p["difficulty"] for p in t["passes"]]
            if ds != sorted(ds): R.err("V15", f"{t['id']}: passes not sorted")
            for p in t["passes"]:
                if p["itemId"] not in node: R.err("V15", f"{t['id']}: pass {p['itemId']} unresolved")
                elif p["difficulty"] != node[p["itemId"]]["difficulty"]: R.err("V15", f"{t['id']}: stale difficulty for {p['itemId']}")
            if t["origin"].startswith("derived"):
                ids = {p["itemId"] for p in t["passes"]}
                for p in t["passes"]:
                    if p["itemId"] != t["root"] and p.get("spiralOf") not in ids: R.err("V15", f"{t['id']}: {p['itemId']} not linked")
        # V17 / V18 teaching fields
        for it in items:
            for f in ("meaning", "examplePattern", "exampleTranslation", "commonError"):
                if not (it.get(f) or "").strip(): R.err("V17", f"{it['id']}: empty {f}")
            g = it.get("glosses") or {}
            for k in ("en", "de") + (("zh",) if lang == "ja" else ()):
                if not (g.get(k) or "").strip(): R.err("V17", f"{it['id']}: missing gloss {k}")
            m = (it.get("meaning") or "").strip()
            if m.lower() == (it["form"] or "").strip().lower(): R.err("V18", f"{it['id']}: meaning repeats form")
            if SLUG_RE.match(m): R.err("V18", f"{it['id']}: meaning is a slug ({m})")
            if g.get("en") != it.get("meaning"): R.err("V18", f"{it['id']}: glosses.en != meaning")
        # V19 answer formats (LANGUAGE_PACK_SPEC §3.13a)
        coremap = {c["id"]: c for c in tax["coreTypes"]}
        tmap = {t["id"]: t for t in tasks}
        for t in tasks:
            f, c = t.get("format"), coremap.get(t["coreType"])
            if f not in FORMATS: R.err("V19", f"{t['id']}: invalid format {f}"); continue
            if re.search(r"tile|word[- ]?bank|\bmcq\b", f"{t['name']} {t.get('notes') or ''}", re.I): R.err("V19", f"{t['id']}: tile/word-bank/MC wording: {t['name']}")
            if f == "choice" and not (t.get("perception") or t.get("mockOnly")): R.err("V19", f"{t['id']}: choice without perception or mockOnly")
            if c and f != c["format"] and f not in c.get("formatAlternatives", []):
                if not (f in STRICT and c["format"] in STRICT and STRICT[f] >= STRICT[c["format"]]):
                    R.err("V19", f"{t['id']}: format {f} relaxes the §3.13a mapping {c['format']} of {t['coreType']}")
            if c and bool(t.get("mockOnly")) != bool(c["mockOnly"]): R.err("V19", f"{t['id']}: mockOnly differs from core type")
        for it in items:
            if it["taskTypes"] and all(tmap[t].get("mockOnly") or tmap[t].get("format") in EXPOSURE for t in it["taskTypes"] if t in tmap):
                R.err("V19", f"{it['id']}: no graded (non-mock, non-exposure) task")
        # V20 lexicon slice
        lx = P.get("lexicon_slice.json")
        if lx is None:
            R.err("V20", f"{lang}: lexicon_slice.json missing")
        else:
            vbi = {b["id"]: b for b in vb}
            if lx["count"] != len(lx["entries"]): R.err("V20", f"{lang}: count mismatch")
            seen = set()
            for e in lx["entries"]:
                all_ids[e["id"]].append(f"{lang}:lexeme")
                if e["id"] in seen: R.err("V20", f"{e['id']}: duplicate")
                seen.add(e["id"])
                if e["lang"] != lang: R.err("V20", f"{e['id']}: lang")
                if lang == "ja":
                    if not e.get("reading") or not KANA_RE.match(e["reading"]): R.err("V20", f"{e['id']}: reading not kana: {e.get('reading')}")
                elif e.get("reading") is not None: R.err("V20", f"{e['id']}: reading must be null outside ja")
                if lang != "fr" and e.get("ipa") is not None: R.err("V20", f"{e['id']}: ipa only for fr")
                if e.get("pitchAccent") is not None: R.err("V20", f"{e['id']}: pitchAccent must be null (never invented)")
                g = e.get("glosses") or {}
                for k in ("en", "de") + (("zh",) if lang == "ja" else ()):
                    if not (g.get(k) or "").strip(): R.err("V20", f"{e['id']}: missing gloss {k}")
                if not e.get("pos"): R.err("V20", f"{e['id']}: pos missing")
                if e["register"]["value"] not in REG_RANK: R.err("V20", f"{e['id']}: register")
                if set(e["l1Transfer"]) != {"en", "de", "zh"} or not set(e["l1Transfer"].values()) <= TRANSFER: R.err("V20", f"{e['id']}: l1Transfer")
                b = vbi.get(e["frequencyBand"]["bandId"])
                if not b: R.err("V20", f"{e['id']}: band unresolved")
                else:
                    lo, hi = b["difficultyWindow"]
                    if not (isinstance(e["difficulty"], int) and lo <= e["difficulty"] <= hi): R.err("V20", f"{e['id']}: d={e['difficulty']} outside band window {lo}-{hi}")
                if e["cefr"] != label_of(e["difficulty"]): R.err("V20", f"{e['id']}: cefr label")
                if e["verification"]["status"] not in STATUS: R.err("V20", f"{e['id']}: verification")
                if not isinstance(e.get("active"), bool) or not isinstance(e.get("seed"), bool): R.err("V20", f"{e['id']}: active/seed must be booleans")
                elif e["seed"]:
                    if not e["active"]: R.err("V20", f"{e['id']}: seed lexeme must be active")
                    if e["frequencyBand"]["bandId"].split(".")[-1] not in SEED_BANDS[lang]: R.err("V20", f"{e['id']}: seed lexeme outside the owner-level bands {sorted(SEED_BANDS[lang])}")
            seeds = [e["id"] for e in lx["entries"] if e.get("seed")]
            sl = lx.get("seedList")
            if sl is None or sorted(sl) != sorted(seeds) or len(sl) != len(set(sl)): R.err("V20", f"{lang}: seedList does not match the seed entries")
            lo, hi = SEED_COUNT[lang]
            if not lo <= len(seeds) <= hi: R.err("V20", f"{lang}: {len(seeds)} seed lexemes, expected {lo}-{hi}")
        # V21 frontier reachability (ALGORITHMS §6.1; CHANGES_AFTER_REVIEW §3.5): every non-recognition unit has
        # d + max skill offset <= thetaMax (manifest; = 100 + largest pack offset). Items above 95 are listed for awareness.
        tmax = man["frontier"].get("thetaMax")
        if not isinstance(tmax, (int, float)): R.err("V21", f"{lang}: manifest frontier.thetaMax missing")
        reach = []
        for x in items + script + pron:
            offs = [v["offset"] for v in (x.get("skills") or {}).values()] or [0]
            top = x["difficulty"] + max(offs)
            rec = (x.get("register") or {}).get("recognitionOnly", False)
            if tmax and not rec and top > tmax: R.err("V21", f"{x['id']}: d+offset {top} > thetaMax {tmax}")
            if top > 95: reach.append(f"{x['id']} d={x['difficulty']}+{max(offs)}")
        R.info.setdefault("V21", {})[lang] = {"thetaMax": tmax, "over95": len(reach), "items": reach}
        R.stats[lang] = {"grammarItems": len(items), "lexiconSlice": len(lx["entries"]) if lx else 0,
                         "lexiconActive": sum(1 for e in lx["entries"] if e.get("active")) if lx else 0,
                         "lexiconSeed": sum(1 for e in lx["entries"] if e.get("seed")) if lx else 0, "scriptUnits": len(script), "pronTargets": len(pron), "vocabBands": len(vb),
                         "taskTypes": len(tasks), "clusters": len(cls),
                         "clustersContinuous": sum(1 for c in cls if c["continuity"]["status"] == "continuous"),
                         "flaggedBands": sum(len(c["continuity"]["flags"]) for c in cls),
                         "openGaps": sum(1 for c in cls for f in c["continuity"]["flags"] if f["kind"] == "open-gap"),
                         "spiralThreads": len(threads), "canDos": len(cds), "cultureStrands": len(strands), "variantGroups": len(vgs),
                         "graphEdges": sum(len(x.get("prereqs", [])) for x in graph)}
    for k, v in all_ids.items():
        if len(v) > 1: R.err("V01", f"duplicate id {k}: {v}")
    for kind, per in shapes.items():
        ref = per[LANGS[0]]
        for lang in LANGS[1:]:
            if per[lang] != ref:
                R.err("V13", f"{kind} shape differs {LANGS[0]} vs {lang}: only-{LANGS[0]}={sorted(set(ref)-set(per[lang]))} only-{lang}={sorted(set(per[lang])-set(ref))}")
    # V16 schema.ts conformance
    src = open(os.path.join(ROOT, "schema.ts"), encoding="utf-8").read()
    def fields(name):
        m = re.search(r"export interface " + name + r"\b[^{]*\{(.*?)\n\}", src, re.S)
        body = re.sub(r"/\*.*?\*/", "", m.group(1), flags=re.S)
        body = "\n".join(l.split("//")[0] for l in body.split("\n"))
        while re.search(r"\{[^{}]*\}", body):
            body = re.sub(r"\{[^{}]*\}", "X", body)
        req, opt = set(), set()
        for line in body.split("\n"):
            line = line.split("//")[0]
            for fm in re.finditer(r"(?:^|;)\s*(\w+)(\??):", line):
                (opt if fm.group(2) else req).add(fm.group(1))
        return req, opt
    checks = {"LexiconEntry": ("lexicon_slice.json", "entries"), "GrammarItem": ("grammar.json", "items"), "TaskType": ("task_types.json", "taskTypes"), "Cluster": ("clusters.json", "clusters"),
              "VocabBand": ("vocab_bands.json", "bands"), "LexicalSet": ("vocab_bands.json", "lexicalSets"), "CanDo": ("cando.json", "canDos"),
              "PronunciationTarget": ("pronunciation.json", "targets"), "ScriptUnit": ("script_units.json", "units"),
              "CultureStrand": ("culture_strands.json", "strands"), "SpiralThread": ("spirals.json", "threads"),
              "VariantGroup": ("register_variants.json", "groups")}
    for lang in LANGS:
        for iface, (f, key) in checks.items():
            req, opt = fields(iface)
            for x in load(f"{lang}/{f}")[key]:
                ks = set(x)
                if req - ks: R.err("V16", f"{x['id']}: missing {sorted(req - ks)} ({iface})")
                if ks - req - opt: R.err("V16", f"{x['id']}: undeclared {sorted(ks - req - opt)} ({iface})")
        req, opt = fields("LanguagePackManifest")
        ks = set(load(f"{lang}/manifest.json"))
        if req - ks or ks - req - opt: R.err("V16", f"{lang} manifest: missing {sorted(req-ks)} undeclared {sorted(ks-req-opt)}")
    req, opt = fields("MilestoneMapping")
    ks = set(ms)
    if req - ks or ks - req - opt: R.err("V16", f"milestones: missing {sorted(req-ks)} undeclared {sorted(ks-req-opt)}")
    # V19 shared core types
    for c in tax["coreTypes"]:
        if c.get("format") not in FORMATS: R.err("V19", f"{c['id']}: invalid core format {c.get('format')}")
        if c.get("format") == "choice" and not (c.get("perception") or c.get("mockOnly")): R.err("V19", f"{c['id']}: core choice without perception/mockOnly")
        if re.search(r"tile|word[- ]bank", c["name"], re.I): R.err("V19", f"{c['id']}: tile wording")
    codes = [f"V{n:02d}" for n in range(1, 22)]
    ok = True
    for c in codes:
        e = R.errors.get(c, [])
        ok &= not e
        print(f"{c} {'PASS' if not e else 'FAIL'}" + ("" if not e else f" ({len(e)})"))
        for m in e[:8]:
            print("    ", m)
    for lang, v in R.info.get("V21", {}).items():
        print(f"V21 INFO {lang}: thetaMax {v['thetaMax']}; {v['over95']} units with difficulty + max skill offset > 95 (awareness list in the JSON report)")
    print(json.dumps(R.stats, indent=1))
    if "--json" in sys.argv:
        with open(sys.argv[sys.argv.index("--json") + 1], "w") as fh:
            json.dump({"pass": ok, "errors": R.errors, "stats": R.stats, "info": R.info}, fh, indent=1, ensure_ascii=False)
    print("RESULT:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)

if __name__ == "__main__":
    main()
