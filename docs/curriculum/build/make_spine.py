"""Generate SPINE.md from the built data plus fixed prose (so numbers in the doc never drift from the data)."""
import json, os, subprocess, sys
from collections import Counter
sys.path.insert(0, os.path.dirname(__file__))
from common import *

L = ["ja", "fr", "es"]
NAME = {"ja": "Japanese", "fr": "French", "es": "Spanish"}
def J(rel):
    return json.load(open(os.path.join(OUT, rel), encoding="utf-8"))

def table(head, rows):
    out = ["| " + " | ".join(head) + " |", "|" + "---|" * len(head)]
    out += ["| " + " | ".join(str(c) for c in r) + " |" for r in rows]
    return "\n".join(out)

def extra_sections(P, man, log):
    from collections import Counter
    out = []
    A = out.append
    g = {l: P[l]["grammar.json"]["items"] for l in L}
    lab = {l: Counter(label_of(i["difficulty"]) for i in g[l]) for l in L}
    maxd = {l: max(i["difficulty"] for i in g[l]) for l in L}
    A("## 11. Content ceilings, thin areas and the JA prerequisite pass (REVIEW_FABLE F-17)\n")
    A("### 11.1 Content ceiling per pack (`manifest.contentCeiling`, LANGUAGE_PACK_SPEC §9.4)\n")
    A(table(["pack", "ceiling", "d", "note"], [[l, man[l]["contentCeiling"]["label"], man[l]["contentCeiling"]["d"], man[l]["contentCeiling"]["note"]] for l in L]))
    A("\nThe ceiling is what the pack can honestly claim now; items above it exist as a skeleton and are not generated into content before the pass named in the note.\n")
    A("### 11.2 Thin areas\n")
    fr_c1 = lab["fr"].get("C1", 0); es_b2p = lab["es"].get("B2+", 0); es_c1 = lab["es"].get("C1", 0)
    ja_w9 = [i for i in g["ja"] if i["source"] == "W9"]
    nodes = {i["id"]: i for i in g["ja"]}
    def real(i):
        return [p for p in i["prereqs"] if p.split(".")[-1].startswith("G") and not p.split(".")[-1].startswith("GF") and p != i["spiralOf"]]
    with_real = [i for i in ja_w9 if real(i)]
    A(table(["area", "state", "consequence"], [
        ["FR C1", f"{fr_c1} C1 items, hardest d {maxd['fr']}; {man['fr']['counts']['clustersContinuous']} of {man['fr']['counts']['clusters']} clusters continuous A1-C1", "French C1 authoring pass before any FR content with d >= 81 (fr-R3)"],
        ["ES B2+ and C1", f"{es_b2p} B2+ and {es_c1} C1 items (11 of them proposed patch items); hardest d {maxd['es']}", "pilot ceiling ≈ B1; B2+/C1 are a skeleton, not planned before the pilot ends"],
        ["JA N2-N1 prerequisites", f"before the pass every one of the {len(ja_w9)} W9 rows had one prerequisite (spiralOf or cluster anchor); now {len(with_real)} have at least one item-level N2-N1 prerequisite", "remaining rows still order through the anchor; linguist review of the pass is open"],
        ["JA clusters", f"{man['ja']['counts']['clustersContinuous']} of {man['ja']['counts']['clusters']} continuous A1-C1", "foundation-only clusters (C23-C30) and N1-only gaps are flagged with reasons in clusters.json"],
        ["Lexicon", "starter slices only (ja " + str(man['ja']['counts']['lexiconSlice']) + ", fr " + str(man['fr']['counts']['lexiconSlice']) + ", es " + str(man['es']['counts']['lexiconSlice']) + "); bands estimated", "full inventories need the pack frequency lists (§9 item 8)"],
    ]))
    A("\n### 11.3 JA prerequisite pass\n")
    added = [x for x in log["fixes"] if x["fix"] == "prereq-pass-added"]
    skipped = [x for x in log["fixes"] if x["fix"] == "prereq-pass-skipped"]
    A(f"Source: `build/ja_prereq_pass.py` (ai-drafted). Each W9 N2-N1 row gets the nearer member of its own family as a prerequisite (the simpler or more frequent form a learner should meet first), "
      f"taken from W9's 'confused with' column and common N2/N1 teaching order; a few edges cross clusters where the family does (e.g. G053 ないまでも after G110 までもない). "
      f"Rules applied at build time: an edge is added only if d(prerequisite) <= d(item) after all raises, so no difficulty changes and monotonicity holds, and only if it creates no cycle. "
      f"Result: {len(added)} edges added, {len(skipped)} skipped; {len(with_real)} of {len(ja_w9)} W9 rows now have an item-level N2-N1 prerequisite. Examples:\n")
    ex = ["G005", "G022", "G047", "G077", "G100", "G118", "G159", "G201"]
    rows = []
    for e in ex:
        it = nodes[f"ja.gram.{e}"]
        pre = [p for p in it["prereqs"] if p in [f"ja.gram.{x}" for x in __import__("ja_prereq_pass").PASS.get(e, [])]]
        rows.append([e, it["form"], it["difficulty"], ", ".join(f"{p.split('.')[-1]} {nodes[p]['form']} (d {nodes[p]['difficulty']})" for p in pre)])
    A(table(["item", "form", "d", "added prerequisite"], rows))
    A("\n## 12. Teaching fields, task formats and lexicon slices (curriculum-data pass, 2026-12-02)\n")
    A("### 12.1 Teaching fields on every grammar item (REVIEW_FABLE F-03, B22)\n")
    rows = []
    for l in L:
        fs = Counter()
        for i in g[l]:
            for k in ("meaning", "examplePattern", "commonError"):
                fs[(k, "research" if i["fieldSources"].get(k, "ai-drafted") != "ai-drafted" else "ai")] += 1
        empty = sum(1 for i in g[l] for k in ("meaning", "examplePattern", "exampleTranslation", "commonError") if not i.get(k))
        con = sum(1 for i in g[l] if i.get("contrastNote"))
        rows.append([l, len(g[l]), f"{fs[('meaning','research')]} research / {fs[('meaning','ai')]} drafted", f"{fs[('examplePattern','research')]} / {fs[('examplePattern','ai')]}",
                     f"{fs[('commonError','research')]} / {fs[('commonError','ai')]}", con, "en, de" + (", zh" if l == "ja" else ""), empty])
    A(table(["pack", "items", "meaning", "examplePattern", "commonError", "contrastNote filled", "glosses", "empty fields"], rows))
    A("\nFields: `meaning` (concise English gloss, = `glosses.en`), `glosses` {en, de, zh for ja}, `examplePattern` (one short original sentence), `exampleTranslation` (English), "
      "`commonError` (L1-tagged: [ZH], [EN], [DE], [EN/DE], [all]), `contrastNote` (the confusable partner and the difference; ES appends the W17 FR<->ES note), `fieldSources` (per-field provenance). "
      "Source tables: `build/data/<lang>_teach_*.txt`, merged by `build/teach.py`. JA meanings are W15/W9 wording except the five keigo modules; FR keeps the W16/W10 example and error where they were usable "
      "and replaces fragments and 'none'; ES is drafted throughout. Nothing was copied from textbooks.\n")
    fixes = Counter(x["lang"] for x in log["fixes"] if x["fix"] == "teaching-field-corrected")
    A(f"Corrections after the confirmation review (2026-12-02): `build/data/teach_fixes.txt` corrects {sum(fixes.values())} fields "
      f"(ja {fixes['ja']}, fr {fixes['fr']}, es {fixes['es']}) found in the supervisor's spot-check and in a sweep of every `commonError`: correct sentences that were starred as errors, "
      "garbled 'X is fine, but *X' text, wrong L1 tags (e.g. ES035: German 'Hunger haben' matches 'tener hambre'), two form typos (ja GF012, GF014) and a few glosses, notes and examples. "
      "Each corrected field's `fieldSources` entry says so, and each correction is logged in `build/build_log.json`. The sweep checks plausibility, not native judgement; Q21 and the owner spot-check still apply.\n")
    A("### 12.2 Task answer formats (REVIEW_FABLE F-06, B2; LANGUAGE_PACK_SPEC §3.13a)\n")
    tax = J("shared/task_taxonomy.json")
    cf = Counter(c["format"] for c in tax["coreTypes"])
    A(f"Every core type in `shared/task_taxonomy.json` now carries the binding `format` of §3.13a ({', '.join(f'{k} {v}' for k, v in sorted(cf.items()))}) plus `perception`, `reorder`, `mockOnly` and `formatAlternatives`; "
      "the W11 label is kept as `w11Shape`. Every pack task type has `format`, `perception`, `reorder`, `mockOnly`, `formatNote`. 31 W11 `mcq` core types were mapped: perception types stay `choice`; "
      "contrast, connector, form-spotter, idiom and false-friend become typed or spoken; the sentence builder is `typedSentence` with `reorder: true`; exam MC is `choice` + `mockOnly`. "
      "Names that implied choosing or tiles were rewritten (logged), e.g. JA T58 'Sentence builder (typed reordering, kana or kanji)'. Receptive-only items gained a graded typed route where they had only mock MC or exposure tasks "
      "(FR T33 added to recognition rows; new ES task STP01, proposed).\n")
    A("### 12.3 Lexicon slices (`<lang>/lexicon_slice.json`)\n")
    rows = []
    for l in L:
        lx = P[l]["lexicon_slice.json"]
        e = lx["entries"]
        bands = Counter(x["frequencyBand"]["bandId"].split(".")[-1] for x in e)
        tr = Counter(f"{k}:{v}" for x in e for k, v in x["l1Transfer"].items() if v in ("cognate", "false-friend"))
        rows.append([l, len(e), lx["slice"], ", ".join(f"{b} {n}" for b, n in sorted(bands.items(), key=lambda kv: int(kv[0][1:]))),
                     f"{sum(1 for x in e if x['active'])} / {sum(1 for x in e if x['seed'])}",
                     ", ".join(f"{k} {v}" for k, v in sorted(tr.items()))])
    A(table(["pack", "entries", "slice", "by band", "active / seed", "transfer flags (cognate / false-friend)"], rows))
    A("\nEach entry: lemma, reading (kana for ja), ipa (fr), `pitchAccent: null` (never invented), POS, glosses en/de (+zh for ja), domain, estimated frequency band with its rank range, register value and flags, "
      "`l1Transfer` {en, de, zh} (cognate / false-friend / partial / none), difficulty (band midpoint, +2 for written/literary) and CEFR label. JA is weighted to business, procurement, logistics, production, quality and food/tea, "
      "plus N1 abstract kango, yamato and compound verbs, mimetics (W9 §3.4), katakana (W9 §3.5), yojijukugo (W9 §3.6) and zh false friends (W6 A2, W9 §4.7). JA zh flags default to cognate for all-kanji words and are overridden where known; "
      "these defaults are heuristic. Bands are estimates until the pack frequency lists exist.\n")
    nfix = sum(1 for x in log["fixes"] if x["fix"] == "lexicon-band-lowered")
    A(f"**Band correction, seed and active flags (REVIEW_FABLE_CONFIRMATION N-5).** The first JA draft put every word in the band of its domain section, so very common words sat far too high "
      f"(会議 in ranks 5,001-6,000, アルバイト at C1). `build/data/ja_band_fix.txt` lowers {nfix} JA entries by at least two bands (logged); they stay in the slice as known-word and ZH false-friend entries. "
      "`frequencyBand` remains a builder estimate and is **never used to select units**: S0 (M3) computes ranks from an open frequency source at build time. "
      "`seed: true` marks a hand-curated list per study pack (`build/data/<lang>_seed.txt`, about 300 lemmas each, chosen by judgement for the owner's level and domains; file-level `seedList` keeps the priority order); "
      "the seed slices take their lexemes from it. `active: true` marks the tracked tier (6-10 contexts, productive facets); the rule is in `build/build_lexicon.py` "
      "(seed => active; literary, written, slang and recognition-only domains => receptive; above a per-pack band line that keeps about 40 % of a rank range tracked, as the audio budget assumes, only business words stay active). "
      "French `filiale` is now a German false friend (DE Filiale = branch, FR succursale).\n")
    return "\n".join(out)

