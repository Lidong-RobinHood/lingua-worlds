// ADR-0077: on the start screen, before the first lessons, a learner whose level estimate is below the pack's
// `scriptCourse.offerBelow` (or who has none yet) is offered the short script course — optional: "I can already read
// them" hides the offer for good. The course stays available from the Library.
import './script.css';
import { useEffect, useState } from 'react';
import type { ScriptCourse } from '@lw/core';
import { helpLangs } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices, type PackEntry } from '../../state/services';
import { placeLevelOf } from '../journey/usePlaceLevel';
import { scriptKey, type ScriptProgress } from './ScriptCourse';
import { InfoButton } from '../../ui/components/InfoButton';

export function ScriptOffer({ entry }: { entry: PackEntry }) {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const { profile } = useProfile();
  const nav = useNav();
  const sc = entry.pack.scriptCourse;
  const lang = entry.pack.manifest.lang;
  const [state, setState] = useState<{ show: boolean; course?: ScriptCourse; progress: ScriptProgress } | undefined>();
  useEffect(() => {
    if (!sc || !profile) return;
    let live = true;
    void Promise.all([s.repos.core.getSetting<ScriptProgress>(profile.id, scriptKey(lang)), placeLevelOf(s, profile.id, lang).catch(() => undefined), sc.load()]).then(([p, level, course]) => {
      if (!live) return;
      const progress = p ?? { done: [] };
      const finished = course.groups.every((g) => progress.done.includes(g.id));
      setState({ show: !progress.dismissed && !finished && (level === undefined || level < sc.offerBelow), course, progress });
    });
    return () => {
      live = false;
    };
  }, [s, sc, profile, lang]);
  if (!sc || !profile || !state?.show || !state.course) return null;
  const support = [...helpLangs(profile), uiLang];
  const name = state.course.scripts.map((x) => (support.map((l) => x.name[l]).find(Boolean) ?? Object.values(x.name)[0] ?? '')).join(' · ');
  const started = state.progress.done.length > 0;
  const dismiss = () => {
    const value: ScriptProgress = { ...state.progress, dismissed: true };
    setState({ ...state, show: false, progress: value });
    void s.repos.core.putSetting({ profileId: profile.id, key: scriptKey(lang), value, updatedAt: s.clock.now().getTime() });
  };
  return (
    <section className="card stack script-offer" data-testid="script-offer" aria-labelledby="script-offer-h">
      {/* ADR-0087: the title and two taps; what the course is opens behind ⓘ */}
      <div className="title-row">
        <h2 id="script-offer-h" className="row-title">
          {t(started ? 'script.offer.continue' : 'script.offer.title', { name })}
        </h2>
        <InfoButton about={name}>
          <p>{t('script.offer.body')}</p>
        </InfoButton>
      </div>
      <div className="row">
        <button type="button" className="btn btn-primary" data-testid="script-offer-start" onClick={() => nav.go(`/script/${encodeURIComponent(lang)}`)}>
          {t(started ? 'script.offer.resume' : 'script.offer.start')}
        </button>
        <button type="button" className="btn" data-testid="script-offer-skip" onClick={dismiss}>
          {t('script.offer.skip')}
        </button>
      </div>
    </section>
  );
}
