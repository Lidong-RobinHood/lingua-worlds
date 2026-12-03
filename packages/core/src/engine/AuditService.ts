// ALGORITHMS §17 weekly audit sampling. Pure functions: the caller loads mastery/audit rows, passes them in,
// and persists what comes back. Mastery effects are recomputed with MasteryService (append-only evidence).
import {
  AUDIT_AGE_DAYS,
  AUDIT_FRESH_CONTEXT_DAYS,
  AUDIT_MAX,
  AUDIT_MIN,
  AUDIT_PER_SESSION,
  AUDIT_RATE_WEEKS,
  AUDIT_SHARE,
  FALSE_FRIEND_AUDIT_WEIGHT,
} from '../config/defaults';
import type { FacetCode, Mode, PickerContext, SpokenRoute } from '../model/enums';
import type { ReviewEvent } from '../model/events';
import type { ContentContextRow, ContextSeenRow } from '../model/rows';
import type { Rng } from '../ports/platform';
import { isHeldOutFor, rotateContext, type RotationInput } from './ContextRotator';
import { foldMastery, type FacetMastery } from './MasteryService';

const DAY = 86_400_000;

export type AuditStatus = 'scheduled' | 'passed' | 'failed' | 'skipped';
/** DATA_MODEL §3.2 `audits` row (lang-<id>). */
export interface AuditRow {
  id: string;
  profileId: string;
  weekKey: string;
  unitId: string;
  facet: FacetCode;
  status: AuditStatus;
  eventId?: string;
  scheduledAt: number;
}

/** The audit counters of a DATA_MODEL `mastery` row (`lastAuditAt`, `auditPasses`, `auditFails`). */
export interface AuditStats {
  lastAuditAt?: number;
  auditPasses: number;
  auditFails: number;
}

/** A mastered facet that may be audited this week. */
export interface AuditCandidate {
  unitId: string;
  facet: FacetCode;
  unitKind: string;
  masteredAt: number;
  lastAuditAt?: number;
  auditPasses: number;
}

/** Picker contexts that are always audio-led: no audits, no "Why?" probes there. */
const AUDIO_CONTEXTS: ReadonlySet<PickerContext> = new Set(['transit-audio', 'walk', 'gym', 'car']);

/** Screen mode in a screen picker context (audits §17, "Why?" probes §19). */
export function isScreenContext(gate: { mode: Mode; context?: PickerContext }): boolean {
  return gate.mode === 'screen' && !(gate.context && AUDIO_CONTEXTS.has(gate.context));
}

/** §17 n: all mastered facets when fewer than AUDIT_MIN, else clamp(round(AUDIT_SHARE · M), AUDIT_MIN, AUDIT_MAX). */
export function auditCount(mastered: number): number {
  if (mastered < AUDIT_MIN) return mastered;
  return Math.min(AUDIT_MAX, Math.max(AUDIT_MIN, Math.round(AUDIT_SHARE * mastered)));
}

/**
 * Mastered facets (masteredAt set, incl. "needs refresh"; revoked ones have no masteredAt) with their audit counters.
 * `states` keys are "unitId|facet" (foldMastery); `stats` uses the same keys.
 */
export function auditCandidates(
  states: ReadonlyMap<string, FacetMastery>,
  stats: ReadonlyMap<string, AuditStats>,
  unitKindOf: (unitId: string) => string | undefined,
): AuditCandidate[] {
  const out: AuditCandidate[] = [];
  for (const [key, m] of states) {
    if (m.masteredAt === undefined) continue;
    const sep = key.lastIndexOf('|');
    const unitId = key.slice(0, sep);
    const kind = unitKindOf(unitId);
    if (kind === undefined) continue;
    const st = stats.get(key);
    out.push({
      unitId,
      facet: key.slice(sep + 1) as FacetCode,
      unitKind: kind,
      masteredAt: m.masteredAt,
      auditPasses: st?.auditPasses ?? 0,
      ...(st?.lastAuditAt !== undefined ? { lastAuditAt: st.lastAuditAt } : {}),
    });
  }
  return out;
}

const keyOf = (c: { unitId: string; facet: string }) => `${c.unitId}|${c.facet}`;
const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** Largest-remainder apportionment of n over the strata sizes: proportional and summing to exactly n. */
function apportion(sizes: readonly number[], n: number): number[] {
  const total = sizes.reduce((a, b) => a + b, 0);
  if (total === 0) return sizes.map(() => 0);
  const quotas = sizes.map((s) => (n * s) / total);
  const k = quotas.map(Math.floor);
  let left = n - k.reduce((a, b) => a + b, 0);
  const order = quotas.map((q, i) => ({ i, r: q - Math.floor(q) })).sort((a, b) => b.r - a.r || a.i - b.i);
  for (const { i } of order) {
    if (left <= 0) break;
    if (k[i]! < sizes[i]!) {
      k[i]!++;
      left--;
    }
  }
  return k;
}

