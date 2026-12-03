"""Japanese pack: W15 (GF, A1-B1) + W9 (G, N2-N1) merged on the unified scale."""
import re
from common import *
from culture import load_strands

LANG = "ja"
OFFSETS = {"reading": 0, "listening": 4, "spoken_interaction": 8, "spoken_production": 8, "written_production": 6}
REG_MAP = {"N": ("neutral", []), "S": ("casual", ["spoken"]), "W": ("formal", ["written"]),
           "F": ("formal", ["business"]), "L": ("formal", ["literary", "written"])}

# W15 §4.4 back-links are parsed from the file; these are the spine builder's corrections/additions.
# Overlap = the W9 row restates a W15 row (community lists place it at N3 or N2); W9 row becomes an
# N2 review pass with spiralOf -> GF and overlapWith -> GF (merge decision left open, SPINE.md §8).
OVERLAP = {
    "G019": "GF083", "G027": "GF081", "G028": "GF080", "G029": "GF079", "G076": "GF107", "G079": "GF108",
    "G081": "GF174", "G088": "GF099", "G092": "GF116", "G102": "GF131", "G106": "GF121", "G111": "GF123",
    "G114": "GF128", "G115": "GF127", "G116": "GF132", "G120": "GF133", "G124": "GF130", "G131": "GF143",
    "G134": "GF142", "G141": "GF141", "G142": "GF144", "G144": "GF156", "G147": "GF153", "G149": "GF157",
    "G154": "GF158", "G156": "GF149", "G161": "GF172", "G169": "GF170", "G178": "GF184", "G179": "GF185",
    "G185": "GF191", "G187": "GF192", "G189": "GF189", "G199": "GF197", "G215": "GF082", "G221": "GF205",
    "G223": "GF155", "G236": "GF215", "G250": "GF225", "G251": "GF224", "G255": "GF122", "G258": "GF145",
    "G262": "GF247", "G263": "GF242", "G264": "GF246", "G265": "GF236", "G266": "GF237", "G267": "GF243",
    "G268": "GF239", "G269": "GF152", "G270": "GF233", "G272": "GF250", "G273": "GF248", "G275": "GF253",
    "G276": "GF255", "G278": "GF249", "G284": "GF220",
}
EXTRA_SPIRAL = {  # builder-proposed spiralOf for W9 rows W15 §4.4 did not cover
    "G274": "GF065", "G277": "GF001", "G279": "GF249", "G280": "G007", "G281": "GF136", "G282": "GF249",
    "G283": "GF254", "G285": "GF144", "G271": "GF232", "G107": "GF176", "G113": "GF176", "G010": "GF108",
}
EXTRA_FLAGS = {"G283": ["regional"], "G277": ["age_coded"], "GF254": ["gender_coded"], "G279": [], "GF256": []}

CLUSTER_NAMES_W15 = {}
CLUSTER_NAMES_W9 = {}

def parse_gf():
    lines = read("W15_japanese_foundation.md")
    items, cl = [], None
    for i, ln in enumerate(lines):
        m = re.match(r"^### (C\d{2}) (.*)", ln)
        if m:
            cl = m.group(1); CLUSTER_NAMES_W15[cl] = re.sub(r"\s*\(.*?\)\s*$", "", m.group(2)).strip()
        if re.match(r"^\| GF\d{3} \|", ln):
            c = cells(ln)
            items.append(dict(src="W15", id=c[0], cluster=cl, form=c[1], meaning=c[2], reg=c[3], confused=c[4],
                              pri=c[5], lv=c[6], d=int(c[7]), prereqs=split_ids(c[8]), spiral=split_ids(c[9]), line=i + 1))
    return items

def parse_backlinks():
    lines = read("W15_japanese_foundation.md")
    start = next(i for i, l in enumerate(lines) if l.startswith("### 4.4"))
    end = next(i for i, l in enumerate(lines) if i > start and l.startswith("## 5."))
    bl = {}
    for ln in lines[start:end]:
        m = re.match(r"^\| (G\d{3})(?:-(G\d{3}))? \|", ln)
        if m:
            c = cells(ln)
            gfs = re.findall(r"GF\d{3}", c[2])
            if m.group(2) is None:
                bl[m.group(1)] = gfs[0]
    return bl  # ranges (G262-G264, G272-G285) are handled by OVERLAP/EXTRA_SPIRAL

def parse_g():
    lines = read("W9_japanese_curriculum.md")
    items, cl = [], None
    for i, ln in enumerate(lines):
        m = re.match(r"^### (C\d{2}) (.*)", ln)
        if m:
            cl = m.group(1); CLUSTER_NAMES_W9[cl] = re.sub(r"\s*\(.*?\)\s*$", "", m.group(2)).strip()
        if re.match(r"^\| G\d{3} \|", ln):
            c = cells(ln)
            items.append(dict(src="W9", id=c[0], cluster=cl, form=c[1], meaning=c[2], reg=c[3], confused=c[4],
                              pri=c[5], lv=c[6], line=i + 1))
    return items

