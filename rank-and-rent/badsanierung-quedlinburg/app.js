(function(){
  var cfg=document.querySelector('[data-configurator]');if(!cfg)return;
  var form=cfg.querySelector('form'),steps=[].slice.call(cfg.querySelectorAll('.fstep'));
  var bar=cfg.querySelector('.progress span'),label=cfg.querySelector('[data-step-label]');
  var back=cfg.querySelector('[data-back]'),submit=cfg.querySelector('[data-submit]');
  var err=cfg.querySelector('.err'),result=cfg.querySelector('.result'),labels=JSON.parse(cfg.getAttribute('data-labels')||'{}');
  var chips=cfg.querySelector('[data-chips]'),hint=cfg.querySelector('[data-tap-hint]'),nav=cfg.querySelector('.cfg-nav');
  var DELAY=120,i=0,q=0,timer=null,pending=-1;
  /* Screens: step 1 = one screen, step 2 = one screen per question, step 3 = contact details. */
  var screens=[];
  steps.forEach(function(st,si){var qs=[].slice.call(st.querySelectorAll('.q'));
    if(qs.length){qs.forEach(function(qq,qi){screens.push({s:si,q:qi,el:qq})})}else{screens.push({s:si,q:0,el:st})}});
  function cur(){for(var k=0;k<screens.length;k++){if(screens[k].s===i&&screens[k].q===q)return k}return 0}
  function renderChips(){if(!chips)return;chips.innerHTML='';var n=0;
    [].slice.call(form.querySelectorAll('input[type=radio]:checked')).forEach(function(inp){
      var li=document.createElement('li'),b=document.createElement('button'),sm=document.createElement('small'),pen=document.createElement('span');
      b.type='button';b.className='chip';b.setAttribute('data-chip',inp.name);b.title=cfg.getAttribute('data-edit')||'';
      sm.textContent=(labels[inp.name]||'')+':';b.appendChild(sm);b.appendChild(document.createTextNode(' '+inp.value));
      pen.className='pen';pen.setAttribute('aria-hidden','true');pen.textContent='\u270e';b.appendChild(pen);
      li.appendChild(b);chips.appendChild(li);n++});
    chips.hidden=n===0;}
  function paint(k){var sc=screens[k];i=sc.s;q=sc.q;
    steps.forEach(function(st,x){st.hidden=x!==i});
    [].slice.call(steps[i].querySelectorAll('.q')).forEach(function(qq,x){qq.hidden=x!==q});
    var last=i===steps.length-1;
    back.hidden=(k===0);submit.hidden=!last;nav.hidden=(k===0);
    if(hint)hint.hidden=last;
    bar.style.width=Math.round((i+1)/steps.length*100)+'%';
    label.textContent=(i+1)+'/'+steps.length;
    err.hidden=true;renderChips();}
  function show(k,animate){k=Math.max(0,Math.min(screens.length-1,k));
    if(!animate){paint(k);return}
    var from=screens[cur()].el;from.classList.add('leaving');
    setTimeout(function(){from.classList.remove('leaving');paint(k);var to=screens[k].el;to.classList.add('entering');
      requestAnimationFrame(function(){requestAnimationFrame(function(){to.classList.remove('entering')})});
      if(cfg.getBoundingClientRect().top<0){cfg.scrollIntoView({block:'start',behavior:'smooth'})}
    },DELAY);}
  function goNext(){var k=cur();if(k<screens.length-1)show(k+1,true)}
  function cancelPending(){if(timer){clearTimeout(timer);timer=null}pending=-1}
  /* Direct click on an option card: it is marked as selected, then the next screen follows automatically after ~120 ms. No Next button. */
  function pick(inp){if(i===steps.length-1)return;inp.checked=true;renderChips();
    var card=inp.closest('.opt');if(card){card.classList.add('picked');setTimeout(function(){card.classList.remove('picked')},DELAY)}
    cancelPending();pending=cur();timer=setTimeout(function(){timer=null;if(pending===cur()){pending=-1;goNext()}},DELAY);}
  form.addEventListener('click',function(e){var card=e.target.closest?e.target.closest('.opt'):null;if(!card||!form.contains(card))return;
    var inp=card.querySelector('input[type=radio]');if(inp)pick(inp)});
  form.addEventListener('keydown',function(e){if((e.key===' '||e.key==='Enter')&&e.target.matches&&e.target.matches('input[type=radio]')){e.preventDefault();pick(e.target)}});
  if(chips)chips.addEventListener('click',function(e){var b=e.target.closest('[data-chip]');if(!b)return;cancelPending();
    var name=b.getAttribute('data-chip');
    for(var k=0;k<screens.length;k++){if(screens[k].el.querySelector('input[name="'+name+'"]')){show(k,true);return}}});
  function valid(n){var s=steps[n];
    var groups={};[].slice.call(s.querySelectorAll('input[type=radio]')).forEach(function(r){groups[r.name]=groups[r.name]||false;if(r.checked)groups[r.name]=true});
    for(var g in groups){if(!groups[g])return false;}
    var req=[].slice.call(s.querySelectorAll('[required]'));
    for(var k=0;k<req.length;k++){var el=req[k];if(el.type==='checkbox'?!el.checked:!el.value.trim()||(el.type==='email'&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value)))return false;}
    return true;}
  back.addEventListener('click',function(){cancelPending();show(cur()-1,true)});
  form.addEventListener('submit',function(e){e.preventDefault();if(i!==steps.length-1){goNext();return}if(!valid(i)){err.hidden=false;return}
    /* DEMO MODE: nothing is sent or stored. */
    var fd=new FormData(form),dl=result.querySelector('dl');dl.innerHTML='';
    Object.keys(labels).forEach(function(k){if(fd.get(k)){var dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=labels[k];dd.textContent=fd.get(k);dl.appendChild(dt);dl.appendChild(dd)}});
    var nm=fd.get('name');if(nm){var dt2=document.createElement('dt'),dd2=document.createElement('dd');dt2.textContent=labels._name||'Name';dd2.textContent=nm;dl.appendChild(dt2);dl.appendChild(dd2)}
    form.hidden=true;nav.hidden=true;result.hidden=false;});
  var again=cfg.querySelector('[data-restart]');if(again)again.addEventListener('click',function(){form.reset();form.hidden=false;result.hidden=true;paint(0)});
  paint(0);
})();
