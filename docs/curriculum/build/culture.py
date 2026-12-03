"""Culture strands from W19 §2 and the item-linkage rules (SPINE.md §6)."""
import re
from common import *

BAND_D = {
    "ja": {"N5+": 8, "N4+": 25, "N3+": 45, "N3": 45, "N2": 63, "N2+": 70},
    # '+' in W19 FR/ES means 'from this level on' (A1+ greetings is clearly 'from A1'),
    # so B1 and B1+ both open at the B1 entry. Raw label kept as bandLabel.
    "fr": {"A1+": 8, "A2+": 25, "B1": 45, "B1+": 45, "B2": 63},
    "es": {"A1+": 8, "A2+": 25, "B1": 45, "B1+": 45, "B2": 63},
}
HEAD = {"ja": "### 2.1 Japanese", "fr": "### 2.2 French", "es": "### 2.3 Spanish"}

def load_strands(lang):
    lines = read("W19_culture_layer.md")
    out, on = [], False
    for ln in lines:
        if ln.startswith("### 2."):
            on = ln.startswith(HEAD[lang])
            continue
        if on and re.match(r"^\| \d+ \|", ln):
            c = cells(ln)
            num, name, ps, band, hook = c[0], c[1], c[2], c[3], c[4]
            sens = "(S" in name or "(S" in hook
            out.append({
                "id": f"{lang}.culture.S{int(num):02d}", "lang": lang, "name": name,
                "threePs": ps.split(), "bandLabel": band, "opensAt": BAND_D[lang][band],
                "hook": hook, "sensitive": sens,
                "review": "needs_review" if sens else "draft",
                "sources": [{"file": "W19_culture_layer.md", "section": HEAD[lang][4:], "row": num}],
                "verification": {"status": "unverified", "basis": "W19 strand design; facts inside capsules must pass the W19 §5 QC pipeline"},
            })
    return out
