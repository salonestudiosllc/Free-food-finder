# Around Thee Table

**Making free food as easy to find as a restaurant.**

A Long Beach City College Fundamentals of Generative AI portfolio demonstration from SALONE STUDIOS LLC. This branch extends USA Food Finder at commit 179e6ae. [FreeFoodFinder live site](https://freefoodfinder.higgsfield.app/) · [FreeFoodFinder student demo](https://freefoodfinder.higgsfield.app/FreeFoodFinder#college)

## Present offline

Download [FreeFoodFinder.html](FreeFoodFinder.html) with GitHub’s **Download raw file** button. Open the downloaded file in a desktop browser with JavaScript enabled. Choose Students or Directory. The directory, filters, translations, planner and print layout are bundled. Nearby location search is hidden. External sites need connectivity. Browser settings can limit storage for local files. If local files are blocked, start the local server below even without internet and use Directory.

[Five-minute script](DEMO.md) · [Development tracker and estimates](TRACKER.md) · [Test report](TESTING.md) · [Data sources](DATA-SOURCES.md) · [Changed files](CHANGES.md)

## Run the full application

Node.js 20+ is sufficient. No paid services, npm dependencies or API keys are required.

```sh
git clone --branch development/around-thee-table https://github.com/salonestudiosllc/Free-food-finder.git
cd Free-food-finder
npm run build
npm start
```

Open http://localhost:8000 using the server. Use PORT to override the port. Restart after rebuilding. On a managed network using an HTTPS proxy and system trust store, supported Node 24 versions can use `NODE_USE_ENV_PROXY=1 NODE_USE_SYSTEM_CA=1 npm start`.

## Explore

- **Find food** accepts a U.S. ZIP or street address with city and state. Optional browser location requires localhost or HTTPS and permission. Choose 5 or 25 miles before submitting. The count shows the radius used. Distance is straight-line from an approximate origin. Feed America may return a subset of up to 100 records. Filters and distance checks run on that subset.
- **Directory** includes food banks, pantries, benefits, nutrition and seasonal meals. Filter by region and category. **Students** covers 14 community colleges, 26 universities and USDA SNAP student rules. Select school type, region and category to narrow the list. International coverage is selective across six continents.
- **Search** tries fixed keywords first. Recognized terms must all match. Other words may be ignored. Without known tags it tries text matching. This demonstration does not infer eligibility, distance, opening hours or inventory.
- **My plan** holds saved directory resources and explicit plan additions. Choose a next step and date. Use Remove from plan to clear the entry including its heart. Nearby favorites remain in Saved places. These lists are device and browser specific. Print / Save PDF opens the system dialog. Select Save as PDF where supported.
- The header switches between English, Spanish, Simplified Chinese, Tagalog and Vietnamese. Provider text, names and external sites may remain in their original language. The selection reflects a U.S. demonstration audience. No visitor analytics were used.
- **Sources** explains provenance and **About** covers the design, privacy, AI assistance, limitations and roadmap.

## Maintain

Edit dist/index.html, dist/style.css and dist/*.js directly. src/api.mjs handles fixed upstream destinations. build.mjs embeds assets into dist/server/index.js and generates dist/server/offline.html. Refresh the checked-in demo after frontend changes with `cp dist/server/offline.html FreeFoodFinder.html && cp FreeFoodFinder.html Around-Thee-Table.html`. Keep the single-line imports compatible with the offline bundler and rerun the browser check. The repository contains no live location database.

Directory queries stay in the browser. Nearby searches send location information via the server to Census or Feed America. The app does not persist a search history. Infrastructure and external services may log requests. Saved listing data, language and planner choices use local storage. Clear site data on shared computers. No account, tracking script, model API or automatic location lookup is required.

Original code is covered by the [MIT license](LICENSE). Provider data has separate terms. See [historical README](ORIGINAL-README.md).

[Food Tracker](https://freefoodfinder.higgsfield.app/#tracker) logs label values for six nutrients by date and serving quantity. The default comparison uses US FDA Daily Values. Goals are editable and entries stay in browser storage. Blank nutrient values produce an incomplete-data indicator. Individual needs vary.

The [link review](LINK-REVIEW.md) covers the 57 curated records, including 40 campus programs. Nearby search results vary by location.
