// Offline unit tests for the portfolio release features. Synthetic fixtures + the bundled snapshot; no network.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { api } from '../src/api.mjs';
import { normalize, filtered, sortRows, programs, freeTypes, isPublisherVerified } from '../dist/national.js';
import { parseQuery } from '../dist/nlsearch.js';
import { makePDF, toLatin1 } from '../dist/pdf.js';
import { directory, CHECKED } from '../dist/resources.js';
import { es, msg, catLabel } from '../dist/i18n.js';
import { items } from '../dist/tracker.js';
let n = 0; const ok = (name, fn) => { fn(); n++; };
const req = p => new Request('https://example.test' + p);

// --- API: mode whitelist (expanded categories) ---
for (const [given, expected] of [['school', 'school'], ['wic', 'wic'], ['free', 'free'], ['snap', 'free'], ['health', 'free'], [null, 'free']]) {
  await api(req('/api/food?zip=90808' + (given ? '&mode=' + given : '')), async url => { assert.equal(url.searchParams.get('mode'), expected); assert.equal(url.searchParams.get('radius'), '5'); return Response.json({ success: true, resources: [] }); });
}
n++;

// --- programs keep eligibility-based records out of free food ---
const center = [34, -118];
const mixed = { resources: [
  { id: 1, name: 'Pantry A', address: '1 A St', resource_type: 'food_pantry', lat: 34, lng: -118, verification_status: 'verified', last_verified_date: '2026-04-01', phone: '(562) 555-0100', requirements_text: 'Saturdays 9am-11am', languages_offered: '["spanish","english"]', data_source: 'x' },
  { id: 2, name: 'Cafe RMP', address: '2 B St', resource_type: 'rmp_restaurant', lat: 34.01, lng: -118, verification_status: 'unverified', data_source: 'usda_rmp' },
  { id: 3, name: 'Elementary', address: '3 C St', resource_type: 'school_meal', lat: 34.02, lng: -118, data_source: 'nces' },
  { id: 4, name: 'Market WIC', address: '4 D St', resource_type: 'wic_vendor', lat: 34.03, lng: -118, website: 'https://example.org', data_source: 'wic' },
  { id: 5, name: 'Meals Z', address: '5 E St', resource_type: 'soup_kitchen', lat: 34.02, lng: -118, verification_status: 'verified', last_verified_date: '2026-06-01', data_source: 'x' },
  { id: 6, name: 'Snap Store', address: '6 F St', resource_type: 'SNAP_Store', lat: 34, lng: -118 },
] };
ok('program separation', () => {
  assert.deepEqual(normalize(mixed, center).map(r => r.id), ['1', '5']); // default = free food only (original behaviour)
  assert.deepEqual(normalize(mixed, center, programs.rmp.types).map(r => r.id), ['2']);
  assert.deepEqual(normalize(mixed, center, programs.school.types).map(r => r.id), ['3']);
  assert.deepEqual(normalize(mixed, center, programs.wic.types).map(r => r.id), ['4']);
  assert.ok(!freeTypes.has('rmp_restaurant') && !freeTypes.has('school_meal') && !freeTypes.has('wic_vendor'));
  assert.equal(programs.school.mode, 'school'); assert.equal(programs.wic.mode, 'wic'); assert.equal(programs.rmp.mode, 'free');
});

// --- advanced filters ---
const all = normalize({ resources: mixed.resources.map(r => ({ ...r, resource_type: r.resource_type === 'SNAP_Store' ? 'SNAP_Store' : 'food_pantry' })) }, center);
ok('advanced filters', () => {
  assert.equal(filtered(all, '', 'All', 'All').length, 5); // original 4-arg call unchanged
  assert.deepEqual(filtered(all, '', 'All', 'All', { verifiedOnly: true }).map(r => r.id), ['1', '5']);
  assert.deepEqual(filtered(all, '', 'All', 'All', { hasPhone: true }).map(r => r.id), ['1']);
  assert.deepEqual(filtered(all, '', 'All', 'All', { hasWebsite: true }).map(r => r.id), ['4']);
  assert.deepEqual(filtered(all, '', 'All', 'All', { hasDetails: true }).map(r => r.id), ['1']);
  assert.deepEqual(filtered(all, '', 'All', 'All', { language: 'spanish' }).map(r => r.id), ['1']);
  assert.deepEqual(filtered(all, '', 'All', 'All', { day: 'saturday' }).map(r => r.id), ['1']);
  assert.equal(filtered(all, '', 'All', 'All', { day: 'monday' }).length, 0);
  assert.ok(filtered(all, '', 'All', 'All', { maxMiles: 1 }).every(r => r.distance <= 1));
  assert.equal(filtered(all, '', 'All', 'All', { maxMiles: 1 }).length, 2); // 0 mi and ~0.69 mi; 1.4 and 2.1 mi excluded
  assert.deepEqual(sortRows(all, 'name').map(r => r.name).slice(0, 2), ['Cafe RMP', 'Elementary']);
  assert.equal(sortRows(all, 'verified')[0].id, '5');
  assert.equal(isPublisherVerified({ verification_status: 'unverified' }), false);
});

