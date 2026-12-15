import { translateText } from "./languages.js";
import { records, extract, match } from "./catalog.js";
import { normalize, filtered, categories, hours, safeURL } from "./national.js";
const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
let language = readLanguage();
function readLanguage() {
  try {
    return localStorage.getItem("att-language") || "en";
  } catch {
    return "en";
  }
}
let spanish = language === "es";
const t = (en, es) => (spanish ? es : translateText(en, language));
let searchRadius = 5;
let rows = [],
  saved = [],
  savedOnly = false,
  type = "All",
  label = "your selected location",
  busy = false,
  truncated = false,
  loadError = "",
  hasSearched = false;
try {
  const s = JSON.parse(localStorage.getItem("fff-national-saved") || "[]");
  if (Array.isArray(s)) saved = s.filter((r) => r && typeof r.id === "string" && typeof r.name === "string");
} catch {}
const sourceName = (s) => String(s || t("Source not supplied", "Fuente desconocida")).replaceAll("_", " ");
function sources() {
  const select = $("#source-filter"),
    value = select.value;
  select.replaceChildren(new Option(t("All record sources", "Todas las fuentes"), "All"));
  [...new Set((savedOnly ? saved : rows).map((r) => r.data_source || ""))]
    .sort()
    .forEach((s) => select.add(new Option(sourceName(s), s)));
  select.value = [...select.options].some((o) => o.value === value) ? value : "All";
}
function render() {
  const offline = document.body.hasAttribute("data-offline");
  $(".directory").hidden = offline && !savedOnly && !saved.length;
  const list = filtered(savedOnly ? saved : rows, $("#keyword").value, type, $("#source-filter").value);
  $("#count").textContent =
    !hasSearched && !savedOnly
      ? t(
          "Enter an address or ZIP code, or use your location to begin.",
          "Ingresa una dirección o un código postal, o usa tu ubicación.",
        )
      : loadError && !savedOnly
        ? t("Search unavailable", "Búsqueda no disponible")
        : savedOnly
          ? `${list.length} · ${t("Saved places", "Lugares guardados")}`
          : `${list.length} · ${t("Radius", "Radio") + " " + searchRadius + " mi"} · ${label}${truncated ? t(" · Limited results", " · Resultados parciales") : ""}`;
  $("#results").innerHTML = list.length
    ? list
        .map((r) => {
          const address = [r.address, r.city, r.state, r.zip].filter(Boolean).join(", "),
            phone = String(r.phone || "").replace(/[^+0-9]/g, ""),
            web = safeURL(r.website),
            isSaved = saved.some((s) => s.id === r.id);
          return `<article class="card"><div class="card-top"><span class="tag">${esc(t(categories[r.resource_type], { food_pantry: "Alimentos", food_bank: "Bancos de alimentos", mobile_pantry: "Despensa móvil", soup_kitchen: "Comidas calientes", community_fridge: "Refrigerador comunitario" }[r.resource_type]))}</span><span class="distance">${savedOnly ? t("Saved listing", "Lugar guardado") : "≈ " + r.distance.toFixed(1) + " mi"}</span></div><h3>${esc(r.name)}</h3><p class="address">${esc(address || t("Address not supplied; check listing", "Dirección desconocida"))}</p><p class="hours">◷ ${esc(t(hours(r), hours(r).startsWith("Call") || hours(r).startsWith("Hours") ? "Llama para confirmar horarios." : hours(r)))}</p><p class="note">${esc(r.requirements_text || t("Eligibility and intake requirements not supplied. Contact the provider.", "Requisitos desconocidos. Consulta al proveedor."))}</p>${r.resource_type === "food_bank" ? `<p class="note">${t("Food banks may supply other agencies rather than serve walk-ins. Call first.", "Algunos bancos solo abastecen a otras organizaciones. Llama antes.")}</p>` : ""}<div class="actions"><a class="primary" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address || r.lat + "," + r.lng)}">${t("Directions ↗", "Cómo llegar ↗")}</a>${phone ? `<a class="secondary" href="tel:${esc(phone)}">${t("Call provider", "Llamar")}</a>` : ""}${web ? `<a class="secondary" href="${esc(web)}" target="_blank" rel="noopener">${t("Website ↗", "Sitio web ↗")}</a>` : ""}<button class="secondary" data-save="${esc(r.id)}" aria-label="${isSaved ? t("Unsave", "Quitar") : t("Save", "Guardar")} ${esc(r.name)}" aria-pressed="${isSaved}">${isSaved ? t("♥ Saved", "♥ Guardado") : t("♡ Save", "♡ Guardar")}</button></div><p class="source">${t("Record source:", "Fuente:")} ${esc(sourceName(r.data_source))}<br>${t("Directory status:", "Estado:")} ${esc(r.verification_status || t("not supplied", "sin datos"))} ${t("(publisher reported)", "(según el editor)")}<br>${t("Record verification date:", "Fecha de verificación:")} ${esc(r.last_verified_date || t("not supplied", "sin datos"))}<br><a href="https://feedam.org/resource/${encodeURIComponent(r.id)}" target="_blank" rel="noopener">${t("View directory record ↗", "Ver registro ↗")}</a> · ${t("Always call ahead.", "Llama antes de ir.")}</p></article>`;
        })
        .join("")
    : `<div class="empty"><h3>${busy ? t("Searching the national directory…", "Buscando en el directorio…") : loadError && !savedOnly ? t("Search unavailable", "Búsqueda no disponible") : !hasSearched && !savedOnly ? t("Find free food near you", "Encuentra comida gratis cerca") : t("No matching listings to display.", "No hay resultados.")}</h3><p>${busy ? t("Please wait for the search to finish.", "Espera a que termine la búsqueda.") : loadError && !savedOnly ? esc(loadError) : !hasSearched && !savedOnly ? t("Enter a U.S. street address with city and state, a five-digit ZIP code, or choose Use my location.", "Ingresa tu dirección con ciudad y estado, un código postal o elige tu ubicación.") : t("Try clearing your filters or another ZIP code. No results does not mean no assistance exists nearby.", "Prueba otros filtros o código postal. Puede haber más ayuda.")}</p>${busy ? "" : `<button class="secondary" id="clear">${t("Clear filters", "Quitar filtros")}</button> <a href="tel:211">${t("Call 211", "Llamar al 211")}</a>`}</div>`;
  $("#clear")?.addEventListener("click", () => {
    type = "All";
    savedOnly = false;
    $("#keyword").value = "";
    sources();
    $("#source-filter").value = "All";
    sync();
    render();
  });
}
function sync() {
  document.querySelectorAll("[data-type]").forEach((b) => {
    const active = b.dataset.type === type;
    b.classList.toggle("selected", active);
    b.setAttribute("aria-pressed", active);
  });
  $("#saved").setAttribute("aria-pressed", savedOnly);
}
async function search(params, nextLabel) {
  if (busy) return;
  busy = true;
  searchRadius = Number($("#radius").value);
  $("#radius").disabled = true;
  $("#address-choices").replaceChildren();
  hasSearched = true;
  loadError = "";
  savedOnly = false;
  rows = [];
  truncated = false;
  sync();
  sources();
  $("#status").textContent = t("Searching the national food directory…", "Buscando ayuda…");
  document.querySelectorAll("#location-form button").forEach((b) => (b.disabled = true));
  $("#results").setAttribute("aria-busy", "true");
  render();
  try {
    if (params.address) {
      const response = await fetch("/api/geocode?q=" + encodeURIComponent(params.address), {
        signal: AbortSignal.timeout(25000),
        credentials: "omit",
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error || "Address lookup unavailable. Try a ZIP.");
      if (!data.matches?.length)
        throw Error("No matching street address found. Add city and state, or search a ZIP code.");
      if (data.matches.length > 1) {
        const box = $("#address-choices");
        data.matches.forEach((m) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "secondary address-choice";
          b.textContent = m.label;
          b.onclick = () => search({ lat: m.lat, lng: m.lng }, m.label);
          box.append(b);
        });
        $("#status").textContent = t(
          "Choose your matching address below the search box.",
          "Selecciona tu dirección.",
        );
        hasSearched = false;
        return;
      }
      params = { lat: data.matches[0].lat, lng: data.matches[0].lng };
      nextLabel = data.matches[0].label;
    }
    const url = new URL("/api/food", window.location.origin);
    Object.entries({ ...params, mode: "free", radius: searchRadius, limit: 100 }).forEach(([k, v]) =>
      url.searchParams.set(k, v),
    );
    const response = await fetch(url, {
      signal: AbortSignal.timeout(25000),
      credentials: "omit",
    });
    const data = await response.json();
    if (!response.ok) throw Error(data.error || "The directory could not be reached. Try again shortly.");
    if (data.success === false) throw Error(data.error || "Location was not found. Try a different ZIP.");
    const c =
      params.lat != null ? [Number(params.lat), Number(params.lng)] : [data.location?.lat, data.location?.lng];
    if (c.some((x) => x == null || !Number.isFinite(Number(x))))
      throw Error("ZIP location could not be found. Try another ZIP or use your location.");
    label = nextLabel;
    rows = normalize(data, c.map(Number), searchRadius);
    truncated = Number(data.total_available) > data.resources.length;
    sources();
    $("#status").textContent =
      `${t("Search complete. Availability is not confirmed.", "Búsqueda completada. Disponibilidad sin confirmar.")}`;
  } catch (e) {
    loadError =
      language !== "en"
        ? t(
            "Search unavailable. Try another ZIP or use Directory.",
            "Búsqueda no disponible. Prueba otro código postal o usa el directorio.",
          )
        : e.name === "TimeoutError"
          ? "Search timed out. Try again, or use a directory below."
          : e.message === "fetch failed"
            ? "Search unavailable. Try another ZIP or use Directory."
            : e.message;
    $("#status").textContent = loadError;
    $("#count").textContent = t("Search unavailable", "Búsqueda no disponible");
  } finally {
    busy = false;
    $("#radius").disabled = false;
    document.querySelectorAll("#location-form button").forEach((b) => (b.disabled = false));
    $("#results").setAttribute("aria-busy", "false");
    render();
  }
}
$("#location-form").onsubmit = (e) => {
  e.preventDefault();
  if (busy || document.body.hasAttribute("data-offline")) return;
  const value = $("#location").value.trim();
  if (/^\d{5}$/.test(value)) {
    search({ zip: value }, "ZIP " + value);
    return;
  }
  if (value.length < 8 || /^\d+$/.test(value)) {
    $("#status").textContent = t(
      "Enter a five-digit ZIP code or a street address with city and state.",
      "Ingresa cinco dígitos o una dirección con ciudad y estado.",
    );
    return;
  }
  search({ address: value }, value);
};
$("#keyword").oninput = render;
$("#source-filter").onchange = render;
document.querySelectorAll("[data-type]").forEach(
  (b) =>
    (b.onclick = () => {
      type = b.dataset.type;
      sync();
      render();
    }),
);
$("#saved").onclick = () => {
  savedOnly = !savedOnly;
  sources();
  sync();
  render();
};
$("#results").onclick = (e) => {
  const b = e.target.closest("[data-save]");
  if (!b) return;
  const id = b.dataset.save;
  if (saved.some((r) => r.id === id)) saved = saved.filter((r) => r.id !== id);
  else {
    const row = rows.find((r) => r.id === id);
    if (row) saved.push(row);
  }
  try {
    localStorage.setItem("fff-national-saved", JSON.stringify(saved));
    $("#status").textContent = t("Saved listings updated in this browser.", "Lugares guardados actualizados.");
  } catch {
    $("#status").textContent = t(
      "Storage unavailable. Saved for this visit only.",
      "Sin almacenamiento. Solo para esta sesión.",
    );
  }
  sources();
  render();
};
$("#locate").onclick = () => {
  if (busy) return;
  if (!navigator.geolocation) {
    $("#status").textContent = t(
      "Location unavailable. Enter a ZIP instead.",
      "Ubicación no disponible. Ingresa un código postal.",
    );
    return;
  }
  document.querySelectorAll("#location-form button").forEach((b) => (b.disabled = true));
  $("#status").textContent = t("Waiting for location permission…", "Esperando permiso de ubicación…");
  navigator.geolocation.getCurrentPosition(
    (p) => {
      document.querySelectorAll("#location-form button").forEach((b) => (b.disabled = false));
      search({ lat: p.coords.latitude, lng: p.coords.longitude }, t("your location", "tu ubicación"));
    },
    () => {
      document.querySelectorAll("#location-form button").forEach((b) => (b.disabled = false));
      $("#status").textContent = t(
        "Location could not be accessed. Enter a ZIP instead.",
        "Sin acceso a tu ubicación. Ingresa un código postal.",
      );
    },
    { timeout: 12000, maximumAge: 60000 },
  );
};
$("#print").onclick = () => window.print();
$("#status").textContent = "Ready to search nationwide. Enter your address or ZIP code, or use your location.";
render();

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
let timer;
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    $("#notice").textContent = t(
      "Storage unavailable. Changes last for this visit only.",
      "Sin almacenamiento. Cambios solo para esta sesión.",
    );
    clearTimeout(timer);
    timer = setTimeout(() => ($("#notice").textContent = ""), 6000);
  }
}
const plans = new Map();
const stored = read("att-plans", {});
for (const { id } of records) {
  const item = stored[id];
  if (item && typeof item === "object")
    plans.set(id, {
      added: !!item.added,
      favorite: !!item.favorite,
      date: String(item.date || ""),
      step: Number(item.step) || 0,
    });
}
const names = {
  "School type": "Tipo de institución",
  "Community college": "Colegio comunitario",
  University: "Universidad",
  "Student benefits": "Beneficios estudiantiles",
  "Food support": "Ayuda alimentaria",
  France: "Francia",
  "South Africa": "Sudáfrica",
  Malaysia: "Malasia",
  Pantries: "Despensas",
  Benefits: "Beneficios",
  Nutrition: "Nutrición",
  Meals: "Comidas",
  "Food banks": "Bancos de alimentos",
  USA: "EE. UU.",
  Canada: "Canadá",
  UK: "Reino Unido",
  college: "estudiantes",
  international: "internacional",
  families: "familias",
};
const translate = (x) => t(x, names[x] || x);
const pages = {
  home: ["Find food", "Buscar"],
  directory: ["Directory", "Directorio"],
  college: ["Students", "Estudiantes"],
  plan: ["My plan", "Mi plan"],
  sources: ["Sources", "Fuentes"],
  tracker: ["Food Tracker", "Registro de alimentos"],
  about: ["About", "Proyecto"],
};
const titles = {
  college: ["College Student Food Assistance", "Ayuda alimentaria universitaria"],
  directory: ["National & International Resource Directory", "Directorio nacional e internacional"],
  plan: ["My food assistance plan", "Mi plan de ayuda alimentaria"],
};
function catalog(page) {
  const base = records.filter((r) =>
    page === "college" ? r.tags.includes("college") : page === "plan" ? plans.has(r.id) : true,
  );
  const select = (key, label) =>
    `<label>${label}<select id="${key}"><option value="">${t("All", "Todas")}</option>${[...new Set(base.map((r) => r[key]))].map((v) => `<option value="${v}">${translate(v)}</option>`).join("")}</select></label>`;
  $("#catalog").innerHTML =
    `<h1>${t(...titles[page])}</h1><p>${page === "plan" ? t("Save directory resources here. Choose a next step and a target date. Dates are personal reminders only.", "Guarda recursos del directorio aquí. Elige un paso y una fecha personal. No se reservan citas.") : t("Explore official links. Confirm eligibility and availability with each provider.", "Explora enlaces oficiales. Confirma requisitos y disponibilidad con cada proveedor.")}</p>
 ${page === "plan" ? `<a href="#directory">${t("Browse directory", "Ver directorio")}</a>  <a href="#home" id="localSaved">${t("View saved nearby places", "Ver lugares cercanos guardados")}</a>` : ""}
 <div class="controls search-controls"><label>${t("Describe what you need", "Describe lo que necesitas")}<input type="search" id="ask" placeholder="${t("I need a college pantry", "Necesito una despensa universitaria")}"></label>${page === "college" ? select("school", translate("School type")) : ""}${select("region", t("Region", "Región"))}${select("type", t("Category", "Categoría"))}<button class="secondary" id="reset">${t("Reset", "Restablecer")}</button></div>
 <p role="status" id="matches"></p><div class="results" id="cards"></div>`;
  if ($("#localSaved") && document.body.hasAttribute("data-offline")) $("#localSaved").hidden = true;
  if ($("#localSaved"))
    $("#localSaved").onclick = () => {
      savedOnly = true;
      type = "All";
      $("#keyword").value = "";
      sources();
      $("#source-filter").value = "All";
      sync();
      render();
    };
  function refresh() {
    const q = $("#ask").value,
      keys = extract(q);
    const list = base.filter(
      (r) =>
        (page === "college" ? ["school", "region", "type"] : ["region", "type"]).every(
          (k) => !$("#" + k).value || $("#" + k).value === r[k],
        ) &&
        match(r, q, keys) &&
        (page !== "plan" || plans.has(r.id)),
    );
    $("#matches").textContent = [
      t("Results", "Resultados") + " · " + list.length,
      keys.length
        ? t("Only matching keywords", "Solo palabras clave") + " · " + keys.map(translate).join(", ")
        : t("Name or keyword search", "Búsqueda por nombre o palabra clave"),
    ].join("   /   ");
    $("#cards").innerHTML =
      list
        .map((r) => {
          const p = plans.get(r.id);
          const steps = [
            t("Check eligibility", "Consultar requisitos"),
            t("Contact provider", "Contactar al proveedor"),
            t("Visit or apply", "Visitar o solicitar"),
            t("Completed", "Completado"),
          ];
          return `<article class="card"><div class="card-top"><span class="tag">${translate(r.type)}</span>${translate(r.region)}</div><h3>${r.name}${r.id === "students" ? t(" for students", " para estudiantes") : ""}</h3>
 <p><b>${t("Eligibility", "Requisitos")}</b> · ${t(r.en, r.es)}</p>
 <p class="note">${t("Official link checked", "Enlace oficial revisado")} · 2026-12-15<br>${new URL(r.url).hostname}</p>
 ${page === "plan" ? `<div class="controls"><label>${t("Next step", "Siguiente paso")}<select data-field="step">${steps.map((s, i) => `<option value="${i}" ${i === p.step ? "selected" : ""}>${s}</option>`).join("")}</select></label><label>${t("Target date", "Fecha prevista")}<input data-field="date" type="date" value="${esc(p.date)}"></label></div><p class="printed">${steps[p.step] || ""} · ${esc(p.date)}</p>` : ""}
 <div class="actions"><a class="primary" target="_blank" rel="noreferrer" href="${r.url}">${t("Official site", "Sitio oficial")} ↗</a>
 <button class="secondary" aria-pressed="${!!p?.favorite}" data-action="fav">${p?.favorite ? t("♥ Saved", "♥ Guardado") : t("♡ Save", "♡ Guardar")}</button>
 ${page === "plan" ? `<button class="secondary" data-action="remove">${t("Remove from plan", "Quitar del plan")}</button>` : p ? `<a href="#plan">${t("In my plan", "En mi plan")}</a>` : `<button class="secondary" data-action="add">${t("+ Plan", "+ Plan")}</button>`}</div></article>`;
        })
        .join("") ||
      `<p>${t("No matches. Clear filters or browse the", "Sin resultados. Restablece los filtros o visita el")} <a href="#directory">${t("directory", "directorio")}</a>.</p>`;
    for (const [i, card] of [...$("#cards").children].entries()) {
      const r = list[i];
      if (!r) continue;
      const p = plans.get(r.id) || { step: 0, date: "", favorite: false };
      function update(remove = false) {
        if (remove) plans.delete(r.id);
        else plans.set(r.id, p);
        write("att-plans", Object.fromEntries(plans));
      }
      card.onchange = (e) => {
        const field = e.target.dataset.field;
        if (!field) return;
        p[field] = field === "step" ? Number(e.target.value) : e.target.value;
        p.added = true;
        update();
        refresh();
        $("#cards")
          .children[i]?.querySelector('[data-field="' + field + '"]')
          ?.focus();
      };
      card.onclick = (e) => {
        const action = e.target.dataset.action;
        if (!action) return;
        if (action === "fav") p.favorite = !p.favorite;
        if (action === "add") p.added = true;
        update(action === "remove" || (action === "fav" && !p.favorite && !p.date && !p.step && !p.added));

        refresh();
        $("#cards")
          .children[i]?.querySelector('[data-action="' + action + '"]')
          ?.focus();
      };
    }
  }
  $("#catalog .controls").oninput = refresh;
  $("#reset").onclick = () => catalog(page);
  refresh();
}
const about = [
  [
    "The problem",
    "El problema",
    "A student between classes may have only a few minutes to find groceries. Separate websites, unclear requirements and changing hours make that trip harder to plan.",
    "Entre clases, un estudiante puede tener solo unos minutos para buscar comida. Los horarios cambiantes y los requisitos poco claros complican la visita.",
  ],
  [
    "Who it serves",
    "A quién sirve",
    "Students, households and people helping a neighbor can look up nearby U.S. services or explore selected national and international organizations.",
    "Estudiantes, hogares y vecinos pueden buscar servicios cercanos en EE. UU. o explorar organizaciones nacionales e internacionales.",
  ],
  [
    "How it helps",
    "Cómo ayuda",
    "Start with a ZIP code or campus, compare eligibility guidance, then save and print a plan before leaving home.",
    "Busca por código postal o campus, compara requisitos y guarda e imprime un plan antes de salir.",
  ],
  [
    "Technology",
    "Tecnología",
    "HTML, CSS and JavaScript run in the browser. A Node.js server routes location searches to Census and Feed America. Browser storage keeps your selections on this device.",
    "HTML, CSS y JavaScript funcionan en el navegador. Un servidor Node.js envía consultas a Census y Feed America. El navegador guarda tus selecciones en este dispositivo.",
  ],
  [
    "AI in development",
    "IA en el desarrollo",
    "A generative AI coding assistant helped adapt the existing interface, draft translations, review source pages and write regression tests for this course release.",
    "Un asistente de IA generativa ayudó a adaptar la interfaz, preparar traducciones, revisar fuentes y escribir pruebas para esta versión del curso.",
  ],
  [
    "Responsible search",
    "Búsqueda responsable",
    "Try “I need a college pantry” in Directory. Fixed rules extract college and pantry, then intersect those tags on existing records. Unrecognized words may be ignored. No model generates listings or decides eligibility.",
    "Prueba “Necesito una despensa universitaria” en Directorio. Reglas fijas cruzan etiquetas de universidad y despensa en registros existentes. Algunas palabras se ignoran. Ningún modelo genera resultados ni decide quién califica.",
  ],
  [
    "Privacy",
    "Privacidad",
    "Location is optional. ZIP, address or coordinates travel through the server for nearby searches. Directory keywords stay local. Clear site data on shared devices to erase saved listings and dates. External links have their own privacy policies.",
    "La ubicación es opcional. El código postal, dirección o coordenadas pasan por el servidor. Las palabras del directorio quedan en el dispositivo. Borra los datos del sitio en equipos compartidos. Los enlaces externos tienen sus propias políticas.",
  ],
  [
    "Limits and next steps",
    "Límites y próximos pasos",
    "Coverage is incomplete. Listings cannot confirm inventory or admission. Future work includes provider review, broader campus coverage, native-speaker review and testing with screen reader users.",
    "La cobertura es parcial. Los registros no confirman existencias ni admisión. Se planean revisiones con proveedores y hablantes nativos, más campus y pruebas con usuarios de lectores de pantalla.",
  ],
];
const original = $("#home").cloneNode(true);
const originalSources = $("#sources").innerHTML;
function locale() {
  document.documentElement.lang = language;
  $("#lang").value = language;
  document.querySelectorAll("[data-es]").forEach((el) => {
    el.dataset.en ??= el.textContent;
    el.textContent = t(el.dataset.en, el.dataset.es);
  });
  $("h1").innerHTML = t(
    original.querySelector("h1").innerHTML,
    "Encontrar comida gratis, tan fácil como encontrar <em>un restaurante.</em>",
  );
  for (const [selector, value] of Object.entries({
    ".panel-title h2": "¿Dónde buscamos?",
    ".radius": "Radio",
    "label[for=location]": "Dirección o código postal de EE. UU.",
    "#location-form .primary": "Buscar comida ↗",
    "#locate": "⌖ Usar mi ubicación",
    ".micro":
      "Distancia en línea recta desde la ubicación aproximada. Census procesa direcciones y Feed America recibe coordenadas o código postal. La aplicación no guarda tu ubicación.",
    ".directory .eyebrow": "DIRECTORIO NACIONAL",
    ".directory h2": "Ayuda cercana",
    "#saved": "♡ Lugares guardados",
    ".sr-only": "Buscar nombres, códigos o servicios",
  }))
    $(selector).textContent = t(original.querySelector(selector).textContent.trim().replace(/\s+/g, " "), value);
  for (const id of ["location", "keyword"])
    $("#" + id).placeholder = t(
      original.querySelector("#" + id).placeholder,
      id === "location" ? "Dirección, ciudad y estado o código postal" : "Buscar nombres o servicios…",
    );
  $(".source-select").firstChild.textContent = t("Record source ", "Fuente ");
  document
    .querySelectorAll("[data-type]")
    .forEach(
      (el, i) =>
        (el.textContent = t(
          original.querySelectorAll("[data-type]")[i].textContent.trim(),
          [
            "Todos",
            "Alimentos",
            "Comidas calientes",
            "Despensas móviles",
            "Refrigeradores comunitarios",
            "Bancos de alimentos",
          ][i],
        )),
    );
  $("#sources").innerHTML =
    `<h1>${t("Sources & Transparency", "Fuentes y transparencia")}</h1><p>${t("Directory and Students link to official pages reviewed on December 15, 2026. A link check confirms the page and topic only. Nearby records carry publisher labels. Neither availability nor eligibility is guaranteed. Additional links below are separate search tools.", "Las páginas oficiales del directorio y de estudiantes se revisaron el 15 de diciembre de 2026. Solo se comprobó la página y el tema. Los registros cercanos indican el estado según la fuente. No se garantiza disponibilidad ni admisión. Los demás enlaces son buscadores independientes.")}</p><a href="https://geocoding.geo.census.gov/" rel="noreferrer">U.S. Census Geocoder ↗</a> · <a href="#directory">${t("Reviewed links", "Enlaces revisados")}</a>` +
    originalSources;
  if (spanish) {
    $(".about").innerHTML =
      '<div><h2>Antes de ir</h2><p>Datos de <a href="https://feedam.org">Feed America</a> (EIN 92-1761881), independiente de Feeding America. <a href="https://feedam.org/terms">CC BY 4.0 / condiciones</a>. Las fechas y estados provienen del editor. Llama antes de ir.</p><p>Se filtran cinco tipos de ayuda gratuita en el radio elegido en línea recta. La lista puede ser parcial. Algunos bancos solo abastecen a otras organizaciones. Los datos originales pueden estar en inglés.</p></div>';
    $(".more div").innerHTML =
      "<h2>Otras opciones</h2><p>Estos servicios externos usan sus propios filtros y distancias.</p>";
    const links = document.querySelectorAll(".more a");
    links[0].textContent = "Bancos nacionales ↗";
    links[1].textContent = "Buscar en Findhelp ↗";
    links[5].textContent = "Llama al 211 ↗";
  }
  if (!spanish && language !== "en") {
    $(".about").innerHTML =
      "<div>" +
      t("Provider notice") +
      ' <a href="https://feedam.org/terms">Feed America · EIN 92-1761881 · CC BY 4.0</a></div>';
    $(".more div").innerHTML = "<h2>" + t("Other directories") + "</h2>";
    const links = document.querySelectorAll(".more a");
    links[0].textContent = "Feeding America ↗";
    links[1].textContent = "Findhelp ↗";
    links[5].textContent = t("Call 211");
  }
  for (const [selector, label] of Object.entries({
    ".search-panel": ".panel-title h2",
    ".directory": ".directory h2",
    ".filters": "[data-type=All]",
    "#address-choices": "label[for=location]",
  }))
    $(selector).setAttribute("aria-label", $(label).textContent);
  $("#info").innerHTML =
    `<h1>${t("About This Project", "Sobre el proyecto")}</h1>` +
    about.map(([h, s, a, b]) => `<h2>${t(h, s)}</h2><p>${t(a, b)}</p>`).join("");
  if (loadError)
    loadError = t(
      "Search unavailable. Try another ZIP or use Directory.",
      "Búsqueda no disponible. Prueba otro código postal o usa el directorio.",
    );
  $("#status").textContent = loadError ? t("Search unavailable", "Búsqueda no disponible") : "";
  if (document.body.hasAttribute("data-offline")) {
    $("#location-form").hidden = true;
    savedOnly = true;
    $(".micro").textContent = t(
      "Offline demo · Nearby searches and external links require internet.",
      "Demo sin conexión · Las búsquedas cercanas y enlaces requieren internet.",
    );
    $("#status").textContent = "";
    $("#locate").disabled = true;
    $("#saved").hidden = true;
    $(".panel-title").hidden = true;
    if (!$("#offline-link")) $(".panel-title").insertAdjacentHTML("afterend", '<div id="offline-link"></div>');
    $("#offline-link").innerHTML =
      '<a class="primary" href="#directory">' + t("Browse directory", "Ver directorio") + "</a>";
  }
  sources();
  render();
}
function route() {
  const page = Object.hasOwn(pages, location.hash.slice(1)) ? location.hash.slice(1) : "home";
  $("nav").innerHTML = Object.entries(pages)
    .map(([key, title]) => `<a href="#${key}" ${key === page ? 'aria-current="page"' : ""}>${t(...title)}</a>`)
    .join("");
  const section = Object.hasOwn(titles, page) ? "catalog" : page === "about" ? "info" : page;
  for (const id of ["home", "catalog", "sources", "info", "tracker"]) $("#" + id).hidden = id !== section;
  if (section === "home") homeChat();
  if (section === "tracker") showTracker();
  if (section === "catalog") catalog(page);
  document.title = "Around Thee Table · " + t(...pages[page]);
  const heading = $("#" + section + " h1");
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
$("#lang").onchange = () => {
  const filters = ["ask", "region", "type", "school"].map((id) => $("#" + id)?.value);
  language = $("#lang").value;
  spanish = language === "es";
  write("att-language", language);
  locale();
  route();
  if (!$("#catalog").hidden) {
    ["ask", "region", "type", "school"].forEach((id, i) => {
      if ($("#" + id)) $("#" + id).value = filters[i];
    });
    $("#ask").dispatchEvent(new Event("input", { bubbles: true }));
  }
};
const nutrients = [
  ["Protein", "Proteína", "g", 50],
  ["Fiber", "Fibra", "g", 28],
  ["Calcium", "Calcio", "mg", 1300],
  ["Iron", "Hierro", "mg", 18],
  ["Potassium", "Potasio", "mg", 4700],
  ["Vitamin D", "Vitamina D", "µg", 20],
];
const foodLog = read("att-food-log", {}),
  goals = read("att-food-goals", {});
let logDay = new Date().toLocaleDateString("sv-SE");
function showTracker() {
  const host = $("#tracker"),
    entries = foodLog[logDay] || [];
  function fields(targets) {
    return nutrients
      .map(
        ([en, es, unit, dv], i) =>
          `<label>${t(en, es)} (${unit})<input type="number" name="n${i}" min="${targets ? "0.001" : "0"}" max="1000000" step="any" ${targets ? "required" : ""} value="${targets ? Number(goals[i] || dv) : ""}"></label>`,
      )
      .join("");
  }
  host.innerHTML = `<h1>${t(...pages.tracker)}</h1><p>${t("Use amounts per serving from the food label. Leave unknown amounts blank. Entries stay in this browser.", "Usa las cantidades por porción de la etiqueta. Deja en blanco los valores desconocidos. Los datos quedan en este navegador.")}</p>
 <label>${t("Date", "Fecha")} <input type="date" id="log-day" value="${logDay}"></label>
 <form class="search-panel" id="food-entry"><div class="controls"><label>${t("Food", "Alimento")}<input name="food" maxlength="100" required></label><label>${t("Servings eaten", "Porciones consumidas")}<input name="servings" type="number" min=".001" max="1000" step="any" value="1" required></label></div><div class="controls">${fields(false)}</div><button class="primary">${t("Add food", "Añadir alimento")}</button></form>
 <h2>${t("Daily totals", "Totales diarios")}</h2><div class="results">${nutrients
   .map(([en, es, unit, dv], i) => {
     const known = entries.filter((r) => r.values[i] != null),
       sum = known.reduce((v, r) => v + r.values[i] * r.servings, 0),
       goal = goals[i] || dv;
     return `<article class="card"><b>${t(en, es)}</b><p>${known.length ? Number(sum.toFixed(2)) + " / " + goal + " " + unit + " · " + Math.round((sum / goal) * 100) + "%" : t("No data", "Sin datos")}</p><progress aria-label="${t(en, es)}" max="${goal}" value="${Math.min(sum, goal)}"></progress>${known.length < entries.length ? t("Incomplete label data", "Datos incompletos") : ""}</article>`;
   })
   .join(
     "",
   )}</div><details><summary>${t("Edit daily goals", "Editar metas diarias")}</summary><p>${t("Defaults are US label reference values for adults and children aged 4+. Individual needs vary.", "Las metas iniciales son valores de referencia de EE. UU. para adultos y niños desde los 4 años. Las necesidades varían.")} <a href="https://www.fda.gov/food/nutrition-facts-label/daily-value-nutrition-and-supplement-facts-labels" target="_blank" rel="noreferrer">FDA ↗</a></p><form id="goal-form"><div class="controls">${fields(true)}</div><button class="secondary">${t("Save", "Guardar")}</button></form></details>
 <h2>${t("Food log", "Registro")}</h2>${entries.map((r, i) => `<p>${esc(r.food)} × ${Number(r.servings)} <button class="secondary" data-remove="${i}">${t("Remove", "Eliminar")}</button></p>`).join("")}`;
  $("#log-day").onchange = (e) => {
    if (e.target.value) {
      logDay = e.target.value;
      showTracker();
    }
  };
  attachPhotoAssist();
  $("#food-entry").onsubmit = (e) => {
    e.preventDefault();
    const f = e.target.elements;
    if (!f.food.value.trim()) return;
    entries.push({
      food: f.food.value.trim(),
      servings: f.servings.valueAsNumber,
      values: nutrients.map((_, i) => (f["n" + i].value === "" ? null : f["n" + i].valueAsNumber)),
    });
    foodLog[logDay] = entries;
    write("att-food-log", foodLog);
    showTracker();
  };
  $("#goal-form").onsubmit = (e) => {
    e.preventDefault();
    nutrients.forEach((_, i) => (goals[i] = e.target.elements["n" + i].valueAsNumber));
    write("att-food-goals", goals);
    showTracker();
  };
  host.querySelectorAll("[data-remove]").forEach(
    (b) =>
      (b.onclick = () => {
        entries.splice(Number(b.dataset.remove), 1);
        write("att-food-log", foodLog);
        showTracker();
      }),
  );
}
function labelAmounts(text) {
  const rows = [
    /\b(?:protein|prote[ií]na[s]?)\b/i,
    /\b(?:dietary fiber|fibre|fiber|fibra(?: alimentaria)?)\b/i,
    /\b(?:calcium|calcio)\b/i,
    /\b(?:iron|hierro)\b/i,
    /\b(?:potassium|potasio)\b/i,
    /\b(?:vitamin D|vitamina D)\b/i,
  ];
  return rows.map((pattern, i) => {
    const end = text.match(pattern);
    if (!end) return null;
    const amount = text
      .slice(end.index + end[0].length)
      .match(/^\s*[:–-]?\s*(\d+(?:[.,]\d+)?)\s*(mcg|[µμ]g|mg|g)\b/i);
    if (!amount) return null;
    const scale = { g: 1, mg: 0.001, mcg: 0.000001, µg: 0.000001, μg: 0.000001 };
    const number =
      (Number(amount[1].replace(",", ".")) * scale[amount[2].toLowerCase()]) /
      [1, 1, 0.001, 0.001, 0.001, 0.000001][i];
    return Number.isFinite(number) && number <= 1000000 ? Number(number.toFixed(4)) : null;
  });
}
function attachPhotoAssist() {
  const form = $("#food-entry");
  form.insertAdjacentHTML(
    "afterbegin",
    `<details class="photo-assist"><summary>${t("Scan a label or food photo", "Escanear etiqueta o foto")}</summary><p>${t("Photos stay on this device. Choose label text or a food name. Review suggestions and confirm the serving size.", "Las fotos quedan en este dispositivo. Revisa las sugerencias y confirma la porción.")}</p><label>${t("Photo type", "Tipo de foto")} <select id="photo-kind"><option value="label">${t("Nutrition label", "Etiqueta nutricional")}</option><option value="food">${t("Food photo", "Foto del alimento")}</option></select></label><label>${t("Choose photo", "Elegir foto")} <input type="file" id="meal-photo" accept="image/jpeg,image/png,image/webp"></label><button type="button" class="secondary" id="scan-photo">${t("Analyze on device", "Analizar en el dispositivo")}</button><p role="status" id="photo-msg"></p><label>${t("Label text (scan or paste from your phone)", "Texto de etiqueta (escanea o pega desde el teléfono)")}<textarea id="label-text" rows="4" maxlength="12000"></textarea></label><button type="button" id="fill-label" class="secondary">${t("Fill empty fields", "Rellenar campos vacíos")}</button></details>`,
  );
  const box = $("#label-text"),
    msg = $("#photo-msg"),
    button = $("#scan-photo"),
    file = $("#meal-photo"),
    kind = $("#photo-kind");
  $("#fill-label").onclick = () => {
    let count = 0;
    labelAmounts(box.value).forEach((v, i) => {
      const input = form.elements["n" + i];
      if (v != null && !input.value) {
        input.value = v;
        count++;
      }
    });
    msg.textContent = t("Fields filled", "Campos rellenados") + " · " + count;
  };
  button.onclick = async () => {
    const photo = file.files[0];
    if (!photo || photo.size > 12 * 1024 * 1024) {
      msg.textContent = t("Choose an image under 12 MB.", "Elige una imagen de menos de 12 MB.");
      return;
    }
    let session, bitmap;
    button.disabled = file.disabled = kind.disabled = true;
    try {
      bitmap = await createImageBitmap(photo);
      const ratio = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
      canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
      canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      let answer = "";
      if (kind.value === "label" && window.TextDetector) {
        try {
          answer = (await new TextDetector().detect(canvas)).map((x) => x.rawValue).join("\n");
        } catch {}
      }
      if (!answer) {
        const ai = window.LanguageModel,
          options = {
            expectedInputs: [{ type: "image" }],
            expectedOutputs: [{ type: "text", languages: ["en"] }],
          };
        if (!ai || (await ai.availability(options)) === "unavailable") throw Error();
        msg.textContent = t("Preparing the browser model…", "Preparando el modelo del navegador…");
        session = await ai.create(options);
        answer = await session.prompt([
          {
            role: "user",
            content: [
              {
                type: "text",
                value:
                  kind.value === "food"
                    ? "Suggest only the visible food name in at most eight words. If unclear return UNKNOWN."
                    : "Transcribe nutrient names and measured amounts per serving exactly as printed, one per line. Keep units. Omit unreadable values, percentages, estimates, and per-container amounts. If serving basis unclear return UNKNOWN.",
              },
              { type: "image", value: canvas },
            ],
          },
        ]);
      }
      if (!answer.trim() || answer.trim() === "UNKNOWN") throw Error();
      if (kind.value === "label") {
        box.value = answer.slice(0, 12000);
        msg.textContent = t(
          "Review the text, then fill empty fields.",
          "Revisa el texto y rellena los campos vacíos.",
        );
      } else {
        if (!form.elements.food.value) form.elements.food.value = answer.trim().slice(0, 100);
        msg.textContent = t(
          "Review the food name. Enter nutrients from its label.",
          "Revisa el nombre. Introduce nutrientes de la etiqueta.",
        );
      }
    } catch {
      msg.textContent = t(
        "Photo analysis unavailable here. Copy label text with your phone and paste it below, or enter the food name.",
        "Análisis no disponible. Copia y pega el texto de la etiqueta o escribe el nombre del alimento.",
      );
    } finally {
      session?.destroy();
      bitmap?.close();
      button.disabled = file.disabled = kind.disabled = false;
    }
  };
}
function homeChat() {
  const home = $("#home");
  let pane = $("#help-chat");
  if (!pane) {
    pane = document.createElement("section");
    pane.id = "help-chat";
    pane.className = "search-panel";
    home.querySelector(".search-panel").after(pane);
  }
  pane.innerHTML = `<h2>${t("Resource chat", "Chat de recursos")}</h2><p>${t("Ask about a campus, food banks, or benefits. Replies use keywords and the local directory.", "Pregunta por un campus, bancos de alimentos o beneficios. Las respuestas usan palabras clave y el directorio local.")}</p><div id="chat-log" role="log" aria-live="polite"></div><form id="chat-form" class="controls"><label>${t("Your question", "Tu pregunta")}<input name="question" maxlength="250" required></label><button class="primary">${t("Ask", "Preguntar")}</button></form>`;
  const log = $("#chat-log");
  $("#chat-form").onsubmit = (e) => {
    e.preventDefault();
    const input = e.target.elements.question,
      q = input.value.trim();
    if (!q) return;
    const keys = extract(q),
      found = records.filter((r) => match(r, q, keys));
    const reply = document.createElement("div");
    reply.className = "chat-answer";
    const prompt = document.createElement("b");
    prompt.textContent = q;
    reply.append(prompt);
    const body = document.createElement("p");
    body.textContent = found.length
      ? t("Matching resources", "Recursos coincidentes") + " · " + found.length
      : t(
          "Try a campus name, SNAP, or a region. For nearby places, use the ZIP search above.",
          "Prueba el nombre del campus, SNAP o una región. Para lugares cercanos, usa la búsqueda por código postal.",
        );
    reply.append(body);
    for (const r of found.slice(0, 4)) {
      const link = document.createElement("a");
      link.href = r.url;
      link.textContent = r.name + " ↗";
      link.target = "_blank";
      link.rel = "noreferrer";
      reply.append(link, document.createElement("br"));
    }
    log.append(reply);
    if (log.children.length > 4) log.firstElementChild.remove();
    input.value = "";
  };
}

window.onhashchange = route;
locale();
route();
