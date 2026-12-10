import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const origin = process.env.CINEMA_URL ?? 'http://127.0.0.1:3000';
const captures = process.env.CINEMA_SCREENSHOTS;
const { revision } = JSON.parse(await readFile(new URL('../artifacts/pick-a-tree/src/lib/cinema-release.json', import.meta.url)));
const cinemaPath = `/cinema/${revision}/`;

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
    const surface = document.querySelector('canvas.journey-video-ready');
    return video && !video.seeking && surface && Math.abs(Number(surface.dataset.frame) / 24 - seconds) < 0.23 &&
      document.querySelector(`[data-journey-cue="${cue}"]`).classList.contains('is-current');
  }, { cue, seconds });
}

async function hasNoHorizontalOverflow(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
}

test('one persistent full-viewport film seeks forward and backward across chapters', async () => {
  await withPage({ viewport: { width: 1440, height: 900 } }, async (page) => {
    const mediaRequests = new Set();
    page.on('request', (request) => {
      const path = new URL(request.url()).pathname;
      if (path.includes('/cinema/')) mediaRequests.add(path);
    });
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    const heading = page.getByRole('heading', { level: 1 });
    assert.match(await heading.textContent(), /A Tree of Your Own/);
    const video = page.locator('.journey video');
    await page.locator('canvas.journey-video-ready').waitFor();
    assert.equal(await video.count(), 1);
    assert(await page.locator('canvas.journey-video-ready').evaluate((canvas) => {
      const { data } = canvas.getContext('2d').getImageData(500, 250, 24, 24);
      return data.some((channel, index) => index % 4 !== 3 && channel > 32);
    }), 'the first presentation should contain visible orchard pixels');
    assert(await video.evaluate((node) => node.muted && !node.controls));
    assert.equal(new URL(await video.evaluate((node) => node.currentSrc)).pathname, `${cinemaPath}journey.mp4`);
    assert(Math.abs(await video.evaluate((node) => node.duration) - 1364 / 24) < 0.05);
    assert(mediaRequests.has(`${cinemaPath}journey.mp4`));
    assert(mediaRequests.has(`${cinemaPath}opening.webp`));
    assert([...mediaRequests].every((path) => path.startsWith(cinemaPath)));
    assert.deepEqual(await page.locator('.journey-stage').evaluate((stage) => [
      Math.round(stage.getBoundingClientRect().width) === document.documentElement.clientWidth,
      Math.round(stage.getBoundingClientRect().height) === window.innerHeight,
    ]), [true, true]);
    await seekTo(page, 69, 69 / 24);
    assert.equal(await heading.locator('.journey-word').first().evaluate((node) => getComputedStyle(node).animationName), 'journey-reveal');
    await video.evaluate((node) => node.dataset.testPersistent = 'yes');
    await capture(page, 'desktop-opening.png');
    await page.locator('.journey-rail a[href="#growth"]').click();
    await seekTo(page, 503, 503 / 24);
    assert.equal(await page.locator('.journey-rail [aria-current]').getAttribute('href'), '#growth');
    await seekTo(page, 569, 569 / 24);
    await capture(page, 'desktop-growth.png');
    await seekTo(page, 593, 593 / 24);
    assert.equal(await page.locator('.journey-rail [aria-current]').getAttribute('href'), '#growth');
    await capture(page, 'desktop-flowering.png');
    await seekTo(page, 516, 516 / 24);
    await seekTo(page, 788, 788 / 24);
    await capture(page, 'desktop-orchard-visit.png');
    await seekTo(page, 1124, 1124 / 24);
    await capture(page, 'desktop-delivery.png');
    await seekTo(page, 1076, 1076 / 24);
    assert.equal(await page.getByRole('link', { name: 'View delivery updates' }).getAttribute('href'), '/portal');
    await seekTo(page, 1159, 1159 / 24);
    assert.equal(await page.locator('[data-journey-cue="1159"] h2 .sr-only').last().textContent(), 'The Joy of Family.');
    const finaleOffset = await page.locator('[data-journey-cue="1305"]').evaluate((panel) => (panel.offsetHeight - innerHeight) * 0.73);
    await seekTo(page, 1305, 1347 / 24, finaleOffset);
    await capture(page, 'desktop-finale.png');
    await seekTo(page, 407, 407 / 24);
    assert.equal(await video.getAttribute('data-test-persistent'), 'yes');
    const surface = page.locator('canvas.journey-video-ready');
    await page.getByRole('button', { name: 'Resume cinematic journey' }).click();
    await page.getByRole('button', { name: 'Pause cinematic journey' }).click();
    const held = await surface.getAttribute('data-frame');
    assert.equal(await video.count(), 1);
    await page.waitForFunction((frame) => document.querySelector('canvas')?.dataset.frame === frame, held);
    await page.getByRole('button', { name: 'Resume cinematic journey' }).click();
    await page.waitForFunction((frame) => Number(document.querySelector('canvas')?.dataset.frame) > Number(frame), held);
    await hasNoHorizontalOverflow(page);
  });
});

