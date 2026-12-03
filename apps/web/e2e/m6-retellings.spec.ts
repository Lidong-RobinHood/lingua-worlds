// UI_SPEC §3.5 / ROADMAP M6 S8 (ADR-0050 Proposed): graded own-words retellings of public-domain stories open in the
// reader on every pack (ES is the proof): "Well-known stories" list, title + level, "retelling inspired by …" credit,
// TL lang on the body, tap-lookup still works, a sentence plays its own clip, play-all steps through the sentences,
// culture note per support language, "AI-drafted, unreviewed". Chromium cannot decode AAC, so a played sentence is
// checked by its clip request (the player then moves on).
import { expect, test } from '@playwright/test';
import { onboard, trackForeignRequests } from './helpers';
import { axe } from './aiHelpers';

const CASES = [
  { lang: 'es', level: 'beginner', bcp: 'es', id: 'es.pd.lechera.a2', title: 'La lechera', credit: /Retelling inspired by “La lechera” by Félix María de Samaniego/ },
  { lang: 'fr', level: 'B1', bcp: 'fr', id: 'fr.pd.chevre-seguin.b2', title: 'La Chèvre de M. Seguin', credit: /Retelling inspired by “La Chèvre de M. Seguin” by Alphonse Daudet/ },
  { lang: 'ja', level: 'N2 (≈ B1–B2)', bcp: 'ja', id: 'ja.pd.kaguya.n2', title: 'かぐや姫', credit: /Retelling inspired by “竹取物語”/ },
] as const;

for (const c of CASES) {
  test(`${c.lang}: a PD retelling opens in the reader, shows its credit and plays a sentence`, async ({ page }) => {
    test.setTimeout(90_000);
    const foreign = trackForeignRequests(page);
    await onboard(page, { packs: [{ id: c.lang, role: 'study', level: c.level }] });
    await page.goto(`./#/read?lang=${c.lang}`);
    await page.getByRole('heading', { name: 'Well-known stories' }).waitFor();
    const item = page.locator(`[data-testid="reader-text"][data-id="${c.id}"]`);
    await expect(item).toContainText(c.title);
    await expect(item.getByTestId('coverage')).toBeVisible();
    await item.click();

    await expect(page.getByTestId('reader-title')).toHaveText(c.title);
    await expect(page.getByTestId('reader-credit')).toHaveText(c.credit);
    await expect(page.getByTestId('reader-credit')).toContainText('public domain');
    await expect(page.getByTestId('reader-body')).toHaveAttribute('lang', new RegExp(`^${c.bcp}`));
    const sentences = page.getByTestId('reader-sentence');
    expect(await sentences.count()).toBeGreaterThanOrEqual(10);
    // tap targets ≥ 44 px (learner verification, finding 5): the sentence ▶ and the tappable words
    const play = (await sentences.first().getByRole('button', { name: /^Listen to this sentence/ }).boundingBox())!;
    expect(play.width).toBeGreaterThanOrEqual(44);
    expect(play.height).toBeGreaterThanOrEqual(44);
    for (const b of await sentences.nth(1).locator('button.seg').all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);

    // one sentence plays its own clip
    const clip = page.waitForRequest((r) => /\/[0-9a-f]{32}\.m4a$/.test(r.url()));
    await sentences.first().getByRole('button', { name: /^Listen to this sentence/ }).click();
    await clip;
    // play-all runs (on a device it highlights each sentence in turn; Chromium skips undecodable clips) and can stop
    await page.getByTestId('reader-play-all').click();
    await expect(page.getByTestId('reader-play-all').or(page.getByTestId('reader-stop'))).toBeVisible();

    // culture note in the support language, translation, unreviewed label
    await page.getByRole('button', { name: 'Culture note' }).click();
    await expect(page.getByTestId('culture-note')).toBeVisible();
    await expect(page.getByTestId('culture-note').locator('p')).toHaveAttribute('lang', 'en');
    await page.getByRole('button', { name: 'Show translation' }).click();
    await expect(page.getByTestId('reader-gloss')).toHaveAttribute('lang', 'en');
    await expect(page.getByText('AI-drafted, unreviewed')).toBeVisible();
    await axe(page);

    // tap-lookup works inside a sentence (a word may or may not be a pack unit; the sheet never invents a gloss)
    await sentences.nth(1).locator('button.seg').first().click();
    await expect(page.getByTestId('lookup')).toBeVisible();
    expect(foreign).toEqual([]);
  });
}
