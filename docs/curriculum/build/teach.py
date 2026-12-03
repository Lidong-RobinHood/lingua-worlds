"""Teaching fields for grammar items (REVIEW_FABLE F-03, B22).

Reads build/data/<lang>_teach_*.txt and fills, for every grammar item:
  meaning (concise English gloss), glosses {en, de, zh?}, examplePattern, exampleTranslation,
  commonError (L1-tagged), contrastNote, fieldSources (per-field provenance).
Everything authored here is marked verification.status = "ai-drafted".

Line formats (pipe-separated, '#' = comment):
  ja: ID|de|zh|example|translation(en)|commonError|contrastNote[|en meaning override]
      en meaning = W15/W9 table meaning unless overridden (overrides used where the source repeats the form)
  fr: ID|en|de|example override|translation(en)|commonError override|contrastNote
      empty example / error override = keep the W16/W10 table value
  es: ID|en|de|example|translation(en)|commonError|contrastNote
      the W17 FR<->ES note (if any) is appended to contrastNote as the optional-module contrast
"""
import glob, os

DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
AI = "ai-drafted"
BASIS = ("teaching fields (glosses, example, translation, error, contrast) drafted by the curriculum-data builder "
         "on 2026-12-02 from model knowledge, reusing research-file wording where fieldSources says so; "
         "structure, difficulty and prereqs from the research files (unverified); needs native review")
NCOLS = {"ja": (7, 8), "fr": (7,), "es": (7,)}
FIXED = "ai-drafted, corrected 2026-12-02 (build/data/teach_fixes.txt)"
FIX_FIELDS = {"form": "form", "commonError": "commonError", "examplePattern": "examplePattern",
              "exampleTranslation": "exampleTranslation", "contrastNote": "contrastNote", "glosses.de": "glosses_de"}
FIX_LOG = []  # corrections applied by apply(), for build_log.json


def load_fixes(lang):
    """build/data/teach_fixes.txt: lang|item|field|value|reason (REVIEW_FABLE_CONFIRMATION §3 + commonError sweep)."""
    out = []
    for n, ln in enumerate(open(os.path.join(DATA, "teach_fixes.txt"), encoding="utf-8"), 1):
        ln = ln.rstrip("\n")
        if not ln.strip() or ln.startswith("#"):
            continue
        p = [x.strip() for x in ln.split("|")]
        assert len(p) == 5, ("teach_fixes.txt", n, ln[:60])
        assert p[2] in FIX_FIELDS, ("teach_fixes.txt bad field", n, p[2])
        if p[0] == lang:
            out.append(p[1:] + [n])
    return out


def load(lang):
    rows = {}
    for path in sorted(glob.glob(os.path.join(DATA, f"{lang}_teach_*.txt"))):
        for n, ln in enumerate(open(path, encoding="utf-8"), 1):
            ln = ln.rstrip("\n")
            if not ln.strip() or ln.startswith("#"):
                continue
            p = [x.strip() for x in ln.split("|")]
            assert len(p) in NCOLS[lang], (path, n, len(p), ln[:60])
            assert p[0] not in rows, ("duplicate", p[0])
            rows[p[0]] = p
    return rows


def _src(it):
    s = it["sources"][0]
    return f"{s['file']} {s.get('section', '')} {s.get('row', '')}".strip()


def apply(lang, items):
    rows = load(lang)
    missing = [i["id"] for i in items if i["id"].split(".")[-1] not in rows]
    assert not missing, ("no teaching row", missing[:10])
    for it in items:
        key = it["id"].split(".")[-1]
        p = rows[key]
        src = _src(it)
        fs = {}
        if lang == "ja":
            _, de, zh, ex, tr, err, con = p[:7]
            en_over = p[7] if len(p) == 8 and p[7] else None
            if en_over:
                en, fs["meaning"] = en_over, AI
            else:
                en, fs["meaning"] = it["meaning"], src
            glosses = {"en": en, "de": de, "zh": zh}
            fs.update(glosses_de=AI, glosses_zh=AI, examplePattern=AI, exampleTranslation=AI, commonError=AI)
        elif lang == "fr":
            _, en, de, ex_o, tr, err_o, con = p
            glosses = {"en": en, "de": de}
            fs.update(meaning=AI, glosses_de=AI, exampleTranslation=AI)
            if ex_o:
                ex, fs["examplePattern"] = ex_o, AI
            else:
                ex, fs["examplePattern"] = it["examplePattern"], src
            if err_o:
                err, fs["commonError"] = err_o, AI
            else:
                err, fs["commonError"] = it["commonError"], src
        else:
            _, en, de, ex, tr, err, con = p
            glosses = {"en": en, "de": de}
            fs.update(meaning=AI, glosses_de=AI, examplePattern=AI, exampleTranslation=AI, commonError=AI)
            fr_note = it.get("contrastNote")
            if fr_note:
                con = (con + " — " if con else "") + fr_note
                fs["contrastNote"] = AI + " + " + src + " (FR<->ES note)"
        fs.setdefault("contrastNote", AI if con else None)
        it["meaning"] = glosses["en"]
        it["glosses"] = glosses
        it["examplePattern"] = ex or None
        it["exampleTranslation"] = tr or None
        it["commonError"] = err or None
        it["contrastNote"] = con or None
        it["fieldSources"] = {k: v for k, v in fs.items() if v}
        status_note = "patch item (source = proposed, see gapRef); " if it.get("source") == "proposed" else ""
        it["verification"] = {"status": AI, "basis": status_note + BASIS}
    by = {it["id"].split(".")[-1]: it for it in items}
    for key, field, value, reason, n in load_fixes(lang):
        assert key in by, ("teach fix for unknown item", lang, key)
        it = by[key]
        if field == "glosses.de":
            old = it["glosses"]["de"]; it["glosses"]["de"] = value
        else:
            old = it[field]; it[field] = value
        assert old != value, ("teach fix changes nothing", lang, key, field)
        it["fieldSources"][FIX_FIELDS[field]] = FIXED
        FIX_LOG.append({"lang": lang, "fix": "teaching-field-corrected", "item": it["id"],
                        "detail": f"{field}: {reason} (teach_fixes.txt row {n}); was: {old}"})
    return items
