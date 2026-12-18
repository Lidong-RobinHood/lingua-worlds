// DATA_MODEL §6.1 backup file identity (shared by bundle.ts and the on-demand bundleSchema.ts).
export const BACKUP_FORMAT = 'lingua-worlds-backup';
/** 2 since ADR-0056 (backups can carry the journal tables stamps, journal, journalVoice), 3 since ADR-0058 (the
 *  Library corner's own articles, cornerArticles), so an older app says "made by a newer version" instead of "not a
 *  valid backup". Version 1 and 2 files are still restored. */
export const BACKUP_FORMAT_VERSION = 3;
/** Oldest formatVersion this app can still restore (upgraded in parseBundle). */
export const BACKUP_MIN_FORMAT_VERSION = 1;
