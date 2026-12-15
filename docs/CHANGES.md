# Changes in this release (v0.3.0, branch `feature/around-thee-table-portfolio`)

USA Food Finder was rebranded as **Around Thee Table** and extended for a portfolio demonstration. All original search behavior is preserved: ZIP, address with match choices, geolocation, the five-mile limit, free-food-only default, deduplication, error states, saved places (same `fff-national-saved` storage key), and print. The original test file passes **unchanged**.

## Files changed

| File | Change |
|---|---|
| `dist/index.html` | Rewritten as 10 hash-routed pages; original element IDs kept |
| `dist/app.js` | Extended: routing, programs, advanced filters, badges, favorites (places + links), planner, PDF, NL demo, Spanish, offline snapshot, service-worker registration |
| `dist/national.js` | Added programs, `filtered()` advanced options (backward compatible), `sortRows()`, helpers |
| `dist/style.css` | New light, high-contrast responsive theme; print stylesheet |
| `src/api.mjs` | `mode` whitelist (`free`, `school`, `wic`); everything else falls back to `free` |
| `build.mjs` | Bundles every asset in `dist/` (JSON, SVG, manifest) with correct MIME types |
| `serve.mjs` | Startup message renamed |
| `package.json` | Renamed; new `check`, `test`, `snapshot`, `verify-links` scripts |
| `README.md`, `DATA-SOURCES.md` | Updated for the new name, features, data rules, and limitations |
| `.gitignore` | Ignores `test/screenshots/` |
| **New** `dist/i18n.js` | Spanish interface strings |
| **New** `dist/resources.js` | Curated, link-checked directory (24 URLs) |
| **New** `dist/nlsearch.js` | Deterministic natural-language parser |
| **New** `dist/pdf.js` | Dependency-free PDF writer |
| **New** `dist/tracker.js` | Development tracker data |
| **New** `dist/sw.js`, `dist/manifest.webmanifest`, `dist/icon.svg` | Offline shell and install metadata |
| **New** `dist/data/snapshot-90808.json` | Dated real-data snapshot for the offline demo |
| **New** `scripts/snapshot.mjs`, `scripts/verify-links.mjs` | Maintenance scripts |
| **New** `test/features.test.mjs`, `test/browser.e2e.mjs` | Unit and browser tests |
| **New** `docs/*` | Tracker, testing report, demo script, this file, screenshots |

No dependencies were added. There are no paid services and no API keys.

## Blockers encountered

- **GitHub push:** this session can read the repository, but the Claude GitHub App is not installed for `salonestudiosllc`, so the branch is committed locally only. Fix: install or connect at https://claude.ai/connect-github.
- **Public deployment:** not done. It needs Britt's approval.

## Remaining milestones and estimate

See [DEVELOPMENT-TRACKER.md](DEVELOPMENT-TRACKER.md). The remaining web roadmap is about 46 hours (about 5–6 weeks at 8–10 h/week). Adding the Kotlin/Compose Android app brings it to about 106 hours (about 3 months).
