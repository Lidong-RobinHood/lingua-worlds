// ADR-0064 (UI_SPEC §3.19, §3.17a): "Your mistakes" (`#/mistakes/:lang`), its "Practise these" round and the Library
// level rounds (`#/drill/:lang/mistakes`, `#/drill/:lang/level?level=&part=`), and the levels page from Practice
// (`#/levels/:lang`). Calm: no counts, no red, no "overdue"; the why is the unit's meaning in the app language. Rounds
// reuse the lesson shell, the recall card and the verdict; answers are normal reviews (SeedRunner.submit). A lazy chunk.
import { useEffect, useRef, useState } from 'react';
import { helpLangs, isContentUnavailable, levelBand, overrideOffered, rewardSoundAllowed, taskCueFor } from '@lw/core';
import type { LibraryLevelBand, MistakeView, MnemonicRow, PackTaskCues, PickerContext, Round, SubmitResult } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useTRevise } from '../revise/useTRevise';
import { useProfile } from '../../state/profile';
import { fromParam, safeFrom } from '../../state/from';
import { useNav } from '../../state/router';
import { usePack, useServices, type PackEntry } from '../../state/services';
import { EmptyState } from '../../ui/components/EmptyState';
import { NeedsInternet } from '../../ui/components/NeedsInternet';
import { Screen } from '../../ui/components/Screen';
import { FeedbackPanel, LessonShell } from '../session/Lesson';
import { PatternLine, RecallCard, Sentence } from '../session/RecallCard';
import { LeechSheet, RescueSheet } from '../session/RescueSheet';
import { AnswerLines, TypedLine, verdictTitle } from '../session/Verdict';
import { InfoButton } from '../../ui/components/InfoButton';

/** A drill is a screen session at home (its answers and its reward sound follow that context). */
const DRILL_CONTEXT: PickerContext = 'home';

const enc = encodeURIComponent;
const tlOf = (entry: PackEntry, checkWith: string, cueLang: string) => (checkWith === 'pack' ? entry.pack.manifest.bcp47 : cueLang);

/** The four ways into one level: two rounds, the level-limited quiz and the level test (§26.2, never mastery). */
export function LevelActions({ entry, label, levels, from, note = true }: { entry: PackEntry; label: string; levels: readonly LibraryLevelBand[]; /** the page these buttons are on: a round or test started here closes back to it */ from: string; /** ADR-0087: the "never mastery" note behind ⓘ here (false where the screen's own ⓘ holds it) */ note?: boolean }) {
  const { t } = useI18n();
  const tr = useTRevise();
  const nav = useNav();
  const lang = enc(entry.pack.manifest.lang);
  const lv = enc(label);
  const band = levelBand(label, levels, entry.pack.manifest.frontier.thetaMax);
  const fp = fromParam(from);
  const btn = (key: Parameters<typeof t>[0], to: string, id: string) => (
    <button type="button" className="btn" onClick={() => nav.go(to)} data-testid={id}>
      {t(key)}
    </button>
  );
  return (
    <div className="stack" data-testid="level-actions" data-level={label}>
      <div className="row wrap">
        <button type="button" className="btn" onClick={() => nav.go(`/revise/${lang}?level=${lv}&${fp}`)} data-testid="level-revise">
          {tr('revise.level', { level: label })}
        </button>
        {btn('level.grammar', `/drill/${lang}/level?level=${lv}&part=grammar&${fp}`, 'level-grammar')}
        {btn('level.words', `/drill/${lang}/level?level=${lv}&part=words&${fp}`, 'level-words')}
        {entry.pack.quiz && btn('level.quiz', `/quiz/${lang}?level=${lv}&${fp}`, 'level-quiz')}
        {btn('level.test', `/challenge/${lang}/${band[0]}-${band[1]}?${fp}`, 'level-test')}
        {note && (
          <InfoButton about={t('level.test')} testId="level-note">
            <p>{t('level.testNote')}</p>
          </InfoButton>
        )}
      </div>
    </div>
  );
}

