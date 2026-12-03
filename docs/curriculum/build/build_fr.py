"""French pack: W16 (FF, Pre-A1-A2) + W10 (B1-C1) with W16 Appendix A graph, rescaled W16 -> unified."""
import re
from common import *
from culture import load_strands

LANG = "fr"
W10C = "PT|FU|SJ|CD|PR|RL|PS|PP|NM|CN|DR|MR|NG|GR|RG|AR|PV|AJ|SX|OR|MD"
ORTHO = {"OR", "PP", "AR", "AJ"}

def offsets(cl):
    w = 12 if cl == "PP" else (8 if cl in ORTHO else 4)  # W16 6.2; default written +4 is a builder choice
    return {"reading": 0, "listening": 2, "spoken_interaction": 4, "spoken_production": 4, "written_production": w}

def fid(x):
    if x.startswith("FP"):
        return f"fr.pron.{x}"
    return f"fr.gram.{x}"

REG = {  # id -> (value, flags, medium)
    "FF061": ("neutral", [], "both"), "FF063": ("casual", ["spoken"], "spoken"), "FF064": ("casual", ["spoken"], "spoken"),
    "FF065": ("formal", ["written"], "written"), "FF053": ("casual", ["spoken"], "spoken"),
    "RG01": ("casual", ["spoken"], "spoken"), "RG02": ("casual", ["spoken"], "spoken"), "RG04": ("formal", ["written"], "written"),
    "RG05": ("casual", ["spoken"], "spoken"), "RG07": ("formal", ["written", "business"], "written"), "RG09": ("casual", ["spoken"], "spoken"),
    "RG10": ("casual", ["spoken"], "spoken"), "RG11": ("slang", ["youth", "spoken"], "spoken"), "RG14": ("neutral", ["regional"], "both"),
    "MR03": ("casual", ["spoken"], "spoken"), "PR18": ("casual", ["spoken"], "spoken"),
    "PT10": ("formal", ["literary", "written"], "written"), "PT11": ("formal", ["literary", "written"], "written"),
    "SJ16": ("formal", ["literary", "written"], "written"), "SJ14": ("formal", ["literary"], "written"), "DR07": ("formal", ["literary"], "written"),
    "GR08": ("formal", ["written"], "written"), "GR09": ("formal", ["written"], "written"), "MR07": ("formal", ["written"], "written"),
    "PS07": ("formal", ["written"], "written"), "NM06": ("formal", ["written"], "written"), "PT12": ("formal", ["written"], "written"),
    "FRP03": ("formal", ["written"], "written"), "FRP05": ("formal", ["written"], "written"), "FRP06": ("formal", ["literary"], "written"),
    "FRP07": ("formal", ["literary", "written"], "written"), "FRP08": ("formal", ["written"], "written"), "FRP02": ("casual", ["spoken"], "both"),
}
CL_TASKS = {"VB": ["T02", "T03"], "NU": ["T47"], "PT": ["T02", "T17"], "FU": ["T02", "T17"], "SJ": ["T05", "T06"], "CD": ["T19", "T02"],
            "PR": ["T04"], "RL": ["T18"], "PS": ["T14"], "PP": ["T16"], "NM": ["T13"], "CN": ["T10", "T11"], "DR": ["T15"],
            "MR": ["T35", "T17"], "NG": ["T17", "T35"], "GR": ["T35", "T17"], "RG": ["T12", "T23"], "AR": ["T01", "T17"],
            "PV": ["T17", "T08"], "AJ": ["T16", "T17"], "SX": ["T35", "T17"], "OR": ["T21", "T17"], "MD": ["T02", "T35"]}
