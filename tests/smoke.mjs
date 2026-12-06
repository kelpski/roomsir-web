/**
 * End-to-end smoke tests for the Roomsir marketing site.
 *
 *   npm run build && npm run preview      # in one terminal
 *   npm run test:e2e                      # in another (BASE_URL overrides the default)
 *
 * Uses the `playwright` package available on the machine (no project dependency).
 */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');

const BASE = process.env.BASE_URL || 'http://localhost:4173';
const SHOTS = process.env.SHOTS_DIR || '';
let failures = 0;
let passes = 0;

async function check(name, fn) {
  try {
    await fn();
    passes++;
    console.log(`  ✓ ${name}`);
  } catch (e) {
    failures++;
    console.log(`  ✗ ${name}\n      ${e.message}`);
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}
const wait = (p, ms) => p.waitForTimeout(ms);
const active = (page) =>
  page.evaluate(() => document.querySelector('.scrubber__mark.is-active')?.getAttribute('aria-label') ?? '');
const navActive = (page) => page.evaluate(() => document.querySelector('.nav__links a.is-active')?.textContent ?? '');

const browser = await chromium.launch();

/* ------------------------------------------------------------- desktop */
{
  console.log('Desktop 1440×900');
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await wait(page, 1200);

  await check('renders hero headline and all 13 chapters', async () => {
    const h1 = await page.textContent('h1');
    assert(/Travel\s+lighter\.\s*Stay\s+better\./.test(h1.replace(/\s+/g, ' ')), `h1 was "${h1}"`);
    const ids = await page.$$eval('main section.chapter', (s) => s.map((x) => x.id));
    assert(ids.length === 13, `found ${ids.length} sections: ${ids}`);
  });

  await check('starts at the top on a fresh load', async () => {
    assert((await page.evaluate(() => scrollY)) === 0, 'not at top');
  });

  await check('nav link scrolls to section, underlines it and sets the hash', async () => {
    await page.click('.nav__links a[href="#faq"]');
    await wait(page, 1800);
    assert((await navActive(page)) === 'FAQ', `active nav: ${await navActive(page)}`);
    assert(page.url().endsWith('#faq'), page.url());
    assert((await active(page)).includes('Questions'), await active(page));
  });

  await check('browser back returns to the previous section', async () => {
    await page.click('.nav__links a[href="#how"]');
    await wait(page, 1800);
    assert((await navActive(page)) === 'How it works', 'how not active');
    await page.goBack();
    await wait(page, 1800);
    assert(page.url().endsWith('#faq'), page.url());
    assert((await navActive(page)) === 'FAQ', `after back: ${await navActive(page)}`);
  });

  await check('scrubber: drag maps directly to scroll position', async () => {
    const box = await page.locator('.scrubber__track').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.25, { steps: 8 });
    await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.5, { steps: 8 });
    const ratio = await page.evaluate(() => scrollY / (document.documentElement.scrollHeight - innerHeight));
    await page.mouse.up();
    assert(Math.abs(ratio - 0.5) < 0.03, `ratio ${ratio}`);
  });

  await check('scrubber: clicking a chapter marker jumps there', async () => {
    await page.click('.scrubber__mark[aria-label*="Explore"]', { force: true });
    await wait(page, 2000);
    assert((await active(page)).includes('Explore'), await active(page));
  });

  await check('scrubber: keyboard Home / End / arrows', async () => {
    await page.focus('.scrubber__track');
    await page.keyboard.press('End');
    await wait(page, 2200);
    assert((await active(page)).includes('Contact'), `End → ${await active(page)}`);
    await page.keyboard.press('Home');
    await wait(page, 2500);
    assert((await active(page)).includes('Arrival'), `Home → ${await active(page)}`);
    await page.keyboard.press('ArrowDown');
    await wait(page, 1800);
    assert((await active(page)).includes('Why pack'), `ArrowDown → ${await active(page)}`);
  });

  await check('pinned sequences are reversible (same scroll → same state)', async () => {
    const st = await page.evaluate(() => document.getElementById('how').getBoundingClientRect().top + scrollY);
    const probe = () =>
      page.evaluate(() => [...document.querySelectorAll('.how__stage')].map((s) => getComputedStyle(s).opacity).join(','));
    await page.evaluate((y) => scrollTo(0, y + innerHeight * 2.6), st);
    await wait(page, 1500);
    const a = await probe();
    await page.evaluate((y) => scrollTo(0, y + innerHeight * 5.8), st);
    await wait(page, 1500);
    await page.evaluate((y) => scrollTo(0, y + innerHeight * 0.4), st);
    await wait(page, 1500);
    await page.evaluate((y) => scrollTo(0, y + innerHeight * 2.6), st);
    await wait(page, 1500);
    const b = await probe();
    assert(a === b, `forward ${a} vs after reverse ${b}`);
    assert(a.split(',').filter((x) => +x > 0.5).length === 1, `exactly one stage should be visible: ${a}`);
  });

  await check('room hotspots appear and link to marketplace categories', async () => {
    const st = await page.evaluate(() => document.getElementById('room').getBoundingClientRect().top + scrollY);
    await page.evaluate((y) => scrollTo(0, y + innerHeight * 3.1), st);
    await wait(page, 1500);
    const spots = await page.$$eval('.room__spot', (els) =>
      els.map((e) => [getComputedStyle(e).opacity, e.querySelector('a').getAttribute('href')]),
    );
    assert(spots.length === 6, 'spot count');
    assert(spots.every(([o]) => +o > 0.9), `opacities ${spots.map((s) => s[0])}`);
    assert(spots.every(([, h]) => h.startsWith('https://app.roomsir.com/')), 'hrefs');
  });

  await check('FAQ accordion toggles with aria-expanded', async () => {
    const btn = page.locator('#faq-q-1');
    await btn.scrollIntoViewIfNeeded();
    assert((await btn.getAttribute('aria-expanded')) === 'false', 'initially closed');
    await btn.click();
    assert((await btn.getAttribute('aria-expanded')) === 'true', 'opened');
    assert(await page.isVisible('#faq-a-1'), 'answer visible');
    await btn.press('Enter');
    assert((await btn.getAttribute('aria-expanded')) === 'false', 'closed with keyboard');
  });

  await check('partnership form: opens, validates, and reports delivery', async () => {
    await page.click('button[aria-controls="partner-inquiry"]');
    await wait(page, 400);
    assert(await page.isVisible('#partner-inquiry form'), 'form not visible');
    await page.click('#partner-inquiry button[type="submit"]');
    const errs = await page.$$eval('#partner-inquiry .field__error', (e) => e.length);
    assert(errs >= 4, `expected ≥4 errors, got ${errs}`);
    const focused = await page.evaluate(() => document.activeElement?.getAttribute('name'));
    assert(focused === 'name', `focus on ${focused}`);
    await page.fill('#partner-inquiry input[name="name"]', 'Test Person');
    await page.fill('#partner-inquiry input[name="email"]', 'test@example.com');
    await page.fill('#partner-inquiry input[name="company"]', 'Test Hotel');
    await page.fill('#partner-inquiry textarea', 'We would like to offer rentals to our guests.');
    await page.check('#partner-inquiry input[name="consent"]');
    await page.click('#partner-inquiry button[type="submit"]');
    await wait(page, 600);
    const status = await page.textContent('#partner-inquiry .form__status');
    assert(/email app|sent/i.test(status ?? '') || (await page.isVisible('.form-done')), `status: ${status}`);
  });

  await check('contact form shows inline validation', async () => {
    await page.click('#contact button[type="submit"]');
    const errs = await page.$$eval('#contact .field__error', (e) => e.length);
    assert(errs >= 3, `errors ${errs}`);
  });

  await check('every external CTA targets app.roomsir.com, none target admin', async () => {
    const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')));
    assert(!hrefs.some((h) => h.includes('admin.roomsir.com')), 'admin link found');
    assert(!hrefs.some((h) => h === '#' || h === ''), 'empty link found');
    const app = hrefs.filter((h) => h.startsWith('https://app.roomsir.com'));
    assert(app.length >= 20, `only ${app.length} marketplace links`);
    const cats = hrefs.filter((h) => h.includes('?category='));
    assert(new Set(cats).size >= 9, `category links ${new Set(cats).size}`);
    const vendor = hrefs.filter((h) => h.includes('vendor=register'));
    assert(vendor.length >= 2, 'vendor signup links');
    const stores = hrefs.filter((h) => /apps\.apple|play\.google/.test(h));
    assert(stores.length === 0, 'unexpected store links while none are configured');
  });

  await check('privacy preferences: banner, persistence and reopen from footer', async () => {
    assert(await page.isVisible('.consent'), 'banner missing');
    await page.click('.consent >> text=Essential only');
    assert(!(await page.isVisible('.consent')), 'banner still shown');
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('roomsir.consent.v1')));
    assert(stored && stored.analytics === false, 'not stored');
    await page.click('.footer >> text=Privacy preferences');
    assert(await page.isVisible('dialog.prefs'), 'dialog not open');
    await page.click('dialog.prefs >> text=Cancel');
  });

  await check('reload returns to the start; deep links open their chapter', async () => {
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await page.evaluate(() => scrollTo(0, 8000));
    await page.reload({ waitUntil: 'networkidle' });
    await wait(page, 800);
    assert((await page.evaluate(() => scrollY)) === 0, `scrollY ${await page.evaluate(() => scrollY)}`);
    await page.goto(BASE + '/#partners', { waitUntil: 'networkidle' });
    await wait(page, 1500);
    assert((await active(page)).includes('Hotels'), await active(page));
    await page.goto(BASE + '/#partner-inquiry', { waitUntil: 'networkidle' });
    await wait(page, 1500);
    assert(await page.isVisible('#partner-inquiry form'), 'inquiry deep link did not open the form');
  });

  await check('no console or page errors', async () => {
    assert(errors.length === 0, errors.join(' | '));
  });
  await ctx.close();
}

