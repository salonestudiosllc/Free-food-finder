// Free-food categories shown by default (unchanged from the original release).
export const freeTypes=new Set(['food_pantry','food_bank','mobile_pantry','soup_kitchen','community_fridge']);
// Programs: each maps to an upstream `mode` and the record types it may show.
// Eligibility-based programs are kept separate so they are never presented as unrestricted free food.
export const programs={
 free:{mode:'free',types:freeTypes},
 rmp:{mode:'free',types:new Set(['rmp_restaurant'])},
 school:{mode:'school',types:new Set(['school_meal'])},
 wic:{mode:'wic',types:new Set(['wic_vendor'])},
};
export const allowedTypes=freeTypes;
export const categories={food_pantry:'Groceries',food_bank:'Food banks',mobile_pantry:'Mobile pantry',soup_kitchen:'Hot meals',community_fridge:'Community fridge',rmp_restaurant:'Restaurant Meals (SNAP/EBT)',school_meal:'School meals',wic_vendor:'WIC store'};
export function miles(a,b){const r=Math.PI/180,q=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2;return 3958.7613*2*Math.atan2(Math.sqrt(q),Math.sqrt(1-q));}
export function normalize(data,center,types=allowedTypes){if(!Array.isArray(data.resources))throw Error('The directory returned an unexpected response.');const seen=new Set();return data.resources.filter(r=>types.has(r.resource_type)&&r.lat!=null&&r.lng!=null&&Number.isFinite(Number(r.lat))&&Number.isFinite(Number(r.lng))&&Math.abs(Number(r.lat))<=90&&Math.abs(Number(r.lng))<=180).map(r=>{const key=[String(r.name).toLowerCase().replace(/[^a-z0-9]/g,''),String(r.address).toLowerCase().replace(/avenue/g,'ave').replace(/street/g,'st').replace(/[^a-z0-9]/g,''),r.resource_type].join('|');return{...r,id:String(r.id),distance:miles(center,[Number(r.lat),Number(r.lng)]),key}}).filter(r=>{if(r.distance>5||seen.has(r.key))return false;seen.add(r.key);return true}).sort((a,b)=>a.distance-b.distance);}

// Text a record actually supplies about hours/requirements (never invented).
export function detailText(r){return [r.requirements_text,r.hours_fragment,typeof r.hours_json==='string'?r.hours_json:r.hours_json?JSON.stringify(r.hours_json):''].filter(Boolean).join(' ');}
export function languages(r){try{const v=typeof r.languages_offered==='string'?JSON.parse(r.languages_offered):r.languages_offered;return Array.isArray(v)?v.map(x=>String(x).toLowerCase()):[]}catch{return []}}
export const isPublisherVerified=r=>String(r.verification_status||'').toLowerCase()==='verified';

/**
 * Filters records. The first four arguments keep the original behaviour.
 * adv (optional, all based on fields the directory supplies):
 *  verifiedOnly, maxMiles, hasPhone, hasWebsite, hasDetails, language ('spanish'...), day ('saturday'...), terms (array; all must match)
 */
export function filtered(rows,query,type,source,adv={}){const q=String(query||'').trim().toLowerCase();return rows.filter(r=>{
 if(!(type==='All'||r.resource_type===type))return false;
 if(!(source==='All'||r.data_source===source))return false;
 const hay=[r.name,r.organization,r.address,r.city,r.state,r.zip,r.requirements_text,r.hours_fragment].join(' ').toLowerCase();
 if(q&&!hay.includes(q))return false;
 if(adv.terms?.length&&!adv.terms.every(t=>hay.includes(t)))return false;
 if(adv.verifiedOnly&&!isPublisherVerified(r))return false;
 if(adv.maxMiles&&r.distance!=null&&r.distance>adv.maxMiles)return false;
 if(adv.hasPhone&&!String(r.phone||'').replace(/[^0-9]/g,''))return false;
 if(adv.hasWebsite&&!safeURL(r.website))return false;
 if(adv.hasDetails&&!detailText(r).trim())return false;
 if(adv.language&&!languages(r).includes(adv.language))return false;
 if(adv.day){const d=adv.day.toLowerCase(),txt=detailText(r).toLowerCase();if(!(txt.includes(d)||txt.includes(d.slice(0,3)+' ')||txt.includes(d.slice(0,3)+'.')||txt.includes(d.slice(0,3)+',')))return false}
 return true})}
export function sortRows(rows,by){const list=[...rows];if(by==='name')list.sort((a,b)=>String(a.name).localeCompare(String(b.name)));else if(by==='verified')list.sort((a,b)=>String(b.last_verified_date||'').localeCompare(String(a.last_verified_date||''))||(a.distance??0)-(b.distance??0));else list.sort((a,b)=>(a.distance??0)-(b.distance??0));return list}
export function safeURL(value){try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:null}catch{return null}}
export function hours(row){if(row.hours_status==='unknown')return 'Hours not confirmed. Call before traveling.';try{const h=typeof row.hours_json==='string'?JSON.parse(row.hours_json):row.hours_json;if(h&&typeof h==='object'){return Object.entries(h).filter(([k,v])=>typeof v==='string').map(([k,v])=>k+': '+v).join(' · ')||'Call to confirm hours.'}}catch{}return 'Call to confirm hours.';}