/** Weighted sampling without replacement (sequential roulette over the injected Rng). */
function sampleWeighted<T>(items: readonly T[], k: number, weight: (t: T) => number, rng: Rng): T[] {
  const pool = items.map((t) => ({ t, w: Math.max(0, weight(t)) }));
  const out: T[] = [];
  while (out.length < k && pool.length > 0) {
    const total = pool.reduce((a, p) => a + p.w, 0);
    let idx = pool.length - 1;
    if (total > 0) {
      let r = rng.next() * total;
      for (let i = 0; i < pool.length; i++) {
        r -= pool[i]!.w;
        if (r < 0) {
          idx = i;
          break;
        }
      }
    } else idx = Math.floor(rng.next() * pool.length);
    out.push(pool[idx]!.t);
    pool.splice(idx, 1);
  }
  return out;
}

export interface ScheduleWeekInput {
  profileId: string;
  weekKey: string;
  /** audit rows already stored for this pack (any week). */
  existing: readonly AuditRow[];
  candidates: readonly AuditCandidate[];
  now: number;
  rng: Rng;
  /** TransferEngine.isInterferenceItem (§23.5); weight × FALSE_FRIEND_AUDIT_WEIGHT when true. */
  isInterferenceItem: (unitId: string) => boolean;
}

/** §17: the audit rows to insert for `weekKey` (none when the week already has audits). Deterministic for a seed. */
export function scheduleWeek(i: ScheduleWeekInput): AuditRow[] {
  if (i.existing.some((a) => a.weekKey === i.weekKey)) return [];
  const M = [...i.candidates].sort((a, b) => cmp(keyOf(a), keyOf(b)));
  const n = auditCount(M.length);
  if (n === 0) return [];
  const strata = new Map<string, AuditCandidate[]>();
  for (const m of M) strata.set(m.unitKind, [...(strata.get(m.unitKind) ?? []), m]);
  const kinds = [...strata.keys()].sort(cmp);
  const ks = apportion(kinds.map((k) => strata.get(k)!.length), n);
  const weight = (m: AuditCandidate) =>
    (1 + Math.max(0, i.now - (m.lastAuditAt ?? m.masteredAt)) / DAY / AUDIT_AGE_DAYS) *
    (1 + 1 / (1 + m.auditPasses)) *
    (i.isInterferenceItem(m.unitId) ? FALSE_FRIEND_AUDIT_WEIGHT : 1);
  const rows: AuditRow[] = [];
  kinds.forEach((kind, idx) => {
    for (const m of sampleWeighted(strata.get(kind)!, ks[idx]!, weight, i.rng)) {
      rows.push({ id: `${i.profileId}:${i.weekKey}:${m.unitId}:${m.facet}`, profileId: i.profileId, weekKey: i.weekKey, unitId: m.unitId, facet: m.facet, status: 'scheduled', scheduledAt: i.now });
    }
  });
  return rows;
}

export interface AuditItem {
  auditId: string;
  unitId: string;
  facet: FacetCode;
  /** context selection via pickAuditContext (rotateContext purpose 'audit'). */
  purpose: 'audit';
  /** audits are never labelled as such on screen. */
  showLabel: false;
  /** S facet only: the routes an audit may use (§17 spoken track). */
  spokenRoutes?: SpokenRoute[];
}

/** §17: up to `max` scheduled audits of the week for a screen session; none in audio contexts. */
export function forSession(i: {
  audits: readonly AuditRow[];
  weekKey: string;
  gate: { mode: Mode; context: PickerContext };
  sttCheckPassed: boolean;
  max?: number;
}): AuditItem[] {
  if (!isScreenContext(i.gate)) return [];
  const max = i.max ?? AUDIT_PER_SESSION;
  return i.audits
    .filter((a) => a.weekKey === i.weekKey && a.status === 'scheduled')
    .sort((a, b) => a.scheduledAt - b.scheduledAt || cmp(a.id, b.id))
    .slice(0, Math.max(0, max))
    .map((a) => ({
      auditId: a.id,
      unitId: a.unitId,
      facet: a.facet,
      purpose: 'audit' as const,
      showLabel: false as const,
      ...(a.facet === 'S' ? { spokenRoutes: (i.sttCheckPassed ? ['typedConfirm', 'selfCompare', 'stt'] : ['typedConfirm', 'selfCompare']) as SpokenRoute[] } : {}),
    }));
}

/**
 * §17 audit context: a held-out context when the unit has one; otherwise a borrowed or rotation context not shown in
 * the last AUDIT_FRESH_CONTEXT_DAYS. `heldOut` is what the audit event records.
 */
