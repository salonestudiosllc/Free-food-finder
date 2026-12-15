# Data sources and attribution

## Integrated national search

Data from **Feed America, feedam.org, EIN 92-1761881**: https://feedam.org

This publisher is distinct from Feeding America. API documentation: https://feedam.org/api/openapi.json

- ZIP search: `https://feedam.org/api/resources/search?zip=90804&mode=free&radius=5&limit=100`
- Coordinates: `https://feedam.org/api/resources/nearby?lat=33.782&lng=-118.151&mode=free&radius=5&limit=100`
- Types and counts: `https://feedam.org/api/resources/types`
- Methodology: https://feedam.org/data-quality
- Terms: https://feedam.org/terms

At integration, the terms allowed reuse under Creative Commons Attribution 4.0, and a successful API response supplied `X-License: CC-BY-4.0`, a license link, attribution headers, and browser CORS access. Check current terms before reusing data. CC BY 4.0: https://creativecommons.org/licenses/by/4.0/

The software changes the presentation, removes unsupported categories and out-of-radius listings, deduplicates name/address/type, and calculates distances. Retain publisher attribution and record-level `data_source` labels. We do not independently endorse the publisher's verification claims. The MIT license applies to original software, not external data.

Free-food types (default): `food_pantry`, `food_bank`, `mobile_pantry`, `soup_kitchen`, `community_fridge`.

Eligibility-based programs (added in v0.3.0) are shown only when the user chooses them in the **Program** menu, and each is labelled with its rules: `school_meal` (upstream `mode=school`, source `nces_schools_2425`; for enrolled students), `wic_vendor` (`mode=wic`, e.g. `ca_wic_vendors_2026`; for WIC participants, not free food), and `rmp_restaurant` (returned in `mode=free`, source `usda_rmp`; the SNAP Restaurant Meals Program, for eligible SNAP households only, paid with EBT). The API accepts only `mode` values `free`, `school`, and `wic`; anything else falls back to `free`. SNAP retailers and medical facilities are not shown.

The `verification_status` field is displayed as "Publisher-verified" or "Not verified by publisher". These are the publisher's labels, not ours. Fields such as `accepts_walkins` and `requires_appointment` returned identical default-looking values for every record in our checks, so they are not displayed or filtered on.

The upstream service may expand searches or truncate records. This project enforces its own five-mile limit and discloses that more resources may exist. Calls are user initiated; there is no automatic initial search. It does not bulk-download the directory.

## Offline snapshot

`dist/data/snapshot-90808.json` holds records returned by the API for ZIP 90808 (free, school, and wic modes), trimmed to displayed fields, with capture time and CC BY 4.0 attribution. It is shown only with an on-screen "offline snapshot" notice. Regenerate it with `npm run snapshot`.

## Curated directory (dist/resources.js)

Each national, California, international, and college link was opened on 2026-12-15, and the facts shown (phone numbers, hours, eligibility) were taken from the official page. Note: USDA's Food and Nutrition Service pages now redirect from `www.fns.usda.gov` to `www.fna.usda.gov` ("Food and Nutrition Administration"); the app uses the new URLs. LBCC's own pages list different Viking Vault hours and visit limits, so the app shows the primary page's hours with that caveat. Findhelp's site blocks automated content checks, so its link is labelled "not re-checked". Run `npm run verify-links` to re-check reachability.

## External directory links

Feeding America, Findhelp, Food Finders Southern California, Food Oasis LA, LA Regional Food Bank, and 211 are linked as additional search options. Their records are not imported from those links; their own filters and policies apply. No partnership is implied.

## Privacy

Search sends a ZIP code or, with browser permission, precise coordinates to feedam.org. Its privacy policy governs its processing. Street-address lookup uses https://geocoding.geo.census.gov and sends the submitted address there. The app does not store search coordinates or send a user's saved-list to a server. Saved records, saved links, the planner, checklist, and language choice are stored in browser localStorage and can be read by someone with access to that browser. Directory, provider, and Google Maps links send visitors to third-party sites. No analytics or user accounts are implemented in this portable source. The service worker caches app files and the demo snapshot, never `/api/` responses.
