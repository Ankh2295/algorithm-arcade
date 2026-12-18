import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error;
  });
});

test('pathfinding supports editing, stepping, completion, replay, and reset', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: /Algorithms, made playable/ })).toBeVisible();
  await page.getByRole('button', { name: 'Clear board', exact: true }).click();
  const grid = page.getByRole('grid', { name: 'Pathfinding board' });
  const cell = grid.locator('[data-cell="32"]');
  await cell.click();
  await expect(cell).toHaveAttribute('data-kind', 'wall');
  await cell.click();
  await expect(cell).toHaveAttribute('data-kind', 'empty');
  await page.getByLabel('Playback speed').selectOption('fast');
  await page.getByRole('button', { name: 'Run algorithm', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  const before = await page.getByTestId('step-count').textContent();
  await page.getByRole('button', { name: 'Step forward' }).click();
  await expect(page.getByTestId('step-count')).not.toHaveText(before!);
  await page.getByRole('button', { name: 'Resume', exact: true }).click();
  await expect(page.getByTestId('run-status')).toHaveText('Route found', { timeout: 15000 });
  await expect(page.getByTestId('path-cost')).toHaveText('24');
  await page.getByRole('button', { name: 'Reset visualization' }).click();
  await expect(page.getByTestId('step-count')).toHaveText('0');
});

test('race uses three boards and handles an unreachable destination', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Clear board', exact: true }).click();
  await page.getByRole('button', { name: 'Race mode', exact: true }).click();
  await expect(page.getByRole('grid')).toHaveCount(3);
  await page.getByLabel('Playback speed').selectOption('instant');
  await page.getByRole('button', { name: 'Run algorithm', exact: true }).click();
  await expect(page.getByTestId('run-status')).toHaveText('Race complete');
  await page.getByRole('button', { name: 'Race mode', exact: true }).click();
  const grid = page.getByRole('grid', { name: 'Pathfinding board' });
  for (const cell of [213, 243, 245, 275]) {
    await grid.locator(`[data-cell="${cell}"]`).click();
  }
  await page.getByRole('button', { name: 'Run algorithm', exact: true }).click();
  await expect(page.getByTestId('run-status')).toHaveText('No route found');
  await expect(page.getByTestId('path-cost')).toHaveText('—');
});

test('sorting compares identical inputs and reset stops playback', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('tab', { name: /Sorting Studio/ }).click();
  await page.getByRole('button', { name: 'Compare algorithms', exact: true }).click();
  await expect(page.getByTestId('sort-chart')).toHaveCount(2);
  const initial = await page.getByTestId('sort-chart').first().getAttribute('data-values');
  await expect(page.getByTestId('sort-chart').last()).toHaveAttribute('data-values', initial!);
  await page.getByLabel('Playback speed').selectOption('instant');
  await page.getByRole('button', { name: 'Run algorithm', exact: true }).click();
  await expect(page.getByTestId('run-status')).toHaveText('Sorting complete');
  for (const chart of await page.getByTestId('sort-chart').all()) {
    const values: number[] = JSON.parse((await chart.getAttribute('data-values'))!);
    expect(values).toEqual([...values].sort((a, b) => a - b));
  }
  await page.getByRole('button', { name: 'Reset visualization' }).click();
  await expect(page.getByTestId('sort-chart').first()).toHaveAttribute('data-values', initial!);
});

