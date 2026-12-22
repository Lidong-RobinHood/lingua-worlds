// M3 reader / capture inbox / dictation services over the repositories (UI_SPEC §3.5, §3.6, §3.10; ADR-0042).
// Coverage uses live card data (R at `now`) and learner-model K; captures become user units labelled "learning"
// until they have CAPTURE_LEARNING_CONTEXTS example sentences; dictation is logged as exposure only (weight 0.15,
// no rating, never mastery-eligible).
import { CAPTURE_LEARNING_CONTEXTS } from '../config/defaults';
import { coverage, createCoverageCache, isKnown, levelPriorKnown } from '../engine/CoverageEstimator';
import { levelIndex, levelSpan } from './levels';
import type { Coverage, CoverageChannel } from '../engine/CoverageEstimator';
import type { CaptureRow, ContentContextRow, ProfileLangRow, UserUnitRow } from '../model/rows';
import type { LanguagePack, PackPdText, PackScript, PreToken, Romaniser, WordDetailProvider, WordSegment } from '../ports/pack';
import type { WordSheet, WordStatus } from './WordDetail';
import type { Clock, Rng } from '../ports/platform';
import type { Repos } from '../ports/repositories';
import type { SchedulerService } from '../scheduler/SchedulerService';
import type { FloorContent } from '../session/SessionBuilder';
import { evidenceOnlyEvent, tapSegments } from '../session/FirstEncounter';
import { uuidv7 } from '../util/ids';
import { buildLexicon, textLemmaCounts } from './Lookup';
import type { Lexicon } from './Lookup';
// Glossary code is loaded with the reader only (dynamic import), so it stays out of the app's first download
import type { GlossaryIndex } from './Glossary';
import { readerTexts } from './ReaderText';
import type { ReaderText } from './ReaderText';

/** `json` of a user unit of kind 'captured'. */
export interface CapturedUnitJson {
  text: string;
  /** Pack unit the capture matched at lookup time, if any. */
  unitId?: string;
  contexts: { text: string; sourceRef?: string; ts: number }[];
}

export type CapturedStatus = 'learning' | 'ready';
export function capturedStatus(j: CapturedUnitJson): CapturedStatus {
  return j.contexts.length >= CAPTURE_LEARNING_CONTEXTS ? 'ready' : 'learning';
}

export const segmentsOf = (pack: LanguagePack, text: string) => pack.text.segmentWords?.(text) ?? tapSegments(text);
export const foldOf = (pack: LanguagePack) => (s: string) => s.normalize('NFC').toLocaleLowerCase(pack.manifest.bcp47);

export class ReaderService {
  private lex = new Map<string, Lexicon>();
  private gloss = new Map<string, Promise<GlossaryIndex | undefined>>();
  private toks = new Map<string, Promise<Record<string, PreToken[]> | undefined>>();
  private cache = createCoverageCache();
  private chars = new Map<string, Promise<PackScript>>();
  private roman = new Map<string, Promise<Romaniser | undefined>>();
  private pd = new Map<string, Promise<PackPdText[]>>();
  private det = new Map<string, Promise<WordDetailProvider | undefined>>();

  constructor(
    private readonly repos: Repos,
    private readonly sched: SchedulerService,
    private readonly clock: Clock,
    private readonly rng: Rng,
    private readonly deviceId: () => Promise<string>,
  ) {}

  private async contexts(lang: string): Promise<ContentContextRow[]> {
    // sentences already on the device (lookups by id; the reader's list comes from readerContexts)
    return (await this.repos.lang(lang)).contextsLocal();
  }

  /**
   * The reader's texts. ADR-0097: the course sentences are hosted; the list shows the first `upTo` example sentences (the
   * same ones, in the same order, as with every sentence on the device; `through` makes sure a remembered one is inside),
   * and `total` says how many there are. Only `want` (one opened sentence) is fetched when `upTo` is 0.
   */
  async texts(lang: string, floor: FloorContent, pd?: { sentenceSeparator: string; texts: readonly PackPdText[] }, opts: { want?: string; upTo?: number; through?: string } = {}): Promise<ReaderText[]> {
    const repo = await this.repos.lang(lang);
    const { rows } = opts.upTo ? await repo.readerContexts({ upTo: opts.upTo, ...(opts.through ? { through: opts.through } : {}) }) : { rows: [] as ContentContextRow[] };
    let extra: ContentContextRow[] = [];
    const want = opts.want;
    if (want && want.includes('#') && !rows.some((c) => c.id === want)) {
      const local = (await this.contexts(lang)).find((c) => c.id === want);
      // a deep link to one course sentence that is not on the device: fetch just its piece; offline it is simply not there
      extra = local ? [local] : await repo.contextsByIds([want]).catch(() => []);
    }
    return readerTexts(floor, [...rows, ...extra], pd);
  }

