import{normalize,filtered,sortRows,hours,safeURL,programs,isPublisherVerified,languages}from'./national.js';
import{applyLang,msg,catLabel}from'./i18n.js';
import{directory,groups,CHECKED}from'./resources.js';
import{parseQuery,examples}from'./nlsearch.js';
import{makePDF}from'./pdf.js';
import{items as trackerItems,updated as trackerUpdated}from'./tracker.js';

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k)||'null');return v??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
const DAYS=['','monday','tuesday','wednesday','thursday','friday','saturday','sunday'];

// ---------- state ----------
let lang=store.get('att-lang','en')==='es'?'es':'en';
let rows=[],savedOnly=false,type='All',program='free',label='',busy=false,truncated=false,loadError='',hasSearched=false,lastParams=null,offline=null,nl=null;
let saved=store.get('fff-national-saved',[]);if(!Array.isArray(saved))saved=[];saved=saved.filter(r=>r&&typeof r.id==='string'&&typeof r.name==='string');
let savedLinks=store.get('att-saved-links',[]);if(!Array.isArray(savedLinks))savedLinks=[];savedLinks=savedLinks.filter(id=>directory.some(d=>d.id===id));
let plan=store.get('att-plan',[]);if(!Array.isArray(plan))plan=[];plan=plan.filter(p=>p&&typeof p.uid==='string'&&typeof p.name==='string');
const M=()=>msg[lang];
const sourceName=s=>String(s||'Source not supplied').replaceAll('_',' ');
const setStatus=t=>{$('#status').textContent=t};

// ---------- advanced filter state from controls ----------
function adv(){return{verifiedOnly:$('#f-verified').checked,hasPhone:$('#f-phone').checked,hasWebsite:$('#f-web').checked,hasDetails:$('#f-details').checked,language:$('#f-spanish').checked?'spanish':null,maxMiles:Number($('#f-miles').value)||null,day:$('#f-day').value||null}}
function resetFilters(){type='All';$('#keyword').value='';['#f-verified','#f-phone','#f-web','#f-details','#f-spanish'].forEach(s=>$(s).checked=false);$('#f-miles').value='';$('#f-day').value='';$('#sort').value='distance';sources();$('#source-filter').value='All';sync()}
function currentList(){const base=savedOnly?saved:rows;return sortRows(filtered(base,$('#keyword').value,type,$('#source-filter').value,savedOnly?{}:adv()),$('#sort').value)}

// ---------- badges ----------
function badges(r){const out=[];
 out.push(isPublisherVerified(r)?`<span class="badge ok" title="${esc(lang==='es'?'Según el publicador; no verificado por Around Thee Table':'According to the publisher; not independently verified by Around Thee Table')}">✓ ${lang==='es'?'Verificado por el publicador':'Publisher-verified'}${r.last_verified_date?' · '+esc(r.last_verified_date):''}</span>`:`<span class="badge warn">${lang==='es'?'No verificado por el publicador':'Not verified by publisher'}</span>`);
 const prog=M().elig_program[r.resource_type];
 if(prog)out.push(`<span class="badge info">${lang==='es'?'Requisitos del programa':'Program eligibility'}</span>`);
 else out.push(r.requirements_text?`<span class="badge info">${lang==='es'?'El proveedor indica requisitos/horario':'Provider lists notes'}</span>`:`<span class="badge muted">${lang==='es'?'Requisitos no indicados':'Eligibility not supplied'}</span>`);
 if(languages(r).includes('spanish'))out.push(`<span class="badge muted">Español</span>`);
 return out.join('')}

