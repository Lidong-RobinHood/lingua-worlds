// TEST_PLAN §7 for M3 on the ES pack (Spanish is the proof): E8 reader with tap-lookup, coverage badge, inline
// culture note and capture inbox (word blending is [P]); listening, dictation (exposure only) and shadowing
// (self-compare, fake microphone); E12 accessibility sweep of the M3 routes (light/dark, reduced motion, high
// contrast). Chromium cannot decode AAC: the listening transcript then unlocks with the "cannot play" note.
import { expect, test, type Page } from '@playwright/test';
import { dump, onboard, trackForeignRequests, tab, moreAboutWord, openPracticeMore } from './helpers';
import { axe } from './aiHelpers';

const LANG = 'es';
const NO_GLOSS = 'es.gram.ES020#1'; // "¿La cita con el dentista? …" (dentista: glossary only, no unit — words 1–4,000 made pintura a unit)
const AGUA = 'es.gram.ES002#1'; // "Ya estoy en el tren. Hay una cafetería, pero el agua cuesta tres euros."
const href = (kind: string, id: string) => `#/${kind}/${encodeURIComponent(id)}?lang=${LANG}`;
type Ev = { kind: string; facet: string; taskType: string; rating?: number; evidenceWeight: number; masteryEligible: boolean };

// the fake microphone is set on the Chromium project (playwright.config.ts)

async function start(page: Page) {
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'beginner' }] });
}

