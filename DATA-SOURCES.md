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

Accepted types: `food_pantry`, `food_bank`, `mobile_pantry`, `soup_kitchen`, `community_fridge`. SNAP retailers, schools, WIC vendors, and medical facilities are not presented as unrestricted free food.

The upstream service may expand searches or truncate records. This project enforces its own 5- or 25-mile limit and discloses that more resources may exist. Calls are user initiated; there is no automatic initial search. It does not bulk-download the directory.

## External directory links

Feeding America, Findhelp, Food Finders Southern California, Food Oasis LA, LA Regional Food Bank, and 211 are linked as additional search options. Their records are not imported from those links; their own filters and policies apply. No partnership is implied.

## Privacy

Search sends a ZIP code or, with browser permission, precise coordinates to feedam.org. Its privacy policy governs its processing. Street-address lookup uses https://geocoding.geo.census.gov and sends the submitted address there. The app does not store search coordinates or send a user's saved-list to a server. Saved records are stored in browser localStorage and can be read by someone with access to that browser. Directory, provider, and Google Maps links send visitors to third-party sites. No analytics or user accounts are implemented in this portable source.

## Curated directory

The 44 records in dist/catalog.js were reviewed on December 15, 2026 UTC. Official means the organization publishes the referenced page. No partnership, location-level verification or eligibility determination is implied. Before updating the checked date, reopen each link, follow redirects and compare scope and eligibility against the publisher. Remove mismatched destinations and rerun tests. Additional links inherited under Sources are separate from this collection.

