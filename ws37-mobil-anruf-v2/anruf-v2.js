/* WS-37 V2: dezente Handy-Anruf-Varianten (nur Vorschau). Variante steht in <html data-px2="v20|v21|v22">. */
(() => {
  const variant = document.documentElement.getAttribute('data-px2');
  const header = document.querySelector('header.top');
  if (!variant || !header) return;
  const mq = matchMedia('(max-width: 860px)');
  const LABEL = { de: 'Anrufen', en: 'Call', fr: 'Appeler', nl: 'Bellen', tr: 'Ara', ru: 'Позвонить', uk: 'Подзвонити', ar: 'اتصال', ja: '電話する', ko: '전화하기', zh: '致电' };
  const DIRECT = { de: 'Direkt anrufen:', en: 'Call us directly:', fr: 'Appelez-nous :', nl: 'Bel ons direct:', tr: 'Bizi doğrudan arayın:', ru: 'Позвоните нам:', uk: 'Зателефонуйте нам:', ar: 'اتصل بنا مباشرة:', ja: '直接お電話:', ko: '바로 전화하기:', zh: '直接致电：' };
  const KI_SHORT = { de: 'KI-Assistent', en: 'AI assistant', fr: 'Assistant IA', nl: 'AI-assistent', tr: 'YZ asistanı', ru: 'ИИ-ассистент', uk: 'ШІ-асистент', ar: 'مساعد الذكاء الاصطناعي', ja: 'AIアシスタント', ko: 'AI 어시스턴트', zh: 'AI 助手' };
  const lang = (document.documentElement.lang || 'de').slice(0, 2).toLowerCase();
  const label = LABEL[lang] || LABEL.de;
  // Nummer aus dem Fußbereich lesen (nicht aus der alten Anrufleiste, deren Text "Anrufen" enthält).
  const src = document.querySelector('.epf-phone a[href^="tel:"]') || [...document.querySelectorAll('a[href^="tel:"]')].find((a) => !a.closest('.px-callbar') && /^\+?[\d\s]+$/.test(a.textContent.trim()));
  const tel = src ? src.getAttribute('href') : 'tel:+4915204388945';
  const rawNum = src ? src.textContent.trim() : '';
  const number = /^\+?[\d\s]+$/.test(rawNum) ? rawNum : '+49 1520 4388945';
  const hintEl = document.querySelector('.wa-ki');
  const hint = hintEl && hintEl.textContent.trim() ? hintEl.textContent.trim() : 'Hier antwortet unser KI-Assistent';
  const ICON = (s) => '<svg class="px2-ico" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true" focusable="false"><path d="M6.6 3.5h2.2l1.6 4-1.9 1.2a11 11 0 0 0 6.8 6.8l1.2-1.9 4 1.6v2.2c0 1.1-.9 2-2 2A15.5 15.5 0 0 1 4.6 5.5c0-1.1.9-2 2-2z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const numSpan = () => { const n = el('span', 'px2-num', number); n.dir = 'ltr'; return n; };

  const dropOldBar = () => {
    document.querySelectorAll('.px-callbar').forEach((b) => b.remove());
    document.documentElement.classList.remove('px-has-callbar');
  };

  let mounted = false;
  const cleanups = [];

  function mountV20() {
    const right = header.querySelector('.right');
    const burger = header.querySelector('.menu-mobile');
    if (!right || right.querySelector('.px2-call')) return;
    const btn = el('button', 'px2-call');
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'px2-pop');
    btn.setAttribute('aria-label', label + ' ' + number);
    btn.innerHTML = ICON(20);
    if (burger) right.insertBefore(btn, burger); else right.appendChild(btn);

    const pop = el('div', 'px2-pop');
    pop.id = 'px2-pop';
    pop.setAttribute('role', 'region');
    pop.setAttribute('aria-label', label);
    const a = el('a', 'px2-pop-link');
    a.href = tel;
    a.setAttribute('aria-describedby', 'px2-pop-ki');
    a.insertAdjacentHTML('beforeend', ICON(18));
    const txt = el('span', 'px2-pop-txt');
    const main = el('span', 'px2-pop-main');
    main.append(el('span', null, label), el('span', 'px2-dot', ' · '), numSpan());
    const ki = el('small', 'px2-ki', hint); ki.id = 'px2-pop-ki';
    txt.append(main, ki);
    a.append(txt, el('span', 'px2-pop-go', '›'));
    a.lastChild.setAttribute('aria-hidden', 'true');
    pop.appendChild(a);
    header.insertAdjacentElement('afterend', pop);

    const setOpen = (open) => {
      pop.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    };
    btn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(!pop.classList.contains('open')); });
    document.addEventListener('click', (e) => {
      if (!pop.classList.contains('open')) return;
      if (pop.contains(e.target) || btn.contains(e.target)) return;
      setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && pop.classList.contains('open')) { setOpen(false); btn.focus({ preventScroll: true }); }
    });
    // Menü öffnen schließt die Anruf-Zeile
    if (burger) burger.addEventListener('click', () => setOpen(false));
    cleanups.push(() => { btn.remove(); pop.remove(); });
  }

  function mountV21() {
    if (document.querySelector('.px2-tile')) return;
    const a = el('a', 'px2-tile');
    a.href = tel;
    a.setAttribute('aria-label', label + ' ' + number + '. ' + hint);
    a.setAttribute('aria-describedby', 'px2-tile-ki');
    a.insertAdjacentHTML('beforeend', ICON(18));
    const txt = el('span', 'px2-tile-txt');
    const ki = el('small', 'px2-tile-ki', KI_SHORT[lang] || KI_SHORT.de); ki.id = 'px2-tile-ki';
    txt.append(el('span', 'px2-tile-main', label), ki);
    a.appendChild(txt);
    document.body.appendChild(a);
    const mega = document.getElementById('mega');
    const update = () => {
      const cookieOpen = document.documentElement.classList.contains('show--consent') || document.documentElement.classList.contains('show--preferences');
      const menuOpen = !!(mega && mega.classList.contains('open'));
      const scrolled = (window.scrollY || window.pageYOffset || 0) >= 120;
      a.classList.toggle('show', mq.matches && scrolled && !cookieOpen && !menuOpen);
    };
    addEventListener('scroll', update, { passive: true });
    new MutationObserver(update).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (mega) new MutationObserver(update).observe(mega, { attributes: true, attributeFilter: ['class'] });
    update();
    setTimeout(update, 800);
    cleanups.push(() => a.remove());
  }

  function mountV22() {
    const mega = document.getElementById('mega');
    if (mega && !mega.querySelector('.px2-menu')) {
      const box = el('div', 'px2-menu');
      const a = el('a', 'px2-menu-link');
      a.href = tel;
      a.setAttribute('aria-describedby', 'px2-menu-ki');
      a.insertAdjacentHTML('beforeend', ICON(18));
      const main = el('span', 'px2-menu-main');
      main.append(el('span', null, label), el('span', 'px2-dot', ' · '), numSpan());
      a.append(main, el('span', 'px2-pop-go', '›'));
      a.lastChild.setAttribute('aria-hidden', 'true');
      const ki = el('small', 'px2-ki', hint); ki.id = 'px2-menu-ki';
      box.append(a, ki);
      mega.insertBefore(box, mega.firstChild);
      cleanups.push(() => box.remove());
    }
    const lead = document.querySelector('#intro .lead');
    if (lead && !document.querySelector('.px2-hero')) {
      const a = el('a', 'px2-hero');
      a.href = tel;
      a.setAttribute('aria-describedby', 'px2-hero-ki');
      a.insertAdjacentHTML('beforeend', ICON(15));
      const ki = el('span', 'px2-hero-ki', '(' + (KI_SHORT[lang] || KI_SHORT.de) + ')'); ki.id = 'px2-hero-ki';
      a.append(el('span', 'px2-hero-label', DIRECT[lang] || DIRECT.de), numSpan(), ki);
      a.setAttribute('aria-label', (DIRECT[lang] || DIRECT.de) + ' ' + number + '. ' + hint);
      lead.insertAdjacentElement('afterend', a);
      cleanups.push(() => a.remove());
    }
  }

  const mount = () => {
    dropOldBar();
    if (mounted || !mq.matches) return;
    mounted = true;
    if (variant === 'v20') mountV20();
    if (variant === 'v21') mountV21();
    if (variant === 'v22') mountV22();
  };
  const unmount = () => {
    if (!mounted || mq.matches) return;
    while (cleanups.length) cleanups.pop()();
    mounted = false;
  };
  mount();
  mq.addEventListener('change', () => { mount(); unmount(); });
  addEventListener('load', dropOldBar);
})();