function card(r,{savedView=false}={}){const address=[r.address,r.city,r.state,r.zip].filter(Boolean).join(', '),phone=String(r.phone||'').replace(/[^+0-9]/g,''),web=safeURL(r.website),isSaved=saved.some(s=>s.id===r.id),inPlan=plan.some(p=>p.id===r.id),m=M();
 const h=r.hours_status==='unknown'?m.hours_unknown:hours(r)==='Call to confirm hours.'?m.call_hours:hours(r);
 const prog=m.elig_program[r.resource_type];
 return `<article class="card"><div class="card-top"><span class="tag">${esc(catLabel[lang][r.resource_type]||r.resource_type)}</span><span class="distance">${savedView||r.distance==null?m.saved_listing:'≈ '+r.distance.toFixed(1)+' mi'}</span></div>
 <h3>${esc(r.name)}</h3><div class="badges">${badges(r)}</div>
 <p class="address">${esc(address||m.addr_missing)}</p><p class="hours">◷ ${esc(h)}${r.hours_fragment?' · '+esc(r.hours_fragment):''}</p>
 ${prog?`<p class="note elig">${esc(prog)}</p>`:''}
 <p class="note">${esc(r.requirements_text||(prog?'':m.req_missing))}</p>${r.resource_type==='food_bank'?`<p class="note">${esc(m.foodbank_note)}</p>`:''}
 <div class="actions"><a class="primary" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address||r.lat+','+r.lng)}">${m.directions} ↗</a>${phone?`<a class="secondary" href="tel:${esc(phone)}">${m.call}</a>`:''}${web?`<a class="secondary" href="${esc(web)}" target="_blank" rel="noopener">${m.website} ↗</a>`:''}<button class="secondary" data-save="${esc(r.id)}" aria-label="${isSaved?'Unsave':'Save'} ${esc(r.name)}" aria-pressed="${isSaved}">${isSaved?'♥ '+m.saved:'♡ '+m.save}</button><button class="secondary" data-plan="${esc(r.id)}" ${inPlan?'disabled':''}>${inPlan?m.planned:'+ '+m.plan}</button></div>
 <p class="source">${m.source}: ${esc(sourceName(r.data_source))}<br>${m.status}: ${esc(r.verification_status||m.not_supplied)} (${lang==='es'?'según el publicador':'publisher reported'})<br>${m.verified_on}: ${esc(r.last_verified_date||m.not_supplied)}<br><a href="https://feedam.org/resource/${encodeURIComponent(r.id)}" target="_blank" rel="noopener">${m.view_record} ↗</a> · ${m.call_ahead}</p></article>`}

function emptyState(){const m=M();const showOffer=loadError&&!savedOnly;
 return `<div class="empty"><h3>${busy?m.searching:loadError&&!savedOnly?m.unavailable:!hasSearched&&!savedOnly?m.start_t:m.none}</h3><p>${busy?m.wait:loadError&&!savedOnly?esc(loadError):!hasSearched&&!savedOnly?m.start_d:m.none_d}</p>${showOffer?`<p>${m.offline_offer}</p><button class="primary" data-load-demo>${lang==='es'?'Cargar datos sin conexión':'Load offline snapshot'}</button> `:''}${busy?'':`<button class="secondary" data-clear>${lang==='es'?'Limpiar filtros':'Clear filters'}</button> <a href="tel:211">${lang==='es'?'Llamar al 211':'Call 211'}</a>`}</div>`}

function sources(){const select=$('#source-filter'),value=select.value;select.replaceChildren(new Option(lang==='es'?'Todas las fuentes':'All record sources','All'));[...new Set((savedOnly?saved:rows).map(r=>r.data_source||''))].sort().forEach(s=>select.add(new Option(sourceName(s),s)));select.value=[...select.options].some(o=>o.value===value)?value:'All'}

