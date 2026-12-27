import { initPy3DStage } from './scene3d.js';

// 100% VERIFIED PRODUCT CATALOGUE FROM pychemicals.com
const DIVISIONS = [
  {
    id: 'building',
    idx: '01',
    title: 'Building Materials',
    summary: 'EU-approved adhesives, plasters, concrete admixtures, waterseal compounds and reinforcement coils for Cyprus construction projects.',
    items: [
      { code: 'BM-01', name: 'Specialist Adhesives', desc: 'High-performance adhesives for woodworking, fabrication, packaging and construction industries.' },
      { code: 'BM-02', name: 'Waterseal (Cement-Based)', desc: 'Cement-based waterproofing compound for elevators, swimming pools and drinking-water tanks.' },
      { code: 'BM-03', name: 'SBR Latex Compound', desc: 'Water-based emulsion enhancing reservoirs, plaster and concrete, plus concrete-to-concrete bonding.' },
      { code: 'BM-04', name: 'Tile Adhesives & Grouts', desc: 'Powder-form tile adhesives in multiple grades and matching powder grouts for wall and floor tiling.' },
      { code: 'BM-05', name: 'Rapid Plug & Rapid Cement', desc: 'Fast-setting waterproofing plug mixtures and rapid-setting cement for urgent structural repairs.' },
      { code: 'BM-06', name: 'Plasters, PVA Bond & Levelling', desc: 'Thin coat plaster, universal PVA Bond agent, textured coatings and wall levelling compounds.' },
      { code: 'BM-07', name: 'Reinforcement Coils & Beads', desc: 'Plaster reinforcement coils: 25m & 60m x 20mm galvanised, galvanised angle beads, and 50m x 20mm plastic.' },
      { code: 'BM-08', name: 'Concrete & Stone Protection', desc: 'Curing compound for green concrete, Silicone Clear for natural stone/concrete, liquid waterproofers, wood protection & fungicides.' },
      { code: 'BM-09', name: 'Asvestomix, Brikies Mate & Polysulphide', desc: 'Air-entraining agents (liquid & powder form) and two-part polysulphide joint sealants.' }
    ]
  },
  {
    id: 'waterproofing',
    idx: '02',
    title: 'Insulating & Waterproofing',
    summary: 'Complete flat-roof and concrete waterproofing systems engineered for thermal expansion, UV load and moisture protection.',
    items: [
      { code: 'WP-01', name: 'Pariseal Roofing', desc: 'Water-based acrylic roofing compound forming an elastic membrane for surfaces with high expansion-contraction capacity.' },
      { code: 'WP-02', name: 'Pariseal Pasta (No. 3)', desc: 'Water-based bitumen emulsion for waterproofing external surfaces and preventing humidity or water penetration in concrete.' },
      { code: 'WP-03', name: 'Pariseal Fondo', desc: 'Solvent-based bitumen primer solution for deep substrate preparation prior to membrane application.' },
      { code: 'WP-04', name: 'Aluminium Paint', desc: 'Reflective metallic topcoat applied over bituminous membranes for solar heat reflection and crack reduction.' },
      { code: 'WP-05', name: 'SBS Elastomeric Membranes', desc: 'Distilled bitumen modified with elastomeric SBS resins — available in torch-applied and self-adhesive tackified grades.' },
      { code: 'WP-06', name: 'POE, Elastoplastomeric & Special', desc: 'POE & elastoplastomeric polymer membranes plus special vapour barriers and radon barrier membranes.' }
    ]
  },
  {
    id: 'epoxy',
    idx: '03',
    title: 'Epoxy Materials',
    summary: 'Structural epoxy adhesives and water-based protective resin coatings for tanks, reservoirs, elevators and industrial floors.',
    items: [
      { code: 'EP-01', name: 'Tuftack — Structural Epoxy Resin', desc: 'General-purpose epoxy resin formulated for high-strength adhesion of concrete-to-concrete and concrete-to-steel surfaces.' },
      { code: 'EP-02', name: 'Tufcote — Water-Based Epoxy Resin', desc: 'Water-based epoxy coating for drinking-water tanks, reservoirs, elevator shafts and industrial light-traffic floors (paired with cement waterproofing).' },
      { code: 'EP-03', name: 'Integrated Tank & Floor Systems', desc: 'Combined cement-based Waterseal + Tufcote epoxy specification package with technical advisory from Nicosia.' }
    ]
  },
  {
    id: 'chemicals',
    idx: '04',
    title: 'Paint & Industrial Chemicals',
    summary: 'Formulation raw materials, emulsions, pigments and industrial biocide preservatives for Cyprus paint and chemical manufacturers.',
    items: [
      { code: 'CH-01', name: 'PVA Emulsions & PVA Powder', desc: 'Polymer emulsions and powder grades tailored for the paint, coating and adhesive manufacturing industry.' },
      { code: 'CH-02', name: 'Titanium Dioxide & Pigments', desc: 'High-opacity titanium dioxide alongside inorganic and organic pigments in powder and paste form.' },
      { code: 'CH-03', name: 'Dispersants & Coalescing Agents', desc: 'Formulation additives optimizing pigment dispersion, film formation and coating durability.' },
      { code: 'CH-04', name: 'Biocide Preservatives', desc: 'Microbiological spoilage protection for paints, polymer emulsions, adhesives, inks, metalworking fluids, detergents, wood and plastics.' },
      { code: 'CH-05', name: 'Calcium Carbonate Powders', desc: 'Consistent industrial mineral fillers for architectural paints, plasters and compound formulations.' },
      { code: 'CH-06', name: 'Kaolin (China Clay)', desc: 'Refined kaolin grades supporting matting, suspension and rheology control in coatings and industrial mixes.' }
    ]
  },
  {
    id: 'lab',
    idx: '05',
    title: 'Lab Supplies Department',
    summary: 'Dedicated scientific supply desk (+357-96-301096) serving research institutes and clinical chemistry diagnostic laboratories across Cyprus.',
    items: [
      { code: 'LB-01', name: 'Diagnostic Reagents & Kits', desc: 'Clinical chemistry, haematology, and human, veterinary & food diagnostic test kits from established European & global suppliers.' },
      { code: 'LB-02', name: 'Molecular Biology & Cell Biology', desc: 'Genomics, proteomics, molecular biology kits and reagents, antibodies and cell culture products.' },
      { code: 'LB-03', name: 'Serology & Autoimmunity', desc: 'Specialized serology reagents for autoimmunity and gastroenterology clinical diagnostics.' },
      { code: 'LB-04', name: 'Culture Media & Disposables', desc: 'Microbiological culture media, laboratory raw materials and sterile diagnostic disposables.' },
      { code: 'LB-05', name: 'Analytical Chemicals & Biochemicals', desc: 'Routine analytical chemistry reagents and high-purity biochemicals for research and clinical laboratories.' },
      { code: 'LB-06', name: 'Instruments, Equipment & Safety', desc: 'Complete range of laboratory equipment, precision instruments and laboratory safety products.' }
    ]
  }
];