test('daily puzzle can be completed and its score survives reload', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('tab', { name: /Daily Challenge/ }).click();
  const grid = page.getByRole('grid', { name: 'Daily challenge board' });
  const cells = await grid.locator('[data-cell]').evaluateAll((buttons) =>
    buttons.map((button) => ({
      id: Number(button.getAttribute('data-cell')),
      kind: button.getAttribute('data-kind'),
    })),
  );
  const start = cells.find((cell) => cell.kind === 'start')!.id;
  const goal = cells.find((cell) => cell.kind === 'goal')!.id;
  const walls = new Set(cells.filter((cell) => cell.kind === 'wall').map((cell) => cell.id));
  const queue = [[start]];
  const seen = new Set([start]);
  let solution: number[] = [];
  while (queue.length) {
    const route = queue.shift()!;
    const current = route.at(-1)!;
    if (current === goal) {
      solution = route;
      break;
    }
    for (const next of [current - 19, current + 19, current - 1, current + 1]) {
      if (next < 0 || next >= 209 || walls.has(next) || seen.has(next)) continue;
      if (Math.abs((next % 19) - (current % 19)) > 1) continue;
      seen.add(next);
      queue.push([...route, next]);
    }
  }
  expect(solution.length).toBeGreaterThan(1);
  for (const cell of solution.slice(1)) {
    await grid.locator(`[data-cell="${cell}"]`).click();
  }
  await expect(page.getByTestId('challenge-status')).toContainText('Beautifully solved');
  await page.reload();
  await page.getByRole('tab', { name: /Daily Challenge/ }).click();
  await expect(page.getByTestId('daily-best')).toHaveText(`${solution.length - 1} moves`);
});

test('keyboard editing, reduced motion, and mobile layouts remain usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  const first = page.getByRole('grid').locator('[data-cell="0"]');
  await first.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('grid').locator('[data-cell="1"]')).toHaveAttribute(
    'data-kind',
    'wall',
  );
  await page.getByRole('button', { name: 'Run algorithm', exact: true }).click();
  await expect(page.getByTestId('run-status')).toHaveText('Route found');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});

test('unavailable browser storage is reported without breaking the puzzle', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new DOMException('Storage denied', 'SecurityError');
    };
  });
  await page.goto('./');
  await page.getByRole('tab', { name: /Daily Challenge/ }).click();
  await expect(page.getByRole('status')).toContainText('Progress cannot be saved');
  await expect(page.getByRole('grid', { name: 'Daily challenge board' })).toBeVisible();
});

test('daily keyboard movement stays at the player when an arrow hits a wall', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('tab', { name: /Daily Challenge/ }).click();
  const grid = page.getByRole('grid', { name: 'Daily challenge board' });
  const start = grid.locator('[data-cell="20"]');
  await start.focus();
  await page.keyboard.press('ArrowUp');
  await expect(start).toBeFocused();
  const rightIsWall = (await grid.locator('[data-cell="21"]').getAttribute('data-kind')) === 'wall';
  const next = rightIsWall ? 39 : 21;
  await page.keyboard.press(rightIsWall ? 'ArrowDown' : 'ArrowRight');
  await expect(grid.locator(`[data-cell="${next}"]`)).toHaveClass(/current/);
});

test('all three labs meet automated WCAG 2.2 AA accessibility checks', async ({ page }) => {
  await page.goto('./');
  for (const name of [/Pathfinding Arena/, /Sorting Studio/, /Daily Challenge/]) {
    await page.getByRole('tab', { name }).click();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  }
});

test('reset cancels in-flight playback and switching labs starts a clean experiment', async ({
  page,
}) => {
  await page.goto('./');
  await page.getByLabel('Playback speed').selectOption('slow');
  await page.getByRole('button', { name: 'Run algorithm', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Reset visualization' }).click();
  await expect(page.getByTestId('run-status')).toHaveText('Ready to explore');
  await expect(page.getByTestId('step-count')).toHaveText('0');
  await page.getByRole('button', { name: 'Run algorithm', exact: true }).click();
  await page.getByRole('tab', { name: /Sorting Studio/ }).click();
  await expect(page.getByTestId('run-status')).toHaveText('Ready to explore');
  await page.getByRole('tab', { name: /Pathfinding Arena/ }).click();
  await expect(page.getByTestId('step-count')).toHaveText('0');
  await expect(page.getByRole('button', { name: 'Run algorithm', exact: true })).toBeVisible();
});

test('touch input draws and erases walls', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Touchscreen interactions run on the mobile device profile.');
  await page.goto('./');
  const cell = page.getByRole('grid').locator('[data-cell="32"]');
  await cell.tap();
  await expect(cell).toHaveAttribute('data-kind', 'wall');
  await cell.tap();
  await expect(cell).toHaveAttribute('data-kind', 'empty');
});
