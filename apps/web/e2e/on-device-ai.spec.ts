// ADR-0066 (owner, 9 Dec 2026): on-device AI on by default where the browser has a built-in model, an optional guided
// free cloud key, one switch each. ES pack (golden rule 2), at 839 and 500 px, axe on every new screen state.
// Playwright's Chromium has no built-in model: one test mocks it in the page with an init script; every provider
// origin is mocked (page.route), so no real call ever leaves the test.
import { expect, test, type Page } from '@playwright/test';
import { dump, onboard, tab } from './helpers';
import { axe, completion, mockProviders } from './aiHelpers';

const KEY = 'gsk_PLAINTEXT_free_key_e2e';
const TEXT = 'El sábado fui a la playa y soy muy cansado. Mi amiga esta contenta.';
const span = (s: string): [number, number] => [TEXT.indexOf(s), TEXT.indexOf(s) + s.length];
const FEEDBACK = {
  errors: [{ span: span('esta'), original: 'esta', tag: 'ACC', severity: 'error', correction: 'está', ladder: { prompt: 'Hint: say this word aloud.', metalinguistic: 'Rule: the verb form carries a written accent.', explicit: 'está: verb estar, with a tilde.' } }],
  registerFit: { target: 'casual', detected: 'neutral', fit: 'ok' },
  naturalRewrite: 'El sábado fui a la playa y acabé muy cansado. Mi amiga está contenta.',
  targetUses: [],
  otherNotes: [],
  encouragement: '¡Buen trabajo!',
};

/** A fake built-in model (Chrome's `LanguageModel` shape): downloadable until created once, then available. */
async function mockBuiltInModel(page: Page, reply: unknown) {
  await page.addInitScript((json: string) => {
    const w = window as unknown as { __lm: { creates: number; prompts: number }; LanguageModel: unknown };
    w.__lm = { creates: 0, prompts: 0 };
    let avail = 'downloadable';
    w.LanguageModel = {
      availability: async () => avail,
      create: async (opts?: { monitor?: (t: EventTarget) => void }) => {
        w.__lm.creates++;
        if (opts?.monitor) {
          const t = new EventTarget();
          opts.monitor(t);
          for (const p of [0, 0.5, 1]) t.dispatchEvent(Object.assign(new Event('downloadprogress'), { loaded: p, total: 1 }));
        }
        avail = 'available';
        return {
          prompt: async () => {
            w.__lm.prompts++;
            return json;
          },
          destroy() {},
        };
      },
    };
  }, JSON.stringify(reply));
}
const lm = (page: Page) => page.evaluate(() => (window as unknown as { __lm: { creates: number; prompts: number } }).__lm);

async function toWritingTask(page: Page) {
  await tab(page, 'Practice');
  await page.getByRole('button', { name: 'Write & talk' }).click();
  await page.getByRole('heading', { name: 'Writing coach' }).waitFor();
  await page.getByRole('button', { name: /Escribe a una amiga/ }).click();
  await page.getByLabel('Your text').fill(TEXT);
}
async function toAiSettings(page: Page) {
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Set up AI & speech' }).click();
  await page.getByRole('heading', { name: 'AI & speech providers', level: 1 }).waitFor();
}

