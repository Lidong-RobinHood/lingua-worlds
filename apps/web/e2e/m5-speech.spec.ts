// ROADMAP M5 / ALGORITHMS §3.1 / ADR-0034 on the ES pack: the speech-recognition accuracy check (shown only once an
// STT provider is set up; consent sheet for audio first; 40 prompts; result stored per pack and provider) and the
// push-to-talk entry in conversation (editable transcript). Groq Whisper is mocked; Chromium's fake microphone.
import { expect, test } from '@playwright/test';
import { dump, onboard } from './helpers';
import { axe, mockProviders, setupKey } from './aiHelpers';

test.use({ permissions: ['microphone'], launchOptions: { args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] } });

test('speech check (ES): hidden until STT is set up, consent, 40 prompts, stored result; push-to-talk in conversation', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'fake microphone flags are Chromium-only');
  test.setTimeout(120_000);
  let transcript = '';
  const calls = await mockProviders(page, () => ({ text: transcript }));
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Set up AI & speech' }).click();
  await expect(page.getByRole('heading', { name: 'Speech-recognition check' })).toHaveCount(0);

  await setupKey(page, 'groq', 'gsk-speech');
  await expect(page.getByTestId('provider-groq-whisper').getByLabel(/^Use Groq Whisper/)).toBeChecked();
  await expect(page.getByRole('heading', { name: 'Speech-recognition check' })).toBeVisible();
  await page.getByRole('button', { name: 'Run the check' }).click();
  await page.getByRole('button', { name: 'Start the check' }).click();
  await axe(page);
  expect(calls).toEqual([]);

  for (let k = 0; k < 40; k++) {
    const p = page.getByTestId('stt-prompt');
    await expect(p.getByText(`${k + 1} / 40`)).toBeVisible();
    const target = (await p.getAttribute('data-target')) ?? '';
    const correct = (await p.getAttribute('data-say-correctly')) === 'true';
    transcript = correct ? `Hoy digo ${target} otra vez.` : 'Hoy digo otra palabra.';
    await p.getByRole('button', { name: /Speak/ }).click();
    if (k === 0) {
      const sheet = page.getByTestId('consent-sheet');
      await expect(sheet).toContainText('Before the first request to Groq Whisper');
      await expect(sheet).toContainText('the audio of what you say');
      await axe(page);
      expect(calls).toEqual([]);
      await sheet.getByRole('button', { name: 'Allow and continue' }).click();
    }
    await p.getByRole('button', { name: /Stop/ }).click();
    await expect(p.getByText('Recognised')).toBeVisible();
    await p.getByRole('button', { name: 'Next' }).click();
  }
  const result = page.getByTestId('stt-result');
  await expect(result.getByRole('heading', { name: 'Check passed' })).toBeVisible();
  await expect(result).toContainText('Correct sentences accepted: 100 % (of 20)');
  await expect(result).toContainText('Changed sentences caught: 100 % (of 20)');
  await axe(page);
  expect(calls).toHaveLength(40);
  expect(calls.every((c) => c.url === 'https://api.groq.com/openai/v1/audio/transcriptions')).toBe(true);
  const settings = (await dump(page, 'lingua-worlds:core', 'settings')) as { key: string; value: Record<string, Record<string, { passed: boolean }>> }[];
  expect(settings.find((r) => r.key === 'speech.sttCheck')!.value['es']!['groq-whisper']!.passed).toBe(true);
  const log = (await dump(page, 'lingua-worlds:core', 'requestLog')) as { providerId: string; purpose: string }[];
  expect(log).toHaveLength(40);
  expect(log.every((r) => r.providerId === 'groq-whisper' && r.purpose === 'speech to text')).toBe(true);
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByText('passed', { exact: true })).toBeVisible();

  // push-to-talk in conversation: the transcript lands in the editable line; nothing is sent to the LLM yet
  await page.goto('./#/talk/es.sc.hotel?lang=es');
  transcript = 'Buenas tardes, tengo una reserva.';
  await page.getByRole('button', { name: /Speak/ }).click();
  await page.getByRole('button', { name: /Stop/ }).click();
  await expect(page.getByLabel('Your line')).toHaveValue('Buenas tardes, tengo una reserva.');
  await expect(page.getByText(/From speech recognition/)).toBeVisible();
  await axe(page);
  expect(calls).toHaveLength(41);
  expect(calls.filter((c) => c.url.includes('chat/completions'))).toEqual([]);
});