CULTURE = {"FF061": ["S05"], "FF001": ["S04"], "FF062": ["S04"], "FF063": ["S04"], "RG02": ["S04"], "RG08": ["S04"],
           "RG14": ["S15"], "FF010": ["S15"], "OR01": ["S16"], "OR02": ["S16"], "FF098": ["S16"], "RG06": ["S16"],
           "CN15": ["S18"], "CN16": ["S18"], "CN06": ["S18"], "DR08": ["S18"], "PT10": ["S20"], "PT11": ["S20"], "SJ16": ["S20"],
           "DR07": ["S20"], "FRP07": ["S20"], "RG07": ["S08"], "FF065": ["S08"], "RG11": ["S14"], "RG12": ["S17"], "FRP02": ["S17"]}
VARIANT_GROUPS = [
    ("fr.vg.negation", "ne … pas / ne-drop", [("FF054", "neutral", True), ("RG01", "casual", False)]),
    ("fr.vg.question", "question forms", [("FF090", "neutral", True), ("FF092", "formal", False), ("RG04", "formal", False), ("RG05", "casual", False)]),
    ("fr.vg.nous_on", "nous / on", [("FF001", "neutral", True), ("RG02", "casual", False)]),
    ("fr.vg.letter", "message / formal letter formulae", [("FF065", "neutral", True), ("RG07", "formal", False)]),
]
PATCH = [
    ("FRP01", "GR", 76, "Adjectif verbal vs participe présent: spelling and agreement (fatigant/fatiguant, négligent/négligeant, convaincant/convainquant)", ["GR02"], "GR02", "B", "W11 §2 FR grammar: participles incl. verbal adjective"),
    ("FRP02", "AJ", 70, "Exaggeration and intensification (mourir de faim, un monde fou, archi-/hyper-/super-, être crevé)", ["AJ04"], "AJ04", "B", "W11 §2 FR functions: exaggerate"),
    ("FRP03", "DR", 86, "Source modalisation in synthèse (selon X, à en croire, X aurait déclaré, il semblerait que)", ["DR08", "FU04"], "DR08", "A", "DR has no C1 node; DALF C1 synthèse (W11 §2 FR skills)"),
    ("FRP04", "CD", 87, "Hypothesis in formal argument: pour peu que, si tant est que, pour autant que + subjonctif", ["CD07", "SJ07"], "CD07", "B", "CD has no C1 node"),
    ("FRP05", "PS", 85, "Impersonal objectivity in academic writing (il convient de, il importe que, il est à noter que)", ["PS06", "PS07"], "PS06", "B", "PS has no C1 node"),
    ("FRP06", "NG", 88, "Stylistic negation: ne seul with pouvoir/savoir/oser/cesser (je ne saurais dire); ne … point/guère in reading", ["NG03"], "NG03", "C", "NG has no C1 node"),
    ("FRP07", "PT", 89, "Written narrative tense choice: passé simple (3rd person) vs passé composé in own narrative or biography", ["PT10", "PT07"], "PT10", "C", "PT has no C1 node"),
    ("FRP09", "NM", 52, "Recognising word families: -tion/-ment/-age/-eur nouns and -able adjectives from known verbs (receptive, reading and listening)", ["FF043", "FF042"], "FF043", "B", "NM has no B1 node (continuity gap A2 -> B2)"),
    ("FRP08", "RL", 85, "Relatives in dense formal style (auquel cas, lequel as disambiguating subject, relative + infinitive: un endroit où dormir)", ["RL04", "RL09"], "RL04", "C", "RL has no C1 node"),
]

