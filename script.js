'use strict';
const $=id=>document.getElementById(id);
const state={filter:'all',limit:12,continent:'all',collection:'all'};
const _memStore=new Map();
function storeGet(k){try{const v=localStorage.getItem(k);return v===null?null:v;}catch(e){return _memStore.has(k)?_memStore.get(k):null;}}
function storeSet(k,v){try{localStorage.setItem(k,v);}catch(e){_memStore.set(k,v);}}
function storeParse(k,fallback){try{const v=storeGet(k);if(v===null)return fallback;const p=JSON.parse(v);if(Array.isArray(fallback))return Array.isArray(p)?p:fallback;if(fallback&&typeof fallback==='object')return(p&&typeof p==='object'&&!Array.isArray(p))?p:fallback;return p;}catch(e){return fallback;}}
const favs=new Set(storeParse('snake-menia-favs',[]).map(x=>{if(SNAKES.some(s=>s.id===x))return x;const byName=SNAKES.find(s=>s.name===x);return byName?byName.id:null;}).filter(Boolean));
function saveFavs(){storeSet(LKEY('snake-menia-favs'),JSON.stringify([...favs]));}
function reloadFavsFromStorage(){favs.clear();storeParse('snake-menia-favs',[]).map(x=>{if(SNAKES.some(s=>s.id===x))return x;const byName=SNAKES.find(s=>s.name===x);return byName?byName.id:null;}).filter(Boolean).forEach(id=>favs.add(id));}
function toggleFav(id,btn){if(favs.has(id)){favs.delete(id);}else{favs.add(id);}saveFavs();if(btn)btn.classList.toggle('active',favs.has(id));if(btn)btn.innerHTML=(favs.has(id)?HEART_FILLED:HEART_OUTLINE)+(favs.has(id)?' Saved':' Save');if(state.filter==='fav'){state.limit=12;renderList();}syncFavsToCloud();}
function syncFavsToCloud(){if(!Sync||!Sync.isConfigured()||!syncUserId)return;try{var p=Sync.syncFavourites(syncUserId,[...favs]);if(p&&typeof p.catch==='function')p.catch(function(){});}catch(e){/* local favourites are the fallback; a failed cloud write never blocks the UI */}}
// --- Live backend sync (V5.0 Phase 2) ---
// Supabase is the source of truth for published species when configured;
// data.js stays the offline fallback. syncUserId is set by initAuth on
// sign-in and cleared on sign-out; LKEY() routes account-specific browser
// data to a per-user namespaced key (see supabase/sync.js localKey) so two
// accounts on one browser never see each other's data.
const Sync=(typeof window!=='undefined'&&window.SnakeMeniaSync)||null;
let syncUserId=null;
function LKEY(k){return Sync?Sync.localKey(k,syncUserId):k;}
// --- Live published content (V5.0 Phase 2) ---
// First paint shows a loading state while the live database is checked —
// it must NOT paint the static 326-species render first (that flashes wrong
// numbers, then gets replaced once the 4,252-species DB loads). When
// Supabase is configured, the published set replaces the static array in
// place (SNAKES is const, so splice — never reassign) and every
// SNAKES-dependent view is rebuilt; the static render is the offline
// fallback, used only when the live database is genuinely unavailable.
// A live set is only trusted when it has 300-500 valid species; anything
// else keeps the static data.
// Track C: the upper bound is deliberate — a live set above 500 rows is
// the 4,252-species set, which must NEVER be spliced into the in-memory
// array (9 MB, and most rows have no common name / venom data the
// in-memory views assume). It is served by the paginated loader instead.
let liveSpeciesOn=false, liveUnsub=null;
function setSyncBadge(mode,detail){
  const b=$('syncBadge');if(!b)return;
  if(mode==='live'){b.textContent='● Live database connected';b.classList.add('live');}
  else if(mode==='cached'){b.textContent='◐ Cached live data';b.classList.remove('live');}
  else if(mode==='updating'){b.textContent='↻ Checking live database…';b.classList.remove('live');}
  else{b.textContent='○ Offline encyclopedia — static data';b.classList.remove('live');}
  if(detail)b.title=detail;
  if(mode==='live'||mode==='cached')updateNet();
}
function applyLiveSpecies(list){
  if(!Array.isArray(list)||list.length<300||list.length>500)return false;
  const ok=list.every(s=>s&&s.id&&s.name&&s.scientific);
  if(!ok)return false;
  SNAKES.splice(0,SNAKES.length,...list);
  liveSpeciesOn=true;
  // Re-validate favourites against the live set (archived species simply
  // stop rendering; the saved ids stay in storage).
  // Only lazy sections already built are rebuilt here — unbuilt ones read
  // the fresh SNAKES array when scrolled into view, so rebuilding them now
  // would throw away the lazy win.
  rebuildBuiltLazySections();renderRecent();
  ['familyFilter','regionFilter','countryFilter','categoryFilter'].forEach(id=>{const sel=$(id);if(!sel)return;sel.querySelectorAll('option:not([value="all"])').forEach(o=>o.remove());});
  fillSelect('familyFilter',SNAKES.map(s=>s.family));fillSelect('regionFilter',SNAKES.map(s=>s.region));fillSelect('categoryFilter',SNAKES.map(s=>s.category));fillSelect('countryFilter',SNAKES.flatMap(s=>s.countries||[]));buildCountryDropdown();
  _liveSettled=true;
  setTotals(SNAKES.length);
  animateStats();render();
  return true;
}
async function initLiveContent(){
  if(!Sync||!Sync.isConfigured()){setSyncBadge('offline','Supabase is not configured — the encyclopedia runs from its built-in static data. See SETUP_GUIDE.md to connect it.');return;}
  setSyncBadge('updating');
  // Track C: when the live database holds the 4,252-species set, skip the
  // whole-set fetch entirely (it would pull ~9 MB to splice into memory)
  // and browse paginated instead. initDbBrowse() returns true only when
  // DB mode actually activated.
  let dbMode=false;
  try{dbMode=await initDbBrowse();}catch(e){dbMode=false;}
  if(!dbMode){
  try{
    const res=await Sync.fetchPublishedSpecies({onUpdate:(list,version)=>{if(applyLiveSpecies(list)){setSyncBadge('live','Published content updated (version '+(version===null||version===undefined?'?':version)+').');showToast('Species data updated from the live database');}}});
    if(res.ok){
      if(res.source==='cache'){if(applyLiveSpecies(res.species))setSyncBadge('cached','Showing cached live data while the database is re-checked.');else setSyncBadge('offline','Cached live data failed validation — using static data.');}
      else{if(applyLiveSpecies(res.species))setSyncBadge('live');else setSyncBadge('offline','Live data failed validation — using static data.');}
    }else{
      setSyncBadge('offline','Live data unavailable ('+res.reason+') — using static data.');
    }
  }catch(e){setSyncBadge('offline','Live data unavailable — using static data.');}
  }
  try{
    if(Sync.subscribeSpeciesChanges){
      liveUnsub=Sync.subscribeSpeciesChanges((list)=>{if(dbBrowse){if(window.SnakeMeniaPagination)window.SnakeMeniaPagination.invalidatePageCache();renderDb(false);setSyncBadge('live');showToast('Species data updated from the live database');return;}if(applyLiveSpecies(list)){setSyncBadge('live');showToast('Species data updated from the live database');}});
      window.addEventListener('pagehide',()=>{if(liveUnsub){liveUnsub();liveUnsub=null;}});
    }
  }catch(e){/* Realtime is optional; the fetch path already works */}
}
// --- DB-first browse (Track C, 2026-12-07) ---
// When the live database holds the 4,252-species set (migration 023), the
// explore grid reads pages from the DB through supabase/pagination.js
// instead of filtering the in-memory 326 array. The curated 326 stay the
// source for quiz, compare, taxonomy, collections, regions and the atlas
// (see the Track C report) — only the browse list, search suggestions and
// the species deep-link go through the DB. Filters with no DB equivalent
// (continent, collection, favourites, snake-eaters, "No venom" type) pause
// DB mode and browse the curated set instead, with a toast saying so.
// ?browse=local forces the curated set; ?browse=db forces a DB attempt.
// Every DB failure falls back to the local render — the grid never goes blank.
let dbBrowse=false,dbTotal=0,dbPage=1,dbRatingCounts=null,dbFiltersKey='';
// Total-species counters ([data-total] spans + the "All species" quick
// filter). They paint immediately with the verified checklist numbers
// (4,252 total; 876 / 850 / 2,526 venom split) instead of "…"/0, the live
// DB then confirms or corrects them, and only a genuine offline fallback
// (database unreachable) drops them to the curated 326 set.
const CHECKLIST_TOTALS=[4252,876,850,2526];
let _liveSettled=false;
function setTotals(n){const t=(n===null||n===undefined)?'…':(n+'+');document.querySelectorAll('[data-total]').forEach(x=>x.textContent=t);const q=$('allQuick');if(q)q.textContent=(n===null||n===undefined)?'…':String(n);}
const DB_PAGE_SIZE=24;
function dbPagination(){return window.SnakeMeniaPagination||null;}
function dbOpts(){const f=state.filter;const type=$('typeFilter').value;return{page:dbPage,pageSize:DB_PAGE_SIZE,search:$('search').value.trim(),family:($('familyFilter').value==='all'?'':$('familyFilter').value),category:($('categoryFilter').value==='all'?'':$('categoryFilter').value),rating:f==='venomous'?'venomous':f==='non'?'non':f==='high'?'high':f==='mild'?'mild':f==='unknown'?'unknown':'',country:($('countryFilter').value==='all'?'':$('countryFilter').value),venomType:(type==='all'||type==='None')?'':type,sort:$('sort').value};}
function dbKey(o){return [o.search,o.family,o.category,o.rating,o.country,o.venomType,o.sort].join('|');}
async function renderDb(append=false){
  const P=dbPagination();if(!P||!dbBrowse)return;
  _initialRenderToken++;
  const grid=$('grid');if(!grid)return;
  const o=dbOpts();const key=dbKey(o);
  if(!append&&(key!==dbFiltersKey)){dbPage=1;o.page=1;}
  dbFiltersKey=key;
  const res=await P.fetchSpeciesPage(o);
  if(!res.ok){exitDbBrowse('Live database unavailable — showing the curated set.');return;}
  if(!append){if(photoObserver)grid.querySelectorAll('.photo').forEach(p=>photoObserver.unobserve(p));grid.replaceChildren();}
  const start=append?grid.children.length:0;
  res.rows.forEach(s=>grid.append(makeCard(s)));
  const shown=Math.min(start+res.rows.length,res.total);
  const from=res.total?((o.page-1)*o.pageSize+1):0;
  $('count').textContent=res.total?`Showing ${from}–${shown} of ${res.total} matching species · live database`:'No matching species found. Try changing a filter or reset the collection.';
  if(!res.total)grid.append(el('div','empty-state','No matching species found. Try changing a filter or reset the collection.'));
  $('more').hidden=(o.page*o.pageSize)>=res.total;
}
function renderList(append=false){
  if(dbBrowse){
    if(append){dbPage++;renderDb(true);}
    else renderDb(false);
    return;
  }
  if(append)state.limit+=12;
  render(append);
}
function exitDbBrowse(msg){
  if(!dbBrowse)return;
  dbBrowse=false;dbPage=1;dbFiltersKey='';
  if(msg)showToast(msg);
  state.limit=12;render();
}
async function initDbBrowse(){
  const P=dbPagination();if(!P||!P.isConfigured())return false;
  let forceDb=false;
  try{const params=new URLSearchParams(location.search);if(params.get('browse')==='local')return false;forceDb=params.get('browse')==='db';}catch(e){}
  let avail=false;
  try{avail=await P.isDbBrowseAvailable();}catch(e){avail=false;}
  if(!avail&&!forceDb)return false;
  const total=await P.getTotalCount();
  if(!total.ok)return false;
  dbTotal=total.total;dbBrowse=true;dbPage=1;dbFiltersKey='';
  setTotals(dbTotal);
  // Facets and rating counts are independent enhancements: a failure in one
  // (e.g. the offline-pack manifest fetch rejecting) must not block the
  // other — that is how the stats strip got stuck on the 326 fallback on
  // one host while the other showed 4,252.
  try{
    const facets=await P.fetchFacets();
    if(facets.ok&&facets.families&&facets.families.length){
      const sel=$('familyFilter');if(sel){sel.querySelectorAll('option:not([value="all"])').forEach(o=>o.remove());fillSelect('familyFilter',facets.families.map(f=>f.name));}
    }
  }catch(e){/* facets are enhancement; the grid still works */}
  try{
    dbRatingCounts=await P.fetchRatingCounts();
  }catch(e){dbRatingCounts=null;/* stats are enhancement; the grid still works */}
  // Re-animate the stats strip with the live values: the boot-time call
  // animated the verified checklist numbers while the DB was loading, so
  // this normally lands on the same values the database confirms.
  animateStats();
  setSyncBadge('live','Live database connected — browsing all '+dbTotal+' species.');
  await renderDb(false);
  return true;
}
function randomSnake(){return SNAKES[Math.floor(Math.random()*SNAKES.length)];}
// --- Accessibility: dialog focus management + live announcements (Phase H / V4.0) ---
// One shared helper for every <dialog>: traps Tab inside while open, returns
// focus to the opener on close (all paths: close button, Escape, backdrop
// click, programmatic close), and focuses the first control on open. The
// native `cancel` event (Escape) and the `close` event both run the same
// focus-restore path, so no close method can strand keyboard focus.
const _dialogOpeners=new Map();
function _dialogFocusables(d){return [...d.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(x=>!x.hidden&&!x.closest('[hidden]')&&x.type!=='hidden');}
function _dialogTrapKeydown(e){if(e.key!=='Tab')return;const d=e.currentTarget;const f=_dialogFocusables(d);if(!f.length)return;const first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
function _restoreDialogFocus(id){const op=_dialogOpeners.get(id);if(!op)return;_dialogOpeners.delete(id);if(document.contains(op))op.focus();}
function closeDialogEl(id){const d=$(id);if(!d)return;let closed=false;if(typeof d.close==='function'){try{d.close();closed=true;}catch(e){/* fall through to manual close */}}if(!closed){d.removeAttribute('open');d.dispatchEvent(new Event('close'));}_restoreDialogFocus(id);}
function showDialog(id){const d=$(id);if(!d)return;if(!d.open&&!d.hasAttribute('open'))_dialogOpeners.set(id,document.activeElement instanceof HTMLElement?document.activeElement:null);if(!d._a11yTrap){d._a11yTrap=true;d.addEventListener('keydown',_dialogTrapKeydown);d.addEventListener('close',()=>_restoreDialogFocus(id));}if(typeof d.showModal==='function'){try{d.showModal();}catch(e){d.setAttribute('open','');}}else d.setAttribute('open','');const f=_dialogFocusables(d);if(f.length)f[0].focus();}
// Screen-reader announcements (mirrors toasts; result counts already use the
// #count role="status" region). Cleared then set so repeats are re-announced.
let _announceTimer=null;
function announce(msg){const r=$('srAnnouncer');if(!r||!msg)return;clearTimeout(_announceTimer);r.textContent='';_announceTimer=setTimeout(()=>{r.textContent=msg;},40);}
function showSpotlight(s){const c=$('spotlightCard');if(!c)return;c.innerHTML='';const h=document.createElement('h3');h.textContent=s.name;const sci=document.createElement('p');sci.className='scientific';sci.textContent=s.scientific;const note=document.createElement('p');note.textContent=s.note;const meta=document.createElement('div');meta.className='card-meta';[s.family,s.category,s.region].forEach(x=>{const sp=document.createElement('span');sp.className='meta-pill';sp.textContent=x;meta.append(sp);});const b=document.createElement('button');b.className='btn btn-primary';b.type='button';b.textContent='Explore profile ↗';b.addEventListener('click',()=>openDetail(s));c.append(h,sci);c.insertAdjacentHTML('beforeend',ratingMarkup(s));c.append(note,meta,b);}
function buildRegions(){const g=$('regionGrid');if(!g)return;const defs=[['Asia','Asia — the most snake-diverse continent','Asia'],['Africa','Sub-Saharan Africa, North Africa, Madagascar','Africa'],['Europe','Europe & the Mediterranean','Europe'],['North America','Canada to Panama & the Caribbean','North America'],['South America','Amazon, Andes & the Atlantic coast','South America'],['Australia & Oceania','Australia, New Guinea & Pacific islands','Oceania'],['Oceans & Seas','Sea snakes & sea kraits','sea']];g.replaceChildren();defs.forEach(([label,desc,key])=>{const count=key==='sea'?SNAKES.filter(s=>s.category==='Sea snake'||s.category==='Sea krait').length:SNAKES.filter(s=>(s.continents||[]).includes(key)).length;const card=document.createElement('button');card.className='region-card';card.type='button';card.setAttribute('aria-pressed',String(state.continent===key));card.innerHTML=`<span class="region-count">${count}</span><b>${label}</b><span>${desc}</span>`;card.addEventListener('click',()=>{setContinent(state.continent===key?'all':key);document.getElementById('explore').scrollIntoView?.({behavior:'smooth'});});g.append(card);});}
function setContinent(c){if(dbBrowse&&c!=='all')exitDbBrowse('Continent filters browse the curated 326 species — live-database browsing is paused for this view.');state.continent=c;state.limit=12;const chip=$('continentChip');if(chip){chip.hidden=c==='all';if(c!=='all')$('continentChipName').textContent=c==='sea'?'Oceans & Seas':c;}if(lazySectionBuilt('regions'))buildRegions();renderList();}
function clearContinent(){setContinent('all');}

const photoCache=new Map();
const HEART_FILLED='<svg class="icon icon-heart" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.6 3.5 7 5.5 5 8 5c1.7 0 3.2.9 4 2.2C12.8 5.9 14.3 5 16 5c2.5 0 4.5 2 4.5 4.6 0 3.7-3.5 6.9-8.5 10.9z"/></svg>';
const HEART_OUTLINE='<svg class="icon icon-heart" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.6 3.5 7 5.5 5 8 5c1.7 0 3.2.9 4 2.2C12.8 5.9 14.3 5 16 5c2.5 0 4.5 2 4.5 4.6 0 3.7-3.5 6.9-8.5 10.9z"/></svg>';
const snakeMark='<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M40 12c-16-10-35 9-20 19l17 8c12 8-9 17-21 7" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="12" r="5" fill="currentColor"/></svg>';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function stars(n){return `<span class="stars" role="img" aria-label="${n} out of 5 stars">${'★'.repeat(n)}<span class="empty">${'☆'.repeat(5-n)}</span></span>`;}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function photoGallery(s){return 'https://en.wikipedia.org/wiki/'+encodeURIComponent(s.scientific.replaceAll(' ','_'));}
function external(a,url){a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
function statusBadge(s){const b=el('span','status-badge'+(s.rating===0?' non':''),s.status);return b;}
function json(url){return fetch(url,{signal:AbortSignal.timeout(9000)}).then(r=>{if(!r.ok)throw Error('Image source unavailable');return r.json();});}
async function iNatPhoto(s){const d=await json('https://api.inaturalist.org/v1/taxa?rank=species&is_active=true&per_page=10&q='+encodeURIComponent(s.scientific));const t=d.results?.find(x=>x.name?.toLowerCase()===s.scientific.toLowerCase());const p=t?.default_photo;if(!p?.medium_url&&!p?.url)return null;return{url:p.medium_url||p.url,credit:p.attribution||'iNaturalist photo',link:p.id?('https://www.inaturalist.org/photos/'+p.id):('https://www.inaturalist.org/taxa/'+t.id)};}
async function wikiPhoto(s){const d=await json('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&pilicense=free&pithumbsize=500&titles='+encodeURIComponent(s.scientific));const p=Object.values(d.query?.pages||{}).find(x=>x.thumbnail?.source&&x.pageimage);if(!p)return null;if(p.title&&p.title.toLowerCase()!==s.scientific.toLowerCase()&&p.title.toLowerCase()!==s.name.toLowerCase())return null;return{url:p.thumbnail.source,credit:'Wikimedia photo',link:'https://en.wikipedia.org/wiki/File:'+encodeURIComponent(p.pageimage.replaceAll(' ','_'))};}
// In-site photos: 1) baked-in direct image from data.js (fast, no API call), 2) Wikipedia summary thumbnail, 3) iNaturalist, 4) Wikipedia pageimages.

// --- Photo system (V8.0 image repair) ---
// Wikimedia Thumbor rejects NON-STANDARD thumbnail widths with HTTP 400.
// Verified 2026-12-02: 400px cards and 1200px detail failed 20/20 in a
// sample; 330/500/960/1280 succeeded 20/20. Only standard widths are ever
// requested now. Cards: 500px (srcset 330w+500w). Detail: 1280px (srcset
// 960w+1280w). Multi-MB originals are never loaded as a default.
// Fallback priority: (1) verified local image (assets/snakes/manifest.json),
// (2) verified supported remote thumbnail, (3) live lookup of the same
// species (Wikipedia REST / iNaturalist / Wikipedia pageimages),
// (4) designed placeholder — never a broken icon, never an unrelated photo.
const WIKI_WIDTHS=[20,40,60,120,250,330,500,960,1280,1920,3840];
const CARD_WIDTH=500,DETAIL_WIDTH=1280;
function nearestWikiWidth(w){const n=Number(w)||CARD_WIDTH;for(const s of WIKI_WIDTHS)if(s>=n)return s;return WIKI_WIDTHS[WIKI_WIDTHS.length-1];}
function wikimediaThumb(u,width){
  const w=nearestWikiWidth(width);
  const clean=u.split('?')[0];
  let m=clean.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/([0-9a-f]\/[0-9a-f]{2})\/([^/]+)$/);
  if(m)return `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${w}px-${m[2]}`;
  m=clean.match(/^https:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/thumb\/([0-9a-f]\/[0-9a-f]{2})\/([^/]+)\/\d+px-[^/]+$/);
  if(m)return `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${w}px-${m[2]}`;
  return null;
}
function thumbUrl(u,width){if(!u)return u;const w=wikimediaThumb(u,width||CARD_WIDTH);if(w)return w;if(u.includes('/medium.'))return u.replace('/medium.','/small.');if(u.includes('/large.'))return u.replace('/large.','/medium.');return u;}
function detailUrl(u){if(!u)return u;const w=wikimediaThumb(u,DETAIL_WIDTH);if(w)return w;if(u.includes('/medium.'))return u.replace('/medium.','/large.');return u;}
function hiRes(u){return detailUrl(u);}
// Responsive srcset for a remote image URL (null when no known variants).
function thumbSrcset(u,large){
  if(!u)return null;
  if(/wikimedia\.org/.test(u)){
    const a=wikimediaThumb(u,large?960:330),b=wikimediaThumb(u,large?DETAIL_WIDTH:CARD_WIDTH);
    if(!a||!b||a===b)return null;
    return {srcset:`${a} ${large?960:330}w, ${b} ${large?DETAIL_WIDTH:CARD_WIDTH}w`,sizes:large?'(max-width: 760px) 100vw, 560px':'(max-width: 420px) 50vw, (max-width: 760px) 33vw, 300px'};
  }
  if(/inaturalist-open-data\.s3\.amazonaws\.com/.test(u)){
    const medium=u.includes('/large.')?u.replace('/large.','/medium.'):u;
    const largeUrl=u.includes('/medium.')?u.replace('/medium.','/large.'):u;
    if(medium===largeUrl)return null;
    return {srcset:`${medium} 500w, ${largeUrl} 1024w`,sizes:large?'(max-width: 760px) 100vw, 560px':'(max-width: 420px) 50vw, (max-width: 760px) 33vw, 300px'};
  }
  return null;
}
// Failed URLs are remembered per session so a dead URL is never retried.
const failedPhotoUrls=new Set();
const failedPhotoBySpecies=new Map();
function markPhotoFailed(s,url){if(!url)return;failedPhotoUrls.add(url);if(s&&s.scientific){if(!failedPhotoBySpecies.has(s.scientific))failedPhotoBySpecies.set(s.scientific,new Set());failedPhotoBySpecies.get(s.scientific).add(url);}}
function clearPhotoFailures(s){const set=s&&failedPhotoBySpecies.get(s.scientific);if(!set)return;for(const u of set)failedPhotoUrls.delete(u);failedPhotoBySpecies.delete(s.scientific);}
// Local image manifest (assets/snakes/manifest.json) — fetched once, lazily.
// A missing manifest (old deployment) simply means "no local images yet".
let _photoManifestPromise=null;
function photoManifest(){if(!_photoManifestPromise){_photoManifestPromise=fetch('assets/snakes/manifest.json').then(r=>r.ok?r.json():null).catch(()=>null);}return _photoManifestPromise;}
async function localPhoto(s,large){
  try{const m=await photoManifest();const e=m&&m.species&&m.species[s.slug];if(!e)return null;
    const url=large?e.detail:e.thumb;if(!url)return null;
    const lic=s.imageLicense?' · '+s.imageLicense:'';
    return {url,local:true,thumb:e.thumb||null,detail:e.detail||null,credit:(s.imageCredit||'Photo')+lic+' · in-site',link:s.imageSource||photoGallery(s)};
  }catch(err){return null;}
}
// Resolve the actual src/srcset for a photo candidate.
function photoSrc(info,large){
  if(!info||!info.url)return null;
  if(info.local){
    const src=large?(info.detail||info.thumb):(info.thumb||info.detail);
    const parts=[];
    if(info.thumb)parts.push(info.thumb+' 500w');
    if(info.detail)parts.push(info.detail+' 960w');
    return {src,srcset:parts.length>1?parts.join(', '):'',sizes:large?'(max-width: 760px) 100vw, 560px':'(max-width: 420px) 50vw, (max-width: 760px) 33vw, 300px'};
  }
  const target=large?detailUrl(info.url):thumbUrl(info.url);
  const ss=thumbSrcset(info.url,large);
  return {src:target,srcset:ss?ss.srcset:'',sizes:ss?ss.sizes:''};
}
// Fullscreen photo viewer (detail modal only). Prefers the local detail
// image, falls back to the remote 1280px thumb; never the raw original.
function openPhotoLightbox(s){
  const d=$('photoLightbox');if(!d)return;
  const img=$('lightboxImg'),cap=$('lightboxCaption'),ph=$('lightboxPlaceholder');
  if(!img||!cap)return;
  img.hidden=true;if(ph)ph.hidden=false;
  cap.textContent=(s.imagePhotographer||'Photographer unknown')+(s.imageLicense?' · Licence: '+s.imageLicense:'')+(s.imageSource?' — Source: '+s.imageSource:'');
  img.alt=`Photograph of ${s.name} (${s.scientific})`;
  img.onload=()=>{img.hidden=false;if(ph)ph.hidden=true;};
  img.onerror=()=>{img.hidden=true;if(ph)ph.hidden=false;cap.textContent+=' — Verified photograph unavailable';};
  localPhoto(s,true).then(local=>{img.src=local?local.url:(detailUrl(s.image)||s.image||'');});
  showDialog('photoLightbox');
}
function directPhoto(s){if(!s.image)return null;const lic=s.imageLicense?' · '+s.imageLicense:'';return{url:s.image,credit:(s.imageCredit||'Wikimedia')+' photo'+lic+' · in-site',link:s.imageSource||photoGallery(s)};}
async function restPhoto(s){try{const d=await json('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(s.scientific.replaceAll(' ','_')));if(d.type==='disambiguation')return null;const canon=(d.titles?.canonical||'').replaceAll('_',' ').toLowerCase();if(canon&&canon!==s.scientific.toLowerCase()&&canon!==s.name.toLowerCase())return null;if(!d.thumbnail?.source)return null;return{url:d.thumbnail.source,credit:'Wikimedia photo · in-site',link:d.content_urls?.desktop?.page||photoGallery(s)};}catch(e){return null;}}
function makePhoto(s,large=false){const box=el('div',large?'detail-photo':'photo');box.classList.add('loading');const ph=el('div','photo-placeholder');ph.innerHTML=snakeMark;const status=el('div','photo-status','Loading photo…');const img=el('img');img.alt=`Photograph of ${s.name} (${s.scientific})`;img.loading='lazy';img.decoding='async';if(large){img.style.cursor='zoom-in';img.title='View full image';img.addEventListener('click',()=>openPhotoLightbox(s));}const credit=el('a','photo-credit');credit.hidden=true;const retry=el('button','photo-retry','↻ Retry photo');retry.type='button';retry.hidden=true;retry.addEventListener('click',e=>{e.stopPropagation();retryPhoto(box);});box.append(ph,status,img);if(!large)box.append(statusBadge(s));box.append(credit,retry);box._img={s,img,status,credit,ph,retry,large};if(photoObserver)photoObserver.observe(box);else loadPhoto(box);return box;}
function retryPhoto(box){const {s,img,status,credit,ph,retry}=box._img;clearPhotoFailures(s);photoCache.delete(s.scientific);img.classList.remove('failed','ready');img.removeAttribute('src');img.removeAttribute('srcset');status.hidden=false;status.textContent='Loading photo…';ph.hidden=false;credit.hidden=true;retry.hidden=true;box.classList.add('loading');delete box.dataset.started;loadPhoto(box);}
// Card photo buttons (role=button) deliberately carry NO aria-label:
// their accessible name comes from their content (status text, <img> alt,
// venom badge, credit, "Tap photo to view" hint), so the name always
// contains the visible text in every photo state (loading / loaded /
// unavailable). Verified with axe in a real browser: 0
// label-content-name-mismatch violations across all three states. An
// aria-label built by hand was tried and failed in the unavailable state
// (axe's visible-text computation includes the failed image's alt text,
// which no hand-built label could match in every state), so it was
// removed rather than kept half-working.
function finishImage(box,info){return new Promise(resolve=>{const {img,status,credit,ph}=box._img;const src=photoSrc(info,box._img.large);if(!src||!src.src||failedPhotoUrls.has(src.src)){resolve(false);return;}let done=false;const end=ok=>{if(done)return;done=true;clearTimeout(timer);img.onload=img.onerror=null;box.classList.remove('loading');if(ok){img.classList.add('ready');img.classList.remove('failed');status.hidden=true;ph.hidden=true;credit.textContent=info.credit;external(credit,info.link);credit.hidden=false;}else{markPhotoFailed(box._img.s,src.src);img.classList.add('failed');}resolve(ok);};const timer=setTimeout(()=>end(false),10000);img.onload=()=>end(img.naturalWidth>0);img.onerror=()=>end(false);img.classList.remove('failed');if(src.srcset){img.srcset=src.srcset;img.sizes=src.sizes;}else{img.removeAttribute('srcset');img.removeAttribute('sizes');}img.src=src.src;if(img.complete){if(img.naturalWidth)end(true);else end(false);}});}
const photoQueue=[];let activePhotos=0;
function pumpPhotos(){while(activePhotos<4&&photoQueue.length){const box=photoQueue.shift();if(!box.isConnected)continue;activePhotos++;resolvePhoto(box).finally(()=>{activePhotos--;pumpPhotos();});}}
function loadPhoto(box){if(box.dataset.started)return;box.dataset.started='1';photoQueue.push(box);pumpPhotos();}
async function resolvePhoto(box){const s=box._img.s;try{const cached=photoCache.get(s.scientific);if(cached===null)return; // known photo-less this session — never re-fire lookups
if(cached&&await finishImage(box,cached))return;const local=await localPhoto(s,box._img.large);if(local&&await finishImage(box,local)){photoCache.set(s.scientific,local);return;}const direct=directPhoto(s);if(direct&&await finishImage(box,direct)){photoCache.set(s.scientific,direct);return;}
// Track C: a species with no verified image at all (all 3,933 new checklist
// species + the 2 known photo-less ones) skips the three external providers
// — each would fire a Wikipedia / iNaturalist lookup that can only return
// a wrong or unverified photo for a species we have no image for. The miss
// is remembered for the session (photoCache null) so a re-render never
// re-fires the lookups; Retry clears it via clearPhotoFailures.
if(!s.image){photoCache.set(s.scientific,null);return;}
for(const provider of [restPhoto,iNatPhoto,wikiPhoto]){try{const info=await provider(s);if(info&&await finishImage(box,info)){photoCache.set(s.scientific,info);return;}}catch(e){/* try next photo source */}}}finally{const {img,status,ph,retry}=box._img;box.classList.remove('loading');if(!img.classList.contains('ready')){img.classList.add('failed');status.textContent=s.image?'Verified photograph unavailable':'No verified photograph available';status.hidden=false;ph.hidden=false;retry.hidden=!s.image;}}}
const photoObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){photoObserver.unobserve(e.target);loadPhoto(e.target);}}),{rootMargin:'250px'}):null;
const FLAGS={'Afghanistan':'🇦🇫','Algeria':'🇩🇿','Angola':'🇦🇴','Argentina':'🇦🇷','Armenia':'🇦🇲','Australia':'🇦🇺','Bahamas':'🇧🇸','Bangladesh':'🇧🇩','Belize':'🇧🇿','Bhutan':'🇧🇹','Bolivia':'🇧🇴','Botswana':'🇧🇼','Brazil':'🇧🇷','Brunei':'🇧🇳','Cambodia':'🇰🇭','Cameroon':'🇨🇲','Canada':'🇨🇦','Chile':'🇨🇱','China':'🇨🇳','Colombia':'🇨🇴','Costa Rica':'🇨🇷','Cuba':'🇨🇺','DR Congo':'🇨🇩','Dominican Republic':'🇩🇴','Ecuador':'🇪🇨','Egypt':'🇪🇬','Ethiopia':'🇪🇹','France':'🇫🇷','French Guiana':'🇬🇫','Georgia':'🇬🇪','Germany':'🇩🇪','Ghana':'🇬🇭','Greece':'🇬🇷','Guatemala':'🇬🇹','Guyana':'🇬🇾','Honduras':'🇭🇳','India':'🇮🇳','Indonesia':'🇮🇩','Iran':'🇮🇷','Israel':'🇮🇱','Italy':'🇮🇹','Jamaica':'🇯🇲','Japan':'🇯🇵','Jordan':'🇯🇴','Kazakhstan':'🇰🇿','Kenya':'🇰🇪','Kyrgyzstan':'🇰🇬','Laos':'🇱🇦','Libya':'🇱🇾','Madagascar':'🇲🇬','Malaysia':'🇲🇾','Mexico':'🇲🇽','Mongolia':'🇲🇳','Morocco':'🇲🇦','Mozambique':'🇲🇿','Myanmar':'🇲🇲','Namibia':'🇳🇦','Nepal':'🇳🇵','New Caledonia':'🇳🇨','New Zealand':'🇳🇿','Nicaragua':'🇳🇮','Nigeria':'🇳🇬','Oman':'🇴🇲','Pakistan':'🇵🇰','Palestine':'🇵🇸','Panama':'🇵🇦','Papua New Guinea':'🇵🇬','Paraguay':'🇵🇾','Peru':'🇵🇪','Philippines':'🇵🇭','Portugal':'🇵🇹','Puerto Rico':'🇵🇷','Russia':'🇷🇺','Saudi Arabia':'🇸🇦','Singapore':'🇸🇬','South Africa':'🇿🇦','South Korea':'🇰🇷','Spain':'🇪🇸','Sri Lanka':'🇱🇰','Suriname':'🇸🇷','Taiwan':'🇹🇼','Tajikistan':'🇹🇯','Tanzania':'🇹🇿','Thailand':'🇹🇭','Timor-Leste':'🇹🇱','Tunisia':'🇹🇳','Turkey':'🇹🇷','Turkmenistan':'🇹🇲','Uganda':'🇺🇬','United Arab Emirates':'🇦🇪','United Kingdom':'🇬🇧','United States':'🇺🇸','Uruguay':'🇺🇾','Uzbekistan':'🇺🇿','Venezuela':'🇻🇪','Vietnam':'🇻🇳','Yemen':'🇾🇪','Zambia':'🇿🇲','Zimbabwe':'🇿🇼'};
function flagCountry(name){return (FLAGS[name]||'🏳️')+' '+esc(name);}
const COUNTRY_CODES={'Afghanistan':'af','Algeria':'dz','Angola':'ao','Argentina':'ar','Armenia':'am','Australia':'au','Bahamas':'bs','Bangladesh':'bd','Belize':'bz','Bhutan':'bt','Bolivia':'bo','Botswana':'bw','Brazil':'br','Brunei':'bn','Cambodia':'kh','Cameroon':'cm','Canada':'ca','Chile':'cl','China':'cn','Colombia':'co','Costa Rica':'cr','Cuba':'cu','DR Congo':'cd','Dominican Republic':'do','Ecuador':'ec','Egypt':'eg','Ethiopia':'et','France':'fr','French Guiana':'gf','Georgia':'ge','Germany':'de','Ghana':'gh','Greece':'gr','Guatemala':'gt','Guyana':'gy','Honduras':'hn','India':'in','Indonesia':'id','Iran':'ir','Israel':'il','Italy':'it','Jamaica':'jm','Japan':'jp','Jordan':'jo','Kazakhstan':'kz','Kenya':'ke','Kyrgyzstan':'kg','Laos':'la','Libya':'ly','Madagascar':'mg','Malaysia':'my','Mexico':'mx','Mongolia':'mn','Morocco':'ma','Mozambique':'mz','Myanmar':'mm','Namibia':'na','Nepal':'np','New Caledonia':'nc','New Zealand':'nz','Nicaragua':'ni','Nigeria':'ng','Oman':'om','Pakistan':'pk','Palestine':'ps','Panama':'pa','Papua New Guinea':'pg','Paraguay':'py','Peru':'pe','Philippines':'ph','Portugal':'pt','Puerto Rico':'pr','Russia':'ru','Saudi Arabia':'sa','Singapore':'sg','South Africa':'za','South Korea':'kr','Spain':'es','Sri Lanka':'lk','Suriname':'sr','Taiwan':'tw','Tajikistan':'tj','Tanzania':'tz','Thailand':'th','Timor-Leste':'tl','Tunisia':'tn','Turkey':'tr','Turkmenistan':'tm','Uganda':'ug','United Arab Emirates':'ae','United Kingdom':'gb','United States':'us','Uruguay':'uy','Uzbekistan':'uz','Venezuela':'ve','Vietnam':'vn','Yemen':'ye','Zambia':'zm','Zimbabwe':'zw'};
function flagImg(name,size){const code=(COUNTRY_CODES[name]||'un').toUpperCase();return '<img src="https://flagcdn.com/'+(size||'w40')+'/'+(COUNTRY_CODES[name]||'un')+'.png" alt="" loading="lazy" data-flag-code="'+code+'">';}
document.addEventListener('error',e=>{const im=e.target;if(im&&im.tagName==='IMG'&&im.src.includes('flagcdn.com')){const span=document.createElement('span');span.className='flag-fallback';span.textContent=im.dataset.flagCode||'--';im.replaceWith(span);}},true);
// The country dropdown's 96 option rows (with flag images) live in a
// hidden list below the fold, so they are built on first open instead of at
// load. All wiring (button label, select sync, keyboard nav) attaches at
// boot and works whether or not the rows exist yet; the open handlers build
// the rows synchronously before showing them. Re-calling this (live data
// refresh) clears the rows so the next open rebuilds from the new options.
let _countryListBuilt=false;
function buildCountryDropdown(){const list=$('countryList'),btn=$('countryBtn'),select=$('countryFilter');if(!list||!btn||!select)return;_countryListBuilt=false;list.replaceChildren();const updateBtn=()=>{const v=select.value;btn.querySelector('.country-btn-label').innerHTML=v==='all'?'🌍 All countries':flagImg(v)+' '+esc(v);};const syncAria=()=>{list.querySelectorAll('.country-option').forEach(li=>li.setAttribute('aria-selected',String(li.dataset.value===select.value)));};const clearActive=()=>btn.removeAttribute('aria-activedescendant');const setActive=li=>{if(li&&li.id)btn.setAttribute('aria-activedescendant',li.id);};const closeList=refocus=>{list.hidden=true;btn.setAttribute('aria-expanded','false');clearActive();if(refocus)btn.focus();};const ensureList=()=>{if(_countryListBuilt)return;_countryListBuilt=true;list.replaceChildren();[...select.options].forEach((o,idx)=>{const li=document.createElement('li');li.className='country-option';li.setAttribute('role','option');li.id='country-opt-'+idx;li.dataset.value=o.value;li.tabIndex=-1;li.setAttribute('aria-selected',String(select.value===o.value));li.addEventListener('focus',()=>setActive(li));li.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();li.click();}});li.innerHTML=(o.value==='all'?'🌍':flagImg(o.value))+' <span>'+esc(o.textContent)+'</span>';li.addEventListener('click',()=>{select.value=o.value;select.dispatchEvent(new Event('change'));updateBtn();syncAria();closeList();btn.focus();});list.append(li);});};if(!list.hidden)ensureList();/* Attach listeners once: this builder also runs after the live sync (applyLiveSpecies), and re-attaching would toggle the list twice per tap so it never opens. */if(!btn.dataset.dropdownBound){btn.dataset.dropdownBound='1';btn.addEventListener('click',e=>{e.stopPropagation();ensureList();const open=list.hidden;list.hidden=!open;btn.setAttribute('aria-expanded','false');if(open){btn.setAttribute('aria-expanded','true');const sel=list.querySelector('[aria-selected="true"]')||list.querySelector('.country-option');setActive(sel);}else{clearActive();}});document.addEventListener('click',e=>{if(!e.target.closest('#countryDropdown')){list.hidden=true;btn.setAttribute('aria-expanded','false');clearActive();}});document.addEventListener('keydown',e=>{if(e.key==='Escape'){list.hidden=true;btn.setAttribute('aria-expanded','false');clearActive();}});select.addEventListener('change',()=>{ensureList();updateBtn();syncAria();});btn.setAttribute('aria-controls','countryList');btn.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='Enter'||e.key===' '){e.preventDefault();ensureList();if(list.hidden){list.hidden=false;btn.setAttribute('aria-expanded','true');}const items=[...list.querySelectorAll('.country-option')];const target=e.key==='ArrowUp'?items[items.length-1]:items[0];if(target)target.focus();}});let typeBuf='',typeTimer=null;list.addEventListener('keydown',e=>{const items=[...list.querySelectorAll('.country-option')];const idx=items.indexOf(document.activeElement);if(e.key==='ArrowDown'){e.preventDefault();(items[idx+1]||items[0]).focus();}else if(e.key==='ArrowUp'){e.preventDefault();(items[idx-1]||items[items.length-1]).focus();}else if(e.key==='Home'){e.preventDefault();items[0].focus();}else if(e.key==='End'){e.preventDefault();items[items.length-1].focus();}else if(e.key==='Escape'){e.preventDefault();closeList(true);}else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){typeBuf=(typeBuf+e.key).toLowerCase();clearTimeout(typeTimer);typeTimer=setTimeout(()=>{typeBuf='';},800);const start=idx+1;const found=items.slice(start).concat(items.slice(0,start)).find(li=>(li.textContent||'').trim().toLowerCase().startsWith(typeBuf));if(found)found.focus();}});}}
function inferredSuffix(s){
  // Venom seed 006 (2026-12-08): 1,407 ratings are family/genus-inferred
  // (species.venom_basis), not species-verified. Label them as inferred
  // wherever the rating is shown; the 326 profiled species have no basis.
  if(s.venomBasis==='family_inferred')return ' · inferred from family';
  if(s.venomBasis==='genus_inferred')return ' · inferred from genus';
  return '';
}
function ratingMarkup(s,detail=false){
  // Track C (2026-12-07): a NULL rating means "venom unknown" — 3,933
  // checklist species then, 2,526 after the 2026-12-12 venom enrichment
  // (seed 006 inferred 1,407 by family/genus) — never render stars or a 0/5 score for it; that would mislabel an
  // unknown species as non-venomous.
  if(s.rating===null||s.rating===undefined){
    if(detail)return `<div class="venom-banner venom-unknown"><div class="venom-banner-top"><span class="venom-label">VENOM LEVEL</span><strong class="venom-score">?</strong></div><div class="rating-caption">Venom status unknown — not yet verified</div></div>`;
    return `<div class="card-rating venom-unknown"><div class="rating-caption">Venom unknown — not yet verified</div></div>`;
  }
  const pct=s.rating*20;if(detail)return `<div class="venom-banner venom-${s.rating}"><div class="venom-banner-top"><span class="venom-label">VENOM LEVEL</span><strong class="venom-score">${s.rating}/5</strong></div>${stars(s.rating)}<div class="venom-meter"><i class="vm-${pct}"></i></div><div class="rating-caption">${esc(s.ratingLabel)}${esc(inferredSuffix(s))}</div></div>`;return `<div class="card-rating venom-${s.rating}">${stars(s.rating)}<div class="venom-meter small"><i class="vm-${pct}"></i></div><div class="rating-caption">Venom ${s.rating}/5 · ${esc(s.ratingLabel)}${esc(inferredSuffix(s))}</div></div>`;}