  /** How many example sentences the reader lists in all (hosted index; else the ones on the device). */
  async contextTotal(lang: string): Promise<number> {
    return (await (await this.repos.lang(lang)).readerContexts({ upTo: 0 })).total;
  }

  async lexicon(pack: LanguagePack): Promise<Lexicon> {
    const lang = pack.manifest.lang;
    let lx = this.lex.get(lang);
    if (!lx) {
      lx = buildLexicon(await (await this.repos.lang(lang)).listUnits(), foldOf(pack));
      this.lex.set(lang, lx);
    }
    return lx;
  }

  /** ADR-0051: the pack glossary (loaded once per pack, on first use); undefined when the pack has none. */
  glossary(pack: LanguagePack): Promise<GlossaryIndex | undefined> {
    const lang = pack.manifest.lang;
    let g = this.gloss.get(lang);
    if (!g) {
      const load = pack.glossary?.load;
      g = load ? Promise.all([load(), import('./Glossary')]).then(([d, m]) => m.indexGlossary(d, foldOf(pack)), () => undefined) : Promise.resolve(undefined);
      this.gloss.set(lang, g);
    }
    return g;
  }

  /** ADR-0051 / LANGUAGE_PACK_SPEC §3.1: the pack's build-time tokens by text id and by the text itself; undefined when it has none. */
  tokens(pack: LanguagePack): Promise<Record<string, PreToken[]> | undefined> {
    const lang = pack.manifest.lang;
    let t = this.toks.get(lang);
    if (!t) {
      t = pack.tokens ? Promise.all([pack.tokens.load(), import('./Glossary')]).then(([d, m]) => m.withTextKeys(d), () => undefined) : Promise.resolve(undefined);
      this.toks.set(lang, t);
    }
    return t;
  }

  /** ALGORITHMS §7 coverage of each text for the learner now (cached per text, channel and local day). */
  async coverageFor(profileId: string, pack: LanguagePack, texts: readonly ReaderText[], channel: CoverageChannel = 'read'): Promise<Record<string, Coverage>> {
    const lang = pack.manifest.lang;
    const repo = await this.repos.lang(lang);
    const lx = await this.lexicon(pack);
    const now = this.clock.now();
    const [cards, knowledge, tokens, { readerSegmentsOf }, profileLangs, units] = await Promise.all([repo.listCards(profileId), repo.listKnowledge(profileId), this.tokens(pack), import('./Glossary'), this.repos.core.listProfileLangs(profileId), repo.listUnits()]);
    // §7 level prior: units below the learner's self-rated level count as known until real evidence exists
    const selfRated = profileLangs.find((l) => l.lang === lang)?.selfRatedLevel;
    const difficulty = new Map(units.map((u) => [u.id, u.difficulty]));
    const prior = levelPriorKnown(pack.manifest.levels ?? [], selfRated, (id) => difficulty.get(id));
    const learnerIdx = levelIndex(selfRated, pack.manifest.levels ?? []);
    const facetCards = new Map(cards.filter((c) => c.status === 'active').map((c) => [`${c.unitId}\u0000${c.facet}`, c]));
    const k = new Map(knowledge.map((r) => [`${r.unitId}\u0000${r.skill}`, r.K]));
    const fold = foldOf(pack);
    const deps = {
      alwaysKnown: lx.alwaysKnownKey(pack.text.alwaysKnown),
      unitByLemma: lx.unitByLemma,
      cardR: (unitId: string, facet: 'R' | 'L') => {
        const c = facetCards.get(`${unitId}\u0000${facet}`);
        return c ? this.sched.retrievability(c, now) : undefined;
      },
      knowledgeK: (unitId: string, skill: string) => k.get(`${unitId}\u0000${skill}`),
      grammarK: () => undefined,
      ...(prior ? { levelPrior: prior } : {}),
    };
    const day = this.clock.localDayKey(now);
    const out: Record<string, Coverage> = {};
    for (const t of texts) {
      out[t.id] = this.cache.get(`${profileId}\u0000${lang}\u0000${selfRated ?? ''}\u0000${t.id}`, channel, day, () => {
        const counts = textLemmaCounts(t.text, readerSegmentsOf(pack, t, tokens), lx, { fold, ...(pack.text.lemmaCandidates ? { lemmaCandidates: pack.text.lemmaCandidates } : {}), ...(pack.text.alwaysKnown ? { alwaysKnown: pack.text.alwaysKnown } : {}) });
        const span = levelSpan(t.level, pack.manifest.levels ?? []);
        const gradedBelowLearner = learnerIdx !== undefined && span !== undefined && span[1] < learnerIdx;
        return coverage({ lemmaCounts: counts, ...(gradedBelowLearner ? { gradedBelowLearner } : {}) }, channel, deps);
      });
    }
    return out;
  }

