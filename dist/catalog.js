// Only include links reviewed on their publisher's site. No opening or stock claims.
export const records = [
  [
    "lbcc",
    "LBCC Viking Vault",
    "California",
    "Pantries",
    "www.lbcc.edu/post/viking-vault",
    "Enrolled LBCC students. Check both campus locations and hours.",
    "Estudiantes inscritos en LBCC. Consulta las sedes y los horarios.",
    "college long beach city college",
  ],
  [
    "ucla",
    "UCLA CPO Food Closet",
    "California",
    "Pantries",
    "basicneeds.ucla.edu/services/cpo-food-closet",
    "UCLA students. Check campus access rules.",
    "Estudiantes de UCLA. Consulta las reglas de acceso.",
    "college los angeles",
  ],
  [
    "berkeley",
    "UC Berkeley Food Pantry",
    "California",
    "Pantries",
    "basicneeds.berkeley.edu/pantry",
    "For UC Berkeley students. Review registration before visiting.",
    "Para estudiantes de UC Berkeley. Consulta el registro antes de ir.",
    "college",
  ],
  [
    "students",
    "USDA · SNAP",
    "USA",
    "Benefits",
    "www.fns.usda.gov/snap/students",
    "Students enrolled at least half time generally need a student exemption and must meet other SNAP rules.",
    "Quienes estudian al menos a medio tiempo generalmente necesitan una exención y cumplir otros requisitos de SNAP.",
    "college calfresh",
  ],
  [
    "snap",
    "USDA · SNAP",
    "USA",
    "Benefits",
    "www.fns.usda.gov/snap/recipient/eligibility",
    "Review household income rules and apply through your state.",
    "Consulta los límites de ingresos del hogar y solicita ayuda en tu estado.",
    "calfresh",
  ],
  [
    "wic",
    "USDA · WIC",
    "USA",
    "Nutrition",
    "www.fns.usda.gov/wic",
    "Pregnancy, postpartum, infants and children under five. Ask about income and nutrition criteria.",
    "Embarazo, posparto, bebés y menores de cinco años. Consulta los requisitos económicos y nutricionales.",
    "families",
  ],
  [
    "summer",
    "USDA · Summer Meals",
    "USA",
    "Meals",
    "www.fns.usda.gov/summer/sitefinder",
    "Seasonal meal sites for children. Confirm dates and participation locally.",
    "Comidas de temporada para menores. Confirma las fechas y condiciones locales.",
    "families",
  ],
  [
    "la",
    "Los Angeles Regional Food Bank",
    "California",
    "Food banks",
    "www.lafoodbank.org/find-food/pantry-locator/",
    "Locate a partner pantry. Ask the site about intake.",
    "Busca una despensa asociada. Consulta sus requisitos.",
    "los angeles",
  ],
  [
    "feeding",
    "Feeding America",
    "USA",
    "Food banks",
    "www.feedingamerica.org/find-your-local-foodbank",
    "Find your regional food bank and ask about distributions.",
    "Busca tu banco regional y pregunta por las entregas.",
    "",
  ],
  [
    "ca",
    "Food Banks Canada",
    "Canada",
    "Food banks",
    "foodbankscanada.ca/find-a-food-bank/",
    "Search by community. Confirm local requirements.",
    "Busca por comunidad. Confirma los requisitos locales.",
    "international",
  ],
  [
    "uk",
    "Trussell",
    "UK",
    "Food banks",
    "www.trussell.org.uk/emergency-food/find-a-foodbank",
    "Locate a food bank and check referral or voucher requirements.",
    "Busca un banco y consulta si necesitas un vale o una derivación.",
    "international",
  ],
  [
    "world",
    "The Global FoodBanking Network",
    "Global",
    "Food banks",
    "www.foodbanking.org/global-reach/",
    "Explore member organizations by region. Direct service varies.",
    "Consulta organizaciones por región. La atención directa varía.",
    "international",
  ],
].map(([id, name, region, type, url, en, es, tags]) => ({
  id,
  name,
  region,
  type,
  url: "https://" + url,
  en,
  es,
  tags,
}));

const words = {
  college:
    "college campus university student students estudiante estudiantes universidad universitario universitaria kolehiyo estudyante sinhvien",
  Pantries: "pantry pantries groceries despensa despensas viveres khofood",
  "Food banks": "bank banks banco bancos",
  Benefits: "benefits beneficios",
  families: "kids children child family families familia familias ninos",
  Meals: "meal meals comidas comida",
  Nutrition: "nutrition nutricion",
  international: "international internacional",
  Canada: "canada",
  UK: "uk britain reino",
  USA: "usa",
  California: "california",
  lbcc: "lbcc viking vault",
  wic: "wic pregnancy embarazo",
  snap: "snap calfresh",
  ucla: "ucla",
  berkeley: "berkeley",
  summer: "summer verano",
};
const tokens = (value) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .match(/[a-z0-9]+/g) || [];
export function extract(query) {
  const parts = tokens(
    query
      .replace(/大学|学生|sinh viên/gi, " college ")
      .replace(/食品站|kho thực phẩm/gi, " pantry ")
      .replace(/食物银行|ngân hàng thực phẩm|bangko ng pagkain/gi, " bank "),
  );
  return Object.keys(words).filter((key) => words[key].split(" ").some((w) => parts.includes(w)));
}
export function match(r, query, keys) {
  const index = tokens([r.name, r.type, r.tags, r.region].join(" "));
  if (query.trim() && !keys.length && !tokens(query).length) return false;
  return keys.length
    ? keys.every((k) => tokens(k).every((w) => index.includes(w)))
    : index.join(" ").includes(tokens(query).join(" "));
}