function makeCard(s){const card=el('article','snake-card');card.dataset.sid=s.id;const photo=makePhoto(s);photo.classList.add('photo-tap');photo.setAttribute('role','button');photo.tabIndex=0;photo.append(el('span','photo-tap-hint','Tap photo to view ↗'));photo.addEventListener('click',e=>{if(e.target.closest('a'))return;openDetail(s);});photo.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openDetail(s);}});
// a11y: the photo is role=button, so its credit link + retry button must sit
// BESIDE it, not inside it — axe nested-interactive fires once fast local
// photos reveal the credit link (48/48 cards). The wrap is the positioning
// context for both, so the credit/retry render in exactly the same place.
const wrap=el('div','photo-wrap');const credit=photo.querySelector('.photo-credit');const retry=photo.querySelector('.photo-retry');wrap.append(photo);if(credit)wrap.append(credit);if(retry)wrap.append(retry);card.append(wrap);const body=el('div','card-content');const topline=el('div','card-topline');const name=el('h3','',s.name);topline.append(name);body.append(topline);if(s.scientific!==s.name)body.append(el('p','scientific',s.scientific));body.insertAdjacentHTML('beforeend',ratingMarkup(s));const pills=el('div','card-meta');[s.family,s.category].filter(Boolean).forEach(x=>pills.append(el('span','meta-pill',x)));body.append(pills);const region=el('p','card-region');region.innerHTML=`<span>⌖</span> ${esc(s.region||'Range not yet verified')}`;body.append(region,el('p','card-note',s.note||'No verified profile yet — scientific name from the Reptile Database checklist (Oct 2026).'));const actions=el('div','card-actions');const detail=el('button','detail-btn','Explore profile ↗');detail.type='button';detail.addEventListener('click',()=>openDetail(s));
const fav=el('button','fav-btn');fav.innerHTML=(favs.has(s.id)?HEART_FILLED:HEART_OUTLINE)+(favs.has(s.id)?' Saved':' Save');fav.type='button';if(favs.has(s.id))fav.classList.add('active');fav.addEventListener('click',()=>toggleFav(s.id,fav));const gallery=external(el('a','gallery-link','Photo gallery'),photoGallery(s));const cmp=el('button','compare-btn','⚖ Compare');cmp.type='button';if(compareList.includes(s.id))cmp.classList.add('active');cmp.addEventListener('click',e=>{e.stopPropagation();toggleCompare(s.id,cmp);});actions.append(detail,fav,cmp,gallery);body.append(actions);card.append(body);return card;}
function match(s){const q=$('search').value.trim().toLowerCase();const colOk=state.collection==='all'||COLLECTIONS.some(c=>c.key===state.collection&&c.test(s));const family=$('familyFilter').value;const region=$('regionFilter').value;const category=$('categoryFilter').value;const country=$('countryFilter').value;const type=$('typeFilter').value;const f=state.filter;const searchable=[s.name,s.scientific,s.family,s.category,s.region,s.habitat,s.diet,s.behavior,s.note,s.length||'',s.activity||'',s.conservation||'',...(s.countries||[]),...s.venom].join(' ').toLowerCase();return(!q||searchable.includes(q))&&(family==='all'||s.family===family)&&(region==='all'||s.region===region)&&(category==='all'||s.category===category)&&(country==='all'||(s.countries||[]).includes(country))&&(type==='all'||(type==='None'?!s.venom.length:s.venom.some(v=>v.toLowerCase().includes(type.toLowerCase()))))&&(state.continent==='all'||(state.continent==='sea'?(s.category==='Sea snake'||s.category==='Sea krait'):(s.continents||[]).includes(state.continent)))&&colOk&&(f==='all'||f==='venomous'&&s.rating>0||f==='non'&&s.rating===0||f==='high'&&s.rating>=4||f==='mild'&&s.rating>=1&&s.rating<=2||f==='unknown'&&(s.rating===null||s.rating===undefined)||f==='fav'&&favs.has(s.id)||f==='eaters'&&/snake/i.test(s.diet||''));}
function filtered(){const a=SNAKES.filter(match);const sort=$('sort').value;return a.sort((x,y)=>sort==='az'?x.name.localeCompare(y.name):sort==='low'?x.rating-y.rating||x.name.localeCompare(y.name):y.rating-x.rating||x.name.localeCompare(y.name));}
function render(append=false){_initialRenderToken++;const a=filtered(),grid=$('grid');if(!append){if(photoObserver)grid.querySelectorAll('.photo').forEach(p=>photoObserver.unobserve(p));grid.replaceChildren();}const start=append?grid.children.length:0;a.slice(start,state.limit).forEach(s=>grid.append(makeCard(s)));if(!a.length)grid.append(el('div','empty-state','No matching species found. Try changing a filter or reset the collection.'));$('count').textContent=`Showing ${Math.min(state.limit,a.length)} of ${a.length} matching species`;$('more').hidden=state.limit>=a.length;}
// --- Above-fold render: chunked initial grid hydration (homepage perf) ---
// The first 12 cards sit below the fold at load, so building them all
// synchronously in the boot task blocks first paint (one ~1s long task).
// Render them in small chunks (4 cards) on idle callbacks instead: each
// chunk is a short task, so TBT drops, while the cards still appear within
// ~100-300ms of first paint. Interaction handlers call render() directly
// (synchronous, unchanged); any synchronous render() bumps the token and
// cancels pending chunks, so a search/filter typed mid-hydration still
// renders the correct set immediately.
let _initialRenderToken=0;
function renderInitial(){const a=filtered(),grid=$('grid');if(photoObserver)grid.querySelectorAll('.photo').forEach(p=>photoObserver.unobserve(p));grid.replaceChildren();$('count').textContent=`Showing ${Math.min(state.limit,a.length)} of ${a.length} matching species`;$('more').hidden=state.limit>=a.length;if(!a.length){grid.append(el('div','empty-state','No matching species found. Try changing a filter or reset the collection.'));return;}const items=a.slice(0,state.limit);
// No requestIdleCallback (jsdom, old browsers): render synchronously so test
// harnesses and legacy browsers see exactly the same DOM as before.
if(typeof requestIdleCallback!=='function'){items.forEach(s=>grid.append(makeCard(s)));return;}
const token=++_initialRenderToken;let i=0;const chunk=()=>{if(token!==_initialRenderToken)return;const end=Math.min(i+4,items.length);for(;i<end;i++)grid.append(makeCard(items[i]));if(i<items.length)requestIdleCallback(chunk,{timeout:150});};requestIdleCallback(chunk,{timeout:150});}
function fillSelect(id,values){const select=$(id);[...new Set(values)].sort((a,b)=>a.localeCompare(b)).forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v;select.append(o);});}
function setQuickFilter(f){if(dbBrowse&&(f==='fav'||f==='eaters'))exitDbBrowse('That filter browses the curated 326 species — live-database browsing is paused for this view.');state.filter=f;state.limit=12;document.querySelectorAll('.quick-filter').forEach(b=>{const on=b.dataset.filter===f;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});renderList();}
function openDetail(s,fromHash=false){const root=$('detailContent');root.replaceChildren();const layout=el('div','detail-layout');layout.append(makePhoto(s,true));const info=el('div','detail-info');info.append(el('span','detail-status',s.status||(s.displayNameIsScientific?'Reptile Database checklist':'Species profile')));const title=el('h2','',s.name);title.id='detailTitle';info.append(title);if(s.scientific!==s.name)info.append(el('p','scientific',s.scientific));if(s.mediaType==='illustration')info.append(el('p','media-note','🖼 Historical scientific illustration — not a photograph.'));if(s.imagePhotographer||s.imageLicense)info.append(el('p','detail-credit','Photo: '+(s.imagePhotographer||'Photographer unknown')+(s.imageLicense?' · Licence: '+s.imageLicense:'')));if(s.bangla)info.append(el('p','bangla-name','বাংলা নাম: '+s.bangla));info.insertAdjacentHTML('beforeend',ratingMarkup(s,true));info.append(el('p','detail-note',s.note));const fields=el('div','detail-grid');[['FAMILY',s.family],['GENUS',s.scientific.split(' ')[0]],['CATEGORY',s.category],['NATIVE RANGE',s.region],['COUNTRIES (APPROXIMATE)', '__FLAGS__'],['HABITAT',s.habitat],['TYPICAL DIET',s.diet],['EATS OTHER SNAKES',/snake/i.test(s.diet||'')?'Yes — this snake eats other snakes':'No'],['BEHAVIOUR',s.behavior],['TYPICAL LENGTH',s.length||'—'],['ACTIVITY',s.activity||'—'],['CONSERVATION',s.conservation||'—'],['ALSO KNOWN AS',(s.altNames||[]).join(', ')||'—']].forEach(([label,value])=>{const f=el('div','detail-field');const b=el('b','');if(label==='COUNTRIES (APPROXIMATE)'){b.innerHTML=(s.countries||[]).map(c=>flagImg(c,'w20')+' '+esc(c)).join(', ')||'—';}else{b.textContent=value;}f.append(el('span','',label),b);fields.append(f);});info.append(fields);if((s.countries||[]).length)info.append(el('p','range-note','Country lists verified against Reptile Database distribution records (Dec 2026); approximate ranges, not field-verified occurrence records.'));const venom=el('div','detail-venom');venom.append(el('h4','','VENOM / TOXIN PROFILE'));const tags=el('div','card-meta');const venomTags=s.venomUnknown?['Venom status unknown — not yet verified']:s.venom.length?s.venom:(s.rating>0?['Venom type not yet verified']:['No venom']);venomTags.forEach(v=>tags.append(el('span','meta-pill',v)));venom.append(tags);const cmpBtn=el('button','btn btn-outline compare-detail-btn','⚖ Compare this snake');cmpBtn.type='button';cmpBtn.addEventListener('click',()=>{toggleCompare(s.id);closeDialogEl('detailDialog');});const shareBtn=el('button','btn btn-outline compare-detail-btn','🔗 Share this snake');shareBtn.type='button';shareBtn.addEventListener('click',shareSpecies);info.append(venom,cmpBtn,shareBtn);if(s.references&&s.references.length){const refs=el('div','detail-refs');refs.append(el('h4','','SCIENTIFIC REFERENCES'));s.references.forEach(r=>{refs.append(external(el('a','ref-link',r.title),r.url));});info.append(refs);}const inLocal=SNAKES.some(x=>x.id===s.id);const related=inLocal?SNAKES.filter(x=>x.family===s.family&&x.id!==s.id).sort((a,b)=>Math.abs((a.rating||0)-(s.rating||0))-Math.abs((b.rating||0)-(s.rating||0))||a.name.localeCompare(b.name)).slice(0,4):[];if(related.length){const relBox=el('div','related-box');relBox.append(el('h4','','RELATED SPECIES'));const relRow=el('div','related-row');related.forEach(r=>{const b=el('button','related-item',r.name);b.type='button';b.addEventListener('click',()=>openDetail(r));relRow.append(b);});relBox.append(relRow);info.append(relBox);}
// Track C: a DB-only species has no in-memory neighbours — fetch its family
// page and fill the related box when it arrives, only if this profile is
// still the open one.
if(!inLocal&&s.family&&window.SnakeMeniaPagination){const _sid=s.id;window.SnakeMeniaPagination.fetchSpeciesPage({family:s.family,pageSize:5,sort:'az'}).then(res=>{if(!res.ok||currentDetailId!==_sid)return;const rows=(res.rows||[]).filter(x=>x.id!==_sid).slice(0,4);if(!rows.length)return;const relBox=el('div','related-box');relBox.append(el('h4','','RELATED SPECIES'));const relRow=el('div','related-row');rows.forEach(r=>{const b=el('button','related-item',r.name);b.type='button';b.addEventListener('click',()=>openDetail(r));relRow.append(b);});relBox.append(relRow);info.append(relBox);}).catch(()=>{});}const warning=el('p','detail-warning','Educational summary only. Venom composition and clinical effects vary. Do not identify or handle a snake based on this profile.');info.append(warning,external(el('a','gallery-detail','View more photographs ↗'),photoGallery(s)));layout.append(info);root.append(layout);currentDetailId=s.id;if(!fromHash&&location.hash!=='#species/'+s.slug)location.hash='species/'+s.slug;document.title=s.name+' ('+s.scientific+') — Snake Mania Premium';recordRecent(s.id);showDialog('detailDialog');announce(s.name+' profile opened.');}
function setupReveal(){if(!('IntersectionObserver'in window)){document.querySelectorAll('.reveal').forEach(x=>x.classList.add('visible'));return;}const ob=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');ob.unobserve(e.target);}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(x=>ob.observe(x));}
// Stats-strip animation. Re-runnable: each call bumps the animation token,
// so a later call (live DB values arriving after the 326 fallback animated)
// cancels the stale animation and re-animates to the new values instead of
// leaving the fallback on screen. The "All species" total is driven by
// setTotals(), not by this function, so it never flashes 326 either.
let _statsAnimToken=0;
// Stats strip: four values that add up in both modes. Live (DB) mode uses
// the checklist-scoped rating counts (876 venomous / 850 non-venomous /
// 2,526 unknown = 4,252, after the 2026-12-12 venom enrichment); the offline fallback uses the curated 326
// (227 / 99 / 0 — every profiled species has a known venom status).
// The unknown count is a real, visible stat — never folded into the total.
function animateStats(){const els=[$('totalStat'),$('venomStat'),$('nonStat'),$('unknownStat')];const vals=(dbBrowse&&dbRatingCounts&&dbRatingCounts.ok)?[dbTotal,dbRatingCounts.venomous,dbRatingCounts.non,dbRatingCounts.unknown]:(!_liveSettled&&Sync&&Sync.isConfigured())?CHECKLIST_TOTALS:[SNAKES.length,SNAKES.filter(s=>s.rating>0).length,SNAKES.filter(s=>s.rating===0).length,SNAKES.filter(s=>s.rating===null||s.rating===undefined).length];const token=++_statsAnimToken;els.forEach((e,i)=>{if(!e)return;const target=vals[i];if(!('requestAnimationFrame'in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches){e.textContent=target;return;}const start=performance.now(),duration=950;function step(now){if(token!==_statsAnimToken)return;const pr=Math.min(1,(now-start)/duration);e.textContent=Math.round(target*(1-Math.pow(1-pr,3)));if(pr<1)requestAnimationFrame(step);}requestAnimationFrame(step);});}

// --- Compare any two snakes ---
const compareList=[];
let currentDetailId=null;
function toggleCompare(id,btn){const i=compareList.indexOf(id);if(i>=0){compareList.splice(i,1);}else{if(compareList.length>=2)compareList.shift();compareList.push(id);}document.querySelectorAll('.compare-btn').forEach(b=>{const card=b.closest('.snake-card');const sid=card?.dataset.sid;b.classList.toggle('active',!!sid&&compareList.includes(sid));});if(btn)btn.classList.toggle('active',compareList.includes(id));updateCompareBar();}
function updateCompareBar(){const bar=$('compareBar');if(!bar)return;bar.hidden=!compareList.length;$('comparePicked').textContent=compareList.map(id=>SNAKES.find(s=>s.id===id)?.name||id).join('  vs  ')||'';$('compareGo').disabled=compareList.length<2;}
function parseLen(s){const m=String(s.length||'').match(/([0-9.]+)\s*[–-]\s*([0-9.]+)/);if(m)return parseFloat(m[2]);const n=parseFloat(String(s.length||''));return isNaN(n)?0:n;}
// Compare photos use the standard 500px thumb (+ srcset) — never the original.
function cmpImg(s){if(!s.image)return '';const ss=thumbSrcset(s.image,false);return `<img class="compare-photo" src="${thumbUrl(s.image)}"${ss?` srcset="${ss.srcset}" sizes="${ss.sizes}"`:''} alt="${esc(s.name)}" loading="lazy">`;}
function openCompare(){const [a,b]=compareList.map(id=>SNAKES.find(s=>s.id===id)).filter(Boolean);if(!a||!b)return;const root=$('compareContent');const venWin=a.rating===b.rating?null:(a.rating>b.rating?a:b);const lenWin=parseLen(a)===parseLen(b)?null:(parseLen(a)>parseLen(b)?a:b);const row=(label,va,vb,win)=>`<tr><th>${label}</th><td data-snake="${esc(a.name)}" class="${win===a?'win':''}">${va}</td><td data-snake="${esc(b.name)}" class="${win===b?'win':''}">${vb}</td></tr>`;root.innerHTML=`<div class="detail-info compare-info"><h2 id="compareTitle">${esc(a.name)} <span class="vs">vs</span> ${esc(b.name)}</h2><p class="scientific">${esc(a.scientific)} · ${esc(b.scientific)}</p><table class="compare-table"><tr class="compare-head"><th></th><th>${cmpImg(a)}<br>${esc(a.name)}</th><th>${cmpImg(b)}<br>${esc(b.name)}</th></tr>${row('Venom level',`★ ${a.rating}/5 — ${esc(a.ratingLabel)}`,`★ ${b.rating}/5 — ${esc(b.ratingLabel)}`,venWin)}${row('Family',esc(a.family),esc(b.family))}${row('Typical length',esc(a.length||'—'),esc(b.length||'—'),lenWin)}${row('Activity',esc(a.activity||'—'),esc(b.activity||'—'))}${row('Diet',esc(a.diet),esc(b.diet))}${row('Eats other snakes',/snake/i.test(a.diet||'')?'Yes':'No',/snake/i.test(b.diet||'')?'Yes':'No')}${row('Habitat',esc(a.habitat),esc(b.habitat))}${row('Region',esc(a.region),esc(b.region))}${row('Countries',(a.countries||[]).map(flagCountry).join(', '),(b.countries||[]).map(flagCountry).join(', '))}${row('Conservation',esc(a.conservation||'—'),esc(b.conservation||'—'))}</table><p class="detail-warning">★ marks the higher venom level / longer snake. Educational summaries only — never handle a snake based on this profile.</p></div>`;showDialog('compareDialog');}
// --- Snake Quiz (5 questions, fun) ---
// Two modes (V6.0, trusted quiz sessions — migration 007):
//   * practice (default): fully local/offline, questions built from data.js,
//     scored in this browser. Labelled "Practice — not a verified result"
//     everywhere; a practice score is never shown as verified.
//   * competitive: server session (start_quiz_session -> submit_quiz_answer
//     -> complete_quiz_session). Questions come from the server, each answer
//     is checked server-side, and the final score is calculated by the
//     server. Requires Supabase configured + signed in; when it is not,
//     competitive mode says verified submissions are unavailable — it never
//     silently falls back to a client-calculated verified score.
// The daily challenge is practice-only (the server has no daily mode).
const quiz={qs:[],i:0,score:0,run:0,diff:'mixed',daily:false,answers:[],mode:'practice',sessionId:null,verified:false,verifyError:null};
let quizMode='practice';
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function pick(arr,n,exclude){const pool=arr.filter(x=>x!==exclude);return shuffle([...pool]).slice(0,n);}
function mulberry32(seed){let a=seed;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function seededShuffle(a,rng){const arr=[...a];for(let i=arr.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;}
function seededPick(arr,n,exclude,rng){const pool=arr.filter(x=>x!==exclude);return seededShuffle(pool,rng).slice(0,n);}
const QUIZ_DIFFS={
  beginner:{count:5,kinds:['photo','venom','country','diet','truefalse'],label:'Beginner'},
  intermediate:{count:5,kinds:['photo','venom','country','diet','family','habitat'],label:'Intermediate'},
  expert:{count:8,kinds:['photo','venom','country','diet','family','conservation','length','truefalse'],label:'Expert'},
  mixed:{count:5,kinds:['photo','venom','country','diet'],label:'Mixed'}
};
function quizQuestion(kind,s,rng,expert){
  const shuf=a=>rng?seededShuffle(a,rng):shuffle(a);
  const pk=(arr,n,ex)=>rng?seededPick(arr,n,ex,rng):pick(arr,n,ex);
  const tag=/cobra/i.test(s.name)||/cobra/i.test(s.category)?'cobra':null;
  const withPhoto=SNAKES.filter(x=>x.image);
  if(kind==='photo'){
    const target=withPhoto[Math.floor((rng?rng():Math.random())*withPhoto.length)];
    const pool=expert?SNAKES.filter(x=>x.family===target.family&&x.id!==target.id):SNAKES;
    const opts=shuf([target,...pk(pool.length>=3?pool:SNAKES,3,target)]).slice(0,4);
    return {kind,q:'Which snake is this?',img:hiRes(target.image),answer:target.name,options:opts.map(o=>o.name),explanation:`${target.name} (${target.scientific}) — ${target.family} family.`,tag:/cobra/i.test(target.name)?'cobra':null};
  }
  if(kind==='venom'){
    const labels=['0/5 — Non-venomous','1/5 — Low','2/5 — Usually limited','3/5 — Medically significant','4/5 — High','5/5 — Very high'];
    const opts=shuf([s.rating,...pk([0,1,2,3,4,5],3,s.rating)]).slice(0,4);
    return {kind,q:`What is the venom level of ${s.name}?`,answer:s.rating,options:opts.map(r=>labels[r]),values:opts,explanation:`${s.name} is rated ${s.rating}/5 (${s.ratingLabel}) — ${s.status}.`,tag};
  }
  if(kind==='country'){
    const c=(s.countries||[])[0]||'Unknown';
    const others=shuf([...new Set(SNAKES.flatMap(x=>x.countries||[]))].filter(x=>!(s.countries||[]).includes(x))).slice(0,3);
    return {kind,q:`Where does ${s.name} live? (pick one country)`,answer:c,options:shuf([c,...others]),explanation:`${s.name} is found in ${(s.countries||[]).join(', ')||'unknown range'} (broad range).`,tag};
  }
  if(kind==='diet'){
    const diets=[...new Set(SNAKES.map(x=>x.diet))];
    const opts=shuf([s.diet,...pk(diets,3,s.diet)]).slice(0,4);
    return {kind,q:`What does ${s.name} eat?`,answer:s.diet,options:opts,explanation:`${s.name} eats ${s.diet}.`,tag};
  }
  if(kind==='family'){
    const fams=[...new Set(SNAKES.map(x=>x.family))];
    const opts=shuf([s.family,...pk(fams,3,s.family)]).slice(0,4);
    return {kind,q:`Which family does ${s.name} belong to?`,answer:s.family,options:opts,explanation:`${s.name} belongs to the ${s.family} family.`,tag};
  }
  if(kind==='habitat'){
    const habs=[...new Set(SNAKES.map(x=>x.habitat))];
    const opts=shuf([s.habitat,...pk(habs,3,s.habitat)]).slice(0,4);
    return {kind,q:`Where does ${s.name} live?`,answer:s.habitat,options:opts,explanation:`${s.name} lives in ${s.habitat}.`,tag};
  }
  if(kind==='conservation'){
    const cons=[...new Set(SNAKES.map(x=>x.conservation))];
    const opts=shuf([s.conservation,...pk(cons,3,s.conservation)]).slice(0,4);
    return {kind,q:`What is the conservation status of ${s.name}?`,answer:s.conservation,options:opts,explanation:`${s.name} is listed as ${s.conservation}.`,tag};
  }
  if(kind==='length'){
    const lens=[...new Set(SNAKES.map(x=>x.length))];
    const opts=shuf([s.length,...pk(lens,3,s.length)]).slice(0,4);
    return {kind,q:`How long does ${s.name} typically grow?`,answer:s.length,options:opts,explanation:`${s.name} typically grows to ${s.length}.`,tag};
  }
  const ans=s.rating>0?'True':'False';
  return {kind,q:`True or false: ${s.name} is venomous.`,answer:ans,options:['True','False'],explanation:`${s.name} is ${s.rating>0?'venomous ('+s.ratingLabel+')':'non-venomous'}.`,tag};
}
function buildQuiz(diff,daily){
  const cfg=QUIZ_DIFFS[diff]||QUIZ_DIFFS.mixed;
  const d=new Date();
  const rng=daily?mulberry32(d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()):null;
  const qs=[];
  for(let k=0;k<cfg.count;k++){
    const s=rng?SNAKES[Math.floor(rng()*SNAKES.length)]:randomSnake();
    qs.push(quizQuestion(cfg.kinds[k%cfg.kinds.length],s,rng,diff==='expert'));
  }
  return qs;
}
// Map a server question payload (start_quiz_session) onto the local
// question shape. The server never sends the correct answer — correctness
// comes from submit_quiz_answer per question. Options carry both a display
// label and the raw value the server expects back (species id, rating
// number, country name, 'True'/'False', ...). The explanation is built
// from the local species record (same wording as the practice questions).
function serverQuestionExplanation(sq,s){
  if(!s)return 'The correct answer was revealed by the server after you answered.';
  if(sq.kind==='photo')return s.name+' ('+s.scientific+') — '+s.family+' family.';
  if(sq.kind==='venom')return s.name+' is rated '+s.rating+'/5 ('+s.ratingLabel+') — '+s.status+'.';
  if(sq.kind==='country')return s.name+' is found in '+(s.countries||[]).join(', ')+' (broad range).';
  if(sq.kind==='diet')return s.name+' eats '+s.diet+'.';
  if(sq.kind==='family')return s.name+' belongs to the '+s.family+' family.';
  if(sq.kind==='habitat')return s.name+' lives in '+s.habitat+'.';
  if(sq.kind==='conservation')return s.name+' is listed as '+s.conservation+'.';
  if(sq.kind==='length')return s.name+' typically grows to '+s.length+'.';
  if(sq.kind==='truefalse')return s.name+' is '+(s.rating>0?'venomous ('+s.ratingLabel+')':'non-venomous')+'.';
  return '';
}
function mapServerQuestions(serverQs){
  return (serverQs||[]).map(sq=>{
    const s=SNAKES.find(x=>x.id===sq.species_id)||null;
    const opts=Array.isArray(sq.options)?sq.options:[];
    return {kind:sq.kind,q:sq.question_text,img:(sq.kind==='photo'&&sq.image_url)?hiRes(sq.image_url):null,answer:null,options:opts.map(o=>o.label),values:opts.map(o=>o.value),explanation:serverQuestionExplanation(sq,s),tag:s?(/cobra/i.test(s.name)||/cobra/i.test(s.category)?'cobra':null):null,speciesId:sq.species_id,serverIndex:sq.index};
  });
}
// Shown when a verified (competitive) quiz cannot start: Supabase not
// configured, not signed in, or the server rejected the start (rate limit,
// suspended account, ...). The server's own reason is shown, never hidden,
// and the user is offered practice instead — a practice score is never
// presented as verified.
function showQuizUnavailable(reason){
  const root=$('quizContent');
  root.innerHTML=`<div class="detail-info"><h2 id="quizTitle">Verified quiz unavailable</h2><p>${esc(reason)}</p><p>Practice mode works offline — no signup needed, and your best scores and badges are saved in this browser. A practice score is never shown as verified.</p><div class="quiz-actions"><button class="btn btn-primary" id="quizPracticeInstead" type="button">Play practice instead</button><button class="btn btn-outline" id="quizUnavailableClose" type="button">Close</button></div></div>`;
  announce('Verified quiz unavailable. '+reason);
  $('quizPracticeInstead').addEventListener('click',()=>startQuiz(quiz.diff||'mixed',quiz.daily,'practice'));
  $('quizUnavailableClose').addEventListener('click',()=>{quiz.run++;closeDialogEl('quizDialog');});
  showDialog('quizDialog');
}
async function startCompetitiveQuiz(diff){
  if(!Sync||!Sync.isConfigured()||!syncUserId){
    showQuizUnavailable('Verified submissions are unavailable — sign in and connect Supabase to play a competitive (verified) quiz.');
    return;
  }
  const root=$('quizContent');
  root.innerHTML=`<div class="detail-info"><h2 id="quizTitle">Starting your verified quiz…</h2><p>Questions are coming from the server — your score will be calculated there, not in this browser.</p></div>`;
  showDialog('quizDialog');
  const runAtStart=quiz.run;
  let res;
  try{res=await Sync.startQuizSession(diff);}catch(e){res={ok:false,error:(e&&e.message)||'Could not start the quiz session.'};}
  if(runAtStart!==quiz.run)return; // user closed the dialog while starting — do not reopen it
  if(!res||!res.ok){
    showQuizUnavailable((res&&res.error)||'Could not start the quiz session.');
    return;
  }
  quiz.run++;quiz.diff=diff;quiz.daily=false;quiz.mode='competitive';quiz.sessionId=res.sessionId;quiz.verified=false;quiz.verifyError=null;
  quiz.qs=mapServerQuestions(res.questions);quiz.i=0;quiz.score=0;quiz.answers=[];
  showQuizQ();
}
function setQuizDiffActive(id){document.querySelectorAll('.quiz-diff').forEach(b=>{const on=b.id===id;b.classList.toggle('btn-primary',on);b.classList.toggle('btn-outline',!on);b.setAttribute('aria-pressed',String(on));});}
function startQuiz(diff,daily,mode){
  const chosenMode=(daily?'practice':(mode||quizMode||'practice'));
  if(chosenMode==='competitive'){startCompetitiveQuiz(diff||'mixed');return;}
  quiz.run++;quiz.diff=diff||'mixed';quiz.daily=!!daily;quiz.mode='practice';quiz.sessionId=null;quiz.verified=false;quiz.verifyError=null;
  quiz.qs=buildQuiz(quiz.diff,quiz.daily);quiz.i=0;quiz.score=0;quiz.answers=[];showQuizQ();showDialog('quizDialog');
}
function showQuizQ(){
  const root=$('quizContent');const q=quiz.qs[quiz.i];
  if(!q){finishQuiz(root);return;}
  const total=quiz.qs.length;
  const modeLabel=quiz.mode==='competitive'?' · Competitive · Verified':' · Practice — not a verified result';
  root.innerHTML=`<div class="detail-info"><span class="detail-status">Question ${quiz.i+1} / ${total} · ${QUIZ_DIFFS[quiz.diff].label}${quiz.daily?' · Daily challenge':''} · Score ${quiz.score}${modeLabel}</span><h2 id="quizTitle">${esc(q.q)}</h2>${q.img?`<div class="quiz-photo-wrap"><div class="quiz-photo-loading" role="status"><span class="quiz-spinner" aria-hidden="true"></span>Loading photo…</div><img class="quiz-photo" src="${q.img}" alt="Mystery snake" loading="eager" fetchpriority="high" decoding="async"></div>`:''}<div class="quiz-options">${q.options.map((o,idx)=>`<button class="btn btn-outline quiz-option" type="button" data-idx="${idx}"${q.img?' disabled':''}>${esc(o)}</button>`).join('')}</div><p class="quiz-feedback" id="quizFeedback"></p><p class="quiz-explain" id="quizExplain" hidden></p></div>`;
  if(q.img){const img=root.querySelector('.quiz-photo');const ready=()=>{const l=root.querySelector('.quiz-photo-loading');if(l)l.remove();root.querySelectorAll('.quiz-option').forEach(b=>{if(!b.classList.contains('correct')&&!b.classList.contains('wrong'))b.disabled=false;});};if(img.complete&&img.naturalWidth>0)ready();else{img.addEventListener('load',ready);img.addEventListener('error',ready);const runAtShow=quiz.run;setTimeout(()=>{if(runAtShow===quiz.run)ready();},6000);}}
  const nextQ=quiz.qs[quiz.i+1];if(nextQ&&nextQ.img){const pre=new Image();pre.src=nextQ.img;}
  announce('Question '+(quiz.i+1)+' of '+total+': '+q.q);
  root.querySelectorAll('.quiz-option').forEach(btn=>btn.addEventListener('click',()=>{
    const idx=parseInt(btn.dataset.idx,10);
    if(quiz.mode==='competitive'){answerServerQuestion(idx);return;}
    const chosen=q.values?q.values[idx]:q.options[idx];
    const correct=chosen===q.answer;
    if(correct)quiz.score++;
    quiz.answers.push({kind:q.kind,correct,tag:q.tag});
    const fb=$('quizFeedback');
    fb.textContent=correct?'✓ Correct!':'✗ Not quite — the answer was: '+q.answer;
    fb.className='quiz-feedback '+(correct?'good':'bad');announce(fb.textContent);
    const ex=$('quizExplain');ex.textContent=q.explanation||'';ex.hidden=!q.explanation;
    root.querySelectorAll('.quiz-option').forEach(b=>{b.disabled=true;const v=q.values?q.values[parseInt(b.dataset.idx,10)]:q.options[parseInt(b.dataset.idx,10)];if(v===q.answer)b.classList.add('correct');else if(parseInt(b.dataset.idx,10)===idx)b.classList.add('wrong');});
    const run=quiz.run;setTimeout(()=>{if(run!==quiz.run)return;quiz.i++;showQuizQ();},2000);
  }));
}
// Competitive answer: the server checks the answer and returns correct /
// incorrect (+ the correct answer, revealed only after the question is
// spent). The running score counts server-confirmed correct answers; the
// FINAL score always comes from complete_quiz_session at the end.
// On a failed submit the options are re-enabled so the user can retry —
// except "question already answered" (replay prevented): the answer was
// recorded server-side but the confirmation was lost, so the run advances
// and the final server score still counts it.
function labelForServerValue(q,value){
  if(!q.values)return String(value);
  const i=q.values.findIndex(v=>String(v)===String(value));
  return i>=0?q.options[i]:String(value);
}
async function answerServerQuestion(idx){
  const q=quiz.qs[quiz.i];const run=quiz.run;
  const chosen=q.values?q.values[idx]:q.options[idx];
  const root=$('quizContent');
  root.querySelectorAll('.quiz-option').forEach(b=>b.disabled=true);
  const fb=$('quizFeedback');fb.textContent='Checking with the server…';fb.className='quiz-feedback';
  const ex=$('quizExplain');ex.hidden=true;
  let res;
  try{res=await Sync.submitQuizAnswer(quiz.sessionId,quiz.i,chosen);}catch(e){res={ok:false,error:(e&&e.message)||'Could not submit the answer.'};}
  if(run!==quiz.run)return;
  if(!res||!res.ok){
    const msg=(res&&res.error)||'Could not submit the answer.';
    if(/already answered/i.test(msg)){
      quiz.answers.push({kind:q.kind,correct:null,tag:q.tag});
      fb.textContent='Your answer was already recorded — moving on. The final score is calculated by the server.';
      fb.className='quiz-feedback';announce(fb.textContent);
      const run2=quiz.run;setTimeout(()=>{if(run2!==quiz.run)return;quiz.i++;showQuizQ();},2600);
      return;
    }
    fb.textContent='Could not submit this answer: '+msg+' — try again.';
    fb.className='quiz-feedback bad';announce(fb.textContent);
    root.querySelectorAll('.quiz-option').forEach(b=>b.disabled=false);
    return;
  }
  const correct=res.correct===true;
  if(correct)quiz.score++;
  quiz.answers.push({kind:q.kind,correct,tag:q.tag});
  fb.textContent=correct?'✓ Correct!':'✗ Not quite — the answer was: '+labelForServerValue(q,res.correctAnswer);
  fb.className='quiz-feedback '+(correct?'good':'bad');announce(fb.textContent);
  ex.textContent=q.explanation||'';ex.hidden=!q.explanation;
  root.querySelectorAll('.quiz-option').forEach(b=>{const bi=parseInt(b.dataset.idx,10);const v=q.values?q.values[bi]:q.options[bi];if(String(v)===String(res.correctAnswer))b.classList.add('correct');else if(bi===idx)b.classList.add('wrong');});
  const run3=quiz.run;setTimeout(()=>{if(run3!==quiz.run)return;quiz.i++;showQuizQ();},2000);
}
function computeStreak(days){
  const set=new Set(days);let streak=0;const cur=new Date();
  if(!set.has(cur.toISOString().slice(0,10)))cur.setDate(cur.getDate()-1);
  while(set.has(cur.toISOString().slice(0,10))){streak++;cur.setDate(cur.getDate()-1);}
  return streak;
}
const QUIZ_BADGES=[
  {id:'first-quiz',icon:'🐍',name:'First Slither',desc:'Complete your first quiz'},
  {id:'perfect',icon:'💯',name:'Perfect Score',desc:'Score 100% in a quiz'},
  {id:'sharpshooter',icon:'🎯',name:'Sharpshooter',desc:'Score 80%+ on Expert'},
  {id:'daily',icon:'📅',name:'Daily Challenger',desc:'Complete a daily challenge'},
  {id:'streak-3',icon:'🔥',name:'3-Day Streak',desc:'Play 3 days in a row'},
  {id:'scholar',icon:'📚',name:'Scholar',desc:'Answer 50 questions'},
  {id:'cobra-fan',icon:'👑',name:'Cobra Charmer',desc:'Answer 5 cobra questions correctly'}
];
// Quiz cloud write-through: practice history/stats go to user_preferences
// (exact JSON round-trip). Competitive runs NEVER submit a score here —
// their score is calculated by the server in a trusted session (see
// startQuizSession / submitQuizAnswer / completeQuizSession in
// supabase/sync.js); the old client-score submit_quiz_result RPC is
// disabled server-side. A failed prefs write never loses the local run.
function syncQuizToCloud(hist,stats){
  if(!Sync||!Sync.isConfigured()||!syncUserId)return;
  try{
    var p=Sync.saveQuizPrefs(syncUserId,hist,stats);
    if(p&&typeof p.catch==='function')p.catch(function(){});
  }catch(e){/* local quiz history is the fallback */}
}
// Shared local bookkeeping for a finished run (both modes): history (cap
// 20), best score per difficulty, stats + local badges. The score passed
// in is the server-calculated score for a verified competitive run, or the
// local count otherwise. History entries carry verified/mode so the UI can
// label them honestly.
function recordQuizRun(total,today,score,verified){
  const hist=storeParse(LKEY('snake-menia-quiz-history'),[]);
  hist.unshift({date:today,diff:quiz.diff,daily:quiz.daily,score:score,total,verified:!!verified,mode:quiz.mode});
  storeSet(LKEY('snake-menia-quiz-history'),JSON.stringify(hist.slice(0,20)));
  const bk=LKEY('snake-menia-quiz-best-'+quiz.diff);
  const best=parseInt(storeGet(bk)||'0',10)||0;
  const nb=Math.max(best,score);
  storeSet(bk,String(nb));
  if(quiz.diff==='mixed'){const obk=LKEY('snake-menia-quiz-best');const ob=parseInt(storeGet(obk)||'0',10)||0;storeSet(obk,String(Math.max(ob,score)));}
  const stats=storeParse(LKEY('snake-menia-quiz-stats'),{totalQ:0,correctQ:0,cobraCorrect:0,days:[],badges:[]});
  stats.totalQ+=total;stats.correctQ+=score;
  quiz.answers.forEach(a=>{if(a.correct&&a.tag==='cobra')stats.cobraCorrect++;});
  if(!stats.days.includes(today))stats.days.push(today);
  const earned=[];
  const award=(id)=>{if(!stats.badges.includes(id)){stats.badges.push(id);earned.push(id);}};
  award('first-quiz');
  if(score===total)award('perfect');
  if(quiz.diff==='expert'&&score/total>=0.8)award('sharpshooter');
  if(quiz.daily)award('daily');
  if(computeStreak(stats.days)>=3)award('streak-3');
  if(stats.totalQ>=50)award('scholar');
  if(stats.cobraCorrect>=5)award('cobra-fan');
  storeSet(LKEY('snake-menia-quiz-stats'),JSON.stringify(stats));
  return {hist:hist.slice(0,20),stats,earned,nb};
}
function renderQuizFinish(root,total,score,rec,modeLine){
  syncQuizToCloud(rec.hist,rec.stats);
  renderQuizMeta();
  const bestEl=$('quizBest');if(bestEl)bestEl.textContent='Best ('+QUIZ_DIFFS[quiz.diff].label+'): '+rec.nb+'/'+total;
  const badgeNames=rec.earned.map(id=>{const b=QUIZ_BADGES.find(x=>x.id===id);return b?b.name:null;}).filter(Boolean);
  root.innerHTML=`<div class="detail-info"><h2 id="quizTitle">Quiz finished!</h2><p class="quiz-score">You scored <b>${score} / ${total}</b> (${QUIZ_DIFFS[quiz.diff].label}${quiz.daily?' · Daily challenge':''})</p>${modeLine}<p>${score===total?'Perfect! You know your snakes.':score/total>=0.6?'Great job — almost a snake expert!':'Good try — explore the collection and play again!'}</p>${badgeNames.length?`<p class="quiz-badges-earned">🏅 New badge${badgeNames.length>1?'s':''}: <b>${esc(badgeNames.join(', '))}</b></p>`:''}<div class="quiz-actions"><button class="btn btn-primary" id="quizAgain" type="button">Play again</button><button class="btn btn-outline" id="quizClose2" type="button">Close</button></div></div>`;
  announce('Quiz finished. You scored '+score+' out of '+total+'.');
  $('quizAgain').addEventListener('click',()=>startQuiz(quiz.diff,quiz.daily,quiz.mode));
  $('quizClose2').addEventListener('click',()=>{quiz.run++;closeDialogEl('quizDialog');});
  if(rec.earned.length)showToast('🏅 New badge'+(rec.earned.length>1?'s':'')+': '+badgeNames.join(', '));
}
// Competitive finish: the server calculates the score from its stored
// answers. On success the SERVER score is shown and the run is marked
// verified. On failure (e.g. completed too quickly — the server requires
// >= 5s per question — or the session expired) the rejection is shown
// honestly and the run is recorded as practice only, with the local
// provisional score; nothing is ever presented as verified.
async function finishCompetitiveQuiz(root,total,today){
  root.innerHTML=`<div class="detail-info"><h2 id="quizTitle">Verifying your result…</h2><p>The server is calculating your score from your recorded answers.</p></div>`;
  const run=quiz.run;
  let res;
  try{res=await Sync.completeQuizSession(quiz.sessionId);}catch(e){res={ok:false,error:(e&&e.message)||'Could not verify the result.'};}
  if(run!==quiz.run)return;
  if(res&&res.ok){
    quiz.verified=true;quiz.verifyError=null;
    const rec=recordQuizRun(total,today,res.score,true);
    renderQuizFinish(root,total,res.score,rec,'<p class="quiz-mode-note">✓ Verified — your score was calculated by the server and recorded on the leaderboard.</p>');
  }else{
    quiz.verified=false;quiz.verifyError=(res&&res.error)||'Could not verify the result.';
    const rec=recordQuizRun(total,today,quiz.score,false);
    renderQuizFinish(root,total,quiz.score,rec,'<p class="quiz-mode-note">⚠ Not verified: '+esc(quiz.verifyError)+' — this run is recorded as practice only.</p>');
  }
}
function finishQuiz(root){
  const total=quiz.qs.length;
  const today=new Date().toISOString().slice(0,10);
  if(quiz.mode==='competitive'&&quiz.sessionId){finishCompetitiveQuiz(root,total,today);return;}
  const rec=recordQuizRun(total,today,quiz.score,false);
  renderQuizFinish(root,total,quiz.score,rec,'<p class="quiz-mode-note">Practice — not a verified result. Your best scores and badges are saved in this browser.</p>');
}
function renderQuizMeta(){
  const badgesEl=$('quizBadges');const histEl=$('quizHistory');
  const stats=storeParse(LKEY('snake-menia-quiz-stats'),{totalQ:0,correctQ:0,cobraCorrect:0,days:[],badges:[]});
  if(badgesEl){
    badgesEl.replaceChildren();
    QUIZ_BADGES.forEach(b=>{
      const got=stats.badges.includes(b.id);
      const chip=el('span','badge-chip'+(got?' earned':''),`${b.icon} ${b.name}`);
      chip.title=b.desc+(got?' — earned':' — not earned yet');
      badgesEl.append(chip);
    });
  }
  if(histEl){
    const hist=storeParse(LKEY('snake-menia-quiz-history'),[]).slice(0,5);
    histEl.replaceChildren();
    if(!hist.length){histEl.append(el('li','quiz-history-empty','No quizzes yet — your results will show up here.'));return;}
    hist.forEach(h=>{
      histEl.append(el('li','quiz-history-item',`${h.date} · ${((QUIZ_DIFFS[h.diff]||{}).label)||h.diff}${h.daily?' · Daily':''} — ${h.score}/${h.total}${h.verified?' · ✓ Verified':''}`));
    });
  }
}

// --- Toast ---
let toastTimer=null;
function showToast(msg){const elx=$('toast');if(!elx)return;elx.textContent=msg;elx.hidden=false;elx.classList.add('show');announce(msg);clearTimeout(toastTimer);toastTimer=setTimeout(()=>{elx.classList.remove('show');elx.hidden=true;},2600);}
async function shareSpecies(){const url=location.href;try{await navigator.clipboard.writeText(url);showToast('Link copied — share it anywhere');}catch(e){const ta=document.createElement('textarea');ta.value=url;document.body.append(ta);ta.select();try{document.execCommand('copy');showToast('Link copied — share it anywhere');}catch(_){showToast('Copy this link: '+url);}ta.remove();}}
// --- Search autocomplete ---
let suggestIdx=-1;
function closeSuggest(){const box=$('searchSuggest');if(!box)return;box.hidden=true;box.replaceChildren();suggestIdx=-1;}
function renderSuggest(q){const box=$('searchSuggest');if(!box)return;const query=(q||'').trim().toLowerCase();if(query.length<2){closeSuggest();return;}const hits=SNAKES.filter(s=>s.name.toLowerCase().includes(query)||s.scientific.toLowerCase().includes(query)).slice(0,8);if(!hits.length&&!dbBrowse){closeSuggest();return;}box.replaceChildren();hits.forEach(s=>{const b=document.createElement('button');b.type='button';b.className='suggest-item';b.setAttribute('role','option');b.innerHTML=`<b>${esc(s.name)}</b><span>${esc(s.scientific)} · ${esc(s.family)}</span>`;b.addEventListener('click',()=>{closeSuggest();openDetail(s);});box.append(b);});if(hits.length)box.hidden=false;suggestIdx=-1;
// Track C: in DB mode the local 326 may hold fewer than 8 hits — top up
// from the live database (skipping ids already shown). Stale responses
// (the query changed meanwhile) are dropped.
if(dbBrowse&&window.SnakeMeniaPagination&&hits.length<8){const _q=query;window.SnakeMeniaPagination.fetchSpeciesPage({search:_q,pageSize:8-hits.length,sort:'az'}).then(res=>{if(!res.ok||$('search').value.trim().toLowerCase()!==_q)return;const seen=new Set(hits.map(s=>s.id));const extra=(res.rows||[]).filter(s=>!seen.has(s.id));if(!extra.length)return;extra.forEach(s=>{const b=document.createElement('button');b.type='button';b.className='suggest-item';b.setAttribute('role','option');b.innerHTML=`<b>${esc(s.name)}</b><span>${esc(s.scientific)} · ${esc(s.family)}</span>`;b.addEventListener('click',()=>{closeSuggest();openDetail(s);});box.append(b);});box.hidden=false;}).catch(()=>{});}}
// --- Collections ---
const COLLECTIONS=[
 {key:'cobras',label:'Cobras',desc:'True cobras, king cobras & spitting cobras',test:s=>/cobra/i.test(s.name)||/cobra/i.test(s.category)},
 {key:'vipers',label:'Vipers',desc:'Vipers & pit vipers',test:s=>/viper/i.test(s.category)},
 {key:'pythons',label:'Pythons',desc:'Pythons & burrowing pythons',test:s=>/python/i.test(s.category)},
 {key:'boas',label:'Boas',desc:'Boas & sand boas',test:s=>/boa/i.test(s.category)},
 {key:'sea',label:'Sea snakes',desc:'True sea snakes',test:s=>s.category==='Sea snake'},
 {key:'kraits',label:'Sea kraits',desc:'Amphibious sea kraits',test:s=>s.category==='Sea krait'},
 {key:'rattlesnakes',label:'Rattlesnakes',desc:'Rattlesnakes of the Americas',test:s=>s.category==='Rattlesnake'},
 {key:'coral',label:'Coral snakes',desc:'Coral snakes & allies',test:s=>/coral/i.test(s.name)},
 {key:'blind',label:'Blind snakes',desc:'Tiny burrowing blind & thread snakes',test:s=>/blind/i.test(s.category)||/thread/i.test(s.category)},
 {key:'nonvenomous',label:'Non-venomous',desc:'No venom at all',test:s=>s.rating===0},
 {key:'eaters',label:'Snake-eating snakes',desc:'Snakes that eat other snakes',test:s=>/snake/i.test(s.diet||'')},
 {key:'endangered',label:'Endangered & vulnerable',desc:'Vulnerable & Endangered species',test:s=>/Vulnerable|Endangered/.test(s.conservation||'')},
 {key:'rare',label:'Rare species',desc:'Not Least Concern — at risk or data-poor',test:s=>s.conservation!=='Least Concern'},
 {key:'bangladesh',label:'Snakes of Bangladesh',desc:'33 species found in Bangladesh',test:s=>(s.countries||[]).includes('Bangladesh')},
];
function setCollection(k){if(dbBrowse&&k!=='all')exitDbBrowse('Collections browse the curated 326 species — live-database browsing is paused for this view.');state.collection=k;state.limit=12;const chip=$('collectionChip');if(chip){chip.hidden=k==='all';if(k!=='all'){const c=COLLECTIONS.find(x=>x.key===k);if(c)$('collectionChipName').textContent=c.label;}}renderList();}
function clearCollection(){setCollection('all');}
function buildCollections(){const g=$('collectionGrid');if(!g)return;g.replaceChildren();COLLECTIONS.forEach(c=>{const n=SNAKES.filter(c.test).length;const card=document.createElement('button');card.className='collection-card';card.type='button';card.setAttribute('aria-pressed',String(state.collection===c.key));card.innerHTML=`<span class="collection-count">${n}</span><b>${esc(c.label)}</b><span>${esc(c.desc)}</span>`;card.addEventListener('click',()=>{setCollection(state.collection===c.key?'all':c.key);buildCollections();document.getElementById('explore').scrollIntoView?.({behavior:'smooth'});});g.append(card);});}
// --- Taxonomy explorer ---
function buildTaxonomy(){const g=$('taxonomyGrid');if(!g)return;const fams=[...new Set(SNAKES.map(s=>s.family))].sort();g.replaceChildren();fams.forEach(f=>{const list=SNAKES.filter(s=>s.family===f);const ven=list.filter(s=>s.rating>0).length;const card=document.createElement('button');card.className='taxonomy-card';card.type='button';card.innerHTML=`<b>${esc(f)}</b><span>${list.length} species · ${ven} venomous</span>`;card.addEventListener('click',()=>{$('familyFilter').value=f;$('familyFilter').dispatchEvent(new Event('change'));document.getElementById('explore').scrollIntoView?.({behavior:'smooth'});});g.append(card);});renderGenus('');}
function renderGenus(q){const list=$('genusList');if(!list)return;const query=(q||'').trim().toLowerCase();const genera={};SNAKES.forEach(s=>{const g=s.scientific.split(' ')[0];genera[g]=(genera[g]||0)+1;});const rows=Object.entries(genera).filter(([g])=>!query||g.toLowerCase().includes(query)).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,24);list.replaceChildren();if(!rows.length){list.append(el('li','genus-empty','No genus matches that search.'));return;}rows.forEach(([g,n])=>{const li=document.createElement('li');const b=document.createElement('button');b.type='button';b.className='genus-item';b.innerHTML=`<i>${esc(g)}</i><span>${n} species</span>`;b.addEventListener('click',()=>{$('search').value=g;$('search').dispatchEvent(new Event('input'));document.getElementById('explore').scrollIntoView?.({behavior:'smooth'});});li.append(b);list.append(li);});}
// --- World atlas (Leaflet; approximate country centres only) ---
const COUNTRY_GEO={'Afghanistan':[33,65],'Algeria':[28,3],'Angola':[-12,18],'Argentina':[-34,-64],'Armenia':[40,45],'Australia':[-25,133],'Bahamas':[24,-78],'Bangladesh':[24,90],'Belize':[17,-89],'Bhutan':[27,90],'Bolivia':[-17,-64],'Botswana':[-22,24],'Brazil':[-10,-55],'Brunei':[4,115],'Cambodia':[13,105],'Cameroon':[6,12],'Canada':[56,-106],'Chile':[-33,-71],'China':[35,105],'Colombia':[4,-74],'Costa Rica':[10,-84],'Cuba':[21,-79],'DR Congo':[-2,23],'Dominican Republic':[19,-71],'Ecuador':[-1,-78],'Egypt':[26,30],'Ethiopia':[9,39],'France':[46,2],'French Guiana':[4,-53],'Georgia':[42,44],'Germany':[51,10],'Ghana':[8,-1],'Greece':[39,22],'Guatemala':[15,-90],'Guyana':[5,-59],'Honduras':[15,-87],'India':[21,78],'Indonesia':[-2,118],'Iran':[32,54],'Israel':[31,35],'Italy':[43,12],'Jamaica':[18,-77],'Japan':[36,138],'Jordan':[31,36],'Kazakhstan':[48,68],'Kenya':[0,38],'Kyrgyzstan':[41,75],'Laos':[18,104],'Libya':[25,17],'Madagascar':[-19,47],'Malaysia':[4,102],'Mexico':[23,-102],'Mongolia':[46,105],'Morocco':[32,-6],'Mozambique':[-19,35],'Myanmar':[22,96],'Namibia':[-22,17],'Nepal':[28,84],'New Caledonia':[-22,166],'New Zealand':[-41,174],'Nicaragua':[13,-85],'Nigeria':[10,8],'Oman':[21,57],'Pakistan':[30,70],'Palestine':[32,35],'Panama':[9,-80],'Papua New Guinea':[-6,147],'Paraguay':[-23,-58],'Peru':[-10,-76],'Philippines':[13,122],'Portugal':[39,-8],'Puerto Rico':[18,-66],'Russia':[60,100],'Saudi Arabia':[24,45],'Singapore':[1,104],'South Africa':[-29,25],'South Korea':[36,128],'Spain':[40,-4],'Sri Lanka':[7,81],'Suriname':[4,-56],'Taiwan':[24,121],'Tajikistan':[39,71],'Tanzania':[-6,35],'Thailand':[16,101],'Timor-Leste':[-9,126],'Tunisia':[34,9],'Turkey':[39,35],'Turkmenistan':[39,59],'Uganda':[1,32],'United Arab Emirates':[24,54],'United Kingdom':[54,-2],'United States':[39,-98],'Uruguay':[-33,-56],'Uzbekistan':[41,64],'Venezuela':[7,-66],'Vietnam':[14,108],'Yemen':[15,48],'Zambia':[-14,28],'Zimbabwe':[-19,30]};
let atlasApi=null;let atlasLoadPromise=null;let atlasVenom='all';let atlasContinent='all';let _ccCache=null;
function countryContinents(name){if(!_ccCache){_ccCache={};SNAKES.forEach(s=>{(s.countries||[]).forEach(c=>{const set=_ccCache[c]||(_ccCache[c]=new Set());(s.continents||[]).forEach(k=>set.add(k));});});}return _ccCache[name]||new Set();}
function loadAtlas(){if(atlasApi)return Promise.resolve(atlasApi);if(!atlasLoadPromise){const timeout=new Promise((_,rej)=>setTimeout(()=>rej(new Error('Atlas load timed out')),12000));atlasLoadPromise=Promise.race([import('./js/atlas.js?v=21').then(m=>m.initAtlas({$,esc,announce,flagImg,countryStats,selectCountry,COUNTRY_GEO,COUNTRY_CODES,SNAKES,venom:atlasVenom,continent:atlasContinent,onContinentChange:(c)=>{atlasContinent=c;renderCountryDir(($('countryDirSearch')||{}).value||'');}})).then(a=>{atlasApi=a;return a;}),timeout]).catch(e=>{atlasLoadPromise=null;throw e;});}return atlasLoadPromise;}
function atlasFocus(name){loadAtlas().then(a=>a.focusCountry(name)).catch(()=>{});}
function applyAtlasVenom(){if(atlasApi)atlasApi.setVenom(atlasVenom);}
function countryStats(name){const list=SNAKES.filter(s=>(s.countries||[]).includes(name));const isEnd=s=>['Critically Endangered','Endangered','Vulnerable'].includes(s.conservation);return{total:list.length,ven:list.filter(s=>s.rating>=3).length,mild:list.filter(s=>s.rating>=1&&s.rating<=2).length,non:list.filter(s=>s.rating===0).length,end:list.filter(isEnd).length};}
function selectCountry(name){const sel=$('countryFilter');if(!sel)return;sel.value=name;sel.dispatchEvent(new Event('change'));document.getElementById('explore').scrollIntoView?.({behavior:'smooth'});}
function buildAtlas(){const elx=$('map');if(!elx)return;if(window.__SM_EAGER_SECTIONS===true||!('IntersectionObserver' in window))renderCountryDir('');elx.innerHTML='<p class="map-loading" role="status">Loading the world map…</p>';
  // Self-hosted atlas (js/atlas.js): local Leaflet + Natural Earth GeoJSON —
  // no tile server, no API key, no CDN. Lazy-load when the section nears the
  // viewport so the map never blocks first paint; the country directory
  // renders immediately and works even if the map itself never loads.
  const onFail=()=>{const m=$('map');if(m&&!m.querySelector('.leaflet-container')){m.innerHTML='<p class="map-error" role="alert">The map could not load its local files. The country directory on the right still works. <button type="button" class="btn btn-outline" id="atlasRetry">Try again</button></p>';const b=$('atlasRetry');if(b)b.addEventListener('click',()=>{m.innerHTML='<p class="map-loading" role="status">Loading the world map…</p>';loadAtlas().catch(onFail);});}};
  if(!('IntersectionObserver' in window)){loadAtlas().catch(onFail);return;}
  const io=new IntersectionObserver((es)=>{if(es.some(e=>e.isIntersecting)){io.disconnect();renderCountryDir('');loadAtlas().catch(onFail);}}, {rootMargin:'400px'});io.observe(elx);}
function renderCountryDir(q){const list=$('countryDirList');if(!list)return;const query=(q||'').trim().toLowerCase();const rows=Object.keys(COUNTRY_GEO).map(n=>({n,...countryStats(n)})).filter(r=>r.total>0&&(!query||r.n.toLowerCase().includes(query))&&(atlasContinent==='all'||countryContinents(r.n).has(atlasContinent))).sort((a,b)=>b.total-a.total);list.replaceChildren();rows.forEach(r=>{const li=document.createElement('li');const b=document.createElement('button');b.type='button';b.className='country-dir-item';b.innerHTML=`${flagImg(r.n,'w20')} <span>${esc(r.n)}</span><b>${r.total}</b>`;b.addEventListener('click',()=>{selectCountry(r.n);atlasFocus(r.n);});li.append(b);list.append(li);});}
// --- Recently viewed ---
function getRecent(){return storeParse(LKEY('snake-menia-recent'),[]).filter(id=>SNAKES.some(s=>s.id===id)||(window.SnakeMeniaPagination&&window.SnakeMeniaPagination.getCachedRowById(id)));}
let lastRecentPush=0;
function recordRecent(id){let r=getRecent().filter(x=>x!==id);r.unshift(id);r=r.slice(0,10);storeSet(LKEY('snake-menia-recent'),JSON.stringify(r));renderRecent();syncRecentToCloud(r);}
function syncRecentToCloud(r){if(!Sync||!Sync.isConfigured()||!syncUserId)return;const now=Date.now();if(now-lastRecentPush<30000)return;lastRecentPush=now;try{var p=Sync.syncRecentlyViewed(syncUserId,r||getRecent());if(p&&typeof p.catch==='function')p.catch(function(){});}catch(e){/* local recents are the fallback */}}
function renderRecent(){const sec=$('recently'),row=$('recentRow');if(!sec||!row)return;const r=getRecent();sec.hidden=!r.length;row.replaceChildren();r.forEach(id=>{const s=SNAKES.find(x=>x.id===id)||(window.SnakeMeniaPagination&&window.SnakeMeniaPagination.getCachedRowById(id));if(!s)return;const b=document.createElement('button');b.type='button';b.className='recent-item';b.innerHTML=`${s.image?`<img src="${thumbUrl(s.image,330)}" alt="" loading="lazy">`:''}<span>${esc(s.name)}</span>`;b.addEventListener('click',()=>openDetail(s));row.append(b);});}
// --- Snake of the Day (deterministic by date) ---
function dailySnake(){const d=new Date();const key=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();return SNAKES[key%SNAKES.length];}
function renderDaily(){const card=$('dailyCard');if(!card)return;const s=dailySnake();card.replaceChildren();const info=el('div','daily-info');const date=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});info.append(el('span','detail-status','TODAY · '+date.toUpperCase()));info.append(el('h2','',s.name),el('p','scientific',s.scientific));info.insertAdjacentHTML('beforeend',ratingMarkup(s));info.append(el('p','detail-note',s.note));const b=el('button','btn btn-primary','Explore profile ↗');b.type='button';b.addEventListener('click',()=>openDetail(s));info.append(b);card.append(makePhoto(s),info);}
// --- Habitat explorer ---
const HABITAT_GROUPS=[
 {key:'forest',label:'Forests',desc:'Rainforests, woodlands & trees',test:s=>/forest|woodland|tree|arboreal|canopy/i.test((s.habitat||'')+' '+(s.region||''))},
 {key:'desert',label:'Deserts & dry lands',desc:'Arid, rocky & sandy places',test:s=>/desert|arid|dry|rocky|sand/i.test((s.habitat||'')+' '+(s.region||''))},
 {key:'wetland',label:'Wetlands & rivers',desc:'Marshes, rivers & lakes',test:s=>/wetland|marsh|river|lake|swamp|freshwater/i.test((s.habitat||'')+' '+(s.region||''))},
 {key:'ocean',label:'Oceans & seas',desc:'Sea snakes & sea kraits',test:s=>s.category==='Sea snake'||s.category==='Sea krait'||/ocean|sea|marine|coastal/i.test(s.habitat||'')},
 {key:'grass',label:'Grasslands & savannas',desc:'Open plains & fields',test:s=>/grass|savan|savanna|plain|field|meadow|steppe/i.test((s.habitat||'')+' '+(s.region||''))},
 {key:'mountain',label:'Mountains',desc:'Highlands & hills',test:s=>/mountain|highland|hill|alpine/i.test((s.habitat||'')+' '+(s.region||''))},
 {key:'urban',label:'Near people',desc:'Gardens, farms & cities',test:s=>/garden|urban|city|village|farm|agricultur|human/i.test((s.habitat||'')+' '+(s.region||''))},
 {key:'underground',label:'Underground',desc:'Burrowers & blind snakes',test:s=>/burrow|underground|soil|leaf litter|fossorial/i.test((s.habitat||'')+' '+(s.region||''))},
];
function buildHabitats(){const g=$('habitatGrid');if(!g)return;g.replaceChildren();HABITAT_GROUPS.forEach(h=>{const n=SNAKES.filter(h.test).length;const card=document.createElement('button');card.className='habitat-card';card.type='button';card.innerHTML=`<span class="collection-count">${n}</span><b>${esc(h.label)}</b><span>${esc(h.desc)}</span>`;card.addEventListener('click',()=>{$('search').value=h.key==='ocean'?'sea':h.label.toLowerCase().split(' ')[0];$('search').dispatchEvent(new Event('input'));document.getElementById('explore').scrollIntoView?.({behavior:'smooth'});});g.append(card);});}
// --- Taxonomy tree (family > genus > species) ---
function buildTaxonomyTree(){const root=$('treeRoot');if(!root)return;root.replaceChildren();const fams=[...new Set(SNAKES.map(s=>s.family))].sort();fams.forEach(f=>{const famList=SNAKES.filter(s=>s.family===f);const det=document.createElement('details');det.className='tree-family';const sum=document.createElement('summary');const genusCount=new Set(famList.map(s=>s.scientific.split(' ')[0])).size;sum.innerHTML=`<b>${esc(f)}</b><span>${famList.length} species · ${genusCount} ${genusCount===1?'genus':'genera'}</span>`;det.append(sum);const genera={};famList.forEach(s=>{const g=s.scientific.split(' ')[0];(genera[g]=genera[g]||[]).push(s);});Object.entries(genera).sort((a,b)=>b[1].length-a[1].length).forEach(([g,list])=>{const gdet=document.createElement('details');gdet.className='tree-genus';const gsum=document.createElement('summary');gsum.innerHTML=`<i>${esc(g)}</i><span>${list.length} species</span>`;gdet.append(gsum);const ul=document.createElement('ul');ul.className='tree-species';list.sort((a,b)=>a.name.localeCompare(b.name)).forEach(sp=>{const li=document.createElement('li');const b=document.createElement('button');b.type='button';b.className='tree-species-btn';b.textContent=sp.name;b.addEventListener('click',()=>openDetail(sp));li.append(b);ul.append(li);});gdet.append(ul);det.append(gdet);});root.append(det);});}
// --- Hash routing for species pages ---
window.addEventListener('hashchange',()=>{if(location.hash.includes('access_token=')){location.replace('auth.html'+location.hash);return;}const m=location.hash.match(/^#species\/([a-z0-9-]+)$/);if(m){const s=SNAKES.find(x=>x.slug===m[1]);if(s&&currentDetailId!==s.id)openDetail(s,true);else if(!s&&window.SnakeMeniaPagination)window.SnakeMeniaPagination.fetchSpeciesById(m[1]).then(r=>{if(r.ok&&currentDetailId!==r.species.id)openDetail(r.species,true);}).catch(()=>{});}else if(currentDetailId){closeDialogEl('detailDialog');}});
const DEFAULT_TITLE='Snake Mania Premium — 4,252 Snakes From Around the World';
$('closeDialog').addEventListener('click',()=>closeDialogEl('detailDialog'));$('detailDialog').addEventListener('close',()=>{if(location.hash.startsWith('#species/'))history.replaceState(null,'',location.pathname+location.search+'#explore');document.title=DEFAULT_TITLE;currentDetailId=null;announce('Species profile closed.');});const _cc=$('collectionChip');if(_cc)_cc.addEventListener('click',clearCollection);const _cds=$('countryDirSearch');if(_cds)_cds.addEventListener('input',()=>renderCountryDir(_cds.value));const _gs=$('genusSearch');if(_gs)_gs.addEventListener('input',()=>renderGenus(_gs.value));const _bb=$('bangladeshBtn');if(_bb)_bb.addEventListener('click',()=>{atlasFocus('Bangladesh');selectCountry('Bangladesh');});$('detailDialog').addEventListener('click',e=>{if(e.target===$('detailDialog'))closeDialogEl('detailDialog');});
let searchTimer=null,renderTimer=null;$('search').addEventListener('input',()=>{clearTimeout(renderTimer);renderTimer=setTimeout(()=>{state.limit=12;renderList();},250);clearTimeout(searchTimer);searchTimer=setTimeout(()=>renderSuggest($('search').value),150);});$('search').addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();const first=$('searchSuggest')?.querySelector('.suggest-item');if(first)first.focus();}else if(e.key==='Escape'){closeSuggest();}});document.addEventListener('click',e=>{if(!e.target.closest('.collection-toolbar'))closeSuggest();});['familyFilter','regionFilter','countryFilter','categoryFilter','typeFilter','sort'].forEach(id=>$(id).addEventListener('change',()=>{state.limit=12;renderList();}));document.querySelectorAll('.quick-filter').forEach(b=>b.addEventListener('click',()=>{if(!b.dataset.filter)return;setQuickFilter(b.dataset.filter);}));$('reset').addEventListener('click',()=>{$('search').value='';['familyFilter','regionFilter','countryFilter','categoryFilter','typeFilter'].forEach(id=>$(id).value='all');$('sort').value='high';$('countryFilter').dispatchEvent(new Event('change'));clearContinent();setQuickFilter('all');});const _chip=$('continentChip');if(_chip)_chip.addEventListener('click',clearContinent);$('more').addEventListener('click',()=>{renderList(true);});
$('menuToggle').addEventListener('click',()=>{const nav=$('mainNav'),open=nav.classList.toggle('open');$('menuToggle').setAttribute('aria-expanded',String(open));});document.querySelectorAll('.main-nav a').forEach(a=>a.addEventListener('click',()=>{$('mainNav').classList.remove('open');$('menuToggle').setAttribute('aria-expanded','false');}));
document.addEventListener('click',e=>{const a=e.target.closest?e.target.closest('a[href^="#"]'):null;if(!a)return;const hash=a.getAttribute('href');if(!hash||hash.length<2||hash.startsWith('#species/'))return;const target=document.getElementById(hash.slice(1));if(!target)return;e.preventDefault();buildAllLazySections();target.classList.add('visible');const nav=$('mainNav');if(nav)nav.classList.remove('open');const mt=$('menuToggle');if(mt)mt.setAttribute('aria-expanded','false');try{history.pushState(null,'',hash);}catch(err){}requestAnimationFrame(()=>{const dist=Math.abs(target.getBoundingClientRect().top);target.scrollIntoView({behavior:dist>2500?'instant':'smooth',block:'start'});});});
window.addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-window.innerHeight;const p=max>0?window.scrollY/max*100:0;$('scrollProgress').style.width=p+'%';},{passive:true});
setTotals(CHECKLIST_TOTALS[0]);
function doRandom(){const s=randomSnake();showSpotlight(s);openDetail(s);}
// Quiz mode toggle (V6.0, trusted sessions): Practice (local, always) vs
// Competitive (verified, server session). Injected here so index.html stays
// static. The note is re-rendered on sign-in/out via renderAuthArea, so it
// never claims verified play is available when it is not.
function renderQuizModeNote(){
  const note=$('quizModeNote');if(!note)return;
  if(quizMode==='competitive'){
    note.textContent=(Sync&&Sync.isConfigured()&&syncUserId)?'Competitive — questions come from the server and your score is verified.':'Competitive — verified submissions are unavailable until you sign in and Supabase is connected.';
  }else{
    note.textContent='Practice — not a verified result. No signup, works offline.';
  }
  const pb=$('quizModePractice'),cb=$('quizModeCompetitive');
  if(pb)pb.classList.toggle('active',quizMode==='practice');
  if(cb)cb.classList.toggle('active',quizMode==='competitive');
}
function initQuizMode(){
  const setup=document.querySelector('.quiz-setup');if(!setup)return;
  const row=document.createElement('div');row.className='quiz-mode-row';
  const pb=document.createElement('button');pb.type='button';pb.className='btn btn-outline quiz-mode-btn';pb.id='quizModePractice';pb.textContent='Practice';
  const cb=document.createElement('button');cb.type='button';cb.className='btn btn-outline quiz-mode-btn';cb.id='quizModeCompetitive';cb.textContent='Competitive · verified';
  const note=document.createElement('span');note.className='quiz-note';note.id='quizModeNote';
  row.append(pb,cb,note);
  setup.after(row);
  pb.addEventListener('click',()=>{quizMode='practice';renderQuizModeNote();});
  cb.addEventListener('click',()=>{quizMode='competitive';renderQuizModeNote();});
  renderQuizModeNote();
}
initQuizMode();
['quizHero'].forEach(id=>{const b=$(id);if(b)b.addEventListener('click',()=>startQuiz('mixed',false,quizMode));});$('closeQuiz').addEventListener('click',()=>{quiz.run++;closeDialogEl('quizDialog');});$('quizDialog').addEventListener('close',()=>{quiz.run++;});$('quizDialog').addEventListener('cancel',()=>{quiz.run++;});$('closeCompare').addEventListener('click',()=>closeDialogEl('compareDialog'));$('closeLightbox').addEventListener('click',()=>closeDialogEl('photoLightbox'));$('photoLightbox').addEventListener('click',e=>{if(e.target===$('photoLightbox'))closeDialogEl('photoLightbox');});$('compareGo').addEventListener('click',openCompare);$('compareClear').addEventListener('click',()=>{compareList.length=0;document.querySelectorAll('.compare-btn').forEach(b=>b.classList.remove('active'));updateCompareBar();});[['quizBeginner','beginner'],['quizStart','intermediate'],['quizExpert','expert']].forEach(([id,diff])=>{const b=$(id);if(b)b.addEventListener('click',()=>{setQuizDiffActive(id);startQuiz(diff,false,quizMode);});});const _qd=$('quizDaily');if(_qd)_qd.addEventListener('click',()=>{setQuizDiffActive('quizDaily');startQuiz('mixed',true,quizMode);});const _best=storeGet(LKEY('snake-menia-quiz-best'));if(_best&&$('quizBest'))$('quizBest').textContent='Best score: '+_best+'/5';renderQuizMeta();
['randomHero','randomBtn','randomSpot'].forEach(id=>{const b=$(id);if(b)b.addEventListener('click',doRandom);});
const favSpot=$('favSpot');if(favSpot)favSpot.addEventListener('click',()=>{setQuickFilter('fav');document.getElementById('explore').scrollIntoView?.({behavior:'smooth'});});