- [LBCC Viking Vault](https://www.lbcc.edu/post/viking-vault)
- [UCLA CPO Food Closet](https://basicneeds.ucla.edu/services/cpo-food-closet)
- [UC Berkeley Food Pantry](https://basicneeds.berkeley.edu/pantry)
- [USDA · SNAP for students](https://www.fns.usda.gov/snap/students)
- [USDA · SNAP](https://www.fns.usda.gov/snap/recipient/eligibility)
- [USDA · WIC](https://www.fns.usda.gov/wic)
- [USDA · Summer Meals](https://www.fns.usda.gov/summer/sitefinder)
- [Los Angeles Regional Food Bank](https://www.lafoodbank.org/find-food/pantry-locator/)
- [Feeding America](https://www.feedingamerica.org/find-your-local-foodbank)
- [Food Banks Canada](https://foodbankscanada.ca/find-a-food-bank/)
- [Trussell](https://www.trussell.org.uk/emergency-food/find-a-foodbank)
- [The Global FoodBanking Network](https://www.foodbanking.org/global-reach/)

- [CSULB · Laurén Chalmers ’83 Beach Pantry](https://www.csulb.edu/student-affairs/basic-needs/food)
- [Cerritos College · Franco’s Market](https://www.cerritos.edu/support/falcons-nest/Francos_Market.htm)
- [Fullerton College Food Pantry](https://basicneeds.fullcoll.edu/food-pantry/)
- [Pasadena City College · Lancer Pantry](https://www.pasadena.edu/campus-life/lancer-pantry/)
- [UC Irvine · FRESH Pantry](https://basicneeds.uci.edu/fresh-pantry/)
- [UC Riverside · R’Pantry](https://basicneeds.ucr.edu/rpantry)
- [UC San Diego · Triton Food Pantry](https://basicneeds.ucsd.edu/food-security/pantry/index.html)
- [Algonquin College · Food Cupboard](https://www.algonquinsa.com/services/food-cupboard/)
- [University of British Columbia · AMS Food Bank](https://www.ams.ubc.ca/support-services/student-services/food-bank/)
- [University of Alberta · Campus Food Bank](https://campusfoodbank.com/)
- [University of Sydney Union · FoodHub](https://usu.edu.au/foodhub/)
- [University of Melbourne · Food relief](https://students.unimelb.edu.au/support-and-wellbeing/health-and-wellbeing/food-access-shared-meals)
- [Universidad Nacional de La Plata · Beca de Comedor](https://unlp.edu.ar/gestion/bienestar_universitario/estudiantes/beca-de-comedor-universitario-49355/)
- [Université Paris Cité · Aides alimentaires](https://u-paris.fr/des-aides-alimentaires-et-vestimentaires/)
- [University of Johannesburg · Food Bank Project](https://www.uj.ac.za/about/impact/sdg-impact/sdg-2-zero-hunger/2-3-2-students-and-staff-hunger-interventions/)
- [Universiti Teknologi Malaysia · Dapur Siswa MADANI](https://news.utm.my/2026/08/utm-perkukuh-tadbir-urus-dapur-siswa-madaniutm-pastikan-kebajikan-mahasiswa-terus-diperkasa/)

UTM Student Affairs contact details were checked on the [campus welfare page](https://studentaffairs.utm.my/bantuan-kebajikan/).

- [Queensborough Community College · Lucille A. Bova Food Pantry](https://www.qcc.cuny.edu/foodPantry/)
- [LaGuardia Community College · LaGuardia CARES](https://www.laguardia.edu/cares/)
- [Portland Community College · Panther Pantry](https://www.pcc.edu/basic-needs/panther-pantry/)
- [MiraCosta College · Food Pantry](https://www.miracosta.edu/student-services/care/food-pantry.html)
- [Santa Monica College · Bodega](https://www.smc.edu/student-support/health-wellbeing/basic-needs/food-security-programs.php)
- [Saddleback College · Student Food Pantry](https://www.saddleback.edu/student-support/basic-needs-center)
- [Golden West College · The Stand](https://www.goldenwestcollege.edu/basic-needs/index.html)
- [Red River College Polytechnic · Food Bank](https://rrcsa.ca/food-bank/)
- [UC Davis · The Pantry](https://thepantry.ucdavis.edu/)
- [University of Washington · UW Food Pantry](https://www.washington.edu/anyhungryhusky/the-uw-food-pantry/)
- [University of Central Florida · Knights Pantry](https://studentunion.ucf.edu/knights-pantry/)
- [University of Texas at Austin · UT Outpost](https://studentexperience.utexas.edu/ss/ut-outpost)
- [University of Waterloo · WUSA Food Support Service](https://wusa.ca/services/student-run-services/food-support-service/)
- [University of Calgary · Campus Food Bank](https://su.ucalgary.ca/programs-services/student-services/food-bank/)
- [Dalhousie University · DSU Food Bank](https://www.dsu.ca/foodbank)
- [University of Victoria · UVSS Food Bank](https://uvss.ca/foodbank/)

- [University of Otago · OUSA Foodbank](https://ousasupporthub.org.nz/money/foodbank/)
- [Victoria University of Wellington · Community Pantry](https://www.vuwsa.org.nz/community-pantry/)
- [Queensland University of Technology · Guild food support](https://qutguild.com/foodbank/)
- [Queen Mary University of London · Food Support](https://www.qmsu.org/advice/food/)
- [Mohawk College · Food Security](https://mohawkstudents.ca/supports/food-security/)

- [Foodbank Australia · Find Food](https://findfood.foodbank.org.au/)
- [Tafel Deutschland · Tafel-Suche](https://www.tafel.de/ueber-uns/die-tafeln/tafel-suche)
- [Daily Bread · Toronto Food Bank Finder](https://www.dailybread.ca/need-food/programs-by-location/)
- [Food Banks BC · Find a Food Bank](https://foodbanksbc.com/find-a-food-bank/)
- [Food Bank For NYC · Find Food](https://www.foodbanknyc.org/find-food/)
- [Greater Chicago Food Depository · Find Food](https://www.chicagosfoodbank.org/find-food-2/)
- [San Francisco-Marin Food Bank · Find Free Food](https://www.sfmfoodbank.org/find-food/)
- [Capital Area Food Bank · DC Region](https://www.capitalareafoodbank.org/find-food-assistance/)
