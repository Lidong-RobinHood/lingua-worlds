// ADR-0097/0093 (release check 22 Dec 2026, B1): the prepared talks are not part of the install, but they are a main button of
// the Practice tab, so their few files (screens, strings, the learner's own languages' talks, about 60 KB sent) are fetched
// quietly once the app is up and online; the service worker keeps them, so a talk also opens without a connection. This runs
// at every start, so the files of a new version are there after an update too. A failure is harmless (ScreenBoundary).
import type { PackEntry } from '../state/services';
import { FREE_TALK } from '../state/releaseFlags';
import { loadTutorCatalog } from '../i18n';

export function warmTalks(entries: readonly PackEntry[], uiLang: string): Promise<unknown> {
  return Promise.allSettled([
    import('../features/partner/PartnerList'),
    import('../features/partner/Partner'),
    import('@lw/core/tutor'),
    loadTutorCatalog(uiLang),
    ...entries.map((e) => e.pack.dialogues?.load()),
    ...(FREE_TALK ? [import('../features/call/Call'), ...entries.flatMap((e) => [e.pack.chat?.load(), e.pack.portrait?.load()])] : []),
  ]);
}
