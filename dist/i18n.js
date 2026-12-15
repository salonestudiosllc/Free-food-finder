// English text lives in index.html (so the page reads correctly even before JS runs).
// Spanish strings below replace elements marked data-i18n / data-i18n-ph / data-i18n-aria.
// Spanish translation was AI-assisted and should be reviewed by a fluent speaker before wider release.
// Directory records from the external API are shown as published (mostly English).
export const es = {
  skip: 'Saltar al contenido',
  tagline: 'Comida gratuita, fácil de encontrar',
  nav_home: 'Inicio', nav_find: 'Buscar comida', nav_ask: 'Búsqueda inteligente', nav_directory: 'Directorio', nav_college: 'Estudiantes universitarios',
  nav_planner: 'Mi plan', nav_saved: 'Guardados', nav_sources: 'Fuentes', nav_about: 'Acerca de', nav_tracker: 'Progreso',
  help211: '¿Necesita ayuda? Llame al 211',
  hero_eyebrow: 'AROUND THEE TABLE · ALREDEDOR DE LA MESA',
  hero_title: 'Que encontrar comida gratuita sea tan fácil como encontrar un restaurante.',
  hero_intro: 'Busque despensas, comidas calientes, despensas móviles y refrigeradores comunitarios cerca de cualquier código postal de EE. UU., con la fuente y la fecha de verificación de cada registro.',
  cta_find: 'Buscar comida cerca de mí', cta_college: 'Ayuda para estudiantes', cta_ask: 'Probar búsqueda en lenguaje natural', cta_demo: 'Demostración sin conexión (90808)',
  home_how: 'Cómo funciona',
  how1_t: '1. Busque', how1_d: 'Ingrese un código postal o dirección, o use su ubicación.',
  how2_t: '2. Compare', how2_d: 'Filtre por tipo, distancia y verificación del publicador. Cada tarjeta muestra la fuente.',
  how3_t: '3. Planifique', how3_d: 'Guarde lugares, haga un plan semanal e imprímalo o expórtelo a PDF.',
  home_cats: 'Tipos de ayuda',
  cat_groceries: 'Víveres', cat_groceries_d: 'Despensas de alimentos', cat_meals: 'Comidas calientes', cat_meals_d: 'Comedores comunitarios',
  cat_mobile: 'Despensas móviles', cat_mobile_d: 'Distribuciones programadas', cat_fridge: 'Refrigeradores comunitarios', cat_fridge_d: 'Tome lo que necesite',
  cat_banks: 'Bancos de alimentos', cat_banks_d: 'A menudo surten a agencias', cat_school: 'Comidas escolares', cat_school_d: 'Para estudiantes inscritos',
  cat_wic: 'Tiendas WIC', cat_wic_d: 'Para participantes de WIC', cat_rmp: 'Comidas en restaurantes', cat_rmp_d: 'Programa SNAP con requisitos',
  home_honest_t: 'Lo que esta aplicación hace y no hace',
  home_honest_d: 'Los registros vienen de un directorio público independiente. Mostramos quién publicó cada registro y cuándo se verificó. No confirmamos horarios ni inventario en vivo: llame siempre antes de ir.',
  find_eyebrow: 'BUSCAR EN EL DIRECTORIO NACIONAL', find_title: '¿Dónde buscamos?', radius: 'Radio de 5 millas',
  loc_label: 'Dirección o código postal de EE. UU.', loc_ph: 'Dirección, ciudad y estado, o código postal',
  btn_find: 'Buscar comida', btn_locate: 'Usar mi ubicación', btn_demo: 'Usar datos sin conexión',
  program_label: 'Programa',
  prog_free: 'Comida gratuita (despensas, comidas, refrigeradores)', prog_school: 'Comidas escolares (estudiantes inscritos)', prog_wic: 'Tiendas autorizadas WIC', prog_rmp: 'Comidas en restaurantes SNAP (con requisitos)',
  micro: 'Cinco millas en línea recta. La búsqueda por dirección usa el geocodificador del Censo de EE. UU.; la búsqueda envía coordenadas o código postal a Feed America. Esta aplicación no guarda su ubicación.',
  results_title: 'Resultados', all: 'Todos', f_groceries: 'Víveres', f_meals: 'Comidas calientes', f_mobile: 'Despensas móviles', f_fridge: 'Refrigeradores', f_banks: 'Bancos de alimentos',
  kw_ph: 'Buscar nombres o servicios…', source_label: 'Fuente del registro', sort_label: 'Ordenar',
  sort_distance: 'Distancia', sort_name: 'Nombre', sort_verified: 'Verificación más reciente',
  adv_title: 'Filtros avanzados', adv_verified: 'Solo verificados por el publicador', adv_phone: 'Tiene teléfono', adv_web: 'Tiene sitio web',
  adv_details: 'Indica horarios o requisitos', adv_spanish: 'Indica español', adv_day: 'Día mencionado', adv_any: 'Cualquiera', adv_miles: 'Distancia máxima',
  btn_print: 'Imprimir', btn_pdf: 'Exportar PDF', btn_clear: 'Limpiar filtros',
  ask_eyebrow: 'DEMOSTRACIÓN DE BÚSQUEDA EN LENGUAJE NATURAL', ask_title: 'Pregunte como lo diría a una persona',
  ask_intro: 'Escriba una petición en inglés o español. El analizador extrae palabras clave con reglas fijas (sin modelo de IA), y luego busca registros reales. Nunca inventa resultados.',
  ask_label: 'Su petición', ask_ph: 'p. ej., comida caliente cerca de 90813 el sábado', ask_btn: 'Interpretar y buscar', ask_try: 'Pruebe:',
  ask_extracted: 'Lo que entendió el analizador',
  dir_eyebrow: 'DIRECTORIO NACIONAL E INTERNACIONAL', dir_title: 'Recursos oficiales',
  dir_intro: 'Cada enlace fue abierto y revisado el 15 de diciembre de 2026. Un enlace no implica asociación. Las organizaciones aplican sus propias reglas.',
  g_national: 'Estados Unidos (nacional)', g_california: 'California y área de Long Beach', g_international: 'Internacional', g_college: 'Universidades',
  col_eyebrow: 'ASISTENCIA ALIMENTARIA PARA ESTUDIANTES', col_title: 'Ayuda con comida para estudiantes universitarios',
  col_intro: 'Muchos estudiantes califican para ayuda que no saben que existe. Empiece por su campus y luego vea CalFresh/SNAP.',
  col_more: 'Otros recursos universitarios verificados', col_search: 'Buscar comida cerca del campus de LBCC (90808)',
  plan_eyebrow: 'PLANIFICADOR PERSONAL', plan_title: 'Mi plan de asistencia alimentaria',
  plan_intro: 'Agregue lugares guardados a un plan semanal. Todo se queda en este navegador; nada se envía a un servidor.',
  plan_add: 'Agregar al plan', plan_day: 'Día', plan_time: 'Hora', plan_note: 'Nota', plan_empty: 'Su plan está vacío. Guarde un lugar en Buscar comida y agréguelo aquí.',
  plan_checklist: 'Lista antes de salir', plan_clear: 'Borrar plan', plan_from_saved: 'Desde guardados',
  chk1: 'Llamé para confirmar horario y requisitos', chk2: 'Tengo bolsas o carrito', chk3: 'Tengo identificación o comprobante si lo piden', chk4: 'Revisé transporte y horario de regreso',
  saved_eyebrow: 'GUARDADOS EN ESTE NAVEGADOR', saved_title: 'Mis lugares y enlaces guardados', saved_links: 'Enlaces guardados del directorio', saved_places: 'Lugares guardados',
  saved_privacy: 'Los guardados usan el almacenamiento local de este navegador. Cualquier persona con acceso a este dispositivo puede verlos.', saved_clear: 'Borrar todos los guardados',
  src_title: 'Fuentes y transparencia', about_title: 'Acerca de este proyecto', tracker_title: 'Progreso del desarrollo',
  lang_label: 'Idioma', github: 'Código en GitHub', footer_tag: 'Un proyecto de código abierto de SALONE STUDIOS LLC.', formerly: 'Antes llamado USA Food Finder.',
  badge_pub_verified: 'Verificado por el publicador', badge_unverified: 'No verificado por el publicador', badge_link_checked: 'Enlace revisado', badge_link_blocked: 'Enlace no revisado (el sitio bloquea revisiones automáticas)',
  badge_elig_program: 'Requisitos del programa', badge_elig_unknown: 'Requisitos no indicados', badge_elig_notes: 'Notas del proveedor',
};

