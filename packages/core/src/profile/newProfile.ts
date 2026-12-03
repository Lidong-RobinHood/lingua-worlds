// Onboarding output (UI_SPEC §3.1, M1 subset) → ProfileRow + ProfileLangRow with DATA_MODEL §2 defaults.
import type { PackRole } from '../model/enums';
import type { KnownLanguage, ProfileLangRow, ProfileRow } from '../model/rows';
import type { PackManifestLite } from '../ports/pack';

export interface OnboardingInput {
  id: string;
  now: number;
  uiLang: string;
  repertoire: KnownLanguage[];
  supportLangs: string[];
  packs: { manifest: PackManifestLite; role: PackRole; selfRatedLevel?: string }[];
}

/** Support languages: the learner's languages that every chosen pack can explain in, strongest first. */
export function defaultSupportLangs(repertoire: KnownLanguage[], packSupport: string[][], uiLang: string): string[] {
  const rank = (k: KnownLanguage) => (k.level === 'native' ? 0 : 7 - ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].indexOf(k.level));
  const ok = (l: string) => packSupport.every((s) => s.includes(l));
  const out = [...repertoire].sort((a, b) => rank(a) - rank(b)).map((k) => k.lang).filter(ok);
  if (out.length === 0 && ok(uiLang)) out.push(uiLang);
  return [...new Set(out)];
}

export function newProfile(input: OnboardingInput): { profile: ProfileRow; langs: ProfileLangRow[] } {
  const profile: ProfileRow = {
    id: input.id,
    displayName: '',
    repertoire: { languages: input.repertoire },
    supportLangs: input.supportLangs,
    uiLang: input.uiLang,
    goals: [],
    contexts: ['transit-screen', 'home'],
    defaultMinutes: 5,
    createdAt: input.now,
    updatedAt: input.now,
  };
  const langs = input.packs.map(
    (p): ProfileLangRow => ({
      profileId: input.id,
      lang: p.manifest.lang,
      enabled: true,
      role: p.role,
      profile: 'grow',
      ...(p.selfRatedLevel ? { selfRatedLevel: p.selfRatedLevel } : {}),
      lexemeEntry: p.manifest.lexemeEntry,
      targetD: 0,
      weeklyMinutesTarget: 70,
      strandTargets: { input: 0.25, output: 0.25, language: 0.25, fluency: 0.25 },
      immersionDial: 2,
      slang: 'recognition',
      furigana: 'tap',
      accentStrictness: 'lenient',
      worldTheme: 'neutral',
      mascotId: '',
      contrastModules: [],
      placement: 'none',
      startedAt: input.now,
      updatedAt: input.now,
    }),
  );
  return { profile, langs };
}