function render(){const m=M(),list=currentList();
 $('#count').textContent=!hasSearched&&!savedOnly?m.begin:loadError&&!savedOnly?m.unavailable:savedOnly?m.saved_count(list.length):m.count(list.length,label,truncated);
 const html=list.length?list.map(r=>card(r,{savedView:savedOnly})).join(''):emptyState();
 $('#results').innerHTML=html;
 if(nl&&$('#ask-results'))$('#ask-results').innerHTML=`<p class="count">${esc($('#count').textContent)}</p><div class="results">${html}</div>`;
 const r=(location.hash.replace(/^#\/?/,'').split('?')[0]);$('#offline-banner').hidden=!offline||!['find','ask'].includes(r);if(offline)$('#offline-banner').textContent=m.offline_banner(offline.date,offline.zip);
}
function sync(){$$('[data-type]').forEach(b=>{const active=b.dataset.type===type;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',active)});$('#saved').setAttribute('aria-pressed',savedOnly);$('#program').value=program;$('.filters').hidden=program!=='free'}
const formButtons=on=>$$('#location-form button').forEach(b=>b.disabled=!on);

// ---------- search (original flow, now program-aware) ----------
async function search(params,nextLabel){if(busy)return;busy=true;$('#address-choices').replaceChildren();hasSearched=true;loadError='';savedOnly=false;rows=[];truncated=false;offline=null;sync();sources();setStatus(M().searching);formButtons(false);$('#results').setAttribute('aria-busy','true');render();try{if(params.address){
 const response=await fetch('/api/geocode?q='+encodeURIComponent(params.address),{signal:AbortSignal.timeout(25000),credentials:'omit'});const data=await response.json();if(!response.ok)throw Error(data.error||'Address lookup unavailable. Try a ZIP.');if(!data.matches?.length)throw Error('No matching street address found. Add city and state, or search a ZIP code.');
 if(data.matches.length>1){const box=$('#address-choices');data.matches.forEach(m=>{const b=document.createElement('button');b.type='button';b.className='secondary address-choice';b.textContent=m.label;b.onclick=()=>search({lat:m.lat,lng:m.lng},m.label);box.append(b)});setStatus(M().choose_addr);hasSearched=false;return;}
 params={lat:data.matches[0].lat,lng:data.matches[0].lng};nextLabel=data.matches[0].label;
}lastParams={params,label:nextLabel};const url=new URL('/api/food',window.location.origin);Object.entries({...params,mode:programs[program].mode,radius:5,limit:100}).forEach(([k,v])=>url.searchParams.set(k,v));const response=await fetch(url,{signal:AbortSignal.timeout(25000),credentials:'omit'});const data=await response.json();if(!response.ok)throw Error(data.error||'The directory could not be reached. Try again shortly.');if(data.success===false)throw Error(data.error||'Location was not found. Try a different ZIP.');const c=params.lat!=null?[Number(params.lat),Number(params.lng)]:[data.location?.lat,data.location?.lng];if(c.some(x=>x==null||!Number.isFinite(Number(x))))throw Error('ZIP location could not be found. Try another ZIP or use your location.');label=nextLabel;rows=normalize(data,c.map(Number),programs[program].types);truncated=Number(data.total_available)>data.resources.length;sources();setStatus(M().done(label,data.expanded));}catch(e){loadError=e.name==='TimeoutError'?M().timeout:e instanceof SyntaxError||e instanceof TypeError?(lang==='es'?'No se pudo conectar con el directorio.':'The directory could not be reached. Check your connection.'):e.message;setStatus(loadError);}finally{busy=false;formButtons(true);$('#results').setAttribute('aria-busy','false');render()}}

// ---------- offline snapshot ----------
async function loadSnapshot(){try{const res=await fetch('data/snapshot-90808.json');if(!res.ok)throw Error('missing');const snap=await res.json();const data=snap.programs[programs[program].mode];hasSearched=true;loadError='';savedOnly=false;label='ZIP '+snap.zip+(lang==='es'?' (copia sin conexión)':' (offline snapshot)');rows=normalize(data,[data.location.lat,data.location.lng],programs[program].types);truncated=Number(data.total_available)>data.resources.length;offline={date:snap.captured_at.slice(0,10),zip:snap.zip};lastParams={snapshot:true};sources();sync();setStatus(lang==='es'?'Mostrando datos sin conexión (ver aviso arriba).':'Showing offline snapshot data (see notice above).');render();return true}catch{setStatus(lang==='es'?'No se encontró la copia sin conexión.':'Offline snapshot not available.');return false}}

// ---------- events: find page ----------
$('#location-form').onsubmit=e=>{e.preventDefault();if(busy)return;const value=$('#location').value.trim();if(/^\d{5}$/.test(value)){search({zip:value},'ZIP '+value);return}if(value.length<8||/^\d+$/.test(value)){setStatus(M().zip_or_addr);return}search({address:value},value)};
$('#keyword').oninput=render;$('#source-filter').onchange=render;$('#sort').onchange=render;['#f-verified','#f-phone','#f-web','#f-details','#f-spanish','#f-miles','#f-day'].forEach(s=>$(s).onchange=render);
$$('[data-type]').forEach(b=>b.onclick=()=>{type=b.dataset.type;sync();render()});
$('#saved').onclick=()=>{savedOnly=!savedOnly;sources();sync();render()};
$('#program').onchange=()=>{program=$('#program').value;type='All';sync();if(lastParams?.snapshot)loadSnapshot();else if(lastParams)search(lastParams.params,lastParams.label);else{rows=[];render()}};
$('#demo').onclick=loadSnapshot;$('#home-demo').onclick=()=>{location.hash='#/find?demo=1'};
$('#locate').onclick=()=>{if(busy)return;if(!navigator.geolocation){setStatus(M().loc_none);return}formButtons(false);setStatus(M().loc_wait);navigator.geolocation.getCurrentPosition(p=>{formButtons(true);search({lat:p.coords.latitude,lng:p.coords.longitude},M().your_location)},()=>{formButtons(true);setStatus(M().loc_fail)},{timeout:12000,maximumAge:60000})};

// delegated actions (cards appear on several pages)
document.addEventListener('click',e=>{
 const s=e.target.closest('[data-save]');if(s){const id=s.dataset.save;if(saved.some(r=>r.id===id))saved=saved.filter(r=>r.id!==id);else{const row=rows.find(r=>r.id===id)||plan.find(p=>p.id===id)?.row;if(row)saved.push(row)}setStatus(store.set('fff-national-saved',saved)?M().storage_ok:M().storage_fail);sources();rerender();return}
 const p=e.target.closest('[data-plan]');if(p){const id=p.dataset.plan,row=rows.find(r=>r.id===id)||saved.find(r=>r.id===id);if(row&&!plan.some(x=>x.id===id)){plan.push({uid:Date.now().toString(36)+Math.random().toString(36).slice(2,6),id,name:row.name,address:[row.address,row.city,row.state,row.zip].filter(Boolean).join(', '),phone:row.phone||'',day:0,time:'',note:'',row});store.set('att-plan',plan);setStatus(M().plan_added)}rerender();return}
 const l=e.target.closest('[data-save-link]');if(l){const id=l.dataset.saveLink;savedLinks=savedLinks.includes(id)?savedLinks.filter(x=>x!==id):[...savedLinks,id];store.set('att-saved-links',savedLinks);rerender();return}
 if(e.target.closest('[data-clear]')){resetFilters();savedOnly=false;sync();render();return}
 if(e.target.closest('[data-load-demo]')){loadSnapshot();return}
 const ex=e.target.closest('[data-example]');if(ex){$('#ask-input').value=ex.dataset.example;$('#ask-form').requestSubmit();return}
});

// ---------- print & PDF ----------
function download(bytes,name){const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)}
function rowBlocks(r,i){const m=M();const address=[r.address,r.city,r.state,r.zip].filter(Boolean).join(', ');return[
 {text:`${i+1}. ${r.name}`,bold:true,size:12,gap:12},
 {text:`${catLabel[lang][r.resource_type]||r.resource_type}${r.distance!=null&&!savedOnly?' - approx. '+r.distance.toFixed(1)+' mi':''}`},
 {text:address||m.addr_missing},{text:r.phone?`Phone: ${r.phone}`:'Phone: '+m.not_supplied},
 {text:`Hours: ${r.hours_status==='unknown'?m.hours_unknown:hours(r)}`},
 {text:(m.elig_program[r.resource_type]||'')+(r.requirements_text?' '+r.requirements_text:m.elig_program[r.resource_type]?'':' '+m.req_missing)},
 {text:`${m.source}: ${sourceName(r.data_source)} | ${m.status}: ${r.verification_status||m.not_supplied} (publisher) | ${m.verified_on}: ${r.last_verified_date||m.not_supplied}`,size:8}]}
$('#print').onclick=()=>window.print();
$('#pdf').onclick=()=>{const list=currentList();if(!list.length){setStatus(M().no_items);return}const m=M();download(makePDF([{text:m.pdf_title,bold:true,size:16,gap:0},{text:`${savedOnly?m.saved_count(list.length):m.count(list.length,label,truncated)}`},{text:`${m.generated}: ${new Date().toLocaleString(lang==='es'?'es-US':'en-US')}${offline?' - '+m.offline_banner(offline.date,offline.zip):''}`,size:9},{text:'Data: Feed America (feedam.org, EIN 92-1761881), CC BY 4.0. Not independently verified. Always call ahead.',size:8},...list.flatMap(rowBlocks)]),'around-thee-table-results.pdf')};

// ---------- natural language ----------
$('#ask-examples').innerHTML=examples.map(x=>`<button type="button" class="chip" data-example="${esc(x)}">${esc(x)}</button>`).join(' ');
$('#ask-form').onsubmit=e=>{e.preventDefault();const text=$('#ask-input').value;const q=parseQuery(text);nl=q;const m=M();
 const rowsHtml=q.matched.length?q.matched.map(x=>`<tr><td><code>${esc(x.token)}</code></td><td>${esc(m.field[x.field]||x.field)}</td><td>${esc(String(x.field==='type'?catLabel[lang][x.value]:x.value))}</td></tr>`).join(''):`<tr><td colspan="3">${m.ask_none}</td></tr>`;
 $('#ask-output').innerHTML=`<div class="search-panel"><h2>${lang==='es'?'Lo que entendió el analizador':'What the parser understood'}</h2><table class="nl-table"><thead><tr><th>${lang==='es'?'Texto encontrado':'Matched text'}</th><th>${lang==='es'?'Campo':'Field'}</th><th>${lang==='es'?'Valor':'Value'}</th></tr></thead><tbody>${rowsHtml}</tbody></table>${q.college?`<p><a href="#/college">${lang==='es'?'Ver recursos para estudiantes →':'See college student resources →'}</a></p>`:''}<p class="micro">${lang==='es'?'Reglas fijas de palabras clave en nlsearch.js. Sin modelo de IA. Los resultados son registros reales del directorio.':'Fixed keyword rules in nlsearch.js. No AI model. Results below are real directory records.'}</p></div><div id="ask-results"></div>`;
 if(!q.zip&&!q.nearMe){$('#ask-results').innerHTML=`<p class="empty">${m.ask_need_loc}</p>`;return}
 // apply extracted filters to the same controls the Find page uses (visible, reversible)
 program=q.program;resetFilters();type=q.type;$('#f-verified').checked=q.verifiedOnly;$('#f-phone').checked=q.hasPhone;$('#f-web').checked=q.hasWebsite;$('#f-spanish').checked=q.language==='spanish';$('#f-miles').value=q.maxMiles?String(q.maxMiles):'';$('#f-day').value=q.day||'';sync();
 if(q.zip){$('#location').value=q.zip;search({zip:q.zip},'ZIP '+q.zip)}else $('#locate').click();
};

// ---------- directory / college ----------
function linkCard(d,{big=false}={}){const t=d[lang]||d.en,isSaved=savedLinks.includes(d.id);const ok=d.check==='verified';
 return `<article class="link-card${big?' featured':''}"><div class="card-top"><span class="tag">${esc(d.region||(lang==='es'?{national:'EE. UU.',california:'California',college:'Universidad'}:{national:'United States',california:'California',college:'College'})[d.group]||'')}</span><span class="badge ${ok?'ok':'warn'}">${ok?'✓ '+(lang==='es'?'Enlace revisado':'Link checked')+' '+CHECKED:(lang==='es'?'Enlace no revisado (el sitio bloquea revisiones automáticas)':'Not re-checked (site blocks automated checks)')}</span></div>
 <h3>${esc(d.name)}</h3><p>${esc(t)}</p>${d.who?`<p class="note elig"><strong>${lang==='es'?'Quién califica':'Who it’s for'}:</strong> ${esc(d.who[lang])}</p>`:''}${d.hours?`<p class="hours">◷ ${esc(d.hours[lang])}</p>`:''}
 <div class="actions"><a class="primary" href="${esc(d.url)}" target="_blank" rel="noopener">${lang==='es'?'Abrir sitio oficial':'Open official site'} ↗</a>${d.phone?`<a class="secondary" href="tel:${esc(d.phone.replace(/[^0-9+]/g,''))}">${lang==='es'?'Llamar':'Call'} ${esc(d.phone)}</a>`:''}${d.email?`<a class="secondary" href="mailto:${esc(d.email)}">${esc(d.email)}</a>`:''}<button class="secondary" data-save-link="${esc(d.id)}" aria-pressed="${isSaved}">${isSaved?'♥ '+M().saved:'♡ '+M().save}</button></div>
 ${d.related?`<p class="source">${d.related.map(r=>`<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.label[lang])} ↗</a>`).join(' · ')}</p>`:''}</article>`}
function renderDirectory(){const names={en:{national:'United States (national)',california:'California & Long Beach area',international:'International',college:'Colleges & universities'},es:{national:'Estados Unidos (nacional)',california:'California y área de Long Beach',international:'Internacional',college:'Universidades'}};
 $('#directory-list').innerHTML=groups.map(g=>`<h2>${names[lang][g]}</h2><div class="link-grid">${directory.filter(d=>d.group===g).map(d=>linkCard(d)).join('')}</div>`).join('');
 $('#college-featured').innerHTML=directory.filter(d=>d.featured).map(d=>linkCard(d,{big:true})).join('');
 $('#college-list').innerHTML=directory.filter(d=>d.group==='college'&&!d.featured).map(d=>linkCard(d)).join('')}

// ---------- planner ----------
function renderPlanner(){const m=M();const sorted=[...plan].sort((a,b)=>(a.day||8)-(b.day||8)||String(a.time).localeCompare(String(b.time)));
 $('#plan-list').innerHTML=sorted.length?sorted.map(p=>`<article class="plan-item" data-uid="${esc(p.uid)}"><div><h3>${esc(p.name)}</h3><p class="address">${esc(p.address||m.addr_missing)}${p.phone?' · <a href="tel:'+esc(String(p.phone).replace(/[^0-9+]/g,''))+'">'+esc(p.phone)+'</a>':''}</p></div>
 <div class="plan-fields"><label>${lang==='es'?'Día':'Day'} <select data-f="day">${m.days.map((d,i)=>`<option value="${i}" ${Number(p.day)===i?'selected':''}>${d}</option>`).join('')}</select></label><label>${lang==='es'?'Hora':'Time'} <input type="time" data-f="time" value="${esc(p.time)}"></label><label class="grow">${lang==='es'?'Nota':'Note'} <input data-f="note" maxlength="140" value="${esc(p.note)}"></label><button class="secondary" data-remove="${esc(p.uid)}">${lang==='es'?'Quitar':'Remove'}</button></div></article>`).join(''):`<p class="empty">${lang==='es'?'Su plan está vacío. Guarde un lugar en Buscar comida y agréguelo aquí.':'Your plan is empty. Save a place on Find food, then add it here.'}</p>`;
 $('#plan-saved').innerHTML=saved.length?`<ul class="plain">${saved.map(r=>`<li>${esc(r.name)} <button class="secondary small" data-plan="${esc(r.id)}" ${plan.some(p=>p.id===r.id)?'disabled':''}>${plan.some(p=>p.id===r.id)?m.planned:'+ '+m.plan}</button></li>`).join('')}</ul>`:`<p class="micro">${lang==='es'?'Aún no hay lugares guardados.':'No saved places yet.'}</p>`;
 const chk=store.get('att-checklist',{});$$('[data-chk]').forEach(c=>c.checked=!!chk[c.dataset.chk])}
$('#plan-list').addEventListener('change',e=>{const item=e.target.closest('[data-uid]'),f=e.target.dataset.f;if(!item||!f)return;const p=plan.find(x=>x.uid===item.dataset.uid);if(!p)return;p[f]=f==='day'?Number(e.target.value):e.target.value.slice(0,140);store.set('att-plan',plan);if(f==='day')renderPlanner()});
$('#plan-list').addEventListener('click',e=>{const b=e.target.closest('[data-remove]');if(!b)return;plan=plan.filter(p=>p.uid!==b.dataset.remove);store.set('att-plan',plan);rerender()});
$('#checklist').addEventListener('change',e=>{const c=e.target.dataset.chk;if(!c)return;const chk=store.get('att-checklist',{});chk[c]=e.target.checked;store.set('att-checklist',chk)});
$('#plan-clear').onclick=()=>{if(!plan.length||!confirm(lang==='es'?'¿Borrar todo el plan?':'Clear your whole plan?'))return;plan=[];store.set('att-plan',plan);rerender()};
$('#plan-print').onclick=()=>window.print();
$('#plan-pdf').onclick=()=>{const m=M();if(!plan.length){setStatus(m.no_items);alert(m.no_items);return}const sorted=[...plan].sort((a,b)=>(a.day||8)-(b.day||8));download(makePDF([{text:m.plan_pdf_title,bold:true,size:16,gap:0},{text:`${m.generated}: ${new Date().toLocaleString(lang==='es'?'es-US':'en-US')}`,size:9},...sorted.flatMap((p,i)=>[{text:`${m.days[p.day||0]}${p.time?' '+p.time:''} - ${p.name}`,bold:true,size:12,gap:12},{text:p.address||m.addr_missing},{text:p.phone?'Phone: '+p.phone:''},{text:p.note?'Note: '+p.note:''}]),{text:lang==='es'?'Lista antes de salir: confirmar horario y requisitos; bolsas; identificación si la piden; transporte.':'Before you go: confirm hours and requirements; bring bags; ID if asked; plan transportation.',gap:16}]),'around-thee-table-plan.pdf')};

// ---------- saved page ----------
function renderSaved(){$('#saved-places').innerHTML=saved.length?saved.map(r=>card(r,{savedView:true})).join(''):`<p class="empty">${lang==='es'?'Aún no hay lugares guardados.':'No saved places yet.'}</p>`;
 $('#saved-links').innerHTML=savedLinks.length?directory.filter(d=>savedLinks.includes(d.id)).map(d=>linkCard(d)).join(''):`<p class="empty">${lang==='es'?'Aún no hay enlaces guardados.':'No saved links yet.'}</p>`}
$('#saved-clear').onclick=()=>{if(!(saved.length||savedLinks.length)||!confirm(lang==='es'?'¿Borrar todos los guardados de este navegador?':'Clear all saved items from this browser?'))return;saved=[];savedLinks=[];store.set('fff-national-saved',saved);store.set('att-saved-links',savedLinks);rerender()};

// ---------- tracker ----------
function renderTracker(){const done=trackerItems.filter(i=>i.status==='tested'),todo=trackerItems.filter(i=>i.status!=='tested'),hrs=todo.reduce((s,i)=>s+(i.est||0),0);
 $('#tracker').innerHTML=`<div class="stat-row"><div class="stat"><strong>${done.length} / ${trackerItems.length}</strong><span>milestones tested</span></div><div class="stat"><strong>${todo.length}</strong><span>planned (not built)</span></div><div class="stat"><strong>≈ ${hrs} h</strong><span>estimated remaining</span></div></div>
 <div class="progress" role="img" aria-label="${Math.round(done.length/trackerItems.length*100)}% of milestones tested"><span style="width:${(done.length/trackerItems.length*100).toFixed(1)}%"></span></div>
 <div class="table-wrap"><table class="tracker"><thead><tr><th>#</th><th>Milestone</th><th>Status</th><th>Evidence / estimate</th></tr></thead><tbody>${trackerItems.map(i=>`<tr><td>${i.n}</td><td>${esc(i.feature)}</td><td><span class="badge ${i.status==='tested'?'ok':'muted'}">${i.status==='tested'?'✓ Tested':'Planned'}</span></td><td>${esc(i.status==='tested'?i.evidence:'≈ '+i.est+' h')}</td></tr>`).join('')}</tbody></table></div><p class="micro">Last updated ${trackerUpdated}. Planned items are not available in the app.</p>`}

// ---------- routing ----------
const routes=['home','find','ask','directory','college','planner','saved','sources','about','tracker'];
function rerender(){render();renderDirectory();renderPlanner();renderSaved()}
function route(){const [path,qs]=location.hash.replace(/^#\/?/,'').split('?');const r=routes.includes(path)?path:'home';const q=new URLSearchParams(qs||'');
 $$('[data-route]').forEach(s=>s.hidden=s.dataset.route!==r);$$('.nav a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#/'+r));if(a11yFocus)$('#main').focus({preventScroll:true});window.scrollTo(0,0);a11yFocus=true;
 if(r==='find'){if(q.get('program')&&programs[q.get('program')]){program=q.get('program');type='All';sync()}if(q.get('type')){program='free';type=q.get('type');sync();render()}if(q.get('demo')==='1')loadSnapshot();else if(/^\d{5}$/.test(q.get('zip')||'')){$('#location').value=q.get('zip');search({zip:q.get('zip')},'ZIP '+q.get('zip'))}else if(q.get('program')&&lastParams)search(lastParams.params,lastParams.label);}
 render();if(r==='tracker')renderTracker();if(r==='saved')renderSaved();if(r==='planner')renderPlanner()}
let a11yFocus=false;

function setLang(l){lang=l;store.set('att-lang',l);$('#lang').value=l;applyLang(l);const day=$('#f-day').value;$('#f-day').replaceChildren(...M().days.map((d,i)=>new Option(d,DAYS[i])));$('#f-day').value=day;sources();rerender();if(!busy&&!hasSearched)setStatus(M().ready)}
$('#lang').onchange=()=>setLang($('#lang').value);
window.addEventListener('hashchange',route);
window.addEventListener('offline',()=>{if(!offline)setStatus(lang==='es'?'Sin conexión. Use los datos de demostración sin conexión.':'You are offline. Use the offline demo data.')});
setLang(lang);sync();setStatus(M().ready);route();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