for (const width of [839, 500]) {
  test.describe(`at ${width} px`, () => {
    test.use({ viewport: { width, height: 900 } });

    test(`built-in AI absent: the onboarding AI step is skippable, the switch says "not available", features stay offline (${width} px)`, async ({ page }) => {
      test.setTimeout(120_000);
      const calls = await mockProviders(page, () => completion('x'));
      await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] }); // Continue skipped the AI step
      // the step itself (reachable again by its address)
      await page.evaluate(() => (location.hash = '#/onboarding/ai'));
      await page.getByRole('heading', { name: 'AI helpers' }).waitFor();
      const od = page.getByTestId('ai-ondevice');
      await expect(od.getByText('Not available on this device.')).toBeVisible();
      await expect(od.getByRole('switch', { name: 'On-device AI: on' })).toBeDisabled();
      await expect(od.getByRole('switch', { name: 'On-device AI: on' })).not.toBeChecked();
      await expect(page.getByTestId('ai-cloud').getByRole('switch', { name: 'Cloud AI: on' })).toBeDisabled();
      await axe(page);
      // the guided key step explains what is sent and to whom, links to the key page, and can be skipped
      await page.getByRole('button', { name: 'Get a free AI key (2 min)' }).click();
      const guide = page.getByTestId('free-key-guide');
      await expect(guide.getByRole('heading', { name: 'Get a free AI key' })).toBeVisible();
      await expect(guide.getByTestId('free-key-sends')).toContainText('your text and the exercise go to Groq');
      await expect(guide.getByRole('link', { name: 'Open the Groq key page' })).toHaveAttribute('href', 'https://console.groq.com/keys');
      await expect(guide.getByTestId('passphrase-setup')).toBeVisible();
      await axe(page);
      await guide.getByRole('button', { name: 'Not now' }).click();
      await expect(guide).toHaveCount(0);
      await page.getByRole('button', { name: 'Continue' }).click();
      await page.getByRole('heading', { name: 'Ready' }).waitFor();
      await page.getByRole('button', { name: 'Go to home' }).click();
      // Settings shows the same switches
      await toAiSettings(page);
      await expect(page.getByTestId('ai-ondevice').getByText('Not available on this device.')).toBeVisible();
      await axe(page);
      await page.getByRole('button', { name: /Back/ }).click();
      await page.getByRole('button', { name: /Back/ }).click();
      // a feature without any AI keeps its offline path
      await toWritingTask(page);
      await page.getByRole('button', { name: 'Get feedback' }).click();
      await expect(page.getByText(/No text provider is set up/)).toBeVisible();
      expect(calls).toEqual([]);
      expect(await dump(page, 'lingua-worlds:core', 'requestLog')).toEqual([]);
    });

    test(`built-in AI (mocked): a feature asks before the download, then answers on the device; the switch turns it off (${width} px)`, async ({ page }) => {
      test.setTimeout(120_000);
      const calls = await mockProviders(page, () => completion('x'));
      await mockBuiltInModel(page, FEEDBACK);
      await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
      expect(await lm(page)).toEqual({ creates: 0, prompts: 0 }); // nothing at start
      await toWritingTask(page);
      await page.getByRole('button', { name: 'Get feedback' }).click();
      const sheet = page.getByTestId('ondevice-sheet');
      await expect(sheet.getByRole('heading', { name: 'Get on-device AI first?' })).toBeVisible();
      expect((await lm(page)).creates).toBe(0); // asked, not started
      await axe(page);
      await sheet.getByRole('button', { name: 'Get on-device AI' }).click();
      // on-device answered: feedback ladder, no consent sheet, no provider call
      await expect(page.getByRole('heading', { name: 'Step 1 of 3' })).toBeVisible();
      await expect(page.getByTestId('ladder-item')).toHaveText(['Hint: say this word aloud.']);
      await expect(page.getByTestId('consent-sheet')).toHaveCount(0);
      expect((await lm(page)).prompts).toBeGreaterThan(0);
      expect(calls).toEqual([]);
      const log = (await dump(page, 'lingua-worlds:core', 'requestLog')) as { providerId?: string; purpose: string }[];
      expect(log.map((r) => [r.providerId, r.purpose])).toEqual([['on-device-llm', 'on-device AI model download (by the browser)']]);
      await axe(page);
      // Settings: ready, switch on; off → the feature goes back to its offline path
      await page.getByRole('button', { name: /Back/ }).click();
      await page.getByRole('button', { name: /Back/ }).click();
      await tab(page, 'Journal');
      await toAiSettings(page);
      const od = page.getByTestId('ai-ondevice');
      await expect(od.getByText('Ready on this device.')).toBeVisible();
      const sw = od.getByRole('switch', { name: 'On-device AI: on' });
      await expect(sw).toBeChecked();
      await axe(page);
      await sw.click();
      await expect(sw).not.toBeChecked();
      await page.getByRole('button', { name: /Back/ }).click();
      await page.getByRole('button', { name: /Back/ }).click();
      const prompts = (await lm(page)).prompts;
      await toWritingTask(page);
      await page.getByRole('button', { name: 'Get feedback' }).click();
      await expect(page.getByText(/No text provider is set up/)).toBeVisible();
      expect((await lm(page)).prompts).toBe(prompts);
      expect(calls).toEqual([]);
    });

    test(`guided free key in Settings: passphrase, paste, save sends nothing, Test sends one logged request, Cloud AI switch (${width} px)`, async ({ page }) => {
      test.setTimeout(120_000);
      const calls = await mockProviders(page, () => completion('pong'));
      await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
      await toAiSettings(page);
      await page.getByTestId('ai-cloud').getByRole('button', { name: 'Get a free AI key (2 min)' }).click();
      const guide = page.getByTestId('free-key-guide');
      const setup = guide.getByTestId('passphrase-setup');
      await setup.getByLabel('Passphrase', { exact: true }).fill('correct horse battery');
      await setup.getByLabel('Passphrase again').fill('correct horse battery');
      await setup.getByRole('button', { name: 'Set passphrase' }).click();
      await guide.getByLabel('3. Paste your key').fill(KEY);
      await axe(page);
      await guide.getByRole('button', { name: 'Save and allow' }).click();
      await expect(guide.getByText('Key saved. Cloud AI is on.')).toBeVisible();
      expect(calls).toEqual([]); // saving sends nothing
      const cloud = page.getByTestId('ai-cloud').getByRole('switch', { name: 'Cloud AI: on' });
      await expect(cloud).toBeChecked();
      await guide.getByRole('button', { name: 'Test (one tiny request)' }).click();
      await expect(guide.getByText('Connection works.')).toBeVisible();
      expect(calls).toHaveLength(1);
      expect(calls[0]!.url).toBe('https://api.groq.com/openai/v1/chat/completions');
      expect(calls[0]!.body).not.toContain(KEY);
      await axe(page);
      const log = (await dump(page, 'lingua-worlds:core', 'requestLog')) as { providerId?: string; purpose: string; origin: string }[];
      expect(log.map((r) => [r.providerId, r.purpose, r.origin])).toEqual([['groq', 'test connection', 'https://api.groq.com']]);
      expect(JSON.stringify(log)).not.toContain(KEY);
      await cloud.click();
      await expect(cloud).not.toBeChecked();
      expect(calls).toHaveLength(1);
    });
  });
}
