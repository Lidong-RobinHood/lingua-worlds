// UI_SPEC §3.3 session runner: the §9 screen plan (opener → reviews/new → natural moment → culture, echo when needed);
// new units get a one-screen intro; feedback; session end with the floor report. 30/60-min screen sessions run the
// §11 deep plan (DeepCards for the input/output/fluency/close blocks; soft break prompt at 25 min).
import { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { isContentUnavailable, REWARDS, comboAfter, comboOverride, emptyCombo, emptyLongTerm, longTermCount, longTermNote, pickPraise, rewardSoundAllowed, hookMoment, insertReask, introExample, introOf, openPlaces, overrideOffered, queueReask, reaskId, reaskOffset, sayItOffer, taskCueFor, todayPlace, uuidv7, helpLangs, varietyNotesFor, cantListen, cantSpeak, floorAfterSwitch, needsSound, needsSpeaking, quietClips, quietSfx, quietSwitchOffered, tipFits, learnerLevelOf } from '@lw/core';
import type { Rng, CheckResult, PackTaskCues, PackVarietyNotes, OutputAttempt, BlockSummary, ContentContextRow, ContentUnitRow, DeepItem, FloorReport, MediaTip, MnemonicRow, PickerContext, PlanItem, SessionStep, SessionTheme, SubmitResult } from '@lw/core';
import { VarietyNotes } from '../../ui/components/VarietyNote';
import { Sheet, Skeleton } from '../../ui/components/Screen';
import { FeedbackPanel, LessonShell, type LessonFrame } from './Lesson';
import { SessionFinish } from './SessionFinish';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { ServicesContext, usePack, useServices } from '../../state/services';
import { DeepCard, isDeepOnly } from './DeepCards';
import { FloorCard, ReadInstead } from './FloorCards';
import { ListenCard } from './ListenCard';
import { HookNotes, MediaCorner, ThemeNote } from '../memory/Hooks';
import { NoticeCard } from './NoticeCard';
import { RecallCard, Sentence } from './RecallCard';
import { LeechSheet, RescueSheet } from './RescueSheet';
import { barFill, countAnswer, countOverride, emptyStats, progressOf } from './sessionStats';
import { PraiseWord, RewardLine, type AnswerReward } from './Rewards';
import { planSession } from './planSession';
import { useWalkOffered, walkHref } from './walkRound';
import { stingFor } from './sting';
import { LevelCoverageNote } from '../onboarding/LevelNote';
import { EmptyState } from '../../ui/components/EmptyState';
import { NeedsInternet } from '../../ui/components/NeedsInternet';
import { Icon } from '../../ui/components/Icon';
import { ListenButtons } from '../../ui/components/Kit';
import { ToolPill } from './CardBits';
import { TapText } from './TapText';
import { IntroCard } from './IntroCard';
import { AnswerLines, GuessVerdict, TypedLine, verdictTitle } from './Verdict';
import { RESUME_KEY, resumeFor, resumePoint, type ResumePoint } from './resume';
import { SayIt } from '../speech/lazy';
import { useMicrophone } from '../speech/useMicrophone';
import { useJourney } from '../journey/context';
import { levelGated, placeOpeningOf } from '../journey/usePlaceLevel';
import { posterUrl } from '../journey/posterUrl';
import { TrainStrip, WindowView } from '../../ui/components/journey/Scene';
import { glossOf } from '../../ui/components/journey/vars';
import { syncChests } from '../rewards/chestSync';

// ADR-0056: a session at a place ends on the stamp moment (own chunk); the plain finish screen is for the very first
// lesson of the welcome and for a pack without places
const StampMoment = lazy(() => import('../journey/StampMoment'));
// ADR-0089: the chapter's opening scene as a fold above the first card (Board skips the place screen)
const StoryFold = lazy(() => import('../journey/StoryFold'));

type Phase = 'loading' | 'floor' | 'cleanrun' | 'cleanfb' | 'cleanlater' | 'pretest' | 'intro' | 'notice' | 'ask' | 'feedback' | 'end' | 'empty';

/** Enter advances: the main button takes the focus without scrolling the card away. */
const focusQuietly = (el: HTMLButtonElement | null) => el?.focus({ preventScroll: true });
const stepOf = (x: DeepItem | undefined): SessionStep | undefined => (x && (x.kind === 'review' || x.kind === 'new') ? x.step : undefined);
const DAY = 86_400_000;
/** situation line of a practised item (the "today I can…" close). */
const situationOf = (x: DeepItem): string | undefined => stepOf(x)?.task.situation;

/** ADR-0084: what the learner switched off for the rest of this lesson ("Can't listen now", "Can't speak now"). */
interface Quiet {
  /** the lesson's session id: a new lesson starts with sound and speaking back */
  id: string;
  listen: boolean;
  speak: boolean;
}

export function SessionRunner({ id, query }: { id: string; query: Record<string, string> }) {
  const s = useServices();
  const [q, setQ] = useState<Quiet>({ id, listen: false, speak: false });
  const quiet = q.id === id ? q : { id, listen: false, speak: false };
  // ADR-0084: after "Can't listen now" every card of this lesson sees a player with no clips and no sound effects (so
  // no play button, no auto audio, no sting or chime — the stamp moment included); the Sounds setting is not changed
  const lessonServices = useMemo(() => {
    if (!quiet.listen) return s;
    const { tts: _tts, ...rest } = s;
    return { ...rest, clips: quietClips(s.clips), sfx: quietSfx(s.sfx) };
  }, [s, quiet.listen]);
  return (
    <ServicesContext.Provider value={lessonServices}>
      <LessonRunner id={id} query={query} quiet={quiet} onQuiet={(x) => setQ({ ...quiet, ...x })} />
    </ServicesContext.Provider>
  );
}

function LessonRunner({ id, query, quiet, onQuiet }: { id: string; query: Record<string, string>; quiet: Quiet; onQuiet(x: Partial<Omit<Quiet, 'id'>>): void }) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { profile, langs } = useProfile();
  const lang = query.lang ?? '';
  const entry = usePack(lang);
  const jny = useJourney();
  const pl = langs.find((l) => l.lang === lang);
  const minutes = Number(query.minutes ?? 5) || 5;
  const sessionId = useRef(id === 'new' ? uuidv7(s.clock, s.rng) : id);
  const startedAt = useRef(s.clock.now().getTime());
  /** ADR-0056: the session's checked production answers, in order (the journal line comes from them). */
  const attempts = useRef<OutputAttempt[]>([]);
  const [items, setItems] = useState<DeepItem[]>([]);
  /** §11 deep plan (30/60 min): stored block summaries and the allocator's explanation codes. */
  const deepMeta = useRef<{ blocks: BlockSummary[]; breakAtSec?: number } | undefined>(undefined);
  const explanation = useRef<string[]>([]);
  /** §9.7 theme of the day as this plan uses it (opener note, media corner under the culture touch). */
  /** ADR-0088: the learner is on the beginner on-ramp (the echo starts with pieces) */
  const onRamp = useRef(false);
  const themeRef = useRef<{ theme: SessionTheme; scene: boolean; culture: boolean; tip?: MediaTip } | undefined>(undefined);
  const [breakPrompt, setBreakPrompt] = useState<'pending' | 'shown' | 'dismissed'>('pending');
  const [floorReport, setFloorReport] = useState<FloorReport | undefined>();
  const [collapsed, setCollapsed] = useState(false);
  const [noticeIdx, setNoticeIdx] = useState(0);
  const [hints, setHints] = useState(0);
  /** ADR-0059 task cues of the pack (pattern + plain meaning per grammar unit), loaded on demand */
  const [cues, setCues] = useState<PackTaskCues | undefined>();
  // ADR-0078: notes where the pack's other variety says it differently
  const [vnotes, setVnotes] = useState<PackVarietyNotes | undefined>();
  const [sheet, setSheet] = useState<'rescue' | 'leech' | 'saved' | 'done' | undefined>();
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<Phase>('loading');
  /** ADR-0097: the lesson's sentences are hosted and cannot be fetched (offline) */
  const [needsNet, setNeedsNet] = useState(false);
  const [retry, setRetry] = useState(0);
  const [unit, setUnit] = useState<ContentUnitRow | undefined>();
  /** ADR-0091 (Fable item 12): the words met for the first time this lesson ("1 new word — forma" on the stamp) */
  const freshWords = useRef<{ text: string; lang?: string }[]>([]);
  const [introCtx, setIntroCtx] = useState<ContentContextRow | undefined>();
  const [result, setResult] = useState<SubmitResult | undefined>();
  /** learner check 9 Dec 2026: the guess-first answer and its verdict, shown above the new item's explanation */
  const [guess, setGuess] = useState<{ typed: string | null; check?: CheckResult; expected: string[] } | undefined>();
  const [overridden, setOverridden] = useState(false);
  const [busy, setBusy] = useState(false);
  const [explicit, setExplicit] = useState(false);
  const [stats, setStats] = useState(emptyStats);
  /** ADR-0080 rewards (presentation only): the run of right answers, the praise shown, items entering long-term memory */
  const combo = useRef(emptyCombo());
  const longTerm = useRef(emptyLongTerm());
  const [reward, setReward] = useState<AnswerReward>({});
  const lastPraise = useRef<number | undefined>(undefined);
  const praiseRng = useRef<Rng | undefined>(undefined);
  /** §26.3 clean run before a deeper spiral pass: current item and the answers so far. */
  const [clean, setClean] = useState<{ idx: number; results: SubmitResult[] }>({ idx: 0, results: [] });
  const shownAt = useRef(0);
  /** ADR-0084: the card on which "Can't listen now" was tapped (its short note shows there) */
  const quietAt = useRef<number | undefined>(undefined);
  /** the calm close sheet (X or browser back); answers are already saved, so leaving loses nothing */
  const [leaving, setLeaving] = useState(false);
  /** ADR-0055 addendum: a way to speak on this device (recogniser or recorder) — the optional "Say it" card needs one */
  const mic = useMicrophone(entry?.pack.manifest.bcp47);
  /** opening scenes the lesson this one continues already showed (and, once planned, this lesson's own) */
  const seenScenes = useRef<string[]>([]);
  const guardLeave = nav.guardLeave;
  /** learner check S3: a reload on the first lesson's finish — the lesson is done, on to the Journal (ADR-0086: the
   * first run ends with the first lesson; the other questions live in Settings) */
  const [firstDone, setFirstDone] = useState(false);
  const guarded = id !== 'new' && phase !== 'end' && phase !== 'empty' && !firstDone;
  useEffect(() => {
    if (!guarded || !guardLeave) return;
    guardLeave((to) => {
      if (to.startsWith('/session/')) return true;
      setLeaving(true);
      return false;
    });
    return () => guardLeave(undefined);
  }, [guarded, guardLeave]);
  useEffect(() => {
    if (firstDone) nav.go('/', { replace: true });
  }, [firstDone, nav]);

  useEffect(() => {
    if (id === 'new') nav.go(`/session/${sessionId.current}?lang=${encodeURIComponent(lang)}&minutes=${minutes}&context=${query.context ?? 'home'}${query.sound === 'off' ? '&sound=off' : ''}${query.first === '1' ? '&first=1' : ''}${query.resume === '1' ? '&resume=1' : ''}${query.place ? `&place=${encodeURIComponent(query.place)}` : ''}${query.level ? `&level=${encodeURIComponent(query.level)}&part=${query.part === 'words' ? 'words' : 'grammar'}` : ''}`, { replace: true });
  }, [id, nav, lang, minutes, query.context, query.sound, query.first, query.resume, query.place, query.level, query.part]);

  // ADR-0056 phase 3: a session started elsewhere (Trip, Practice, Library, a language sheet) happens at today's place
  // too, so it wears the same frame and ends on the same stamp. Not the very first lesson of onboarding.
  const needPlace = id !== 'new' && query.first !== '1' && !query.place && jny.ready && jny.lang === lang && !!jny.journey?.places.length;
  const profileId0 = profile?.id;
  useEffect(() => {
    if (!needPlace || !profileId0) return;
    let live = true;
    // ADR-0094 (cities open after a fixed count): today's place is always an open one
    const opening = levelGated(jny.journey) ? placeOpeningOf(s, profileId0, lang).catch(() => undefined) : Promise.resolve(undefined);
    void Promise.all([s.journey.stamps(profileId0, lang), opening]).then(([x, lv]) => {
      const today = todayPlace(openPlaces(jny.journey?.places ?? [], lv, x.stamps), x.stamps, s.clock.localDayKey(s.clock.now()));
      if (!live || !today) return;
      const rest = Object.entries(query).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
      nav.go(`/session/${id}?${rest}&place=${encodeURIComponent(today.place.id)}`, { replace: true });
    });
    return () => {
      live = false;
    };
  }, [needPlace, profileId0]);

  useEffect(() => {
    if (!profile || !pl || !entry) return;
    let live = true;
    const soundOff = query.sound === 'off';
    void (async () => {
      // learner check S3: a reload on the first lesson's finish must not start another lesson nor skip the welcome's
      // remaining questions — a first lesson already done goes on to them
      if (query.first === '1' && id !== 'new' && (await s.repos.core.listSessions(profile.id, 20)).some((r) => r.id === id && r.completed)) {
        if (live) setFirstDone(true);
        return;
      }
      // ADR-0059: the task cues for the cards
      void entry.pack.cues?.load().then((c) => live && setCues(c), () => undefined);
      void entry.pack.varietyNotes?.load().then((n) => live && setVnotes(n), () => undefined);
      // "Continue where you left off": the opener stays (floor) but does not replay the scene already met
      const left = query.resume === '1' ? resumeFor(await s.repos.core.getSetting<ResumePoint | null>(profile.id, RESUME_KEY), lang, s.clock.localDayKey(s.clock.now())) : undefined;
      // learner check S3: planned exactly as the ticket plans it (floor, manifest, §9.7 theme of the day, sound); pieces
      // from the pack's splitter or its build-time tokens (ADR-0059)
      const { plan: p, list, themed } = await planSession({ s, entry, profile, langs, lang, minutes, context: query.context ?? 'home', soundOff, withPieces: true, ...(query.first === '1' ? { tapsOnly: true } : {}), ...(query.place && query.first !== '1' ? { place: query.place } : {}), ...(left ? { resumed: { sceneIds: left.scenes ?? [] } } : {}), ...(query.level ? { focus: { level: query.level, ...(query.part === 'words' || query.part === 'grammar' ? { part: query.part } : {}) } } : {}) });
      if (!live) return;
      setExplicit(p.explicitConfidence);
      onRamp.current = !!p.onRamp;
      setFloorReport(p.deep?.floor ?? p.screen?.floor);
      const used = p.deep?.theme ?? p.screen?.theme;
      const th = used ? themed?.themes.find((y) => y.id === used.id) : undefined;
      const tip0 = th?.mediaId ? themed?.media.find((m) => m.id === th.mediaId) : undefined;
      // ADR-0088: a media tip only at most one level above the learner (a beginner sees no B1 film tip)
      const tip = tip0 && tipFits(tip0.level, learnerLevelOf(entry.pack.manifest.levels, pl.selfRatedLevel, p.readingPosition), entry.pack.manifest.levels) ? tip0 : undefined;
      themeRef.current = th && used ? { theme: th, scene: used.scene, culture: used.culture, ...(tip ? { tip } : {}) } : undefined;
      explanation.current = p.explanation ?? [];
      if (p.deep)
        deepMeta.current = {
          blocks: p.deep.blocks.map((b) => ({ id: b.id, kind: b.kind, lang, minutes: Math.round(b.seconds / 6) / 10, items: b.items.length })),
          ...(p.deep.breakPromptAtSec !== undefined ? { breakAtSec: p.deep.breakPromptAtSec } : {}),
        };
      seenScenes.current = [...(left?.scenes ?? []), ...list.flatMap((x) => (x.kind === 'opener' ? x.scenes.map((sc) => sc.id) : []))];
      // ADR-0088: later lessons today open with another scene (and ask its question only about a scene new today)
      void s.runner.noteOpeners({ profileId: profile.id, lang, sceneIds: list.flatMap((x) => (x.kind === 'opener' ? x.scenes.map((sc) => sc.id) : [])) });
      setItems(list);
      setI(0);
      void enter(list, 0);
    })().catch((e) => {
      if (!isContentUnavailable(e)) throw e;
      if (live) setNeedsNet(true);
    });
    return () => {
      live = false;
    };
  }, [profile?.id, pl?.lang, sessionId.current, retry]);

  async function enter(list: DeepItem[], idx: number) {
    const item = list[idx];
    // §11 soft break prompt: shown once at the next screen after 25 minutes, dismissible
    const breakAt = deepMeta.current?.breakAtSec;
    if (breakAt !== undefined && s.clock.now().getTime() - startedAt.current >= breakAt * 1000) setBreakPrompt((b) => (b === 'pending' ? 'shown' : b));
    setResult(undefined);
    setOverridden(false);
    setHints(0);
    setSheet(undefined);
    if (!item) {
      setPhase(list.length ? 'end' : 'empty');
      return;
    }
    const st = stepOf(item);
    if (!st) {
      setPhase('floor');
      return;
    }
    if (st.intro) {
      const repo = await s.repos.lang(lang);
      setUnit(await repo.getUnit(st.task.unitId));
      // S6: an example for items without one of their own — never a sentence this step asks on
      const asked = [st.task, st.pretest, ...(st.cleanRun ?? []), ...(st.notice ?? [])].map((x) => x?.contextId).filter((x): x is string => !!x);
      setIntroCtx(introExample(await repo.contextsForUnit(st.task.unitId), st.task.unitId, asked));
      setCollapsed(false);
      setNoticeIdx(0);
      shownAt.current = s.clock.now().getTime();
      if (st.cleanRun?.length) {
        setClean({ idx: 0, results: [] });
        setPhase('cleanrun');
        return;
      }
      setPhase(st.pretest ? 'pretest' : 'intro');
    } else {
      setPhase('ask');
      shownAt.current = s.clock.now().getTime();
    }
  }

  useEffect(() => {
    if (phase !== 'end' || !profile) return;
    const now = s.clock.now();
    void s.runner.finish({
      id: sessionId.current,
      profileId: profile.id,
      dayKey: s.clock.localDayKey(now),
      startedAt: startedAt.current,
      endedAt: now.getTime(),
      plannedMinutes: minutes,
      actualMinutes: Math.round((now.getTime() - startedAt.current) / 6000) / 10,
      context: (query.context ?? 'home') as PickerContext,
      mode: 'screen',
      langs: [lang],
      explicitLang: lang,
      soundOff: query.sound === 'off',
      ...(floorReport ? { floor: floorReport } : {}),
      blocks: deepMeta.current?.blocks ?? [{ id: 'recall', kind: 'recall', lang, minutes, items: stats.retrievals }],
      explanation: explanation.current,
      completed: true,
      endedEarly: false,
    })
      // ADR-0083: the surprise chest is earned where the ring fills — right after the lesson is stored, so chaining
      // lessons through "Next stop" or closing at the stamp moment still earns it (idempotent per day / week)
      .then(() => syncChests(s, profile.id, langs))
      // ADR-0097: the next lesson is prepared quietly now that this one is stored (while online)
      .then(() => s.runner.prepareNext({ profileId: profile.id, lang, manifest: pack.manifest, fetch: s.online ? s.online.get() : true }))
      .catch(() => undefined);
  }, [phase, profile, s, lang, minutes, query.context, query.sound, stats.retrievals, floorReport]);

  // "Continue where you left off": the point reached is kept while the lesson runs and cleared when it ends, so a
  // lesson that was closed (or lost with the tab) can be picked up from Today the same day. Study languages only.
  const resumable = !!profile && pl?.role === 'study' && query.first !== '1';
  const profileId = profile?.id;
  const done = phase === 'end' || phase === 'empty';
  // learner check round 6 (N2): the end of the lesson (stamp moment, first-lesson finish) replaces the last card inside the
  // same route, so the route's scroll reset does not run; on a short screen the page kept the card's scroll (≈ 48 px at
  // 320 × 568) and the heading opened out of sight. The end always opens at the top.
  useLayoutEffect(() => {
    if (done) nav.toTop?.();
  }, [done, nav]);
  useEffect(() => {
    if (!resumable || !profileId || phase === 'loading') return;
    const now = s.clock.now();
    const value = done ? null : resumePoint({ lang, plannedMinutes: minutes, context: query.context ?? 'home', soundOff: query.sound === 'off' || quiet.listen, done: i, total: items.length, dayKey: s.clock.localDayKey(now), scenes: seenScenes.current });
    void s.repos.core.putSetting({ profileId, key: RESUME_KEY, value, updatedAt: now.getTime() });
  }, [resumable, profileId, i, done, phase === 'loading', quiet.listen]);
  // ADR-0080: a chime still waiting for the voice is dropped once the lesson moves to the next card (or closes), so it
  // never sounds late over a later card or a miss
  useEffect(() => () => s.sfx.cancel(), [s, i]);
  // ADR-0082: each new card arrives with its short sting (after the cancel above; never the first card — the lesson
  // opens on the target-language voice — and only where reward sounds are allowed)
  // the first card shown in this run (recorded once the plan is in) never gets one
  const firstShown = useRef<number | undefined>(undefined);
  const planned = items.length > 0;
  useEffect(() => {
    if (planned && firstShown.current === undefined) firstShown.current = i;
  }, [planned]);
  useEffect(() => {
    const st = stingFor(items, i, rewardSoundAllowed((query.context ?? 'home') as PickerContext, query.sound === 'off' || quiet.listen), firstShown.current ?? i);
    if (st) s.sfx.card(st.step, st.total);
  }, [s, i]);

  if (!profile || !entry || !pl) return null;
  const pack = entry.pack;
  const item = items[i];
  const step = stepOf(item);
  /** ADR-0084: "Can't listen now" — this card and the rest of the lesson in their reading versions. No answer, no
   * evidence: the tap writes nothing; the floor report notes where it happened. */
  function cantListenNow() {
    s.clips.stop();
    s.sfx.cancel();
    quietAt.current = i;
    setFloorReport((f) => (f ? floorAfterSwitch(f, items, i, 'listen') : f));
    setItems((xs) => cantListen(xs, i));
    onQuiet({ listen: true });
  }
  /** ADR-0084: "Can't speak now" — the reading version instead and no speaking step for the rest of the lesson (speaking
   * is its own track and never blocks unit mastery, so nothing is lost or counted). */
  function cantSpeakNow() {
    s.clips.stop();
    setFloorReport((f) => (f ? floorAfterSwitch(f, items, i, 'speak') : f));
    setItems((xs) => cantSpeak(xs, i));
    onQuiet({ speak: true });
  }
  const next = () => {
    s.clips.stop();
    setGuess(undefined);
    setPhase('loading');
    setI(i + 1);
    void enter(items, i + 1);
  };
  const endNow = () => {
    nav.guardLeave?.(undefined);
    s.clips.stop();
    // replace: the phone's Back must not return into the ended lesson
    nav.go('/', { replace: true });
  };
  const close = { label: t('session.close'), onClick: () => setLeaving(true) };
  const leaveSheet = leaving ? (
    <Sheet label={t('session.leaveTitle')} onClose={() => setLeaving(false)} testId="leave-sheet">
      <h2>{t('session.leaveTitle')}</h2>
      <p className="muted">{t('session.leaveSaved')}</p>
      <button type="button" className="btn btn-primary btn-wide" onClick={() => setLeaving(false)}>
        {t('session.keepGoing')}
      </button>
      <button type="button" className="btn btn-wide" onClick={endNow}>
        {t('session.endNow')}
      </button>
    </Sheet>
  ) : null;

  /**
   * ADR-0080: the reward for a checked answer — after the result is stored and never fed back into it (ratings, events,
   * FSRS, mastery and the measured response time are untouched). A miss shows nothing and plays nothing; the run of
   * right answers simply ends. The chime waits for the target-language voice (Sfx adapter) and is never played in an
   * audio-only context or with sound off.
   */
  /** ADR-0080: reward sounds only in a screen lesson with sound on (never car, commute or audio-only contexts). */
  function rewardSound(): boolean {
    return rewardSoundAllowed((query.context ?? 'home') as PickerContext, query.sound === 'off' || quiet.listen);
  }

  function rewardAnswer(r: SubmitResult, reask: boolean) {
    const key = `${r.event.unitId}|${r.event.facet}`;
    longTerm.current = longTermNote(longTerm.current, key, r.cardBefore, r.cardAfter);
    const c = comboAfter(combo.current, r.check.correct);
    combo.current = c.state;
    if (!r.check.correct) {
      setReward({});
      return;
    }
    praiseRng.current ??= s.rng.fork('rewards');
    // ADR-0080: any answer counted right — "mind the accent", a Hard typo, a pieces answer — gets the praise, the chime
    // and its place in the run (presentation only; the rating already says how sure the recall was)
    const praise = pickPraise(praiseRng.current, REWARDS.praiseWords, lastPraise.current);
    lastPraise.current = praise;
    setReward({ praise, ...(reask ? { again: true } : {}), ...(c.milestone ? { combo: c.milestone } : {}) });
    if (rewardSound()) s.sfx.play(c.milestone ? 'combo' : 'correct');
  }

  async function submit(answer: string, confidence: 'sure' | 'unsure', format: 'typed' | 'pieces' = 'typed') {
    if (!step || !profile || !pl) return;
    setBusy(true);
    try {
      const r = await s.runner.submit({
        step,
        pack,
        profileId: profile.id,
        sessionId: sessionId.current,
        profile: pl.profile,
        response: answer,
        confidence,
        rtMs: s.clock.now().getTime() - shownAt.current,
        hintsUsed: hints,
        mode: pl.accentStrictness,
        format,
        context: (query.context ?? 'home') as PickerContext,
      });
      setResult(r);
      // ADR-0056: checked production answers are the journal's candidates (the line itself is chosen in core)
      if (step.task.checkWith === 'pack') attempts.current.push({ text: step.task.text, ...(step.task.blank ? { blank: step.task.blank } : {}), response: answer, correct: r.check.correct, exact: r.check.partial == null, format });
      if (r.rescue) setSheet(r.rescue === 'offer' ? 'rescue' : 'leech');
      if (r.reask) {
        // §9.4 / §26.4: one re-ask per item and session, 3–5 items later; a second miss goes to FSRS
        const re: PlanItem = { kind: 'review', id: reaskId(r.reask.task.unitId, r.reask.task.facet), step: r.reask, production: r.reask.task.checkWith === 'pack', seconds: 0 };
        setItems((xs) => queueReask<DeepItem>(xs, i, reaskOffset(s.rng), re));
      }
      setStats((x) => countAnswer(x, { format: format === 'pieces' && step.pieces ? 'pieces' : 'typed', isNew: !!step.intro, correct: r.check.correct }));
      if (step.intro && unit?.id === step.task.unitId && unit.kind === 'lexeme') {
        const i = introOf(unit, helpLangs(profile), pack.manifest.grammarFormLang);
        freshWords.current.push({ text: i.headline, ...(i.headlineLang ? { lang: i.headlineLang } : {}) });
      }
      rewardAnswer(r, !!step.reask); // ADR-0048/0080: no sound and no praise on a miss
      setPhase('feedback');
    } finally {
      setBusy(false);
    }
  }

  async function pretest(answer: string | null, confidence?: 'sure' | 'unsure', format: 'typed' | 'pieces' = 'typed') {
    if (!step || !profile || !pl) return;
    setBusy(true);
    try {
      const r = await s.runner.pretest({ step, pack, profileId: profile.id, sessionId: sessionId.current, response: answer, ...(confidence ? { confidence } : {}), rtMs: s.clock.now().getTime() - shownAt.current, mode: pl.accentStrictness, hintsUsed: hints, format });
      setHints(0);
      setCollapsed(r.collapse);
      setGuess({ typed: answer, ...(r.check ? { check: r.check } : {}), expected: r.expected });
      setPhase('intro');
    } finally {
      setBusy(false);
    }
  }

  async function saveHook(type: MnemonicRow['type'], text: string, source: MnemonicRow['source']) {
    if (!step || !profile) return;
    const re = await s.runner.saveHook({ pack, profileId: profile.id, unitId: step.task.unitId, facet: step.task.facet, type, text, source, supportLangs: helpLangs(profile) });
    if (re) {
      const item: PlanItem = { kind: 'review', id: `retest:${re.task.unitId}|${re.task.facet}`, step: re, production: re.task.checkWith === 'pack', seconds: 0 };
      // the hooked re-test replaces a pending re-ask of the same card
      const same = (x: DeepItem, k: number) => k > i && x.kind === 'review' && x.step.task.unitId === re.task.unitId && x.step.task.facet === re.task.facet;
      setItems((xs) => insertReask<DeepItem>(xs.filter((x, k) => !same(x, k)), i, reaskOffset(s.rng), item));
    }
    setSheet('saved');
  }

  /** After the clean run (or "Show it anyway"): the unit's first-encounter sequence starts. */
  function toFirstEncounter() {
    shownAt.current = s.clock.now().getTime();
    setPhase(step?.pretest ? 'pretest' : 'intro');
  }

  async function cleanSubmit(answer: string, confidence: 'sure' | 'unsure') {
    const task = step?.cleanRun?.[clean.idx];
    if (!task || !profile || !pl) return;
    setBusy(true);
    try {
      const r = await s.runner.submit({ step: { task }, pack, profileId: profile.id, sessionId: sessionId.current, profile: pl.profile, response: answer, confidence, rtMs: s.clock.now().getTime() - shownAt.current, hintsUsed: 0, mode: pl.accentStrictness, cleanRun: true });
      setClean({ idx: clean.idx, results: [...clean.results, r] });
      setStats((x) => countAnswer(x, { format: 'typed', isNew: false, correct: r.check.correct }));
      rewardAnswer(r, false); // ADR-0048/0080: no sound and no praise on a miss
      setPhase('cleanfb');
    } finally {
      setBusy(false);
    }
  }

  async function cleanNext() {
    if (!step?.cleanRun || !profile) return;
    if (clean.idx + 1 < step.cleanRun.length) {
      setClean({ ...clean, idx: clean.idx + 1 });
      shownAt.current = s.clock.now().getTime();
      setPhase('cleanrun');
      return;
    }
    const judged = await s.runner.cleanRunDone({ profileId: profile.id, lang, unitId: step.task.unitId, results: clean.results });
    if (judged.clean) toFirstEncounter();
    else setPhase('cleanlater');
  }

  function toAsk() {
    setPhase('ask');
    shownAt.current = s.clock.now().getTime();
  }

  async function override() {
    if (!step || !result || !pl) return;
    const after = await s.runner.override({ step, result, pack, sessionId: sessionId.current, profile: pl.profile });
    setResult(after);
    // ADR-0080: the run goes on as if the answer had been right; the long-term count follows the corrected card
    const o = comboOverride(combo.current);
    combo.current = o.state;
    longTerm.current = longTermNote(longTerm.current, `${after.event.unitId}|${after.event.facet}`, result.cardBefore, after.cardAfter);
    if (o.milestone) setReward({ combo: o.milestone });
    if (result.reask) setItems((xs) => xs.filter((x, k) => k <= i || stepOf(x) !== result.reask));
    // a typed miss now counts as recalled (a pieces build never does, ADR-0047)
    if (result.event.taskFormat !== 'pieces') setStats(countOverride);
    setOverridden(true);
  }

  // UI_SPEC §3.3: progress over the planned items, so a re-ask never grows the total or moves the bar back
  const prog = progressOf(items, i);
  const progress = prog.total ? t('session.progress', { i: prog.at, n: prog.total }) : '';
  const footer = step?.task.unreviewed ? <p className="muted small unreviewed-note" data-testid="unreviewed">{t('common.unreviewed')}</p> : null;
  /** ADR-0059: the plain cue of a unit in the app language (pattern + meaning), from the pack cues, else its gloss */
  // learner check S2-4: `answer` = the card's expected answer, so a unit with several forms names the one it uses
  const cueOf = (unitId: string, answer?: string) => taskCueFor({ unitId, cues, glosses: step?.intro?.id === unitId ? step.intro.glosses : undefined, langs: helpLangs(profile), answer });
  const hint = () => setHints((h) => h + 1);

  // ADR-0056 phase 3: a session at a place is shown inside the window-view frame. Learner check S3: the very first lesson
  // of the welcome too, at today's place (the first place) — it wears the frame but writes no stamp (P1, amended)
  const firstPlace = query.first === '1' && jny.lang === lang && jny.journey ? todayPlace(jny.journey.places, [], s.clock.localDayKey(s.clock.now()))?.place.id : undefined;
  const placeId = query.first !== '1' ? query.place : firstPlace;
  const walk = { lang, context: query.context ?? 'home', ...(placeId ? { place: placeId } : {}) };
  const walkOffered = useWalkOffered(phase === 'end', { s, entry, profile, langs, ...walk });
  const at = placeId && jny.lang === lang ? jny.journey?.places.find((p) => p.id === placeId) : undefined;
  const readers = helpLangs(profile);
  const frame: LessonFrame | undefined = at && {
    title: at.name.text,
    titleLang: pack.manifest.bcp47,
    sub: `${glossOf(at.name, readers)} · ${glossOf(at.city, readers)}`,
    window: <WindowView strip scene={at.scene} label={jny.tj('journey.window', { place: glossOf(at.name, readers) })} poster={posterUrl(s, lang, at)} />,
  };
  // ADR-0080: the bar starts slightly filled and an answer fills its share at once; a ring while a combo runs
  const answered = phase === 'feedback' && !!result;
  const bar = barFill(items, i, answered);
  const shell = { i: prog.done, n: prog.total, pct: bar.pct, filled: bar.filled, answered: answered && !!result?.check.correct, combo: combo.current.run >= REWARDS.comboFirst, label: progress || t('common.loading'), closeLabel: close.label, onClose: close.onClick, overlay: leaveSheet, ...(frame ? { frame } : {}) };
  if (needsNet)
    return (
      <LessonShell {...shell}>
        <NeedsInternet
          onRetry={() => {
            setNeedsNet(false);
            setRetry((n) => n + 1);
          }}
        />
      </LessonShell>
    );
  if (phase === 'loading')
    return (
      <LessonShell {...shell}>
        {/* ADR-0092 (Fable pass 2, item 15): the first lesson on a fresh device takes a few seconds — a short line with
            the little train says what is happening (no fake progress) */}
        <Skeleton label={t('session.gettingReady')}>
          <div className="getting-ready" data-testid="getting-ready">
            <span aria-hidden="true">
              <TrainStrip label="" cars={2} />
            </span>
            <p className="muted">{t('session.gettingReady')}</p>
          </div>
        </Skeleton>
      </LessonShell>
    );
  if (phase === 'empty')
    return (
      <LessonShell {...shell} label={pack.manifest.displayName.native ?? lang}>
        <EmptyState testId="session-empty">{t('session.empty')}</EmptyState>
        {/* never a dead end: the one way on */}
        <button type="button" className="j-cta j-go" data-testid="session-empty-revise" onClick={() => nav.go('/practice', { replace: true })}>
          {t('session.emptyRevise')}
        </button>
      </LessonShell>
    );
  if (phase === 'end') {
    // ADR-0089 (Fable item 4): the very first lesson ends on the stamp moment too — the first stamp, the train leaving
    // the departure station, gold Board for the next lesson (the classic finish stays for a pack without places)
    const place = query.first !== '1' ? query.place : firstPlace;
    // offered only when that round has something in it (walkRound.ts)
    const oneMore = walkOffered ? () => nav.go(walkHref(walk), { replace: true }) : undefined;
    const onDone = () => nav.go('/', { replace: true });
    const classic = (
      <SessionFinish
        lang={lang}
        sessionId={sessionId.current}
        startedAt={startedAt.current}
        recalled={stats.recalled}
        fresh={stats.fresh}
        pieces={stats.pieces}
        rewards={{ longTerm: longTermCount(longTerm.current), bestCombo: combo.current.best }}
        {...(oneMore ? { onMore: oneMore } : {})}
        onDone={onDone}
        chime={rewardSound()}
        {...(query.first === '1' ? { firstFor: pack.manifest.displayName.native ?? lang } : {})}
        {...(at ? { place: { scene: at.scene, nameTl: at.name.text, tlLang: pack.manifest.bcp47, city: glossOf(at.city, readers) } } : {})}
      />
    );
    if (!place) return classic;
    return (
      <Suspense fallback={<Skeleton label={t('common.loading')} />}>
        <StampMoment lang={lang} placeId={place} sessionId={sessionId.current} startedAt={startedAt.current} attempts={attempts.current} retrievals={stats.recalled} fresh={stats.fresh} freshWords={freshWords.current} pieces={stats.pieces} rewards={{ longTerm: longTermCount(longTerm.current), bestCombo: combo.current.best }} {...(oneMore ? { onMore: oneMore } : {})} walk={walkOffered === undefined ? 'pending' : walkOffered ? 'yes' : 'no'} onDone={onDone} chime={rewardSound()} fallback={classic} />
      </Suspense>
    );
  }

  const breakNote =
    breakPrompt === 'shown' ? (
      <div className="card stack" role="status" data-testid="break-prompt">
        <p>{t('deep.break')}</p>
        <button type="button" className="linkbtn" onClick={() => setBreakPrompt('dismissed')}>
          {t('deep.breakDismiss')}
        </button>
      </div>
    ) : null;

  // ADR-0055 addendum: one optional "Say it" card per lesson, on a line just heard (home/desk, sound on, a microphone);
  // not in the very first lesson of onboarding (first win first, UI_SPEC §3.1)
  const say = mic && query.first !== '1' ? sayItOffer({ items, context: (query.context ?? 'home') as PickerContext, soundOff: query.sound === 'off' || quiet.listen, microphone: true, playable: (h) => s.clips.has(lang, h) }) : undefined;
  // ADR-0084: "Can't speak now" is always offered on the Say it card; it turns into the line to read (nothing graded)
  const sayCard =
    say && say.at === i ? (
      quiet.speak ? (
        <ReadInstead text={say.line.text} pack={pack} />
      ) : (
        <SayIt lang={pack.manifest.bcp47} line={{ text: say.line.text, playModel: () => void s.clips.play(lang, say.line.clipHash) }} normalise={(x) => pack.text.normalise(x).folded} onCantSpeak={cantSpeakNow} />
      )
    ) : undefined;
  // ADR-0084: "Can't listen now" on a card that needs sound (screen lessons with sound on; never car or audio-only)
  const offerQuiet = quietSwitchOffered((query.context ?? 'home') as PickerContext, query.sound === 'off');
  const listenTool =
    item && offerQuiet && !quiet.listen && needsSound(item) ? (
      <span className="quiet-tool">
        <ToolPill icon="mute" short={t('quiet.listenShort')} label={t('quiet.listen')} onClick={cantListenNow} testId="cant-listen" />
      </span>
    ) : undefined;
  const speakTool =
    item && !quiet.speak && needsSpeaking(item) ? (
      <span className="quiet-tool">
        <ToolPill icon="micOff" short={t('quiet.speakShort')} label={t('quiet.speak')} onClick={cantSpeakNow} testId="cant-speak" />
      </span>
    ) : undefined;
  const quietNote = quietAt.current === i && quiet.listen ? (
    <p className="muted small quiet-note" role="status" data-testid="quiet-note">
      {t('quiet.soundOffNote')}
    </p>
  ) : null;
  const floorExtra = (it: PlanItem) => {
    const th = themeRef.current;
    if (!th) return undefined;
    if (it.kind === 'opener' && th.scene) return <ThemeNote pack={pack} entry={entry} theme={th.theme} support={helpLangs(profile)} />;
    if (it.kind === 'culture' && th.culture && th.tip) return <MediaCorner pack={pack} tip={th.tip} support={helpLangs(profile)} />;
    return undefined;
  };
  if (phase === 'floor' && item)
    return (
      <LessonShell {...shell}>
        {breakNote}
        {i === 0 && <LevelCoverageNote entry={entry} chosen={pl.selfRatedLevel} />}
        {i === 0 && query.first !== '1' && query.place && (
          <Suspense fallback={null}>
            <StoryFold lang={lang} placeId={query.place} />
          </Suspense>
        )}
        {quietNote}
        {isDeepOnly(item) && (listenTool || speakTool) && (
          <div className="card-tools">
            {listenTool}
            {speakTool}
          </div>
        )}
        {isDeepOnly(item) ? (
          <DeepCard
            key={`${i}:${quiet.listen ? 'q' : ''}:${quiet.speak ? 's' : ''}`}
            item={item}
            all={items}
            pack={pack}
            clips={s.clips}
            support={helpLangs(profile)}
            situations={[...new Set(items.flatMap((x) => { const sit = situationOf(x); return sit ? [sit] : []; }))]}
            now={() => s.clock.now().getTime()}
            onCapture={async (text) => void (await s.runner.capture({ profileId: profile.id, lang, text, sessionId: sessionId.current }))}
            onDone={next}
          />
        ) : item.kind === 'listen' ? (
          <ListenCard
            key={`${i}:${quiet.listen ? 'q' : ''}`}
            task={(item as Extract<PlanItem, { kind: 'listen' }>).listen}
            read={!!(item as Extract<PlanItem, { kind: 'listen' }>).read}
            tool={listenTool}
            pack={pack}
            clips={s.clips}
            now={() => s.clock.now().getTime()}
            onAnswer={(r) => {
              const task = (item as Extract<PlanItem, { kind: 'listen' }>).listen;
              if (task.kind === 'meaning' && r.choice !== undefined) void s.runner.listenAnswer({ profileId: profile.id, lang, sessionId: sessionId.current, profile: pl.profile, task, choice: r.choice, rtMs: r.rtMs, replays: r.replays });
            }}
            onDone={next}
          />
        ) : (
          <FloorCard key={`${i}:${quiet.listen ? 'q' : ''}`} tool={listenTool} now={() => s.clock.now().getTime()} item={item as PlanItem} pack={pack} entry={entry} clips={s.clips} support={helpLangs(profile)} mode={pl.accentStrictness} onDone={next} onSeen={(contentId) => void s.fun.markSeen({ profileId: profile.id, lang, contentId })} extra={floorExtra(item as PlanItem)} sayIt={sayCard} onEcho={(text, response, correct, exact) => attempts.current.push({ text, response, correct, exact, format: 'echo' })} piecesFirst={onRamp.current} />
        )}
        <p className="muted small unreviewed-note">{t('common.unreviewed')}</p>
      </LessonShell>
    );

  if (phase === 'cleanrun' && step?.cleanRun?.[clean.idx]) {
    const task = step.cleanRun[clean.idx]!;
    return (
      <LessonShell {...shell}>
        <RecallCard aidsFrom={entry} tag={<span className="badge">{t('cleanRun.title')}</span>} pack={pack} task={task} explicit={explicit} onSubmit={(a, c) => void cleanSubmit(a, c)} disabled={busy} testId="cleanrun" intro={t('cleanRun.intro', { i: clean.idx + 1, n: step.cleanRun.length })} />
        <button type="button" className="linkbtn" onClick={toFirstEncounter}>
          {t('cleanRun.showAnyway')}
        </button>
        {task.unreviewed && <p className="muted small unreviewed-note">{t('common.unreviewed')}</p>}
      </LessonShell>
    );
  }

  if (phase === 'cleanfb' && step?.cleanRun?.[clean.idx]) {
    const task = step.cleanRun[clean.idx]!;
    const r = clean.results[clean.results.length - 1];
    return (
      <LessonShell {...shell}>
        <Sentence pack={pack} task={task} reveal />
        <FeedbackPanel
          tone={r?.check.correct ? 'ok' : 'retry'}
          title={verdictTitle(t, r?.check)}
          {...(r?.check.correct && !r.check.partial ? { headline: <PraiseWord reward={reward} fallback={t('session.correct')} /> } : {})}
          action={
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => void cleanNext()}>
              {t('session.next')}
            </button>
          }
        >
          {r?.check.correct && <RewardLine reward={reward} praise={!!r.check.partial} />}
          {!r?.check.correct && <AnswerLines big expected={task.expected} lang={task.checkWith === 'pack' ? pack.manifest.bcp47 : task.cueLang} />}
        </FeedbackPanel>
      </LessonShell>
    );
  }

  if (phase === 'cleanlater')
    return (
      <LessonShell {...shell}>
        <div className="card stack" aria-live="polite" data-testid="cleanrun-later">
          <p>{t('cleanRun.later')}</p>
        </div>
        <button type="button" className="btn btn-primary btn-wide bottom" autoFocus onClick={next}>
          {t('session.next')}
        </button>
      </LessonShell>
    );

  if (phase === 'pretest' && step?.pretest)
    return (
      <LessonShell {...shell}>
        <RecallCard aidsFrom={entry} tag={<span className="badge" data-tone="quiet" data-testid="pretest-badge">{t('pretest.title')}</span>} pack={pack} task={step.pretest} explicit={false} onSubmit={(a, c, f) => void pretest(a, c, f)} onDontKnow={() => void pretest(null)} disabled={busy} intro={t('pretest.intro')} cue={cueOf(step.pretest.unitId, step.pretest.expected[0])} onHint={hint} {...(step.pretestPieces ? { pieces: step.pretestPieces } : {})} />
        {footer}
      </LessonShell>
    );

  if (phase === 'notice' && step?.notice?.[noticeIdx]) {
    const n = step.notice[noticeIdx]!;
    return (
      <LessonShell {...shell}>
        <NoticeCard
          key={`${i}:${noticeIdx}`}
          aidsFrom={entry}
          task={n}
          pack={pack}
          cue={cueOf(n.unitId, n.text.slice(n.span[0], n.span[1]))}
          clips={s.clips}
          now={() => s.clock.now().getTime()}
          onTapped={(hit, rtMs) => void s.runner.notice({ step, pack, notice: n, hit, profileId: profile.id, sessionId: sessionId.current, rtMs })}
          onDone={() => {
            s.clips.stop();
            if (noticeIdx + 1 < (step.notice?.length ?? 0)) setNoticeIdx(noticeIdx + 1);
            else toAsk();
          }}
        />
        {footer}
      </LessonShell>
    );
  }

  if (phase === 'intro' && step) {
    const info = unit ? introOf(unit, helpLangs(profile), pack.manifest.grammarFormLang) : undefined;
    return (
      <LessonShell {...shell}>
        {guess && step.pretest && <GuessVerdict pack={pack} task={step.pretest} typed={guess.typed} check={guess.check} expected={guess.expected} />}
        <IntroCard entry={entry} info={info} cue={cueOf(step.task.unitId)} picked={introCtx} notes={varietyNotesFor(pack.manifest, vnotes, [step.task.unitId, introCtx?.id])} support={helpLangs(profile)} collapsed={collapsed} onExpand={() => setCollapsed(false)}>
          <HookNotes pack={pack} entry={entry} unitId={step.task.unitId} support={helpLangs(profile)} quiet={!!footer} />
        </IntroCard>
        {footer}
        <button
          type="button"
          className="btn btn-primary btn-wide bottom"
          data-testid="intro-next"
          ref={focusQuietly}
          onClick={() => {
            if (step.notice?.length) {
              setNoticeIdx(0);
              setPhase('notice');
            } else toAsk();
          }}
        >
          {t('session.next')}
        </button>
      </LessonShell>
    );
  }

  if (phase === 'ask' && step)
    return (
      <LessonShell {...shell}>
        {breakNote}
        <RecallCard aidsFrom={entry} pack={pack} task={step.task} explicit={explicit} onSubmit={(a, c, f) => void submit(a, c, f)} disabled={busy} {...(step.hook ? { hook: step.hook } : {})} {...(step.pieces ? { pieces: step.pieces } : {})} cue={cueOf(step.task.unitId, step.task.checkWith === 'pack' ? step.task.expected[0] : undefined)} onHint={hint} testId="recall" reask={!!step.reask} onDontKnow={() => void submit('', 'unsure')} />
        {footer}
      </LessonShell>
    );

  if (phase === 'feedback' && step && result) {
    const ok = result.check.correct;
    const days = Math.round((result.cardAfter.due - s.clock.now().getTime()) / DAY);
    const typed = result.event.response?.text ?? '';
    const answerLang = step.task.checkWith === 'pack' ? pack.manifest.bcp47 : step.task.cueLang;
    const vn = varietyNotesFor(pack.manifest, vnotes, [step.task.contextId]);
    const hooked = hookMoment({ phase: 'feedback', correct: ok, partial: result.check.partial });
    // ADR-0082 (design A): a right answer shows the ✓, the praise word and the sentence; a miss shows the right answer
    // big. Everything else (meaning, other accepted forms, variety notes, the memory hook, "see you in …") is folded
    // under "More" / "Why?", so nothing is lost and the panel stays light.
    // the fold is offered only when it holds something (a right answer always has "see you in …")
    const hasMore = ok || !!step.task.cue || step.task.expected.length > 1 || vn.length > 0 || hooked;
    const more = (
      <>
        {step.task.cue && (
          <p className="muted" lang={step.task.cueLang} data-testid="fb-meaning">
            {step.task.cue}
          </p>
        )}
        {step.task.expected.length > 1 && (
          <p className="muted small" lang={answerLang} data-testid="also-accepted">
            {t('session.alsoAccepted', { a: step.task.expected.slice(1).join(' · ') })}
          </p>
        )}
        <VarietyNotes notes={vn} support={helpLangs(profile)} />
        {ok && <p className="muted small" data-testid="see-you">{days > 1 ? t('session.seeYou', { n: days }) : days === 1 ? t('session.seeYouOne') : t('session.seeYouSoon')}</p>}
        {hooked && <HookNotes pack={pack} entry={entry} unitId={step.task.unitId} support={helpLangs(profile)} quiet={!!footer} labelExamples />}
      </>
    );
    return (
      <LessonShell {...shell}>
        <div className="card stack">
          <TapText entry={entry} id={step.task.contextId} text={step.task.text} mark={step.task.blank ?? step.task.highlight} {...(step.task.clipHash ? { audio: { clipHash: step.task.clipHash } } : {})} />
        </div>
        <FeedbackPanel
          tone={ok ? 'ok' : 'retry'}
          title={verdictTitle(t, result.check)}
          {...(ok && !result.check.partial ? { headline: <PraiseWord reward={reward} fallback={t('session.correct')} /> } : {})}
          action={
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={next}>
              {t('session.next')}
            </button>
          }
        >
          {ok && <RewardLine reward={reward} praise={!!result.check.partial} />}
          {!ok && <AnswerLines big more={false} expected={step.task.expected} lang={answerLang} />}
          {/* learner check 9 Dec 2026: the answered sentence stays in view inside the panel, the answer marked */}
          <div className="fb-sentence" data-testid="fb-sentence">
            <Sentence pack={pack} task={step.task} reveal />
            <ListenButtons clips={s.clips} lang={pack.manifest.lang} clipHash={step.task.clipHash} variant="icons" />
          </div>
          <TypedLine typed={typed} check={result.check} expected={result.expected} />
          {!ok && !overridden && overrideOffered(typed, step.task.expected, step.task.checkWith === 'pack' ? (x) => pack.text.normalise(x).folded : (x) => x.normalize('NFKC').toLocaleLowerCase()) && (
            <button type="button" className="linkbtn" data-testid="was-right" onClick={() => void override()}>
              {t('session.wasRight')}
            </button>
          )}
          {overridden && <p role="status">{t('session.overridden')}</p>}
          {hasMore && (
            <details className="fb-more" data-testid="fb-more">
              <summary data-testid="fb-why">
                <Icon name={ok ? 'info' : 'quiz'} size={18} />
                <span>{ok ? t('session.more') : t('session.why')}</span>
              </summary>
              <div className="stack">{more}</div>
            </details>
          )}
          {footer}
        {sheet === 'rescue' && (
          <RescueSheet
            pack={pack}
            unitId={step.task.unitId}
            support={helpLangs(profile)}
            onSave={(type, text, source) => void saveHook(type, text, source)}
            onDecline={(never) => {
              void s.runner.declineRescue({ lang, profileId: profile.id, unitId: step.task.unitId, facet: step.task.facet, never });
              setSheet(undefined);
            }}
          />
        )}
        {sheet === 'leech' && (
          <LeechSheet
            onChoose={(choice) => {
              void s.runner.leechChoice({ pack, profileId: profile.id, unitId: step.task.unitId, facet: step.task.facet, choice, sessionId: sessionId.current });
              setSheet(choice === 'keep' ? undefined : 'done');
            }}
          />
        )}
        {sheet === 'saved' && <p role="status">{t('rescue.saved')}</p>}
        {sheet === 'done' && <p role="status">{t('leech.done')}</p>}
        </FeedbackPanel>
      </LessonShell>
    );
  }
  return null;
}
