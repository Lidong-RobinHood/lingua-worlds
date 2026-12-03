// Composition root (ARCHITECTURE §5): the only place that knows the concrete packs and providers.
import { BackupService, SchedulerService, SeedRunner, MAX_INTERVAL_DAYS, ENABLE_FUZZ, ENABLE_SHORT_TERM } from '@lw/core';
import type { ClipPlayer, Clock, FilePort, Rng, Sha256Hex, StoragePersistence } from '@lw/core';
import type { DexieRepos } from '@lw/providers';
import * as es from '@lw/pack-es';
import * as fr from '@lw/pack-fr';
import * as ja from '@lw/pack-ja';
import credits from '../../../../CREDITS.md?raw';
import { CATALOGS, UI_LANGS } from '../i18n';
import type { PackEntry, Services } from '../state/services';

const PACK_MODULES = [ja, fr, es];

function packEntry(mod: typeof ja): PackEntry {
  return {
    pack: mod.pack,
    contentVersion: mod.contentVersion,
    async loadContent() {
      const get = async (path: string) => {
        const m = (await mod.seedFiles[path]!()) as { default?: unknown[] } | unknown[];
        return (Array.isArray(m) ? m : (m.default ?? [])) as unknown[];
      };
      return { units: await get('seed/units.json'), contexts: await get('seed/contexts.json') };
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
  persistence: StoragePersistence;
  deviceUiLangs: string[];
  deleteAll(): Promise<void>;
  reload(): void;
  savePref(key: string, value: string): void;
  updateReady: Services['updateReady'];
}

export function compose(p: PlatformDeps): Services {
  const sched = new SchedulerService({ maxIntervalDays: MAX_INTERVAL_DAYS, fuzz: ENABLE_FUZZ, shortTerm: ENABLE_SHORT_TERM });
  return {
    appVersion: __APP_VERSION__,
    repos: p.repos,
    clock: p.clock,
    rng: p.rng,
    sha: p.sha,
    files: p.files,
    clips: p.clips,
    persistence: p.persistence,
    runner: new SeedRunner(p.repos, sched, p.clock, p.rng),
    backup: new BackupService(p.repos, sched, p.sha, p.clock, __APP_VERSION__),
    packs: PACK_MODULES.map(packEntry),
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
