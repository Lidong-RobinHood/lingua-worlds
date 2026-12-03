"""Spanish pack: W17 (ES001-ES149) rescaled W17 -> unified, plus proposed C1 patch items."""
import re
from common import *
from culture import load_strands

LANG = "es"
OFFSETS = {"reading": 0, "listening": 4, "spoken_interaction": 8, "spoken_production": 8, "written_production": 6}

def eid(x):
    return f"es.gram.{x}"

REG = {"ES134": ("casual", ["spoken", "youth"], "spoken"), "ES135": ("casual", ["spoken"], "spoken"), "ES138": ("casual", ["spoken"], "spoken"),
       "ES136": ("formal", ["written", "business"], "written"), "ES137": ("neutral", ["regional"], "spoken"), "ES096": ("neutral", ["regional"], "both"),
       "ES091": ("formal", ["literary", "written"], "written"), "ES065": ("formal", ["literary", "written"], "written"), "ES121": ("formal", ["written"], "written"),
       "ES100": ("formal", ["written"], "written"), "ES124": ("formal", ["written"], "both"), "ES119": ("formal", ["written"], "both"),
       "ESP01": ("formal", ["written"], "written"), "ESP02": ("formal", ["written"], "written"), "ESP05": ("formal", ["written"], "written"),
       "ESP06": ("formal", ["written"], "written"), "ESP09": ("formal", ["written"], "written"), "ESP10": ("formal", ["written"], "both")}
CL_TASKS = {"NO": ["ST01"], "PR": ["ST12", "ST16"], "VB": ["ST02"], "PAST": ["ST02", "ST08"], "FC": ["ST02", "ST28"], "SJ": ["ST09", "ST10"],
            "IM": ["ST16", "ST02"], "PP": ["ST06"], "SX": ["ST25"], "OR": ["ST20", "ST29"], "RG": ["ST26"], "A0": ["ST29"]}
ITEM_TASKS = {"ES021": ["ST15"], "ES026": ["ST13"], "ES027": ["ST14"], "ES028": ["ST14"], "ES029": ["ST14"], "ES033": ["ST05"], "ES036": ["ST05"],
              "ES037": ["ST05"], "ES038": ["ST05"], "ES042": ["ST04"], "ES043": ["ST04"], "ES059": ["ST07"], "ES064": ["ST07"], "ES080": ["ST11"],
              "ES017": ["ST17"], "ES094": ["ST17"], "ES102": ["ST06"], "ES103": ["ST06"], "ES106": ["ST23"], "ES114": ["ST27"], "ES115": ["ST27"],
              "ES125": ["ST44"], "ES126": ["ST44"], "ES127": ["ST21"], "ES128": ["ST22"], "ES138": ["ST31"], "ES139": ["ST24"], "ES137": ["ST33"],
              "ES147": ["ST29"], "ES148": ["ST38"], "ES149": ["ST19"], "ES134": ["ST31"], "ES071": ["ST28"], "ES072": ["ST28"], "ES073": ["ST28"], "ES074": ["ST28"]}
CULTURE = {"ES016": ["S08"], "ES017": ["S08"], "ES133": ["S08"], "ES094": ["S08"], "ES148": ["S09"], "ES137": ["S21"], "ES096": ["S21"],
           "ES064": ["S21"], "ES138": ["S11"], "ES139": ["S17"], "ES091": ["S13"], "ES065": ["S13"], "ESP07": ["S11"], "ES134": ["S24"]}
