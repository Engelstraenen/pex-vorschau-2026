(function(){
  var cfg=document.querySelector('[data-configurator]');if(!cfg)return;
  var form=cfg.querySelector('form'),steps=[].slice.call(cfg.querySelectorAll('.fstep'));
  var bar=cfg.querySelector('.progress span'),label=cfg.querySelector('[data-step-label]');
  var back=cfg.querySelector('[data-back]'),next=cfg.querySelector('[data-next]'),submit=cfg.querySelector('[data-submit]');
  var err=cfg.querySelector('.err'),result=cfg.querySelector('.result'),labels=JSON.parse(cfg.getAttribute('data-labels')||'{}');
  var i=0;
  function show(n){i=n;steps.forEach(function(s,k){s.hidden=k!==n});back.hidden=n===0;next.hidden=n===steps.length-1;submit.hidden=n!==steps.length-1;
    bar.style.width=Math.round((n+1)/steps.length*100)+'%';label.textContent=label.getAttribute('data-tpl').replace('{n}',n+1).replace('{t}',steps.length);err.hidden=true;}
  function valid(n){var s=steps[n];var radios=s.querySelectorAll('input[type=radio]');
    if(radios.length&&!s.querySelector('input[type=radio]:checked'))return false;
    var req=[].slice.call(s.querySelectorAll('[required]'));
    for(var k=0;k<req.length;k++){var el=req[k];if(el.type==='checkbox'?!el.checked:!el.value.trim()||(el.type==='email'&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value)))return false;}
    return true;}
  next.addEventListener('click',function(){if(!valid(i)){err.hidden=false;return}show(i+1)});
  back.addEventListener('click',function(){show(i-1)});
  form.addEventListener('submit',function(e){e.preventDefault();if(!valid(i)){err.hidden=false;return}
    /* DEMO MODE: nothing is sent or stored. */
    var fd=new FormData(form),dl=result.querySelector('dl');dl.innerHTML='';
    Object.keys(labels).forEach(function(k){if(fd.get(k)){var dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=labels[k];dd.textContent=fd.get(k);dl.appendChild(dt);dl.appendChild(dd)}});
    var nm=fd.get('name');if(nm){var dt2=document.createElement('dt'),dd2=document.createElement('dd');dt2.textContent=labels._name||'Name';dd2.textContent=nm;dl.appendChild(dt2);dl.appendChild(dd2)}
    form.hidden=true;cfg.querySelector('.cfg-nav').hidden=true;result.hidden=false;});
  var again=cfg.querySelector('[data-restart]');if(again)again.addEventListener('click',function(){form.reset();form.hidden=false;cfg.querySelector('.cfg-nav').hidden=false;result.hidden=true;show(0)});
  show(0);
})();
