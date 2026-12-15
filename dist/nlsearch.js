// Deterministic natural-language query parser. No AI model, no network, no invented data:
// it only extracts a ZIP code and known keywords (English + Spanish), then the app runs a normal
// directory search and applies the extracted filters to the real records returned.
const rules = [
  // [field, value, patterns]
  ['program', 'school', [/\bschool meals?\b/, /\bescuelas?\b/, /\bcomidas? escolar(es)?\b/, /\bkids?\b/, /\bni[ñn]os\b/, /\bchildren\b/]],
  ['program', 'wic', [/\bwic\b/]],
  ['program', 'rmp', [/\brestaurants?\b/, /\brestaurantes?\b/, /\bebt meals?\b/, /\brestaurant meals?\b/]],
  ['type', 'soup_kitchen', [/\bhot meals?\b/, /\bsoup kitchens?\b/, /\bcomidas? calientes?\b/, /\bcomedor(es)?\b/, /\bdinner\b/, /\blunch\b/, /\bcena\b/, /\balmuerzo\b/]],
  ['type', 'food_pantry', [/\bpantr(y|ies)\b/, /\bgrocer(y|ies)\b/, /\bdespensas?\b/, /\bv[ií]veres\b/, /\bmandado\b/]],
  ['type', 'mobile_pantry', [/\bmobile\b/, /\bm[oó]vil(es)?\b/]],
  ['type', 'community_fridge', [/\bfridges?\b/, /\brefrigeradores?\b/, /\brefris?\b/]],
  ['type', 'food_bank', [/\bfood banks?\b/, /\bbancos? de alimentos\b/]],
  ['verifiedOnly', true, [/\bverified\b/, /\bverificad[oa]s?\b/, /\bconfirmed\b/]],
  ['hasPhone', true, [/\bphone\b/, /\bcall\b/, /\btel[eé]fono\b/, /\bllamar\b/]],
  ['hasWebsite', true, [/\bwebsite\b/, /\bsitio web\b/, /\bp[aá]gina web\b/]],
  ['language', 'spanish', [/\bspanish\b/, /\bespa[ñn]ol\b/]],
  ['nearMe', true, [/\bnear me\b/, /\bmy location\b/, /\bcerca de m[ií]\b/, /\bmi ubicaci[oó]n\b/]],
  ['college', true, [/\bcollege\b/, /\bstudents?\b/, /\bcampus\b/, /\blbcc\b/, /\bviking vault\b/, /\buniversidad\b/, /\bestudiantes?\b/]],
];
const days = { monday: ['monday', 'lunes'], tuesday: ['tuesday', 'martes'], wednesday: ['wednesday', 'mi[eé]rcoles'],
  thursday: ['thursday', 'jueves'], friday: ['friday', 'viernes'], saturday: ['saturday', 's[aá]bado'], sunday: ['sunday', 'domingo'] };
const miles = /\b(?:within|under|less than|dentro de|a menos de)?\s*([1-5])\s*(?:mi|miles?|millas?)\b/;

export function parseQuery(text) {
  const raw = String(text || '').slice(0, 200);
  const s = raw.toLowerCase().normalize('NFC');
  const out = { zip: null, program: 'free', type: 'All', day: null, maxMiles: null, verifiedOnly: false, hasPhone: false,
    hasWebsite: false, language: null, nearMe: false, college: false, matched: [] };
  const zip = s.match(/\b(\d{5})\b/);
  if (zip) { out.zip = zip[1]; out.matched.push({ token: zip[1], field: 'zip', value: zip[1] }); }
  const mi = s.match(miles);
  if (mi) { out.maxMiles = Number(mi[1]); out.matched.push({ token: mi[0].trim(), field: 'maxMiles', value: out.maxMiles }); }
  for (const [field, value, patterns] of rules) {
    for (const p of patterns) {
      const m = s.match(p);
      if (m) {
        // first match wins for program/type
        if ((field === 'program' && out.program !== 'free') || (field === 'type' && out.type !== 'All')) break;
        out[field] = value; out.matched.push({ token: m[0], field, value }); break;
      }
    }
  }
  for (const [day, words] of Object.entries(days)) {
    const m = s.match(new RegExp('\\b(' + words.join('|') + ')s?\\b'));
    if (m) { out.day = day; out.matched.push({ token: m[0], field: 'day', value: day }); break; }
  }
  // A food type only applies inside the free-food program.
  if (out.program !== 'free') out.type = 'All';
  return out;
}

export const examples = [
  'hot meals near 90813',
  'groceries in 90808 open saturday with a phone number',
  'verified food pantries within 2 miles of 90805',
  'comida caliente cerca de 90804',
  'school meals for kids in 90806',
  'WIC stores near 90808',
];
