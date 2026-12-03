"""Starter word inventories (first release slice, REVIEW_FABLE F-03 / section B): <lang>/lexicon_slice.json.

Source: build/data/<lang>_lex_*.txt, authored by the curriculum-data builder from the research files
(W9 §3.2-3.8 and §4.7, W6 A2/B2, W10 §3, W15 §3.3, W17 §3.3) and model knowledge. Every entry is ai-drafted.

Line formats ('#' = comment; '## <band> | <domain>' starts a section; all entries below inherit band and domain):
  ja: lemma|reading (kana)|pos|en|de|zh|codes
  fr: lemma|ipa|pos|en|de|codes
  es: lemma|pos|en|de|codes
codes (space-separated, optional):
  register  f=formal c=casual s=slang n=neutral(default)   flags  w=written b=business l=literary sp=spoken
  transfer  eC/eF/eP/eN  dC/dF/dP/dN  zC/zF/zP/zN   (C cognate, F false friend, P partial, N none) for EN / DE / ZH learners
Defaults when a transfer code is absent:
  ja: zh = cognate if the lemma is all kanji (2+ chars), partial if it mixes kanji and kana or is one kanji, none if kana only;
      en = cognate if the lemma is katakana (English-origin loan assumed), else none; de = none
  fr/es: en = none, de = none, zh = none
  tier      A = force active, R = force receptive-only (overrides the active rule below; seed lexemes are always active)
Difficulty = midpoint of the band's difficulty window (+2 for literary/written, capped at the window top).
Pitch accent is never invented: pitchAccent is null for every entry (to be filled from an accent source, W9 §6).

Band corrections (REVIEW_FABLE_CONFIRMATION N-5): build/data/<lang>_band_fix.txt (lemma|band) moves an entry whose
section band was clearly too high to a lower band; every move is returned in FIXES and logged in build_log.json.

Seed and active flags (LANGUAGE_PACK_SPEC §9.1, §9.2; no corpus ranks are used):
  seed   = the lemma is on the hand-curated list build/data/<lang>_seed.txt (study packs ja, fr; about 300 each,
           priority order kept in the file's top-level seedList)
  active = tracked tier (6 contexts, productive facets). Rule, in order: tier code A/R wins; seed -> active;
           literary or written flag -> receptive; slang register -> receptive; a receptive domain of the pack
           (RECEPTIVE_DOMAINS) -> receptive; a band in RECEPTIVE_BANDS without the business flag -> receptive;
           otherwise active. The band line keeps about 40 % of each rank range tracked, as the audio budget (§9.3) assumes.
           Builder judgement, ai-drafted; S0 ranks (M3) may move the line later.
"""
import glob, os, re, json
from common import OUT, BUILD_DATE, label_of

DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
REG = {"f": "formal", "c": "casual", "s": "slang", "n": "neutral"}
FLAG = {"w": "written", "b": "business", "l": "literary", "sp": "spoken"}
TR = {"C": "cognate", "F": "false-friend", "P": "partial", "N": "none"}
SLICE = {
    "ja": {"target": "about 1,500 lemmas drafted for the N2 -> N1 band (B06-B10, ranks ~5,001-10,000), weighted to business, procurement, logistics, production, quality, food/tea and news; after the band correction (ja_band_fix.txt) about 820 sit in B06-B10 and about 700 common words sit in B01-B05 (kept as known-word and ZH false-friend entries)", "bands": ["B06", "B07", "B08", "B09", "B10"]},
    "fr": {"target": "about 1,500 lemmas, B1 -> B2 band (B04-B08, ranks ~1,501-10,000), weighted to work, economy, society, media, argument", "bands": ["B04", "B05", "B06", "B07", "B08"]},
    "es": {"target": "about 800 lemmas, A1-A2 band (B01-B03, ranks ~1-3,000), everyday core", "bands": ["B01", "B02", "B03"]},
}
SOURCES = {
    "ja": [{"file": "W9_japanese_curriculum.md", "section": "§3.2 domains, §3.4 mimetics, §3.5 loanwords, §3.6 yojijukugo, §3.7 collocations, §4.7 false friends"},
           {"file": "W6_transfer_gaps.md", "section": "A2 false friends, A4/A6 priorities"}],
    "fr": [{"file": "W10_french_curriculum.md", "section": "§3.1-3.7 bands, domains, faux amis, connectors"},
           {"file": "W6_transfer_gaps.md", "section": "B2 faux amis"}, {"file": "W16_french_foundation.md", "section": "§3.1 bands"}],
    "es": [{"file": "W17_spanish.md", "section": "§3.3 vocabulary bands, false friends, LatAm pairs"}],
}
RECEPTIVE_BANDS = {"ja": {"B08", "B09", "B10", "B11"}, "fr": {"B06", "B07", "B08"}, "es": {"B02", "B03", "B04", "B05", "B06", "B07"}}
# The line follows the audio budget of LANGUAGE_PACK_SPEC §9.3 (about 40 % of each rank range tracked: ja ranks 5,001-7,000 of
# 5,001-10,000; fr 2,001-3,500 of 2,001-6,000; es 1-500 of 1-1,500); business-flagged and seed lexemes stay active above it.
RECEPTIVE_DOMAINS = {"ja": ("yojijukugo", "written-register"), "fr": ("formal and written register",), "es": ("recognition",)}
SEED_TARGET = {"ja": (250, 350), "fr": (250, 350), "es": (0, 0)}  # study packs only; es is the pilot/trial pack
SELECTION_RULE = ("Seed lexemes (seed: true; seedList = priority order) are hand-curated by judgement for the owner's level "
                  "and domains (build/data/<lang>_seed.txt); release slices take lexemes from seedList until S0 exists. "
                  "active = tracked tier (build_lexicon.is_active). frequencyBand is a builder estimate and is never used "
                  "to select units; S0 (M3) computes ranks from an open frequency source at build time (LANGUAGE_PACK_SPEC §9.1).")
