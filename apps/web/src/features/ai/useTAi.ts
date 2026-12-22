// The AI screens' own strings (ADR-0103): English ships with the AI chunk; the main catalog answers the few keys it keeps
// (onboarding, the Settings entry row).
import { loadAiCatalog } from '../../i18n';
import { aiEn, type AiKey } from '../../i18n/ai';
import { makeUsePart } from '../../state/tPart';

export type { AiKey };
export const useTAi = makeUsePart<AiKey>(aiEn, loadAiCatalog);
