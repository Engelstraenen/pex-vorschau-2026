(() => {
const {PROPERTIES,I18N}=window.KOTINOS_DATA;
const D={"n_home": ["Home", "Αρχική"], "n_properties": ["Properties", "Ακίνητα"], "n_coast": ["Coast 3D", "Ακτή 3D"], "n_about": ["About", "Σχετικά"], "n_contact": ["Contact", "Επικοινωνία"], "outside": ["Larnaca, outside the map", "Λάρνακα, εκτός χάρτη"], "cape_sub": ["Southeast Cyprus headland", "Ακρωτήριο νοτιοανατολικής Κύπρου"], "natural": ["Coastal landscape · no mapped listing", "Παράκτιο τοπίο · χωρίς ακίνητο στον χάρτη"], "outside_map": ["Larnaca, outside the map →", "Λάρνακα, εκτός χάρτη →"], "pause": ["Pause", "Παύση"], "play": ["Play", "Αναπαραγωγή"], "sound": ["Sound On", "Ήχος"], "mute": ["Mute", "Σίγαση"], "view_details": ["View details", "Λεπτομέρειες"], "all": ["All", "Όλα"], "villas": ["Villas", "Βίλες"], "apts": ["Apartments", "Διαμερίσματα"], "legal": ["Legal", "Νομικά"], "close": ["Close", "Κλείσιμο"], "image_note": ["Mood imagery and architectural illustrations", "Εικόνες ατμόσφαιρας και αρχιτεκτονικές απεικονίσεις"], "all_props": ["All properties →", "Όλα τα ακίνητα →"], "full_coast": ["Full-screen coast →", "Ακτή σε πλήρη οθόνη →"], "properties": ["Properties", "Ακίνητα"], "about_title": ["Rooted on the east coast", "Ρίζες στην ανατολική ακτή"], "since": ["Since 2006 · Paralimni, Cyprus", "Από το 2006 · Παραλίμνι, Κύπρος"], "director": ["Director", "Διευθυντής"], "address": ["Office", "Γραφείο"], "register": ["Register", "Μητρώο"], "licence": ["Licence", "Άδεια"], "name_title": ["The olive wreath", "Το στεφάνι της ελιάς"], "name_text": ["Kotinos: the olive wreath of ancient Olympic winners.", "Κότινος: το στεφάνι ελιάς των νικητών των αρχαίων Ολυμπιακών Αγώνων."], "sv1": ["Resale & off-plan villas", "Βίλες μεταπώλησης και υπό ανέγερση"], "sv2": ["Apartments", "Διαμερίσματα"], "sv3": ["Rentals", "Ενοικιάσεις"], "sv4": ["Buying assistance & permanent residency information", "Βοήθεια αγοράς και πληροφορίες μόνιμης διαμονής"], "watch": ["Watch the film ↓", "Δείτε την ταινία ↓"], "process": ["From enquiry to home", "Από την αναζήτηση στο σπίτι"], "p1": ["Enquiry", "Ερώτηση"], "p2": ["Viewing & selection", "Επίσκεψη και επιλογή"], "p3": ["Contract", "Συμβόλαιο"], "p4": ["After purchase", "Μετά την αγορά"], "explore_props": ["Explore properties", "Ανακαλύψτε τα ακίνητα"], "office_alt": ["Kotinos office", "Γραφείο Kotinos"], "director_name": ["Yiannos Papadopoulos", "Γιάννος Παπαδόπουλος"], "demo_note": ["Demo form — nothing is sent or stored.", "Δοκιμαστική φόρμα — τίποτα δεν αποστέλλεται ή αποθηκεύεται."], "phone": ["Call", "Κλήση"], "visit": ["Visit", "Επίσκεψη"], "legal_title": ["Legal & privacy", "Νομικά και απόρρητο"], "privacy": ["Privacy", "Απόρρητο"], "privacy_t": ["This preview does not transmit or store form entries. Your language choice is saved in your browser.", "Αυτή η προεπισκόπηση δεν μεταδίδει ούτε αποθηκεύει τα στοιχεία της φόρμας. Η επιλογή γλώσσας αποθηκεύεται στο πρόγραμμα περιήγησής σας."], "prop_info": ["Property information", "Πληροφορίες ακινήτων"], "prop_info_t": ["Prices, areas and availability may change. Please confirm with the office.", "Οι τιμές, τα εμβαδά και η διαθεσιμότητα ενδέχεται να αλλάξουν. Επιβεβαιώστε τα στοιχεία με το γραφείο."], "images": ["Images and map", "Εικόνες και χάρτης"], "images_t": ["Some images are illustrative mood images or architectural visualisations. Relief based on AWS Open Terrain elevation data.", "Ορισμένες εικόνες είναι ενδεικτικές ή αρχιτεκτονικές απεικονίσεις. Το ανάγλυφο βασίζεται σε υψομετρικά δεδομένα AWS Open Terrain."], "preview": ["Design preview", "Προεπισκόπηση σχεδιασμού"], "preview_t": ["Private design preview by PROJEKT EX (projektex.de). Excluded from search engines.", "Ιδιωτική προεπισκόπηση σχεδιασμού από την PROJEKT EX (projektex.de). Εξαιρείται από τις μηχανές αναζήτησης."]};
const KEY='kotinos-relaunch-lang';
let lang='en';
try {
 const q=new URLSearchParams(location.search).get('lang');
 const saved=localStorage.getItem(KEY);
 if(q==='en'||q==='el'){lang=q;localStorage.setItem(KEY,q);}
 else if(saved==='en'||saved==='el')lang=saved;
} catch(e) {}
const t=k=>D[k]?D[k][lang==='el'?1:0]:k;
const $=id=>document.getElementById(id);
let mapZone='overview';
const zoneMls={overview:0,kapparis:2,pernera:3,ayianapa:0};
function renderMap(z){
 if(z!==undefined)mapZone=z;
 if(!$('rZone'))return;
 document.querySelectorAll('.zone-tab').forEach(b=>{const on=b.dataset.zone===mapZone;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
 const btn=$('rOpen');
 if(mapZone==='capegreco'){
   $('rZone').textContent='34.962° N · 34.081° E';
   $('rTitle').textContent=lang==='el'?'Κάβο Γκρέκο':'Cape Greco';
   $('rPrice').textContent=t('natural');
   btn.hidden=true;
 }else{
   const p=PROPERTIES[zoneMls[mapZone]??0];
   $('rZone').textContent=p.loc[lang]+' · '+p.mls;
   $('rTitle').textContent=p.title[lang];
   $('rPrice').textContent=p.price;
   btn.hidden=false;
 }
}
function translate(){
 document.documentElement.lang=lang;
 document.querySelectorAll('[data-i18n]').forEach(el=>{const v=I18N[lang][el.dataset.i18n];if(v)el.textContent=v;});
 document.querySelectorAll('[data-i18n-ph]').forEach(el=>{const v=I18N[lang][el.dataset.i18nPh];if(v){el.placeholder=v;el.setAttribute('aria-label',v);}});
 document.querySelectorAll('[data-k]').forEach(el=>{if(D[el.dataset.k])el.textContent=t(el.dataset.k);});
 document.querySelectorAll('[data-alt-k]').forEach(el=>el.alt=t(el.dataset.altK));
 document.querySelectorAll('.lang-switch button').forEach(b=>{b.classList.toggle('active',b.dataset.lang===lang);b.setAttribute('aria-pressed',String(b.dataset.lang===lang));});
 updateVideo();
 renderMap();
}
const K=window.KOTINOS={get lang(){return lang;},t,renderMap,zoneMls};
document.querySelectorAll('.lang-switch button').forEach(b=>b.addEventListener('click',()=>{
 lang=b.dataset.lang;
 try{localStorage.setItem(KEY,lang);}catch(e){}
 const u=new URL(location.href);
 if(u.searchParams.has('lang')){u.searchParams.delete('lang');history.replaceState(null,'',u);}
 translate();
 document.dispatchEvent(new CustomEvent('kotinos:lang',{detail:lang}));
 if(window.KOTINOS_3D)window.KOTINOS_3D.setLang(lang);
}));
const hdr=document.querySelector('.site-header');
const sub=document.body.classList.contains('sub');
function scrollHeader(){hdr.classList.toggle('scrolled',sub||window.scrollY>40);}
addEventListener('scroll',scrollHeader,{passive:true});scrollHeader();
const burger=$('burger'),nav=$('nav');
function menu(open){nav.classList.toggle('open',open);burger.setAttribute('aria-expanded',String(open));}
burger.addEventListener('click',()=>menu(!nav.classList.contains('open')));
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>menu(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu(false);}});
document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!hdr.contains(e.target))menu(false);});
const vid=$('reelVideo'),bp=$('vidPlay'),bm=$('vidMute');
function updateVideo(){if(!vid)return;bp.textContent=t(vid.paused?'play':'pause');bm.textContent=t(vid.muted?'sound':'mute');}
if(vid){
 bp.addEventListener('click',()=>{if(vid.paused){vid.play().catch(()=>{});}else vid.pause();updateVideo();});
 bm.addEventListener('click',()=>{vid.muted=!vid.muted;updateVideo();});
 ['play','pause'].forEach(ev=>vid.addEventListener(ev,updateVideo));
}
const form=$('viewForm'),sel=$('formMls'),msg=$('formMsg');
if(form){
 const q=new URLSearchParams(location.search).get('mls');
 if(q&&[...sel.options].some(o=>o.value===q))sel.value=q;
 form.addEventListener('submit',e=>{e.preventDefault();msg.textContent=I18N[lang]['form.ok'];form.reset();});
}
// On coast page use the same 3D controls.
if(document.body.dataset.page==='coast.html'){
 let ready=false;
 const applyZone=z=>{mapZone=z;if(window.KOTINOS_3D)window.KOTINOS_3D.setZone(z,true);renderMap(z);};
 document.querySelectorAll('.zone-tab').forEach(b=>b.addEventListener('click',()=>applyZone(b.dataset.zone)));
 document.querySelectorAll('.light-btn').forEach(b=>b.addEventListener('click',()=>{
   document.querySelectorAll('.light-btn').forEach(x=>x.classList.toggle('active',x===b));
   if(window.KOTINOS_3D)window.KOTINOS_3D.setLight(b.dataset.light);
 }));
 $('rOpen').addEventListener('click',()=>{
   if(mapZone==='capegreco')return;
   const p=PROPERTIES[zoneMls[mapZone]??0];
   location.href='properties.html?mls='+encodeURIComponent(p.mls);
 });
 K.coastReady=()=>{const z=new URLSearchParams(location.search).get('zone');if(z&&['overview','kapparis','pernera','ayianapa','capegreco'].includes(z))applyZone(z);};
}
translate();
document.dispatchEvent(new Event('kotinos:init'));
})();