  /**
   * ADR-0052 smart reading aids: a predicate "the learner knows this tap word" for one pack, from live cards (R at
   * now), learner-model K, the level prior and the glossary's level data (WordDetail.segmentKnown).
   */
  async knownWords(profileId: string, pack: LanguagePack): Promise<(seg: WordSegment) => boolean> {
    const lang = pack.manifest.lang;
    const repo = await this.repos.lang(lang);
    const now = this.clock.now();
    const [lx, gx, cards, knowledge, profileLangs, units, { segmentKnown }] = await Promise.all([this.lexicon(pack), this.glossary(pack), repo.listCards(profileId), repo.listKnowledge(profileId), this.repos.core.listProfileLangs(profileId), repo.listUnits(), import('./WordDetail')]);
    const selfRated = profileLangs.find((l) => l.lang === lang)?.selfRatedLevel;
    const levels = pack.manifest.levels ?? [];
    const difficulty = new Map(units.map((u) => [u.id, u.difficulty]));
    const prior = levelPriorKnown(levels, selfRated, (id) => difficulty.get(id));
    const facetCards = new Map(cards.filter((c) => c.status === 'active' && c.facet === 'R').map((c) => [c.unitId, c]));
    const k = new Map(knowledge.map((r) => [`${r.unitId}\u0000${r.skill}`, r.K]));
    const deps = {
      alwaysKnown: () => false,
      unitByLemma: (id: string) => id,
      cardR: (unitId: string) => {
        const c = facetCards.get(unitId);
        return c ? this.sched.retrievability(c, now) : undefined;
      },
      knowledgeK: (unitId: string, skill: string) => k.get(`${unitId}\u0000${skill}`),
      grammarK: () => undefined,
      ...(prior ? { levelPrior: prior } : {}),
    };
    const kd = { lexicon: lx, fold: foldOf(pack), ...(pack.text.lemmaCandidates ? { lemmaCandidates: pack.text.lemmaCandidates } : {}), ...(gx ? { glossary: gx } : {}), levels, ...(selfRated ? { selfRated } : {}), unitKnown: (unitId: string) => isKnown(unitId, 'read', deps) };
    return (seg) => segmentKnown(seg, kd);
  }

  /** ADR-0052: the learner's reading-aid mode for this pack (stored per language), or the pack default (ADR-0073: by `level`). */
  async aidMode(profileId: string, pack: LanguagePack, level?: number): Promise<string | undefined> {
    const row = (await this.repos.core.listProfileLangs(profileId)).find((l) => l.lang === pack.manifest.lang);
    return (await import('./WordDetail')).resolveAidMode(pack.readingAids, row?.furigana, level);
  }

  /** Remembers the reader toolbar's reading-aid mode for this language (DATA_MODEL `profileLangs.furigana`). */
  async setAidMode(profileId: string, lang: string, mode: string): Promise<void> {
    const row = (await this.repos.core.listProfileLangs(profileId)).find((l) => l.lang === lang);
    const ok = (['always', 'tap', 'never', 'auto-known'] as const).find((m) => m === mode);
    if (!row || !ok || row.furigana === ok) return;
    const next: ProfileLangRow = { ...row, furigana: ok, updatedAt: this.clock.now().getTime() };
    await this.repos.core.putProfileLang(next);
  }