test('mobile uses the native-size master derivative, chapter menu, and Tamil word animations', async () => {
  await withPage({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 1, hasTouch: true }, async (page) => {
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction((path) => document.querySelector('.journey video')?.currentSrc.endsWith(path), `${cinemaPath}journey.mp4`);
    await hasNoHorizontalOverflow(page);
    await page.getByLabel('Language', { exact: true }).selectOption('ta');
    await page.reload({ waitUntil: 'domcontentloaded' });
    const heading = page.getByRole('heading', { level: 1 });
    assert.match(await heading.textContent(), /உங்களுக்கென ஒரு மரம்/);
    assert.equal(await heading.locator('.journey-word').first().textContent(), 'உங்களுக்கென');
    assert.equal(await page.locator('html').getAttribute('lang'), 'ta');
    await page.locator('canvas.journey-video-ready').waitFor();
    await seekTo(page, 69, 69 / 24);
    await capture(page, 'mobile-tamil.png');
    await page.locator('.journey-menu summary').click();
    await page.locator('.journey-menu a[href="#growth"]').click();
    assert.equal(await page.locator('.journey-menu').getAttribute('open'), null);
    await seekTo(page, 569, 569 / 24);
    await hasNoHorizontalOverflow(page);
    await page.locator('.journey video').evaluate((video) => video.dataset.testPersistent = 'yes');
    await seekTo(page, 1159, 1159 / 24);
    await page.locator('.journey-portrait-backdrop').waitFor();
    assert.equal(await page.locator('[data-journey-cue="1159"] h2 .sr-only').first().textContent(), 'இயற்கையின் சுவை…');
    assert(await page.locator('.journey-stage canvas').evaluate((canvas) => {
      const bounds = canvas.getBoundingClientRect();
      return Math.round(bounds.width) === document.documentElement.clientWidth && bounds.height < window.innerHeight * 0.65;
    }));
    await hasNoHorizontalOverflow(page);
    await page.setViewportSize({ width: 850, height: 670 });
    await seekTo(page, 569, 569 / 24);
    assert.equal(await page.locator('.journey video').getAttribute('data-test-persistent'), 'yes');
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
    await page.route('**/cinema/*/journey.mp4', (route) => route.abort());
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

test('returning visits resolve the current film and no service worker owns the page', async () => {
  await withPage({ viewport: { width: 1440, height: 900 } }, async (page) => {
    const requested = new Set();
    page.on('request', (request) => {
      const path = new URL(request.url()).pathname;
      if (path.includes('/cinema/')) requested.add(path);
    });
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.locator('canvas.journey-video-ready').waitFor();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.locator('canvas.journey-video-ready').waitFor();
    assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), 0);
    assert(requested.has(`${cinemaPath}journey.mp4`));
    assert([...requested].every((path) => path.startsWith(cinemaPath)));
  });
});

test('the authenticated mobile navigation opens, closes with Escape, and follows existing routes', async () => {
  await withPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }, async (page) => {
    await page.route('**/api/v1/me', (route) => route.fulfill({
      json: { id: 'customer-fixture', displayName: 'Anjali', roles: [], profile: { displayName: 'Anjali' } },
    }));
    await page.route('**/api/v1/me/dashboard', (route) => route.fulfill({
      json: { adoptions: [], harvests: [], orders: [], tickets: [], notifications: [] },
    }));
    await page.goto(new URL('/portal', origin).href, { waitUntil: 'domcontentloaded' });
    const menu = page.getByRole('button', { name: 'Open account navigation' });
    const drawer = page.getByRole('dialog', { name: 'Customer portal' });
    await menu.click();
    await drawer.waitFor();
    assert.equal(await drawer.getByRole('link', { name: 'Overview' }).getAttribute('aria-current'), 'page');
    await page.keyboard.press('Escape');
    await drawer.waitFor({ state: 'hidden' });
    assert(await menu.evaluate((element) => document.activeElement === element));
    await menu.click();
    await drawer.getByRole('link', { name: 'My Trees' }).click();
    await page.waitForURL('**/portal/trees');
    await drawer.waitFor({ state: 'hidden' });
    await page.getByRole('heading', { name: 'My Trees', exact: true }).waitFor();
    await capture(page, 'mobile-portal.png');
  });
});

