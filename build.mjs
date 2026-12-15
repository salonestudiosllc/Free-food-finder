// Bundles dist/ (all static assets) plus src/api.mjs into dist/server/index.js,
// a fetch handler usable by serve.mjs (Node) or a Cloudflare-Worker-style host.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const types = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const assets = {};
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (full === join('dist', 'server')) continue;
    if (statSync(full).isDirectory()) { walk(full); continue; }
    const ext = name.slice(name.lastIndexOf('.'));
    if (!types[ext]) continue;
    const path = '/' + relative('dist', full).split(sep).join('/');
    assets[path === '/index.html' ? '/' : path] = readFileSync(full, 'utf8');
  }
})('dist');
mkdirSync('dist/server', { recursive: true });
writeFileSync('dist/server/index.js', readFileSync('src/api.mjs', 'utf8') + '\nconst types=' + JSON.stringify(types) + ';\nconst assets=' + JSON.stringify(assets) + `;
export default {async fetch(request){let p=new URL(request.url).pathname;if(p.startsWith('/api/'))return api(request);if(p==='/index.html')p='/';if(!Object.hasOwn(assets,p))return new Response('Not found',{status:404});const ext=p==='/'?'.html':p.slice(p.lastIndexOf('.'));return new Response(assets[p],{headers:{'Content-Type':types[ext]||'text/plain; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Permissions-Policy':'geolocation=(self)'}})}};`);
console.log('Built dist/server/index.js with ' + Object.keys(assets).length + ' assets');
