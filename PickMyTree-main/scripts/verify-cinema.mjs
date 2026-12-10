import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const origin = process.env.CINEMA_URL ?? 'http://127.0.0.1:3000';
const captures = process.env.CINEMA_SCREENSHOTS;

async function withPage(options, run) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage(options);
    page.setDefaultTimeout(12_000);
    const exceptions = [];
    page.on('pageerror', (error) => exceptions.push(error.message));
    await run(page);
    assert.deepEqual(exceptions, []);
  } finally {
    await browser.close();
  }
}

async function capture(page, file) {
  if (!captures) return;
  await mkdir(captures, { recursive: true });
  await page.screenshot({ path: join(captures, file), animations: 'disabled' });
}

async function seekTo(page, cue, seconds, offset = 1) {
  await page.locator(`[data-journey-cue="${cue}"]`).evaluate((panel, delta) => {
    window.scrollTo(0, window.scrollY + panel.getBoundingClientRect().top + delta);
  }, offset);
  await page.waitForFunction(({ cue, seconds }) => {
    const video = document.querySelector('.journey video');
    return video && !video.seeking && Math.abs(video.currentTime - seconds) < 0.23 &&
      document.querySelector(`[data-journey-cue="${cue}"]`).classList.contains('is-current');
  }, { cue, seconds });
}

async function hasNoHorizontalOverflow(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
}

test('one persistent full-viewport film seeks forward and backward across chapters', async () => {
  await withPage({ viewport: { width: 1440, height: 900 } }, async (page) => {
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    const heading = page.getByRole('heading', { level: 1 });
    assert.match(await heading.textContent(), /A tree of your own/);
    const video = page.locator('.journey video');
    await page.waitForFunction(() => document.querySelector('.journey-video-ready')?.readyState >= 2);
    assert.equal(await video.count(), 1);
    assert(await video.evaluate((node) => node.muted && !node.controls));
    assert.deepEqual(await page.locator('.journey-stage').evaluate((stage) => [
      Math.round(stage.getBoundingClientRect().width) === document.documentElement.clientWidth,
      Math.round(stage.getBoundingClientRect().height) === window.innerHeight,
    ]), [true, true]);
    assert.equal(await heading.locator('.journey-word').first().evaluate((node) => getComputedStyle(node).animationName), 'journey-reveal');
    await video.evaluate((node) => node.dataset.testPersistent = 'yes');
    await capture(page, 'desktop-opening.png');
    await page.locator('.journey-rail a[href="#growth"]').click();
    await seekTo(page, 6, 503 / 24);
    assert.equal(await page.locator('.journey-rail [aria-current]').getAttribute('href'), '#growth');
    await seekTo(page, 10, 569 / 24);
    await capture(page, 'desktop-growth.png');
    await seekTo(page, 7, 516 / 24);
    await seekTo(page, 15, 788 / 24);
    await capture(page, 'desktop-orchard-visit.png');
    await seekTo(page, 20, 1124 / 24);
    await capture(page, 'desktop-delivery.png');
    const finaleOffset = await page.locator('#closing').evaluate((panel) => (panel.offsetHeight - innerHeight) * 0.73);
    await seekTo(page, 22, 1347 / 24, finaleOffset);
    await capture(page, 'desktop-finale.png');
    await seekTo(page, 5, 407 / 24);
    assert.equal(await video.getAttribute('data-test-persistent'), 'yes');
    await page.getByRole('button', { name: 'Pause film motion' }).click();
    assert.equal(await video.count(), 0);
    await page.getByRole('button', { name: 'Resume film motion' }).click();
    await page.waitForFunction(() => Math.abs(document.querySelector('.journey video')?.currentTime - 407 / 24) < 0.23);
    await hasNoHorizontalOverflow(page);
  });
});