  /** ADR-0052 sheet status (new / learning / known) from evidence only, and whether the word is in "my words". */
  async wordStatusFor(profileId: string, pack: LanguagePack, sheet: Pick<WordSheet, 'headword' | 'surface' | 'senses'>): Promise<{ status: WordStatus; captured: boolean }> {
    const lang = pack.manifest.lang;
    const repo = await this.repos.lang(lang);
    const unitId = sheet.senses.find((x) => x.unitId)?.unitId;
    const lemmaKey = sheet.senses.find((x) => x.lemmaKey)?.lemmaKey;
    const fold = foldOf(pack);
    const [cards, knowledge, captures, { wordStatus, wordBelowLevel }, profileLangs] = await Promise.all([unitId ? repo.listCards(profileId) : [], unitId ? repo.listKnowledge(profileId) : [], repo.listCaptures(profileId), import('./WordDetail'), this.repos.core.listProfileLangs(profileId)]);
    const card = cards.find((c) => c.unitId === unitId && c.facet === 'R' && c.status === 'active') ?? cards.find((c) => c.unitId === unitId && c.status === 'active');
    const ks = knowledge.filter((r) => r.unitId === unitId).map((r) => r.K);
    const names = new Set([fold(sheet.headword), fold(sheet.surface)]);
    const captured = captures.some((c) => c.status !== 'dismissed' && ((lemmaKey !== undefined && c.lemmaKey === lemmaKey) || names.has(fold(c.text))));
    const status = wordStatus({ r: card ? this.sched.retrievability(card, this.clock.now()) : undefined, k: ks.length ? Math.max(...ks) : undefined, captured });
    if (status !== 'new') return { status, captured };
    // no evidence: a word below the learner's level (or a closed-class word past the first level) is "basic", not "new"
    const selfRated = profileLangs.find((l) => l.lang === lang)?.selfRatedLevel;
    const closed = !!pack.text.alwaysKnown && (pack.text.alwaysKnown(sheet.surface) || pack.text.alwaysKnown(sheet.headword));
    const below = wordBelowLevel({ level: sheet.senses[0]?.level, closed, levels: pack.manifest.levels ?? [], selfRated });
    return { status: below ? 'basic' : 'new', captured };
  }

  /** ADR-0052: the pack's word-detail rules (`details`), loaded once on first use; undefined when it has none. */
  details(pack: LanguagePack): Promise<WordDetailProvider | undefined> {
    const lang = pack.manifest.lang;
    let d = this.det.get(lang);
    if (!d) {
      d = pack.details ? pack.details.load().catch(() => undefined) : Promise.resolve(undefined);
      this.det.set(lang, d);
    }
    return d;
  }

  /** ADR-0052: per-character notes of the pack (`script`), loaded once on first use; empty when the pack has none. */
  script(pack: LanguagePack): Promise<PackScript> {
    const lang = pack.manifest.lang;
    let c = this.chars.get(lang);
    if (!c) {
      c = pack.script ? pack.script.load().catch(() => ({ chars: {} })) : Promise.resolve({ chars: {} });
      this.chars.set(lang, c);
    }
    return c;
  }

  /** ADR-0052 addendum 2: the pack's romaniser (loaded once, on first use); undefined when the pack has none. */
  romaniser(pack: LanguagePack): Promise<Romaniser | undefined> {
    const lang = pack.manifest.lang;
    let r = this.roman.get(lang);
    if (!r) {
      r = pack.romanisation ? pack.romanisation.load().catch(() => undefined) : Promise.resolve(undefined);
      this.roman.set(lang, r);
    }
    return r;
  }

  /**
   * ADR-0052: the first of the given example sentences (pack retelling sentences or shown contexts) that is not the
   * sentence the learner is looking at. Held-out contexts are never used (ALGORITHMS §4).
   */
  async example(pack: LanguagePack, ids: readonly string[], notText?: string): Promise<{ id: string; text: string; gloss: Record<string, string>; audio?: { clipHash: string; durMs: number } } | undefined> {
    if (!ids.length) return undefined;
    const lang = pack.manifest.lang;
    let pd = this.pd.get(lang);
    if (!pd) {
      pd = pack.pdTexts ? pack.pdTexts.load().catch(() => []) : Promise.resolve([]);
      this.pd.set(lang, pd);
    }
    const sentences = (await pd).flatMap((t) => t.sentences);
    let contexts: ContentContextRow[] | undefined;
    for (const id of ids) {
      const se = sentences.find((x) => x.id === id);
      if (se) {
        if (se.text !== notText) return { id, text: se.text, gloss: se.gloss, ...(se.audio ? { audio: se.audio } : {}) };
        continue;
      }
      contexts ??= await this.contexts(lang);
      const c = contexts.find((x) => x.id === id);
      if (c && !c.heldOut && c.text !== notText) return { id, text: c.text, gloss: c.gloss ?? {}, ...(c.audio ? { audio: c.audio } : {}) };
    }
    return undefined;
  }

