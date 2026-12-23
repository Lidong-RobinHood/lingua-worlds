// TEST_PLAN E9 (ES pack): writing coach with a mocked LLM provider — consent sheet the first time, ladder steps,
// errors into the error bank, request-log entry. Plus the offline self-review path with no provider (no request).
import { expect, test, type Page } from '@playwright/test';
import { dump, onboard, tab, openPracticeMore } from './helpers';
import { axe, completion, mockProviders, setupKey } from './aiHelpers';

const TEXT = 'El sábado fui a la playa y soy muy cansado. Mi amiga esta contenta.';
const span = (s: string): [number, number] => [TEXT.indexOf(s), TEXT.indexOf(s) + s.length];
const FEEDBACK = {
  errors: [
    { span: span('soy muy cansado'), original: 'soy muy cansado', tag: 'SER-ESTAR', severity: 'error', correction: 'estaba muy cansado', ladder: { prompt: 'Hint: look at this verb again.', metalinguistic: 'Rule: a temporary state in the past takes estar.', explicit: 'estaba muy cansado: temporary state → estar, imperfect.' } },
    { span: span('esta'), original: 'esta', tag: 'ACC', severity: 'error', correction: 'está', ladder: { prompt: 'Hint: say this word aloud.', metalinguistic: 'Rule: the verb form carries a written accent.', explicit: 'está: verb estar, with a tilde.' } },
  ],
  registerFit: { target: 'casual', detected: 'neutral', fit: 'ok' },
  naturalRewrite: 'El sábado fui a la playa y acabé muy cansado. Mi amiga está contenta.',
  targetUses: [{ unitId: 'es.gram.ES019', used: false, correct: false }],
  otherNotes: [],
  encouragement: '¡Buen trabajo!',
};

async function toWritingTask(page: Page) {
  await tab(page, 'Practice');
  await openPracticeMore(page);
  await page.getByRole('button', { name: 'Write & talk' }).click();
  await page.getByRole('heading', { name: 'Writing coach' }).waitFor();
  await page.getByRole('button', { name: /Escribe a una amiga/ }).click();
  await page.getByLabel('Your text').fill(TEXT);
}

test('writing coach without a provider: offline self-review, nothing sent', async ({ page }) => {
  const calls = await mockProviders(page, () => completion(FEEDBACK));
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await toWritingTask(page);
  await axe(page);
  await page.getByRole('button', { name: 'Get feedback' }).click();
  await expect(page.getByText(/No text provider is set up/)).toBeVisible();
  await page.getByRole('button', { name: 'Compare with model answer' }).click();
  await expect(page.getByTestId('self-review').getByText(/El sábado fui al Retiro/)).toBeVisible();
  await axe(page);
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByText('Your text is saved on this device.')).toBeVisible();
  const writings = (await dump(page, 'lingua-worlds:lang-es', 'writings')) as { ladderStep: number; providerIds: string[]; text: string }[];
  expect(writings).toEqual([expect.objectContaining({ ladderStep: 0, providerIds: [], text: TEXT })]);
  expect(calls).toEqual([]);
  expect(await dump(page, 'lingua-worlds:core', 'requestLog')).toEqual([]);
});

test('E9: consent sheet first, ladder steps, errors into the error bank, request-log entry (ES tags)', async ({ page }) => {
  const calls = await mockProviders(page, () => completion(FEEDBACK));
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await setupKey(page, 'mistral', 'sk-mistral-e9');
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await toWritingTask(page);
  expect(calls).toEqual([]);

  await page.getByRole('button', { name: 'Get feedback' }).click();
  await expect(page.getByTestId('consent-sheet')).toBeVisible();
  expect(calls).toEqual([]); // nothing before the learner allows it
  await page.getByRole('button', { name: 'Allow and continue' }).click();

  // step 1: hints only, spans underlined
  await expect(page.getByRole('heading', { name: 'Step 1 of 3' })).toBeVisible();
  expect(calls).toHaveLength(1);
  expect(calls[0]!.body).toContain('<learner_text>');
  expect(calls[0]!.body).toContain('SER-ESTAR');
  expect(calls[0]!.body).toContain('mensaje a una amiga');
  const items = page.getByTestId('ladder-item');
  await expect(items).toHaveText(['Hint: look at this verb again.', 'Hint: say this word aloud.']);
  await expect(page.getByTestId('marked-text').locator('.err')).toHaveCount(2);
  await axe(page);

  // learner fixes the accent → step 2: that one is fixed (strict normaliser), the other shows the rule
  await page.getByLabel('Edit your text').fill(TEXT.replace('esta contenta', 'está contenta'));
  await page.getByRole('button', { name: 'Check my changes' }).click();
  await expect(page.getByRole('heading', { name: 'Step 2 of 3' })).toBeVisible();
  await expect(items.nth(0)).toHaveText('Rule: a temporary state in the past takes estar.');
  await expect(items.nth(1)).toContainText('fixed');
  await expect(page.getByTestId('marked-text').locator('.err')).toHaveCount(1);

  // step 3: explicit correction, natural rewrite and register line
  await page.getByRole('button', { name: 'Show the next step' }).click();
  await expect(page.getByRole('heading', { name: 'Step 3 of 3' })).toBeVisible();
  await expect(items.nth(0)).toHaveText('estaba muy cansado: temporary state → estar, imperfect.');
  await expect(page.getByTestId('rewrite')).toContainText('acabé muy cansado');
  await expect(page.getByTestId('register')).toContainText('Target: casual');
  await axe(page);
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.getByText('2 items added to your practice.')).toBeVisible();
  expect(calls).toHaveLength(1);

  const bank = (await dump(page, 'lingua-worlds:lang-es', 'errorBank')) as { tag: string; category: string; source: string; corrected: string }[];
  expect(bank.map((r) => [r.tag, r.category, r.source]).sort()).toEqual([
    ['ACC', 'ACC', 'writing'],
    ['SER-ESTAR', 'GR', 'writing'],
  ]);
  expect(((await dump(page, 'lingua-worlds:lang-es', 'userUnits')) as { kind: string }[]).map((u) => u.kind)).toEqual(['errorCloze', 'errorCloze']);
  const [w] = (await dump(page, 'lingua-worlds:lang-es', 'writings')) as { ladderStep: number; providerIds: string[] }[];
  expect(w).toEqual(expect.objectContaining({ ladderStep: 3, providerIds: ['mistral'] }));
  const log = (await dump(page, 'lingua-worlds:core', 'requestLog')) as { providerId: string; purpose: string; origin: string }[];
  expect(log).toEqual([expect.objectContaining({ providerId: 'mistral', purpose: 'writing feedback', origin: 'https://api.mistral.ai' })]);
});
