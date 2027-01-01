import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { projects } from '../src/data/site';
import { columnOf, fewestMoves, isKnightMove, KNIGHT, nameOf, PAWN, rowOf, squares } from '../src/lib/knight';
import { sampleSite } from './samples';

const board = (page: Page) => page.getByRole('group', { name: 'Chess puzzle: catch the white pawn with the black knight' });
const square = (page: Page, name: string) => board(page).getByRole('button', { name: new RegExp(`^${name}`) });
const status = (page: Page) => page.locator('.puzzle').getByRole('status');
const offbook = (page: Page) => page.getByRole('link', { name: 'Play Offbook Chess' });
const again = (page: Page) => page.getByRole('button', { name: 'Play again' });
const reachable = (page: Page) => board(page).getByRole('button', { name: 'the knight can go here' });

const shortest = ['b3', 'c1', 'd3', 'b2'];
const detour = ['b1', 'd2', ...shortest];

/** Clicks or taps the middle of a square, as a visitor would. */
async function press(page: Page, name: string) {
  await board(page).scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await square(page, name).boundingBox())!;
  const [centerX, centerY] = [x + width / 2, y + height / 2];
  if (test.info().project.name === 'phone') await page.touchscreen.tap(centerX, centerY);
  else await page.mouse.click(centerX, centerY);
}

let errors: string[];
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await page.goto('/');
});
test.afterEach(() => expect(errors).toEqual([]));

test('the board in the puzzle is the board in the drawing', async ({ page }) => {
  const middle = (piece: Locator) =>
    piece.evaluate((shape: SVGGraphicsElement) => {
      const { x, y, width, height } = shape.getBBox();
      return [Math.floor((x + width / 2) / 140), Math.floor((y + height / 2) / 140)];
    });
  expect(await middle(page.locator('.knight'))).toEqual([columnOf(KNIGHT), rowOf(KNIGHT)]);
  expect(await middle(page.locator('.pawn'))).toEqual([columnOf(PAWN), rowOf(PAWN)]);
  // 560 x 380 holds four columns of 140 and three rows, the last one cut off.
  await expect(board(page)).toHaveAttribute('viewBox', '0 0 560 380');
  expect(squares).toHaveLength(4 * 3);
});

test('the knight needs at least four moves', () => {
  // Breadth first and written apart from the page's own search: every square the knight can be on after each move.
  const after = [new Set([KNIGHT])];
  while (!after.at(-1)!.has(PAWN) && after.length <= squares.length) {
    const jumps = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]] as const;
    const next = new Set<number>();
    for (const from of after.at(-1)!) {
      for (const [x, y] of jumps) {
        const [column, row] = [(from % 4) + x, Math.floor(from / 4) + y];
        if (column >= 0 && column < 4 && row >= 0 && row < 3) next.add(row * 4 + column);
      }
    }
    after.push(next);
  }
  expect(after.length - 1).toBe(4);
  expect(fewestMoves(KNIGHT, PAWN)).toBe(4);
  expect(fewestMoves(KNIGHT, KNIGHT)).toBe(0);
});

test('knows how a knight moves', () => {
  const from = (square: number) => squares.filter((to) => isKnightMove(square, to)).map(nameOf);
  expect(from(KNIGHT)).toEqual(['b3', 'b1']);
  expect(from(PAWN)).toEqual(['d3', 'd1']);
  expect(from(0)).toEqual(['c2', 'b1']);
});

test('the picture looks the same with and without the puzzle until it is touched', async ({ page, browser }) => {
  const { viewport, deviceScaleFactor, isMobile, hasTouch } = test.info().project.use;
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: viewport!,
    deviceScaleFactor: deviceScaleFactor!,
    isMobile: isMobile!,
    hasTouch: hasTouch!,
  });
  const plain = await context.newPage();
  await plain.goto('/');
  await expect(plain.getByRole('group', { name: /Chess puzzle/ })).toHaveCount(0);
  await plain.keyboard.press('Tab');
  await expect(plain.locator('.square[tabindex]')).toHaveCount(0);

  await expect(status(page)).toBeEmpty();
  const picture = (on: Page) => on.locator('.board').screenshot();
  expect((await picture(page)).equals(await picture(plain))).toBe(true);
  await context.close();
});

test('plays from the first touch to the link, and again', async ({ page }) => {
  await press(page, 'a1');
  await expect(status(page)).toHaveText('Catch the white pawn. Jump to a dot.');
  await expect(reachable(page)).toHaveCount(2);

  for (const name of detour) await press(page, name);
  await expect(status(page)).toHaveText('Caught in 6 moves. It can be done in 4.');
  await expect(offbook(page)).toHaveAttribute('href', projects.find(({ id }) => id === 'offbook-chess')!.link!.href);
  await expect(reachable(page)).toHaveCount(0);
  await press(page, 'd3');
  await expect(status(page)).toHaveText('Caught in 6 moves. It can be done in 4.');

  await again(page).click();
  await expect(offbook(page)).toHaveCount(0);
  await expect(square(page, 'd2')).toBeFocused();
  for (const name of shortest) await press(page, name);
  await expect(status(page)).toHaveText("Caught in 4 moves. It can't be done in fewer.");
  await expect(page.locator('.project h2 button')).toHaveAttribute('aria-expanded', 'true');
});

