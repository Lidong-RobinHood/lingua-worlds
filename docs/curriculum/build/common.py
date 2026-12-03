"""Shared helpers for the curriculum-spine build.

Every number here is a design decision documented in SPINE.md section 1.
"""
import json, os, re, math

RESEARCH = "/home/claude/research"
OUT = "/home/claude/spec/curriculum"
BUILD_DATE = "2026-12-02"

# ---------------------------------------------------------------- milestones
# Unified label bands on the shared 0-100 scale (integer difficulties, inclusive).
BANDS = [
    ("Pre-A1", 0, 7), ("A1", 8, 24), ("A2", 25, 36), ("A2+", 37, 44),
    ("B1", 45, 55), ("B1+", 56, 62), ("B2", 63, 73), ("B2+", 74, 80),
    ("C1", 81, 97), ("C2", 98, 100),
]
# Main CEFR milestones = attainment points (upper bound of the main band).
MAIN_MILESTONES = {"Pre-A1": 7, "A1": 24, "A2": 44, "B1": 62, "B2": 80, "C1": 97}
# Bands used for the A1 -> C1 continuity check (Pre-A1 folds into A1).
CONTINUITY = [("A1", 0, 24), ("A2", 25, 44), ("B1", 45, 62), ("B2", 63, 80), ("C1", 81, 97)]
# Upper bound of each (sub)band = where a checkpoint for that label sits.
LABEL_UPPER = {b[0]: b[2] for b in BANDS}

def label_of(d):
    for lab, lo, hi in BANDS:
        if lo <= d <= hi:
            return lab
    raise ValueError(d)

def main_label(d):
    for lab, lo, hi in CONTINUITY:
        if lo <= d <= hi:
            return lab
    return "C2" if d > 97 else "A1"

def rhalf(x):
    """Round half up (deterministic, monotone)."""
    return int(math.floor(x + 0.5))

def piecewise(knots):
    """Monotone piecewise-linear map from a list of (src, dst) knots."""
    ks = sorted(knots)
    def f(x):
        if x <= ks[0][0]:
            return ks[0][1]
        for (x0, y0), (x1, y1) in zip(ks, ks[1:]):
            if x0 <= x <= x1:
                return y0 + (x - x0) * (y1 - y0) / (x1 - x0)
        return ks[-1][1]
    return f

# Source-scale transforms (SPINE.md 1.3). Knots map each source's band boundaries
# onto the unified boundaries; all maps are monotone, so order and prerequisite
# monotonicity survive rescaling (rounding is monotone too).
TRANSFORMS = {
    "W15": {"knots": [(0, 0), (100, 100)],
            "note": "identity: W15 boundaries 24/44/62 already are the unified A1/A2/B1 attainment points"},
    "W9-derived": {"knots": [(0, 0), (100, 100)],
                   "note": "W9 had no d; computed directly on the unified scale with the W15 1.1 rule 3 (N2 62-78, N1 80-97)"},
    "W16": {"knots": [(0, 0), (8, 8), (24, 24), (38, 37), (44, 45), (55, 56), (62, 63), (75, 74), (85, 81), (97, 97), (100, 100)],
            "note": "W16 entry points (A2+ 38, B1 45 incl. its 44 'B1' items, B1+ 55, B2 62, B2+ 75, C1 85) moved onto unified entries (37, 45, 56, 63, 74, 81); B2/B2+ compressed from 62-85 to 63-81"},
    "W17": {"knots": [(0, 0), (2.5, 7.5), (17.5, 24.5), (29, 36.5), (37.5, 44.5), (46.5, 55.5), (55.5, 62.5), (65, 73.5), (75, 80.5), (90, 97.5), (100, 100)],
            "note": "W17 milestone values (A1 10, A2 25, A2+ 33, B1 42, B1+ 51, B2 60, B2+ 70, C1 80) are 'nearest-milestone' centres; band edges are the midpoints between them (A0|A1 2.5 from the A0 on-ramp items at d 1-2, C1|C2 90 because W17 places C1 genres up to 90) mapped onto unified edges"},
    "W18": {"knots": [(0, 0), (15, 24.5), (30, 44.5), (50, 62.5), (70, 80.5), (90, 97.5), (100, 100)],
            "note": "W18 assumed A1 0-15, A2 15-30, B1 30-50, B2 50-70, C1 70-90; boundaries mapped onto unified edges"},
}
_FUN = {k: piecewise(v["knots"]) for k, v in TRANSFORMS.items()}

def rescale(src, d):
    return rhalf(_FUN[src](d))

def rescale_float(src, d):
    return _FUN[src](d)

# ---------------------------------------------------------------- parsing
def read(name):
    with open(os.path.join(RESEARCH, name), encoding="utf-8") as fh:
        return fh.read().split("\n")

def cells(line):
    parts = line.strip().split("|")
    return [p.strip() for p in parts[1:-1]]

def ids_in(text, pattern):
    return re.findall(pattern, text)

def split_ids(text):
    text = text.strip()
    if text in ("", "-", "–", "—"):
        return []
    return [t.strip() for t in re.split(r"[,;]", text) if t.strip() and t.strip() not in "-–—"]

def dump(rel, obj):
    path = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(obj, fh, ensure_ascii=False, indent=1)
        fh.write("\n")

# ---------------------------------------------------------------- shared item helpers
REG_RANK = {"formal": 0, "neutral": 1, "casual": 2, "slang": 3, "vulgar": 4}

def register(value, flags=(), medium="both", recognition_only=False, fit=None):
    r = {"value": value, "rank": REG_RANK[value], "flags": sorted(set(flags)),
         "medium": medium, "recognitionOnly": bool(recognition_only or value == "vulgar")}
    if fit:
        r["fit"] = fit
    return r

def facets(offsets, recognition_only):
    """Per-skill facets: skill -> offset added to the base difficulty."""
    out = {}
    for skill, off in offsets.items():
        if recognition_only and skill not in ("reading", "listening"):
            continue
        out[skill] = {"offset": off}
    return out

UNVERIFIED = {"status": "unverified",
              "basis": "model knowledge in the source research file; not checked against a published inventory"}
PROPOSED = {"status": "proposed",
            "basis": "patch item added by the spine builder from the W11 gap diff; content from model knowledge; needs review"}

def fw_labels(d, extra=()):
    labs = [{"framework": "CEFR", "label": label_of(d), "confidence": "derived-from-difficulty"}]
    labs.extend(extra)
    return labs