const I18N = {
  en: {
    kicker: 'EST. 35 YEARS · STROVOLOS INDUSTRIAL ESTATE, NICOSIA',
    h1a: 'Building & Waterproofing Chemistry.',
    h1b: 'Engineered in Europe.',
    lead: 'P.Y. Chemicals Ltd supplies Cyprus’s construction, paint manufacturing and diagnostic laboratory sectors with EU-approved European materials — combining 35 years of technical expertise with direct Nicosia distribution.',
    ctaPrimary: 'Explore 5 Divisions',
    ctaSecondary: 'Technical Inquiry'
  },
  el: {
    kicker: '35 ΧΡΟΝΙΑ ΕΜΠΕΙΡΙΑΣ · ΒΙΟΜΗΧΑΝΙΚΗ ΠΕΡΙΟΧΗ ΣΤΡΟΒΟΛΟΥ, ΛΕΥΚΩΣΙΑ',
    h1a: 'Δομικά & Στεγανοποιητικά Υλικά.',
    h1b: 'Ευρωπαϊκών Προδιαγραφών.',
    lead: 'Η P.Y. Chemicals Ltd προμηθεύει τον κατασκευαστικό κλάδο, τη βιομηχανία χρωμάτων και διαγνωστικά εργαστήρια στην Κύπρο με εγκεκριμένα ευρωπαϊκά υλικά και 35 χρόνια τεχνικής εξειδίκευσης.',
    ctaPrimary: 'Δείτε τους 5 Τομείς',
    ctaSecondary: 'Τεχνική Προσφορά'
  }
};

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Seamless Bright 3D Stage
  initPy3DStage();

  // 2. Sticky Header Shrink
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 36);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 3. Mobile Drawer
  const menuBtn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      menuBtn.textContent = open ? 'CLOSE' : 'MENU';
    });
    drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      drawer.classList.remove('open');
      menuBtn.textContent = 'MENU';
    }));
  }

  // 4. Language Toggle (EN / EL)
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const lang = btn.dataset.lang;
      if (!I18N[lang]) return;
      document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b === btn));
      const d = I18N[lang];
      const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      set('hero-kicker', d.kicker);
      set('hero-h1a', d.h1a);
      set('hero-h1b', d.h1b);
      set('hero-lead', d.lead);
      set('hero-cta-primary', d.ctaPrimary);
      set('hero-cta-secondary', d.ctaSecondary);
    });
  });

  // 5. Interactive 5-Division Product Explorer
  let currentDivId = 'building';
  let searchQuery = '';
  const tabsWrap = document.getElementById('division-tabs');
  const summaryEl = document.getElementById('division-summary');
  const matrixEl = document.getElementById('product-matrix');
  const searchInput = document.getElementById('product-search');
  const divisionSelect = document.getElementById('inquiry-division');
  const messageInput = document.getElementById('inquiry-message');

  function renderExplorer() {
    if (!tabsWrap || !matrixEl) return;
    const activeDiv = DIVISIONS.find(d => d.id === currentDivId) || DIVISIONS[0];

    tabsWrap.querySelectorAll('.div-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.id === activeDiv.id);
    });
    if (summaryEl) summaryEl.textContent = activeDiv.summary;

    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? DIVISIONS.flatMap(d => d.items.map(item => ({ ...item, divTitle: d.title, divId: d.id })))
          .filter(it => (it.name + ' ' + it.desc + ' ' + it.code).toLowerCase().includes(q))
      : activeDiv.items.map(item => ({ ...item, divTitle: activeDiv.title, divId: activeDiv.id }));

    if (!list.length) {
      matrixEl.innerHTML = '<div class="product-item" style="grid-column:1/-1"><h3>No matching product found</h3><p>Contact our technical desk in Nicosia (+357-22-491620) or Lab Supplies (+357-96-301096) for custom EU factory sourcing.</p></div>';
      return;
    }

    matrixEl.innerHTML = list.map(it => `
      <article class="product-item">
        <div>
          <span class="product-code">${it.code} · ${it.divTitle.toUpperCase()}</span>
          <h3>${it.name}</h3>
          <p>${it.desc}</p>
        </div>
        <button type="button" class="product-ask" data-div="${it.divId}" data-prod="${it.name}">
          Request technical sheet / quote →
        </button>
      </article>
    `).join('');

    matrixEl.querySelectorAll('.product-ask').forEach(btn => {
      btn.addEventListener('click', () => {
        if (divisionSelect) divisionSelect.value = btn.dataset.div;
        if (messageInput) messageInput.value = 'Product inquiry: ' + btn.dataset.prod + ' — please share technical specifications and availability.';
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
        messageInput?.focus();
      });
    });
  }

  if (tabsWrap) {
    tabsWrap.innerHTML = DIVISIONS.map(d => `
      <button type="button" class="div-tab ${d.id === currentDivId ? 'active' : ''}" data-id="${d.id}">
        <span class="t-idx">${d.idx}</span>
        <span class="t-title">${d.title}</span>
      </button>
    `).join('');
    tabsWrap.querySelectorAll('.div-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        currentDivId = btn.dataset.id;
        searchQuery = '';
        if (searchInput) searchInput.value = '';
        renderExplorer();
      });
    });
    renderExplorer();
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderExplorer();
    });
  }

  // 6. Local Inquiry Form Handler (Demo preview — zero external network dispatch)
  const form = document.getElementById('py-inquiry-form');
  const statusEl = document.getElementById('form-status');
  if (form && statusEl) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('inquiry-name')?.value?.trim() || 'Partner';
      const divVal = divisionSelect?.options[divisionSelect.selectedIndex]?.text || 'Technical Desk';
      const isLab = divisionSelect?.value === 'lab';
      const targetMail = isLab ? 'labsupplies@pychemicals.com' : 'info@pychemicals.com';
      const targetTel = isLab ? '+357-96-301096' : '+357-22-491620';
      statusEl.innerHTML = `<strong>Preview Confirmation (${divVal}):</strong> Thank you, ${name}. In the live deployment this request routes directly to <strong>${targetMail}</strong> (direct line ${targetTel}). No data was transmitted in this preview.`;
      statusEl.classList.add('visible');
    });
  }

  // 7. GSAP + ScrollTrigger Motion (local vendor, respects prefers-reduced-motion)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced && window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    window.gsap.from('.hero-left > *', {
      y: 22,
      opacity: 0,
      duration: 0.72,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });
    window.gsap.utils.toArray('.reveal-block').forEach((el) => {
      window.gsap.from(el, {
        y: 28,
        opacity: 0,
        duration: 0.7,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true
        }
      });
    });
  }
});