/** From Practice: every level of the pack with its actions. */
export function Levels({ lang }: { lang: string }) {
  const { t } = useI18n();
  const nav = useNav();
  const entry = usePack(lang);
  const [levels, setLevels] = useState<LibraryLevelBand[] | null>();
  useEffect(() => {
    void (entry?.pack.library?.load() ?? Promise.resolve(undefined)).then((l) => setLevels(l?.levels ?? null), () => setLevels(null));
  }, [entry]);
  if (!entry) return null;
  return (
    <Screen title={t('level.title', { lang: entry.pack.manifest.displayName.native ?? lang })} back={{ label: t('common.back'), onClick: () => nav.go('/practice') }} info={<p>{t('level.testNote')}</p>}>
      {levels === null && <EmptyState>{t('drill.empty')}</EmptyState>}
      {levels?.map((l) => (
        <section key={l.label} className="card stack" aria-labelledby={`lv-${l.label}`}>
          <h2 id={`lv-${l.label}`}>{l.label}</h2>
          <LevelActions entry={entry} label={l.label} levels={levels} from={`/levels/${enc(lang)}`} note={false} />
        </section>
      ))}
    </Screen>
  );
}

/** "Your mistakes": open groups (newest first) with what was written and the right forms, then "Got it since". */
export function Mistakes({ lang }: { lang: string }) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { profile } = useProfile();
  const entry = usePack(lang);
  const [list, setList] = useState<MistakeView[]>();
  const [cues, setCues] = useState<PackTaskCues>();
  useEffect(() => {
    void entry?.pack.cues?.load().then(setCues, () => undefined);
  }, [entry]);
  useEffect(() => {
    if (profile && entry) void s.drill.mistakes({ profileId: profile.id, lang, supportLangs: helpLangs(profile), ...(entry.pack.manifest.grammarFormLang ? { grammarFormLang: entry.pack.manifest.grammarFormLang } : {}) }).then(setList);
  }, [s, profile, entry, lang]);
  if (!entry || !profile) return null;
  const open = list?.filter((g) => g.status === 'open') ?? [];
  const fixed = list?.filter((g) => g.status === 'fixed') ?? [];
  const head = (g: MistakeView) => (
    <span lang={g.intro.headlineLang ?? entry.pack.manifest.bcp47}>
      {g.intro.headlineLang ? g.intro.headline : entry.pack.text.typography.display(g.intro.headline)}
      {g.intro.reading && <span className="muted"> · {g.intro.reading}</span>}
    </span>
  );
  return (
    <Screen title={t('mistakes.title')} back={{ label: t('common.back'), onClick: () => nav.go('/practice') }} info={<p>{t('mistakes.lead')}</p>}>
      {list && !open.length && <EmptyState testId="mistakes-empty">{t('mistakes.empty')}</EmptyState>}
      {open.length > 0 && (
        <div className="stack bottom">
          <button type="button" className="btn btn-primary btn-wide" onClick={() => nav.go(`/drill/${enc(lang)}/mistakes`)} data-testid="mistakes-practise">
            {t('mistakes.practise')}
          </button>
          <p className="muted small">{t('mistakes.practiseNote')}</p>
        </div>
      )}
      {open.map((g) => (
        <section key={g.unitId} className="card stack" data-testid="mistake-group" data-unit={g.unitId}>
          <h2>{head(g)}</h2>
          {(() => {
            // the why: the unit's tip in the app language (pattern + meaning, as "Show the pattern" gives it), else its meaning
            const cue = taskCueFor({ unitId: g.unitId, cues, langs: helpLangs(profile), answer: g.misses[0]?.task?.checkWith === 'pack' ? g.misses[0].task.expected[0] : undefined });
            if (cue?.pattern)
              return (
                <div data-testid="mistake-why" lang={cue.meaningLang}>
                  <PatternLine pack={entry.pack} cue={{ ...cue, pattern: cue.pattern }} />
                </div>
              );
            const m = cue?.meaning ?? g.intro.meaning;
            const lang = cue?.meaningLang ?? g.intro.meaningLang;
            return m && m !== g.intro.headline ? (
              <p className="muted" lang={lang} data-testid="mistake-why">
                {m}
              </p>
            ) : null;
          })()}
          {g.misses.map((m) => (
            <div key={`${m.ts}-${m.typed}`} className="stack" data-testid="mistake">
              {m.task && <Sentence pack={entry.pack} task={m.task} reveal />}
              {m.dontKnow ? (
                <p className="muted" data-testid="mistake-dont-know">
                  {t('mistakes.dontKnow')}
                </p>
              ) : (
                <TypedLine typed={m.typed} check={{ correct: false, partial: null }} expected="" />
              )}
              {m.task && <AnswerLines expected={m.task.expected} lang={tlOf(entry, m.task.checkWith, m.task.cueLang)} />}
            </div>
          ))}
        </section>
      ))}
      {fixed.length > 0 && (
        <section className="card stack" data-testid="mistakes-fixed">
          <h2>{t('mistakes.fixed')}</h2>
          <ul>
            {fixed.map((g) => (
              <li key={g.unitId}>✓ {head(g)}</li>
            ))}
          </ul>
        </section>
      )}
    </Screen>
  );
}