def main():
    ms = J("shared/milestones.json"); cats = J("shared/cluster_categories.json"); log = J("build/build_log.json")
    P = {l: {f: J(f"{l}/{f}") for f in J(f"{l}/manifest.json")["files"]} for l in L}
    man = {l: J(f"{l}/manifest.json") for l in L}
    val = subprocess.run([sys.executable, os.path.join(OUT, "validate.py")], capture_output=True, text=True).stdout
    s = []
    A = s.append
    A("# Curriculum spine: SPINE.md\n")
    A("Built 2026-12-02 by `build/build_all.py` from the research files W9, W10, W11, W13, W15, W16, W17, W18, W19. "
      "This file is generated by `build/make_spine.py`; tables are read from the JSON data, so they match it. "
      "Everything here is planning data for the app, not app code.\n")
    A("**Verification status, read first.** Almost all content (grammar points, difficulty values, prerequisites, can-do wording, "
      "task designs) comes from model knowledge written into the research files, not from published inventories. Non-grammar records carry "
      "`verification.status = \"unverified\"` (patch task types `\"proposed\"`). Every grammar item and every lexicon entry is now "
      "`\"ai-drafted\"`: the curriculum-data pass of 2026-12-02 (§12) drafted the teaching fields and the word inventories, and each grammar item's "
      "`fieldSources` says which field came from a research file and which was drafted. Patch items keep `source: \"proposed\"` and a `gapRef`. "
      "Validation (§5) checks structure and field presence (ids, graph, monotonicity, coverage, non-empty teaching fields, formats), not linguistic truth. "
      "A native or expert review pass is still needed before release.\n")

    # 1 scale
    A("## 1. The scale and the milestones\n")
    A("### 1.1 One scale for every language\n")
    A("Difficulty `d` is an integer 0-100 on one shared scale. CEFR, JLPT, DELF/DALF and DELE are labels on it, never gates. "
      "A label band is inclusive. The main milestone point is the attainment point (upper bound) of each band. The same numbers apply to every pack, so "
      "\"reading at 58\" means the same CEFR position in Japanese, French and Spanish.\n")
    A(table(["Band", "d from", "d to"], [(b["label"], b["from"], b["to"] if not b["reserved"] else f"{b['to']} (reserved)") for b in ms["bands"]]))
    A("")
    A(table(["Milestone", "Point (attainment)", "JLPT (approx.)", "DELF/DALF", "DELE"],
            [("A1", 24, "N5", "A1", "A1"), ("A2", 44, "N4", "A2", "A2"), ("B1", 62, "N3", "B1", "B1"), ("B2", 80, "N2", "B2", "B2"), ("C1", 97, "N1", "DALF C1", "C1")]))
    A("\nRules:\n"
      "- Plus levels are the upper part of a band: A2+ 37-44, B1+ 56-62, B2+ 74-80 (about the upper 40 %).\n"
      "- A checkpoint for label X sits at the upper bound of X's (sub)band (e.g. W10 'B1' checkpoint = 55, 'B1+' = 62; a W15 'A2' checkpoint = 44).\n"
      "- The A1->C1 continuity check uses five bands: A1 0-24 (Pre-A1 folded in), A2 25-44, B1 45-62, B2 63-80, C1 81-97.\n"
      "- JLPT labels are approximate content-completion points of community lists. The JPF score-report mapping (W15 §0) is by score: N3 = A2/B1, N2 = B1/B2, N1 = B2/C1. JLPT covers reception only, so JLPT labels never set a speaking or writing position.\n"
      "- Learner positions are per skill (theta_s). Items carry skill facets with offsets (JA/ES: listening +4, writing +6, speaking +8; FR: listening +2, speaking +4, writing +4, or +8 in OR/AR/AJ and +12 in PP).\n")
    A("### 1.2 Why these numbers (the reconciliation)\n")
    A(table(["Source", "Its scheme", "Read as", "Decision"], [
        ("W15 (JA A1-B1)", "N5/A1 = 24, N4/A2 = 44, N3/B1 = 62, N2 62-80, N1/C1 80-97", "attainment points", "adopted as the backbone for A1/A2/B1 (identity transform)"),
        ("W16 (FR A1-A2 + Appendix A)", "A1 8-24, A2 24-40, A2+ 38-45, B1 45-55, B1+ 55-62, B2 62-75, B2+ 75-85, C1 85-97", "entry points", "same A1/A2/B1 edges as W15; B2/C1 edge moved from 85 to 80 (B2 62-85 compressed to 63-80)"),
        ("W17 (ES)", "A1 10, A2 25, A2+ 33, B1 42, B1+ 51, B2 60, B2+ 70, C1 80, C2 95", "'nearest milestone' centres (W17 A.1, A.3)", "band edges = midpoints between centres; C1/C2 edge at 90 because W17 places C1 genres up to 90"),
        ("W18 (register timelines)", "A1 0-15, A2 15-30, B1 30-50, B2 50-70, C1 70-90", "assumed bands", "converted with its own knots (below); W18 numbers are not stored on items"),
    ]))
    A("\nWhy C1 starts at 81 and not 85: two of the three sources (W15, W17) put the B2/C1 edge at 80, and this gives five bands of near-equal width "
      "(16-20 points each) that are comparable across packs. Cost: W16's 'B2+ 75-85' is compressed, and JA N1 content (80-97) is labelled C1 although "
      "JPF maps low N1 passes to B2 (open issue §9.2).\n")
    A("### 1.3 Transforms applied (monotone piecewise-linear, then round half up)\n")
    A("Each source's band edges are mapped onto the unified edges. The maps are monotone, so item order and prerequisite monotonicity survive "
      "(rounding is monotone too). The original value is kept in `difficultySource.value` with `scale`.\n")
    A(table(["Source", "Knots (source -> unified)", "Note"], [(k, ", ".join(f"{a}->{b}" for a, b in v["knots"]), v["note"]) for k, v in ms["sourceTransforms"].items()]))
    ex16 = [(x, rescale("W16", x)) for x in (9, 24, 30, 39, 44, 46, 54, 56, 64, 70, 76, 80, 87, 90, 91)]
    ex17 = [(x, rescale("W17", x)) for x in (1, 4, 8, 10, 18, 25, 30, 42, 52, 60, 64, 70, 72, 80, 84, 88)]
    ex18 = [(x, rescale("W18", x)) for x in (10, 25, 40, 55, 70, 85)]
    A("\nWorked examples: W16 " + ", ".join(f"{a}->{b}" for a, b in ex16) + ". W17 " + ", ".join(f"{a}->{b}" for a, b in ex17) +
      ". W18 " + ", ".join(f"{a}->{b}" for a, b in ex18) + f" (so W18's 'JA learner at 45-60' is about {rescale('W18',45)}-{rescale('W18',60)} on the shared scale and its 'FR learner at 30' is {rescale('W18',30)}).\n")
    A("JA W9 rows had no difficulty. They get W15 §1.1 rule 3 directly on the unified scale: d = 62 + 16 x rank/n (N2) or 80 + 17 x rank/n (N1), "
      "where rank counts within the cluster, A-priority first, then table order. N2 rows are floored at 63 and N1 rows at 81, then every row is raised to the maximum of its prerequisites.\n")

    # 2 files and counts
    A("## 2. Files and counts\n")
    A("```\nspec/curriculum/\n  schema.ts                  TypeScript types (W11 §7 extended)\n  validate.py                structural validator (21 checks)\n  SPINE.md                   this file (generated)\n"
      "  shared/milestones.json     one milestone mapping + source transforms\n  shared/cluster_categories.json  24 cross-language categories + mapping + coverage\n"
      "  shared/task_taxonomy.json  core task types + language extensions + W13 memory-aid matrix\n  shared/register_model.json W18 register model and rules\n"
      "  <ja|fr|es>/manifest.json, grammar.json, clusters.json, spirals.json, vocab_bands.json, task_types.json,\n"
      "             cando.json, culture_strands.json, register_variants.json, pronunciation.json, script_units.json,\n"
      "             lexicon_slice.json (starter word inventory, §12.3)\n"
      "  build/                     generator scripts, continuity reasons, build_log.json (every data fix)\n"
      "  build/data/                teaching-field and lexicon source tables (<lang>_teach_*.txt, <lang>_lex_*.txt),\n"
      "                             corrections (teach_fixes.txt, ja_band_fix.txt) and seed lists (ja_seed.txt, fr_seed.txt)\n"
      "  build/teach.py, build_lexicon.py, ja_prereq_pass.py   merge teaching fields, build lexicon slices, JA prerequisite pass\n```\n")
    rows = []
    keys = [("grammarItems", "grammar items"), ("proposed", "of which proposed"), ("clusters", "clusters"), ("clustersContinuous", "clusters with all 5 bands"),
            ("spiralOfLinks", "spiralOf links"), ("spiralThreads", "spiral threads"), ("vocabBands", "vocab bands"), ("taskTypes", "task types"),
            ("canDos", "can-dos"), ("cultureStrands", "culture strands"), ("variantGroups", "register variant groups"), ("pronunciationTargets", "pronunciation targets"), ("scriptUnits", "script units"), ("aiDraftedItems", "grammar items ai-drafted (teaching fields)"), ("lexiconSlice", "lexicon slice entries")]
    for k, n in keys:
        rows.append([n] + [man[l]["counts"][k] for l in L])
    rows.append(["items by source"] + [", ".join(f"{a} {b}" for a, b in man[l]["counts"]["bySource"].items()) for l in L])
    rows.append(["items by label"] + [", ".join(f"{a} {b}" for a, b in man[l]["counts"]["byLabel"].items()) for l in L])
    edges = {l: sum(len(x["prereqs"]) for x in P[l]["grammar.json"]["items"]) for l in L}
    rows.append(["prereq edges (grammar)"] + [edges[l] for l in L])
    rows.append(["task formats (§12.2)"] + [", ".join(f"{a} {b}" for a, b in man[l]["counts"]["taskFormats"].items()) for l in L])
    rows.append(["content ceiling (§11.1)"] + [f"{man[l]['contentCeiling']['label']} (d {man[l]['contentCeiling']['d']})" for l in L])
    A(table(["count", "ja", "fr", "es"], rows))
    A(f"\nShared: {len(cats['categories'])} cluster categories, {len(J('shared/task_taxonomy.json')['coreTypes'])} core task types, "
      f"{len(J('shared/task_taxonomy.json')['extensions'])} language extensions.\n")

    # 3 clusters
    A("## 3. Clusters and continuity A1 -> C1\n")
    A("### 3.0 Shared cluster categories (cross-language)\n")
    A("Every language cluster maps to one or more shared categories (first = primary). A future language adds its own clusters and one mapping row each "
      "(`build/categories.py`). The cells show the clusters mapped and the continuity bands those clusters cover in that language. "
      "Coverage is computed at cluster level (all items of a mapped cluster count), so a broad cluster such as ES SX, which maps to 8 categories, overstates coverage (open issue §9.13). "
      "JA orthography_script shows '-' because the JA script layer lives in `script_units.json` (kana SC nodes, generated KF kanji units), not in a grammar cluster.\n")
    rows = []
    for c in cats["categories"]:
        r = [c["id"].replace("cat.", ""), c["name"]]
        for l in L:
            x = c["languages"][l]
            cl = ", ".join(i.split(".")[-1] for i in x["clusters"]) or "-"
            bands = "".join(b[0] + b[1] for b in x["bandsCovered"]) if x["bandsCovered"] else "-"
            r.append(f"{cl} [{'/'.join(x['bandsCovered']) if x['bandsCovered'] else '-'}]")
        rows.append(r)
    A(table(["category", "covers", "ja", "fr", "es"], rows))
    A("")
    for l in L:
        A(f"### 3.{L.index(l)+1} {NAME[l]}: cluster continuity\n")
        A("Counts are items per continuity band; flags: i = intentional gap (reason in `clusters.json`), g = open gap. Patch items are included in the counts.\n")
        rows = []
        for c in P[l]["clusters.json"]["clusters"]:
            fl = "; ".join(f"{f['band']} {f['kind'][0]}" for f in c["continuity"]["flags"]) or "continuous"
            rows.append([c["code"], c["name"][:58], ", ".join(x.replace("cat.", "") for x in c["categoryIds"])] +
                        [len(c["bands"][b]) for b in ("A1", "A2", "B1", "B2", "C1")] + [f"{c['difficultySpan'][0]}-{c['difficultySpan'][1]}", fl])
        A(table(["code", "name", "categories", "A1", "A2", "B1", "B2", "C1", "d span", "gaps"], rows))
        reasons = Counter((f["kind"], f["reason"]) for c in P[l]["clusters.json"]["clusters"] for f in c["continuity"]["flags"])
        A("\nGap reasons used: " + " ".join(f"({n}x) {k}: {r}." for (k, r), n in reasons.items()) + "\n")

    # 4 spirals
    A("## 4. Spiral threads\n")
    A("Two kinds of thread are stored in `spirals.json`: curated threads read from the sources (W15 §4.3, W16 §7.1, W17 §3.2.2; passes re-sorted by unified d), "
      "and derived threads, one per `spiralOf` tree (root = a first pass that has later passes). Rule for all packs: a later pass lists its earlier pass in `spiralOf` "
      "AND in `prereqs`, has d >= the earlier pass, and opens with a link-back card (JA T68; FR/ES use the error-bank/bridge card).\n")
    for l in L:
        th = P[l]["spirals.json"]["threads"]
        cur = [t for t in th if t["origin"].startswith("curated")]
        der = [t for t in th if t["origin"].startswith("derived")]
        A(f"**{NAME[l]}**: {len(cur)} curated, {len(der)} derived threads; longest derived thread {max(len(t['passes']) for t in der)} passes.\n")
        A(table(["curated thread", "passes (id d)", "span"],
                [(t["name"][:40], " -> ".join(f"{p['itemId'].split('.')[-1]} {p['difficulty']}" for p in t["passes"]), f"{t['span'][0]}-{t['span'][1]}") for t in cur]))
        A("")

    # 5 validation
    A("## 5. Validation\n")
    A("`python3 validate.py` (exit 0 = pass). Checks: V01 unique ids; V02 all references resolve (prereqs, spiralOf, task types, culture, can-dos, variant groups, can-do requirements); "
      "V03 no cycles; V04 d >= every prerequisite and spiralOf; V05 spiralOf is a prerequisite; V06 every cluster covers A1/A2/B1/B2/C1 or has a reasoned flag for each missing band; "
      "V07 every graph item has >= 1 task type and every task type maps to a shared core type; V08 provenance and verification status on every record; V09 register sanity "
      "(vulgar and recognition-only have no production facets); V10 variant groups have one base that is an ancestor of every variant; V11 CEFR label equals the band of d; "
      "V12 vocab bands contiguous and monotone; V13 identical record shapes across ja/fr/es; V14 clusters map to shared categories; V15 spiral threads consistent; "
      "V16 JSON fields match `schema.ts`; V17 teaching fields (meaning, glosses en/de and zh for ja, examplePattern, exampleTranslation, commonError) are non-empty on every grammar item "
      "(an error everywhere, not only inside release slices, because every item is filled); V18 `meaning` is a real gloss (not the form, not a slug like `md.avoir_expr`, equal to `glosses.en`); "
      "V19 answer formats follow LANGUAGE_PACK_SPEC §3.13a (valid `TaskDef.format`, `choice` only with `perception` or `mockOnly`, no task relaxes its core mapping, no tile or word-bank wording, "
      "every grammar item has a graded task that is neither mock-only nor exposure-only); V20 lexicon slices (schema, kana readings, `pitchAccent` null, glosses, register, transfer flags, band and d; `active`/`seed` booleans, seed => active, `seedList` = the seed entries, 250-350 seed lexemes in the owner-level bands for ja and fr, none for es); "
      "V21 frontier reachability: every non-recognition unit has d + max skill offset <= the manifest's `frontier.thetaMax` (100 + largest pack offset; ALGORITHMS §6.1, delta 13.5), "
      "and units above 95 are listed in the JSON report for awareness.\n")
    A("Current result:\n\n```\n" + "\n".join(l for l in val.split("\n") if l.startswith("V") or l.startswith("RESULT")) + "\n```\n")
    A("The validator was mutation-tested (a planted cycle, a monotonicity break, a missing task type, an unresolved id and an empty gap reason were all caught; for V17-V21 an empty commonError, meaning = form, a tile task name, a non-perception choice task, a romaji reading, an invented pitch accent and a lowered thetaMax were all caught).\n")
    A("### 5.1 What I changed to make the data pass (all logged in `build/build_log.json`)\n")
    fc = log["fixCounts"]
    A(table(["fix", "count", "what"], [
        ("fr: spiralOf added to prereqs", fc.get("fr:spiralOf-added-to-prereqs", 0), "W16 FF table and Appendix A often name an earlier pass in spiralOf without listing it as a prerequisite; all three sources state that it must be one"),
        ("es: spiralOf added to prereqs", fc.get("es:spiralOf-added-to-prereqs", 0), "same rule (W17 A.4)"),
        ("fr: difficulty raised", fc.get("fr:difficulty-raised", 0), "W16 FF rows below a prerequisite (e.g. FF055 16 < FF072 20; FF036 31 < FF091 33; FF050 30 < FF091 33) raised to the prerequisite's d"),
        ("ja/es: variant base added to prereqs", fc.get("ja:variant-base-added-to-prereqs", 0) + fc.get("es:variant-base-added-to-prereqs", 0), "casual/formal variant must have its base variant as an ancestor (W18 production gate): GF253<-GF126, ES138<-ES102, ES136<-ES069, ES135<-ES118"),
        ("ja: prerequisite pass edges added", fc.get("ja:prereq-pass-added", 0), "item-level prerequisites for N2-N1 rows (§11.3); skipped (would break monotonicity or create a cycle): " + str(fc.get("ja:prereq-pass-skipped", 0))),
        ("shared: core-type format set", fc.get("shared:core-format", 0), "W11 mcq core types mapped to LANGUAGE_PACK_SPEC §3.13a formats (§12.2)"),
        ("ja/fr/es: tasks renamed", fc.get("ja:task-renamed", 0) + fc.get("fr:task-renamed", 0) + fc.get("es:task-renamed", 0), "names that said 'choose', 'tiles' or 'pick' now describe the typed/spoken task (T58: 'Sentence builder (typed reordering, kana or kanji)')"),
        ("ja: task format overrides", fc.get("ja:task-format-override", 0), "T51 audio->kana uses the perception `choice` variant; K3 and K8 use the listed `spoken` alternative"),
    ]))
    A("\nOther data decisions:\n"
      "- **JA W9 retrofit**: 285 W9 rows got difficulty (rule in §1.3), prerequisites and spiralOf. 57 W9 rows restate a W15 row (e.g. G027 くせに = GF081, G265 ておく = GF236). They are kept as N2 review passes with `spiralOf` and `overlapWith` pointing at the W15 row. "
      "W15 §4.4 back-links were used for the rest. Three of them were wrong for W9's actual rows and were corrected: W15 mapped G262/G263/G264 to GF238/GF241/GF247, but W9's rows are させられる, させていただく and the adversity passive, so they now point to GF247, GF242 and GF246. "
      "12 rows got a spiralOf proposed by me (e.g. G107 べく and G113 んがため -> GF176 ために; G280 もん -> G007). Rows without any link get one prerequisite, the cluster anchor (the highest-d W15 row of the same cluster). All derivations are in `difficultySource.method`.\n"
      "- **JA keigo**: W9 §2.2 sub-modules K-A to K-E are graph nodes (`kind: \"module\"`, KG-A..KG-E, C21, d 64-76) linked to GF243-GF245 and to K1-K8 tasks.\n"
      "- **ES**: field `frContrastNote` was renamed to `contrastNote` (the FR<->ES module stays optional and off by default). Every pack got the same script layer: FR/ES Latin script units point at their orthography items (`taughtVia`).\n"
      "- **Recognition-only**: JA W9 C-priority rows, FR rows marked 'recognition' (FF025, FF064, PT10, PT11, SJ14, SJ16, RG05, RG11) and ES ES065/ES091 carry no production facets.\n")

    # 6 register and culture
    A("## 6. Register and culture linkage rules\n")
    A("### 6.1 Register (W18 §2; `shared/register_model.json`)\n")
    A("- Every grammar item has `register = {value, rank, flags, medium, recognitionOnly}`. Values: formal 0, neutral 1, casual 2, slang 3, vulgar 4 (vulgar is always recognition-only).\n"
      "- JA mapping of the source register codes: N -> neutral; S -> casual + spoken; W -> formal + written; F -> formal + business; L -> formal + literary + written (first code wins in mixed codes such as W/F). Extra flags: G283 Kansai = regional, G277 っす = age_coded, GF254 = gender_coded.\n"
      "- FR/ES: neutral by default, with item-level mappings for RG clusters, spoken reductions, literary tenses, formal letters and the verlan/colloquial items (`build_fr.py REG`, `build_es.py REG`).\n"
      "- Variant groups (`register_variants.json`) link items with one meaning in several registers. Exactly one base per group. The base must be an ancestor of every variant (validated), so a casual form enters production only after the base is known; recognition may come at any time.\n")
    for l in L:
        A(f"  - {l}: " + "; ".join(f"{g['id'].split('.')[-1]} ({', '.join(m['itemId'].split('.')[-1] + ('*' if m['base'] else '') for m in g['members'])})" for g in P[l]["register_variants.json"]["groups"]) + " (* = base)")
    A("- Session rules (W18): situation line on every production prompt; grading = correctness + register fit; a wrong register counts as partially correct; at most 10-15 % register-variant items and at most 2 slang items per session; context rotation includes register.\n")
    A(f"W18's register timelines convert to the shared scale with the W18 knots (§1.3). For example, the JA band '25-40: ちゃう, なきゃ, わかんない' becomes about {rescale('W18',25)}-{rescale('W18',40)}, and FR '10-25: ne-drop, y a, t'as' becomes about {rescale('W18',10)}-{rescale('W18',25)}. "
      "The converted W18 timelines are guidance for when register variants appear in recognition; the items' own d values (and the variant-base prerequisite) govern production.\n")
    A("### 6.2 Culture (W19; `culture_strands.json`)\n")
    A("- 25 strands per language, each with its 3Ps, `opensAt` (W19 band on the shared scale; '+' read as 'from this level on'), a `sensitive` flag and a review state (sensitive strands start at needs_review).\n"
      "- Items link to strands through `cultureRefs`. The rules are rule-based and deliberately sparse: honorific/keigo items -> JA S05 (keigo as social positioning); business email/phone modules -> S13; regional/dialect forms -> S18; hedged opinion endings -> S06; literary forms -> S20; "
      "FR tu/vous/on items -> S04, greetings -> S05, francophone variants -> S15, homophones/dictée -> S16, rhetoric connectors -> S18, literary tenses -> S20, letters -> S08; "
      "ES tú/usted/vosotros -> S08, greetings -> S09, LatAm/voseo -> S21, reductions -> S11, refranes -> S17, literary forms -> S13. Vocabulary bands and lexical sets link food, onomatopoeia and meal-culture strands.\n"
      "- Capsule trigger rule: a capsule shows at the first encounter with a linked item, only if learner theta >= the strand's `opensAt`, at most 1 new capsule per session and 3 per day, never blocking. Its review items sit in a separate 'culture' FSRS facet that can be paused when the queue is full (W19 §4.2).\n"
      "- QC: capsule facts must pass the W19 §5 pipeline (claims with source tier, myth list, human review for (S) strands).\n")
    lc = {l: Counter(r for i in P[l]["grammar.json"]["items"] for r in i["cultureRefs"]) for l in L}
    A("Linked grammar items per language: " + "; ".join(f"{l}: {sum(lc[l].values())} links to {len(lc[l])} strands" for l in L) + ".\n")

    # 7 gaps
    A("## 7. Gap list against W11's union checklist, and patch items\n")
    A("W11 §2 has a union checklist for JA (N2->N1) and FR (B1->C1) only. Spanish was diffed against the FR list as a Romance-language proxy, plus the coordinator's note that ES C1 is thin. "
      "Patch items are in the data with `verification.status = \"proposed\"` and a `gapRef`; their d values are set by me on the unified scale.\n")
    A("### 7.1 Covered (no patch needed)\n")
    A("- JA: reading text types and speed (W9 §1.2), kanji readings/radicals/okurigana (W9 §4), lectures and news listening, aizuchi, fast speech and dialect exposure (W9 §5, G283), speaking functions and debate (W9 §6.1), register control (W9 §7.1 R1-R4, keigo module), "
      "model compositions and connectives (W9 §7), katakana loans, onomatopoeia, idioms, 四字熟語 (W9 §3.4-3.6), N2/N1 pattern families (C01-C22), formal written forms (C19).\n"
      "- FR: indicative/subjunctive incl. past subjunctive, double pronouns, relatives incl. ce dont, gérondif/participles, connectors, passive and se faire, nominalisation, clefts, futur antérieur, passé simple (reading), historical present (PT12), indefinites (PR13, AR06), negation incl. ne…que, inversion (RG03-RG04), "
      "pronunciation (FP + W10 §4), mediation (T48), DELF/DALF task formats (T29-T44), culture (W19 strands).\n")
    A("### 7.2 Missing -> patched (proposed items)\n")
    rows = []
    for l in L:
        for i in P[l]["grammar.json"]["items"]:
            if i["verification"]["status"] == "proposed":
                rows.append((i["id"], i["clusterId"].split(".")[-1], i["difficulty"], label_of(i["difficulty"]), i["form"][:80], i["gapRef"][:90]))
        for t in P[l]["task_types.json"]["taskTypes"]:
            if t["verification"]["status"] == "proposed":
                rows.append((t["id"], "task", "-", "-", t["name"][:80], t["gapRef"]))
        for x in P[l]["vocab_bands.json"]["lexicalSets"]:
            if x["status"] == "proposed":
                rows.append((x["id"], "lexical set", f"{x['difficultyWindow'][0]}-{x['difficultyWindow'][1]}", "-", x["name"], x["gapRef"]))
    A(table(["id", "cluster", "d", "label", "item", "gap"], rows))
    A("\n### 7.3 Missing, not patched (open)\n")
    A("- JA: proverb set content (only the set node `ja.lex.KOTOWAZA` exists); reading-strategy and chart-description tasks exist as proposed task types but have no can-do rows; the actual 参照枠/JFS can-do tables (W11, W15 §10.1) still need to replace the paraphrased can-dos.\n"
      "- FR: Beacco 'compétences culturelles' and 'stratégies' are only covered by W19 strands and the proposed strategy card; no CEFR-CV mediation or online-interaction can-dos for B1-C1 yet (W16 §1.3 has A1-A2 only).\n"
      "- ES: B2 is thin too (1-5 items per cluster even after three B2 patches); there are no ES can-dos for mediation or online interaction beyond the function list; the PCIC per-level inventories were not read (W17 §13.2), so the ES list is not checked against PCIC.\n")

    # 8 binding rule
    A("## 8. Cross-language structure (binding rule: everything for JA/FR also for every language; ES is the test)\n")
    A("ES uses exactly the same schema, file set, cluster approach (own clusters + shared categories), spiral structure (curated + derived threads, spiralOf in prereqs) and task-type structure (pack tasks mapped to shared core types + extensions). "
      "V13 checks identical key sets for every record type across ja/fr/es, and V16 checks them against `schema.ts`. To get there I normalised field names (ES contrastNote), added FR/ES script units, and gave every record every field (null where it does not apply).\n")
    A("Places where JA or FR uses a structure that ES (or a future language) does not, or cannot, use in the same way:\n")
    A(table(["#", "structure", "where", "consequence for ES / future packs"], [
        (1, "`kind: \"module\"` graph nodes", "JA keigo KG-A..E", "generic and allowed; ES has none yet (candidates: usted/tú address system, formal letter module)"),
        (2, "generated per-glyph ScriptUnits (KF-<kanji>), `scriptBranch` flag", "JA", "only for logographic or syllabic scripts (zh, ko); Latin packs keep a 3-unit script layer taught through orthography items"),
        (3, "pack-specific frameworks (JLPT, W9-stage can-dos)", "JA", "allowed through `frameworkLabels[]`/`CanDo.framework`; ES uses DELE. JLPT has no speaking/writing, so JA production positions rely on app checkpoints"),
        (4, "difficulty derived by a rank rule instead of authored", "JA W9 rows", "provenance difference only; future packs should author d (as W16/W17 did) and run the same monotonicity fix"),
        (5, "`overlapWith` duplicates across two source files", "JA (57 W9 rows)", "single-file packs (ES) do not need it; the field stays null"),
        (6, "cluster-level skill-offset overrides", "FR (OR/AR/AJ +8, PP +12 writing)", "manifest field `skillOffsetOverrides` exists for every pack; JA/ES leave it empty, though ES orthography (tildes) probably needs one after calibration"),
        (7, "different frontier prerequisite thresholds", "FR 0.60 vs JA/ES 0.70", "a parameter, not a structure; harmonise after log calibration"),
        (8, "skills covered by can-dos", "FR has all 8 CEFR-CV skills at A1-A2; JA 5; ES 4 + mediation", "same schema, uneven content; future packs should fill all 8"),
        (9, "pitch accent (`pitch_accent` kind, ja.ext.pitch)", "JA", "covered by the PronKind enum; tone languages use `tone`, ES uses `stress`"),
        (10, "task ids collide across packs (JA T01 vs FR T01)", "JA/FR", "safe because all ids are namespaced (`ja.task.T01`); future packs must always use `<lang>.task.<code>`"),
        (11, "foundation-only clusters", "JA C23-C30, FR VB/NU, ES A0", "same concept in all three; recorded with `foundationOnly` and intentional continuity flags"),
        (12, "W13 memory-aid matrix columns", "JA/FR only", "ES rows extrapolated from FR (marked in `task_taxonomy.json`)"),
    ]))
    A("")

    # 9 open issues
    A("## 9. Open issues (top first)\n")
    A("1. **Content is unverified.** Every grammar row, d value, prerequisite and can-do comes from model knowledge. Needed: native/expert review, checks against JLPT community lists, Beacco, PCIC and the 参照枠/JFS tables, and the official DELF/DELE task specs (W9 §0, W10 §0, W16 §9, W17 §13).\n"
      "2. **JLPT vs CEFR tension.** The shared scale labels N1 content (81-97) as C1, while JPF maps low N1 passes to B2 and N2 passes to B1/B2. Option: move JA N1 rows to 76-97 after calibration. Labels are badged 'approximate' in the UI either way.\n"
      "3. **57 JA overlaps** (W9 rows that restate W15 rows): merge them, or keep them as N2 review passes as now? Merging removes duplicate cards; keeping preserves W9's N2-level contrast notes.\n"
      "4. **Derived JA prerequisites: first pass done, review open.** W9 rows used to have only a cluster-anchor prerequisite. The JA prerequisite pass (§11.3) added item-level prerequisites inside the N2-N1 families (e.g. G022 といえども after G021 とはいえ, G077 すら after G076 さえ). It is ai-drafted; a linguist should review it, and rows it does not cover still rely on the anchor.\n"
      "5. **ES B2/C1 depth.** 14 proposed ES items fill the continuity gaps, but ES B2 and C1 stay thinner than JA/FR (W17 §13.9). PCIC was not read.\n"
      "6. **Builder-placed difficulties** with no source value: JA W9 pitch stages P1-P7 (40-74), JA keigo modules (64-76), ES pronunciation blocks P1-P6, and all patch items. Calibrate from logs.\n"
      "7. **Calibration.** Frontier sigma/tau, offsets, thresholds (0.60 vs 0.70) and every d are design priors. Refit after about 2,000 responses per skill (W15 §10.6, W16 §9.3, W17 §13.5).\n"
      "8. **Vocabulary band ladders differ in rank width per level** (JA needs about 3,750 words for B1, FR/ES about 2,500). This is intended (language-specific), but the frequency lists must be rebuilt from licensed corpora at build time. The lexicon slices (§12.3) are a first word inventory; their bands are builder estimates until those ranks exist.\n"
      "9. **Can-do coverage is uneven.** JA/ES can-dos have few `requires` links to grammar (only where the sources name forms); FR A1-A2 has full links. A can-do -> item linking pass is needed so the 'can-do progress' view is meaningful.\n"
      "10. **Culture links are rule-based and sparse** (grammar items only). Most culture hooks belong on vocabulary items and story scenes, which do not exist yet.\n"
      "11. **Immersion floor**: the manifests now point to the one measurable definition in ALGORITHMS §9.1 (natural-speed moment, ADR-0030: 1.0x audio >= 8/15/45 s or >= 25/50/150 tokens, coverage >= 0.95; every session offers it). Content to fill the slot (natural layer, passages, recordings) does not exist yet.\n"
      "12. **W9 tasks T01-T50 and FR T01-T48 overlap heavily**; they are unified only through `coreType`. A later pass could merge them into shared task templates with per-language parameters.\n"
      "13. **ES cluster granularity.** W17's SX ('questions, syntax, discourse') and FR's SX/CN are grab-bag clusters spanning 3-8 shared categories. Splitting them (e.g. ES SX -> connectors / interrogation / reported speech / numbers) would make the category view exact; this changes cluster ids, so decide before content work starts.\n")
    A("## 10. Provenance\n")
    A("Each record has `sources[]` (file, section, row) and `verification`. Grammar items also have `difficultySource` (original value, source scale, method incl. rescale and raises) and `source` (W15, W9, W9-keigo, W16, W10, W17, proposed). "
      "The build is reproducible: `python3 build/build_all.py && python3 build/make_spine.py && python3 validate.py`.\n")
    A(extra_sections(P, man, log))
    open(os.path.join(OUT, "SPINE.md"), "w", encoding="utf-8").write("\n".join(s))
    print("SPINE.md written", sum(len(x) for x in s))

if __name__ == "__main__":
    main()