export const msg = {
  en: {
    ready: 'Ready to search nationwide. Enter your address or ZIP code, or use your location.',
    begin: 'Enter an address or ZIP code, or use your location to begin.',
    searching: 'Searching the national food directory…', wait: 'Please wait for the search to finish.',
    unavailable: 'Search unavailable', none: 'No matching listings to display.',
    none_d: 'Try clearing your filters or another ZIP code. No results does not mean no assistance exists nearby.',
    start_t: 'Find free food near you', start_d: 'Enter a U.S. street address with city and state, a five-digit ZIP code, or choose Use my location.',
    count: (n, label, trunc) => `${n} matching listings within 5 miles of ${label}${trunc ? ' · provider returns a limited subset; more may exist' : ''}`,
    saved_count: n => `${n} saved listings · across all your searches`,
    done: (label, expanded) => `Search completed for ${label}. Only returned listings within five miles are shown. ${expanded ? 'The source expanded its search; we removed listings outside your radius. ' : ''}Availability is not confirmed.`,
    offline_banner: (date, zip) => `Offline demonstration data: a saved snapshot of real directory records for ZIP ${zip}, captured ${date}. Records may be outdated.`,
    offline_offer: 'The live directory could not be reached. You can load the saved offline snapshot instead.',
    directions: 'Directions', call: 'Call provider', website: 'Website', save: 'Save', saved: 'Saved', plan: 'Add to plan', planned: 'In plan',
    hours_unknown: 'Hours not confirmed. Call before traveling.', call_hours: 'Call to confirm hours.',
    req_missing: 'Eligibility and intake requirements not supplied. Contact the provider.',
    foodbank_note: 'Food banks may supply other agencies rather than serve walk-ins. Call first.',
    source: 'Record source', status: 'Directory status', verified_on: 'Record verification date', not_supplied: 'not supplied',
    view_record: 'View directory record', call_ahead: 'Always call ahead.', addr_missing: 'Address not supplied; check listing',
    saved_listing: 'Saved listing', choose_addr: 'Choose your matching address below the search box.',
    zip_or_addr: 'Enter a five-digit ZIP code or a street address with city and state.',
    storage_ok: 'Saved listings updated in this browser.', storage_fail: 'Storage unavailable. Saved for this visit only.',
    loc_wait: 'Waiting for location permission…', loc_fail: 'Location could not be accessed. Enter a ZIP instead.', loc_none: 'Location unavailable. Enter a ZIP instead.',
    timeout: 'Search timed out. Try again, or use the Directory page.', your_location: 'your location',
    ask_need_loc: 'Add a five-digit ZIP code (for example 90808) or the words “near me”.', ask_none: 'No known keywords found. The search will use only the ZIP code.',
    pdf_title: 'Around Thee Table — Food assistance results', plan_pdf_title: 'Around Thee Table — My food assistance plan',
    generated: 'Generated', no_items: 'Nothing to export yet.', days: ['Any day', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    field: { zip: 'ZIP code', program: 'Program', type: 'Food type', day: 'Day mentioned in hours/notes', maxMiles: 'Max miles', verifiedOnly: 'Publisher-verified only', hasPhone: 'Has phone', hasWebsite: 'Has website', language: 'Language listed', nearMe: 'Use my location', college: 'College topic → see College page' },
    elig_program: { rmp_restaurant: 'SNAP Restaurant Meals Program: only SNAP households where all members are 60+, disabled, or homeless (or an eligible spouse). Uses EBT; not free.', school_meal: 'School meal programs serve enrolled students. Ask the school about free or reduced-price meals.', wic_vendor: 'WIC-authorized store: for WIC participants using WIC benefits on approved foods. Not free food.' },
    plan_added: 'Added to your plan (stored in this browser).', link_saved: 'Link saved in this browser.',
  },
  es: {
    ready: 'Listo para buscar en todo el país. Ingrese su dirección o código postal, o use su ubicación.',
    begin: 'Ingrese una dirección o código postal, o use su ubicación para empezar.',
    searching: 'Buscando en el directorio nacional…', wait: 'Espere a que termine la búsqueda.',
    unavailable: 'Búsqueda no disponible', none: 'No hay resultados para mostrar.',
    none_d: 'Intente quitar filtros u otro código postal. Que no haya resultados no significa que no exista ayuda cerca.',
    start_t: 'Encuentre comida gratuita cerca de usted', start_d: 'Ingrese una dirección con ciudad y estado, un código postal de cinco dígitos o elija Usar mi ubicación.',
    count: (n, label, trunc) => `${n} resultados a menos de 5 millas de ${label}${trunc ? ' · el proveedor devuelve un subconjunto limitado; puede haber más' : ''}`,
    saved_count: n => `${n} lugares guardados · de todas sus búsquedas`,
    done: (label, expanded) => `Búsqueda completada para ${label}. Solo se muestran resultados a menos de cinco millas. ${expanded ? 'La fuente amplió su búsqueda; quitamos resultados fuera de su radio. ' : ''}La disponibilidad no está confirmada.`,
    offline_banner: (date, zip) => `Datos de demostración sin conexión: copia guardada de registros reales del código postal ${zip}, capturada el ${date}. Pueden estar desactualizados.`,
    offline_offer: 'No se pudo conectar con el directorio en vivo. Puede cargar la copia guardada sin conexión.',
    directions: 'Cómo llegar', call: 'Llamar', website: 'Sitio web', save: 'Guardar', saved: 'Guardado', plan: 'Agregar al plan', planned: 'En el plan',
    hours_unknown: 'Horario no confirmado. Llame antes de ir.', call_hours: 'Llame para confirmar el horario.',
    req_missing: 'No se indicaron requisitos. Comuníquese con el proveedor.',
    foodbank_note: 'Los bancos de alimentos a veces solo surten a otras agencias. Llame primero.',
    source: 'Fuente del registro', status: 'Estado en el directorio', verified_on: 'Fecha de verificación', not_supplied: 'no indicado',
    view_record: 'Ver registro en el directorio', call_ahead: 'Llame siempre antes.', addr_missing: 'Dirección no indicada; revise el registro',
    saved_listing: 'Lugar guardado', choose_addr: 'Elija su dirección debajo del cuadro de búsqueda.',
    zip_or_addr: 'Ingrese un código postal de cinco dígitos o una dirección con ciudad y estado.',
    storage_ok: 'Guardados actualizados en este navegador.', storage_fail: 'Almacenamiento no disponible. Guardado solo durante esta visita.',
    loc_wait: 'Esperando permiso de ubicación…', loc_fail: 'No se pudo acceder a la ubicación. Ingrese un código postal.', loc_none: 'Ubicación no disponible. Ingrese un código postal.',
    timeout: 'La búsqueda tardó demasiado. Intente de nuevo o use el Directorio.', your_location: 'su ubicación',
    ask_need_loc: 'Agregue un código postal de cinco dígitos (por ejemplo 90808) o las palabras “cerca de mí”.', ask_none: 'No se encontraron palabras clave conocidas. Se usará solo el código postal.',
    pdf_title: 'Around Thee Table — Resultados de asistencia alimentaria', plan_pdf_title: 'Around Thee Table — Mi plan de asistencia alimentaria',
    generated: 'Generado', no_items: 'Aún no hay nada para exportar.', days: ['Cualquier día', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
    field: { zip: 'Código postal', program: 'Programa', type: 'Tipo de comida', day: 'Día mencionado en horario/notas', maxMiles: 'Millas máximas', verifiedOnly: 'Solo verificados por el publicador', hasPhone: 'Tiene teléfono', hasWebsite: 'Tiene sitio web', language: 'Idioma indicado', nearMe: 'Usar mi ubicación', college: 'Tema universitario → vea la página de Universidades' },
    elig_program: { rmp_restaurant: 'Programa de Comidas en Restaurantes de SNAP: solo hogares con SNAP donde todos tienen 60+ años, discapacidad o no tienen hogar (o cónyuge elegible). Usa EBT; no es gratis.', school_meal: 'Las comidas escolares son para estudiantes inscritos. Pregunte en la escuela por comidas gratuitas o a precio reducido.', wic_vendor: 'Tienda autorizada WIC: para participantes de WIC que usan sus beneficios en alimentos aprobados. No es comida gratuita.' },
    plan_added: 'Agregado a su plan (guardado en este navegador).', link_saved: 'Enlace guardado en este navegador.',
  },
};

export const catLabel = {
  en: { food_pantry: 'Groceries', food_bank: 'Food bank', mobile_pantry: 'Mobile pantry', soup_kitchen: 'Hot meals', community_fridge: 'Community fridge', rmp_restaurant: 'Restaurant Meals (SNAP/EBT)', school_meal: 'School meals', wic_vendor: 'WIC store' },
  es: { food_pantry: 'Víveres', food_bank: 'Banco de alimentos', mobile_pantry: 'Despensa móvil', soup_kitchen: 'Comidas calientes', community_fridge: 'Refrigerador comunitario', rmp_restaurant: 'Comidas en restaurantes (SNAP/EBT)', school_meal: 'Comidas escolares', wic_vendor: 'Tienda WIC' },
};

const original = new Map();
export function applyLang(lang, root = document) {
  document.documentElement.lang = lang;
  root.querySelectorAll('[data-i18n]').forEach(el => {
    if (!original.has(el)) original.set(el, el.textContent);
    const k = el.dataset.i18n;
    el.textContent = lang === 'es' && es[k] ? es[k] : original.get(el);
  });
  root.querySelectorAll('[data-i18n-ph]').forEach(el => {
    if (!original.has(el)) original.set(el, el.placeholder);
    el.placeholder = lang === 'es' && es[el.dataset.i18nPh] ? es[el.dataset.i18nPh] : original.get(el);
  });
}
