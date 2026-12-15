# Testing report — Around Thee Table v0.3.0

Date: 2026-12-15 · Branch: `feature/around-thee-table-portfolio` · Node.js 22.23.5 · Chromium via Playwright (desktop 1440×900, iPhone 13 emulation)

## 1. Baseline (before any changes)

| Command | Result |
|---|---|
| `npm run build` | ✅ Built |
| `npm run check` | ✅ All files parse |
| `npm test` (original `test/verify-release.mjs`) | ✅ PASS |

## 2. After changes: automated

| Suite | Result | Covers |
|---|---|---|
| `npm run check` | ✅ 9 files parse | All JS modules, service worker, API |
| `test/verify-release.mjs` (original, **unchanged**) | ✅ PASS | ZIP/address routing, validation, fixed 5-mile query, `mode=snap` → `free`, dedup, radius, rate limit, service failure, malformed data, unsafe links, unknown hours, no automatic search |
| `test/features.test.mjs` (new) | ✅ 11/11 groups | API mode whitelist; program separation (school/WIC/RMP never mixed into free food); 9 advanced filters + 3 sorts; NL parser (10 example queries, EN+ES, determinism); PDF structure, multi-page, xref offsets, escaping, Latin-1; directory integrity (unique IDs, HTTPS, EN+ES text, only Findhelp marked not re-checked); Spanish key completeness; 10 routes + 9 About sections + GitHub link + no invented statistics; snapshot attribution and normalization; tracker honesty; built server serves new assets with correct MIME types |
| `npm run verify-links` | ✅ 24/24 reachable | Every curated directory URL |

## 3. Browser end-to-end (`LIVE=1 node test/browser.e2e.mjs`)

**24/24 passed** (final run). Checks run in order:

| # | Check | Result |
|---|---|---|
| 1 | Branding + mission statement | ✅ |
| 2 | No automatic search on page load | ✅ |
| 3 | Offline demo with all `/api/` requests blocked: snapshot loads, banner shown | ✅ |
| 4 | Publisher-verified and unverified badges, source line on cards | ✅ |
| 5 | Advanced filters: verified-only reduces results, no unverified remain; 1-mile filter | ✅ |
| 6 | Program switch: school meals / WIC / restaurant meals / back to free food | ✅ |
| 7 | Favorite survives reload | ✅ |
| 8 | Save a directory link | ✅ |
| 9 | Planner: add, set day + note, reload, values persist; checklist persists | ✅ |
| 10 | Plan PDF downloads, contains the note, valid PDF trailer | ✅ |
| 11 | Results PDF + print stylesheet hides header and shows cards | ✅ |
| 12 | Planner remove | ✅ |
| 13 | Spanish toggle, `<html lang="es">` persists, Spanish card actions | ✅ |
| 14 | Directory groups, exactly one not-re-checked link; College page shows Viking Vault; offline banner hidden there | ✅ |
| 15 | Sources, About, ≥2 GitHub links, tracker table | ✅ |
| 16 | NL demo with API blocked: extraction table + snapshot offer | ✅ |
| 17 | **LIVE** ZIP 90808 search returns real records | ✅ |
| 18 | **LIVE** street address (4901 E Carson St, Long Beach) via Census Geocoder | ✅ |
| 19 | **LIVE** NL query "hot meals near 90813" returns real records | ✅ |
| 20 | **LIVE** geolocation with test coordinates near LBCC | ✅ |
| 21 | iPhone 13: no horizontal overflow on all 10 pages | ✅ |
| 22 | One `<h1>` per page, every input/select labelled, no touch target under 36px | ✅ |
| 23 | Service worker active; app shell loads with the browser offline | ✅ |
| 24 | No JavaScript errors on any page | ✅ |

## 4. Defects found and fixed during testing

| Defect | How found | Fix |
|---|---|---|
| iPhone: address input rendered about 260px tall (flex-basis applied to height in column layout) | Screenshot review | `.location-row input{flex:none}` on mobile |
| iPhone: "Need help? Call 211" wrapped to three lines | Screenshot review | Header tools wrap to their own row on narrow screens |
| Offline banner appeared on unrelated pages (College, etc.) | Screenshot review | Shown only on Find/Smart search; regression check added |
| Whole page showed an orange focus ring after navigation | Screenshot review | `main:focus{outline:none}` (focus still moves to `<main>` for screen readers) |
| Status line repeated the offline banner text | Screenshot review | Shorter status message |
| Findhelp `/food` link (inherited from original app) returned 404 | `npm run verify-links` | Link points to findhelp.org homepage; still labelled "not re-checked" |
| PDF test expectation wrong for `·` (valid Latin-1) | Unit test | Test corrected; code was right |
| ESM import of global Playwright failed | Running e2e | `createRequire` |

## 5. Not tested / known gaps

- Real iPhone Safari and real classroom projector: **not tested**; only emulated. Test on your phone and the classroom display before presenting.
- Screen readers (VoiceOver/NVDA): not tested.
- Spanish text: not reviewed by a fluent speaker.
- Hosted Higgsfield deployment: not tested, because this branch is not deployed.
- Upstream data accuracy (hours, addresses): not verifiable by this app; shown with publisher attribution.

## How to reproduce

```bash
npm start
```

In a second terminal:

```bash
npm run check && npm test
```

```bash
LIVE=1 node test/browser.e2e.mjs
```
