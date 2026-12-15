# Development tracker — Around Thee Table

Branch: `feature/around-thee-table-portfolio` · Updated 2026-12-15 · The live version of this table is the in-app **Progress** page (`dist/tracker.js`).

"Tested" means the feature passed `npm test` and/or the Playwright browser suite on 2026-12-15 (see [TESTING-REPORT.md](TESTING-REPORT.md)). Estimates are hours for one part-time solo developer.

## This release (portfolio demo): 17 of 17 tested

| # | Feature | Status | Evidence |
|---|---|---|---|
| 1 | Around Thee Table branding | ✅ Tested | Browser: title, header, footer |
| 2 | Responsive homepage + mission statement | ✅ Tested | Desktop 1440px + iPhone 13 screenshots, no horizontal overflow |
| 3 | National & international directory (link-checked) | ✅ Tested | 24/24 links reachable 2026-12-15; unit integrity test |
| 4 | College section (LBCC Viking Vault featured) | ✅ Tested | lbcc.edu pages read 2026-12-15; browser check |
| 5 | Expanded categories: school meals, WIC stores, SNAP Restaurant Meals | ✅ Tested | Unit: program separation; browser: program switch |
| 6 | Advanced filters + sort | ✅ Tested | Unit: `filtered()`/`sortRows()`; browser: verified/distance filters |
| 7 | Personal planner + checklist | ✅ Tested | Browser: add, edit, persist after reload, remove |
| 8 | Favorites (places + links), browser-local | ✅ Tested | Browser: save, reload, still saved |
| 9 | Print + PDF export | ✅ Tested | Unit: PDF structure/xref; browser: downloaded PDFs parsed |
| 10 | English / Spanish interface | ✅ Tested | Unit: no missing keys; browser: toggle + persistence |
| 11 | Sources & Transparency page | ✅ Tested | Browser |
| 12 | Verification + eligibility indicators | ✅ Tested | Unit + browser badges |
| 13 | Natural-language search demo (deterministic) | ✅ Tested | Unit: 10 example queries; browser: live query → real records |
| 14 | About This Project page | ✅ Tested | Unit: all 9 required sections present |
| 15 | GitHub portfolio link | ✅ Tested | Browser: footer + About |
| 16 | Development tracker | ✅ Tested | Browser |
| 17 | Offline demo fallback (snapshot + service worker) | ✅ Tested | Browser: API blocked → snapshot; offline reload loads shell |

## Remaining milestones: not built

| # | Milestone | Estimate | Blocker / note |
|---|---|---|---|
| 18 | Spanish review by a fluent speaker | 2 h | Needs a reviewer |
| 19 | Deploy branch to live site | 1 h | **Needs Britt's approval**; GitHub push blocked until Claude GitHub App is installed |
| 20 | Expand verified college directory (LA County CSU/UC/CCC) | 8 h | Each campus page must be read and dated |
| 21 | Weekly automated link check (GitHub Actions) | 3 h | — |
| 22 | Screen-reader audit (VoiceOver, NVDA) + fixes | 6 h | Needs real devices |
| 23 | User testing: 5 students + 2 case workers | 8 h | Recruit testers |
| 24 | Map view (open-source tiles, no paid API) | 10 h | — |
| 25 | Report-a-listing / correction flow | 8 h | Needs moderation plan |
| 26 | Android app (Kotlin + Jetpack Compose) | 60 h | Learning project |

**Remaining estimate:** about 46 h for the web roadmap (items 18–25), or about 106 h including the Android app. At 8–10 h/week, the web roadmap takes about 5–6 weeks and the full project, including Android, about 3 months.
