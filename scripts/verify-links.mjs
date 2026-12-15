// Re-checks every curated directory link (HTTP status after redirects). Run before a demo: npm run verify-links
// Needs internet. Some sites block automated checks (reported as BLOCKED, not as broken).
import { directory } from '../dist/resources.js';
const urls = [...new Set(directory.flatMap(d => [d.url, ...(d.related || []).map(r => r.url)]))];
let bad = 0;
for (const url of urls) {
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (Around Thee Table link check)' } });
    const tag = res.ok ? 'OK     ' : res.status === 403 ? 'BLOCKED' : 'BROKEN ';
    if (!res.ok && res.status !== 403) bad++;
    console.log(`${tag} ${res.status} ${url}${res.url !== url ? ' -> ' + res.url : ''}`);
  } catch (e) { bad++; console.log(`ERROR   --- ${url} (${e.cause?.code || e.message})`); }
}
console.log(`\n${urls.length} links checked, ${bad} broken or unreachable.`);
process.exitCode = bad ? 1 : 0;
