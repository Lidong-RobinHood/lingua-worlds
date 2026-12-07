// Onboarding output (UI_SPEC §3.1, M1 subset) → ProfileRow + ProfileLangRow with DATA_MODEL §2 defaults.
import type { PackRole } from '../model/enums';
import type { KnownLanguage, ProfileLangRow, ProfileRow } from '../model/rows';
import type { PackManifestLite } from '../ports/pack';

export interface OnboardingInput {
  id: string;
  now: number;
  uiLang: string;
  repertoire: KnownLanguage[];
  packs: { manifest: PackManifestLite; role: PackRole; selfRatedLevel?: string }[];
}

export function newProfile(input: OnboardingInput): { profile: ProfileRow; langs: ProfileLangRow[] } {
  const profile: ProfileRow = {
    id: input.id,
    displayName: '',
    repertoire: { languages: input.repertoire },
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