FIXES = []  # band corrections applied in the last build() call, for build_log.json

KANJI = re.compile(r"[一-鿿々]")
KANA = re.compile(r"^[぀-ヿー・]+$")
KATA = re.compile(r"^[゠-ヿー・]+$")
HIRA_ONLY = re.compile(r"^[぀-ゟー]+$")


def _bands(lang, vb=None):
    if vb is None:
        vb = json.load(open(os.path.join(OUT, lang, "vocab_bands.json"), encoding="utf-8"))["bands"]
    return {b["id"].split(".")[-1]: b for b in vb}


def _ja_default(lemma):
    allk = all(KANJI.match(c) for c in lemma)
    if allk and len(lemma) >= 2:
        zh = "cognate"
    elif KANJI.search(lemma):
        zh = "partial"
    else:
        zh = "none"
    en = "cognate" if KATA.match(lemma) else "none"
    return {"en": en, "de": "none", "zh": zh}


def parse(lang):
    rows, band, domain, seen = [], None, None, {}
    ncol = {"ja": 7, "fr": 6, "es": 5}[lang]
    for path in sorted(glob.glob(os.path.join(DATA, f"{lang}_lex_*.txt"))):
        for n, ln in enumerate(open(path, encoding="utf-8"), 1):
            ln = ln.rstrip("\n")
            if not ln.strip() or (ln.startswith("#") and not ln.startswith("## ")):
                continue
            if ln.startswith("## "):
                head = [x.strip() for x in ln[3:].split("|")]
                band, domain = head[0], head[1]
                continue
            p = [x.strip() for x in ln.split("|")]
            if len(p) == ncol - 1:
                p.append("")
            assert len(p) == ncol, (path, n, len(p), ln[:60])
            rows.append((band, domain, p, os.path.basename(path), n))
    return rows


def _lines(fname):
    path = os.path.join(DATA, fname)
    if not os.path.exists(path):
        return []
    return [l.strip() for l in open(path, encoding="utf-8") if l.strip() and not l.startswith("#")]


def load_band_fix(lang):
    fix = {}
    for l in _lines(f"{lang}_band_fix.txt"):
        lemma, band = [x.strip() for x in l.split("|")]
        assert lemma not in fix, ("duplicate band fix", lemma)
        fix[lemma] = band
    return fix


def load_seed(lang):
    seed = _lines(f"{lang}_seed.txt")
    assert len(seed) == len(set(seed)), ("duplicate seed lemma", [x for x in seed if seed.count(x) > 1][:5])
    return seed


def is_active(lang, band, domain, reg, flags, seed, tier):
    if tier:
        return tier == "A"
    if seed:
        return True
    if "literary" in flags or "written" in flags or reg == "slang":
        return False
    if any(k in domain for k in RECEPTIVE_DOMAINS[lang]):
        return False
    if band in RECEPTIVE_BANDS[lang] and "business" not in flags:
        return False
    return True


