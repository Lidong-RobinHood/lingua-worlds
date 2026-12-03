// UI_SPEC §3.4 (M2a minimal version) / ALGORITHMS §6.4a: the recall item screen with "I don't know", up to 6 items
// per skill (written production, reading), always skippable; result = the two rulers. Probe answers never schedule.
import { useEffect, useRef, useState } from 'react';
import { uuidv7 } from '@lw/core';
import type { RecallTask } from '@lw/core';
import { Screen } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { usePack, useServices } from '../../state/services';
import { RecallCard } from '../session/RecallCard';

const SKILLS = ['written_production', 'reading'] as const;
type Ruler = { label: string; position: number };

export function Placement({ lang, query }: { lang: string; query: Record<string, string> }) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { profile, langs } = useProfile();
  const entry = usePack(lang);
  const pl = langs.find((l) => l.lang === lang);
  const sessionId = useRef(uuidv7(s.clock, s.rng));
  const [skill, setSkill] = useState(0);
  const [task, setTask] = useState<RecallTask | undefined>();
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [before, setBefore] = useState<Record<string, Ruler> | undefined>();
  const [after, setAfter] = useState<Record<string, Ruler> | undefined>();
  const shownAt = useRef(0);
  const rest = (query.then ?? '').split(',').filter(Boolean);
  const onward = () => (rest.length ? nav.go(`/placement/${rest[0]}?then=${rest.slice(1).join(',')}`, { replace: true }) : nav.go('/', { replace: true }));

  async function load(k: number) {
    if (!profile || !entry) return;
    if (k >= SKILLS.length) {
      setTask(undefined);
      setAfter(await s.runner.levels({ profileId: profile.id, lang, manifest: entry.pack.manifest }));
      return;
    }
    const next = await s.runner.probeNext({ profileId: profile.id, lang, manifest: entry.pack.manifest, skill: SKILLS[k]!, sessionId: sessionId.current, supportLangs: profile.supportLangs });
    if (!next) {
      setSkill(k + 1);
      return load(k + 1);
    }
    setSkill(k);
    setTask(next.task);
    shownAt.current = s.clock.now().getTime();
  }

  useEffect(() => {
    if (!profile || !entry) return;
    void s.runner.levels({ profileId: profile.id, lang, manifest: entry.pack.manifest }).then(setBefore);
    void load(0);
  }, [profile?.id, lang]);

  if (!profile || !entry || !pl) return null;
  const pack = entry.pack;
  const name = pack.manifest.displayName.native ?? lang;

  async function answer(response: string | null, confidence?: 'sure' | 'unsure') {
    if (!task || !profile) return;
    setBusy(true);
    try {
      await s.runner.probeSubmit({ task, pack, profileId: profile.id, sessionId: sessionId.current, response, ...(confidence ? { confidence } : {}), rtMs: s.clock.now().getTime() - shownAt.current, mode: pl!.accentStrictness });
      setCount((c) => c + 1);
      await load(skill);
    } finally {
      setBusy(false);
    }
  }

  const skip = { label: t('placement.skip'), onClick: onward };
  if (after)
    return (
      <Screen title={t('placement.resultTitle', { lang: name })}>
        <div className="card stack" data-testid="placement-result">
          {SKILLS.map((k) => (
            <p key={k}>
              <strong>{t(`placement.skill.${k}`)}</strong>: {after[k]?.label}
              {before && before[k] && Math.round(before[k]!.position) !== Math.round(after[k]!.position) && <span className="muted"> ({t('placement.was', { x: before[k]!.label })})</span>}
            </p>
          ))}
          <p className="muted small">{t('placement.guess')}</p>
        </div>
        <button type="button" className="btn btn-primary btn-wide bottom" onClick={onward}>
          {rest.length ? t('placement.nextLang') : t('onb.done.start')}
        </button>
      </Screen>
    );
  return (
    <Screen title={t('placement.title', { lang: name })} back={skip}>
      <p className="muted small">{t('placement.intro')}</p>
      <p className="muted small">{t(`placement.skill.${SKILLS[skill]!}`)} · {count + 1}</p>
      {task ? (
        <>
          <p className="muted">{t('session.situation', { s: task.situation })}</p>
          <RecallCard pack={pack} task={task} onSubmit={(a, c) => void answer(a, c)} onDontKnow={() => void answer(null)} disabled={busy} testId="placement" />
        </>
      ) : (
        <p>{t('common.loading')}</p>
      )}
      <p className="muted small">{t('common.unreviewed')}</p>
    </Screen>
  );
}
