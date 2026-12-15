# Test report · December 15, 2026 UTC

The original npm test passed before edits on 179e6ae. The updated npm run check, npm test and npm run build passed with Node 24.22.3. No production deployment was performed.

## Reproduce

Run npm run build and npm start. In another terminal run npm run check, npm test and then `python test/browser.py` with Python Playwright and Chromium installed. Set CHROMIUM to the executable path if needed. APP_URL defaults to http://localhost:8000. Set LIVE=1 to include the network-dependent ZIP 90804 check.

| Area | Outcome and limits |
|---|---|
|API and distance|Passed mocked ZIP, Census address routing, invalid inputs, service errors, rate limiting, empty matches, malformed data, unsafe links, unknown hours, deduplication and category checks. 5 and 25 mile boundaries passed. Other radii fall back to 5.|
|Live ZIP|Passed both radii in this environment with Node proxy and system CA enabled. Provider confirmed search_radius_mi of 25 in a direct response. A 100-record cap can produce identical results at both radii. Actual geolocation permission and live address lookup were not tested.|
|Layout and languages|Chromium passed six routes at 390 and 1366 CSS pixels across all five language selections without horizontal document overflow. Checked mission and GitHub destination. This does not validate every string or physical iPhone behavior.|
|Directory|28 distinct official URLs returned HTTP 200 after redirects and matched their page topics. Reviewed student guidance. Tested 5 community colleges, 14 university records and the Argentina filter. Excluded broken campus URLs. No confirmation of supply, enrollment status, opening times or service quality.|
|Search|Five translated example queries each matched 12 pantries including LBCC, UCLA and UC Berkeley. Unknown text returned no results. Reset and USA plus Nutrition returned WIC.|
|Plan and favorites|Passed directory save, add, date, next step, reload, removal and live nearby save across reload.|
|Print|Print control invoked the browser API. Chromium PDF generation succeeded. Extracted text contained the selected date, next step and LBCC URL. OS-specific print dialogs were not tested.|
|Offline|Managed Chromium blocked direct file navigation. Loaded the generated self-contained HTML into a fresh offline Chromium context. Navigation, Spanish and English switching, LBCC search and planning passed with live form hidden. Local-file storage persistence is browser dependent.|

Earlier failures included missing proxy support for Node fetch and a browser test referencing the previous online tab. The proxy configuration and test binding were corrected. The completed browser run reported no uncaught page errors. Automated layout checks do not replace accessibility review. See TRACKER.md for remaining work.

## FreeFoodFinder production check

After the address change, HTTPS requests succeeded for the new homepage and hosted demo. Chromium passed the route, translation, school filter, Findhelp destination, planner, print, 25-mile live search and saved-place checks after waiting for navigation to initialize. The managed browser required a test-only certificate exception for the workspace proxy. The hosted demo opened Students with 20 entries and filtered to UTM for Malaysia. The downloadable GitHub file matched the standalone build. The hosted version includes scripts injected by Higgsfield.

The expanded release includes 49 curated destinations, with 14 community colleges, 26 universities and one national student benefit. Reviewed official page contents and followed redirects. The live Sources and hosted demo Findhelp buttons both opened the ZIP search. ZIP 90804 at 25 miles returned 40 publisher pages and eight additional websites that were checked individually. Map directions and telephone actions use supplied contact data. Call completion and travel routes require local confirmation.
