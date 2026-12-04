// ADR-0055 on the ES pack: the microphone works with nothing set up (record → play back → self-check, nothing
// graded, nothing sent), Settings says which route this device takes and offers the on-device model, and — when
// the model has been fetched (`pnpm speech:fetch`) — the on-device recogniser really runs in the page (CSP, worker,
// WASM) and shows what it heard next to the model line. Chromium's fake microphone plays a pack clip.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { dump, onboard, openMore, trackForeignRequests } from './helpers';
import { axe } from './aiHelpers';

// "¿Quién escribe una postal sin poner su nombre?" (ES story hook, pre-rendered pack clip) as the microphone input
const CLIP = fileURLToPath(new URL('../../../packages/packs/es/audio/7abf8ad5c152b282e81bca6aaa24934a.m4a', import.meta.url));
const MODEL = fileURLToPath(new URL('../../../packs-dist/speech/whisper-base-q8/model.json', import.meta.url));
const WAV = join(tmpdir(), 'lw-e2e-speech', 'hook.wav');
let spoken = false;
try {
  mkdirSync(join(tmpdir(), 'lw-e2e-speech'), { recursive: true });
  if (!existsSync(WAV)) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', CLIP, '-af', 'adelay=700,apad=pad_dur=1', '-ar', '48000', '-ac', '1', WAV]);
  spoken = true;
} catch {
  // no ffmpeg: Chromium's own fake microphone (a beep) is used; the transcript assertion is skipped
}

test.use({
  permissions: ['microphone'],
  launchOptions: { args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', ...(spoken ? [`--use-file-for-fake-audio-capture=${WAV}`] : [])] },
});
test.skip(({ browserName }) => browserName !== 'chromium', 'fake microphone flags are Chromium-only');

async function openSpeakingScene(page: Page) {
  await page.goto('./#/');
  await openMore(page);
  await page.getByTestId('home-story').click();
  await page.getByTestId('story-chapter').first().getByRole('button').click();
  await page.getByRole('button', { name: 'Speaking scene' }).first().click();
  return page.getByTestId('story-speaking').getByTestId('speak-box');
}

test('nothing set up: record, play back, self-check — no request leaves, nothing graded (ES)', async ({ page }) => {
  const foreign = trackForeignRequests(page);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'A1' }] });
  const box = await openSpeakingScene(page);
  await expect(box).toHaveAttribute('data-route', 'selfCheck');
  await expect(box).toContainText('record yourself, then listen and compare');
  await axe(page);

  await box.getByRole('button', { name: /Speak/ }).click();
  await expect(box).toHaveAttribute('data-phase', 'listening');
  await expect(box.getByRole('img', { name: 'Microphone level' })).toBeVisible();
  await page.waitForTimeout(1200);
  await box.getByRole('button', { name: /Stop/ }).click();

  const self = box.getByTestId('speak-self');
  await expect(self).toBeVisible();
  await self.getByRole('button', { name: /Play my recording/ }).click();
  await axe(page);
  await self.getByRole('button', { name: /Sounded like it/ }).click();
  await expect(self).toContainText('nothing is graded');
  // the buttons are comfortable to tap (UI_SPEC §1: 44 px)
  for (const b of await self.getByRole('button').all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await self.getByRole('button', { name: /Try again/ }).click();
  await expect(box).toHaveAttribute('data-phase', 'listening');
  await box.getByRole('button', { name: /Stop/ }).click();

  expect(foreign).toEqual([]);
  expect(await dump(page, 'lingua-worlds:lang-es', 'events')).toHaveLength(0);
  expect(await dump(page, 'lingua-worlds:core', 'requestLog')).toHaveLength(0);
});

test('Settings: says the route, offers the on-device model; a site without the model says so plainly', async ({ page }) => {
  await page.route(/\/packs\/speech\//, (r) => r.fulfill({ status: 404, body: 'not found' }));
  const foreign = trackForeignRequests(page);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'A1' }] });
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Set up AI & speech' }).click();
  await expect(page.getByTestId('speech-route')).toHaveAttribute('data-route', 'selfCheck');
  const card = page.getByTestId('provider-whisper-local');
  await expect(card.getByRole('heading', { name: 'On-device speech recognition' })).toBeVisible();
  const download = card.getByRole('button', { name: /^Download speech model, about \d+ MB, works offline$/ });
  await expect(download).toBeVisible();
  await axe(page);
  await download.click();
  await expect(card).toContainText('The speech model is not on the site yet.');
  await expect(page.getByTestId('speech-route')).toHaveAttribute('data-route', 'selfCheck');
  await axe(page);
  expect(foreign).toEqual([]);
});

test('on-device model: download on tap from our own site, then recognised in the page, shown next to the model line', async ({ page }) => {
  test.skip(!existsSync(MODEL), 'run `pnpm speech:fetch` first (the model is not committed)');
  test.setTimeout(240_000);
  const foreign = trackForeignRequests(page);
  const blocked: string[] = [];
  page.on('console', (m) => {
    if (/Content Security Policy/i.test(m.text())) blocked.push(m.text());
  });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'A1' }] });
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Set up AI & speech' }).click();
  const card = page.getByTestId('provider-whisper-local');
  await card.getByRole('button', { name: /^Download speech model/ }).click();
  await expect(card).toContainText('The speech model is on this device', { timeout: 120_000 });
  await expect(page.getByTestId('speech-route')).toHaveAttribute('data-route', 'onDevice');
  await axe(page);

  const box = await openSpeakingScene(page);
  await expect(box).toHaveAttribute('data-route', 'onDevice');
  await expect(box).toContainText('Nothing is sent anywhere');
  await box.getByRole('button', { name: /Speak/ }).click();
  await expect(box).toHaveAttribute('data-phase', 'listening');
  await page.waitForTimeout(4500);
  const t0 = Date.now();
  await box.getByRole('button', { name: /Stop/ }).click();
  const result = box.getByTestId('speak-result');
  await expect(result).toBeVisible({ timeout: 120_000 });
  console.log(`on-device recognition took ${Date.now() - t0} ms (first run, includes loading the model)`);
  if (spoken) {
    await expect(result).toContainText(/postal/i);
    // it is not the model line: the difference is marked (amber) and explained; nothing is called a score
    await expect(result.locator('mark.speak-diff').first()).toBeVisible();
    await expect(result).toContainText('this is not a pronunciation score');
  }
  await axe(page);
  // second attempt: the model is already in memory
  await box.getByRole('button', { name: /Try again/ }).click();
  await expect(box).toHaveAttribute('data-phase', 'listening');
  await page.waitForTimeout(4500);
  const t1 = Date.now();
  await box.getByRole('button', { name: /Stop/ }).click();
  await expect(result).toBeVisible({ timeout: 120_000 });
  console.log(`on-device recognition took ${Date.now() - t1} ms (model in memory)`);

  expect(blocked).toEqual([]);
  expect(foreign).toEqual([]);
  expect(await dump(page, 'lingua-worlds:lang-es', 'events')).toHaveLength(0);
});
