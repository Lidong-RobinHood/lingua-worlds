// ADR-0078: one Spanish course with Spain and Latin American Spanish. Where the other variety says it differently, the
// grammar page shows a note (label in the app language, the form tagged with its own variety). A pack without
// varieties shows no such section (FR).
import { expect, test } from '@playwright/test';
import { axe } from './aiHelpers';
import { onboard, trackForeignRequests } from './helpers';

test('es: a vosotros grammar point shows the Latin American note with its own lang tag', async ({ page }) => {
  const foreign = trackForeignRequests(page);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.goto(`./#/library/es/grammar/${encodeURIComponent('es.gram.ES016')}`);
  const section = page.getByTestId('lib-variety');
  await expect(section).toBeVisible();
  await expect(section.getByRole('heading')).toHaveText('Regional differences');
  const note = section.locator('[data-variety="es-419"]');
  await expect(note).toContainText('Latin America:');
  await expect(note.locator('[lang="es-419"]')).toContainText('ustedes');
  await expect(note).toContainText('vosotros is not used');
  await axe(page, 'library variety note');
  expect(foreign).toEqual([]);
});

test('fr: no variety section (the pack declares no varieties)', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'fr', role: 'study', level: 'B1' }] });
  await page.goto(`./#/library/fr/grammar/${encodeURIComponent('fr.gram.PP01')}`);
  await expect(page.getByTestId('lib-grammar-detail')).toBeVisible();
  await expect(page.getByTestId('lib-variety')).toHaveCount(0);
});
