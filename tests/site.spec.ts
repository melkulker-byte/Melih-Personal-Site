import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { hasPlaceholders, person, readyProjects } from '../src/data/site';
import { finished, sampleSite, unfinished } from './samples';

const hero = (page: Page) => page.locator('.hero');
const rows = (page: Page) => page.locator('.project button');

let errors: string[];
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await page.goto('/');
});
test.afterEach(() => expect(errors).toEqual([]));

test('shows the name, the skyline and only the projects that have their words', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1, name: person.name })).toBeVisible();
  await expect(page.getByRole('img', { name: /Boston skyline/ })).toBeVisible();
  await expect(rows(page)).toHaveText(readyProjects.map((project) => project.title));
});

test('a project shows up once all its words are in', async ({ page }) => {
  const response = await page.goto(sampleSite);
  await expect(rows(page)).toHaveText([...finished, ...readyProjects].map((project) => project.title));
  const html = await response!.text();
  for (const { id } of finished) expect(html).toContain(id);
  for (const { id } of unfinished) expect(html).not.toContain(id);
  await expect(page.locator('meta[name="robots"][content="noindex"]')).toHaveCount(1);
});

test('changes the time of day with the buttons and with the sun', async ({ page }) => {
  await expect(hero(page)).toHaveCSS('background-color', 'rgb(143, 211, 255)');
  await page.getByRole('button', { name: 'dusk sky' }).click();
  await expect(hero(page)).toHaveCSS('background-color', 'rgb(255, 122, 95)');
  await expect(page.getByRole('button', { name: 'dusk sky' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'day sky' })).toHaveAttribute('aria-pressed', 'false');

  const sun = page.getByRole('button', { name: 'Change the time of day' });
  await sun.press('Enter');
  await expect(hero(page)).toHaveCSS('background-color', 'rgb(22, 10, 74)');
  await sun.press('Enter');
  await expect(hero(page)).toHaveCSS('background-color', 'rgb(143, 211, 255)');
});

test('opens one project at a time and closes it again', async ({ page }) => {
  await page.goto(sampleSite);
  const first = page.getByText(finished[0]!.text);
  await expect(first).toBeVisible();
  await rows(page).nth(1).click();
  await expect(rows(page).nth(1)).toHaveAttribute('aria-expanded', 'true');
  await expect(rows(page).nth(0)).toHaveAttribute('aria-expanded', 'false');
  // A closed row must also be out of reach for the keyboard and for screen readers.
  await expect(first).toBeHidden();
  await rows(page).nth(1).click();
  await expect(rows(page).nth(1)).toHaveAttribute('aria-expanded', 'false');
});

test('links go to the right places', async ({ page }) => {
  await expect(page.getByRole('link', { name: 'Play it: Offbook Chess' })).toHaveAttribute('href', readyProjects[0]!.link!.href);
  await expect(page.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', person.github);
  await expect(page.getByRole('link', { name: 'LinkedIn', exact: true })).toHaveAttribute('href', person.linkedin);
});

test('names say what a link opens and what a button changes', async ({ page }) => {
  // Each name starts with the words on the screen, because people also say those words to click.
  const names = { day: 'day sky', dusk: 'dusk sky', night: 'night sky', 'Play it': 'Play it: Offbook Chess' };
  for (const [words, name] of Object.entries(names)) {
    await expect(page.getByText(words, { exact: true })).toHaveAccessibleName(name);
  }

  // A new project gets a clear name by itself.
  await page.goto(sampleSite);
  await expect(page.getByText('Try it', { exact: true })).toHaveAccessibleName('Try it: Sample one');
});

test('has no accessibility problems at any time of day', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // The sample site has more rows, in more colors.
  await page.goto(sampleSite);
  for (const time of ['day', 'dusk', 'night']) {
    await page.getByRole('button', { name: `${time} sky` }).click();
    for (const row of await rows(page).all()) {
      if ((await row.getAttribute('aria-expanded')) === 'false') await row.click();
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' ')}`)).toEqual([]);
    }
  }
});

test('the train crosses the whole city, from off the left edge to off the right', async ({ page }) => {
  const trainAt = (progress: number) =>
    page.locator('.train').evaluate((train, progress) => {
      const [ride] = train.getAnimations();
      ride!.pause();
      ride!.currentTime = Number(ride!.effect!.getTiming().duration) * progress;
      const { left, right } = train.getBoundingClientRect();
      return { left, right };
    }, progress);
  expect((await trainAt(0)).right).toBeLessThanOrEqual(0);
  expect((await trainAt(0.9)).left).toBeGreaterThanOrEqual(page.viewportSize()!.width);
});

test('project pictures keep their shape on every screen', async ({ page }) => {
  for (const width of [390, 768, 1280, 1920, 2560]) {
    await page.setViewportSize({ width, height: 1000 });
    const box = (await page.locator('.content > svg').first().boundingBox())!;
    expect(box.width / box.height, `${width}px`).toBeCloseTo(560 / 380, 1);
  }
});

test('stands still when the visitor asks for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('never scrolls sideways, from small phones to wide screens', async ({ page }) => {
  for (const width of [320, 390, 768, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width}px`).toBeLessThanOrEqual(0);
  }
});

test('stays out of search engines only while there are placeholders', async ({ page }) => {
  await expect(page.locator('meta[name="robots"][content="noindex"]')).toHaveCount(hasPlaceholders ? 1 : 0);
});

test('shows every project without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(sampleSite);
  for (const project of [...finished, ...readyProjects]) await expect(page.getByText(project.fact).first()).toBeVisible();
  await context.close();
});

test('has its own page for wrong addresses', async ({ page }) => {
  errors = [];
  const response = await page.goto('/nothing-here');
  expect(response!.status()).toBe(404);
  await expect(page.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/');
  errors = []; // the browser logs the 404 itself
});