test('mobile uses its own source, chapter menu, and full Tamil word animations', async () => {
  await withPage({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 1, hasTouch: true }, async (page) => {
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('.journey video')?.currentSrc.endsWith('journey-mobile.mp4'));
    await hasNoHorizontalOverflow(page);
    await page.getByLabel('Language', { exact: true }).selectOption('ta');
    await page.reload({ waitUntil: 'domcontentloaded' });
    const heading = page.getByRole('heading', { level: 1 });
    assert.match(await heading.textContent(), /உங்களுக்கென ஒரு மரம்/);
    assert.equal(await heading.locator('.journey-word').first().textContent(), 'உங்களுக்கென');
    assert.equal(await page.locator('html').getAttribute('lang'), 'ta');
    await page.waitForFunction(() => document.querySelector('.journey-video-ready')?.readyState >= 2);
    await capture(page, 'mobile-tamil.png');
    await page.locator('.journey-menu summary').click();
    await page.locator('.journey-menu a[href="#growth"]').click();
    assert.equal(await page.locator('.journey-menu').getAttribute('open'), null);
    await seekTo(page, 10, 569 / 24);
    await hasNoHorizontalOverflow(page);
    await page.setViewportSize({ width: 320, height: 670 });
    await hasNoHorizontalOverflow(page);
  });
});

test('reduced motion and media failures retain the story and catalogue shortcut', async () => {
  await withPage({ reducedMotion: 'reduce' }, async (page) => {
    const requests = [];
    page.on('request', (request) => { if (request.url().endsWith('.mp4')) requests.push(request.url()); });
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.locator('#growth').evaluate((panel) => panel.scrollIntoView());
    await page.waitForFunction(() => document.querySelector('.journey-poster')?.src.endsWith('growth.webp'));
    assert.equal(await page.locator('.journey video').count(), 0);
    assert.deepEqual(requests, []);
    assert.equal(await page.locator('#growth .journey-word').first().evaluate((node) => getComputedStyle(node).animationName), 'none');
  });
  await withPage({}, async (page) => {
    await page.route('**/cinema/journey-*.mp4', (route) => route.abort());
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.locator('.journey-static').waitFor();
    await page.getByRole('link', { name: /Skip film/ }).click();
    await page.waitForURL('**/adopt');
    await page.getByText('Tree catalogue', { exact: true }).waitFor();
  });
});

test('visit enquiry validates input and keeps the existing API contract', async () => {
  await withPage({ reducedMotion: 'reduce' }, async (page) => {
    let payload;
    await page.route('**/api/v1/public/enquiries', async (route) => {
      payload = route.request().postDataJSON();
      await route.fulfill({ status: 201, json: { id: '00000000-0000-4000-8000-000000000000', message: 'Your enquiry has been recorded.' } });
    });
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.getByRole('link', { name: 'Plan your orchard visit' }).first().click();
    await page.waitForURL('**/contact?kind=visit');
    assert.equal(await page.getByTestId('button-kind-visit').getAttribute('aria-pressed'), 'true');
    await page.getByTestId('button-submit-enquiry').click();
    await page.getByText('Please share your name', { exact: true }).waitFor();
    assert.equal(payload, undefined);
    await page.getByTestId('input-name').fill('Browser Test');
    await page.getByTestId('input-email').fill('browser-test@example.invalid');
    await page.getByTestId('input-message').fill('Could four people visit on a Saturday morning?');
    await page.getByTestId('checkbox-consent').click();
    await page.getByTestId('button-submit-enquiry').click();
    await page.getByTestId('state-enquiry-success').waitFor();
    assert.equal(payload.kind, 'visit');
    assert.equal(payload.consent, true);
  });
});

test('profile, catalogue and private access use existing routes', async () => {
  await withPage({ reducedMotion: 'reduce' }, async (page) => {
    const id = '68fce625-90f8-4700-8d95-fecd4daadf17';
    await page.route('**/api/v1/public/trees', (route) => route.fulfill({
      json: [{ id, treeCode: 'TEST-001', name: 'Test mango', species: 'Mango', variety: 'Neelum',
        farmName: 'Test farm', zone: 'A', status: 'listed', description: 'Catalogue fixture', adoptionEligible: true }],
    }));
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    assert.equal(await page.getByRole('link', { name: /Public tree profile.*TEST-001/ }).getAttribute('href'), `/adopt/${id}`);
    assert.equal(await page.getByRole('link', { name: 'Pick your tree today' }).getAttribute('href'), '/adopt');
    for (const path of ['/portal', '/manage/farms']) {
      await page.goto(new URL(path, origin).href, { waitUntil: 'domcontentloaded' });
      await page.getByRole('heading', { name: 'Verified sign-in required.' }).waitFor();
    }
    await page.goto(new URL(`/checkout/${id}`, origin).href, { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { name: 'This tree is not currently available.' }).waitFor();
    await page.goto(new URL('/sign-in', origin).href, { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { name: 'Welcome.' }).waitFor();
  });
});
