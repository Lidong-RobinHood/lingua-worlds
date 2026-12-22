// ADR-0097 "Light on the phone": course sentences are hosted; the device keeps the learner's own data and what the current and
// next lesson need. Offline: the app opens, private data is there, the next (prepared) lesson works, what needs the web says
// so in one calm line (no blank screen, no endless spinner). Also: the hosted pieces are the only copy of the sentences.
import { expect, test } from '@playwright/test';
import { dump, onboard, runSession, startSession } from './helpers';

test('ES: after a lesson the phone keeps own data and the next lesson; offline the rest says so calmly', async ({ page, context }) => {
  test.setTimeout(300_000);
  await page.goto('./');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.waitForTimeout(3000);
  await page.reload(); // the service worker controls the page, like on a returning visit
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await startSession(page, 5);
  const done = await runSession(page, 'es');
  expect(done.finished).toBe(true);
  const events = (await dump(page, 'lingua-worlds:lang-es', 'reviewLog')).length;
  expect(events).toBeGreaterThan(0);
  await page.waitForTimeout(6000); // the next lesson is prepared quietly

  // the sentences are not all on the phone: only the pieces this learner needs
  const local = (await dump(page, 'lingua-worlds:lang-es', 'c_contexts')).length;
  expect(local).toBeGreaterThan(0);
  expect(local).toBeLessThan(5000); // the Spanish course has about 25,000
  const sentenceCaches = await page.evaluate(async () => (await caches.keys()).filter((n) => /pack-content/.test(n)));
  expect(sentenceCaches).toEqual([]); // no second copy of whole sentence files

  // the partner's screens are fetched when its list opens (ADR-0093/0098 keep them out of the install): visit once, as a learner would
  await page.goto('about:blank');
  await page.goto('./#/phrase');
  await expect(page.getByTestId('find-input')).toBeVisible();
  await page.waitForTimeout(2000);
  await page.goto('about:blank');
  await page.goto('./');
  await page.waitForTimeout(1000);

  await context.setOffline(true);
  await page.goto('./#/');
  await page.reload();
  await page.getByTestId('journal').waitFor();
  expect((await dump(page, 'lingua-worlds:lang-es', 'reviewLog')).length).toBe(events);
  // "How do I say…?" needs the hosted search file: one calm line, no spinner
  await page.evaluate(() => (location.hash = '#/phrase'));
  await page.reload();
  await expect(page.getByTestId('needs-internet')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('find-preparing')).toHaveCount(0);
  // the next lesson opens and shows its first card from what was prepared
  await page.evaluate(() => (location.hash = '#/'));
  await page.reload();
  await startSession(page, 5);
  await page.getByTestId('getting-ready').waitFor({ state: 'detached', timeout: 30_000 });
  await expect(page.getByTestId('needs-internet')).toHaveCount(0);
  // back online: the finder works again
  await context.setOffline(false);
  await page.goto('about:blank'); // leaves the running lesson (its leave guard only asks on in-app navigation)
  await page.goto('./#/phrase');
  await page.getByTestId('find-input').fill('where is the station');
  await expect(page.getByTestId('find-go')).toBeEnabled({ timeout: 60_000 });
});
