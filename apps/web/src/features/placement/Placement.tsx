// UI_SPEC §3.4 placement probing (M4): choose a 5-minute quick check (ALGORITHMS §6.4a, two skill cells) or a
// 10 / 20 / 40-minute placement (§6.4: skill cells, then cluster cells). One recall item at a time with "I don't
// know", always skippable; result = the rulers. Probe answers never schedule existing cards and never count for mastery.
import { useEffect, useRef, useState } from 'react';
import { PLACEMENT_MINUTES, MINI_PLACEMENT, uuidv7, helpLangs } from '@lw/core';
import type { PlannedCell, RecallTask } from '@lw/core';
import { Pills, Screen, Skeleton } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { usePack, useServices } from '../../state/services';
import { RecallCard } from '../session/RecallCard';

const SKILLS = ['written_production', 'reading'] as const;
type Ruler = { label: string; position: number };
const QUICK = MINI_PLACEMENT.minutes;
const LENGTHS = [QUICK, ...PLACEMENT_MINUTES] as const;

/** The quick check is two skill cells of up to 6 items each, as in §6.4a. */
const quickCells = (): PlannedCell[] => SKILLS.map((s) => ({ key: `skill:${s}`, skill: s, facet: s === 'reading' ? 'R' : 'W', budgetItems: MINI_PLACEMENT.itemsPerSkill, seconds: 0 }));

export function Placement({ lang, query }: { lang: string; query: Record<string, string> }) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { profile, langs } = useProfile();
  const entry = usePack(lang);
  const pl = langs.find((l) => l.lang === lang);
  const sessionId = useRef(uuidv7(s.clock, s.rng));
  const [minutes, setMinutes] = useState<number>(QUICK);
  const [cells, setCells] = useState<PlannedCell[] | undefined>();
  const [cellIdx, setCellIdx] = useState(0);
  const asked = useRef<string[]>([]);
  const [task, setTask] = useState<RecallTask | undefined>();
  const [count, setCount] = useState(0);
  const [known, setKnown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [before, setBefore] = useState<Record<string, Ruler> | undefined>();
  const [after, setAfter] = useState<Record<string, Ruler> | undefined>();
  const shownAt = useRef(0);
  const rest = (query.then ?? '').split(',').filter(Boolean);
  const onward = () => (rest.length ? nav.go(`/placement/${rest[0]}?then=${rest.slice(1).join(',')}`, { replace: true }) : nav.go('/', { replace: true }));

  useEffect(() => {
    if (!profile || !entry) return;
    void s.runner.levels({ profileId: profile.id, lang, manifest: entry.pack.manifest }).then(setBefore);
  }, [profile?.id, lang]);

  async function load(list: PlannedCell[], k: number) {
    if (!profile || !entry) return;
    const cell = list[k];
    if (!cell) {
      setTask(undefined);
      setAfter(await s.runner.levels({ profileId: profile.id, lang, manifest: entry.pack.manifest }));
      return;
    }
    const next = await s.placement.next({ profileId: profile.id, lang, manifest: entry.pack.manifest, cell, asked: asked.current, sessionId: sessionId.current, supportLangs: helpLangs(profile) });
    if (!next) {
      // §6.4 cell done: inference and seeds for the full placement (the quick check only moves θ, as in §6.4a)
      if (minutes !== QUICK) {
        const r = await s.placement.finishCell({ profileId: profile.id, lang, cell, asked: asked.current, sessionId: sessionId.current });
        setKnown((n) => n + r.seeded);
      }
      asked.current = [];
      setCellIdx(k + 1);
      return load(list, k + 1);
    }
    asked.current = [...asked.current, next.task.unitId];
    setCellIdx(k);
    setTask(next.task);
    shownAt.current = s.clock.now().getTime();
  }

  async function begin() {
    if (!entry) return;
    const list = minutes === QUICK ? quickCells() : (await s.placement.plan({ lang, minutes })).cells;
    setCells(list);
    asked.current = [];
    await load(list, 0);
  }

  if (!profile || !entry || !pl) return null;
  const pack = entry.pack;
  const name = pack.manifest.displayName.native ?? lang;
  const skip = { label: t('placement.skip'), onClick: onward };

  async function answer(response: string | null, confidence?: 'sure' | 'unsure') {
    if (!task || !profile || !cells) return;
    setBusy(true);
    try {
      await s.runner.probeSubmit({ task, pack, profileId: profile.id, sessionId: sessionId.current, response, ...(confidence ? { confidence } : {}), rtMs: s.clock.now().getTime() - shownAt.current, mode: pl!.accentStrictness });
      setCount((c) => c + 1);
      await load(cells, cellIdx);
    } finally {
      setBusy(false);
    }
  }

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
          {known > 0 && <p data-testid="placement-known">{t('placement.known', { n: known })}</p>}
          <p className="muted small">{t('placement.guess')}</p>
        </div>
        <button type="button" className="btn btn-primary btn-wide bottom" onClick={onward}>
          {rest.length ? t('placement.nextLang') : t('onb.done.start')}
        </button>
      </Screen>
    );

  if (!cells)
    return (
      <Screen title={t('placement.title', { lang: name })} back={skip}>
        <p className="muted small">{t('placement.chooseIntro')}</p>
        <h2>{t('placement.length')}</h2>
        <Pills<number> label={t('placement.length')} options={LENGTHS} value={minutes} onChange={setMinutes} render={(n) => (n === QUICK ? t('placement.quick') : t('home.min', { n }))} />
        <p className="muted small" data-testid="placement-length-help">
          {minutes === QUICK ? t('placement.quickHelp') : t('placement.fullHelp', { n: minutes })}
        </p>
        <button type="button" className="btn btn-primary btn-wide bottom" onClick={() => void begin()}>
          {t('placement.begin')}
        </button>
      </Screen>
    );

  const cell = cells[cellIdx];
  return (
    <Screen title={t('placement.title', { lang: name })} back={skip}>
      <p className="muted small">{t('placement.intro')}</p>
      <p className="muted small">
        {cell ? t(`placement.skill.${cell.skill === 'reading' ? 'reading' : 'written_production'}`) : ''} · {count + 1}
        {cells.length > 2 && <span> · {t('placement.part', { i: Math.min(cellIdx + 1, cells.length), n: cells.length })}</span>}
      </p>
      {task ? (
        <>
          <p className="muted">{t('session.situation', { s: task.situation })}</p>
          <RecallCard pack={pack} task={task} onSubmit={(a, c) => void answer(a, c)} onDontKnow={() => void answer(null)} disabled={busy} testId="placement" />
        </>
      ) : (
        <Skeleton label={t('common.loading')} />
      )}
      <p className="muted small">{t('common.unreviewed')}</p>
    </Screen>
  );
}
