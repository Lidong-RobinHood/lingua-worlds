// ADR-0095: Settings → AI "Download a language model (optional)". The list is collapsed behind one row, says first
// that the built-in partner needs no download, shows each model's size and free space, and nothing leaves the device
// before the learner confirms the sheet. Hugging Face is mocked (page.route): no real request, no real download.
import { expect, test, type Page } from '@playwright/test';
import { onboard } from './helpers';
import { axe, hideBuiltInAi } from './aiHelpers';

const HF = /^https:\/\/([a-z.-]*\.)?(huggingface\.co|hf\.co)\//;

/** A device the test controls: a graphics adapter with 16-bit maths, 8 GB memory, 20 GB free, optionally an iPhone. */
async function fakeDevice(page: Page, o: { ios?: boolean } = {}) {
  await page.addInitScript((ios: boolean) => {
    Object.defineProperty(navigator, 'gpu', { configurable: true, value: { requestAdapter: async () => ({ features: new Set(['shader-f16']), limits: { maxBufferSize: 4e9, maxStorageBufferBindingSize: 4e9 } }) } });
    Object.defineProperty(navigator, 'deviceMemory', { configurable: true, value: 8 });
    if (ios) Object.defineProperty(navigator, 'userAgent', { configurable: true, value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148' });
    navigator.storage.estimate = async () => ({ quota: 21e9, usage: 1e9 });
  }, !!o.ios);
}

async function openList(page: Page) {
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Set up AI & speech' }).click();
  await page.getByRole('heading', { name: 'AI & speech providers', level: 1 }).waitFor();
  const fold = page.getByTestId('local-models');
  await expect(fold).toBeVisible();
  return fold;
}

test('the list is collapsed, calm and sends nothing before the tap', async ({ page }) => {
  const hf: string[] = [];
  await hideBuiltInAi(page);
  await fakeDevice(page);
  await page.route(HF, async (route) => {
    hf.push(route.request().url());
    await route.fulfill({ status: 200, body: 'not the real file' });
  });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  const fold = await openList(page);

  // collapsed behind one row; the first line says the built-in partner needs no download
  await expect(fold.getByText('Download a language model (optional)')).toBeVisible();
  await expect(fold.getByTestId('lm-first')).not.toBeVisible();
  await fold.getByText('Download a language model (optional)').click();
  await expect(fold.getByTestId('lm-first')).toContainText('built-in partner needs no download');
  await expect(fold.getByTestId('lm-first')).toContainText('recommended');

  // best first, each with size, free space, languages, one plain line and a state
  const rows = fold.locator('li[data-testid^="lm-"]');
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText('Qwen3.5 2B');
  await expect(rows.nth(1)).toContainText('Qwen3 1.7B');
  await expect(rows.nth(2)).toContainText('Qwen3.5 0.8B');
  await expect(rows.nth(2)).toContainText('basic chat only');
  for (let i = 0; i < 3; i++) {
    await expect(rows.nth(i)).toContainText(/Takes [\d]+ MB on this device/);
    await expect(rows.nth(i)).toContainText('Free now: 20000 MB');
    await expect(rows.nth(i)).toContainText('Not downloaded');
    await expect(rows.nth(i)).toContainText('Tried in:');
    await expect(rows.nth(i).getByRole('button', { name: 'Download' })).toBeVisible();
    await expect(rows.nth(i).getByRole('button', { name: 'Remove' })).toHaveCount(0); // nothing on the device yet
  }
  await axe(page);
  expect(hf).toEqual([]);

  // the sheet says what, from whom, how big, Wi-Fi, nothing sent, removable; still nothing requested
  await rows.nth(0).getByRole('button', { name: 'Download' }).click();
  const sheet = page.getByTestId('lm-sheet');
  await expect(sheet.getByRole('heading', { name: 'Download Qwen3.5 2B?' })).toBeVisible();
  await expect(sheet).toContainText('Hugging Face (huggingface.co)');
  await expect(sheet).toContainText('Licence: Apache-2.0');
  await expect(sheet).toContainText('Wi-Fi is advised');
  await expect(sheet).toContainText('Nothing you write is sent');
  await expect(sheet).toContainText('remove it at any time');
  await expect(sheet.getByRole('button', { name: /Download \d+ MB/ })).toBeVisible();
  await axe(page);
  expect(hf).toEqual([]);
  await sheet.getByRole('button', { name: 'Not now' }).click();
  await expect(sheet).toHaveCount(0);
  expect(hf).toEqual([]);
  // no cache bucket was created by looking at the list
  expect(await page.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith('lingua-worlds-llm')))).toEqual([]);
});