test('refuses every square that is not a knight move away', async ({ page }) => {
  await press(page, 'd2');
  for (const name of squares.map(nameOf).filter((name) => !['d2', 'b3', 'b1'].includes(name))) {
    await press(page, name);
    await expect(status(page)).toHaveText("A knight can't go there. Try a dot.");
    await expect(square(page, 'd2')).toHaveAccessibleName('d2, black knight');
  }
  await press(page, 'b3');
  await expect(status(page)).toHaveText('Moves: 1');
});

test('works with only a keyboard', async ({ page }) => {
  await page.getByRole('link', { name: 'Play it' }).focus();
  await page.keyboard.press('Tab');
  await expect(square(page, 'd2')).toBeFocused();
  await expect(square(page, 'd2').locator('rect')).toHaveCSS('stroke', 'rgb(255, 255, 255)');
  await page.keyboard.press('Enter');
  await expect(status(page)).toHaveText('Catch the white pawn. Pick a dot with the arrow keys, then press Enter.');

  const routes = [
    ['ArrowDown', 'ArrowLeft', 'ArrowLeft', 'Enter'],
    ['ArrowUp', 'ArrowUp', 'ArrowRight', 'Space'],
    ['ArrowDown', 'ArrowDown', 'ArrowRight', 'Enter'],
    // The extra step down stays on the board.
    ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowLeft', 'Enter'],
  ];
  for (const key of routes.flat()) await page.keyboard.press(key);
  await expect(status(page)).toHaveText("Caught in 4 moves. It can't be done in fewer.");
  await page.keyboard.press('Tab');
  await expect(offbook(page)).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(square(page, 'd2')).toBeFocused();
  await expect(reachable(page)).toHaveCount(2);
});

test('a mouse can drag the knight, and a wrong drop puts it back', async ({ page }) => {
  test.skip(test.info().project.name === 'phone', 'A finger taps instead, so that the page still scrolls.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await board(page).scrollIntoViewIfNeeded();
  const knight = page.locator('.knight');
  const home = await knight.boundingBox();
  const drag = async (from: string, to: string) => {
    const [start, end] = [(await square(page, from).boundingBox())!, (await square(page, to).boundingBox())!];
    await page.mouse.move(start.x + 70, start.y + 70);
    await page.mouse.down();
    await page.mouse.move(end.x + 70, end.y + 50, { steps: 4 });
    await page.mouse.up();
  };
  await drag('d2', 'c2');
  await expect(status(page)).toHaveText("A knight can't go there. Try a dot.");
  expect(await knight.boundingBox()).toEqual(home);
  await drag('d2', 'b1');
  await expect(status(page)).toHaveText('Moves: 1');
  await expect(square(page, 'b1')).toHaveAccessibleName('b1, black knight');
});

test('swiping over the knight scrolls the page', async ({ page }) => {
  test.skip(test.info().project.name !== 'phone', 'Only for touch screens.');
  await board(page).scrollIntoViewIfNeeded();
  const { x, y } = (await square(page, 'd2').boundingBox())!;
  const before = await page.evaluate(() => scrollY);
  const finger = await page.context().newCDPSession(page);
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', ...touchPoints: { x: number; y: number }[]) =>
    finger.send('Input.dispatchTouchEvent', { type, touchPoints });
  await touch('touchStart', { x: x + 40, y: y + 40 });
  for (const down of [40, 80, 120, 160, 200]) await touch('touchMove', { x: x + 40, y: y + 40 + down });
  await touch('touchEnd');
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(before);
  await expect(status(page)).toBeEmpty();
});

test('a closed row keeps the puzzle out of reach', async ({ page }) => {
  const row = page.locator('.project h2 button');
  await row.click();
  await expect(square(page, 'd2')).toHaveCount(0);
  await row.focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Message me on LinkedIn' })).toBeFocused();
});

test('has no accessibility problems before, during and after the puzzle', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const check = async () => {
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' ')}`)).toEqual([]);
  };
  // The sample site keeps this row closed at first.
  await page.goto(sampleSite);
  await page.getByRole('button', { name: 'Offbook Chess' }).click();
  for (const time of ['day', 'dusk', 'night']) {
    await page.getByRole('button', { name: time, exact: true }).click();
    await check();
  }
  await square(page, 'd2').press('Enter');
  await square(page, 'b3').press('Enter');
  await check();
  for (const name of shortest.slice(1)) await square(page, name).press('Enter');
  await expect(again(page)).toBeVisible();
  await check();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
