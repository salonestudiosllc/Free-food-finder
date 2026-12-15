// Captures a dated, attributed snapshot of real directory records for the offline demo.
// Usage: node scripts/snapshot.mjs [ZIP]   (default 90808, Long Beach City College's Liberal Arts Campus)
// Needs internet access to feedam.org. Writes dist/data/snapshot-<ZIP>.json.
import { writeFileSync, mkdirSync } from 'node:fs';

const zip = process.argv[2] || '90808';
if (!/^\d{5}$/.test(zip)) throw new Error('Pass a five-digit ZIP code.');
const keep = ['id', 'name', 'organization', 'address', 'city', 'state', 'zip', 'lat', 'lng', 'phone', 'website',
  'resource_type', 'hours_json', 'hours_status', 'hours_fragment', 'requirements_text', 'data_source',
  'last_verified_date', 'verification_status', 'languages_offered'];
const programs = {};
for (const mode of ['free', 'school', 'wic']) {
  const url = `https://feedam.org/api/resources/search?zip=${zip}&mode=${mode}&radius=5&limit=100`;
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`${mode}: HTTP ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data.resources)) throw new Error(`${mode}: unexpected response`);
  programs[mode] = {
    success: true, location: data.location, total_available: data.total_available, expanded: data.expanded,
    resources: data.resources.map(r => Object.fromEntries(keep.map(k => [k, r[k] ?? null]))),
  };
  console.log(`${mode}: ${data.resources.length} records (publisher reports ${data.total_available} available)`);
}
mkdirSync('dist/data', { recursive: true });
writeFileSync(`dist/data/snapshot-${zip}.json`, JSON.stringify({
  zip,
  captured_at: new Date().toISOString(),
  attribution: 'Feed America (feedam.org, EIN 92-1761881), CC BY 4.0. Each record comes from the source named in its data_source field.',
  license: 'https://creativecommons.org/licenses/by/4.0/',
  notice: 'Offline demonstration snapshot. Records may be outdated. Always call providers before visiting.',
  programs,
}));
console.log(`Wrote dist/data/snapshot-${zip}.json`);