test('rapid reversals keep a visible frame and settle on the final scroll target', async () => {
  await withPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 }, async (page) => {
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.locator('canvas.journey-video-ready').waitFor();
    await page.mouse.move(960, 540);
    const beforeWheel = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, 180);
    await page.waitForFunction((start) => window.scrollY >= start + 170 &&
      Number(document.querySelector('canvas').dataset.frame) > 8 &&
      document.querySelector('.journey').dataset.mode === 'manual', beforeWheel);
    const forward = await page.evaluate(() => [window.scrollY, Number(document.querySelector('canvas').dataset.frame)]);
    await page.mouse.wheel(0, -150);
    await page.waitForFunction(([position, frame]) => window.scrollY < position - 140 &&
      Number(document.querySelector('canvas')?.dataset.frame) < frame, forward);
    await seekTo(page, 569, 569 / 24);
    const observed = await page.evaluate(async () => {
      const canvas = document.querySelector('.journey canvas');
      const video = document.querySelector('.journey video');
      const duringSeeks = [];
      const observe = () => {
        duringSeeks.push({ frame: Number(canvas.dataset.frame), visible: getComputedStyle(canvas).visibility });
      };
      video.addEventListener('seeking', observe);
      for (const cue of [1305, 0, 1005, 407, 1124, 516, 788]) {
        const panel = document.querySelector(`[data-journey-cue="${cue}"]`);
        window.scrollTo({ top: window.scrollY + panel.getBoundingClientRect().top + 1, behavior: 'instant' });
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        observe();
      }
      video.removeEventListener('seeking', observe);
      return { duringSeeks, width: canvas.width, height: canvas.height };
    });
    assert.deepEqual([observed.width, observed.height], [1280, 720]);
    assert(observed.duringSeeks.every(({ frame, visible }) => Number.isFinite(frame) && visible === 'visible'));
    await seekTo(page, 788, 788 / 24);
    await capture(page, 'desktop-retina-orchard.png');
    await page.reload({ waitUntil: 'load' });
    await page.locator('canvas.journey-video-ready').waitFor();
    assert.equal(await page.locator('.journey').getAttribute('data-mode'), 'manual');
    await seekTo(page, 407, 407 / 24);
  });
});