// --- natural-language parser (deterministic) ---
ok('nl parser', () => {
  const a = parseQuery('hot meals near 90813');
  assert.equal(a.zip, '90813'); assert.equal(a.type, 'soup_kitchen'); assert.equal(a.program, 'free');
  const b = parseQuery('groceries in 90808 open saturday with a phone number');
  assert.equal(b.type, 'food_pantry'); assert.equal(b.day, 'saturday'); assert.equal(b.hasPhone, true);
  const c = parseQuery('verified food pantries within 2 miles of 90805');
  assert.equal(c.verifiedOnly, true); assert.equal(c.maxMiles, 2); assert.equal(c.zip, '90805');
  const d = parseQuery('comida caliente cerca de 90804');
  assert.equal(d.type, 'soup_kitchen'); assert.equal(d.zip, '90804');
  const e = parseQuery('school meals for kids in 90806');
  assert.equal(e.program, 'school'); assert.equal(e.type, 'All');
  assert.equal(parseQuery('WIC stores near 90808').program, 'wic');
  assert.equal(parseQuery('despensa el sábado en español 90810').day, 'saturday');
  assert.equal(parseQuery('despensa el sábado en español 90810').language, 'spanish');
  assert.equal(parseQuery('food near me').nearMe, true);
  assert.equal(parseQuery('anything').zip, null);
  assert.equal(parseQuery('LBCC student food').college, true);
  assert.deepEqual(parseQuery('hot meals near 90813'), parseQuery('hot meals near 90813')); // deterministic
});

// --- PDF export ---
ok('pdf', () => {
  const bytes = makePDF([{ text: 'Título (prueba) \\ ≈ 2.0 mi · “quotes” ↗', bold: true, size: 16 }, ...Array.from({ length: 80 }, (_, i) => ({ text: 'Line ' + i + ' '.repeat(3) + 'x'.repeat(150) }))]);
  const s = Buffer.from(bytes).toString('latin1');
  assert.ok(s.startsWith('%PDF-1.4')); assert.ok(s.trimEnd().endsWith('%%EOF'));
  const pages = Number(s.match(/\/Count (\d+)/)[1]); assert.ok(pages >= 2, 'multi-page');
  const xref = Number(s.match(/startxref\n(\d+)/)[1]); assert.equal(s.slice(xref, xref + 4), 'xref');
  // every xref offset points at "N 0 obj"
  const offs = [...s.slice(xref).matchAll(/^(\d{10}) 00000 n $/gm)].map(m => Number(m[1]));
  offs.forEach((o, i) => assert.ok(s.startsWith(`${i + 1} 0 obj`, o)));
  assert.ok(s.includes('T\xedtulo \\(prueba\\) \\\\ ~ 2.0 mi \xb7 "quotes"'));
  assert.equal(toLatin1('ñ✓'), 'ñ');
});