  /** Drops cached coverage (after a session changed cards). */
  async invalidate(): Promise<void> {
    this.cache.clear();
  }

  /** Reader "+ capture": the word or phrase goes to the inbox with the sentence it came from. */
  async capture(a: { profileId: string; lang: string; text: string; lemmaKey?: string; context?: string; source: CaptureRow['source']; sourceRef?: string }): Promise<CaptureRow | undefined> {
    const text = a.text.trim();
    if (!text) return undefined;
    const row: CaptureRow = {
      id: uuidv7(this.clock, this.rng),
      profileId: a.profileId,
      ts: this.clock.now().getTime(),
      text,
      ...(a.lemmaKey ? { lemmaKey: a.lemmaKey } : {}),
      source: a.source,
      ...(a.sourceRef ? { sourceRef: a.sourceRef } : {}),
      ...(a.context ? { context: a.context } : {}),
      status: 'inbox',
    };
    await (await this.repos.lang(a.lang)).putCapture(row);
    return row;
  }

  async inbox(profileId: string, lang: string): Promise<CaptureRow[]> {
    return (await (await this.repos.lang(lang)).listCaptures(profileId)).filter((c) => c.status === 'inbox');
  }

  async capturedUnits(profileId: string, lang: string): Promise<UserUnitRow[]> {
    return (await (await this.repos.lang(lang)).listUserUnits(profileId)).filter((u) => u.kind === 'captured');
  }

  /**
   * UI_SPEC §3.10 "add": creates (or extends) a user unit of kind 'captured' with the captured sentence as its
   * first context. The same word captured again from another sentence adds that sentence.
   */
  async addCapture(profileId: string, lang: string, capture: CaptureRow, unitId?: string): Promise<UserUnitRow> {
    const repo = await this.repos.lang(lang);
    const now = this.clock.now().getTime();
    const same = (u: UserUnitRow) => (capture.lemmaKey ? u.lemmaKey === capture.lemmaKey : (u.json as CapturedUnitJson).text.toLocaleLowerCase() === capture.text.toLocaleLowerCase());
    const existing = (await this.capturedUnits(profileId, lang)).find(same);
    const ctx = capture.context ? [{ text: capture.context, ...(capture.sourceRef ? { sourceRef: capture.sourceRef } : {}), ts: capture.ts }] : [];
    let row: UserUnitRow;
    if (existing) {
      const j = existing.json as CapturedUnitJson;
      const contexts = [...j.contexts, ...ctx.filter((c) => !j.contexts.some((x) => x.text === c.text))];
      row = { ...existing, json: { ...j, contexts }, updatedAt: now };
    } else {
      const json: CapturedUnitJson = { text: capture.text, ...(unitId ? { unitId } : {}), contexts: ctx };
      row = { id: uuidv7(this.clock, this.rng), profileId, kind: 'captured', ...(capture.lemmaKey ? { lemmaKey: capture.lemmaKey } : {}), json, createdAt: now, updatedAt: now };
    }
    await repo.putUserUnit(row);
    await repo.putCapture({ ...capture, status: 'added' });
    return row;
  }

  async dismissCapture(lang: string, capture: CaptureRow): Promise<void> {
    await (await this.repos.lang(lang)).putCapture({ ...capture, status: 'dismissed' });
  }

  /**
   * Dictation result as evidence (ADR-0042): one exposure event (L facet, weight 0.15, no rating, never
   * mastery-eligible) per unit the text was written for. Floor passages have no units and log nothing.
   */
  async dictationExposure(a: { profileId: string; lang: string; text: ReaderText; correct: boolean; response: string; rtMs: number }): Promise<number> {
    if (a.text.source !== 'context' || a.text.unitIds.length === 0) return 0;
    const repo = await this.repos.lang(a.lang);
    const deviceId = await this.deviceId();
    for (const unitId of a.text.unitIds) {
      const ev = evidenceOnlyEvent({ kind: 'exposure', clock: this.clock, rng: this.rng, profileId: a.profileId, lang: a.lang, deviceId, sessionId: `dictation:${a.text.id}`, unitId, facet: 'L', contextId: a.text.id, taskType: 'dictation', correct: a.correct, response: a.response, rtMs: a.rtMs });
      await repo.recordReview({ ...ev, taskFormat: 'typedSentence' }, []);
    }
    this.cache.clear();
    return a.text.unitIds.length;
  }
}
