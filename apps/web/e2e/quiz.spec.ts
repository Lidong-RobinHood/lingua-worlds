// ADR-0061 grammar quiz (UI_SPEC §3.19): Practice → Grammar quiz in es (the proof, golden rule 2), fr and ja at
// 412 × 839 and 412 × 500. A round mixes the five types over met grammar units; every answer is one 'quiz' event
// (Hard / Again at weight 0.5, never mastery-eligible) written with its card; mastery stays empty; feedback shows the
// explanation in the app language; TL text carries its lang; axe clean; no red, no score colours.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { dump, onboard, tab, openPracticeMore } from './helpers';

const PACKS = [
  { lang: 'es', level: 'beginner', name: 'español', bcp47: 'es-ES' },
  { lang: 'fr', level: 'B1', name: 'français', bcp47: 'fr-FR' },
  { lang: 'ja', level: 'N2 (≈ B1–B2)', name: '日本語', bcp47: 'ja-JP' },
];

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

async function put(page: Page, db: string, store: string, rows: unknown[]): Promise<void> {
  await page.evaluate(
    ([dbName, storeName, data]) =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open(dbName as string);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const d = req.result;
          const tx = d.transaction(storeName as string, 'readwrite');
          for (const r of data as unknown[]) tx.objectStore(storeName as string).put(r);
          tx.oncomplete = () => {
            d.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
    [db, store, rows] as const,
  );
}

/** Marks every grammar unit of the pack as met (an active W card), so the quiz has material. */
async function seedGrammar(page: Page, lang: string): Promise<void> {
  const profileId = ((await dump(page, 'lingua-worlds:core', 'profiles')) as { id: string }[])[0]!.id;
  await expect.poll(async () => ((await dump(page, `lingua-worlds:lang-${lang}`, 'c_units')) as unknown[]).length, { timeout: 15_000 }).toBeGreaterThan(0);
  const units = ((await dump(page, `lingua-worlds:lang-${lang}`, 'c_units')) as { id: string; kind: string }[]).filter((u) => u.kind === 'grammar');
  const now = Date.now();
  await put(page, `lingua-worlds:lang-${lang}`, 'cards', units.map((u) => ({ profileId, unitId: u.id, facet: 'W', status: 'active', state: 2, due: now + 5 * 86_400_000, stability: 5, difficulty: 5, elapsedDays: 1, scheduledDays: 5, reps: 2, lapses: 0, learningSteps: 0, lastReview: now - 86_400_000, schedulerVersion: 'e2e', paramsGroup: 'default', lapseRescueOffered: 0, updatedAt: now })));
}

for (const height of [839, 500])
  for (const p of PACKS)
    test(`${p.lang} grammar quiz at 412 × ${height}: 8 mixed questions, 'quiz' events at weight 0.5, mastery untouched`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width: 412, height });
      await onboard(page, { packs: [{ id: p.lang, role: 'study', level: p.level }] });
      // before any grammar is met the quiz says so calmly
      await tab(page, 'Practice');
  await openPracticeMore(page);
      await page.getByTestId('practice-quiz').click();
      await expect(page.getByTestId('quiz-empty')).toBeVisible();
      await seedGrammar(page, p.lang);
      await page.getByRole('button', { name: 'Back', exact: true }).click();
      await openPracticeMore(page);
      await page.getByRole('button', { name: `Grammar quiz · ${p.name}` }).click();
      await page.getByTestId('quiz-item').waitFor();
      const types = new Set<string>();
      let asked = 0;
      while (await page.getByTestId('quiz-item').isVisible()) {
        const item = page.getByTestId('quiz-item');
        const type = (await item.getAttribute('data-type'))!;
        await expect(page.getByTestId('quiz-sentence')).toHaveAttribute('lang', p.bcp47);
        await expect(item).toContainText('Counts a little toward your reviews, never toward mastery.');
        const first = !types.has(type);
        if (first) await axe(page);
        if (type === 'order') {
          const pieces = page.getByTestId('quiz-piece');
          await expect(pieces).toHaveCount(4);
          await expect(page.getByTestId('quiz-check')).toBeDisabled();
          for (let k = 0; k < 4; k++) await pieces.nth(k).click();
          await page.getByTestId('quiz-check').click();
        } else if (type === 'mistake') {
          await page.getByTestId('quiz-part').first().click();
        } else {
          const opts = page.getByTestId('quiz-option');
          expect(await opts.count()).toBeGreaterThanOrEqual(2);
          await expect(opts.first()).toHaveAttribute('lang', p.bcp47);
          // keyboard works: focus the first option and press Enter
          await opts.first().focus();
          await page.keyboard.press('Enter');
        }
        const fb = page.getByTestId('feedback');
        await fb.waitFor();
        await expect(page.getByTestId('quiz-answer')).toHaveAttribute('lang', p.bcp47);
        await expect(page.getByTestId('quiz-explain')).not.toBeEmpty();
        // calm: the "not quite" title is amber (never red), and the main button is on screen
        const color = await fb.locator('.fb-head strong').evaluate((el) => getComputedStyle(el).color);
        expect(color).not.toMatch(/^rgb\(2[0-5]\d, [0-4]?\d, [0-4]?\d\)$/);
        await expect(page.getByTestId('quiz-next')).toBeInViewport();
        if (first) await axe(page);
        types.add(type);
        asked++;
        await page.getByTestId('quiz-next').click();
      }
      expect(asked).toBe(8);
      expect(types.size).toBe(5);
      await expect(page.getByTestId('quiz-result')).toContainText(/\d of 8 right/);
      await axe(page);
      const log = (await dump(page, `lingua-worlds:lang-${p.lang}`, 'reviewLog')) as { kind: string; evidenceWeight: number; masteryEligible: boolean; rating?: number; taskType: string; correct: boolean; facet: string }[];
      const quiz = log.filter((e) => e.kind === 'quiz');
      expect(quiz).toHaveLength(8);
      for (const e of quiz) {
        expect(e).toMatchObject({ evidenceWeight: 0.5, masteryEligible: false, facet: 'W' });
        expect(e.rating).toBe(e.correct ? 2 : 1);
        expect(e.taskType).toMatch(/^quiz\.(choose|nuance|order|particle|mistake)$/);
      }
      const cards = (await dump(page, `lingua-worlds:lang-${p.lang}`, 'cards')) as { schedulerVersion: string; reps: number }[];
      expect(cards.filter((c) => c.schedulerVersion !== 'e2e').length).toBeGreaterThan(0);
      expect(await dump(page, `lingua-worlds:lang-${p.lang}`, 'mastery')).toEqual([]);
      // another round starts afresh
      await page.getByRole('button', { name: 'Practise again' }).click();
      await page.getByTestId('quiz-item').waitFor();
    });
