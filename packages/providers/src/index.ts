export * from './platform/storage/schema';
export * from './platform/storage/db';
export * from './platform/storage/DexieCoreRepo';
export * from './platform/storage/DexieLangRepo';
export * from './platform/storage/DexieRepos';
export * from './platform/http/FetchHttp';
export * from './platform/crypto/sha256';
export * from './platform/clock/SystemClock';
export * from './platform/packstore/BundledPackStore';
export * from './platform/web/WebFilePort';
export * from './platform/web/WebStoragePersistence';
export * from './platform/web/hashNav';
export * from './platform/web/deleteAllData';
export * from './platform/web/locale';
export * from './platform/web/WebClipPlayer';
export * from './platform/web/sharedAudio';
export * from './platform/web/WebEpisodePlayer';
export * from './platform/web/WebRecorder';
export * from './platform/web/recordingMime';
export * from './platform/web/appearance';
export * from './platform/web/WebSfx';
export * from './platform/web/WebExternalLinks';
// BrowserTTS is loaded on demand through '@lw/providers/tts' (initial JS budget, UI_SPEC §10)
export * from './platform/web/deviceState';
// M5: the cloud adapters and the key vault are the separate entry '@lw/providers/cloud' (loaded on first use, ADR-0103)
export * from './platform/native/detect';
export * from './platform/web/webPage';