export function pickAuditContext(i: Omit<RotationInput, 'purpose'> & { now: number }): { context: ContentContextRow; heldOut: boolean } | null {
  const held = rotateContext({ ...i, purpose: 'audit' });
  if (held) return { context: held, heldOut: true };
  const cutoff = i.now - AUDIT_FRESH_CONTEXT_DAYS * DAY;
  const recent = new Set(i.seen.filter((s: ContextSeenRow) => s.lastShownAt > cutoff).map((s) => s.contextId));
  const fresh = i.contexts.filter((c) => !isHeldOutFor(c, i.unit.id) && !recent.has(c.id));
  const ctx = rotateContext({ ...i, contexts: fresh, purpose: 'practice' });
  return ctx ? { context: ctx, heldOut: false } : null;
}

/**
 * §17 onAuditEvent: pass → auditPasses++, lastAuditAt = ts; fail → mastery revoked (MasteryService fold, also from
 * "needs refresh"). FSRS applies the event's derived rating normally (not here). `facetEvents` = this facet's log
 * before the audit event.
 */
export function onAuditEvent(i: {
  audit: AuditRow;
  stats: AuditStats;
  event: ReviewEvent;
  facetEvents: readonly ReviewEvent[];
  dayOf: (ts: number) => string;
}): { audit: AuditRow; stats: AuditStats; mastery: FacetMastery } {
  const e = i.event;
  if (e.kind !== 'audit') throw new Error('onAuditEvent: event kind must be audit');
  if (e.correct === undefined) throw new Error('onAuditEvent: audit event must be graded');
  const key = `${i.audit.unitId}|${i.audit.facet}`;
  const mastery = foldMastery([...i.facetEvents, e], i.dayOf).get(key) ?? { recalls: [], usedHeldOutIds: [] };
  if (e.correct) {
    return { audit: { ...i.audit, status: 'passed', eventId: e.id }, stats: { ...i.stats, auditPasses: i.stats.auditPasses + 1, lastAuditAt: e.ts }, mastery };
  }
  return { audit: { ...i.audit, status: 'failed', eventId: e.id }, stats: { ...i.stats, auditFails: i.stats.auditFails + 1 }, mastery };
}

/** §17 week end: still-scheduled audits of earlier weeks become `skipped` (no penalty). Returns the changed rows. */
export function closeWeek(audits: readonly AuditRow[], currentWeekKey: string): AuditRow[] {
  return audits.filter((a) => a.status === 'scheduled' && a.weekKey < currentWeekKey).map((a) => ({ ...a, status: 'skipped' as const }));
}

/** §17 honest-mastery rate over the last AUDIT_RATE_WEEKS ISO weeks (incl. the current one); shown with n. */
export function honestMasteryRate(audits: readonly AuditRow[], currentWeekKey: string, weeks = AUDIT_RATE_WEEKS): { rate: number | null; passes: number; fails: number; n: number } {
  const keys = new Set(weekKeysBack(currentWeekKey, weeks));
  let passes = 0;
  let fails = 0;
  for (const a of audits) {
    if (!keys.has(a.weekKey)) continue;
    if (a.status === 'passed') passes++;
    else if (a.status === 'failed') fails++;
  }
  const n = passes + fails;
  return { rate: n > 0 ? passes / n : null, passes, fails, n };
}

// ---- ISO week keys ("YYYY-Www") from local day keys ("YYYY-MM-DD")

function isoWeekOfUtc(t: number): { year: number; week: number } {
  const d = new Date(t);
  const dow = (d.getUTCDay() + 6) % 7; // Monday = 0
  const thursday = t - dow * DAY + 3 * DAY;
  const year = new Date(thursday).getUTCFullYear();
  const week = Math.floor((thursday - Date.UTC(year, 0, 1)) / (7 * DAY)) + 1;
  return { year, week };
}

const fmtWeek = (w: { year: number; week: number }) => `${w.year}-W${String(w.week).padStart(2, '0')}`;

/** ISO 8601 week key of a local day key. */
export function isoWeekKey(dayKey: string): string {
  const [y, m, d] = dayKey.split('-').map(Number) as [number, number, number];
  return fmtWeek(isoWeekOfUtc(Date.UTC(y, m - 1, d)));
}

/** Monday (UTC ms) of an ISO week key. */
function mondayOf(weekKey: string): number {
  const [ys, ws] = weekKey.split('-W') as [string, string];
  const year = Number(ys);
  const jan4 = Date.UTC(year, 0, 4);
  const jan4Dow = (new Date(jan4).getUTCDay() + 6) % 7;
  return jan4 - jan4Dow * DAY + (Number(ws) - 1) * 7 * DAY;
}

/** The `n` ISO week keys ending at `weekKey`, newest first. */
export function weekKeysBack(weekKey: string, n: number): string[] {
  const mon = mondayOf(weekKey);
  return Array.from({ length: Math.max(0, n) }, (_, i) => fmtWeek(isoWeekOfUtc(mon - i * 7 * DAY)));
}