VARIANT_GROUPS = [
    ("es.vg.para", "para / pa'", [("ES102", "neutral", True), ("ES138", "casual", False)]),
    ("es.vg.request", "courtesy request: conditional / formal formulae", [("ES069", "neutral", True), ("ES136", "formal", False)]),
    ("es.vg.passive", "pasiva refleja / ser + participio", [("ES027", "neutral", True), ("ES121", "formal", False)]),
    ("es.vg.markers", "discourse markers: colloquial / formal", [("ES118", "neutral", True), ("ES135", "casual", False), ("ES119", "formal", False)]),
]
PATCH = [  # unified d; all C1 except ESP11
    ("ESP01", "SX", 86, "Textual cohesion for synthesis: anaphoric chains (este último, dicho, el citado), nominal reference", ["ES119", "ES124"], "ES119", "B"),
    ("ESP02", "FC", 85, "Conditional of reported information in media (según fuentes, el ministro habría dimitido) vs conjecture", ["ES069", "ES070"], "ES069", "B"),
    ("ESP03", "PR", 87, "se and clitic nuance: aspectual se (se lo leyó entero), ethical dative (no me le grites), clitic resumption", ["ES029", "ES026"], "ES029", "C"),
    ("ESP04", "VB", 84, "Modal/approximative periphrases (venir a + inf, dar por + participio, tener/llevar + participio)", ["ES052"], "ES052", "B"),
    ("ESP05", "NO", 85, "Nominal style: el hecho de que + subj/ind, nominal chains in formal register", ["ES013", "ES131", "ES083"], "ES013", "B"),
    ("ESP12", "NO", 68, "Neuter lo as intensifier: lo + adj/adv + que (no sabes lo difícil que es), lo de + noun", ["ES013"], "ES013", "B"),
    ("ESP13", "PR", 70, "Impersonal/passive se with persons: se les vio, se le considera; le/les in impersonal se", ["ES027", "ES026"], "ES027", "B"),
    ("ESP14", "OR", 68, "Accent marks in compounds, -mente adverbs, stress-shift plurals and monosyllables (guion, fue) per RAE 2010", ["ES128"], "ES128", "B"),
    ("ESP06", "OR", 84, "Punctuation and typography of formal texts (commas in incisos, raya, comillas « », abbreviations, capitals) per RAE", ["ES130", "ES128"], "ES130", "B"),
    ("ESP07", "RG", 88, "Register shifting across settings and varieties (formal / coloquial / pan-Hispanic neutral) in mediation", ["ES136", "ES138", "ES137"], "ES136", "B"),
    ("ESP08", "PP", 84, "Prepositional regime of formal verbs and (de)queísmo (incidir en, abogar por, constar de; *pienso de que)", ["ES106", "ES107"], "ES106", "B"),
    ("ESP09", "IM", 85, "Non-finite clauses in formal style: gerundio de posterioridad (normative), infinitivo compuesto, al + inf compuesto", ["ES098", "ES100"], "ES098", "C"),
    ("ESP10", "SJ", 86, "Mood in argumentation: el que + subj (que lo diga no significa…), de ahí que + subj, no porque + subj", ["ES088", "ES083"], "ES083", "A"),
    ("ESP11", "PAST", 66, "Presente histórico / narrative present in news and biography", ["ES060"], "ES045", "B"),
]
PATCH_GAP = "ES C1 coverage is thin (W17 §13 item 9; coordinator note); diffed against the W11 §2 Romance-language checklist (FR B1-C1) as proxy, since W11 has no ES checklist"

