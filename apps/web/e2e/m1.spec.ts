// TEST_PLAN §7 for M1: E1 (reduced), E2 (M1 session, ES), E10 (backup), E15 (privacy) + axe on each screen.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { closeStamp, dump, ensureTyping, onboard, pickPlace, recalledCount, runSession, startSession, trackForeignRequests, passOpener } from './helpers';
import { walkUntil } from './walk';

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

test('E1 (reduced): owner repertoire, ja + fr study, es not enabled; no third-party requests', async ({ page }) => {
  const foreign = trackForeignRequests(page);
  await page.goto('./');
  await axe(page);
  await onboard(page, {
    extraLangs: [
      { name: 'Chinese', level: 'native', native: true },
      { name: 'German', level: 'native', native: true },
      { name: 'French', level: 'B1' },
    ],
    packs: [
      { id: 'ja', role: 'study', level: 'N2 (≈ B1–B2)' },
      { id: 'fr', role: 'study', level: 'B1' },
    ],
  });
  await axe(page);
  const langs = (await dump(page, 'lingua-worlds:core', 'profileLangs')) as { lang: string; role: string; selfRatedLevel?: string }[];
  expect(langs.map((l) => [l.lang, l.role, l.selfRatedLevel]).sort()).toEqual([
    ['fr', 'study', 'B1'],
    ['ja', 'study', 'N2'],
  ]);
  const [profile] = (await dump(page, 'lingua-worlds:core', 'profiles')) as { repertoire: { languages: { lang: string; level: string }[] } }[];
  expect(profile!.repertoire.languages.map((l) => `${l.lang}:${l.level}`).sort()).toEqual(['de:native', 'en:native', 'fr:B1', 'zh:native']);
  await expect(page.getByTestId('ticket-ride')).toContainText(/steps? · about \d+ min/);
  expect(foreign).toEqual([]);
});

test('E2 (M1): 5 min × desk on the ES fixture runs end to end; events land in lang-es', async ({ page }) => {
  test.setTimeout(240_000);
  // B2 (grammar first): a "New to it" learner meets one-word greetings first and grammar only lessons later (ADR-0088
  // addendum), so the second lesson would not reliably start new grammar with a guess
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'B2' }] });
  await pickPlace(page, 'desk');
  await startSession(page, 5);
  // §9 floor: the session opens with a TL scene (text first: the ES pilot has no audio)
  await page.getByTestId('floor-opener').waitFor();
  await axe(page);
  await passOpener(page);
  const first = await runSession(page, 'es');
  expect(first.items).toBeGreaterThan(1);
  await expect(page.getByText(new RegExp(`${await recalledCount(page, 'es')} recalled`))).toBeVisible();
  await axe(page);
  await closeStamp(page);
  await startSession(page, 5);
  // §26.1: new grammar starts with a guess (typed, "I don't know" allowed)
  await walkUntil(page, 'es', 'en', () => page.getByText('Guess first').isVisible());
  await ensureTyping(page);
  await expect(page.getByRole('button', { name: 'Check', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: "I don't know" })).toBeVisible();
  await expect(page.getByText('Written by AI · not yet checked')).toBeVisible();
  await axe(page);
  await page.getByRole('button', { name: "I don't know" }).click();
  await page.getByTestId('intro-next').waitFor();
  await axe(page);
  await page.getByTestId('intro-next').click();
  await page.getByTestId('notice').waitFor();
  await axe(page);
  const second = await runSession(page, 'es');
  const items = first.items + second.items;
  const notices = first.notices + second.notices;
  expect(notices).toBeGreaterThanOrEqual(1);
  expect([...first.floor, ...second.floor]).toEqual(expect.arrayContaining(['natural', 'culture']));
  const events = (await dump(page, 'lingua-worlds:lang-es', 'reviewLog')) as { kind: string; overridden?: boolean }[];
  expect(events.filter((e) => e.kind === 'review').length).toBeGreaterThanOrEqual(items);
  expect(events.some((e) => e.kind === 'pretest')).toBe(true);
  expect(events.filter((e) => e.kind === 'exposure').length).toBeGreaterThanOrEqual(notices);
  expect(events.some((e) => e.kind === 'void')).toBe(true);
  const sessions = (await dump(page, 'lingua-worlds:core', 'sessions')) as { completed: boolean; langs: string[]; floor?: { slots: Record<string, string> } }[];
  for (const x of sessions) expect(x).toEqual(expect.objectContaining({ completed: true, langs: ['es'] }));
  expect(Object.keys(sessions.at(-1)!.floor!.slots).sort()).toEqual(['culture', 'natural', 'output', 'scene', 'voiceFirst']);
});

test('E10: export → delete all data → import gives the same cards and events', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await startSession(page, 5);
  await runSession(page, 'es');
  await closeStamp(page);
  const sortById = (r: unknown[]) => [...(r as { id: string }[])].sort((a, b) => (a.id < b.id ? -1 : 1));
  const key = (c: { unitId: string; facet: string }) => `${c.unitId}|${c.facet}`;
  const cardsOf = async () => ((await dump(page, 'lingua-worlds:lang-es', 'cards')) as { unitId: string; facet: string; due: number; stability: number; reps: number; status: string }[]).map((c) => [key(c), c.due, c.stability, c.reps, c.status]).sort();
  const before = { events: sortById(await dump(page, 'lingua-worlds:lang-es', 'reviewLog')), cards: await cardsOf() };
  expect(before.events.length).toBeGreaterThan(0);

  await page.getByRole('button', { name: 'Settings' }).click();
  await axe(page);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export a backup file' }).click();
  const file = await (await download).path();
  await page.getByRole('button', { name: 'Delete all data' }).click();
  await page.getByRole('button', { name: 'Delete everything' }).click();
  await page.getByTestId('start-welcome').waitFor(); // ADR-0086: the Welcome of the 3-tap start
  expect(await dump(page, 'lingua-worlds:lang-es', 'reviewLog')).toEqual([]);

  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Import a backup file' }).click();
  await (await chooser).setFiles(file);
  await page.getByTestId('import-preview').waitFor();
  await page.getByRole('button', { name: 'Merge it' }).click();
  await page.getByTestId('journal').waitFor();
  expect(sortById(await dump(page, 'lingua-worlds:lang-es', 'reviewLog'))).toEqual(before.events);
  expect(await cardsOf()).toEqual(before.cards);
  const secrets = await dump(page, 'lingua-worlds:core', 'secrets');
  expect(secrets).toEqual([]);
});

test('E15: default settings, mixed use → request log empty, no request to other origins', async ({ page }) => {
  const foreign = trackForeignRequests(page);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }, { id: 'fr', role: 'trial' }] });
  await startSession(page);
  await runSession(page, 'es');
  await closeStamp(page);
  // a language that is only tried sits in the language sheet, not on Today (ADR-0048 addendum 2)
  await page.getByTestId('lang-switch').click();
  await expect(page.getByTestId('trial-langs')).toContainText('français');
  await page.getByTestId('sheet-close').click();
  // About moved into Settings (ADR-0048)
  await page.getByRole('button', { name: 'Settings' }).click();
  // the About row (its name starts "About Version …"), not an ⓘ ("About: …", ADR-0087)
  await page.getByRole('button', { name: /^About(?!:)/ }).click();
  await expect(page.getByText(/written by AI, not yet checked: \d+ %/).first()).toBeVisible();
  await axe(page);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.getByText('No network requests were made.')).toBeVisible();
  expect(await dump(page, 'lingua-worlds:core', 'requestLog')).toEqual([]);
  expect(foreign).toEqual([]);
});
