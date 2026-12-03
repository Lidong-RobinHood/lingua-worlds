"""Hand-written reasons for every A1->C1 band a cluster does not cover (SPINE.md §3).
kind: intentional = gap by design (source states it or the category starts/ends there);
      open-gap = real gap, no patch yet (listed in SPINE.md §7)."""
FOUND_JA = ("intentional", "foundation-only cluster (W15 §9): its forms recur inside every later cluster; no separate later node")
FOUND_FR = ("intentional", "foundation-only cluster (W16 §7.2): verb/number forms feed PT, FU, SJ, CD, MD, AR07, PT08")
CLOSED_FR = ("intentional", "closed system complete by B2+; C1 work in this area happens in lexis/style nodes (CN, NM, SX, RG) and in proposed C1 patches elsewhere")
REASONS = {
 "ja": {
  "C02": {"B1": ("intentional", "W15 §9: the B1 pass of this family is ことになっている (GF122) in C09")},
  "C04": {"A1": ("intentional", "W15 §9: conditionals start at A2 by design")},
  "C07": {"A1": ("intentional", "W15 §9: emphasis/extremes start at A2 by design")},
  "C09": {"A1": ("intentional", "W15 §9: obligation/advice start at A2 by design (A1 permission/prohibition live in C25)")},
  "C15": {"A1": ("intentional", "W15 §9: viewpoint patterns start at A2 (A1 topic は lives in C23)")},
  "C16": {"A1": ("intentional", "W15 §9: basis/means patterns start at A2 (A1 で of means lives in C23)")},
  "C19": {"A1": ("intentional", "W15 §9: written register starts at B1"), "A2": ("intentional", "W15 §9: written register starts at B1")},
  "C23": {b: FOUND_JA for b in ("B1", "B2", "C1")},
  "C24": {b: FOUND_JA for b in ("A2", "B1", "B2", "C1")},
  "C25": {b: FOUND_JA for b in ("B1", "B2", "C1")},
  "C27": {b: FOUND_JA for b in ("B2", "C1")},
  "C30": {b: FOUND_JA for b in ("B1", "B2", "C1")},
 },
 "fr": {
  "VB": {b: FOUND_FR for b in ("B1", "B2", "C1")}, "NU": {b: FOUND_FR for b in ("B1", "B2", "C1")},
  "PT": {"A1": ("intentional", "past narration starts at A2 (CEFR A1 has no past-narration descriptor); A1 uses present + time markers")},
  "SJ": {"A1": ("intentional", "mood starts with the A2 chunk il faut + infinitive (FF024)")},
  "CD": {"A1": ("intentional", "je voudrais is taught as a lexical chunk in A1 themes (TH04) before the CD node FF026 at A2")},
  "RL": {"A1": ("intentional", "relative clauses start at A2 (où, qui/que)")},
  "PS": {"A1": ("intentional", "voice starts at A2 (on, être + participle as state)")},
  "PP": {"A1": ("intentional", "agreement needs the passé composé (A2)"), "C1": CLOSED_FR},
  "DR": {"A1": ("intentional", "reported speech starts at A2 (dire que)")},
  "FU": {"C1": CLOSED_FR}, "AR": {"C1": CLOSED_FR}, "PV": {"C1": CLOSED_FR}, "AJ": {"C1": CLOSED_FR},
  "OR": {"C1": CLOSED_FR}, "MD": {"C1": CLOSED_FR},
 },
 "es": {
  "FC": {"A1": ("intentional", "future/conditional start at A2 in W17 (A1 uses ir a + inf in VB, ES047)")},
  "SJ": {"A1": ("intentional", "subjunctive starts at A2 (ES075 forms, ES077 pass 1)")},
  "IM": {"A1": ("intentional", "W17 places the tú imperative (ES092, W17 d 18) at the A1/A2 edge; it lands at A2 (25) after rescaling")},
  "A0": {b: ("intentional", "on-ramp cluster for complete beginners (W17 A0)") for b in ("A2", "B1", "B2", "C1")},
 },
}