def gid(x):
    return f"ja.gram.{x}"

def retrofit(gs, gf_by, backlinks):
    """W15 §1.1 rule 3: d = 62 + 16*rank/n (N2) or 80 + 17*rank/n (N1), rank within cluster,
    A before B before C, then table order; then raised to the max of its prerequisites."""
    pri_order = {"A": 0, "B": 1, "C": 2}
    by_cl = {}
    for g in gs:
        by_cl.setdefault((g["cluster"], g["lv"]), []).append(g)
    for (cl, lv), rows in by_cl.items():
        rows.sort(key=lambda r: (pri_order[r["pri"]], r["line"]))
        n = len(rows)
        for rank, r in enumerate(rows, 1):
            if lv == "N2":
                r["d"] = max(63, rhalf(62 + 16 * rank / n))
            else:
                r["d"] = max(81, rhalf(80 + 17 * rank / n))
            r["deriv"] = [f"difficulty: W15 §1.1 rule 3 ({lv} rank {rank}/{n} in {cl}, priority-first)"]
    # anchors: highest-d GF row per cluster
    anchor = {}
    for gf in gf_by.values():
        a = anchor.get(gf["cluster"])
        if a is None or gf["d"] > a["d"] or (gf["d"] == a["d"] and gf["id"] > a["id"]):
            anchor[gf["cluster"]] = gf
    for g in gs:
        sp, how = None, None
        if g["id"] in OVERLAP:
            sp, how = OVERLAP[g["id"]], "overlap with W15 row (spine builder)"
            g["overlap"] = OVERLAP[g["id"]]
            if g["id"] in ("G262", "G263", "G264"):
                how += "; replaces the W15 §4.4 range mapping G262-G264 -> GF238/GF241/GF247, which does not match W9's rows"
            if g["id"] in backlinks and backlinks[g["id"]] != sp:
                how += f"; replaces W15 §4.4 proposal {backlinks[g['id']]}"
        elif g["id"] in backlinks:
            sp, how = backlinks[g["id"]], "W15 §4.4 back-link"
        elif g["id"] in EXTRA_SPIRAL:
            sp, how = EXTRA_SPIRAL[g["id"]], "spine-builder proposal"
        g["spiral"] = [sp] if sp else []
        if sp:
            g["prereqs"] = [sp]
            g["deriv"].append(f"spiralOf/prereq: {how}")
        else:
            a = anchor[g["cluster"]]["id"]
            g["prereqs"] = [a]
            g["deriv"].append(f"prereq: cluster-anchor rule (highest-d W15 row of {g['cluster']} = {a})")
    return gs

KEIGO = [
    ("KG-A", "Keigo social map: sonkeigo / kenjōgo I-II / teineigo / bikago; uchi-soto, rank, setting", 64, ["GF244", "GF245", "GF227"], None, "K-A"),
    ("KG-B", "Core keigo verb pairs (about 40 verbs, both directions)", 66, ["KG-A", "GF243"], None, "K-B"),
    ("KG-C", "Productive keigo patterns and compound-error detection (double honorifics, in-group lowering, させていただく misuse)", 70, ["KG-B", "G263", "G267"], None, "K-C"),
    ("KG-D", "Business email formula slots (subject, opening, request ladder, cushion, apology, refusal, closing)", 74, ["KG-C"], None, "K-D"),
    ("KG-E", "Phone and counter keigo phrases (receiving, calling, complaints)", 76, ["KG-C"], None, "K-E"),
]
PATCH = [  # proposed patch items from the W11 gap diff (SPINE.md §7)
    dict(id="GP01", cluster="C14", form="~を目的として / ~を目的に / ~を目指して", meaning="purpose in formal/written statements (N2 purpose family)",
         reg="W", pri="A", lv="N2", d=66, prereqs=["GF176", "GF177"], spiral=["GF176"],
         gap="W11 §2 JA grammar 'purpose' family; W15 §4.3 notes the ために family is not itemised in W9"),
    dict(id="GP02", cluster="C21", form="視点の統一: keep one viewpoint across a narrative (passive / てくれる・てもらう / てくる instead of switching subjects)",
         meaning="perspective (視点) consistency in narration and writing cohesion", reg="N", pri="A", lv="N2", d=70,
         prereqs=["GF246", "GF235", "GF239"], spiral=[],
         gap="W11 §2 JA writing 'perspective/viewpoint' (Quartet brush-up); not covered in W9"),
]