def build(lang, vocab_bands=None):
    bands = _bands(lang, vocab_bands)
    fix, seed_list = load_band_fix(lang), load_seed(lang)
    seed_set = set(seed_list)
    lemmas = {p[0] for _, _, p, _, _ in parse(lang)}
    assert not set(fix) - lemmas, ("band fix for unknown lemma", sorted(set(fix) - lemmas)[:10])
    assert not seed_set - lemmas, ("seed lemma not in lexicon", sorted(seed_set - lemmas)[:10])
    FIXES.clear()
    out, ids, seeded = [], {}, set()
    for band, domain, p, fname, n in parse(lang):
        section_band = band
        if p[0] in fix:
            band = fix[p[0]]
            assert int(band[1:]) <= int(section_band[1:]) - 2, ("band fix must lower by >= 2 bands", p[0], section_band, band)
            FIXES.append({"lang": lang, "fix": "lexicon-band-lowered", "item": f"{lang}.lexeme.{p[0]}",
                          "detail": f"{section_band} -> {band} (build/data/{lang}_band_fix.txt)"})
        if lang == "ja":
            lemma, reading, pos, en, de, zh, codes = p
            assert reading and KANA.match(reading), (fname, n, "reading must be kana", reading)
            glosses = {"en": en, "de": de, "zh": zh}
            ipa = None
            tr = _ja_default(lemma)
        elif lang == "fr":
            lemma, ipa, pos, en, de, codes = p
            reading, glosses = None, {"en": en, "de": de}
            ipa = ipa or None
            tr = {"en": "none", "de": "none", "zh": "none"}
        else:
            lemma, pos, en, de, codes = p
            reading, ipa, glosses = None, None, {"en": en, "de": de}
            tr = {"en": "none", "de": "none", "zh": "none"}
        reg, flags, tier = "neutral", [], None
        for c in codes.split():
            if c in ("A", "R"):
                tier = c
            elif c in REG:
                reg = REG[c]
            elif c in FLAG:
                flags.append(FLAG[c])
            elif len(c) == 2 and c[0] in "edz" and c[1] in TR:
                tr[{"e": "en", "d": "de", "z": "zh"}[c[0]]] = TR[c[1]]
            else:
                raise ValueError((fname, n, "bad code", c))
        b = bands[band]
        lo, hi = b["difficultyWindow"]
        d = round((lo + hi) / 2) + (2 if ("literary" in flags or "written" in flags) else 0)
        d = min(d, hi)
        is_seed = lemma in seed_set and lemma not in seeded  # homographs: only the first entry carries the seed flag
        if is_seed:
            seeded.add(lemma)
        base = f"{lang}.lexeme.{lemma}"
        lid = base if base not in ids else f"{base}~{pos}"
        assert lid not in ids, ("duplicate lexeme", lid)
        ids[lid] = 1
        out.append({
            "id": lid, "lang": lang, "lemma": lemma, "reading": reading, "ipa": ipa, "pitchAccent": None,
            "pos": pos, "glosses": glosses, "domain": domain,
            "frequencyBand": {"bandId": b["id"], "rankRange": [b["rankFrom"], b["rankTo"]],
                              "basis": ("builder estimate of the band" + (f", lowered by hand from {section_band} ({lang}_band_fix.txt)" if band != section_band else "")
                                        + "; never used to select units; replaced by S0 ranks from an open frequency source at build time in M3 (LANGUAGE_PACK_SPEC §9.1)")},
            "register": {"value": reg, "flags": sorted(set(flags))},
            "l1Transfer": tr,
            "active": is_active(lang, band, domain, reg, flags, is_seed, tier),
            "seed": is_seed,
            "difficulty": d, "cefr": label_of(d),
            "sources": [{"file": f"build/data/{fname}", "row": str(n)}],
            "verification": {"status": "ai-drafted",
                             "basis": "lemma choice, glosses, band, register and transfer flags drafted by the curriculum-data builder from the research files and model knowledge; transfer flags partly heuristic (see build_lexicon.py); not checked against a dictionary or corpus"},
        })
    by_lemma = {}
    for e in out:
        by_lemma.setdefault(e["lemma"], e)
    for lem in seed_list:
        assert by_lemma[lem]["seed"] and by_lemma[lem]["active"]
    lo, hi = SEED_TARGET[lang]
    assert lo <= len(seed_list) <= hi, ("seed list size", lang, len(seed_list))
    used = sorted({e["frequencyBand"]["bandId"].split(".")[-1] for e in out}, key=lambda x: int(x[1:]))
    return {"lang": lang, "schema": "LexiconEntry", "built": BUILD_DATE, "slice": SLICE[lang]["target"],
            "bands": [f"{lang}.vocab.{x}" for x in used], "count": len(out),
            "activeCount": sum(1 for e in out if e["active"]), "seedCount": len(seed_list),
            "seedList": [by_lemma[l]["id"] for l in seed_list],
            "selectionRule": SELECTION_RULE,
            "sources": SOURCES[lang],
            "note": "first release slice, not the full lexicon; pitchAccent is null by rule (never invented); readings are kana (ja), IPA (fr); es spelling is phonemic (es.pron P1-P5)",
            "entries": out}
