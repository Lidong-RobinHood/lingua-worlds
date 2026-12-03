# ADR-0016 — Episode player strategy: playlist

- Status: accepted (owner approved, 2026-12-03, after the M0 device spike)
- Seed: ARCHITECTURE §10, row 0016
- Evidence: `docs/spike-report.md` (items 7–16, 26, ES proof)

## Context
Commute episodes must keep playing with the screen locked, show chapters on the lock screen, and react to headset and car buttons. iOS allows background audio only from one `<audio>` element started by a tap. The options were: (a) a **playlist** of build-time clips and silence files swapped through one `<audio>` element; (b) one **single long file** per episode, rendered at build time; (c) **client-side rendering** of a single file on the phone (WebCodecs Opus, WAV fallback).

## Decision
`EpisodePlayer.strategy = 'playlist'`.
- One `<audio>` element, started by a user tap, swaps `src` through the episode's clips and silence files (build-time audio only).
- Media Session: metadata per chapter, play/pause, previous = "again" (repeat the chapter), next = skip (exposure); `setPositionState` over the whole episode.
- Timing uses each encoded file's **measured** duration (MP3 padding, `docs/known-pitfalls.md`).
- Preparing an episode downloads all of its files into the episode cache, so it plays offline. The service worker answers `Range` requests with `206`.
- **Fallback (not built now):** a single pre-rendered file per episode (option b), adopted only if a later OS update breaks the playlist on a platform.
- **Parked [P]:** client-side rendering (option c).

## Consequences
- The M2b `EpisodePlanner` emits an ordered list of clip/silence URLs with chapter marks; there is no audio processing on the device.
- On-device checks for the playlist (locked playback, gaps, lock-screen and headset/car buttons) are repeated at every release (TEST_PLAN §9).
- M8 (Capacitor) can replace the adapter with `NativeAudioEpisodePlayer` behind the same port.

## M0 result
Owner's report: playlist playback, locked for 30 min, with lock-screen metadata and controls, headset, car and AirPods buttons, and offline after preparation, passed on the owner's iPhone and Android phone. The Spanish clip playlist (ES proof) passed on both. The detailed measurements were not captured (see the spike report).