test('the film starts on the orchard, advances unattended, pauses on input and resumes in place', async () => {
  await withPage({ viewport: { width: 1440, height: 900 } }, async (page) => {
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    const journey = page.locator('.journey');
    const surface = page.locator('canvas.journey-video-ready');
    await surface.waitFor();
    assert.equal(await journey.getAttribute('data-mode'), 'automatic');
    assert.equal(await page.locator('.journey-stage').getAttribute('data-chapter'), 'opening');
    const native = await page.locator('.journey video').evaluate(async (video) => {
      let seeks = 0;
      const count = () => seeks++;
      video.addEventListener('seeking', count);
      const canvas = document.querySelector('.journey canvas');
      const before = Number(canvas.dataset.frame);
      await new Promise((resolve) => setTimeout(resolve, 2700));
      video.removeEventListener('seeking', count);
      return { seeks, frameDelta: Number(canvas.dataset.frame) - before, paused: video.paused };
    });
    assert.equal(native.seeks, 0);
    assert.equal(native.paused, false);
    assert(native.frameDelta >= 12, 'native playback must paint new orchard frames throughout the opening');
    assert.equal(await page.locator('.journey-stage').getAttribute('data-opening-beat'), 'landscape');
    await page.waitForFunction(() => document.querySelector('.journey-stage')?.dataset.openingBeat === 'values');
    await page.waitForFunction(() => document.querySelector('.journey-stage')?.dataset.chapter === 'story', null, { timeout: 25_000 });
    await page.keyboard.press('Escape');
    assert.equal(await journey.getAttribute('data-mode'), 'paused');
    assert(await page.locator('.journey video').evaluate((video) => video.paused));
    const frozen = await page.evaluate(() => [window.scrollY, document.querySelector('canvas').dataset.frame]);
    await page.waitForTimeout(650);
    assert.deepEqual(await page.evaluate(() => [window.scrollY, document.querySelector('canvas').dataset.frame]), frozen);
    await page.getByRole('button', { name: 'Resume cinematic journey' }).click();
    await page.waitForFunction(([scroll, frame]) => window.scrollY > scroll &&
      Number(document.querySelector('canvas').dataset.frame) >= Number(frame), frozen);
    await page.mouse.move(850, 450);
    await page.mouse.wheel(0, 180);
    await page.waitForFunction(() => document.querySelector('.journey')?.dataset.mode === 'manual');
    const settled = await page.evaluate(() => window.scrollY);
    await page.waitForTimeout(550);
    assert.equal(await page.evaluate(() => window.scrollY), settled);
  });
});

test('the finale stops without looping and replay returns to the drone opening', async () => {
  await withPage({ viewport: { width: 1440, height: 900 } }, async (page) => {
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.locator('canvas.journey-video-ready').waitFor();
    await page.locator('.journey-rail a[href="#closing"]').click();
    const travel = await page.locator('[data-journey-cue="1305"]').evaluate((panel) => panel.offsetHeight - innerHeight);
    await seekTo(page, 1305, 1357 / 24, travel * 0.9);
    await page.getByRole('button', { name: 'Resume cinematic journey' }).click();
    const replay = page.getByRole('button', { name: 'Replay cinematic journey' });
    await replay.waitFor();
    const final = await page.evaluate(() => [window.scrollY, document.querySelector('canvas').dataset.frame]);
    assert.equal(final[1], '1363');
    await page.waitForTimeout(500);
    assert.deepEqual(await page.evaluate(() => [window.scrollY, document.querySelector('canvas').dataset.frame]), final);
    await capture(page, 'automatic-finale.png');
    await replay.click();
    await page.waitForFunction(() => document.querySelector('.journey-stage')?.dataset.chapter === 'opening');
    assert.equal(await page.locator('.journey').getAttribute('data-mode'), 'automatic');
    assert.equal(await page.evaluate(() => location.hash), '');
  });
});