def tasks_for(it):
    t = []
    rec = it["register"]["recognitionOnly"]
    cl = it["clusterId"].split(".")[-1]
    if it["kind"] == "module":
        return ["ja.task.K1", "ja.task.K2", "ja.task.K3", "ja.task.K6", "ja.task.K7"] + (
            ["ja.task.K4", "ja.task.T41"] if it["id"].endswith("KG-D") else []) + (
            ["ja.task.K5", "ja.task.T40"] if it["id"].endswith("KG-E") else [])
    if rec:
        t += ["ja.task.T15", "ja.task.T49"]
    else:
        t.append("ja.task.T14")
        if it.get("confusedWith"):
            t.append("ja.task.T15")
    if cl == "C23":
        t.append("ja.task.T57")
    if cl in ("C24", "C25"):
        t.append("ja.task.T56")
    if it["id"].split(".")[-1] in ("GF053", "GF054", "GF055", "GF056", "GF057"):
        t.append("ja.task.T55")
    if it["id"].endswith("GF230"):
        t.append("ja.task.T59")
    if it["register"]["value"] == "casual":
        t.append("ja.task.T29")
    if it.get("priority") == "A" and not rec and it["source"] == "W9":
        t.append("ja.task.T18")
    if it.get("spiralOf"):
        t.append("ja.task.T68")
    if cl in ("C19",) and not rec:
        t.append("ja.task.T18")
    return list(dict.fromkeys(t))

CULTURE_RULES = [  # (predicate on item, strand) — SPINE.md §6
    (lambda it: it["kind"] == "module" or it["id"].split(".")[-1] in ("GF227", "GF243", "GF244", "GF245", "G263", "G267"), "ja.culture.S05"),
    (lambda it: it["id"].endswith(("KG-D", "KG-E")), "ja.culture.S13"),
    (lambda it: "regional" in it["register"]["flags"], "ja.culture.S18"),
    (lambda it: it["id"].endswith(("GF145", "G258", "G007")), "ja.culture.S06"),
    (lambda it: "literary" in it["register"]["flags"], "ja.culture.S20"),
]

VARIANT_GROUPS = [
    ("ja.vg.copula", "copula だ / です / である", [("GF001", "neutral", True), ("GF031", "casual", False), ("GF215", "formal", False), ("G277", "casual", False)]),
    ("ja.vg.teiru", "ている / てる", [("GF226", "neutral", True), ("GF248", "casual", False), ("G273", "casual", False)]),
    ("ja.vg.teshimau", "てしまう / ちゃう", [("GF233", "neutral", True), ("GF250", "casual", False), ("G272", "casual", False)]),
    ("ja.vg.teoku", "ておく / とく", [("GF236", "neutral", True), ("GF251", "casual", False)]),
    ("ja.vg.nakereba", "なければならない / なきゃ", [("GF120", "neutral", True), ("GF252", "casual", False), ("G109", "formal", False)]),
    ("ja.vg.quote", "と言う・と思う / って", [("GF207", "neutral", True), ("GF249", "casual", False), ("G278", "casual", False)]),
    ("ja.vg.node", "ので / んで", [("GF065", "neutral", True), ("G274", "casual", False)]),
    ("ja.vg.janai", "じゃないですか / じゃん", [("GF126", "neutral", True), ("GF253", "casual", False), ("G275", "casual", False)]),
    ("ja.vg.potential", "られる / ら抜き", [("GF234", "neutral", True), ("GF256", "casual", False)]),
]

CANDO_LINKS = {  # W15 §2 checkpoint text names these forms
    "ja.cando.SPI.A2.1": ["GF035", "GF110", "GF219"],
    "ja.cando.SPP.A2.1": ["GF062", "GF065", "GF033", "GF162"],
    "ja.cando.SPI.B1.1": ["GF031"],
}