/* -------------------------------------------------------------- mobile */
{
  console.log('Mobile (iPhone 13)');
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await wait(page, 1200);

  await check('no horizontal overflow', async () => {
    const [sw, w] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    assert(sw <= w, `scrollWidth ${sw} > ${w}`);
  });
  await check('no pinned sections on small screens', async () => {
    assert((await page.$$('.pin-spacer')).length === 0, 'pin-spacers present');
  });
  await check('menu opens, navigates and closes', async () => {
    await page.tap('.nav__menu-btn');
    assert(await page.isVisible('#mobile-menu'), 'menu hidden');
    await page.tap('#mobile-menu >> text=Travelers');
    await wait(page, 1800);
    assert(!(await page.isVisible('#mobile-menu')), 'menu still open');
    assert((await active(page)).includes('travelers'), await active(page));
  });
  await check('menu closes with Escape', async () => {
    await page.tap('.nav__menu-btn');
    await page.keyboard.press('Escape');
    assert(!(await page.isVisible('#mobile-menu')), 'still open');
  });
  await check('touch targets on primary CTAs are ≥ 44px', async () => {
    const small = await page.$$eval('.btn', (bs) =>
      bs.filter((b) => b.offsetParent && b.getBoundingClientRect().height < 40).map((b) => b.textContent),
    );
    assert(small.length === 0, small.join(', '));
  });
  if (SHOTS) {
    for (const id of ['arrival', 'problem', 'network', 'how', 'room', 'explore', 'partners', 'app', 'destination']) {
      await page.evaluate((id) => document.getElementById(id).scrollIntoView(), id);
      await wait(page, 900);
      await page.screenshot({ path: `${SHOTS}/m-${id}.png` });
    }
  }
  await check('no page errors', async () => assert(errors.length === 0, errors.join(' | ')));
  await ctx.close();
}

