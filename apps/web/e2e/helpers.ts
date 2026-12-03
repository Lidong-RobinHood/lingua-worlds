import type { Page } from '@playwright/test';

export const APP_ORIGIN = `http://localhost:${process.env.E2E_PORT ?? 4174}`;

/** Every request to another origin (TEST_PLAN E15). */
export function trackForeignRequests(page: Page): string[] {
  const foreign: string[] = [];
  page.on('request', (r) => {
    const u = r.url();
    if (!u.startsWith(APP_ORIGIN) && !u.startsWith('data:') && !u.startsWith('blob:')) foreign.push(u);
  });
  return foreign;
}

/** Reads every row of a store (test-only: e2e code may use browser APIs). */
export async function dump(page: Page, db: string, store: string): Promise<unknown[]> {
  return page.evaluate(
    ([dbName, storeName]) =>
      new Promise<unknown[]>((resolve, reject) => {
        const req = indexedDB.open(dbName!);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const d = req.result;
          if (!d.objectStoreNames.contains(storeName!)) {
            d.close();
            return resolve([]);
          }
          const all = d.transaction(storeName!, 'readonly').objectStore(storeName!).getAll();
          all.onsuccess = () => {
            resolve(all.result);
            d.close();
          };
          all.onerror = () => reject(all.error);
        };
      }),
    [db, store],
  );
}

export interface OnboardOpts {
  extraLangs?: { name: string; level: string; native?: boolean }[];
  packs: { id: string; role: 'study' | 'trial'; level?: string }[];
  /** end on "Check my level" instead of "Go to home". */
  placement?: boolean;
}

export async function onboard(page: Page, o: OnboardOpts): Promise<void> {
  await page.goto('./');
  await page.getByRole('heading', { name: 'Welcome' }).waitFor();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('heading', { name: 'App language' }).waitFor();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('heading', { name: 'Your languages' }).waitFor();
  for (const l of o.extraLangs ?? []) {
    await page.getByLabel('Add a language').selectOption({ label: l.name });
    const card = page.locator('.card', { hasText: l.name });
    await card.getByLabel('Level').selectOption(l.level);
    if (!l.native) await card.getByLabel('How you got it').selectOption('learned');
  }
  await page.getByRole('button', { name: 'Continue' }).click();
  for (const p of o.packs) {
    const card = page.getByTestId(`pack-${p.id}`);
    await card.getByRole('button', { name: p.role === 'study' ? 'Learn it' : 'Just try it' }).click();
    if (p.level) await card.getByLabel('Your level now').selectOption({ label: p.level });
  }
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('heading', { name: 'Explanations in' }).waitFor();
  await page.getByRole('button', { name: 'Continue' }).click();
  if (o.placement) {
    await page.getByRole('button', { name: 'Check my level' }).click();
    // UI_SPEC §3.4 (M4): length choice; the quick 5-minute check is preselected
    await page.getByRole('button', { name: 'Begin' }).click();
    return;
  }
  await page.getByRole('button', { name: 'Go to home' }).click();
  await page.getByRole('heading', { name: 'Hello!' }).waitFor();
}

/** ADR-0047: new and fragile items open with word pieces; switch to the typed input when they do. */
export async function ensureTyping(page: Page): Promise<void> {
  await page.locator('#answer, [data-testid="type-instead"]').first().waitFor();
  const ti = page.getByTestId('type-instead');
  if (await ti.isVisible()) await ti.click();
  await page.locator('#answer').waitFor();
}

/** Types an answer into the current card (switching away from word pieces first). */
export async function typeAnswer(page: Page, text: string): Promise<void> {
  await ensureTyping(page);
  await page.getByLabel('Your answer').fill(text);
}

/** Answers the current recall card correctly by reading its context from lang-<id> (target span). */
export async function correctAnswer(page: Page, lang: string, testId = 'recall'): Promise<string> {
  const card = page.getByTestId(testId);
  const rows = (await dump(page, `lingua-worlds:lang-${lang}`, 'c_contexts')) as { id: string; text: string; unitIds: string[]; json: { targetSpan?: [number, number] } }[];
  // the card can re-render between screens (seen on WebKit): read until its context id names a stored context
  let ctxId: string | null = null;
  let check: string | null = null;
  for (let k = 0; k < 50; k++) {
    await card.waitFor();
    ctxId = await card.getAttribute('data-context');
    check = await card.getAttribute('data-check');
    if (rows.some((r) => r.id === ctxId)) break;
    await page.waitForTimeout(100);
  }
  const ctx = rows.find((r) => r.id === ctxId);
  if (!ctx) throw new Error(`no stored context for card context ${String(ctxId)}`);
  if (check === 'pack') {
    const [a, b] = ctx.json.targetSpan ?? [0, ctx.text.length];
    return ctx.text.slice(a, b);
  }
  const units = (await dump(page, `lingua-worlds:lang-${lang}`, 'c_units')) as { id: string; json: { record: { glosses?: Record<string, string> } } }[];
  const g = units.find((u) => u.id === ctx.unitIds[0])!.json.record.glosses?.en ?? '';
  return g.split(/[;,/]/)[0]!.replace(/\(.*?\)/g, '').trim();
}

