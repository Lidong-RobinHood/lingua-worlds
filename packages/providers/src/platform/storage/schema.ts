// DATA_MODEL §2 and §3, schema versions (core 1, lang 4). Never edit a released version block; add version 2 (DATA_MODEL §5.1).
// Shared origin (ADR-0035): every database name starts with `lingua-worlds:`.
export const DB_PREFIX = 'lingua-worlds:';
export const CORE_DB_NAME = `${DB_PREFIX}core`;
export const langDbName = (lang: string): string => `${DB_PREFIX}lang-${lang}`;

export const CORE_STORES: Record<number, Record<string, string>> = {
  1: {
    meta: 'key',
    profiles: 'id, updatedAt',
    profileLangs: '[profileId+lang], profileId, lang, updatedAt',
    settings: '[profileId+key], profileId, updatedAt',
    providerConfigs: '[profileId+kind+task], profileId, updatedAt',
    secrets: '[profileId+providerId], profileId',
    deviceKeys: 'id',
    sessions: 'id, profileId, [profileId+startedAt], dayKey',
    minutesLedger: '[profileId+dayKey+lang+strand+skill+mode], [profileId+dayKey], [profileId+lang]',
    collectibles: 'id, [profileId+world], [profileId+earnedAt]',
    quests: 'id, [profileId+weekKey], status',
    storyProgress: '[profileId+seasonId], profileId, updatedAt',
    calendarSeen: '[profileId+eventId+year], profileId',
    packsInstalled: '[lang+shardId], lang',
    requestLog: '++seq, ts, providerId',
    appErrors: '++seq, ts',
    backupsMeta: 'id, ts',
  },
};

// v2 (ADR-0059 one app language): no index changes; the upgrade in db.ts folds the profile's former gloss-language
// list (`supportLangs`) into `uiLang` (the first gloss language becomes the app language) and drops the list.
CORE_STORES[2] = { ...CORE_STORES[1]! };

export const LANG_STORES: Record<number, Record<string, string>> = {
  1: {
    c_meta: 'key',
    c_units: 'id, kind, difficulty, clusterId, variantGroupId, lemmaKey, register',
    c_contexts: 'id, *unitIds, register, heldOut',
    c_texts: 'id, kind, difficulty, seriesId',
    c_dict: 'id, *forms, lemmaKey',
    c_culture: 'id, kind, *strandIds, *calendarEventIds',
    c_calendar: 'id',
    c_media: 'id, kind, difficulty',
    c_transfer: 'id, sourceLang, kind, *unitIds, *clusterIds',
    cards: '[profileId+unitId+facet], [profileId+due], [profileId+status], [profileId+facet], unitId, updatedAt',
    reviewLog: 'id, [profileId+ts], [profileId+unitId+facet], sessionId, kind, dayKey',
    learnerCells: '[profileId+cellKey], profileId',
    knowledge: '[profileId+unitId+skill], [profileId+inferred]',
    mastery: '[profileId+unitId+facet], [profileId+masteredAt], [profileId+lastAuditAt]',
    audits: 'id, [profileId+weekKey], unitId',
    errorBank: 'id, [profileId+category], [profileId+tag], unitId, updatedAt',
    contextsSeen: '[profileId+unitId+contextId], [profileId+unitId]',
    mnemonics: 'id, [profileId+unitId], status, updatedAt',
    userUnits: 'id, profileId, kind, lemmaKey, updatedAt',
    captures: 'id, [profileId+status], ts',
    watchItems: 'id, profileId, platform, updatedAt',
    inputLog: 'id, [profileId+dayKey], kind',
    conversations: 'id, [profileId+ts]',
    writings: 'id, [profileId+ts]',
    recordings: 'id, [profileId+ts], unitId',
    probeState: '[profileId+cellKey]',
    plateauState: '[profileId+skill]',
    seen: '[profileId+contentId], profileId',
    hiddenItems: 'id, [profileId+targetType], ts',
    fsrsParams: '[profileId+group]',
    transferBeliefs: '[profileId+sourceLang+property], profileId',
    dialogueWaves: '[profileId+textId], [profileId+wave2DueAt]',
    challenges: 'id, [profileId+scopeKey], ts',
    vocabTests: 'id, [profileId+ts]',
  },
};
// v2 (M4, ALGORITHMS §17): audits gain [profileId+status] so open ("scheduled") audits of earlier weeks can be
// closed without scanning every week. Stores not listed keep their v1 definition (Dexie carries them over).
LANG_STORES[2] = {
  ...LANG_STORES[1]!,
  audits: 'id, [profileId+weekKey], [profileId+status], unitId',
};
// v3 (ADR-0056 Journey shell): passport stamps, journal pages and the optional voice note of a page. New stores only;
// no existing row changes.
LANG_STORES[3] = {
  ...LANG_STORES[2]!,
  stamps: 'id, [profileId+ts], [profileId+placeId]',
  journal: 'id, [profileId+ts], placeId',
  journalVoice: 'entryId, profileId, updatedAt',
};

// v4 (ADR-0058 Library corner): articles the learner's own AI wrote on a tap ("Fetch new articles"). New store only;
// no existing row changes.
LANG_STORES[4] = {
  ...LANG_STORES[3]!,
  cornerArticles: 'id, [profileId+ts]',
};

export const CORE_DB_VERSION = Math.max(...Object.keys(CORE_STORES).map(Number));
export const LANG_DB_VERSION = Math.max(...Object.keys(LANG_STORES).map(Number));

/** Primary-key field names of a store spec, e.g. "[profileId+lang], …" → ["profileId", "lang"]. */
export function primaryKeyFields(spec: string): string[] {
  const pk = spec.split(',')[0]!.trim().replace(/^\+\+/, '');
  return pk.startsWith('[') ? pk.slice(1, -1).split('+') : [pk];
}