// --- Authentication (Phase C / V4.0) ---
// Header auth area + dialog. Works unconfigured (honest "not connected" state);
// never shows a fake signed-in state. Session restore uses restoreSession()
// (expired refresh token -> clean sign-out, no retry loop). The auth-state
// subscription is stored and unsubscribed on pagehide (fixes the old no-op cleanup).
const Auth=window.SnakeMeniaAuth||null;
let authSession=null,authRole=null,authUnsub=null,authMigrated=false;
function authInitial(name){const c=String(name||'?').trim().charAt(0).toUpperCase();return c||'?';}
function renderAuthArea(){
  const area=$('authArea');if(!area)return;
  if(typeof renderQuizModeNote==='function')renderQuizModeNote(); // quiz mode availability changed with sign-in state
  area.replaceChildren();
  const signinBtn=()=>{const b=el('button','btn btn-outline auth-signin-btn','Sign in');b.type='button';b.id='authSigninBtn';b.addEventListener('click',()=>openAuthDialog('signin'));return b;};
  if(!Auth||!Auth.isConfigured()||!authSession){area.append(signinBtn());return;}
  const user=authSession.user||{};
  const name=(user.user_metadata&&user.user_metadata.display_name)||user.email||'Member';
  const btn=el('button','auth-user-btn');btn.type='button';btn.setAttribute('aria-haspopup','true');btn.setAttribute('aria-expanded','false');
  btn.append(el('span','auth-avatar',authInitial(name)),el('span','',name));
  const menu=el('div','auth-menu');menu.hidden=true;
  menu.append(el('div','auth-menu-email',user.email||''));
  const dash=el('a','','📇 Dashboard');dash.href='dashboard.html';
  const comm=el('a','','👥 Community');comm.href='community.html';
  menu.append(dash,comm);
  if(authRole==='admin'){const adm=el('a','','🛡 Admin');adm.href='admin.html';menu.append(adm);}
  const out=el('button','','Sign out');out.type='button';
  out.addEventListener('click',async()=>{try{await Auth.signOut();}catch(e){}authSession=null;authRole=null;authMigrated=false;resetLocalSessionData();renderAuthArea();showToast('Signed out');});
  menu.append(out);
  btn.addEventListener('click',e=>{e.stopPropagation();const open=menu.hidden;menu.hidden=!open;btn.setAttribute('aria-expanded','false');});
  area.append(btn,menu);
}
function setAuthTab(name){
  document.querySelectorAll('#authDialog [data-auth-tab]').forEach(b=>{const on=b.dataset.authTab===name;b.classList.toggle('active',on);b.setAttribute('aria-selected',String(on));});
  $('authSigninForm').hidden=name!=='signin';
  $('authSignupForm').hidden=name!=='signup';
  $('authForgotForm').hidden=name!=='forgot';
  $('authCheckEmail').hidden=true;
}
function openAuthDialog(tab){
  const dlg=$('authDialog');if(!dlg)return;
  if(!Auth||!Auth.isConfigured()){$('authUnconfigured').hidden=false;$('authForms').hidden=true;}
  else{$('authUnconfigured').hidden=true;$('authForms').hidden=false;setAuthTab(tab||'signin');}
  showDialog('authDialog');
}
function authErr(id,msg){const e=$(id);if(!e)return;e.textContent=msg||'';e.hidden=!msg;}
async function migrateGuestData(){
  if(authMigrated||!authSession||!Auth)return;
  authMigrated=true;
  syncUserId=authSession.user.id;
  let favN=0,colN=0;
  if(Sync&&Sync.isConfigured()){
    // Two-way merge (union, no duplicates, cloud wins on conflict) for every
    // entity, written back to BOTH the cloud and the per-user namespaced
    // local key. The legacy guest keys are then removed so a different
    // account signing in later never inherits this guest data.
    try{
      const r=await Sync.mergeFavourites(syncUserId,[...favs]);
      if(r.ok){favs.clear();(r.ids||[]).forEach(id=>favs.add(id));saveFavs();favN=(r.ids||[]).length;}
    }catch(e){/* local favourites stay */}
    try{
      const cols=storeParse('snake-menia-collections',[]);
      const r2=await Sync.syncCollections(syncUserId,cols);
      if(r2.ok){storeSet(LKEY('snake-menia-collections'),JSON.stringify(r2.collections));colN=r2.collections.length;}
    }catch(e){/* local collections stay */}
    try{
      const hist=storeParse('snake-menia-quiz-history',[]);
      const st=storeParse('snake-menia-quiz-stats',{totalQ:0,correctQ:0,cobraCorrect:0,days:[],badges:[]});
      const r3=await Sync.syncQuizPrefs(syncUserId,hist,st);
      if(r3.ok){storeSet(LKEY('snake-menia-quiz-history'),JSON.stringify(r3.history));storeSet(LKEY('snake-menia-quiz-stats'),JSON.stringify(r3.stats));}
    }catch(e){/* local quiz data stays */}
    try{
      const rec=storeParse('snake-menia-recent',[]);
      const r4=await Sync.syncRecentlyViewed(syncUserId,rec);
      if(r4.ok)storeSet(LKEY('snake-menia-recent'),JSON.stringify(r4.ids));
    }catch(e){/* local recents stay */}
    try{
      const explored=[...new Set([...getRecent(),...favs])];
      await Sync.syncLearningProgress(syncUserId,explored);
    }catch(e){/* learning progress stays local */}
    try{
      ['snake-menia-favs','snake-menia-collections','snake-menia-quiz-history','snake-menia-quiz-stats','snake-menia-recent'].forEach(k=>{try{localStorage.removeItem(k);}catch(e){}});
    }catch(e){/* guest keys stay; the next sign-in merges them again */}
    // Defer the grid re-render until the live outcome is known: this runs
    // concurrently with initLiveContent(), and a bare render() here flashed
    // the curated 326 before renderDb settled on 4,252 (2026-12-07).
    // _liveReady is the boot's initLiveContent() promise; if it already
    // settled this fires on the next microtask. renderList() is DB-aware:
    // it re-renders the DB page when DB mode won, the curated set when the
    // fallback won — never the curated set while the DB is still loading.
    // (A global render() guard was tried first and reverted: it blocked
    // user-initiated renders while a hung DB probe never settled.)
    Promise.resolve(_liveReady).then(()=>renderList(),()=>renderList());
    renderRecent();renderQuizMeta();
    const bestEl=$('quizBest');if(bestEl){const bk=LKEY('snake-menia-quiz-best');const b=storeGet(bk);if(b)bestEl.textContent='Best score: '+b+'/5';}
  }else{
    try{const r=await Auth.migrateGuestFavourites([...favs]);favN=r.migrated||0;}catch(e){/* local favourites stay */}
    try{const cols=storeParse('snake-menia-collections',[]);const r2=await Auth.migrateGuestCollections(cols);colN=r2.migrated||0;}catch(e){/* local collections stay */}
  }
  if(favN>0||colN>0){
    const parts=[];
    if(favN>0)parts.push(favN+' favourite'+(favN>1?'s':''));
    if(colN>0)parts.push(colN+' collection'+(colN>1?'s':''));
    showToast(parts.join(' and ')+' synced to your account');
  }
}
function resetLocalSessionData(){
  // Sign-out / account switch: drop the in-memory account state and reload
  // the guest browser keys, so the next user never sees this account's data.
  syncUserId=null;
  reloadFavsFromStorage();
  // Defer the grid re-render until the live outcome is known: supabase-js
  // fires INITIAL_SESSION(null) on subscribe, which runs this while
  // initLiveContent()'s DB probe is still in flight — a bare render() here
  // flashed the curated 326 before renderDb settled on 4,252 (2026-12-07,
  // proven in a real-browser repro with a stack trace; the jsdom suite
  // mocked onAuthChange as a no-op, so it never saw this path). renderList()
  // is DB-aware: it re-renders the DB page when DB mode won, the curated
  // set when the fallback won — never the curated set while the DB is still
  // loading. _liveReady is the boot's initLiveContent() promise; if it
  // already settled (e.g. a real sign-out click) this fires on the next
  // microtask. Same deferral as migrateGuestData (round 2).
  Promise.resolve(_liveReady).then(()=>renderList(),()=>renderList());
  renderRecent();renderQuizMeta();
}
async function initAuth(){
  const area=$('authArea');if(!area)return;
  // Hide the Google button while the Google provider is disabled in
  // Supabase (otherwise it dead-ends on a raw "provider is not enabled"
  // error page). Email sign-in is unaffected.
  if(Auth&&Auth.applyGoogleSignInVisibility)Auth.applyGoogleSignInVisibility();
  $('closeAuth').addEventListener('click',()=>closeDialogEl('authDialog'));
  $('authDialog').addEventListener('click',e=>{if(e.target===$('authDialog'))closeDialogEl('authDialog');});
  document.querySelectorAll('#authDialog [data-auth-tab]').forEach(b=>b.addEventListener('click',()=>setAuthTab(b.dataset.authTab)));
  document.querySelectorAll('#authDialog [data-show-pw]').forEach(b=>b.addEventListener('click',()=>{const inp=$(b.dataset.showPw);if(!inp)return;inp.type=inp.type==='password'?'text':'password';b.textContent=inp.type==='password'?'Show':'Hide';}));
  document.addEventListener('click',e=>{const menu=document.querySelector('#authArea .auth-menu');if(menu&&!e.target.closest('#authArea')){menu.hidden=true;const b=document.querySelector('#authArea .auth-user-btn');if(b)b.setAttribute('aria-expanded','false');}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){const menu=document.querySelector('#authArea .auth-menu');if(menu){menu.hidden=true;const b=document.querySelector('#authArea .auth-user-btn');if(b)b.setAttribute('aria-expanded','false');}}});
  const needConfigured=()=>{if(!Auth||!Auth.isConfigured()){return true;}return false;};
  $('authSigninForm').addEventListener('submit',async e=>{
    e.preventDefault();
    if(needConfigured()){authErr('authSigninError','Account features are not connected yet.');return;}
    const email=$('authSigninEmail').value.trim(),pw=$('authSigninPassword').value;
    if(!email||pw.length<8){authErr('authSigninError','Enter your email and a password of at least 8 characters.');return;}
    authErr('authSigninError','');
    try{const res=await Auth.signIn(email,pw);if(res.error){authErr('authSigninError',res.error.message||'Sign-in failed.');return;}closeDialogEl('authDialog');showToast('Signed in — welcome back!');}
    catch(ex){authErr('authSigninError',(ex&&ex.message)||'Sign-in failed.');}
  });
  $('authSignupForm').addEventListener('submit',async e=>{
    e.preventDefault();
    if(needConfigured()){authErr('authSignupError','Account features are not connected yet.');return;}
    const name=$('authSignupName').value.trim(),email=$('authSignupEmail').value.trim(),pw=$('authSignupPassword').value;
    if(!email||pw.length<8){authErr('authSignupError','Enter an email and a password of at least 8 characters.');return;}
    authErr('authSignupError','');
    try{const res=await Auth.signUp(email,pw,name);if(res.error){authErr('authSignupError',res.error.message||'Could not create the account.');return;}
      $('authSignupForm').hidden=true;$('authCheckEmail').hidden=false;
      $('authCheckEmailText').textContent='Check your email — we sent a verification link to '+email+'. Open it to finish creating your account.';}
    catch(ex){authErr('authSignupError',(ex&&ex.message)||'Could not create the account.');}
  });
  $('authForgotForm').addEventListener('submit',async e=>{
    e.preventDefault();
    if(needConfigured()){authErr('authForgotError','Account features are not connected yet.');return;}
    const email=$('authForgotEmail').value.trim();
    if(!email){authErr('authForgotError','Enter your email address.');return;}
    authErr('authForgotError','');
    try{const res=await Auth.resetPassword(email);if(res.error){authErr('authForgotError',res.error.message||'Could not send the reset link.');return;}
      $('authForgotForm').hidden=true;$('authCheckEmail').hidden=false;
      $('authCheckEmailText').textContent='If an account exists for '+email+', a password-reset link is on its way.';}
    catch(ex){authErr('authForgotError',(ex&&ex.message)||'Could not send the reset link.');}
  });
  $('authGoogleBtn').addEventListener('click',async ()=>{
    if(needConfigured()){authErr('authGoogleError','Account features are not connected yet.');return;}
    authErr('authGoogleError','');
    try{const res=await Auth.signInWithGoogle();if(res.error)authErr('authGoogleError',res.error.message||'Google sign-in is not available. The Google provider may not be enabled in Supabase.');}
    catch(ex){authErr('authGoogleError',(ex&&ex.message)||'Google sign-in is not available.');}
  });
  renderAuthArea();
  if(!Auth||!Auth.isConfigured())return;
  const restored=await Auth.restoreSession();
  if(restored.expired)showToast('Your session expired — please sign in again');
  if(restored.session){
    authSession=restored.session;
    try{const r=await Auth.getUserRole(authSession.user.id);authRole=r.role;}catch(e){authRole=null;}
    renderAuthArea();
    migrateGuestData();
  }
  // Subscribe to auth changes (sign-in/out, token refresh, other tabs).
  authUnsub=Auth.onAuthChange(async session=>{
    const wasSignedIn=!!authSession;
    authSession=session||null;
    if(session){
      try{const r=await Auth.getUserRole(session.user.id);authRole=r.role;}catch(e){authRole=null;}
      if(!wasSignedIn)migrateGuestData();
    }else{authRole=null;authMigrated=false;resetLocalSessionData();}
    renderAuthArea();
  });
  window.addEventListener('pagehide',()=>{if(authUnsub){authUnsub();authUnsub=null;}});
}
// --- PWA: service worker, install prompt, network status ---
if('serviceWorker' in navigator&&(location.protocol==='http:'||location.protocol==='https:')){
  window.addEventListener('load',()=>{
    // A controller exists only when a previous worker already controls this
    // page (a real update). On first install there is no controller yet, and
    // the claim() in sw.js activate would otherwise reload the page once
    // for no reason — so only reload when a previous controller existed.
    const hadController=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(reg=>{
      // Show a persistent "new version" banner with a Refresh button. The
      // button posts SKIP_WAITING to the waiting worker; the controllerchange
      // listener below then reloads exactly once.
      function promptUpdate(worker){
        if(!worker)return;const t=$('toast');if(!t)return;
        clearTimeout(toastTimer);t.replaceChildren();t.classList.add('update-available');
        const span=document.createElement('span');span.textContent='A new version is available — ';
        const btn=document.createElement('button');btn.type='button';btn.className='toast-btn';btn.textContent='Refresh';
        btn.addEventListener('click',()=>{worker.postMessage({type:'SKIP_WAITING'});});
        t.append(span,btn);t.hidden=false;t.classList.add('show');
      }
      if(reg.waiting)promptUpdate(reg.waiting);
      reg.addEventListener('updatefound',()=>{const nw=reg.installing;if(!nw)return;nw.addEventListener('statechange',()=>{if(nw.state==='installed'&&navigator.serviceWorker.controller)promptUpdate(nw);});});
      let refreshing=false;
      navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!hadController||refreshing)return;refreshing=true;window.location.reload();});
    }).catch(()=>{/* PWA is optional — the site works without it */});
  });
}
let deferredPrompt=null;
const _isStandalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();if(_isStandalone)return;deferredPrompt=e;const b=$('installBtn');if(b)b.hidden=false;});
window.addEventListener('appinstalled',()=>{deferredPrompt=null;const b=$('installBtn');if(b)b.hidden=true;});
if(_isStandalone){const _ib0=$('installBtn');if(_ib0)_ib0.hidden=true;}
const _ib=$('installBtn');if(_ib)_ib.addEventListener('click',async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;_ib.hidden=true;});
function updateNet(){const elx=$('netStatus');if(!elx)return;const on=navigator.onLine||dbBrowse||liveSpeciesOn;elx.textContent=on?'● Online':'● Offline';elx.classList.toggle('online',on);elx.classList.toggle('offline',!on);elx.title=on?'Online':'Offline — some features need internet';}
window.addEventListener('online',()=>{updateNet();showToast('Back online');});
window.addEventListener('offline',()=>{updateNet();showToast('You are offline — saved pages still work');});
updateNet();
// --- Lazy below-fold sections (homepage perf) ---
// The builders below used to run synchronously at load, creating ~1,600
// DOM nodes (the taxonomy tree alone is 1,259) before first paint. Each
// section now builds the first time it nears the viewport (600px
// rootMargin, so it is ready before the user arrives). Builders always read
// the live SNAKES array and current state, so a section built late still
// shows current data. The atlas keeps its own eager placeholder + lazy
// Leaflet load (buildAtlas), and Recently Viewed stays eager (cheap, and
// hidden when empty). Test harnesses that cannot scroll (jsdom: its
// IntersectionObserver stub never fires) set
// window.__SM_EAGER_SECTIONS before loading script.js to build everything
// eagerly, preserving the pre-lazy DOM for unit tests.
const LAZY_SECTIONS=[
 {id:'taxonomy-tree',build:()=>buildTaxonomyTree()},
 {id:'taxonomy',build:()=>buildTaxonomy()},
 {id:'daily',build:()=>renderDaily()},
 {id:'spotlight',build:()=>{const c=$('spotlightCard');if(c&&!c.querySelector('h3'))showSpotlight(randomSnake());}},
];
const lazyBuilt=new Set();
function buildLazySection(entry){if(lazyBuilt.has(entry.id))return;lazyBuilt.add(entry.id);entry.build();const el=document.getElementById(entry.id);if(el)el.setAttribute('data-built','true');}
function buildAllLazySections(){LAZY_SECTIONS.forEach(buildLazySection);}
function rebuildBuiltLazySections(){buildRegions();buildCollections();buildHabitats();LAZY_SECTIONS.forEach(e=>{if(lazyBuilt.has(e.id))e.build();});}
function lazySectionBuilt(id){return lazyBuilt.has(id);}
function initLazySections(){
  if(window.__SM_EAGER_SECTIONS===true||!('IntersectionObserver' in window)){buildAllLazySections();return;}
  const io=new IntersectionObserver(entries=>{entries.forEach(en=>{if(!en.isIntersecting)return;const entry=LAZY_SECTIONS.find(x=>x.id===en.target.id);if(!entry)return;io.unobserve(en.target);buildLazySection(entry);});},{rootMargin:'600px'});
  LAZY_SECTIONS.forEach(entry=>{const el=document.getElementById(entry.id);if(el)io.observe(el);});
}
// Apply a fresh cached live set synchronously (before first paint) when one
// exists — no network wait. initLiveContent() revalidates it in background.
if(Sync&&Sync.isConfigured()){try{const cached=Sync.getCachedSpecies();if(cached&&cached.length>=300&&cached.every(s=>s&&s.id&&s.name&&s.scientific)){SNAKES.splice(0,SNAKES.length,...cached);liveSpeciesOn=true;}}catch(e){}}
const _liveReady=initLiveContent();
buildRegions();buildCollections();buildHabitats();initLazySections();buildAtlas();renderRecent();document.querySelectorAll('.atlas-filter').forEach(b=>b.addEventListener('click',()=>{atlasVenom=b.dataset.venom;document.querySelectorAll('.atlas-filter').forEach(x=>x.classList.toggle('active',x===b));applyAtlasVenom();}));
fillSelect('familyFilter',SNAKES.map(s=>s.family));fillSelect('regionFilter',SNAKES.map(s=>s.region));fillSelect('categoryFilter',SNAKES.map(s=>s.category));fillSelect('countryFilter',SNAKES.flatMap(s=>s.countries||[]));buildCountryDropdown();animateStats();setupReveal();
if(Sync&&Sync.isConfigured()){
  // The live database may still load: the counters already show the real
  // checklist numbers (painted at boot), never the 326 fallback first.
  // initLiveContent renders the DB grid or the live whole-set; only if
  // both fail do we paint the local set as a genuine offline fallback and
  // drop the counters to the curated set to match.
  setTotals(CHECKLIST_TOTALS[0]);
  const _renderIfEmpty=()=>{_liveSettled=true;if(!$('grid')||!$('grid').children.length){setTotals(SNAKES.length);animateStats();renderInitial();}};
  // Bound the wait: on a hung/unreachable database the probe can take ~30 s
  // to fail (a proxy holding the connection), and the page must not sit on
  // an empty grid that long — that also broke the e2e suite's 30 s card
  // waits once the early bare render() was removed. After 8 s with no live
  // outcome, paint the genuine offline fallback; if the probe later
  // succeeds, renderDb still replaces it (its token bump cancels the
  // fallback's pending chunks). On a working connection the probe resolves
  // in ~1 s, so this never fires and the loading state is never replaced
  // by the 326 fallback.
  const _liveTimeout=new Promise((resolve)=>setTimeout(resolve,8000));
  Promise.race([Promise.resolve(_liveReady),_liveTimeout]).then(_renderIfEmpty,_renderIfEmpty);
}else{
  setTotals(SNAKES.length);renderInitial();
}
initAuth();
// Auth links (password recovery / email verification) carry tokens in the hash.
// They must reach auth.html BEFORE the species router ever sees the hash.
if(location.hash.includes('access_token=')){location.replace('auth.html'+location.hash);}else{const _hm=location.hash.match(/^#species\/([a-z0-9-]+)$/);if(_hm){const _s=SNAKES.find(x=>x.slug===_hm[1]);if(_s)openDetail(_s,true);else if(window.SnakeMeniaPagination)window.SnakeMeniaPagination.fetchSpeciesById(_hm[1]).then(r=>{if(r.ok)openDetail(r.species,true);}).catch(()=>{});}}
