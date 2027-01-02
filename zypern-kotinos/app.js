(() => {
  const K = window.KOTINOS;
  // Real published Kotinos MLS data (kotinos.net) — zero invented claims or prices.
  // Sharp architectural photography only (no weak CGI hero renders).
  const { PROPERTIES, I18N } = window.KOTINOS_DATA;

  const ZONE_TO_IDX = {
    overview: 0,
    kapparis: 2,
    pernera: 3,
    ayianapa: 0,
      };

  let lang = "en";
  let activeIdx = 0;
  let mapZone = "overview";

  const dMls = document.getElementById("dMls");
  const dTitle = document.getElementById("dTitle");
  const dPrice = document.getElementById("dPrice");
  const dLoc = document.getElementById("dLoc");
  const dStatus = document.getElementById("dStatus");
  const dBeds = document.getElementById("dBeds");
  const dArea = document.getElementById("dArea");
  const dImg = document.getElementById("dImg");
  const dCoords = document.getElementById("dCoords");
  const dCounter = document.getElementById("dCounter");
  const filmstrip = document.getElementById("filmstrip");

  const rZone = document.getElementById("rZone");
  const rTitle = document.getElementById("rTitle");
  const rPrice = document.getElementById("rPrice");
  const rOpen = document.getElementById("rOpen");
  const formMls = document.getElementById("formMls");

  function renderDossier(idx) {
    activeIdx = idx;
    const p = PROPERTIES[idx];
    dMls.textContent = p.mls + " · " + (p.zone === "outside" ? K.t("outside") : p.coords);
    dTitle.textContent = p.title[lang];
    dPrice.textContent = p.price;
    dLoc.textContent = p.zone === "outside" ? K.t("outside") : p.loc[lang];
    dStatus.textContent = p.status[lang];
    dBeds.textContent = p.beds;
    dArea.textContent = p.area;
    dImg.src = p.img;
    dImg.alt = p.title[lang];
    dCoords.textContent = p.zone === "outside" ? K.t("outside") : p.loc[lang] + " · " + p.coords;
    dCounter.textContent = String(idx + 1).padStart(2, "0") + " / 0" + PROPERTIES.length;

    // Update filmstrip active state
    filmstrip.innerHTML = PROPERTIES.map(
      (item, i) => `
      <button type="button" class="strip-item ${i === idx ? "active" : ""}" data-idx="${i}">
        <span class="strip-mls">${item.mls}</span>
        <span class="strip-loc">${item.loc[lang]}</span>
        <span class="strip-price">${item.price}</span>
      </button>`
    ).join("");
    filmstrip.querySelectorAll(".strip-item").forEach((b) => {
      b.addEventListener("click", () => renderDossier(Number(b.dataset.idx)));
    });

    const mapBtn = document.getElementById("dShowMap");
    if (mapBtn) {
      mapBtn.disabled = p.zone === "outside";
      mapBtn.textContent = p.zone === "outside" ? K.t("outside") : I18N[lang]["dos.map"];
      if (p.zone === "outside") mapBtn.removeAttribute("data-i18n");
      else mapBtn.setAttribute("data-i18n", "dos.map");
    }
    K.renderMap(mapZone);
  }

  function applyLang(next) {
    lang = next;
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.dataset.i18n;
      if (I18N[lang][k]) el.textContent = I18N[lang][k];
    });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
      const k = el.dataset.i18nPh;
      if (I18N[lang][k]) el.placeholder = I18N[lang][k];
    });
    document.querySelectorAll(".lang-switch button").forEach((b) => {
      b.classList.toggle("active", b.dataset.lang === lang);
    });
    renderDossier(activeIdx);
    if (window.KOTINOS_3D && window.KOTINOS_3D.setLang) window.KOTINOS_3D.setLang(lang);
  }

  document.addEventListener("kotinos:lang", (e) => applyLang(e.detail));

  // 3D Zone Rail
  document.querySelectorAll(".zone-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const z = btn.dataset.zone;
      document.querySelectorAll(".zone-tab").forEach((x) => x.classList.toggle("active", x === btn));
      if (window.KOTINOS_3D) window.KOTINOS_3D.setZone(z, true);
      mapZone = z;
      if (z !== "capegreco" && ZONE_TO_IDX[z] !== undefined) renderDossier(ZONE_TO_IDX[z]);
      else K.renderMap(mapZone);
    });
  });

  // 3D Light Toggle
  document.querySelectorAll(".light-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".light-btn").forEach((x) => x.classList.toggle("active", x === btn));
      if (window.KOTINOS_3D) window.KOTINOS_3D.setLight(btn.dataset.light);
    });
  });

  // Couple Dossier <-> 3D Coast & Viewing Form
  rOpen.addEventListener("click", () => {
    if (mapZone === "capegreco") return;
    renderDossier(ZONE_TO_IDX[mapZone] ?? 0);
    document.getElementById("portfolio").scrollIntoView({ behavior: "smooth" });
  });
  document.getElementById("dShowMap").addEventListener("click", () => {
    const z = PROPERTIES[activeIdx].zone;
    if (z === "outside") return;
    const tab = document.querySelector('.zone-tab[data-zone="' + z + '"]');
    if (tab) tab.click();
    document.getElementById("coast").scrollIntoView({ behavior: "smooth" });
  });
  document.getElementById("dBook").addEventListener("click", () => {
    if (formMls) formMls.value = PROPERTIES[activeIdx].mls;
    document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
  });

  // Visible GSAP Opening Motion + Scroll-Driven 3D Coastal Flight
  if (window.gsap && window.ScrollTrigger) {
    const gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);

    // Opening architectural reveal
    gsap.from(".hero-media img", { scale: 1.14, duration: 1.5, ease: "power3.out" });
    gsap.from(".hero-axis", { scaleY: 0, duration: 1.1, ease: "power3.out", delay: 0.15 });
    gsap.from(".hero-line-in", { yPercent: 110, duration: 0.95, stagger: 0.12, ease: "power3.out", delay: 0.1 });
    gsap.from(".hero-actions, .hero-rail", { y: 18, opacity: 0, duration: 0.8, ease: "power2.out", delay: 0.35 });

    // Hero scroll parallax
    gsap.to(".hero-media img", {
      yPercent: 12,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
    });

    // Cinematic 3D camera flight scrubbed by scroll through the sticky chapter
    window.ScrollTrigger.create({
      trigger: ".coast-chapter",
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        if (window.KOTINOS_3D && window.KOTINOS_3D.setScrollProgress) {
          window.KOTINOS_3D.setScrollProgress(self.progress);
        }
      },
    });
  }

  applyLang(K.lang);
})();