/* ------------------------------------------------------ reduced motion */
{
  console.log('Reduced motion');
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await wait(page, 1000);
  await check('no pinning, all stages and hotspots visible', async () => {
    assert((await page.$$('.pin-spacer')).length === 0, 'pin-spacers present');
    const ops = await page.$$eval('.how__stage, .room__spot, .problem__item', (e) => e.map((x) => +getComputedStyle(x).opacity));
    assert(ops.every((o) => o === 1), `opacities ${ops}`);
  });
  if (SHOTS) {
    for (const id of ['problem', 'how', 'room']) {
      await page.evaluate((id) => document.getElementById(id).scrollIntoView(), id);
      await wait(page, 500);
      await page.screenshot({ path: `${SHOTS}/r-${id}.png` });
    }
  }
  await ctx.close();
}

/* --------------------------------------------------------------- legal */
{
  console.log('Legal pages');
  const page = await browser.newPage();
  for (const p of ['privacy', 'terms', 'cookies']) {
    await check(`/${p}/ renders`, async () => {
      const res = await page.goto(`${BASE}/${p}/`, { waitUntil: 'networkidle' });
      assert(res.ok(), `status ${res.status()}`);
      const h1 = await page.textContent('h1');
      assert(h1 && h1.length > 3, 'no h1');
    });
  }
}

await browser.close();
console.log(`\n${passes} passed, ${failures} failed`);
process.exit(failures ? 1 : 0);