test('confirming the sheet makes exactly the first request; a damaged file is rejected and not kept', async ({ page }) => {
  const hf: { url: string; referer: string }[] = [];
  await hideBuiltInAi(page);
  await fakeDevice(page);
  await page.route(HF, async (route) => {
    const r = route.request();
    hf.push({ url: r.url(), referer: (await r.allHeaders())['referer'] ?? '' });
    await route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, body: 'not the real file' });
  });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  const fold = await openList(page);
  await fold.getByText('Download a language model (optional)').click();
  const row = fold.getByTestId('lm-qwen3_5-0_8b');
  await row.getByRole('button', { name: 'Download' }).click();
  expect(hf).toEqual([]);
  await page.getByTestId('lm-sheet').getByRole('button', { name: /Download \d+ MB/ }).click();
  await expect(row.getByText('A file was damaged and was not kept. Try again.')).toBeVisible();
  expect(hf).toHaveLength(1); // stops at the first bad file
  expect(hf[0]!.url).toMatch(/^https:\/\/huggingface\.co\/onnx-community\/Qwen3\.5-0\.8B-ONNX\/resolve\/[0-9a-f]{40}\/config\.json$/);
  expect(hf[0]!.referer).toBe(''); // nothing from the learner rides along
  await expect(row).toContainText('Not downloaded');
  await expect(row.getByRole('button', { name: 'Remove' })).toHaveCount(0);
  // the request is in the network log
  await page.getByRole('button', { name: 'Back' }).click().catch(() => undefined);
  const stored = await page.evaluate(async () => {
    const keys = await caches.keys();
    const out: string[] = [];
    for (const k of keys.filter((x) => x.startsWith('lingua-worlds-llm'))) out.push(...(await (await caches.open(k)).keys()).map((r) => r.url));
    return out;
  });
  expect(stored).toEqual([]); // the damaged file was not kept
});

test('an iPhone sees calm "not possible" rows and the built-in partner as the way', async ({ page }) => {
  await hideBuiltInAi(page);
  await fakeDevice(page, { ios: true });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  const fold = await openList(page);
  await fold.getByText('Download a language model (optional)').click();
  const rows = fold.locator('li[data-testid^="lm-"]');
  await expect(rows).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    await expect(rows.nth(i)).toContainText('Not possible on this device');
    await expect(rows.nth(i)).toContainText('iPhone and iPad close apps that use this much memory.');
    await expect(rows.nth(i)).toContainText('The built-in partner works without a download.');
    await expect(rows.nth(i).getByRole('button', { name: 'Download' })).toHaveCount(0);
  }
  await axe(page);
});

test('the switches say what they are, not their state, and have a 44 px tap area', async ({ page }) => {
  await hideBuiltInAi(page);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await openList(page);
  const cloud = page.getByTestId('ai-cloud').getByRole('switch', { name: 'Cloud AI' });
  await expect(cloud).toBeVisible();
  await expect(page.getByTestId('ai-cloud').getByText('Cloud AI: on')).toHaveCount(0);
  const box = await page.getByTestId('ai-cloud').locator('label.ai-switch').boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  const use = await page.getByTestId('provider-mistral').locator('label.ai-switch').boundingBox();
  expect(use!.height).toBeGreaterThanOrEqual(44);
  // the data-use badge shows once per provider that is switched on (Mistral and Groq by default), not for the others
  await expect(page.getByTestId('provider-mistral').getByText(/may use your text to improve their models/)).toHaveCount(1);
  await expect(page.getByTestId('provider-gemini').getByText(/may use your text to improve their models/)).toHaveCount(0);
  await expect(page.getByTestId('provider-openrouter').getByText(/may use your text to improve their models/)).toHaveCount(0);
  // once per provider: the badge count equals the number of providers switched on (two for answers, one for speech)
  await expect(page.getByText(/may use your text to improve their models/)).toHaveCount(3);
});