def build():
    w16 = read("W16_french_foundation.md"); w10 = read("W10_french_curriculum.md")
    names = {"VB": "Verb morphology (foundation only)", "NU": "Numbers, time, dates (foundation only)"}
    for ln in w10:
        m = re.match(rf"^### 2\.\d+ ({W10C}) – (.*?) \(\d+\)", ln)
        if m:
            names[m.group(1)] = m.group(2)
    rows = []
    for i, ln in enumerate(w16):
        if re.match(r"^\| FF\d{3} \|", ln):
            c = cells(ln)
            rows.append(dict(src="W16", id=c[0], key=c[1], cl=c[2], listed=c[3], d0=int(c[4]), form=c[5], example=c[6], err=c[7],
                             prereqs=split_ids(c[8]), spiral=split_ids(c[9]), pri=None))
    appx = {}
    for ln in w16:
        if re.match(rf"^\| ({W10C})\d{{2}} \| \d+ \|", ln):
            c = cells(ln)
            appx[c[0]] = dict(d0=int(c[1]), milestone=c[2], prereqs=split_ids(c[3]), spiral=split_ids(c[4]))
    for ln in w10:
        if re.match(rf"^\| ({W10C})\d{{2}} \| (B1|B1\+|B2|B2\+|C1) \|", ln):
            c = cells(ln)
            a = appx[c[0]]
            rows.append(dict(src="W10", id=c[0], cl=c[0][:2], listed=c[1], d0=a["d0"], form=c[2], example=c[3], err=c[4],
                             prereqs=a["prereqs"], spiral=a["spiral"], pri=c[5]))
    for pid, cl, d, form, pre, sp, pri, gap in PATCH:
        rows.append(dict(src="proposed", id=pid, cl=cl, listed=label_of(d), d0=None, dU=d, form=form, example="", err="",
                         prereqs=pre, spiral=[sp], pri=pri, gap=gap))
    items = []
    for r in rows:
        d = r["dU"] if r["src"] == "proposed" else rescale("W16", r["d0"])
        rec = bool(re.search(r"recogni", r["form"], re.I) or re.search(r"none; (low-frequency )?recognition|not a production target", r["err"], re.I))
        val, flags, med = REG.get(r["id"], ("neutral", [], "both"))
        tasks = ([f"fr.task.T34", "fr.task.T33", "fr.task.T06" if r["cl"] == "SJ" else "fr.task.T32"] if rec else  # T33 added (F-06): typed comprehension route; T32 is mockOnly, T34 readOnly
                 [f"fr.task.{t}" for t in CL_TASKS[r["cl"]]] + ["fr.task.T46"])
        if val in ("casual", "slang") and not rec:
            tasks.append("fr.task.T12")
        if r["id"] in ("FF064", "RG01", "RG10") or (val == "casual" and rec):
            tasks.append("fr.task.T23")
        delf = []
        if d >= 45 and r["src"] != "W16":
            delf = [{"framework": "DELF_DALF", "label": main_label(d), "confidence": "derived-from-difficulty"}]
        it = {"id": fid(r["id"]), "lang": LANG, "kind": "grammar", "clusterId": f"fr.cl.{r['cl']}", "form": r["form"],
              "meaning": r.get("key") or r["form"], "examplePattern": r["example"] or None, "commonError": r["err"] or None,
              "confusedWith": None, "priority": r["pri"], "listedLevel": r["listed"],
              "difficulty": d,
              "difficultySource": {"value": r["d0"], "scale": "W16" if r["src"] != "proposed" else "builder",
                                   "method": ("W16 §2 table" if r["src"] == "W16" else "W16 Appendix A") + "; rescaled W16 -> unified" if r["src"] != "proposed" else "patch item (SPINE.md §7)"},
              "prereqs": [fid(p) for p in r["prereqs"]], "spiralOf": fid(r["spiral"][0]) if r["spiral"] else None,
              "skills": facets(offsets(r["cl"]), rec), "register": register(val, flags, med, rec),
              "variantGroup": None, "cultureRefs": [f"fr.culture.{s}" for s in CULTURE.get(r["id"], [])], "canDoRefs": [],
              "frameworkLabels": fw_labels(d, delf), "source": r["src"],
              "sources": [{"file": {"W16": "W16_french_foundation.md", "W10": "W10_french_curriculum.md", "proposed": "W11_curriculum_benchmark.md"}[r["src"]],
                           "section": {"W16": "§2", "W10": "§2 + W16 Appendix A", "proposed": "§2 union checklist (gap)"}[r["src"]], "row": r["id"]}],
              "verification": PROPOSED if r["src"] == "proposed" else UNVERIFIED,
              "taskTypes": list(dict.fromkeys(tasks))}
        if r["src"] == "proposed":
            it["gapRef"] = r["gap"]
        items.append(it)
    by = {i["id"]: i for i in items}
    for vg, n, mem in VARIANT_GROUPS:
        for m, _, _ in mem:
            by[fid(m)]["variantGroup"] = vg
    clusters = [{"id": f"fr.cl.{c}", "lang": LANG, "code": c, "name": names[c], "foundationOnly": c in ("VB", "NU"),
                 "sources": [{"file": "W16_french_foundation.md", "section": "§2, §7.2"}] + ([] if c in ("VB", "NU") else [{"file": "W10_french_curriculum.md", "section": "§2"}])}
                for c in ["VB", "NU"] + W10C.split("|")]
    vgs = [{"id": v, "lang": LANG, "meaning": n, "members": [{"itemId": fid(m), "register": rg, "base": b} for m, rg, b in mem]} for v, n, mem in VARIANT_GROUPS]

    # pronunciation FP01-FP18
    pron = []
    ptask = {"phoneme": ["fr.task.T24", "fr.task.T28"], "prosody": ["fr.task.T26", "fr.task.T27"], "liaison": ["fr.task.T25", "fr.task.T21"]}
    for ln in w16:
        if re.match(r"^\| FP\d{2} \|", ln):
            c = cells(ln)
            d = rescale("W16", int(c[3]))
            pron.append({"id": f"fr.pron.{c[0]}", "lang": LANG, "kind": c[1], "label": c[2], "difficulty": d,
                         "difficultySource": {"value": int(c[3]), "scale": "W16", "method": "W16 §4.3; rescaled"},
                         "prereqs": [fid(p) for p in split_ids(c[4])], "spiralOf": None, "continuesTo": c[5],
                         "skills": facets({"listening": 2, "spoken_production": 4}, False),
                         "taskTypes": ptask[c[1]] + (["fr.task.T47"] if c[0] == "FP18" else []),
                         "frameworkLabels": fw_labels(d), "cultureRefs": [],
                         "sources": [{"file": "W16_french_foundation.md", "section": "§4.3", "row": c[0]}], "verification": UNVERIFIED})

    # task types
    core = {"T01": ("core.vocab.gender_article", "fr.ext.gender"), "T02": ("core.morph.conjugation_typed", None), "T03": ("core.morph.conjugation_oral", None),
            "T04": ("core.grammar.transform", None), "T05": ("core.grammar.cloze", "fr.ext.subjonctif"), "T06": ("core.grammar.contrast_choice", "fr.ext.subjonctif"),
            "T07": ("core.vocab.false_friend", None), "T08": ("core.vocab.collocation", None), "T09": ("core.vocab.idiom", None), "T10": ("core.grammar.connector", None),
            "T11": ("core.grammar.connector", None), "T12": ("core.register.rewrite", None), "T13": ("core.grammar.transform", None), "T14": ("core.grammar.transform", None),
            "T15": ("core.grammar.transform", None), "T16": ("core.grammar.error_fix", "fr.ext.agreement"), "T17": ("core.grammar.error_fix", None),
            "T18": ("core.grammar.transform", None), "T19": ("core.grammar.cloze", None), "T20": ("core.write.translation_check", None),
            "T21": ("core.listen.dictation", None), "T22": ("core.listen.partial_dictation_native", None), "T23": ("core.register.reduced_form_decode", None),
            "T24": ("core.pron.minimal_pair", None), "T25": ("core.pron.prosody_card", "fr.ext.liaison"), "T26": ("core.pron.prosody_card", None),
            "T27": ("core.pron.shadowing", None), "T28": ("core.pron.contour_production", None), "T29": ("core.listen.exam_mc", None),
            "T30": ("core.listen.gist_detail", None), "T31": ("core.listen.quick_response", None), "T32": ("core.read.exam_mc", None), "T33": ("core.read.timed", None),
            "T34": ("core.read.extensive_capture", None), "T35": ("core.speak.prompt_response", None), "T36": ("core.speak.prompt_response", None),
            "T37": ("core.speak.oral_exam_mock", None), "T38": ("core.speak.debate", None), "T39": ("core.speak.fluency_432", None), "T40": ("core.write.email_letter", None),
            "T41": ("core.write.essay", None), "T42": ("core.write.email_letter", None), "T43": ("core.write.summary", None), "T44": ("core.write.synthesis", None),
            "T45": ("core.write.paraphrase", None), "T46": ("core.grammar.error_bank", None), "T47": ("core.listen.numbers_audio", None), "T48": ("core.mediation.relay", None)}
    tasks = []
    s = next(i for i, l in enumerate(w10) if l.startswith("## 8. Task-type"))
    for ln in w10[s:s + 60]:
        if re.match(r"^\| T\d{2} \|", ln):
            c = cells(ln); cc, ext = core[c[0]]
            tasks.append({"id": f"fr.task.{c[0]}", "code": c[0], "lang": LANG, "name": c[1], "coreType": cc, "extension": ext, "skillsRaw": c[2],
                          "modality": c[3], "session": c[4], "autoGrade": c[5], "notes": c[6],
                          "sources": [{"file": "W10_french_curriculum.md", "section": "§8", "row": c[0]}], "verification": UNVERIFIED})
    tasks.append({"id": "fr.task.TP01", "code": "TP01", "lang": LANG, "name": "Learning-strategy card (Beacco 'stratégies d'apprentissage': cognate inference, reformulation, note-taking)",
                  "coreType": "core.read.strategy_card", "extension": None, "skillsRaw": "R/L", "modality": "screen", "session": "micro", "autoGrade": "partial",
                  "notes": "proposed patch", "gapRef": "W11 §2 FR culture/strategies (Beacco chapter)", "sources": [{"file": "W11_curriculum_benchmark.md", "section": "§2"}], "verification": PROPOSED})

    # vocab bands
    VB = [("B01", "V-3", ["V0"], 1, 150, 0, 8), ("B02", "V-2", ["V0"], 151, 600, 8, 22), ("B03", "V-1", ["V0", "V1"], 601, 1500, 22, 38),
          ("B04", "V0", ["V1"], 1501, 2500, 38, 46), ("B05", "V1", ["V2"], 2501, 3500, 46, 54), ("B06", "V2", ["V3"], 3501, 5000, 54, 64),
          ("B07", "V3", ["V4"], 5001, 7000, 64, 74), ("B08", "V4", ["V5"], 7001, 10000, 74, 86)]
    bands = []
    for i, (bid, l16, l10, a, b, lo, hi) in enumerate(VB):
        lo2, hi2 = rescale("W16", lo), rescale("W16", hi)
        bands.append({"id": f"fr.vocab.{bid}", "lang": LANG, "legacyIds": [f"W16:{l16}"] + [f"W10:{x}" for x in l10], "rankFrom": a, "rankTo": b,
                      "difficultyWindow": [lo2, hi2], "difficulty": lo2, "approxSize": b - a + 1,
                      "difficultySource": {"value": [lo, hi], "scale": "W16", "method": "W16 §3.1 d range; rescaled"},
                      "prereqs": [f"fr.vocab.{VB[i-1][0]}"] if i else [], "spiralOf": None,
                      "taskTypes": ["fr.task.T01", "fr.task.T08"] + (["fr.task.T07"] if i >= 2 else []) + (["fr.task.T34"] if i >= 4 else []),
                      "frameworkLabels": fw_labels(hi2), "cultureRefs": ["fr.culture.S01"] if bid == "B03" else [],
                      "lexicalDifficultyAnchors": "W16 §3.1 rank->d anchors (apply the W16 transform after the anchor function)",
                      "sources": [{"file": "W16_french_foundation.md", "section": "§3.1", "row": l16}, {"file": "W10_french_curriculum.md", "section": "§3.1", "row": ",".join(l10)}],
                      "verification": UNVERIFIED})
    lexsets = [{"id": "fr.lex.IDIOMS150", "lang": LANG, "name": "Expressions idiomatiques 150 (W10 §3.5)", "difficultyWindow": [56, 90], "status": "source",
                "cultureRefs": [], "taskTypes": ["fr.task.T09"], "verification": UNVERIFIED},
               {"id": "fr.lex.CONNECTORS90", "lang": LANG, "name": "Connector inventory about 90 (W10 §3.7)", "difficultyWindow": [9, 88], "status": "source",
                "cultureRefs": [], "taskTypes": ["fr.task.T10"], "verification": UNVERIFIED}]

    # can-dos
    cando = []
    ab = {"listening": "LIS", "reading": "REA", "spoken_interaction": "SPI", "spoken_production": "SPP", "written_interaction": "WRI",
          "written_production": "WRP", "mediation": "MED", "online_interaction": "ONL"}
    for ln in w16:
        if re.match(r"^\| fr\.cando\.", ln):
            c = cells(ln)
            d = rescale("W16", int(c[3]))
            req = [fid(x) for x in split_ids(c[6])]
            cando.append({"id": c[0], "lang": LANG, "framework": "CEFR", "level": c[2], "cefrPivot": c[2], "skill": c[1], "text": {"en": c[4]},
                          "checkpoint": c[5], "difficulty": d, "requires": {"grammar": req},
                          "sources": [{"file": "W16_french_foundation.md", "section": "§1.3", "row": c[0]}], "verification": UNVERIFIED})
            for x in req:
                by[x]["canDoRefs"].append(c[0])
    sk, n = None, {}
    for ln in w10[30:70]:
        m = re.match(r"^\*\*(Listening|Reading|Speaking|Writing)\*\*", ln)
        if m:
            sk = {"Listening": "listening", "Reading": "reading", "Speaking": "spoken_production", "Writing": "written_production"}[m.group(1)]
        m = re.match(r"^\| (B1|B1\+|B2|B2\+|C1)( \(start\))? \|", ln)
        if m and sk:
            c = cells(ln); lab = m.group(1)
            cid = f"fr.cando.{ab[sk]}.{lab}.W10"
            cando.append({"id": cid, "lang": LANG, "framework": "CEFR", "level": lab, "cefrPivot": lab, "skill": sk, "text": {"en": c[1]},
                          "checkpoint": c[2], "difficulty": LABEL_UPPER[lab], "requires": {},
                          "sources": [{"file": "W10_french_curriculum.md", "section": "§1.2", "row": f"{sk} {lab}"}], "verification": UNVERIFIED})
    s = next(i for i, l in enumerate(w10) if l.startswith("### 6.1 Functions"))
    k = 0
    for ln in w10[s:s + 20]:
        c = cells(ln) if ln.startswith("| ") else []
        if len(c) == 4 and c[1] in ("B1", "B1+", "B2", "B2+", "C1"):
            k += 1
            ids = []
            for m in re.finditer(rf"({W10C})(\d{{2}})(?:–(?:{W10C})?(\d{{2}}))?", c[3]):
                pre, a_, b_ = m.group(1), int(m.group(2)), m.group(3)
                for x in range(a_, (int(b_) if b_ else a_) + 1):
                    ids.append(fid(f"{pre}{x:02d}"))
            cid = f"fr.cando.FN.{k:02d}"
            cando.append({"id": cid, "lang": LANG, "framework": "W10-function", "level": c[1], "cefrPivot": c[1], "skill": "spoken_interaction",
                          "text": {"en": f"{c[0]}: {c[2]}"}, "difficulty": LABEL_UPPER[c[1]], "requires": {"grammar": ids},
                          "sources": [{"file": "W10_french_curriculum.md", "section": "§6.1", "row": c[0]}], "verification": UNVERIFIED})
            for x in ids:
                by[x]["canDoRefs"].append(cid)
    for i in items:
        i["canDoRefs"] = sorted(set(i["canDoRefs"]))
    return dict(items=items, clusters=clusters, vg=vgs, script=[], pron=pron, tasks=tasks, bands=bands, lexsets=lexsets,
                cando=cando, strands=load_strands(LANG))
