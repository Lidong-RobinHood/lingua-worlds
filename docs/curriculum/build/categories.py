"""Cross-language shared cluster categories (SPINE.md §3.0). Every language cluster maps to >= 1
category; the first listed is primary. Future packs only need to add a mapping here."""

CATEGORIES = [
    ("cat.verb_morphology", "Verb and predicate forms (conjugation, politeness morphology, te-/non-finite forms)"),
    ("cat.argument_marking", "Case marking, particles, prepositions and verb government"),
    ("cat.reference", "Pronouns, deixis and reference"),
    ("cat.noun_phrase", "Noun phrase: determiners, gender/number, agreement, modification"),
    ("cat.numbers_time", "Numbers, counters, dates and clock time"),
    ("cat.tense_aspect_narration", "Tense, aspect and past narration"),
    ("cat.future_intention", "Future, plans, intention and decision"),
    ("cat.hypotheticals", "Conditionals and hypotheticals"),
    ("cat.mood_modality", "Mood and modality (necessity, obligation, permission, possibility, inference, desire, emotion)"),
    ("cat.negation", "Negation and denial"),
    ("cat.cause_purpose", "Cause, consequence and purpose"),
    ("cat.concession_contrast", "Concession and contrast"),
    ("cat.addition_focus", "Addition, limitation, emphasis and focus (incl. clefts)"),
    ("cat.time_sequence", "Time relations and sequence of events"),
    ("cat.clause_linking", "Subordination, relative clauses, nominalisation and non-finite clauses"),
    ("cat.voice_valency", "Voice, valency, causatives, giving/receiving, se-constructions"),
    ("cat.reported_speech", "Quotation and reported speech"),
    ("cat.comparison_degree", "Comparison, degree, tendency and change of state"),
    ("cat.politeness_register", "Politeness and register (formal, neutral, casual, spoken vs written)"),
    ("cat.orthography_script", "Script, orthography and spelling"),
    ("cat.topic_viewpoint", "Topic, viewpoint, relation and basis"),
    ("cat.discourse_cohesion", "Discourse organisation, connectors and cohesion"),
    ("cat.interrogation", "Questions and interrogation"),
    ("cat.word_formation", "Word formation and derivation"),
]

MAP = {
 "ja": {"C01": ["cause_purpose"], "C02": ["future_intention", "mood_modality"], "C03": ["concession_contrast"], "C04": ["hypotheticals"],
        "C05": ["addition_focus"], "C06": ["addition_focus", "discourse_cohesion"], "C07": ["addition_focus"], "C08": ["mood_modality"],
        "C09": ["mood_modality"], "C10": ["negation"], "C11": ["mood_modality"], "C12": ["comparison_degree", "word_formation"],
        "C13": ["time_sequence"], "C14": ["time_sequence", "cause_purpose"], "C15": ["topic_viewpoint"], "C16": ["topic_viewpoint"],
        "C17": ["comparison_degree", "concession_contrast"], "C18": ["reported_speech"], "C19": ["politeness_register"],
        "C20": ["mood_modality", "discourse_cohesion"], "C21": ["voice_valency", "tense_aspect_narration", "politeness_register"],
        "C22": ["politeness_register"], "C23": ["argument_marking", "interrogation"], "C24": ["verb_morphology", "politeness_register", "tense_aspect_narration"],
        "C25": ["verb_morphology", "mood_modality"], "C27": ["clause_linking", "noun_phrase"], "C30": ["reference", "numbers_time", "interrogation"]},
 "fr": {"VB": ["verb_morphology"], "NU": ["numbers_time"], "PT": ["tense_aspect_narration", "time_sequence"], "FU": ["future_intention"],
        "SJ": ["mood_modality"], "CD": ["hypotheticals"], "PR": ["reference"], "RL": ["clause_linking"], "PS": ["voice_valency"],
        "PP": ["verb_morphology", "orthography_script"], "NM": ["word_formation", "clause_linking"],
        "CN": ["discourse_cohesion", "cause_purpose", "concession_contrast"], "DR": ["reported_speech"], "MR": ["addition_focus"],
        "NG": ["negation"], "GR": ["clause_linking", "time_sequence"], "RG": ["politeness_register", "interrogation"],
        "AR": ["noun_phrase"], "PV": ["argument_marking", "topic_viewpoint"], "AJ": ["comparison_degree", "noun_phrase"], "SX": ["clause_linking", "discourse_cohesion"],
        "OR": ["orthography_script"], "MD": ["mood_modality"]},
 "es": {"NO": ["noun_phrase", "comparison_degree"], "PR": ["reference", "voice_valency", "clause_linking"], "VB": ["verb_morphology", "mood_modality"],
        "PAST": ["tense_aspect_narration"], "FC": ["hypotheticals", "future_intention"], "SJ": ["mood_modality", "concession_contrast"],
        "IM": ["verb_morphology", "clause_linking"], "PP": ["argument_marking", "topic_viewpoint"],
        "SX": ["discourse_cohesion", "interrogation", "negation", "reported_speech", "numbers_time", "cause_purpose", "addition_focus", "time_sequence"],
        "OR": ["orthography_script", "word_formation"], "RG": ["politeness_register"], "A0": ["orthography_script"]},
}

def categories_for(lang, code):
    return ["cat." + c for c in MAP[lang][code]]
