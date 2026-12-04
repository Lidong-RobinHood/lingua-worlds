// ADR-0052 (Proposed), UI_SPEC §3.5: reading aids over the words (smart default, one-tap switch remembered per
// language), the word detail sheet on every pack (ES is the proof), and tapping words inside a lesson sentence
// without breaking honest mastery (the target stays closed; a lookup before the answer counts as a hint).
// SHOTS=1 also saves docs/screenshots/{ja,fr,es}-word-sheet.png.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { correctAnswer, dump, onboard, pickPlace, trackForeignRequests, typeAnswer } from './helpers';
import { axe } from './aiHelpers';

const shot = async (page: Page, name: string) => {
  if (process.env.SHOTS) await page.screenshot({ path: `../../docs/screenshots/${name}.png` });
};
/** A tap word by its text (ruby readings are aria-hidden and not part of it). */
const word = (scope: Locator, text: string) => scope.locator(`button.seg[data-word="${text}"]`).first();
const open = (page: Page, lang: string, id: string) => page.goto(`./#/read/${encodeURIComponent(id)}?lang=${lang}`);

test('ja: reading aids (smart / show all / none, remembered) and the word sheet with furigana and a form breakdown', async ({ page }) => {
  test.setTimeout(90_000);
  const foreign = trackForeignRequests(page);
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'beginner' }] });
  await open(page, 'ja', 'ja.pd.momotaro.n5');
  const body = page.getByTestId('reader-body');
  const aids = page.getByTestId('reader-aids');
  await expect(aids.getByRole('button', { name: 'Smart', exact: true })).toHaveAttribute('aria-pressed', 'true');
  // a beginner knows none of these words yet: smart shows the readings; aligned per kanji run (住[す]んでいました)
  const sumu = word(body, '住んでいました');
  await expect(sumu.locator('rt')).toHaveText('す');
  await expect(sumu.locator('ruby')).toHaveCount(1);
  await expect(word(body, '村').locator('rt')).toHaveText('むら');
  await expect(word(body, 'おじいさん').locator('rt')).toHaveCount(0);
  const shown = await body.locator('rt').count();
  await aids.getByRole('button', { name: 'None', exact: true }).click();
  await expect(body.locator('rt')).toHaveCount(0);
  await aids.getByRole('button', { name: 'Show all', exact: true }).click();
  expect(await body.locator('rt').count()).toBeGreaterThanOrEqual(shown);
  await axe(page);
  // remembered per language
  await page.reload();
  await expect(page.getByTestId('reader-aids').getByRole('button', { name: 'Show all', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(body.locator('rt').first()).toBeVisible();

  // the sheet: dictionary form with furigana, reading, part of speech, meaning, status, how the form is built
  await word(body, '流れてきました').click();
  const sheet = page.getByTestId('lookup');
  await expect(sheet.getByTestId('word-headword')).toContainText('流');
  await expect(sheet.getByTestId('word-headword').locator('rt')).toHaveText('なが');
  await expect(sheet.getByTestId('word-headword')).toHaveAttribute('lang', /^ja/);
  await expect(sheet.getByTestId('lookup-reading')).toContainText('ながれる');
  await expect(sheet.getByTestId('word-pos').first()).toContainText(/verb/i);
  await expect(sheet.getByTestId('lookup-gloss').first()).toBeVisible();
  await expect(sheet.getByTestId('word-status')).toHaveText('New for you');
  await expect(sheet.getByTestId('word-form')).toContainText('流');
  const parts = sheet.getByTestId('word-parts').locator('li');
  expect(await parts.count()).toBeGreaterThanOrEqual(3);
  await expect(sheet.getByTestId('word-parts')).toContainText('くる');
  await expect(sheet.getByTestId('word-parts')).toContainText(/past/i);
  // characters: readings and words from our own texts (no third-party character dictionary)
  await expect(sheet.getByTestId('word-chars')).toContainText('なが');
  const close = (await sheet.getByTestId('sheet-close').boundingBox())!;
  expect(Math.min(close.width, close.height)).toBeGreaterThanOrEqual(44);
  await axe(page);
  await shot(page, 'ja-word-sheet');
  await sheet.getByRole('button', { name: '+ Add to my words' }).click();
  await expect(sheet.getByTestId('lookup-kept')).toBeVisible();
  // swipe the handle down to close
  const head = (await sheet.locator('.sheet-head').boundingBox())!;
  await page.mouse.move(head.x + 40, head.y + 10);
  await page.mouse.down();
  await page.mouse.move(head.x + 40, head.y + 120);
  await page.mouse.up();
  await expect(sheet).toHaveCount(0);
  expect(foreign).toEqual([]);
});

const CASES = [
  { lang: 'fr', level: 'B1', id: 'fr.pd.chevre-seguin.b2', word: 'chèvres', head: 'chèvre', pos: /noun/i, facts: /feminine/i },
  { lang: 'es', level: 'beginner', id: 'es.pd.lechera.a2', word: 'cántaro', head: 'cántaro', pos: /noun/i, facts: /masculine/i },
] as const;
for (const c of CASES) {
  test(`${c.lang}: the word sheet shows the dictionary form, part of speech and gender`, async ({ page }) => {
    test.setTimeout(90_000);
    await onboard(page, { packs: [{ id: c.lang, role: 'study', level: c.level }] });
    await open(page, c.lang, c.id);
    // no reading aids declared → no switch
    await expect(page.getByTestId('reader-body')).toBeVisible();
    await expect(page.getByTestId('reader-aids')).toHaveCount(0);
    await page.getByTestId('reader-body').getByRole('button', { name: c.word, exact: true }).first().click();
    const sheet = page.getByTestId('lookup');
    await expect(sheet.getByTestId('word-headword')).toHaveText(c.head);
    await expect(sheet.getByTestId('word-headword')).toHaveAttribute('lang', new RegExp(`^${c.lang}`));
    await expect(sheet.getByTestId('word-pos').first()).toContainText(c.pos);
    await expect(sheet.getByTestId('word-facts')).toContainText(c.facts);
    await expect(sheet.getByTestId('lookup-gloss').first()).toBeVisible();
    await expect(sheet.getByTestId('word-status')).toBeVisible();
    await axe(page);
    await shot(page, `${c.lang}-word-sheet`);
  });
}

test('es lesson: words of the task sentence open the sheet, the target stays closed, a lookup counts as a hint', async ({ page }) => {
  test.setTimeout(180_000);
  const LANG = 'es';
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'beginner' }] });
  await pickPlace(page, 'desk');
  await page.getByRole('button', { name: '15 min', exact: true }).click();
  await page.getByRole('button', { name: /Start/ }).click();
  const recall = page.getByTestId('recall');
  for (let guard = 0; guard < 80 && !(await recall.isVisible()); guard++) {
    if (await page.getByTestId('pretest').isVisible()) await page.getByRole('button', { name: "I don't know" }).click();
    const notice = page.getByTestId('notice');
    if ((await notice.isVisible()) && !(await notice.getByRole('button', { name: 'Continue' }).isVisible()) && (await notice.locator('button.seg').count()) > 0) await notice.locator('button.seg').first().click();
    if (await page.getByTestId('floor-echo').isVisible()) {
      await page.getByLabel('Type this line').fill((await page.getByTestId('floor-echo').getAttribute('data-text')) ?? '');
      await page.getByRole('button', { name: 'Check', exact: true }).click();
    }
    for (const name of ['Got it', 'Continue', 'Next']) {
      const b = page.getByRole('button', { name, exact: true });
      if (await b.isVisible()) {
        await b.click();
        break;
      }
    }
    await page.waitForTimeout(100);
  }
  await expect(recall).toBeVisible();
  const line = recall.getByTestId('task-sentence');
  const words = line.locator('button.seg');
  await expect(words.first()).toBeVisible();
  // the target span has no tappable word: no button starts inside it
  const ctxId = await recall.getAttribute('data-context');
  const ctx = ((await dump(page, `lingua-worlds:lang-${LANG}`, 'c_contexts')) as { id: string; text: string; json: { targetSpan?: [number, number] } }[]).find((r) => r.id === ctxId)!;
  const [a, b] = ctx.json.targetSpan ?? [0, 0];
  for (const w of await words.all()) {
    const st = Number(await w.getAttribute('data-start'));
    expect(st >= a && st < b).toBe(false);
  }
  await words.first().click();
  const sheet = page.getByTestId('lookup');
  await expect(sheet.getByTestId('word-headword')).toBeVisible();
  await expect(sheet.getByTestId('word-hint-note')).toBeVisible();
  // nothing that could give the answer away while the question is open
  await expect(sheet.getByTestId('lookup-sentence')).toHaveCount(0);
  await expect(sheet.getByTestId('word-example')).toHaveCount(0);
  await axe(page);
  await sheet.getByTestId('sheet-close').click();
  await expect(sheet).toHaveCount(0);

  await typeAnswer(page, await correctAnswer(page, LANG));
  await page.getByRole('button', { name: 'Check · sure' }).click();
  await page.getByText('✓ Right').waitFor();
  const events = (await dump(page, `lingua-worlds:lang-${LANG}`, 'reviewLog')) as { kind: string; hintsUsed?: number; masteryEligible: boolean; ts: number }[];
  const last = events.filter((e) => e.kind === 'review').sort((x, y) => y.ts - x.ts)[0]!;
  expect(last.hintsUsed).toBe(1);
  expect(last.masteryEligible).toBe(false);
  // after the answer every word can be looked up, the target too
  const after = page.getByTestId('task-sentence').locator('button.seg');
  let inTarget = 0;
  for (const w of await after.all()) {
    const st = Number(await w.getAttribute('data-start'));
    if (st >= a && st < b) inTarget++;
  }
  expect(inTarget).toBeGreaterThan(0);
});
