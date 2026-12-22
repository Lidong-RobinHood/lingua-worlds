// ADR-0098: "Chat freely" on the ES pack. Prepared small talk works at once with no key and offline; a ready on-device model (mocked in
// the page) writes the replies and the prepared small talk takes over when its reply fails the checks; no request leaves before consent.
// axe at 320 px. Screenshots at 360x740 when CHAT_SHOTS is set.
import { expect, test, type Page } from '@playwright/test';
import { onboard, tab, openPracticeMore } from './helpers';
import { axe, completion, hideBuiltInAi, mockProviders, setupKey } from './aiHelpers';

const SHOTS = process.env.CHAT_SHOTS;

async function toPartnerList(page: Page) {
  await tab(page, 'Practice');
  await openPracticeMore(page);
  await page.getByRole('button', { name: 'Write & talk' }).click();
  await page.getByRole('button', { name: 'Conversation practice' }).click();
  await page.getByTestId('partner-open').click();
}
// ADR-0104: the partner's front door is the call screen; free talk is its default, the prepared situations are one row away
async function openChat(page: Page) {
  await toPartnerList(page);
  await expect(page.getByTestId('call-screen')).toHaveAttribute('data-phase', 'pre');
}
async function startChat(page: Page) {
  await page.getByTestId('call-start').click();
  await page.getByTestId('call-type').click();
  await expect(page.getByTestId('chat-turn')).toBeVisible();
}
async function say(page: Page, line: string) {
  await page.getByTestId('chat-input').fill(line);
  await page.getByTestId('chat-send').click();
}

/** A fake built-in model (Chrome's `LanguageModel` shape), available at once; replies are taken from the list in turn. */
async function mockReadyModel(page: Page, replies: string[]) {
  await page.addInitScript((list: string[]) => {
    const w = window as unknown as { __lm: { prompts: number }; LanguageModel: unknown };
    w.__lm = { prompts: 0 };
    w.LanguageModel = {
      availability: async () => 'available',
      create: async () => ({
        prompt: async () => list[Math.min(w.__lm.prompts++, list.length - 1)],
        destroy() {},
      }),
    };
  }, replies);
}

