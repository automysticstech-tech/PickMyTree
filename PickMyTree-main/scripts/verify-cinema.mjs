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
    const context = await browser.newContext(options);
    const page = await context.newPage();
    page.setDefaultNavigationTimeout(15_000);
    page.setDefaultTimeout(10_000);
    const exceptions = [];
    page.on('pageerror', (error) => exceptions.push(error.message));
    await run(page, context);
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

async function hasNoHorizontalOverflow(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
}

test('desktop film plays muted, can pause, and growth seeks in both directions', async () => {
  await withPage({ viewport: { width: 1440, height: 900 } }, async (page) => {
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { level: 1 }).waitFor();
    const film = page.locator('.cinema-hero video');
    await page.waitForFunction(() => {
      const video = document.querySelector('.cinema-hero video');
      return video?.muted && video?.currentTime > 0.1 && !video.paused;
    });
    await page.getByRole('button', { name: 'Pause film' }).first().click();
    assert(await film.evaluate((video) => video.paused));
    await capture(page, 'desktop-opening.png');
    await page.getByRole('link', { name: 'Discover how it works' }).click();
    await page.getByRole('link', { name: 'Follow its growth' }).click();
    const section = page.locator('#growth');
    const player = section.locator('video');
    await page.waitForFunction(() => document.querySelector('#growth video')?.readyState >= 2);
    const scrollToProgress = (fraction) => section.evaluate((element, progress) => {
      const top = window.scrollY + element.getBoundingClientRect().top;
      window.scrollTo(0, top - 72 + (element.offsetHeight - element.firstElementChild.offsetHeight) * progress);
    }, fraction);
    await scrollToProgress(0.68);
    await page.waitForFunction(() => {
      const video = document.querySelector('#growth video');
      return Math.abs(video.currentTime - video.duration * 0.68) < 0.25;
    });
    assert.equal(await section.getByTestId('growth-caption').textContent(), 'Flowering');
    await capture(page, 'desktop-growth.png');
    await scrollToProgress(0.15);
    await page.waitForFunction(() => document.querySelector('#growth video').currentTime < 1.5);
    assert(await player.evaluate((video) => video.paused));
    await hasNoHorizontalOverflow(page);
    await page.locator('#visit').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('#visit .film-image')?.naturalWidth > 0);
    await capture(page, 'desktop-orchard-visit.png');
  });
});

test('mobile navigation, Tamil persistence, and keyboard growth control', async () => {
  await withPage({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
    deviceScaleFactor: 1,
  }, async (page) => {
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { level: 1 }).waitFor();
    await hasNoHorizontalOverflow(page);
    await capture(page, 'mobile-opening.png');
    await page.getByLabel('Language', { exact: true }).selectOption('ta');
    await page.getByRole('heading', { name: /உங்களுக்கென ஒரு மரம்/ }).waitFor();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { name: /உங்களுக்கென ஒரு மரம்/ }).waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'), 'ta');
    await hasNoHorizontalOverflow(page);
    await capture(page, 'mobile-tamil.png');
    await page.setViewportSize({ width: 320, height: 740 });
    await hasNoHorizontalOverflow(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByTestId('button-menu').click();
    await page.getByTestId('link-mobile-adopt').waitFor();
    await page.keyboard.press('Escape');
    await page.getByTestId('link-mobile-adopt').waitFor({ state: 'hidden' });
    const section = page.locator('#growth');
    await section.scrollIntoViewIfNeeded();
    const scrubber = section.getByRole('slider');
    await scrubber.focus();
    await page.keyboard.press('End');
    await page.waitForFunction(() => {
      const video = document.querySelector('#growth video');
      return video.duration - video.currentTime < 0.15;
    });
    assert.equal(await section.getByTestId('growth-caption').textContent(), 'கிளையில் மாம்பழங்கள்');
    await page.keyboard.press('Home');
    await page.waitForFunction(() => document.querySelector('#growth video')?.currentTime < 0.15);
    assert.equal(await section.getByTestId('growth-caption').textContent(), 'விதை');
  });
});

test('reduced motion and media failure keep the page usable', async () => {
  await withPage({ reducedMotion: 'reduce' }, async (page) => {
    const mediaRequests = [];
    page.on('request', (request) => {
      if (/\/cinema\/.*\.mp4$/.test(request.url())) mediaRequests.push(request.url());
    });
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.locator('#growth').scrollIntoViewIfNeeded();
    assert.equal(await page.locator('.cinema video').count(), 0);
    assert.deepEqual(mediaRequests, []);
    assert.equal(await page.locator('#growth .film-image').isVisible(), true);
  });

  await withPage({}, async (page) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: true } });
    });
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { level: 1 }).waitFor();
    await page.locator('#growth').scrollIntoViewIfNeeded();
    assert.equal(await page.locator('.cinema video').count(), 0);
  });

  await withPage({}, async (page) => {
    await page.route('**/cinema/opening*.mp4', (route) => route.abort());
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.locator('.cinema-hero .film-image').waitFor();
    await page.getByRole('link', { name: 'Pick Your Tree', exact: true }).click();
    await page.waitForURL('**/adopt');
    await page.getByText(/tree catalogue/i).first().waitFor();
  });
});

test('orchard visit passes validated enquiry data to the existing API', async () => {
  await withPage({}, async (page) => {
    let payload;
    await page.route('**/api/v1/public/enquiries', async (route) => {
      payload = route.request().postDataJSON();
      await route.fulfill({
        status: 201,
        json: { id: '00000000-0000-4000-8000-000000000000', message: 'Your enquiry has been recorded.' },
      });
    });
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.getByRole('link', { name: 'Plan your orchard visit' }).click();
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
    assert.equal(payload.language, 'en');
  });
});

test('catalogue links use existing tree profiles and anonymous account gates', async () => {
  await withPage({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' }, async (page) => {
    const id = '68fce625-90f8-4700-8d95-fecd4daadf17';
    await page.route('**/api/v1/public/trees', (route) => route.fulfill({
      json: [{ id, treeCode: 'TEST-001', name: 'Test mango', species: 'Mango', variety: 'Neelum',
        farmName: 'Test farm', zone: 'A', status: 'listed', description: 'Catalogue fixture', adoptionEligible: true }],
    }));
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    const pick = page.getByRole('link', { name: 'Pick this tree', exact: true });
    assert.equal(await pick.getAttribute('href'), `/adopt/${id}`);
    assert.equal(await page.getByRole('link', { name: /TEST-001.*Public tree profile/ }).getAttribute('href'), `/adopt/${id}`);
    await hasNoHorizontalOverflow(page);
    for (const path of ['/portal', '/manage/farms', `/checkout/${id}`]) {
      await page.goto(new URL(path, origin).href, { waitUntil: 'domcontentloaded' });
      if (path.startsWith('/checkout')) {
        await page.getByRole('heading', { name: 'This tree is not currently available.' }).waitFor();
      } else {
        await page.getByRole('heading', { name: 'Verified sign-in required.' }).waitFor();
      }
    }
    await page.goto(new URL('/sign-in', origin).href, { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { name: 'Welcome.' }).waitFor();
  });
});
