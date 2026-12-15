# Around Thee Table

**Making free food as easy to find as a restaurant.**

Around Thee Table is an open-source food assistance finder by SALONE STUDIOS LLC. It searches food pantries, hot meals, mobile pantries, food banks, and community fridges within five miles of any U.S. ZIP code, street address, or browser location. Each result shows who published the record and when it was last verified. It was formerly **USA Food Finder**; the original README is kept in [ORIGINAL-README.md](ORIGINAL-README.md).

- **Live site (previous release):** https://usa-food-finder.higgsfield.app. This branch is **not deployed** yet.
- **Source code:** https://github.com/salonestudiosllc/Free-food-finder
- Built as a portfolio project for Fundamentals of Generative AI at Long Beach City College.

![Home page](docs/screenshots/desktop-home.png)

## Features

| Area | What works today |
| --- | --- |
| Search | ZIP, street address (U.S. Census Geocoder), or opt-in browser location; strict five-mile straight-line radius; deduplication |
| Programs | Free food (default), plus separate **School meals**, **WIC-authorized stores**, and **SNAP Restaurant Meals**, each labelled with its eligibility rules |
| Filters | Food type, keyword, record source, publisher-verified only, has phone, has website, lists hours/requirements, lists Spanish, day mentioned, 1/2/3/5-mile distance, and sort |
| Smart search | Natural-language demo in English or Spanish. Deterministic keyword rules (no AI model) are applied to real records, and the parser shows what it understood |
| Directory | National, California, and international resources, with links checked on 2026-12-15 |
| College | LBCC Viking Vault (featured), LBCC mobile pantry and CalFresh help, CSULB Basic Needs, USDA student SNAP rules, Swipe Out Hunger |
| Personal | Favorites (places and links), a weekly planner with notes, and a before-you-go checklist. All are stored only in this browser |
| Output | Print stylesheet plus real PDF export of results or a plan (built-in PDF writer, no service) |
| Language | English / Español interface toggle (remembered in this browser) |
| Trust | Publisher-verified/unverified badges, eligibility badges, record source and date on every card, a Sources & Transparency page |
| Offline | Dated snapshot of real records for ZIP 90808, plus a service worker that caches the app shell |
| Project pages | About This Project, Development Progress tracker, GitHub link |

## Run locally

You need Node.js 20 or newer. There's nothing to install and no API key.

```bash
npm start
```

Open http://localhost:8000. The local server serves the site and its `/api/` routes (address lookup and directory search).

### Offline classroom demo

If the venue's Wi-Fi fails, run `npm start` on your laptop (it needs no internet), open http://localhost:8000/#/find?demo=1 or click **Use offline demo data**. Real records for ZIP 90808, captured 2026-12-15, load with a visible "offline snapshot" notice. To refresh the snapshot while online:

```bash
npm run snapshot
```

## Check the code

```bash
npm run check
```

```bash
npm test
```

```bash
npm run verify-links
```

`npm test` runs offline with synthetic fixtures and the bundled snapshot. `npm run verify-links` needs internet. The browser end-to-end suite needs Playwright. Start the app, then run:

```bash
node test/browser.e2e.mjs
```

Add `LIVE=1` to include live API searches. See [docs/TESTING-REPORT.md](docs/TESTING-REPORT.md).

## Project map

| File | Purpose |
| --- | --- |
| `dist/index.html` | All pages (hash-routed sections), English text |
| `dist/app.js` | Routing, search, filters, cards, favorites, planner, PDF, NL demo |
| `dist/national.js` | Programs/categories, distance, normalization, dedup, filters, sorting |
| `dist/nlsearch.js` | Deterministic natural-language parser |
| `dist/resources.js` | Curated, link-checked directory (national, CA, international, college) |
| `dist/i18n.js` | Spanish interface strings |
| `dist/pdf.js` | Dependency-free PDF writer |
| `dist/tracker.js` | Development tracker data |
| `dist/sw.js`, `manifest.webmanifest`, `icon.svg` | Offline shell and install metadata |
| `dist/data/snapshot-90808.json` | Dated offline snapshot of real records (CC BY 4.0, attributed) |
| `src/api.mjs` | Same-origin API: geocode + directory search (mode whitelist: free, school, wic) |
| `build.mjs`, `serve.mjs` | Bundle into `dist/server/index.js` and serve locally |
| `scripts/` | `snapshot.mjs`, `verify-links.mjs` |
| `test/` | `verify-release.mjs` (original), `features.test.mjs`, `browser.e2e.mjs` |
| `docs/` | Tracker, testing report, demo script, change log, screenshots |

## Data and limitations

Search data comes from **Feed America (feedam.org, EIN 92-1761881)**, an independent publisher distinct from Feeding America, under CC BY 4.0. "Publisher-verified" means the publisher's own `verification_status` field. Around Thee Table does not independently verify records. The API returns a limited subset (up to 100 records per search), so more resources may exist. Hours are often missing, so the app never claims a place is open. Always call ahead. See [DATA-SOURCES.md](DATA-SOURCES.md) and the in-app Sources page.

Known limitations: distances are straight-line; directory records appear in their original language; the Spanish interface needs review by a fluent speaker; the curated directory is small and must be re-checked regularly.

## Documentation

- [Development tracker](docs/DEVELOPMENT-TRACKER.md)
- [Testing report](docs/TESTING-REPORT.md)
- [Five-minute demo script](docs/DEMO-SCRIPT.md)
- [Changes in this release](docs/CHANGES.md)

## License

Original application code is under the [MIT](LICENSE) license. External directory data keeps its own license and attribution requirements; see [DATA-SOURCES.md](DATA-SOURCES.md). Listing an organization does not imply a partnership.
