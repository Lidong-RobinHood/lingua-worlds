// ROADMAP M5 / TEST_PLAN §8 ES proof: conversation on the ES pack with a mocked provider (Groq) — consent first,
// persona turns, "talking to" chip, "How would a native say that?", report with register lines (tú/vosotros),
// corrections into the error bank, words wanted → capture inbox on confirm; every call in the request log.
import { expect, test } from '@playwright/test';
import { dump, onboard, tab, openPracticeMore } from './helpers';
import { axe, completion, mockProviders, setupKey } from './aiHelpers';

const LINE2 = 'Yo soy libre a las ocho.';
const REPORT = {
  goalReached: 'partly',
  registerReport: {
    overall: { target: 'casual', detected: 'casual', fit: 'good' },
    lines: [{ turn: 1, learnerText: '¿Vosotros queréis ir al cine el sábado?', issue: 'vosotros fits friends in Spain', nativeAlternative: '¿Os apetece ir al cine el sábado?', registerLabel: 'casual' }],
  },
  corrections: [{ span: [3, 12], original: 'soy libre', tag: 'SER-ESTAR', severity: 'error', correction: 'estoy libre', ladder: { prompt: 'Look at the verb.', metalinguistic: 'A temporary state takes estar.', explicit: 'estoy libre: temporary state → estar.' } }],
  targetUses: [{ unitId: 'es.gram.ES017', used: true, correct: true }],
  newWordsWanted: ['quedar'],
  summary: 'Buena conversación: usaste vosotros con naturalidad.',
};

test('conversation (ES): consent, turns, native say, report, error bank, capture, request log', async ({ page }) => {
  const calls = await mockProviders(page, (_url, body) => {
    if (body.includes('You review a practice conversation')) return completion(REPORT);
    if (body.includes('Show how a native speaker')) return completion({ natural: '¿Os apetece ir al cine el sábado?', registerLabel: 'casual', note: 'apetecer sounds more natural among friends' });
    return completion('¡Vale! ¿A qué hora quedamos?');
  });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await setupKey(page, 'groq', 'gsk-conversation');
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await tab(page, 'Practice');
  await openPracticeMore(page);
  await page.getByRole('button', { name: 'Write & talk' }).click();
  await page.getByRole('button', { name: 'Conversation practice' }).click();
  await page.getByRole('button', { name: /Planes para el finde/ }).click();
  await expect(page.getByText('With Lucía, your flatmate in Madrid')).toBeVisible();
  await axe(page);

  await page.getByLabel('Your line').fill('¿Vosotros queréis ir al cine el sábado?');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByTestId('consent-sheet')).toContainText('Before the first request to Groq');
  expect(calls).toEqual([]);
  await page.getByRole('button', { name: 'Allow and continue' }).click();
  await expect(page.getByTestId('transcript')).toContainText('¿A qué hora quedamos?');
  await expect(page.getByTestId('talking-to')).toHaveText('talking to: Groq');
  expect(calls).toHaveLength(1);
  expect(calls[0]!.url).toBe('https://api.groq.com/openai/v1/chat/completions');
  expect(calls[0]!.body).toContain('Lucía');
  expect(calls[0]!.body).toContain('<learner_text>');
  await axe(page);

  await page.getByRole('button', { name: 'How would a native say that?' }).click();
  await expect(page.getByTestId('native')).toContainText('¿Os apetece ir al cine el sábado?');

  await page.getByLabel('Your line').fill(LINE2);
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByTestId('transcript').locator('[data-speaker="persona"]')).toHaveCount(2);
  await expect(page.getByText('28 turns left.')).toBeVisible();

  await page.getByRole('button', { name: 'Finish & get feedback' }).click();
  const report = page.getByTestId('talk-report');
  await expect(report).toContainText('Goal partly reached.');
  await expect(page.getByTestId('register-lines')).toContainText('¿Os apetece ir al cine el sábado?');
  await expect(page.getByTestId('corrections')).toContainText('estoy libre');
  await expect(report).toContainText('1 item added to your practice.');
  await axe(page);
  await report.getByRole('button', { name: 'Add to my words' }).click();
  await expect(report.getByText('added', { exact: true })).toBeVisible();
  expect(calls).toHaveLength(4);

  const bank = (await dump(page, 'lingua-worlds:lang-es', 'errorBank')) as { tag: string; source: string }[];
  expect(bank.map((r) => [r.tag, r.source])).toEqual([['SER-ESTAR', 'conversation']]);
  const conv = (await dump(page, 'lingua-worlds:lang-es', 'conversations')) as { scenarioId: string; transcript: unknown[]; providerIds: string[] }[];
  expect(conv).toEqual([expect.objectContaining({ scenarioId: 'es.sc.weekend', providerIds: ['groq'] })]);
  expect(conv[0]!.transcript).toHaveLength(4);
  const caps = (await dump(page, 'lingua-worlds:lang-es', 'captures')) as { text: string; source: string; status: string }[];
  expect(caps).toEqual([expect.objectContaining({ text: 'quedar', source: 'conversation', status: 'inbox' })]);
  const log = (await dump(page, 'lingua-worlds:core', 'requestLog')) as { providerId: string; purpose: string }[];
  expect(log.map((r) => r.purpose).sort()).toEqual(['conversation feedback', 'conversation turn', 'conversation turn', 'how would a native say that']);
  expect(log.every((r) => r.providerId === 'groq')).toBe(true);
});

test('conversation without a provider: Send explains the setup and sends nothing', async ({ page }) => {
  const calls = await mockProviders(page, () => completion('x'));
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.goto('./#/talk/es.sc.hotel?lang=es');
  await page.getByLabel('Your line').fill('Buenas tardes, tengo una reserva.');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByText(/Conversation needs a text provider/)).toBeVisible();
  await axe(page);
  expect(calls).toEqual([]);
});