test('E8: reader list with coverage badges, tap-lookup from pack glosses, culture note, capture inbox → "learning" unit', async ({ page }) => {
  test.setTimeout(60_000); // onboarding has more (short) steps since ADR-0048, and the list renders ~1,600 rows
  const foreign = trackForeignRequests(page);
  await start(page);
  await tab(page, 'Practice');
  await openPracticeMore(page);
  await page.getByRole('button', { name: 'Read & listen' }).click();
  await page.getByRole('heading', { name: 'Read & listen' }).waitFor();
  const items = page.getByTestId('reader-text');
  await expect(items.first()).toBeVisible();
  await expect(items.first().getByTestId('coverage')).toHaveText(/≈ \d+ % known · (easy|standard|intensive|challenging)/);
  await axe(page);

  // a culture passage: badge before opening, inline note marker → note card
  await page.getByTestId('reader-text').filter({ hasText: 'Culture' }).first().click();
  await expect(page.getByRole('heading', { name: 'Culture' })).toBeVisible();
  await expect(page.getByTestId('coverage')).toBeVisible();
  await expect(page.getByTestId('reader-body')).toHaveAttribute('lang', new RegExp(`^${LANG}`));
  await page.getByRole('button', { name: 'Culture note' }).click();
  await expect(page.getByTestId('culture-note')).toBeVisible();
  await page.getByRole('button', { name: 'Show translation' }).click();
  await expect(page.getByTestId('reader-gloss').first()).toHaveAttribute('lang', 'en');
  await expect(page.getByText('Written by AI · not yet checked')).toBeVisible();
  await axe(page);

  // an example sentence with a pack unit: the lookup shows the unit's own gloss; keep it
  await page.goto(`./${href('read', AGUA)}`);
  await page.getByTestId('reader-body').getByRole('button', { name: 'agua', exact: true }).click();
  await moreAboutWord(page);
  const sheet = page.getByTestId('lookup');
  await expect(sheet.getByTestId('word-sheet')).toHaveAttribute('data-via', 'unit');
  await expect(sheet.getByTestId('lookup-gloss')).toHaveText('water');
  await expect(sheet.getByText('From your study items')).toBeVisible();
  await axe(page);
  await sheet.getByRole('button', { name: '+ Add to my words' }).click();
  await expect(sheet.getByText('In your word inbox.')).toBeVisible();
  await sheet.getByRole('button', { name: 'Close' }).click();
  // a word outside the study units still gets its meaning from the pack glossary and can be kept. Since the ES glossary
  // covers every word of the pack texts (100 %, Dec 2026), no ES text reaches the "not in the word list" sheet or the
  // ADR-0051 whole-sentence fallback any more; that path is covered by core/test/unit/{reader,glossary}.test.ts.
  await page.goto(`./${href('read', NO_GLOSS)}`);
  await page.getByTestId('reader-body').getByRole('button', { name: 'dentista', exact: true }).click();
  await moreAboutWord(page);
  await expect(sheet.getByTestId('word-sheet')).toHaveAttribute('data-via', 'glossary');
  await expect(sheet.getByTestId('lookup-gloss').first()).toBeVisible();
  await expect(sheet.getByText(/Not in the word list of this language yet/)).toHaveCount(0);
  await axe(page);
  await sheet.getByRole('button', { name: '+ Add to my words' }).click();
  await expect(sheet.getByText('In your word inbox.')).toBeVisible();

  // capture inbox: add one (user unit "learning", 1 of 3 sentences), let the other go
  await page.goto('./#/practice');
  await openPracticeMore(page);
  await page.getByRole('button', { name: 'Word inbox' }).click();
  await page.getByRole('heading', { name: 'Word inbox' }).waitFor();
  await expect(page.getByTestId('capture-item')).toHaveCount(2);
  await expect(page.getByTestId('capture-item').getByText(/el agua cuesta tres euros/)).toBeVisible();
  await axe(page);
  await page.getByRole('button', { name: 'Add to my words: agua' }).click();
  await expect(page.getByRole('status')).toHaveText(/stays “learning” until it has 3 example sentences/);
  await expect(page.getByTestId('captured-unit')).toHaveAttribute('data-status', 'learning');
  await expect(page.getByTestId('captured-unit')).toContainText('learning · 1 of 3 example sentences');
  await page.getByRole('button', { name: 'Let it go: dentista' }).click();
  await expect(page.getByText('Your inbox is empty.', { exact: false })).toBeVisible();
  await axe(page);

  const units = (await dump(page, `lingua-worlds:lang-${LANG}`, 'userUnits')) as { kind: string; json: { text: string; contexts: { text: string }[] } }[];
  expect(units).toEqual([expect.objectContaining({ kind: 'captured', json: expect.objectContaining({ text: 'agua', contexts: [expect.objectContaining({ text: expect.stringContaining('el agua cuesta') })] }) })]);
  const caps = (await dump(page, `lingua-worlds:lang-${LANG}`, 'captures')) as { text: string; status: string; source: string }[];
  expect(caps.map((c) => [c.text, c.status, c.source]).sort()).toEqual([
    ['agua', 'added', 'reader'],
    ['dentista', 'dismissed', 'reader'],
  ]);
  // a capture never creates cards or review events by itself
  expect(await dump(page, `lingua-worlds:lang-${LANG}`, 'cards')).toEqual([]);
  expect(foreign).toEqual([]);
});