type Phase = 'ask' | 'feedback' | 'done';

/** A focused round: "Practise these" (mode 'mistakes') or a Library level round (mode 'level'). */
export function Drill({ lang, mode, query }: { lang: string; mode: string; query: Record<string, string> }) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { profile, langs } = useProfile();
  const entry = usePack(lang);
  const pl = langs.find((l) => l.lang === lang);
  const [round, setRound] = useState<(Round & { notMet?: number }) | null>();
  const [needsNet, setNeedsNet] = useState(false);
  const [retry, setRetry] = useState(0);
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<Phase>('ask');
  const [result, setResult] = useState<SubmitResult>();
  const [busy, setBusy] = useState(false);
  const [hints, setHints] = useState(0);
  const [overridden, setOverridden] = useState(false);
  const [sheet, setSheet] = useState<'rescue' | 'leech' | 'saved'>();
  const [cues, setCues] = useState<PackTaskCues>();
  const [explicit, setExplicit] = useState(false);
  const shownAt = useRef(0);
  const level = query.level ?? '';
  const part = query.part === 'words' ? 'words' : 'grammar';
  const back = safeFrom(query.from, mode === 'level' ? `/library/${enc(lang)}?level=${enc(level)}` : `/mistakes/${enc(lang)}`);
  const start = () => {
    if (!profile || !entry) return;
    const support = helpLangs(profile);
    const load =
      mode === 'level'
        ? (entry.pack.library?.load() ?? Promise.reject(new Error('no library'))).then((lib) => s.drill.levelRound({ profileId: profile.id, lang, supportLangs: support, levels: lib.levels, label: level, part }))
        : s.drill.mistakeRound({ profileId: profile.id, lang, supportLangs: support });
    void load.then(
      (r) => {
        setRound(r.steps.length ? r : null);
        setI(0);
        setPhase('ask');
        shownAt.current = s.clock.now().getTime();
      },
      (e) => (isContentUnavailable(e) ? setNeedsNet(true) : setRound(null)),
    );
  };
  useEffect(start, [s, profile?.id, entry, lang, mode, level, part, retry]);
  useEffect(() => {
    void entry?.pack.cues?.load().then(setCues, () => undefined);
    // §3.4 over-confidence rule: the same explicit sure / not sure choice as in lessons
    if (profile) void s.runner.explicitConfidence(profile.id, langs.filter((l) => l.role === 'study').map((l) => l.lang)).then(setExplicit);
  }, [entry, s, profile, langs]);
  if (!entry || !profile || !pl) return null;
  const pack = entry.pack;
  const title = mode === 'level' ? t(`level.drillTitle.${part}`, { level }) : t('mistakes.practise');
  const close = () => nav.go(back);
  if (needsNet && round === undefined)
    return (
      <Screen title={title} back={{ label: t('common.back'), onClick: close }}>
        <NeedsInternet onRetry={() => (setNeedsNet(false), setRetry((k) => k + 1))} />
      </Screen>
    );
  if (round === undefined) return null;
  const n = round?.steps.length ?? 0;
  const startNew = mode === 'level' && (round?.notMet ?? 1) > 0 && (
    <button type="button" className="btn btn-wide" onClick={() => nav.go(`/session/new?lang=${enc(lang)}&minutes=5&context=home&level=${enc(level)}&part=${part}`)} data-testid="drill-start-new">
      {t('drill.startNew')}
    </button>
  );
  if (!round)
    return (
      <Screen title={title} back={{ label: t('common.back'), onClick: close }}>
        <EmptyState testId="drill-empty">{t('drill.empty')}</EmptyState>
        {startNew}
      </Screen>
    );
  const label = t('session.progress', { i: Math.min(i + 1, n), n });
  const shell = { i: phase === 'done' ? n : i, n, label, closeLabel: t('common.close'), onClose: close };
  if (phase === 'done')
    return (
      <LessonShell {...shell}>
        <section className="stack" data-testid="drill-done">
          <p className="task-label">{t('drill.done')}</p>
          <p className="muted small">{t(round.mixed ? 'drill.note' : 'drill.single')}</p>
          <button type="button" className="btn btn-primary btn-wide" onClick={start}>
            {t('exam.again')}
          </button>
          {startNew}
          <button type="button" className="btn btn-wide" onClick={close}>
            {t('common.close')}
          </button>
        </section>
      </LessonShell>
    );
  const step = round.steps[i]!;
  const task = step.task;
  const next = () => {
    s.sfx.cancel(); // ADR-0080: a chime still waiting for the voice never sounds over the next card
    setResult(undefined);
    setHints(0);
    setOverridden(false);
    setSheet(undefined);
    shownAt.current = s.clock.now().getTime();
    if (i + 1 < n) {
      setI(i + 1);
      setPhase('ask');
    } else setPhase('done');
  };
  async function submit(answer: string, confidence: 'sure' | 'unsure') {
    setBusy(true);
    try {
      // a re-ask (§26.4) is not added here: the miss stays in the list for the next round
      const r = await s.runner.submit({ step, pack, profileId: profile!.id, sessionId: round!.sessionId, profile: pl!.profile, response: answer, confidence, rtMs: s.clock.now().getTime() - shownAt.current, hintsUsed: hints, mode: pl!.accentStrictness, context: DRILL_CONTEXT, ...(round!.mixed ? {} : { singleCluster: true }) });
      setResult(r);
      if (r.rescue) setSheet(r.rescue === 'offer' ? 'rescue' : 'leech');
      // ADR-0080: the same sound rule as a lesson (a drill is a screen session; sound-off is the adapter's switch)
      if (r.check.correct && rewardSoundAllowed(DRILL_CONTEXT, false)) s.sfx.play('correct');
      setPhase('feedback');
    } finally {
      setBusy(false);
    }
  }
  if (phase === 'ask' || !result)
    return (
      <LessonShell {...shell}>
        <RecallCard key={i} pack={pack} task={task} explicit={explicit} onSubmit={(a, c) => void submit(a, c)} onDontKnow={() => void submit('', 'unsure')} disabled={busy} cue={taskCueFor({ unitId: task.unitId, cues, langs: helpLangs(profile), answer: task.checkWith === 'pack' ? task.expected[0] : undefined })} onHint={() => setHints((h) => h + 1)} testId="drill" />
      </LessonShell>
    );
  const ok = result.check.correct;
  const typed = result.event.response?.text ?? '';
  const support = helpLangs(profile);
  const save = async (type: MnemonicRow['type'], text: string, source: MnemonicRow['source']) => {
    await s.runner.saveHook({ pack, profileId: profile.id, unitId: task.unitId, facet: task.facet, type, text, source, supportLangs: support });
    setSheet('saved');
  };
  return (
    <LessonShell {...shell}>
      <FeedbackPanel
        tone={ok ? 'ok' : 'retry'}
        title={verdictTitle(t, result.check)}
        action={
          <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={next} data-testid="drill-next">
            {t('session.next')}
          </button>
        }
      >
        <div className="fb-sentence">
          <Sentence pack={pack} task={task} reveal />
        </div>
        <TypedLine typed={typed} check={result.check} expected={result.expected} />
        <AnswerLines expected={task.expected} lang={tlOf(entry, task.checkWith, task.cueLang)} />
        {task.cue && (
          <p className="muted" lang={task.cueLang}>
            {task.cue}
          </p>
        )}
        {!ok && !overridden && overrideOffered(typed, task.expected, task.checkWith === 'pack' ? (x) => pack.text.normalise(x).folded : (x) => x.normalize('NFKC').toLocaleLowerCase()) && (
          <button
            type="button"
            className="linkbtn"
            data-testid="was-right"
            onClick={() =>
              void s.runner.override({ step, result, pack, sessionId: round.sessionId, profile: pl.profile }).then((r) => {
                setResult(r);
                setOverridden(true);
              })
            }
          >
            {t('session.wasRight')}
          </button>
        )}
        {overridden && <p role="status">{t('session.overridden')}</p>}
        {sheet === 'rescue' && <RescueSheet pack={pack} unitId={task.unitId} support={support} onSave={(ty, tx, so) => void save(ty, tx, so)} onDecline={(never) => (void s.runner.declineRescue({ lang, profileId: profile.id, unitId: task.unitId, facet: task.facet, never }), setSheet(undefined))} />}
        {sheet === 'leech' && <LeechSheet onChoose={(choice) => (void s.runner.leechChoice({ pack, profileId: profile.id, unitId: task.unitId, facet: task.facet, choice, sessionId: round.sessionId }), setSheet(undefined))} />}
        {sheet === 'saved' && <p role="status">{t('rescue.saved')}</p>}
      </FeedbackPanel>
    </LessonShell>
  );
}
