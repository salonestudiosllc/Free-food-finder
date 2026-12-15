// Browser end-to-end checks (Playwright). Start the app first: npm start
// Then: node test/browser.e2e.mjs [baseURL]   — set LIVE=1 to include live-API searches (needs internet).
// Screenshots go to test/screenshots/.
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright'); // pre-installed globally or via npm i -D playwright
import { mkdirSync, readFileSync } from 'node:fs';
const base = process.argv[2] || 'http://localhost:8000';
const live = process.env.LIVE === '1';
mkdirSync('test/screenshots', { recursive: true });
const results = []; const errors = [];
const check = async (name, fn) => { try { await fn(); results.push(['PASS', name]); } catch (e) { results.push(['FAIL', name + ' — ' + e.message.split('\n')[0]]); } };
const expect = (cond, msg) => { if (!cond) throw new Error(msg); };

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
await page.goto(base + '/#/home');

await check('1 branding + 2 homepage mission', async () => {
  expect((await page.title()).includes('Around Thee Table'), 'title');
  expect(await page.isVisible('text=Making free food as easy to find as a restaurant.'), 'mission');
  await page.screenshot({ path: 'test/screenshots/desktop-home.png' });
});
await check('no automatic search on load', async () => {
  await page.goto(base + '/#/find');
  expect((await page.textContent('#count')).includes('Enter an address'), 'idle state');
});
await check('17 offline demo snapshot (network blocked)', async () => {
  await page.route('**/api/**', r => r.abort());
  await page.click('#demo');
  await page.waitForSelector('#results .card');
  expect(await page.isVisible('#offline-banner'), 'offline banner shown');
  expect((await page.textContent('#offline-banner')).includes('snapshot'), 'banner text');
  await page.screenshot({ path: 'test/screenshots/desktop-find-offline.png', fullPage: false });
});
await check('12 verification + eligibility badges', async () => {
  expect(await page.locator('#results .badge.ok').count() > 0, 'publisher-verified badge');
  expect(await page.locator('#results .badge.warn').count() > 0, 'unverified badge');
  expect((await page.locator('#results .card').first().textContent()).includes('Record source'), 'source line');
});
await check('6 advanced filters', async () => {
  const before = await page.locator('#results .card').count();
  await page.click('#advanced summary'); await page.check('#f-verified');
  const after = await page.locator('#results .card').count();
  expect(after < before && after > 0, `verified filter ${before} -> ${after}`);
  const badges = await page.locator('#results .card .badge.warn').count(); expect(badges === 0, 'no unverified left');
  await page.selectOption('#f-miles', '1'); const near = await page.locator('#results .card .distance').allTextContents();
  expect(near.every(t => parseFloat(t.replace(/[^0-9.]/g, '')) <= 1), 'distance <= 1');
  await page.selectOption('#sort', 'name');
  await page.uncheck('#f-verified'); await page.selectOption('#f-miles', ''); await page.selectOption('#sort', 'distance');
});
await check('5 expanded categories (school meals program, separate)', async () => {
  await page.selectOption('#program', 'school');
  await page.waitForFunction(() => document.querySelector('#results .tag')?.textContent.includes('School'));
  const tags = await page.locator('#results .tag').allTextContents();
  expect(tags.every(t => /school meals/i.test(t)), 'only school meals');
  expect(await page.locator('#results .note.elig').count() > 0, 'eligibility note');
  expect(await page.isHidden('.filters'), 'free-food chips hidden');
  await page.selectOption('#program', 'wic'); await page.waitForFunction(() => document.querySelector('#results .tag')?.textContent.includes('WIC'));
  await page.selectOption('#program', 'rmp'); await page.waitForFunction(() => document.querySelector('#results .tag')?.textContent.includes('Restaurant'));
  await page.selectOption('#program', 'free'); await page.waitForFunction(() => !/Restaurant|School|WIC/.test(document.querySelector('#results .tag')?.textContent || 'x'));
});
await check('8 favorites persist after reload', async () => {
  await page.locator('#results [data-save]').first().click();
  await page.reload(); await page.goto(base + '/#/saved');
  expect(await page.locator('#saved-places .card').count() === 1, 'saved place present after reload');
});
await check('8 save directory link', async () => {
  await page.goto(base + '/#/directory');
  await page.locator('[data-save-link="us-hunger-hotline"]').click();
  await page.goto(base + '/#/saved');
  expect((await page.textContent('#saved-links')).includes('Hunger Hotline'), 'link saved');
});
await check('7 planner: add, edit, persist, remove', async () => {
  await page.goto(base + '/#/planner');
  await page.locator('#plan-saved [data-plan]').first().click();
  expect(await page.locator('.plan-item').count() === 1, 'added');
  await page.selectOption('.plan-item [data-f=day]', '6'); await page.fill('.plan-item [data-f=note]', 'Bring 2 bags'); await page.locator('.plan-item [data-f=note]').blur();
  await page.reload(); await page.goto(base + '/#/planner');
  expect(await page.inputValue('.plan-item [data-f=note]') === 'Bring 2 bags', 'note persisted');
  expect(await page.inputValue('.plan-item [data-f=day]') === '6', 'day persisted');
  await page.check('[data-chk="1"]'); await page.reload(); await page.goto(base + '/#/planner');
  expect(await page.isChecked('[data-chk="1"]'), 'checklist persisted');
  await page.screenshot({ path: 'test/screenshots/desktop-planner.png' });
});
await check('9 PDF export (plan) downloads a valid PDF', async () => {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#plan-pdf')]);
  const p = await dl.path(); const s = readFileSync(p).toString('latin1');
  expect(s.startsWith('%PDF-1.4') && s.includes('Bring 2 bags') && s.trimEnd().endsWith('%%EOF'), 'pdf content');
});
await check('9 PDF export (results) + print stylesheet', async () => {
  await page.goto(base + '/#/find?demo=1'); await page.waitForSelector('#results .card');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#pdf')]);
  const s = readFileSync(await dl.path()).toString('latin1');
  expect(s.includes('Around Thee Table') && s.includes('Feed America'), 'results pdf');
  await page.emulateMedia({ media: 'print' });
  expect(await page.isHidden('.site-header'), 'header hidden in print'); expect(await page.isVisible('#results .card'), 'cards visible in print');
  await page.pdf({ path: 'test/screenshots/print-preview.pdf' }).catch(() => {});
  await page.emulateMedia({ media: 'screen' });
});
await check('7 planner remove', async () => {
  await page.goto(base + '/#/planner'); await page.locator('[data-remove]').first().click();
  expect(await page.locator('.plan-item').count() === 0, 'removed');
});
await check('10 Spanish interface + persistence', async () => {
  await page.selectOption('#lang', 'es');
  expect(await page.isVisible('text=Que encontrar comida gratuita sea tan fácil como encontrar un restaurante.') || (await page.goto(base + '/#/home'), await page.isVisible('text=Que encontrar comida gratuita')), 'es mission');
  await page.reload(); expect(await page.getAttribute('html', 'lang') === 'es', 'lang persisted');
  await page.goto(base + '/#/find?demo=1'); await page.waitForSelector('#results .card');
  expect((await page.textContent('#results')).includes('Cómo llegar'), 'es card actions');
  await page.screenshot({ path: 'test/screenshots/desktop-find-es.png' });
  await page.selectOption('#lang', 'en');
});
await check('3 directory + 4 college pages', async () => {
  await page.goto(base + '/#/directory');
  for (const g of ['United States', 'California', 'International', 'Colleges']) expect((await page.textContent('#directory-list')).includes(g), g);
  expect(await page.locator('#directory-list .badge.warn').count() === 1, 'exactly one not-rechecked link (Findhelp)');
  await page.goto(base + '/#/college');
  expect((await page.textContent('#college-featured')).includes('Viking Vault'), 'Viking Vault featured');
  expect(await page.isHidden('#offline-banner'), 'offline banner only on search pages');
  await page.screenshot({ path: 'test/screenshots/desktop-college.png' });
});
await check('11 sources, 14 about, 15 GitHub link, 16 tracker', async () => {
  await page.goto(base + '/#/sources'); expect(await page.isVisible('text=Sources & transparency'), 'sources');
  await page.goto(base + '/#/about'); expect(await page.isVisible('text=Responsible AI practices'), 'about');
  expect(await page.locator('a[href="https://github.com/salonestudiosllc/Free-food-finder"]').count() >= 2, 'github links');
  await page.goto(base + '/#/tracker'); expect(await page.locator('table.tracker tbody tr').count() > 10, 'tracker rows');
  await page.screenshot({ path: 'test/screenshots/desktop-tracker.png' });
});
await check('13 natural-language demo (offline routing blocked → shows parse + offers snapshot)', async () => {
  await page.goto(base + '/#/ask'); await page.fill('#ask-input', 'groceries in 90808 open saturday');
  await page.click('#ask-form button[type=submit]');
  await page.waitForSelector('.nl-table');
  const t = await page.textContent('.nl-table'); expect(t.includes('90808') && /saturday/i.test(t) && t.includes('Groceries'), 'extraction');
  await page.waitForSelector('#ask-results [data-load-demo], #ask-results .card');
});
await page.unroute('**/api/**');
if (live) {
  await check('LIVE: ZIP search 90808 returns real records', async () => {
    await page.goto(base + '/#/find'); await page.fill('#location', '90808'); await page.click('#location-form button[type=submit]');
    await page.waitForSelector('#results .card', { timeout: 30000 });
    expect((await page.textContent('#status')).includes('Search completed'), 'status');
  });
  await check('LIVE: street address search (Census geocoder)', async () => {
    await page.fill('#location', '4901 E Carson St, Long Beach, CA 90808'); await page.click('#location-form button[type=submit]');
    await page.waitForFunction(() => /Search completed|Choose your matching/.test(document.querySelector('#status').textContent), null, { timeout: 40000 });
  });
  await check('LIVE: NL search → real records', async () => {
    await page.goto(base + '/#/ask'); await page.fill('#ask-input', 'hot meals near 90813'); await page.click('#ask-form button[type=submit]');
    await page.waitForFunction(() => document.querySelector('#ask-results .count')?.textContent.includes('within 5 miles'), null, { timeout: 30000 });
    await page.screenshot({ path: 'test/screenshots/desktop-ask.png' });
  });
  await check('LIVE: geolocation (test coordinates, LBCC LAC area)', async () => {
    await ctx.grantPermissions(['geolocation']); await ctx.setGeolocation({ latitude: 33.832, longitude: -118.132 });
    await page.goto(base + '/#/find'); await page.click('#locate');
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('Search completed'), null, { timeout: 30000 });
  });
}
// iPhone
const phone = await browser.newContext({ ...devices['iPhone 13'] });
const pp = await phone.newPage(); pp.on('pageerror', e => errors.push('iphone pageerror: ' + e.message));
await check('2 iPhone layout: no horizontal overflow on every page', async () => {
  for (const r of ['home', 'find?demo=1', 'ask', 'directory', 'college', 'planner', 'saved', 'sources', 'about', 'tracker']) {
    await pp.goto(base + '/#/' + r); if (r.startsWith('find')) await pp.waitForSelector('#results .card');
    const over = await pp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over <= 1, `${r} overflows by ${over}px`);
  }
  await pp.goto(base + '/#/home'); await pp.screenshot({ path: 'test/screenshots/iphone-home.png' });
  await pp.goto(base + '/#/find?demo=1'); await pp.waitForSelector('#results .card'); await pp.screenshot({ path: 'test/screenshots/iphone-find.png' });
  await pp.goto(base + '/#/college'); await pp.screenshot({ path: 'test/screenshots/iphone-college.png' });
});
await check('accessibility basics: one h1 per page, labelled controls, touch targets', async () => {
  for (const r of ['home', 'find', 'ask', 'directory', 'college', 'planner', 'saved', 'sources', 'about', 'tracker']) {
    await page.goto(base + '/#/' + r);
    const h1 = await page.locator('section[data-route]:not([hidden]) h1').count(); expect(h1 === 1, `${r}: ${h1} h1`);
  }
  const unlabeled = await page.evaluate(() => [...document.querySelectorAll('input,select')].filter(el => !el.labels?.length && !el.getAttribute('aria-label')).map(el => el.id));
  expect(unlabeled.length === 0, 'unlabeled: ' + unlabeled.join(','));
  await pp.goto(base + '/#/find?demo=1'); await pp.waitForSelector('#results .card');
  const small = await pp.evaluate(() => [...document.querySelectorAll('button:not([hidden]),a.primary,a.secondary,select,input:not([type=checkbox])')].filter(b => b.offsetParent && b.getBoundingClientRect().height < 44).length);
  expect(small === 0, small + ' touch targets under 44px');
});
await check('service worker registers (offline shell)', async () => {
  await page.goto(base + '/#/home');
  const ok = await page.evaluate(async () => { const r = await navigator.serviceWorker.ready; return !!r.active; });
  expect(ok, 'sw active');
  await ctx.setOffline(true); await page.reload(); expect(await page.isVisible('text=Around Thee Table'), 'shell loads offline');
  await page.goto(base + '/#/find?demo=1'); await page.waitForSelector('#results .card'); await ctx.setOffline(false);
});
await check('no JavaScript errors', async () => { expect(errors.length === 0, errors.join(' | ')); });
await browser.close();
for (const [s, n] of results) console.log(s + '  ' + n);
const failed = results.filter(r => r[0] === 'FAIL').length;
console.log(`\n${results.length - failed}/${results.length} browser checks passed.`);
process.exitCode = failed ? 1 : 0;