test('chat (ES) with prepared small talk: first card, no key, offline, help in steps, end screen, axe at 320 px', async ({ page, context }) => {
  test.setTimeout(120_000);
  const calls = await mockProviders(page, () => completion('x'));
  await hideBuiltInAi(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await toPartnerList(page);
  // the call with the pack's story guide is the front door; the prepared situations are one quiet row away (no chat card there any more)
  await expect(page.getByTestId('call-screen')).toHaveAttribute('data-phase', 'pre');
  await expect(page.getByTestId('call-start')).toContainText('Carmen');
  await expect(page.getByTestId('call-situations')).toBeVisible();
  await axe(page);
  // what answers is told behind one quiet row, with the way to get a real AI chat
  await expect(page.getByTestId('chat-engine')).toHaveAttribute('data-source', 'prepared');
  await page.getByTestId('chat-details').click();
  await expect(page.getByTestId('chat-details-body')).toContainText('ready-made lines');
  await expect(page.getByTestId('chat-upgrade')).toContainText('Settings › AI');
  await expect(page.getByTestId('chat-persona')).toHaveText('Carmen');
  await expect(page.getByTestId('consent-sheet')).toHaveCount(0);
  await axe(page);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/chat-intro-320.png` });
  await startChat(page);

  // offline from here on: the chat, its words and its prepared lines are on the device
  await context.setOffline(true);
  await expect(page.getByTestId('chat-help')).toHaveCount(0);
  await expect(page.getByTestId('chat-model')).toHaveCount(0);
  await expect(page.getByTestId('tap-text').first()).toBeVisible();
  await page.getByTestId('chat-mean').click();
  await expect(page.getByTestId('chat-meaning').first()).toBeVisible();
  await axe(page);

  await say(page, 'Me llamo Pedro y vivo en Berlín');
  await expect(page.getByTestId('chat-history')).toContainText('Pedro');
  await say(page, 'Me gusta la música');
  await say(page, '¿Y tú?');
  await expect(page.getByTestId('chat-ai-label')).toHaveCount(0);

  // a line the partner does not understand → help comes in steps: she says it again, the first words, only then a whole line
  await say(page, 'qzxv wlk');
  await expect(page.getByTestId('chat-help')).toHaveAttribute('data-step', '1', { timeout: 8_000 });
  await expect(page.getByTestId('chat-model')).toHaveCount(0);
  await page.getByTestId('chat-stuck').click();
  await expect(page.getByTestId('chat-help')).toHaveAttribute('data-step', '2');
  await expect(page.getByTestId('chat-model')).toHaveCount(0);
  await page.getByTestId('chat-stuck').click();
  await expect(page.getByTestId('chat-help')).toHaveAttribute('data-step', '3');
  await expect(page.getByTestId('chat-model')).toBeVisible();
  await axe(page);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/chat-help-320.png` });

  await page.getByTestId('chat-new-topic').click();
  await expect(page.getByTestId('chat-turn')).toBeVisible();
  await page.getByTestId('call-hangup').click();
  const end = page.getByTestId('call-end');
  await expect(end).toBeVisible();
  await expect(end).toContainText('Nothing from this call was saved');
  await page.getByTestId('call-read').click();
  await expect(page.getByTestId('chat-transcript')).toContainText('Me gusta la música');
  await expect(end).not.toContainText(/score|streak|%/i);
  await axe(page);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/chat-end-320.png`, fullPage: true });
  await context.setOffline(false);
  expect(calls).toEqual([]);
});

test('chat (ES) threads: hosted topic files come from our own site when a topic comes near, are kept in memory, work offline afterwards', async ({ page, context }) => {
  test.setTimeout(120_000);
  const calls = await mockProviders(page, () => completion('x'));
  const own: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.pathname.includes('/chat/es/')) own.push(u.pathname.split('/chat/es/')[1]!);
  });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await openChat(page);
  await page.getByTestId('chat-start').click();
  await say(page, 'Hoy voy a hacer una paella');
  // the opener of a thread: her reaction and the thread's first question
  await expect(page.getByTestId('chat-turn')).toContainText('paella', { timeout: 15_000 });
  await expect(page.getByTestId('chat-turn')).toContainText('pollo y conejo');
  expect(own.some((f) => f === 'index.json')).toBe(true);
  expect(own.some((f) => /^food\.\d\.[0-9a-f]{10}\.json$/.test(f))).toBe(true);
  // from here on without a network: the topic file is held in memory
  await context.setOffline(true);
  await say(page, 'de marisco');
  await expect(page.getByTestId('chat-turn')).toContainText('mar', { timeout: 8_000 });
  await expect(page.getByTestId('chat-turn')).toContainText('¿Y con quién');
  await say(page, 'con mis amigos');
  await expect(page.getByTestId('chat-turn')).toContainText('fuego de leña');
  await context.setOffline(false);
  expect(calls).toEqual([]);
});

test('chat (ES) with a ready on-device model: the model writes, a failed reply falls back to prepared small talk', async ({ page }) => {
  test.setTimeout(120_000);
  const calls = await mockProviders(page, () => completion('x'));
  await mockReadyModel(page, ['Encantada, Pedro. ¿Qué haces hoy?', 'Muy bien.', '¿Y qué más te gusta?']);
  await page.setViewportSize({ width: 320, height: 640 });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await openChat(page);
  await expect(page.getByTestId('chat-engine')).toHaveAttribute('data-source', 'local');
  await page.getByTestId('chat-details').click();
  await expect(page.getByTestId('chat-details-body')).toContainText('AI chat on your device');
  await expect(page.getByTestId('chat-upgrade')).toHaveCount(0);
  await startChat(page);
  await say(page, 'Me llamo Pedro');
  await expect(page.getByTestId('chat-ai-label')).toHaveText('AI, may be wrong');
  await expect(page.getByTestId('chat-history')).toContainText('Encantada, Pedro. ¿Qué haces hoy?');
  await page.getByTestId('chat-mean').click();
  await expect(page.getByTestId('chat-meaning').first()).toContainText('No translation for AI lines');
  await axe(page);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/chat-model-320.png` });
  // the next reply has no question: it fails the checks and the prepared small talk answers, with a quiet note
  await say(page, 'Me gusta la música');
  await expect(page.getByTestId('chat-fellback')).toBeVisible();
  await expect(page.getByTestId('chat-ai-label')).toHaveCount(0);
  await page.getByTestId('call-hangup').click();
  await expect(page.getByTestId('call-end')).toBeVisible();
  // the model chat made no request to any cloud provider
  expect(calls).toEqual([]);
});

test('chat (ES): a saved key without consent makes no request; prepared small talk answers', async ({ page }) => {
  test.setTimeout(120_000);
  const calls = await mockProviders(page, () => completion('¿Y tú?'));
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await setupKey(page, 'groq', 'gsk-chat-no-consent');
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await openChat(page);
  await expect(page.getByTestId('chat-engine')).toHaveAttribute('data-source', 'prepared');
  await startChat(page);
  await say(page, 'Hola, me gusta el fútbol');
  await expect(page.getByTestId('chat-history')).toContainText('Hola');
  await expect(page.getByTestId('consent-sheet')).toHaveCount(0);
  expect(calls).toEqual([]);
});
