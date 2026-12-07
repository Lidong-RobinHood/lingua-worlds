// ADR-0056 Journey shell — the service behind the Journal: award a stamp and write the journal page when a session
// at a place is finished; read the passport and the journal; keep, play back and remove the optional voice note.
// It writes ONLY the journey tables: no review event, no card, no mastery row (golden rule 6 is untouched).
import type { BlobLike } from '../ports/binary';
import type { Clock } from '../ports/platform';
import type { Repos } from '../ports/repositories';
import { journalId, makeStamp, passport, verifiedLine, voiceNoteAllowed, type OutputAttempt, type PassportPlace } from './Journey';
import type { JournalEntryRow, JournalVoiceRow, StampRow } from './types';

export interface VisitInput {
  profileId: string;
  lang: string;
  placeId: string;
  sessionId: string;
  /** The session's production answers as they were checked, in order. */
  attempts: readonly OutputAttempt[];
  minutes: number;
  recalled: number;
  fresh: number;
}

export interface VisitResult {
  stamp: StampRow;
  entry: JournalEntryRow;
  /** False when this session's stamp was already there (the finish screen was shown again). */
  added: boolean;
  /** True when this is the first stamp ever for the place. */
  firstVisit: boolean;
}

export interface JournalPage extends JournalEntryRow {
  hasVoice: boolean;
}

export class JourneyService {
  constructor(
    private readonly repos: Repos,
    private readonly clock: Clock,
  ) {}

  /** A session at a place was finished: the stamp and the journal page are written once (same session = no change). */
  async finishVisit(i: VisitInput): Promise<VisitResult> {
    const repo = await this.repos.lang(i.lang);
    const now = this.clock.now();
    const base = { profileId: i.profileId, placeId: i.placeId, sessionId: i.sessionId, ts: now.getTime(), dayKey: this.clock.localDayKey(now) };
    const v = verifiedLine(i.attempts);
    const entry: JournalEntryRow = { id: journalId(i.profileId, i.sessionId), ...base, ...(v ? { line: v.line, lineFormat: v.format } : {}), minutes: i.minutes, recalled: i.recalled, fresh: i.fresh };
    const before = await repo.listStamps(i.profileId);
    const stamp = makeStamp(base);
    const { added } = await repo.recordVisit(stamp, entry);
    if (added) return { stamp, entry, added, firstVisit: !before.some((s) => s.placeId === i.placeId) };
    // already stamped: hand back what is stored (a stamp or page is never rewritten)
    const kept = before.find((s) => s.id === stamp.id) ?? stamp;
    const page = (await repo.listJournal(i.profileId)).find((e) => e.id === entry.id) ?? entry;
    return { stamp: kept, entry: page, added, firstVisit: !before.some((s) => s.placeId === i.placeId && s.id !== stamp.id) };
  }

  async stamps(profileId: string, lang: string): Promise<{ stamps: StampRow[]; places: PassportPlace[] }> {
    const stamps = await (await this.repos.lang(lang)).listStamps(profileId);
    return { stamps, places: passport(stamps) };
  }

  /** Journal pages, newest first. */
  async journal(profileId: string, lang: string, limit = 50): Promise<JournalPage[]> {
    const repo = await this.repos.lang(lang);
    const [entries, voiced] = await Promise.all([repo.listJournal(profileId), repo.listJournalVoiceIds(profileId)]);
    const has = new Set(voiced);
    return entries
      .sort((a, b) => b.ts - a.ts)
      .slice(0, limit)
      .map((e) => ({ ...e, hasVoice: has.has(e.id) }));
  }

  /** Keeps a voice note for one entry (the learner chose to); false when it is too long or too large to keep. */
  async saveVoice(i: { profileId: string; lang: string; entryId: string; audio: BlobLike; durMs: number }): Promise<boolean> {
    if (!voiceNoteAllowed({ bytes: i.audio.size, durMs: i.durMs })) return false;
    const data = await i.audio.arrayBuffer();
    const row: JournalVoiceRow = { entryId: i.entryId, profileId: i.profileId, mime: i.audio.type, durMs: i.durMs, bytes: data.byteLength, data, updatedAt: this.clock.now().getTime() };
    await (await this.repos.lang(i.lang)).putJournalVoice(row);
    return true;
  }

  /** The stored note (undefined when there is none or it was removed). */
  async voice(lang: string, entryId: string): Promise<JournalVoiceRow | undefined> {
    const row = await (await this.repos.lang(lang)).getJournalVoice(entryId);
    return row && !row.deletedAt && row.data ? row : undefined;
  }

  /** Removes the audio; a small marker stays so a restored backup does not bring the note back. */
  async removeVoice(i: { profileId: string; lang: string; entryId: string }): Promise<void> {
    const now = this.clock.now().getTime();
    await (await this.repos.lang(i.lang)).putJournalVoice({ entryId: i.entryId, profileId: i.profileId, mime: '', durMs: 0, bytes: 0, updatedAt: now, deletedAt: now });
  }
}
