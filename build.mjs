import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const assets = {};
for (const name of ["index.html", "app.js", "national.js", "languages.js", "catalog.js", "style.css"])
  assets["/" + (name === "index.html" ? "" : name)] = readFileSync("dist/" + name, "utf8");
mkdirSync("dist/server", { recursive: true });
writeFileSync(
  "dist/server/index.js",
  readFileSync("src/api.mjs", "utf8") +
    "\nconst assets=" +
    JSON.stringify(assets) +
    `;\nexport default {async fetch(request){const p=new URL(request.url).pathname;if(p.startsWith('/api/'))return api(request);if(!Object.hasOwn(assets,p))return new Response('Not found',{status:404});return new Response(assets[p],{headers:{'Content-Type':p.endsWith('.js')?'text/javascript; charset=utf-8':p.endsWith('.css')?'text/css; charset=utf-8':'text/html; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Permissions-Policy':'geolocation=(self)'}})}};`,
);

// Produce a self-contained copy without module fetches for file:// presentations.
const inline = ["national.js", "languages.js", "catalog.js", "app.js"]
  .map((name) => assets["/" + name].replace(/^import .*$/gm, "").replace(/^export /gm, ""))
  .join("\n");
writeFileSync(
  "dist/server/offline.html",
  assets["/"]
    .replace("<body>", "<body data-offline>")
    .replace(/<link rel="stylesheet" href="style.css"\s*\/>/, () => "<style>" + assets["/style.css"] + "</style>")
    .replace(
      '<script type="module" src="app.js"></script>',
      () => '<script type="module">' + inline + "</script>",
    ),
);