test('touching the mobile film and backgrounding the tab stop automatic movement', async () => {
  await withPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, async (page) => {
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.locator('canvas.journey-video-ready').waitFor();
    await page.touchscreen.tap(200, 120);
    await page.getByRole('button', { name: 'Resume cinematic journey' }).waitFor();
    assert.equal(await page.locator('.journey').getAttribute('data-mode'), 'paused');
    await page.getByRole('button', { name: 'Resume cinematic journey' }).click();
    await page.getByTestId('button-menu').click();
    const navigation = page.locator('#site-mobile-menu');
    await navigation.waitFor();
    await navigation.dispatchEvent('wheel', { deltaY: 100 });
    assert.equal(await page.locator('.journey').getAttribute('data-mode'), 'paused');
    await page.getByTestId('button-menu').click();
    await page.locator('#site-mobile-menu').waitFor({ state: 'hidden' });
    await page.getByRole('button', { name: 'Resume cinematic journey' }).click();
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
      Object.defineProperty(document, 'hidden', { configurable: true, value: false });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    assert.equal(await page.locator('.journey').getAttribute('data-mode'), 'paused');
    await page.getByRole('link', { name: /Skip film/ }).click();
    await page.waitForURL('**/adopt');
    await page.locator('.journey').waitFor({ state: 'detached' });
  });
});

test('autoplay rejection leaves a visible frame and can start from a user gesture', async () => {
  await withPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, async (page) => {
    await page.addInitScript(() => {
      const play = HTMLMediaElement.prototype.play;
      let tapped = false;
      document.addEventListener('click', (event) => {
        if (event.target instanceof Element && event.target.closest('[data-journey-playback]')) {
          tapped = event.isTrusted && navigator.userActivation.isActive;
        }
      }, true);
      HTMLMediaElement.prototype.play = function () {
        if (this.matches('.journey-decoder') && !tapped) {
          return Promise.reject(new DOMException('Autoplay requires a gesture', 'NotAllowedError'));
        }
        return play.call(this);
      };
    });
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.locator('.journey[data-phase="paused"]').waitFor();
    const frame = await page.locator('canvas.journey-video-ready').getAttribute('data-frame');
    const resume = page.getByRole('button', { name: 'Resume cinematic journey' });
    assert.equal(await resume.getAttribute('title'), 'Press to start the film');
    await resume.tap();
    await page.waitForFunction((initial) => {
      const video = document.querySelector('.journey video');
      return !video.paused && Number(document.querySelector('canvas').dataset.frame) > Number(initial);
    }, frame);
  });
});

test('a reload at the top starts the film again', async () => {
  await withPage({}, async (page) => {
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.locator('canvas.journey-video-ready').waitFor();
    await page.keyboard.press('Escape');
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('.journey')?.dataset.phase === 'auto-playing' &&
      Number(document.querySelector('canvas')?.dataset.frame) > 4);
  });
});

test('a silent media stall unlocks the still journey and can be retried', async () => {
  await withPage({}, async (page) => {
    let unblock;
    const pending = new Promise((resolve) => { unblock = resolve; });
    await page.route('**/journey.mp4', async (route) => {
      await pending;
      await route.continue().catch(() => {});
    });
    try {
      await page.goto(origin, { waitUntil: 'domcontentloaded' });
      const retry = page.getByRole('button', { name: 'Video unavailable. Retry film' });
      await retry.waitFor({ timeout: 15_000 });
      assert.equal(await page.locator('.journey video').count(), 0);
      await page.locator('.journey-rail a[href="#growth"]').click();
      await page.waitForFunction(() => document.querySelector('.journey-stage')?.dataset.chapter === 'growth');
      assert.equal(await page.getByRole('link', {name: 'Skip film and explore trees'}).getAttribute('href'), '/adopt');
      unblock();
      await retry.click();
      await page.waitForFunction(() => document.querySelector('.journey')?.dataset.phase === 'auto-playing' &&
        Number(document.querySelector('canvas')?.dataset.frame) > 504);
    } finally {
      unblock();
    }
  });
});

test('native playback advances if the browser stops delivering frame callbacks', async () => {
  await withPage({}, async (page) => {
    await page.addInitScript(() => {
      HTMLVideoElement.prototype.requestVideoFrameCallback = () => 1;
      HTMLVideoElement.prototype.cancelVideoFrameCallback = () => {};
    });
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('.journey')?.dataset.phase === 'auto-playing' &&
      Number(document.querySelector('canvas')?.dataset.frame) >= 12);
  });
});
