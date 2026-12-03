import { getJSON, setJSON } from '../store';
import { Log, autoRow, button, card, el, errText, manualRow } from '../ui';

interface Clip {
  id: string;
  text: string;
  duration: number;
  wavDuration: number;
}
interface Manifest {
  clips: Clip[];
  silences: { id: string; duration: number }[];
  single: { id: string; duration: number };
}
interface Entry {
  url: string;
  chapter: number; // index into clips
  duration: number;
}
type Strategy = 'playlist' | 'single';
type Format = 'mp3' | 'm4a';

interface Stats {
  strategy: Strategy;
  format: Format;
  minutes: number;
  startedAt: string;
  playedSec: number;
  hiddenSec: number;
  hiddenRunSec: number;
  longestHiddenRunSec: number;
  gaps: number;
  gapMaxMs: number;
  gapSumMs: number;
  gapsOver250: number;
  systemPauses: number;
  playRejections: number;
  errors: number;
  stalls: number;
}

const EPISODE_CACHE = 'lingua-worlds:spike:episode';

let manifest: Manifest | undefined;
async function getManifest(): Promise<Manifest> {
  manifest ??= (await (await fetch('./audio/manifest.json')).json()) as Manifest;
  return manifest;
}

/** Playlist: per chapter [clip, 1 s, clip, 3 s], cycled to the target length. Clip URLs are unique per
 *  occurrence (?n=) so preparation cost resembles a real episode where most clips differ. */
function buildPlaylist(m: Manifest, minutes: number, fmt: Format): Entry[] {
  const sil = (ms: number): Entry => {
    const s = m.silences.find((x) => x.id === `sil_${ms}`)!;
    return { url: `./audio/${s.id}.${fmt}`, chapter: -1, duration: s.duration };
  };
  const out: Entry[] = [];
  let total = 0;
  let n = 0;
  while (total < minutes * 60) {
    m.clips.forEach((c, i) => {
      for (const part of [0, 1]) {
        out.push({ url: `./audio/${c.id}.${fmt}?n=${n++}`, chapter: i, duration: c.duration });
        const s = sil(part === 0 ? 1000 : 3000);
        out.push({ ...s, chapter: i });
        total += c.duration + s.duration;
      }
    });
  }
  return out;
}

/** Chapter start times inside single_30min.mp3 (same pattern, exact WAV lengths). */
function singleChapterStarts(m: Manifest): { t: number; chapter: number }[] {
  const starts: { t: number; chapter: number }[] = [];
  let t = 0;
  while (t < m.single.duration) {
    m.clips.forEach((c, i) => {
      starts.push({ t, chapter: i });
      t += 2 * c.wavDuration + 4;
    });
  }
  return starts.filter((s) => s.t < m.single.duration);
}

function newStats(strategy: Strategy, format: Format, minutes: number): Stats {
  return {
    strategy, format, minutes,
    startedAt: new Date().toISOString(),
    playedSec: 0, hiddenSec: 0, hiddenRunSec: 0, longestHiddenRunSec: 0,
    gaps: 0, gapMaxMs: 0, gapSumMs: 0, gapsOver250: 0,
    systemPauses: 0, playRejections: 0, errors: 0, stalls: 0,
  };
}

function fmtStats(s: Stats): string {
  const mean = s.gaps ? Math.round(s.gapSumMs / s.gaps) : 0;
  return `${s.strategy}/${s.format} ${s.minutes}min · played ${Math.round(s.playedSec / 60)} min, ` +
    `locked/hidden ${Math.round(s.hiddenSec / 60)} min (longest run ${Math.round(s.longestHiddenRunSec / 60)} min) · ` +
    `gaps n=${s.gaps} mean ${mean} ms max ${Math.round(s.gapMaxMs)} ms (>250 ms: ${s.gapsOver250}) · ` +
    `system pauses ${s.systemPauses}, play() rejected ${s.playRejections}, stalls ${s.stalls}, errors ${s.errors}`;
}

