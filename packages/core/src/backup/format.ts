// DATA_MODEL §6.1 backup file identity (shared by bundle.ts and the on-demand bundleSchema.ts).
export const BACKUP_FORMAT = 'lingua-worlds-backup';
/** 2 since ADR-0056 (backups can carry the journal tables stamps, journal, journalVoice), so an older app
 *  says "made by a newer version" instead of "not a valid backup". Version 1 files are still restored. */
export const BACKUP_FORMAT_VERSION = 2;
/** Oldest formatVersion this app can still restore (upgraded in parseBundle). */
export const BACKUP_MIN_FORMAT_VERSION = 1;