test('listening reveal ladder, dictation diff logged as exposure only, shadowing self-compare', async ({ page, browserName }) => {
  const foreign = trackForeignRequests(page);
  await start(page);
  await page.goto(`./${href('read', AGUA)}`);
  await page.getByRole('navigation', { name: 'Practise with this text' }).getByRole('button', { name: 'Listening' }).click();
  await page.getByRole('heading', { name: 'Listening' }).waitFor();
  await expect(page.getByTestId('listen-transcript')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Show the text' })).toBeDisabled();
  await page.getByRole('group', { name: 'Speed' }).getByRole('button', { name: '0.75×' }).click();
  await page.getByTestId('listen-play').click();
  // played to the end, or (Chromium without AAC) the "cannot play here" note — either unlocks the transcript
  await expect(page.getByRole('button', { name: 'Show the text' })).toBeEnabled({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Show the text' }).click();
  await expect(page.getByTestId('listen-transcript')).toContainText('el agua cuesta tres euros');
  await page.getByRole('button', { name: 'Show translation' }).click();
  await expect(page.getByTestId('listen-gloss')).toHaveAttribute('lang', 'en');
  await axe(page);

  await page.goto(`./${href('dictation', AGUA)}`);
  await page.getByRole('heading', { name: 'Dictation' }).waitFor();
  await page.getByTestId('dict-play').click();
  await page.getByLabel('What you hear').fill('Ya estoy en el tren. Hay una cafeteria, pero agua cuesta tres euros.');
  await expect(page.getByRole('group', { name: 'Accented letters' })).toBeVisible();
  await page.getByRole('button', { name: 'Check' }).click();
  const res = page.getByTestId('dict-result');
  await expect(res).toHaveAttribute('data-correct', 'false');
  await expect(res.getByTestId('dict-classes')).toContainText('Accents and marks');
  await expect(res.getByTestId('dict-classes')).toContainText('Words');
  await expect(res.getByText('Counted as listening practice.')).toBeVisible();
  await axe(page);
  const ev = (await dump(page, `lingua-worlds:lang-${LANG}`, 'reviewLog')) as Ev[];
  expect(ev).toHaveLength(1);
  expect(ev[0]).toMatchObject({ kind: 'exposure', facet: 'L', taskType: 'dictation', evidenceWeight: 0.15, masteryEligible: false });
  expect(ev[0]!.rating).toBeUndefined();
  expect(await dump(page, `lingua-worlds:lang-${LANG}`, 'cards')).toEqual([]);

  await page.goto(`./${href('shadow', AGUA)}`);
  await page.getByRole('heading', { name: 'Shadowing' }).waitFor();
  await page.getByTestId('shadow-model').click();
  // recording needs the fake microphone, which only the Chromium project has
  if (browserName === 'chromium') {
    // ADR-0055 addendum: shadowing uses the one speaking control (no own recorder)
    const box = page.getByTestId('speak-box');
    await expect(box).toHaveAttribute('data-route', 'selfCheck');
    await box.getByRole('button', { name: /Speak/ }).click();
    await expect(box).toHaveAttribute('data-phase', 'listening');
    await page.waitForTimeout(600);
    await box.getByRole('button', { name: /Stop/ }).click();
    const self = box.getByTestId('speak-self');
    await self.getByRole('button', { name: /Play my recording/ }).click();
    await expect(self.getByRole('button', { name: /Play the model/ })).toBeVisible();
    await self.getByRole('button', { name: /Sounded like it/ }).click();
    await expect(self).toContainText('nothing is graded');
  }
  await axe(page);
  // nothing recorded is stored, nothing logged
  expect((await dump(page, `lingua-worlds:lang-${LANG}`, 'reviewLog')) as Ev[]).toHaveLength(1);
  expect(foreign).toEqual([]);
});

test('E12: accessibility sweep of the M3 routes — light/dark, reduced motion, high contrast; focus visible', async ({ page }) => {
  test.setTimeout(120_000);
  await start(page);
  const routes = ['#/read', href('read', 'es.cul.001'), href('read', AGUA), '#/capture', href('listen', AGUA), href('dictation', AGUA), href('shadow', AGUA)];
  const modes = [
    { colorScheme: 'light', reducedMotion: 'no-preference', forcedColors: 'none', contrast: 'no-preference' },
    { colorScheme: 'dark', reducedMotion: 'reduce', forcedColors: 'none', contrast: 'no-preference' },
    { colorScheme: 'light', reducedMotion: 'reduce', forcedColors: 'active', contrast: 'more' },
  ] as const;
  for (const m of modes) {
    await page.emulateMedia(m);
    for (const r of routes) {
      await page.goto(`./${r}`);
      await page.locator('h1').waitFor();
      await page.locator('main button').first().waitFor();
      await axe(page);
      // focus visible: keyboard focus (Tab) on the first control draws an outline
      await page.keyboard.press('Tab');
      const outline = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        return el ? getComputedStyle(el).outlineStyle : 'none';
      });
      expect(outline, `${r} ${m.colorScheme}`).not.toBe('none');
    }
  }
});