export function audioCard(): void {
  const body = card(
    'audio',
    '3 · Background audio & lock-screen controls (Spanish clips)',
    'Use earphones. Choose settings, tap Start, then lock the screen. The page counts how long audio keeps playing while locked and measures the pauses between clips. Previous = "again" (repeat the chapter), next = skip.',
  );
  const audio = document.getElementById('player') as HTMLAudioElement;
  const log = new Log(body, 'audio.log');

  // Settings
  const sel = (label: string, opts: [string, string][], key: string): HTMLSelectElement => {
    const s = el('select', { 'aria-label': label });
    for (const [v, t] of opts) s.append(el('option', { value: v }, t));
    s.value = getJSON(`audio.${key}`, opts[0]![0]);
    s.addEventListener('change', () => setJSON(`audio.${key}`, s.value));
    body.insertBefore(el('label', { class: 'field' }, `${label} `, s), log.box);
    return s;
  };
  const strategySel = sel('Strategy', [['playlist', 'Playlist (clip by clip)'], ['single', 'Single 30-min file']], 'strategy');
  const formatSel = sel('Format', [['mp3', 'MP3'], ['m4a', 'AAC (.m4a)']], 'format');
  const minutesSel = sel('Length', [['15', '15 min'], ['30', '30 min'], ['45', '45 min']], 'minutes');
  const buttonsSel = sel('Lock-screen buttons', [['track', 'previous / next track'], ['seek', '−10 s / +10 s seek']], 'buttons');

  const nowPlaying = el('p', { class: 'now' }, 'Not playing.');
  const statsView = el('p', { class: 'hint' });
  body.insertBefore(nowPlaying, log.box);
  body.insertBefore(statsView, log.box);

  // State
  let entries: Entry[] = [];
  let idx = 0;
  let starts: { t: number; chapter: number }[] = [];
  let strategy: Strategy = 'playlist';
  let stats: Stats = getJSON<Stats | null>('audio.stats', null) ?? newStats('playlist', 'mp3', 15);
  let endedAt: number | null = null;
  let userPaused = false;
  let lastTime = 0;
  let lastSave = 0;
  let chapter = -1;
  let elapsedBefore = 0; // playlist: seconds of entries before idx
  statsView.textContent = `Last run: ${fmtStats(stats)}`;

  const rowLocked = autoRow(body, 'audio.locked', 'Plays locked (longest locked run, current settings)');
  const rowGaps = autoRow(body, 'audio.gaps', 'Gaps between clips (measured)');

  const save = (force = false): void => {
    const now = Date.now();
    if (!force && now - lastSave < 5000) return;
    lastSave = now;
    setJSON('audio.stats', stats);
    statsView.textContent = fmtStats(stats);
  };
  const report = (): void => {
    const label = `${stats.strategy}/${stats.format}`;
    rowLocked(stats.longestHiddenRunSec >= 1800 ? 'pass' : 'info',
      `${label}: longest locked run ${Math.round(stats.longestHiddenRunSec / 60)} min (target 30)`);
    if (stats.strategy === 'playlist' && stats.gaps > 0)
      rowGaps('info', `${label}: mean ${Math.round(stats.gapSumMs / stats.gaps)} ms, max ${Math.round(stats.gapMaxMs)} ms, >250 ms ${stats.gapsOver250}/${stats.gaps}`);
  };

  const ms = navigator.mediaSession as MediaSession | undefined;
  const setMeta = (ch: number): void => {
    if (ch === chapter || !manifest) return;
    chapter = ch;
    const clip = manifest.clips[ch];
    if (!clip) return;
    nowPlaying.textContent = `Chapter ${ch + 1}/${manifest.clips.length}: ${clip.text}`;
    nowPlaying.lang = 'es';
    if (!ms) return;
    try {
      ms.metadata = new MediaMetadata({
        title: clip.text,
        artist: `Chapter ${ch + 1} · Lingua Worlds spike`,
        album: `ES episode ${stats.minutes} min (${strategy})`,
        artwork: [
          { src: new URL('./icon-192.png', location.href).href, sizes: '192x192', type: 'image/png' },
          { src: new URL('./icon-512.png', location.href).href, sizes: '512x512', type: 'image/png' },
        ],
      });
    } catch (e) {
      log.add(`metadata error ${errText(e)}`);
    }
  };
  const position = (): number => (strategy === 'playlist' ? elapsedBefore + audio.currentTime : audio.currentTime);
  const totalDuration = (): number =>
    strategy === 'playlist' ? entries.reduce((a, e) => a + e.duration, 0) : manifest?.single.duration ?? 0;
  const updatePosition = (): void => {
    if (!ms?.setPositionState) return;
    try {
      const d = totalDuration();
      if (d > 0) ms.setPositionState({ duration: d, position: Math.min(position(), d), playbackRate: 1 });
    } catch {
      /* some browsers reject during src swaps */
    }
  };

  const play = (why: string): void => {
    audio.play().catch((e: unknown) => {
      stats.playRejections++;
      log.add(`play() rejected (${why}, hidden=${document.hidden}): ${errText(e)}`);
      save(true);
    });
  };
  const loadEntry = (i: number): void => {
    idx = i;
    elapsedBefore = entries.slice(0, i).reduce((a, e) => a + e.duration, 0);
    audio.src = entries[i]!.url;
    setMeta(entries[i]!.chapter);
    play(`entry ${i}`);
  };

  // Chapter navigation (previous = "again", next = skip)
  const again = (src: string): void => {
    log.add(`AGAIN (previous) from ${src}`);
    if (strategy === 'playlist') {
      // first entry of the current chapter occurrence
      let i = idx;
      while (i > 0 && entries[i - 1]!.chapter === entries[idx]!.chapter) i--;
      loadEntry(i);
    } else {
      const t = audio.currentTime;
      const cur = [...starts].reverse().find((s) => s.t <= t);
      audio.currentTime = cur ? cur.t : 0;
    }
  };
  const skip = (src: string): void => {
    log.add(`SKIP (next) from ${src}`);
    if (strategy === 'playlist') {
      let i = idx;
      while (i < entries.length - 1 && entries[i]!.chapter === entries[idx]!.chapter) i++;
      if (i < entries.length) loadEntry(i);
    } else {
      const t = audio.currentTime;
      const nxt = starts.find((s) => s.t > t + 0.2);
      if (nxt) audio.currentTime = nxt.t;
    }
  };

  const bindSession = (): void => {
    if (!ms) {
      log.add('Media Session API missing');
      return;
    }
    const set = (action: MediaSessionAction, fn: MediaSessionActionHandler | null): void => {
      try {
        ms.setActionHandler(action, fn);
      } catch {
        log.add(`action ${action} not supported`);
      }
    };
    set('play', () => {
      log.add('session: play');
      userPaused = false;
      play('session play');
    });
    set('pause', () => {
      log.add('session: pause');
      userPaused = true;
      audio.pause();
    });
    set('stop', () => {
      log.add('session: stop');
      userPaused = true;
      audio.pause();
    });
    if (buttonsSel.value === 'track') {
      set('seekbackward', null);
      set('seekforward', null);
      set('previoustrack', () => again('lock screen / headset'));
      set('nexttrack', () => skip('lock screen / headset'));
    } else {
      set('previoustrack', null);
      set('nexttrack', null);
      set('seekbackward', (d) => {
        log.add('session: seekbackward');
        audio.currentTime = Math.max(0, audio.currentTime - (d.seekOffset ?? 10));
      });
      set('seekforward', (d) => {
        log.add('session: seekforward');
        audio.currentTime += d.seekOffset ?? 10;
      });
    }
    set('seekto', (d) => {
      log.add(`session: seekto ${Math.round(d.seekTime ?? 0)} s`);
      if (strategy === 'single' && d.seekTime !== undefined) audio.currentTime = d.seekTime;
    });
  };

  // Audio element events
  audio.addEventListener('ended', () => {
    if (strategy !== 'playlist') {
      log.add('single file ended');
      return;
    }
    endedAt = performance.now();
    if (idx + 1 < entries.length) loadEntry(idx + 1);
    else {
      log.add('episode finished');
      report();
      save(true);
    }
  });
  audio.addEventListener('playing', () => {
    if (endedAt !== null) {
      const gap = performance.now() - endedAt;
      endedAt = null;
      stats.gaps++;
      stats.gapSumMs += gap;
      stats.gapMaxMs = Math.max(stats.gapMaxMs, gap);
      if (gap > 250) stats.gapsOver250++;
    }
  });
  audio.addEventListener('pause', () => {
    if (audio.ended) return;
    if (!userPaused) {
      stats.systemPauses++;
      log.add(`paused by system (hidden=${document.hidden})`);
    }
    stats.hiddenRunSec = 0;
    save(true);
  });
  audio.addEventListener('play', () => log.add(`play (hidden=${document.hidden})`));
  audio.addEventListener('stalled', () => {
    stats.stalls++;
    log.add('stalled');
  });
  audio.addEventListener('waiting', () => log.add('waiting (buffering)'));
  audio.addEventListener('error', () => {
    stats.errors++;
    log.add(`error ${audio.error?.code ?? '?'} ${audio.error?.message ?? ''} src=${audio.src}`);
    save(true);
  });
  audio.addEventListener('timeupdate', () => {
    const t = audio.currentTime;
    const dt = t - lastTime;
    lastTime = t;
    if (dt > 0 && dt < 2) {
      stats.playedSec += dt;
      if (document.hidden) {
        stats.hiddenSec += dt;
        stats.hiddenRunSec += dt;
        stats.longestHiddenRunSec = Math.max(stats.longestHiddenRunSec, stats.hiddenRunSec);
      }
    }
    if (strategy === 'single') {
      const cur = [...starts].reverse().find((s) => s.t <= t);
      if (cur) setMeta(cur.chapter);
    }
    updatePosition();
    save();
  });
  audio.addEventListener('loadedmetadata', () => {
    lastTime = audio.currentTime;
  });
  document.addEventListener('visibilitychange', () => {
    log.add(document.hidden ? 'page hidden (locked / switched away)' : 'page visible');
    if (!document.hidden) {
      stats.hiddenRunSec = 0;
      report();
      save(true);
    }
  });

  const start = async (): Promise<void> => {
    try {
      const m = await getManifest();
      strategy = strategySel.value as Strategy;
      const fmt = formatSel.value as Format;
      const minutes = strategy === 'single' ? 30 : Number(minutesSel.value);
      stats = newStats(strategy, fmt, minutes);
      userPaused = false;
      chapter = -1;
      bindSession();
      if (strategy === 'playlist') {
        entries = buildPlaylist(m, minutes, fmt);
        log.add(`start playlist ${fmt} ${minutes} min, ${entries.length} entries`);
        loadEntry(0);
      } else {
        entries = [];
        starts = singleChapterStarts(m);
        log.add(`start single file (mp3, 30 min), ${starts.length} chapters`);
        audio.src = `./audio/${m.single.id}.mp3`;
        setMeta(0);
        play('single start');
      }
      save(true);
    } catch (e) {
      log.add(`start failed: ${errText(e)}`);
    }
  };

  body.insertBefore(
    el(
      'div',
      { class: 'btns' },
      button('▶ Start episode', start, 'primary'),
      button('Pause', () => {
        userPaused = true;
        audio.pause();
      }),
      button('Resume', () => {
        userPaused = false;
        play('resume button');
      }),
      button('Again (previous)', () => again('on-screen')),
      button('Skip (next)', () => skip('on-screen')),
      button('Save result', () => {
        report();
        save(true);
      }),
    ),
    log.box,
  );

  // Preparation time (download + cache every playlist entry), 15/30/45 min.
  const prepRow = autoRow(body, 'audio.prep', 'Episode preparation time (15/30/45 min)');
  const prep = async (): Promise<void> => {
    try {
      const m = await getManifest();
      const fmt = formatSel.value as Format;
      const parts: string[] = [];
      await caches.delete(EPISODE_CACHE);
      for (const minutes of [15, 30, 45]) {
        const list = buildPlaylist(m, minutes, fmt);
        const urls = [...new Set(list.map((e) => e.url))];
        const cache = await caches.open(EPISODE_CACHE);
        const t0 = performance.now();
        let bytes = 0;
        for (const u of urls) {
          const res = await fetch(u, { cache: 'no-store' });
          bytes += Number(res.headers.get('content-length') ?? 0) || (await res.clone().blob()).size;
          await cache.put(u, res);
        }
        const secs = ((performance.now() - t0) / 1000).toFixed(1);
        parts.push(`${minutes} min: ${urls.length} files, ${(bytes / 1024 / 1024).toFixed(1)} MB, ${secs} s`);
        log.add(`prepared ${parts.at(-1)}`);
      }
      const mem = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
      if (mem) parts.push(`JS heap ${(mem.usedJSHeapSize / 1024 / 1024).toFixed(0)} MB`);
      prepRow('info', `${fmt}: ${parts.join('; ')}`);
    } catch (e) {
      prepRow('fail', errText(e));
    }
  };
  body.append(
    el('p', { class: 'hint' }, 'Preparation downloads every file of a 15, 30 and 45-minute episode into the offline cache (about 15 MB in total). Use Wi-Fi. A prepared episode should also play in airplane mode.'),
    el('div', { class: 'btns' }, button('Measure preparation', prep)),
  );

  // Owner observations
  const checks: [string, string, string][] = [
    ['audio.locked-manual', 'Playlist plays 30 min locked', 'Start a 30-min playlist, lock the phone, keep listening. Pass if it kept playing to the end without you unlocking.'],
    ['audio.gaps-audible', 'Gaps between clips sound natural', 'Pass if the pauses between clips sound like intended silence, not like clicks, stutters or cut-off words.'],
    ['audio.interrupt', 'Interruption (call, Siri, notification) and resume', 'While playing locked, trigger a notification, Siri or a call. Pass if audio ducks/pauses and continues (or resumes with one tap on the lock screen). Note what happened.'],
    ['audio.single', 'Single file plays 30 min locked (only if playlist failed)', 'Choose "Single 30-min file" and repeat the locked test. Mark n/a if the playlist passed and you skip this.'],
    ['ms.metadata', 'Lock screen shows title and chapter', 'Pass if the lock screen shows the Spanish sentence as title, "Chapter N" and the icon.'],
    ['ms.playpause', 'Lock screen play/pause works', 'Pass if pause and play from the lock screen work.'],
    ['ms.nextprev', 'Lock screen next/previous work', 'With "previous / next track" buttons: pass if previous repeats the chapter and next skips to the next one (log shows AGAIN/SKIP).'],
    ['ms.bt-headset', 'Bluetooth headset buttons', 'Play/pause and next/previous from a Bluetooth headset. Note which presses arrived (see log).'],
    ['ms.car', 'Car head unit over Bluetooth', 'In the car: does the display show title/chapter, and do the steering-wheel or head-unit buttons work? Note which.'],
    ['ms.airpods', 'AirPods double / triple tap (iPhone)', 'Double tap = next, triple tap = previous by default. Note what the log shows. n/a on Android without AirPods.'],
    ['es.proof', 'ES proof: Spanish playlist plays locked with lock-screen controls', 'Pass when a Spanish playlist played with the screen locked and lock-screen play/pause and next/previous worked.'],
  ];
  for (const [id, label, hint] of checks) manualRow(body, id, label, hint);
}