def build():
    w17 = read("W17_spanish.md")
    s = next(i for i, l in enumerate(w17) if l.startswith("#### 3.2.1"))
    e = next(i for i, l in enumerate(w17) if l.startswith("#### 3.2.2"))
    rows, cl, names = [], None, {}
    for ln in w17[s:e]:
        m = re.match(r"^\*\*(\w+) – (.*?)\*\*", ln)
        if m:
            cl = m.group(1); names[cl] = m.group(2)
        if re.match(r"^\| ES\d{3} \|", ln):
            c = cells(ln)
            rows.append(dict(src="W17", id=c[0], cl=cl, d0=int(c[1]), prereqs=split_ids(c[2]), spiral=split_ids(c[3]), form=c[4], note=c[5], pri=c[6]))
    for pid, c_, d, form, pre, sp, pri in PATCH:
        rows.append(dict(src="proposed", id=pid, cl=c_, d0=None, dU=d, prereqs=pre, spiral=[sp], form=form, note="", pri=pri))
    items = []
    for r in rows:
        d = r["dU"] if r["src"] == "proposed" else rescale("W17", r["d0"])
        rec = bool(re.search(r"recognition", r["form"], re.I))
        val, flags, med = REG.get(r["id"], ("neutral", [], "both"))
        if rec:
            tasks = ["STP01", "ST37"]  # STP01 added for F-06: ST37 is mockOnly-choice, so receptive items need a typed route
        else:
            tasks = ITEM_TASKS.get(r["id"], []) + CL_TASKS[r["cl"]] + ["ST43"]
            if val in ("casual",):
                tasks.append("ST26")
        dele = [{"framework": "DELE", "label": main_label(d), "confidence": "derived-from-difficulty"}] if d >= 8 else []
        it = {"id": eid(r["id"]), "lang": LANG, "kind": "grammar", "clusterId": f"es.cl.{r['cl']}", "form": r["form"], "meaning": r["form"],
              "contrastNote": ("FR<->ES (optional module, default off): " + r["note"]) if r["note"] else None, "confusedWith": None, "priority": r["pri"], "listedLevel": None,
              "difficulty": d,
              "difficultySource": {"value": r["d0"], "scale": "W17" if r["src"] == "W17" else "builder",
                                   "method": "W17 §3.2.1; rescaled W17 -> unified" if r["src"] == "W17" else "patch item (SPINE.md §7)"},
              "prereqs": [eid(p) for p in r["prereqs"]], "spiralOf": eid(r["spiral"][0]) if r["spiral"] else None,
              "skills": facets(OFFSETS, rec), "register": register(val, flags, med, rec), "variety": "es-ES",
              "variantGroup": None, "cultureRefs": [f"es.culture.{x}" for x in CULTURE.get(r["id"], [])], "canDoRefs": [],
              "frameworkLabels": fw_labels(d, dele), "source": r["src"],
              "sources": [{"file": "W17_spanish.md" if r["src"] == "W17" else "W11_curriculum_benchmark.md",
                           "section": f"§3.2.1 {r['cl']}" if r["src"] == "W17" else "§2 (FR checklist as Romance proxy) + W17 §13.9", "row": r["id"]}],
              "verification": PROPOSED if r["src"] == "proposed" else UNVERIFIED,
              "taskTypes": [f"es.task.{t}" for t in dict.fromkeys(tasks)]}
        if r["id"] in ("ES137", "ES096", "ES064"):
            it["variety"] = "both"
        if r["src"] == "proposed":
            it["gapRef"] = (PATCH_GAP if d >= 81 else
                            "W11 §2 FR checklist (Romance proxy): historical present" if r["id"] == "ESP11" else
                            f"cluster {r['cl']} had no B2 node (A1->C1 continuity gap)")
        items.append(it)
    by = {i["id"]: i for i in items}
    for vg, n, mem in VARIANT_GROUPS:
        for m, _, _ in mem:
            by[eid(m)]["variantGroup"] = vg
    clusters = [{"id": f"es.cl.{c}", "lang": LANG, "code": c, "name": names[c], "foundationOnly": c == "A0",
                 "sources": [{"file": "W17_spanish.md", "section": "§3.2.1"}]} for c in names]
    vgs = [{"id": v, "lang": LANG, "meaning": n, "members": [{"itemId": eid(m), "register": rg, "base": b} for m, rg, b in mem]} for v, n, mem in VARIANT_GROUPS]

    # pronunciation blocks P1-P6 (W17 §3.4); W17 gives no d: builder places them on the W17 scale, then rescales
    pb = [("P1", "phoneme", "five pure vowels; hiatus and diphthongs", 4, [], ["ST32", "ST35"]),
          ("P2", "phoneme", "tap vs trill; approximant b/d/g; /x/", 8, ["P1"], ["ST32", "ST35"]),
          ("P3", "phoneme", "distinción /θ/ vs /s/; /tʃ ɲ ʎ ʝ/ (yeísmo)", 12, ["P2"], ["ST32", "ST35"]),
          ("P4", "stress", "lexical stress, accent-mark mapping, sinalefa and linking", 16, ["P1"], ["ST21", "ST32"]),
          ("P5", "prosody", "syllable-timed rhythm and intonation contours", 20, ["P4"], ["ST34", "ST35"]),
          ("P6", "prosody", "variants for listening: seseo, ceceo, s-aspiration, -d weakening, voseo/sheísmo, Mexican vowel reduction", 50, ["P3", "P5"], ["ST33", "ST30"])]
    pron = []
    for pid, kind, lab, d0, pre, ts in pb:
        d = rescale("W17", d0)
        pron.append({"id": f"es.pron.{pid}", "lang": LANG, "kind": kind, "label": lab, "difficulty": d,
                     "difficultySource": {"value": d0, "scale": "W17", "method": "builder placement on the W17 scale (W17 gives none); rescaled"},
                     "prereqs": [f"es.pron.{x}" for x in pre], "spiralOf": None, "skills": facets({"listening": 4, "spoken_production": 8}, False),
                     "taskTypes": [f"es.task.{t}" for t in ts], "frameworkLabels": fw_labels(d),
                     "cultureRefs": ["es.culture.S11"] if pid == "P6" else [],
                     "sources": [{"file": "W17_spanish.md", "section": "§3.4", "row": pid}], "verification": UNVERIFIED})

    core = {"ST01": ("core.vocab.gender_article", None), "ST02": ("core.morph.conjugation_typed", None), "ST03": ("core.morph.conjugation_oral", None),
            "ST04": ("core.morph.form_spotter", None), "ST05": ("core.grammar.cloze", "es.ext.ser_estar"), "ST06": ("core.grammar.cloze", "es.ext.por_para"),
            "ST07": ("core.grammar.contrast_choice", "es.ext.variety"), "ST08": ("core.grammar.cloze", None), "ST09": ("core.grammar.contrast_choice", None),
            "ST10": ("core.grammar.cloze", None), "ST11": ("core.grammar.contrast_choice", None), "ST12": ("core.grammar.transform", None),
            "ST13": ("core.grammar.contrast_choice", "es.ext.leismo"), "ST14": ("core.grammar.transform", None), "ST15": ("core.grammar.cloze", None),
            "ST16": ("core.grammar.transform", "es.ext.tilde"), "ST17": ("core.grammar.transform", "es.ext.vosotros"), "ST18": ("core.grammar.contrast_choice", "es.ext.fr_contrast"),
            "ST19": ("core.vocab.false_friend", None), "ST20": ("core.script.typing", "es.ext.tilde"), "ST21": ("core.pron.prosody_card", "es.ext.tilde"),
            "ST22": ("core.grammar.cloze", "es.ext.tilde"), "ST23": ("core.vocab.collocation", None), "ST24": ("core.vocab.idiom", None),
            "ST25": ("core.grammar.connector", None), "ST26": ("core.register.rewrite", None), "ST27": ("core.grammar.transform", None),
            "ST28": ("core.grammar.cloze", None), "ST29": ("core.listen.dictation", None), "ST30": ("core.listen.partial_dictation_native", None),
            "ST31": ("core.register.reduced_form_decode", None), "ST32": ("core.pron.minimal_pair", None), "ST33": ("core.pron.accent_variety_id", "es.ext.variety"),
            "ST34": ("core.pron.shadowing", None), "ST35": ("core.pron.contour_production", None), "ST36": ("core.listen.exam_mc", None),
            "ST37": ("core.read.exam_mc", None), "ST38": ("core.speak.prompt_response", None), "ST39": ("core.speak.oral_exam_mock", None),
            "ST40": ("core.write.essay", None), "ST41": ("core.write.synthesis", None), "ST42": ("core.mediation.relay", None),
            "ST43": ("core.grammar.error_bank", None), "ST44": ("core.listen.numbers_audio", None)}
    tasks = []
    s = next(i for i, l in enumerate(w17) if l.startswith("### 3.9"))
    for ln in w17[s:s + 52]:
        if re.match(r"^\| ST\d{2} \|", ln):
            c = cells(ln); cc, ext = core[c[0]]
            tasks.append({"id": f"es.task.{c[0]}", "code": c[0], "lang": LANG, "name": c[1], "coreType": cc, "extension": ext, "skillsRaw": c[2],
                          "modality": c[3], "session": c[4], "autoGrade": c[5], "notes": c[6], "optional": c[0] == "ST18",
                          "sources": [{"file": "W17_spanish.md", "section": "§3.9", "row": c[0]}], "verification": UNVERIFIED})
    tasks.append({"id": "es.task.STP01", "code": "STP01", "lang": LANG, "name": "Receptive reading card: read the form in a sentence, type its meaning or neutral equivalent",
                  "coreType": "core.vocab.recognition", "extension": None, "skillsRaw": "R", "modality": "screen", "session": "micro", "autoGrade": "partial",
                  "notes": "proposed patch (F-06): typed meaning-recall route for recognition-only items, whose only other task (ST37) is mock-exam MC",
                  "gapRef": "REVIEW_FABLE F-06: recognition-only ES items had only an exam-MC task",
                  "sources": [{"file": "W17_spanish.md", "section": "§3.9 (gap)"}], "verification": PROPOSED})

    VB = [("B01", "S0", 1, 500, 0, 12), ("B02", "S1", 501, 1500, 12, 28), ("B03", "S2", 1501, 3000, 28, 42), ("B04", "S3", 3001, 5000, 42, 58),
          ("B05", "S4", 5001, 8000, 58, 72), ("B06", "S5", 8001, 12000, 72, 86), ("B07", "S6", 12001, 20000, 86, 100)]
    bands = []
    for i, (bid, leg, a, b, lo, hi) in enumerate(VB):
        lo2, hi2 = rescale("W17", lo), rescale("W17", hi)
        bands.append({"id": f"es.vocab.{bid}", "lang": LANG, "legacyIds": [f"W17:{leg}"], "rankFrom": a, "rankTo": b,
                      "difficultyWindow": [lo2, hi2], "difficulty": lo2, "approxSize": b - a + 1,
                      "difficultySource": {"value": [lo, hi], "scale": "W17", "method": "W17 §3.3 d range; rescaled"},
                      "prereqs": [f"es.vocab.{VB[i-1][0]}"] if i else [], "spiralOf": None,
                      "taskTypes": ["es.task.ST01", "es.task.ST23"] + (["es.task.ST19"] if i >= 2 else []),
                      "frameworkLabels": fw_labels(min(hi2, 97)), "cultureRefs": ["es.culture.S04", "es.culture.S06"] if bid == "B02" else [],
                      "openEnded": bid == "B07",
                      "sources": [{"file": "W17_spanish.md", "section": "§3.3", "row": leg}], "verification": UNVERIFIED})
    lexsets = [{"id": "es.lex.LATAM_PAIRS", "lang": LANG, "name": "Spain-LatAm lexical pairs (40 planned, W17 §3.3)", "difficultyWindow": [rescale("W17", 36), rescale("W17", 75)],
                "status": "source", "cultureRefs": ["es.culture.S21"], "taskTypes": ["es.task.ST33"], "verification": UNVERIFIED},
               {"id": "es.lex.IDIOMS24", "lang": LANG, "name": "Fixed expressions and idioms, 24 for B1-B2 (W17 §3.3)", "difficultyWindow": [rescale("W17", 40), rescale("W17", 65)],
                "status": "source", "cultureRefs": ["es.culture.S17"], "taskTypes": ["es.task.ST24"], "verification": UNVERIFIED}]

    cando = []
    ab = {"L": ("LIS", "listening"), "R": ("REA", "reading"), "S": ("SPP", "spoken_production"), "W": ("WRP", "written_production")}
    s = next(i for i, l in enumerate(w17) if l.startswith("### 3.1 Level ladder"))
    for ln in w17[s:s + 16]:
        m = re.match(r"^\| (A1|A2|A2\+|B1|B1\+|B2|B2\+|C1) \((\d+)\) \|", ln)
        if m:
            c = cells(ln); lab = m.group(1)
            for k, key in enumerate("LRSW"):
                a_, sk = ab[key]
                cando.append({"id": f"es.cando.{a_}.{lab}.1", "lang": LANG, "framework": "CEFR", "level": lab, "cefrPivot": lab, "skill": sk,
                              "text": {"en": c[1 + k]}, "difficulty": LABEL_UPPER[lab],
                              "difficultySource": {"value": int(m.group(2)), "scale": "W17", "method": "checkpoint placed at the unified upper bound of its label"},
                              "requires": {}, "sources": [{"file": "W17_spanish.md", "section": "§3.1", "row": lab}], "verification": UNVERIFIED})
    s = next(i for i, l in enumerate(w17) if l.startswith("### 3.6 Speaking"))
    k = 0
    for ln in w17[s:s + 16]:
        c = cells(ln) if ln.startswith("| ") else []
        if len(c) == 4 and re.match(r"\d+–\d+", c[1]):
            k += 1
            hi = int(c[1].split("–")[1])
            ids = []
            for m in re.finditer(r"ES(\d{3})(?:–ES(\d{3}))?", c[3]):
                a_, b_ = int(m.group(1)), int(m.group(2) or m.group(1))
                ids += [eid(f"ES{x:03d}") for x in range(a_, b_ + 1) if eid(f"ES{x:03d}") in by]
            cid = f"es.cando.FN.{k:02d}"
            d = rescale("W17", hi)
            cando.append({"id": cid, "lang": LANG, "framework": "W17-function", "level": label_of(d), "cefrPivot": label_of(d),
                          "skill": "mediation" if c[0].startswith("Mediation") else "spoken_interaction", "text": {"en": f"{c[0]}: {c[2]}"},
                          "difficulty": d, "difficultySource": {"value": hi, "scale": "W17", "method": "upper end of the function's d range; rescaled"},
                          "requires": {"grammar": ids}, "sources": [{"file": "W17_spanish.md", "section": "§3.6", "row": c[0]}], "verification": UNVERIFIED})
            for x in ids:
                by[x]["canDoRefs"].append(cid)
    return dict(items=items, clusters=clusters, vg=vgs, script=[], pron=pron, tasks=tasks, bands=bands, lexsets=lexsets,
                cando=cando, strands=load_strands(LANG))