/** Runs the whole session; every other item is answered wrongly (exercises "Almost" + "I was right"). */
export async function runSession(page: Page, lang: string, opts: { onFloor?: (kind: string) => Promise<void> } = {}): Promise<{ items: number; sawIntro: boolean; floor: string[]; pretests: number; notices: number }> {
  const floor: string[] = [];
  let pretests = 0;
  let notices = 0;
  let items = 0;
  let sawIntro = false;
  for (let guard = 0; guard < 160; guard++) {
    if (await page.getByRole('heading', { name: 'Nice work' }).isVisible()) break;
    // §11 soft break prompt (30/60-min sessions): dismissed
    if (await page.getByTestId('break-prompt').isVisible()) {
      floor.push('break');
      await page.getByRole('button', { name: 'Carry on' }).click();
      continue;
    }
    // §11 deep blocks: output is written (or spoken) then self-reviewed; capture keeps one phrase; others continue
    const out = page.getByTestId('deep-output');
    if (await out.isVisible()) {
      floor.push('deep-output');
      await opts.onFloor?.('deep-output');
      if ((await out.getAttribute('data-mode')) === 'write') await page.getByLabel('Your text').fill('test one. test two. test three.');
      await page.getByRole('button', { name: 'Look it over' }).click();
      await page.getByTestId('deep-selfreview').waitFor();
      await opts.onFloor?.('deep-selfreview');
      await page.getByRole('button', { name: 'Continue' }).click();
      continue;
    }
    if (await page.getByTestId('deep-capture').isVisible()) {
      floor.push('deep-capture');
      await page.getByLabel('Word or phrase').fill('test');
      await page.getByRole('button', { name: 'Keep', exact: true }).click();
      await page.getByTestId('deep-capture').getByRole('listitem').first().waitFor();
      await page.getByRole('button', { name: 'Continue' }).click();
      continue;
    }
    let deepHit = false;
    for (const k of ['input', 'fluency', 'cando'] as const) {
      if (await page.getByTestId(`deep-${k}`).isVisible()) {
        floor.push(`deep-${k}`);
        await opts.onFloor?.(`deep-${k}`);
        await page.getByRole('button', { name: 'Continue' }).click();
        deepHit = true;
        break;
      }
    }
    if (deepHit) continue;
    const gotIt = page.getByRole('button', { name: 'Got it' });
    if (await gotIt.isVisible()) {
      sawIntro = true;
      await gotIt.click();
      continue;
    }
    if (await page.getByTestId('pretest').isVisible()) {
      pretests++;
      await page.getByRole('button', { name: "I don't know" }).click();
      await page.getByTestId('pretest').waitFor({ state: 'detached' });
      continue;
    }
    const notice = page.getByTestId('notice');
    if (await notice.isVisible()) {
      if (await notice.getByRole('button', { name: 'Continue' }).isVisible()) {
        await notice.getByRole('button', { name: 'Continue' }).click();
        continue;
      }
      const [a, b] = ((await notice.getAttribute('data-span')) ?? '0,0').split(',').map(Number);
      const segs = notice.locator('button.seg');
      const n = await segs.count();
      for (let k = 0; k < n; k++) {
        const st = Number(await segs.nth(k).getAttribute('data-start'));
        if (st >= a! && st < b!) {
          await segs.nth(k).click();
          break;
        }
      }
      notices++;
      await notice.getByText('✓ Right').waitFor();
      continue;
    }
    // §26.3 clean run before a deeper spiral pass: answered correctly and sure (so the new part follows)
    if (await page.getByTestId('cleanrun').isVisible()) {
      await page.getByLabel('Your answer').fill(await correctAnswer(page, lang, 'cleanrun'));
      await page.getByRole('button', { name: 'Check · sure' }).click();
      await page.getByRole('button', { name: 'Next' }).click();
      continue;
    }
    if (await page.getByTestId('cleanrun-later').isVisible()) {
      await page.getByRole('button', { name: 'Next' }).click();
      continue;
    }
    const echo = page.getByTestId('floor-echo');
    if (await echo.isVisible()) {
      await page.getByLabel('Type this line').fill((await echo.getAttribute('data-text')) ?? '');
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      await page.getByRole('button', { name: 'Continue' }).click();
      floor.push('echo');
      continue;
    }
    for (const k of ['opener', 'natural', 'culture'] as const) {
      if (await page.getByTestId(`floor-${k}`).isVisible()) {
        floor.push(k);
        await opts.onFloor?.(k);
        await page.getByRole('button', { name: 'Continue' }).click();
        break;
      }
    }
    const recall = page.getByTestId('recall');
    if (await recall.isVisible()) {
      const wrong = items % 2 === 1;
      const answer = wrong ? 'zzz' : await correctAnswer(page, lang);
      await typeAnswer(page, answer);
      await page.getByRole('button', { name: wrong ? 'Check · not sure' : 'Check · sure' }).click();
      items++;
      if (wrong) {
        await page.getByRole('button', { name: 'I was right' }).click();
        await page.getByText('Counted as right.').waitFor();
      } else {
        await page.getByText('✓ Right').waitFor();
      }
      await page.getByRole('button', { name: 'Next' }).click();
      continue;
    }
    await page.waitForTimeout(100);
  }
  return { items, sawIntro, floor, pretests, notices };
}