def build():
    gf = parse_gf()
    gf_by = {x["id"]: x for x in gf}
    backlinks = parse_backlinks()
    g = retrofit(parse_g(), gf_by, backlinks)
    rows = gf + g
    for k in KEIGO:
        rows.append(dict(src="W9-keigo", id=k[0], cluster="C21", form=k[1], meaning=k[1], reg="F", confused="-", pri="A",
                         lv="N2", d=k[2], prereqs=k[3], spiral=[], kind="module", sect=k[5],
                         deriv=[f"difficulty/prereqs: spine-builder placement of W9 §2.2 {k[5]} after the W15 honorific rows"]))
    for p in PATCH:
        rows.append(dict(src="proposed", confused="-", **p, deriv=["patch item (SPINE.md §7)"]))
    by = {r["id"]: r for r in rows}

    # raise d to max of prereqs (topological order); W15 rows are already monotone
    changed = True
    while changed:
        changed = False
        for r in rows:
            m = max([by[p]["d"] for p in r["prereqs"]] + [0])
            if r["d"] < m:
                r.setdefault("deriv", []).append(f"difficulty raised {r['d']}->{m} to meet prereq monotonicity")
                r["d"] = m; changed = True

    items = []
    for r in rows:
        regcode = re.split(r"[/ ]", r["reg"])[0]
        val, flags = REG_MAP[regcode]
        flags = list(flags) + EXTRA_FLAGS.get(r["id"], [])
        rec = r["pri"] == "C" and r["src"] == "W9"
        medium = "spoken" if regcode == "S" else ("written" if regcode in ("W", "L") else "both")
        lv = r["lv"]
        jlpt = re.match(r"(N\d)", lv).group(1) if re.match(r"N\d", lv) else None
        JLPT_CEFR = {"N5": ["A1"], "N4": ["A2"], "N3": ["A2", "B1"], "N2": ["B1", "B2"], "N1": ["B2", "C1"]}  # official JPF ranges (CHANGES_AFTER_REVIEW §3.3)
        extra = [{"framework": "JLPT", "label": jlpt, "confidence": "community-list-approximate", "cefrRange": JLPT_CEFR[jlpt]}] if jlpt else []
        src_file = {"W15": "W15_japanese_foundation.md", "W9": "W9_japanese_curriculum.md",
                    "W9-keigo": "W9_japanese_curriculum.md", "proposed": "W11_curriculum_benchmark.md"}[r["src"]]
        section = {"W15": f"§4.2 {r['cluster']}", "W9": f"§2 {r['cluster']}", "W9-keigo": f"§2.2 {r.get('sect','')}",
                   "proposed": "§2 union checklist (gap)"}[r["src"]]
        it = {
            "id": gid(r["id"]), "lang": LANG, "kind": r.get("kind", "grammar"), "clusterId": f"ja.cl.{r['cluster']}",
            "form": r["form"], "meaning": r["meaning"],
            "confusedWith": None if r["confused"] in ("-", "") else r["confused"],
            "priority": r["pri"], "listedLevel": lv,
            "difficulty": r["d"],
            "difficultySource": {"value": r["d"] if r["src"] == "W15" else None,
                                 "scale": {"W15": "W15", "W9": "W9-derived", "W9-keigo": "builder", "proposed": "builder"}[r["src"]],
                                 "method": "; ".join(r.get("deriv", [])) or "W15 table value"},
            "prereqs": [gid(p) for p in r["prereqs"]],
            "spiralOf": gid(r["spiral"][0]) if r["spiral"] else None,
            "skills": facets(OFFSETS, rec),
            "register": register(val, flags, medium, rec),
            "variantGroup": None, "cultureRefs": [], "canDoRefs": [],
            "frameworkLabels": fw_labels(r["d"], extra),
            "source": r["src"],
            "sources": [{"file": src_file, "section": section, "row": r["id"]}],
            "verification": PROPOSED if r["src"] == "proposed" else UNVERIFIED,
        }
        if r.get("overlap"):
            it["overlapWith"] = gid(r["overlap"])
        if r["src"] == "proposed":
            it["gapRef"] = r["gap"]
        items.append(it)
    by_id = {i["id"]: i for i in items}
    for vgid, name, members in VARIANT_GROUPS:
        for mid, reg, base in members:
            by_id[gid(mid)]["variantGroup"] = vgid
    for it in items:
        for pred, strand in CULTURE_RULES:
            if pred(it):
                it["cultureRefs"].append(strand)
        it["cultureRefs"] = sorted(set(it["cultureRefs"]))
    for cd, ids in CANDO_LINKS.items():
        for x in ids:
            by_id[gid(x)]["canDoRefs"].append(cd)
    for it in items:
        it["taskTypes"] = tasks_for(it)

    # ------------------------------------------------ clusters
    cl_ids = sorted({r["cluster"] for r in rows}, key=lambda c: int(c[1:]))
    clusters = []
    for c in cl_ids:
        names = [n for n in (CLUSTER_NAMES_W9.get(c), CLUSTER_NAMES_W15.get(c)) if n]
        clusters.append({"id": f"ja.cl.{c}", "lang": LANG, "code": c,
                         "name": " / ".join(dict.fromkeys(names)),
                         "foundationOnly": c in ("C23", "C24", "C25", "C27", "C30"),
                         "sources": [{"file": "W15_japanese_foundation.md", "section": "§4.2, §9"}] +
                                    ([{"file": "W9_japanese_curriculum.md", "section": "§2"}] if c in CLUSTER_NAMES_W9 else [])})
    vg = [{"id": v, "lang": LANG, "meaning": n,
           "members": [{"itemId": gid(m), "register": r, "base": b} for m, r, b in mem]} for v, n, mem in VARIANT_GROUPS]

    # ------------------------------------------------ script units + pronunciation
    lines = read("W15_japanese_foundation.md")
    script = []
    for ln in lines:
        if re.match(r"^\| SC-[A-Z0-9]+ \|", ln):
            c = cells(ln)
            d = int(c[2])
            script.append({"id": f"ja.script.{c[0]}", "lang": LANG, "system": "kana", "label": c[1], "difficulty": d,
                           "prereqs": [f"ja.script.{p}" for p in split_ids(c[3])], "spiralOf": None, "note": c[4],
                           "skills": facets({"reading": 0, "listening": 4, "written_production": 6}, False),
                           "taskTypes": ["ja.task.T51"] + (["ja.task.T52"] if "IME" in c[0] or "H" in c[0] else []) + (["ja.task.T53"] if c[0] in ("SC-H4", "SC-H5") else []) + (["ja.task.T23"] if c[0] in ("SC-K3", "SC-K4") else []),
                           "frameworkLabels": fw_labels(d), "sources": [{"file": "W15_japanese_foundation.md", "section": "§3.1", "row": c[0]}],
                           "verification": UNVERIFIED})
    script.append({"id": "ja.script.KF-branch", "lang": LANG, "system": "kanji", "label": "Kanji path (KF nodes generated from KANJIDIC2 at build time; branch flag hanzi-native / kanji-new)",
                   "difficulty": 8, "prereqs": ["ja.script.SC-IME"], "spiralOf": None, "note": "placeholder node: individual KF-<glyph> units are generated, not hand-listed (W15 §3.3)",
                   "skills": facets({"reading": 0, "written_production": 6}, False), "taskTypes": ["ja.task.T64", "ja.task.T65", "ja.task.T01", "ja.task.T45", "ja.task.T46"],
                   "frameworkLabels": fw_labels(8), "sources": [{"file": "W15_japanese_foundation.md", "section": "§3.3"}, {"file": "W9_japanese_curriculum.md", "section": "§4"}],
                   "verification": UNVERIFIED})
    pron = []
    for ln in lines:
        if re.match(r"^\| PA-F\d \|", ln):
            c = cells(ln)
            d = int(c[1]); tid = re.findall(r"T\d{2}", c[4])
            pron.append({"id": f"ja.pron.{c[0]}", "lang": LANG, "kind": "pitch_accent" if c[0] not in ("PA-F1", "PA-F3") else "prosody",
                         "label": c[2], "method": c[3], "difficulty": d, "prereqs": [], "spiralOf": None, "continuesTo": f"ja.pron.W9-{c[5]}",
                         "skills": facets({"listening": 0, "spoken_production": 8}, False),
                         "taskTypes": [f"ja.task.{t}" for t in tid], "frameworkLabels": fw_labels(d),
                         "sources": [{"file": "W15_japanese_foundation.md", "section": "§3.2", "row": c[0]}], "verification": UNVERIFIED})
    for a, b in zip(pron, pron[1:]):
        b["prereqs"] = [a["id"]]
    # W9 §6.3 P1-P7: later passes of the PA-F chain; d assigned by the builder (open issue)
    w9p = {"P1": (40, "PA-F2", "Four accent types (review at N2 depth)", ["T07"]), "P2": (44, "PA-F4", "Perception of contrasts (HVPT, multi-speaker)", ["T08"]),
           "P3": (48, "PA-F5", "Word production with feedback", ["T09"]), "P4": (52, "PA-F6", "Verb and adjective accent classes", ["T10"]),
           "P5": (60, "PA-F8", "Compound and suffix accent", ["T11"]), "P6": (66, "PA-F7", "Phrase level: downstep, phrase reset, final intonation", ["T12"]),
           "P7": (74, None, "Free speech self-check of target words", ["T13"])}
    prev = None
    for k, (d, sp, lab, ts) in w9p.items():
        pre = [f"ja.pron.{sp}"] if sp else []
        if prev:
            pre.append(prev)
        pron.append({"id": f"ja.pron.W9-{k}", "lang": LANG, "kind": "pitch_accent", "label": lab, "difficulty": d,
                     "prereqs": sorted(set(pre)), "spiralOf": f"ja.pron.{sp}" if sp else None,
                     "skills": facets({"listening": 0, "spoken_production": 8}, False),
                     "taskTypes": [f"ja.task.{t}" for t in ts], "frameworkLabels": fw_labels(d),
                     "difficultySource": {"value": None, "scale": "builder", "method": "W9 P-stage placed after its W15 PA-F precursor across B1-B2 (W9 gives no d)"},
                     "sources": [{"file": "W9_japanese_curriculum.md", "section": "§6.3", "row": k}], "verification": UNVERIFIED})
        prev = f"ja.pron.W9-{k}"

    # ------------------------------------------------ task types
    w9 = read("W9_japanese_curriculum.md"); w15 = lines
    tasks = []
    core = {"T01": ("core.script.reading_card", "ja.ext.kanji"), "T02": ("core.script.reading_card", "ja.ext.kanji"), "T03": ("core.script.reading_card", "ja.ext.kanji"),
            "T04": ("core.script.reading_card", "ja.ext.kanji"), "T05": ("core.vocab.recognition", None), "T06": ("core.vocab.listening", None),
            "T07": ("core.pron.prosody_card", "ja.ext.pitch"), "T08": ("core.pron.minimal_pair", "ja.ext.pitch"), "T09": ("core.pron.contour_production", "ja.ext.pitch"),
            "T10": ("core.pron.prosody_card", "ja.ext.pitch"), "T11": ("core.pron.prosody_card", "ja.ext.pitch"), "T12": ("core.pron.shadowing", "ja.ext.pitch"),
            "T13": ("core.speak.prompt_response", None), "T14": ("core.grammar.cloze", None), "T15": ("core.grammar.contrast_choice", None),
            "T16": ("core.grammar.sentence_build", None), "T17": ("core.register.rewrite", "ja.ext.keigo"), "T18": ("core.register.rewrite", None),
            "T19": ("core.grammar.error_fix", None), "T20": ("core.vocab.collocation", None), "T21": ("core.vocab.recognition", "ja.ext.mimetic"),
            "T22": ("core.vocab.idiom", None), "T23": ("core.vocab.loanword", "ja.ext.kana"), "T24": ("core.listen.dictation", None),
            "T25": ("core.listen.dictation", None), "T26": ("core.listen.quick_response", None), "T27": ("core.listen.discourse_function", None),
            "T28": ("core.speak.backchannel_production", None), "T29": ("core.register.reduced_form_decode", None), "T30": ("core.listen.pragmatic_inference", None),
            "T31": ("core.pron.shadowing", None), "T32": ("core.read.timed", None), "T33": ("core.read.info_retrieval", None), "T34": ("core.read.integrated", None),
            "T35": ("core.write.summary", None), "T36": ("core.speak.retell", None), "T37": ("core.speak.fluency_432", None), "T38": ("core.speak.prompt_response", None),
            "T39": ("core.speak.roleplay", None), "T40": ("core.speak.roleplay", "ja.ext.keigo"), "T41": ("core.write.email_letter", "ja.ext.keigo"),
            "T42": ("core.write.essay", None), "T43": ("core.write.format_conventions", "ja.ext.genko"), "T44": ("core.grammar.connector", None),
            "T45": ("core.script.typing", "ja.ext.kanji"), "T46": ("core.vocab.false_friend", "ja.ext.kanji"), "T47": ("core.assess.mock_section", None),
            "T48": ("core.grammar.error_bank", None), "T49": ("core.read.extensive_capture", None), "T50": ("core.listen.extensive", None),
            "T51": ("core.script.recognition", "ja.ext.kana"), "T52": ("core.script.typing", "ja.ext.kana"), "T53": ("core.listen.dictation", "ja.ext.kana"),
            "T54": ("core.pron.prosody_card", "ja.ext.pitch"), "T55": ("core.morph.counter_number", "ja.ext.counter"), "T56": ("core.morph.conjugation_typed", None),
            "T57": ("core.grammar.cloze", None), "T58": ("core.grammar.sentence_build", None), "T59": ("core.grammar.contrast_choice", None),
            "T60": ("core.write.dialogue_completion", None), "T61": ("core.speak.prompt_response", None), "T62": ("core.speak.picture_description", None),
            "T63": ("core.read.info_retrieval", None), "T64": ("core.script.reading_card", "ja.ext.kanji"), "T65": ("core.script.component", "ja.ext.kanji"),
            "T66": ("core.assess.probe", None), "T67": ("core.pron.minimal_pair", "ja.ext.counter"), "T68": ("core.grammar.spiral_linkback", None)}
    for src, ls, sect in (("W9_japanese_curriculum.md", w9, "§8"), ("W15_japanese_foundation.md", w15, "§6.4")):
        for ln in ls:
            if re.match(r"^\| T\d{2} \|", ln):
                c = cells(ln)
                if c[0] in [t["code"] for t in tasks]:
                    continue
                cc, ext = core[c[0]]
                tasks.append({"id": f"ja.task.{c[0]}", "code": c[0], "lang": LANG, "name": c[1].rstrip("*").strip(), "coreType": cc, "extension": ext,
                              "skillsRaw": c[2], "modality": c[3], "session": c[4], "autoGrade": c[5], "notes": c[6] if len(c) > 6 else "",
                              "sources": [{"file": src, "section": sect, "row": c[0]}], "verification": UNVERIFIED})
    for k, name, cc in (("K1", "Keigo verb-pair production", "core.register.rewrite"), ("K2", "Keigo transform (= T17)", "core.register.rewrite"),
                        ("K3", "Who-is-raised / who-is-lowered diagram choice", "core.register.situation_choice"), ("K4", "Email-slot cloze", "core.grammar.cloze"),
                        ("K5", "Phone cloze (audio)", "core.grammar.cloze"), ("K6", "Double-honorific error spotting", "core.grammar.error_fix"),
                        ("K7", "Keigo role-play (= T39)", "core.speak.roleplay"), ("K8", "Cushion-phrase selection", "core.register.situation_choice")):
        tasks.append({"id": f"ja.task.{k}", "code": k, "lang": LANG, "name": name, "coreType": cc, "extension": "ja.ext.keigo",
                      "skillsRaw": "", "modality": "screen/audio", "session": "micro", "autoGrade": "partial", "notes": "W9 keigo card subset",
                      "sources": [{"file": "W9_japanese_curriculum.md", "section": "§8 (keigo card subset)", "row": k}], "verification": UNVERIFIED})
    for k, name, cc, gap in (("TP01", "Reading-strategy card (skim, scan, infer, predict; Quartet-style strategy list)", "core.read.strategy_card", "W11 §2 JA reading strategies"),
                             ("TP02", "Describe a chart or figure (presentation and lecture with data)", "core.speak.data_description", "W11 §2 JA speaking/listening with graphs")):
        tasks.append({"id": f"ja.task.{k}", "code": k, "lang": LANG, "name": name, "coreType": cc, "extension": None, "skillsRaw": "R" if k == "TP01" else "S/L",
                      "modality": "screen", "session": "both", "autoGrade": "partial", "notes": "proposed patch", "gapRef": gap,
                      "sources": [{"file": "W11_curriculum_benchmark.md", "section": "§2"}], "verification": PROPOSED})
    for t in ("core.culture.capsule", "core.culture.pragmatics_card"):
        pass

    # ------------------------------------------------ vocab bands (W15 B1-B5 + W9 B6-B10, one ladder)
    VB = [("B01", "B1", "W15", 1, 1000, 0, 24, "N5 (about 800 words) plus first N4"),
          ("B02", "B2", "W15", 1001, 2000, 20, 38, "N4 (about 1,500 cumulative)"),
          ("B03", "B3", "W15", 2001, 3000, 36, 52, "first half of N3"),
          ("B04", "B4", "W15", 3001, 4000, 48, 62, "second half of N3 (about 3,750 cumulative)"),
          ("B05", "B5", "W15", 4001, 5000, 58, 72, "N3 leftover and early N2"),
          ("B06", "B6", "W9", 5001, 6000, 66, 80, "N2 leftover (S0)"),
          ("B07", "B7", "W9", 6001, 7000, 74, 84, "news and workplace, first N1 (S1)"),
          ("B08", "B8", "W9", 7001, 8000, 80, 88, "N1 core: society, economy, abstract (S1-S2)"),
          ("B09", "B9", "W9", 8001, 9000, 86, 92, "N1 and educated reading, katakana business (S2)"),
          ("B10", "B10", "W9", 9001, 10000, 90, 97, "written register, literary-leaning kango (S3)"),
          ("B11", "B10+", "W9", 10001, 12000, 95, 100, "optional, beyond N1; lookup + capture")]
    bands = []
    for i, (bid, leg, src, a, b, lo, hi, cov) in enumerate(VB):
        bands.append({"id": f"ja.vocab.{bid}", "lang": LANG, "legacyIds": [f"{src}:{leg}"], "rankFrom": a, "rankTo": b,
                      "difficultyWindow": [lo, hi], "difficulty": lo, "approxSize": b - a + 1, "coverage": cov,
                      "prereqs": [f"ja.vocab.{VB[i-1][0]}"] if i else [], "spiralOf": None,
                      "taskTypes": ["ja.task.T05", "ja.task.T06"] + (["ja.task.T64"] if src == "W15" else ["ja.task.T01", "ja.task.T20"]),
                      "frameworkLabels": fw_labels(hi), "cultureRefs": ["ja.culture.S04"] if bid == "B01" else (["ja.culture.S08"] if bid in ("B02", "B03") else []),
                      "sources": [{"file": "W15_japanese_foundation.md" if src == "W15" else "W9_japanese_curriculum.md", "section": "§5.1" if src == "W15" else "§3.1", "row": leg}],
                      "verification": UNVERIFIED})
    lexsets = [{"id": "ja.lex.KOTOWAZA", "lang": LANG, "name": "ことわざ (proverbs) set, about 60 items", "difficultyWindow": [66, 90],
                "status": "proposed", "gapRef": "W11 §2 JA vocabulary 'proverbs' (W9 has idioms and yojijukugo but no proverb set)",
                "cultureRefs": [], "taskTypes": ["ja.task.T22"], "verification": PROPOSED},
               {"id": "ja.lex.MIMETIC", "lang": LANG, "name": "Mimetics: 30 foundation items (W15 §5.2) + 150 W9 items (W9 §3.4)", "difficultyWindow": [30, 85],
                "status": "source", "cultureRefs": ["ja.culture.S08"], "taskTypes": ["ja.task.T21"], "verification": UNVERIFIED},
               {"id": "ja.lex.YOJI", "lang": LANG, "name": "Yojijukugo 100 (W9 §3.6)", "difficultyWindow": [66, 95], "status": "source",
                "cultureRefs": [], "taskTypes": ["ja.task.T22"], "verification": UNVERIFIED}]

    # ------------------------------------------------ can-dos
    cando = []
    skills5 = [("REA", "reading"), ("LIS", "listening"), ("SPI", "spoken_interaction"), ("SPP", "spoken_production"), ("WRP", "written_production")]
    for ln in lines:
        m = re.match(r"^\| (A1|A2|B1) \| \d+-\d+ \| N\d", ln)
        if m:
            c = cells(ln)
            lab = c[0]
            for k, (ab, sk) in enumerate(skills5):
                cid = f"ja.cando.{ab}.{lab}.1"
                cando.append({"id": cid, "lang": LANG, "framework": "CEFR", "level": lab, "cefrPivot": lab, "skill": sk,
                              "text": {"en": c[5 + k]}, "difficulty": MAIN_MILESTONES[lab],
                              "requires": {"grammar": [gid(x) for x in CANDO_LINKS.get(cid, [])]},
                              "sources": [{"file": "W15_japanese_foundation.md", "section": "§2", "row": lab}], "verification": UNVERIFIED})
    stage_d = {"S0": 79, "S1": 83, "S2": 90, "S3": 97}
    for head, ab, sk, col in (("### 1.2 Reading", "REA", "reading", (1, 2)), ("### 1.3 Listening", "LIS", "listening", (1, 2)),
                              ("### 1.4 Speaking", "SPP", "spoken_production", (2, 3)), ("### 1.5 Writing", "WRP", "written_production", (1, 2))):
        s = next(i for i, l in enumerate(w9) if l.startswith(head))
        for ln in w9[s:s + 14]:
            if re.match(r"^\| S\d \|", ln):
                c = cells(ln)
                d = stage_d[c[0]]
                cando.append({"id": f"ja.cando.{ab}.{c[0]}", "lang": LANG, "framework": "W9-stage", "level": c[0], "cefrPivot": label_of(d),
                              "skill": sk, "text": {"en": " | ".join(c[x] for x in col)}, "difficulty": d, "requires": {},
                              "sources": [{"file": "W9_japanese_curriculum.md", "section": head[4:], "row": c[0]}], "verification": UNVERIFIED})
    s = next(i for i, l in enumerate(w9) if l.startswith("### 6.1 Functions"))
    n = 0
    for ln in w9[s:s + 16]:
        c = cells(ln) if ln.startswith("| ") else []
        if len(c) == 3 and c[0] not in ("Function",) and not c[0].startswith("---"):
            n += 1
            gref = [gid(x) for x in re.findall(r"G\d{3}", c[2])]
            cref = [f"ja.cl.{x}" for x in re.findall(r"C\d{2}", c[2])]
            cando.append({"id": f"ja.cando.FN.{n:02d}", "lang": LANG, "framework": "W9-function", "level": "S1-S3", "cefrPivot": "C1",
                          "skill": "spoken_interaction", "text": {"en": f"{c[0]}: {c[1]}"}, "difficulty": 90,
                          "requires": {"grammar": gref, "clusters": cref},
                          "sources": [{"file": "W9_japanese_curriculum.md", "section": "§6.1", "row": c[0]}], "verification": UNVERIFIED})
            for x in gref:
                by_id[x]["canDoRefs"].append(f"ja.cando.FN.{n:02d}")

    strands = load_strands(LANG)
    return dict(items=items, clusters=clusters, vg=vg, script=script, pron=pron, tasks=tasks, bands=bands,
                lexsets=lexsets, cando=cando, strands=strands)