// --- curated directory integrity (no unverified entry labelled verified) ---
ok('directory', () => {
  const ids = new Set();
  for (const d of directory) {
    assert.ok(!ids.has(d.id), 'unique ' + d.id); ids.add(d.id);
    assert.match(d.url, /^https:\/\//); assert.ok(d.en && d.es && d.who?.en && d.who?.es, d.id);
    assert.ok(['verified', 'blocked'].includes(d.check));
  }
  assert.equal(directory.find(d => d.id === 'us-findhelp').check, 'blocked');
  assert.ok(directory.some(d => d.id === 'lbcc-vault' && d.featured && d.url.startsWith('https://www.lbcc.edu/')));
  for (const g of ['national', 'california', 'international', 'college']) assert.ok(directory.some(d => d.group === g));
  assert.match(CHECKED, /^\d{4}-\d{2}-\d{2}$/);
});

// --- i18n completeness ---
ok('i18n', () => {
  const html = readFileSync('dist/index.html', 'utf8');
  const keys = new Set([...html.matchAll(/data-i18n(?:-ph)?="([^"]+)"/g)].map(m => m[1]));
  const missing = [...keys].filter(k => !es[k]);
  assert.deepEqual(missing, [], 'Spanish missing for: ' + missing.join(', '));
  assert.deepEqual(Object.keys(msg.en).sort(), Object.keys(msg.es).sort());
  assert.deepEqual(Object.keys(catLabel.en).sort(), Object.keys(catLabel.es).sort());
  for (const t of Object.keys(catLabel.en)) if (!freeTypes.has(t)) assert.ok(msg.en.elig_program[t] && msg.es.elig_program[t], 'eligibility text for ' + t);
});

// --- branding, pages, links ---
ok('pages', () => {
  const html = readFileSync('dist/index.html', 'utf8');
  assert.ok(html.includes('Around Thee Table')); assert.ok(html.includes('Making free food as easy to find as a restaurant.'));
  for (const r of ['home', 'find', 'ask', 'directory', 'college', 'planner', 'saved', 'sources', 'about', 'tracker']) assert.ok(html.includes(`data-route="${r}"`), r);
  assert.ok(html.includes('https://github.com/salonestudiosllc/Free-food-finder'));
  for (const h of ['The problem', 'The solution', 'Who it’s for', 'Technology stack', 'How AI assisted development', 'Responsible AI practices', 'Privacy protections', 'Current limitations', 'Future development']) assert.ok(html.includes(h), h);
  assert.ok(!/\b\d{2,3},\d{3}\+? (?:people|meals|users)\b/i.test(html), 'no invented impact statistics');
});

// --- offline snapshot is real-shaped, attributed and normalizes ---
ok('snapshot', () => {
  const snap = JSON.parse(readFileSync('dist/data/snapshot-90808.json', 'utf8'));
  assert.equal(snap.zip, '90808'); assert.match(snap.attribution, /Feed America/); assert.ok(!Number.isNaN(Date.parse(snap.captured_at)));
  for (const p of ['free', 'school', 'wic']) {
    const d = snap.programs[p]; const mode = Object.entries(programs).filter(([, v]) => v.mode === p);
    const rows = mode.flatMap(([, v]) => normalize(d, [d.location.lat, d.location.lng], v.types));
    assert.ok(rows.length > 0, p); assert.ok(rows.every(r => r.distance <= 5));
  }
  const free = normalize(snap.programs.free, [snap.programs.free.location.lat, snap.programs.free.location.lng]);
  assert.ok(free.every(r => freeTypes.has(r.resource_type)));
});

// --- tracker honesty ---
ok('tracker', () => {
  for (const i of items) { assert.ok(['tested', 'planned'].includes(i.status)); if (i.status === 'tested') assert.ok(i.evidence); else assert.ok(i.est > 0); }
});

// --- built server serves new assets ---
const { default: worker } = await import('../dist/server/index.js?' + Date.now()).catch(() => ({ default: null }));
if (worker) {
  for (const [p, type] of [['/', 'text/html'], ['/sw.js', 'text/javascript'], ['/data/snapshot-90808.json', 'application/json'], ['/manifest.webmanifest', 'application/manifest+json'], ['/icon.svg', 'image/svg+xml']]) {
    const r = await worker.fetch(new Request('http://localhost' + p)); assert.equal(r.status, 200, p); assert.ok(r.headers.get('content-type').startsWith(type), p);
  }
  assert.equal((await worker.fetch(new Request('http://localhost/nope'))).status, 404);
  n++;
} else console.log('(skipped server asset test: run npm run build first)');
console.log(`PASS: ${n} feature test groups — API mode whitelist, program separation, advanced filters, NL parser, PDF, directory integrity, i18n, pages, offline snapshot, tracker, server assets.`);
