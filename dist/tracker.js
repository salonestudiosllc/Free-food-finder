// Development tracker. "tested" = covered by `npm test` and/or the browser test run named in `evidence`.
// Estimates are hours for one part-time solo developer. Update this file as work lands.
export const updated = '2026-12-15';
export const items = [
  // Release: portfolio demo (this branch)
  { n: 1, feature: 'Around Thee Table branding', status: 'tested', evidence: 'browser: title/header/footer' },
  { n: 2, feature: 'Responsive homepage with mission statement', status: 'tested', evidence: 'browser: desktop 1440px + iPhone 390px screenshots' },
  { n: 3, feature: 'National & international resource directory (verified links)', status: 'tested', evidence: 'link check 2026-12-15; unit: every entry has https URL + EN/ES text' },
  { n: 4, feature: 'College student section (LBCC Viking Vault + others)', status: 'tested', evidence: 'lbcc.edu pages read 2026-12-15; browser: college page' },
  { n: 5, feature: 'Expanded categories (school meals, WIC stores, SNAP Restaurant Meals)', status: 'tested', evidence: 'unit: program type separation; browser: program switch' },
  { n: 6, feature: 'Advanced filters (verified, phone, website, details, Spanish, day, distance, source, sort)', status: 'tested', evidence: 'unit: filtered()/sortRows(); browser: filters on snapshot' },
  { n: 7, feature: 'Personal food assistance planner', status: 'tested', evidence: 'browser: add/edit/remove/persist after reload' },
  { n: 8, feature: 'Favorites (places + directory links) in browser storage', status: 'tested', evidence: 'browser: save, reload, unsave' },
  { n: 9, feature: 'Print and PDF export', status: 'tested', evidence: 'unit: valid PDF structure; browser: download parsed' },
  { n: 10, feature: 'English / Spanish interface', status: 'tested', evidence: 'browser: toggle + persistence; unit: no missing keys' },
  { n: 11, feature: 'Sources & Transparency page', status: 'tested', evidence: 'browser: route renders' },
  { n: 12, feature: 'Verification and eligibility indicators', status: 'tested', evidence: 'unit + browser: badges on cards' },
  { n: 13, feature: 'Natural-language search demo (deterministic)', status: 'tested', evidence: 'unit: 10 example queries; browser: query → real records' },
  { n: 14, feature: 'About This Project page', status: 'tested', evidence: 'browser: route renders' },
  { n: 15, feature: 'GitHub portfolio link', status: 'tested', evidence: 'browser: link present in footer + About' },
  { n: 16, feature: 'Development tracker (this page)', status: 'tested', evidence: 'browser: route renders' },
  { n: 17, feature: 'Offline demonstration fallback (snapshot + service worker)', status: 'tested', evidence: 'browser: demo with network blocked' },
  // Remaining milestones (not built)
  { n: 18, feature: 'Spanish review by a fluent speaker', status: 'planned', est: 2 },
  { n: 19, feature: 'Deploy this branch to the live site (needs owner approval)', status: 'planned', est: 1 },
  { n: 20, feature: 'Expand verified college directory (CSU/UC/CCC campuses in LA County)', status: 'planned', est: 8 },
  { n: 21, feature: 'Automated weekly link checker (GitHub Actions)', status: 'planned', est: 3 },
  { n: 22, feature: 'Accessibility audit with screen readers (VoiceOver, NVDA) and fixes', status: 'planned', est: 6 },
  { n: 23, feature: 'User testing with 5 students + 2 case workers', status: 'planned', est: 8 },
  { n: 24, feature: 'Map view (open-source tiles, no paid API)', status: 'planned', est: 10 },
  { n: 25, feature: 'Provider correction / report-a-listing flow', status: 'planned', est: 8 },
  { n: 26, feature: 'Android app (Kotlin + Jetpack Compose) using the same API', status: 'planned', est: 60 },
];
