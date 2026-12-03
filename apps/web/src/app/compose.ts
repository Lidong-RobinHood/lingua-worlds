// Composition root (ARCHITECTURE §5): the only place that knows the concrete packs and providers.
import { BackupService, CommuteService, FunService, MockExamService, PlacementService, SchedulerService, SeedRunner, MAX_INTERVAL_DAYS, ENABLE_FUZZ, ENABLE_SHORT_TERM } from '@lw/core';
import type { ClipPlayer, EpisodePlayer, Clock, FloorContent, LanguagePack, FilePort, Rng, Sha256Hex, StoragePersistence } from '@lw/core';
import type { DexieRepos } from '@lw/providers';
import * as es from '@lw/pack-es';
import * as fr from '@lw/pack-fr';
import * as ja from '@lw/pack-ja';
import credits from '../../../../CREDITS.md?raw';
import { CATALOGS, UI_LANGS } from '../i18n';
import type { PackEntry, Services } from '../state/services';

interface PackModule {
  pack: LanguagePack;
  contentVersion: string;
  seedFiles: Record<string, () => Promise<unknown>>;
}
const PACK_MODULES: PackModule[] = [ja, fr, es];

function packEntry(mod: PackModule, clips: ClipPlayer): PackEntry {
  const get = async (path: string) => {
    const m = (await mod.seedFiles[path]!()) as { default?: unknown[] } | unknown[];
    return (Array.isArray(m) ? m : (m.default ?? [])) as unknown[];
  };
  return {
    pack: mod.pack,
    contentVersion: mod.contentVersion,
    async loadContent() {
      return { units: await get('seed/units.json'), contexts: await get('seed/contexts.json') };
    },
    async loadFloor() {
      const lang = mod.pack.manifest.lang;
      const keep = <T extends { audio?: { clipHash: string } }>(xs: T[]): T[] => xs.map(({ audio, ...rest }) => (audio && clips.has(lang, audio.clipHash) ? { ...rest, audio } : rest) as T);
      const [scenes, natural, culture] = await Promise.all([get('floor/scenes.json'), get('floor/natural.json'), get('floor/culture.json')]);
      return { scenes: keep(scenes as FloorContent['scenes']), natural: keep(natural as FloorContent['natural']), culture: keep(culture as FloorContent['culture']) };
    },
  };
}

export interface PlatformDeps {
  repos: DexieRepos;
  clock: Clock;
  rng: Rng;
  sha: Sha256Hex;
  files: FilePort;
  clips: ClipPlayer;
  episodePlayer: EpisodePlayer;
  persistence: StoragePersistence;
  deviceUiLangs: string[];
  deviceRegion(): string | undefined;
  deleteAll(): Promise<void>;
  reload(): void;
  savePref(key: string, value: string): void;
  updateReady: Services['updateReady'];
}

export function compose(p: PlatformDeps): Services {
  const sched = new SchedulerService({ maxIntervalDays: MAX_INTERVAL_DAYS, fuzz: ENABLE_FUZZ, shortTerm: ENABLE_SHORT_TERM });
  const runner = new SeedRunner(p.repos, sched, p.clock, p.rng);
  return {
    appVersion: __APP_VERSION__,
    repos: p.repos,
    clock: p.clock,
    rng: p.rng,
    sha: p.sha,
    files: p.files,
    clips: p.clips,
    persistence: p.persistence,
    runner,
    placement: new PlacementService(p.repos, runner, p.clock, p.rng),
    commute: new CommuteService(p.repos, sched, p.clock, p.rng),
    episodePlayer: p.episodePlayer,
    backup: new BackupService(p.repos, sched, p.sha, p.clock, __APP_VERSION__),
    fun: new FunService(p.repos, p.clock, p.rng),
    mockExam: new MockExamService(p.repos, p.clock, p.rng, () => runner.deviceId()),
    deviceRegion: p.deviceRegion,
    packs: PACK_MODULES.map((m) => packEntry(m, p.clips)),
    catalogs: CATALOGS,
    uiLangs: UI_LANGS,
    deviceUiLangs: p.deviceUiLangs,
    credits,
    deleteAll: p.deleteAll,
    reload: p.reload,
    savePref: p.savePref,
    updateReady: p.updateReady,
  };
}
