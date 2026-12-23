// ROADMAP M5 / TEST_PLAN E15 extended: Settings → AI. Every provider origin is mocked (page.route); no real call.
// Asserts: nothing reaches a provider before enable + key + consent + a button; every call is in the network log;
// no plaintext key in IndexedDB, localStorage or the export; lock on page hide; "forgot passphrase" resets.
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { onboard } from './helpers';
import { axe, completion, mockProviders, setupKey, storesContain } from './aiHelpers';

const KEY = 'sk-PLAINTEXT-mistral-4242';

test('Settings → AI: passphrase, key, consent, test connection, network log, lock, forgot passphrase', async ({ page }) => {
  const calls = await mockProviders(page, () => completion('pong'));
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Set up AI & speech' }).click();
  await page.getByRole('heading', { name: 'AI & speech providers', level: 1 }).waitFor();
  await axe(page);

  // pre-filled suggestion, badges, terms not yet checked, Gemini region note, OpenRouter needs a model
  await expect(page.getByTestId('provider-mistral').getByLabel('Use Mistral')).toBeChecked();
  await expect(page.getByTestId('provider-groq').getByLabel('Use Groq')).toBeChecked();
  await expect(page.getByTestId('provider-gemini').getByLabel('Use Gemini')).not.toBeChecked();
  await expect(page.getByTestId('provider-openrouter').getByLabel('Use OpenRouter')).not.toBeChecked();
  await expect(page.getByTestId('provider-mistral').getByText('Terms checked on: not yet checked')).toBeVisible();
  await expect(page.getByTestId('provider-mistral').getByText(/may use your text to improve their models: unknown/)).toBeVisible();
  await expect(page.getByTestId('region-gemini')).toContainText('only paid use');
  await expect(page.getByTestId('provider-openrouter').getByText('Model (required)')).toBeVisible();
  await expect(page.getByTestId('provider-mistral').getByText('Set a passphrase above before adding a key.')).toBeVisible();
  await expect(page.getByTestId('provider-mistral').getByRole('button', { name: 'Test connection' })).toBeDisabled();

  await setupKey(page, 'mistral', KEY);
  expect(calls).toEqual([]); // saving a key sends nothing
  expect(await storesContain(page, KEY)).toBe(false);

  // Test connection: consent sheet first, still no call
  await page.getByTestId('provider-mistral').getByRole('button', { name: 'Test connection' }).click();
  const sheet = page.getByTestId('consent-sheet');
  await expect(sheet.getByRole('heading', { name: 'Before the first request to Mistral' })).toBeVisible();
  await expect(sheet.getByText(/your text and the exercise/)).toBeVisible();
  await axe(page);
  expect(calls).toEqual([]);
  await sheet.getByRole('button', { name: 'Allow and continue' }).click();
  await expect(page.getByTestId('provider-mistral').getByText('Connection works.')).toBeVisible();
  expect(calls).toHaveLength(1);
  expect(calls[0]!.url).toBe('https://api.mistral.ai/v1/chat/completions');
  expect(calls[0]!.auth).toBe(`Bearer ${KEY}`);
  expect(calls[0]!.body).not.toContain(KEY);

  // second test: no sheet again
  await page.getByTestId('provider-mistral').getByRole('button', { name: 'Test connection' }).click();
  await expect.poll(() => calls.length).toBe(2);
  await expect(sheet).toHaveCount(0);

  // network log lists both calls, without the key
  await page.getByRole('button', { name: 'Open the network log' }).click();
  await page.getByRole('heading', { name: 'Network log' }).waitFor();
  const rows = page.getByTestId('netlog').locator('tbody tr');
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toContainText('Mistral');
  await expect(rows.first()).toContainText('test connection');
  await expect(rows.first()).toContainText('https://api.mistral.ai');
  await expect(page.getByTestId('netlog')).not.toContainText(KEY);
  await axe(page);
  await page.getByRole('button', { name: 'Back', exact: true }).click();

  // export carries no key and no secrets table
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export a backup file' }).click();
  const exported = readFileSync((await (await download).path())!, 'utf8');
  expect(exported).not.toContain(KEY);
  expect(exported).not.toContain('"secrets"');
  expect(await storesContain(page, KEY)).toBe(false);

  // lock on page hide → the next test asks for the passphrase first
  await page.getByRole('button', { name: 'Set up AI & speech' }).click();
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  await page.getByTestId('provider-mistral').getByRole('button', { name: 'Test connection' }).click();
  await expect(page.getByText('Unlock your keys first.')).toBeVisible();
  expect(calls).toHaveLength(2);
  const unlock = page.getByTestId('unlock-prompt');
  await unlock.getByLabel('Passphrase').fill('wrong one');
  await unlock.getByRole('button', { name: 'Unlock' }).click();
  await expect(unlock.getByText('That passphrase did not match. Try again.')).toBeVisible();
  await axe(page);
  await unlock.getByLabel('Passphrase').fill('correct horse battery');
  await unlock.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.getByText('Keys unlocked.')).toBeVisible();

  // forgot passphrase: lock, then reset deletes the vault and the key
  await page.getByRole('button', { name: 'Lock now' }).click();
  await page.getByTestId('unlock-prompt').getByRole('button', { name: 'Forgot passphrase?' }).click();
  await page.getByRole('button', { name: 'Delete keys and passphrase' }).click();
  await expect(page.getByTestId('passphrase-setup')).toBeVisible();
  await expect(page.getByTestId('provider-mistral').getByText('Set a passphrase above before adding a key.')).toBeVisible();
  const secrets = await page.evaluate(
    () =>
      new Promise<number>((res) => {
        const r = indexedDB.open('lingua-worlds:core');
        r.onsuccess = () => {
          const q = r.result.transaction('secrets').objectStore('secrets').count();
          q.onsuccess = () => res(q.result);
        };
      }),
  );
  expect(secrets).toBe(0);
  expect(calls).toHaveLength(2);
});

test('E15 (M5): with AI unused, Settings → AI and the network log make no request', async ({ page }) => {
  const calls = await mockProviders(page, () => completion('x'));
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: /Network log/ }).click();
  await page.getByRole('heading', { name: 'Network log' }).waitFor();
  await expect(page.getByText('No network requests were made.')).toBeVisible();
  await axe(page);
  expect(calls).toEqual([]);
});
