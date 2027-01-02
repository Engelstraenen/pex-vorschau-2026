(() => {
const {PROPERTIES,I18N}=window.KOTINOS_DATA,K=window.KOTINOS;
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
if(document.body.dataset.page!=='properties.html')return;
let filter=params.get('type');
if(!['all','villa','apartment'].includes(filter))filter='all';
let current=null;
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x;};
function specs(p,l){
 if(l!=='el')return p.beds+' · '+p.area;
 return (p.beds+' · '+p.area).replaceAll('Private Pool','Ιδιωτική πισίνα').replaceAll('Pool','Πισίνα').replaceAll('Bed','Υπν.').replaceAll('Bath','Μπ.');
}
function fill(p){
 current=p;const l=K.lang;
 $('dlgImg').src=p.img;$('dlgImg').alt=p.title[l];
 $('dlgMls').textContent=p.mls+' · '+p.status[l]+' · '+(p.zone==='outside'?K.t('outside'):p.loc[l]);
 $('dlgTitle').textContent=p.title[l];$('dlgPrice').textContent=p.price;
 $('dlgSpecs').textContent=specs(p,l);
 $('dlgBook').href='contact.html?mls='+encodeURIComponent(p.mls);
 $('dlgMap').hidden=p.zone==='outside';
 $('dlgMap').href='coast.html?zone='+encodeURIComponent(p.zone);
 $('dlgOutside').hidden=p.zone!=='outside';
}
function open(p){fill(p);if(!$('propDialog').open)$('propDialog').showModal();}
function render(){
 const l=K.lang,list=$('propertyList');list.replaceChildren();
 document.querySelectorAll('.filter').forEach(b=>{const on=b.dataset.filter===filter;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
 PROPERTIES.filter(p=>filter==='all'||p.type===filter).forEach((p,i)=>{
   const a=el('article','property-row');a.dataset.mls=p.mls;a.dataset.type=p.type;
   const photo=el('button','property-photo');photo.type='button';photo.setAttribute('aria-label',K.t('view_details')+' — '+p.title[l]);
   const im=el('img');im.src=p.img;im.alt=p.title[l];im.loading=i<2?'eager':'lazy';photo.append(im);
   photo.append(el('span','property-status',p.status[l]));
   photo.addEventListener('click',()=>open(p));
   const info=el('div','property-copy');
   info.append(el('span','small',p.mls+' / '+(p.zone==='outside'?K.t('outside'):p.loc[l])));
   info.append(el('h2','',p.title[l]),el('div','property-price',p.price),el('p','property-specs',specs(p,l)));
   const actions=el('div','d-actions');
   const b=el('button','btn btn-solid',K.t('view_details'));b.type='button';b.addEventListener('click',()=>open(p));
   actions.append(b);info.append(actions);a.append(photo,info);list.append(a);
 });
 if(current)fill(current);
}
document.querySelectorAll('.filter').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;render();}));
$('dlgClose').addEventListener('click',()=>$('propDialog').close());
$('propDialog').addEventListener('click',e=>{if(e.target===$('propDialog'))$('propDialog').close();});
document.addEventListener('kotinos:lang',render);
render();
const initial=PROPERTIES.find(p=>p.mls===params.get('mls'));
if(initial)open(initial);
})();
