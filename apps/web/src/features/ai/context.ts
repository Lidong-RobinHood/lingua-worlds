// PROMPTS §0.2/§0.3: the LearnerContext and language names for runtime prompts, built by whitelisting from the
// profile, the pack's AI profile and the error bank. Never: profile name, goals text, history, keys, device ids.
import { buildLearnerContext, focusCategories } from '@lw/core';
import type { ErrorBankRow, LanguagePack, LearnerContext, ProfileLangRow, ProfileRow, PromptLanguageNames } from '@lw/core';
import { FALLBACK_UI_LANG } from '../../i18n';
import { languageName } from '../../state/i18n';

/** Support language for explanations: the UI language when the pack supports it, else the pack's first. */
export function supportLangFor(pack: LanguagePack, uiLang: string): string {
  const s = pack.manifest.supportLanguages;
  return s.includes(uiLang) ? uiLang : (s[0] ?? uiLang);
}

export function promptNames(pack: LanguagePack, supportLang: string): PromptLanguageNames {
  // the prompt text is written in the fallback UI language, so the names are too
  return { targetLangName: languageName(pack.manifest.lang, FALLBACK_UI_LANG), supportLangName: languageName(supportLang, FALLBACK_UI_LANG) };
}

export function learnerContext(i: { pack: LanguagePack; profile: ProfileRow; lang: ProfileLangRow | undefined; uiLang: string; errors: readonly ErrorBankRow[]; now: number }): LearnerContext {
  const ai = i.pack.ai;
  const known = i.profile.repertoire.languages.filter((k) => k.lang !== i.pack.manifest.lang);
  const notes = known.map((k) => ai?.tutorNotes[k.lang]).filter((x): x is string => !!x);
  return buildLearnerContext({
    targetLang: i.pack.manifest.lang,
    variety: ai?.varietyRule ?? i.pack.manifest.bcp47,
    levelLabel: i.lang?.selfRatedLevel ? `≈ ${i.lang.selfRatedLevel}` : 'not rated',
    supportLang: supportLangFor(i.pack, i.uiLang),
    knownLanguages: known.map((k) => ({ lang: k.lang, level: k.level })),
    focusTags: focusCategories(i.errors, i.now),
    registerDefault: ai?.registerDefault ?? '',
    forbiddenProduction: ai?.forbiddenProduction ?? [],
    tutorNotes: notes.join(' '),
  });
}
