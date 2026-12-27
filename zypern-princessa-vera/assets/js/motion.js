(function initMotion() {
  const header = document.getElementById("siteHeader");
  function syncHeader() {
    if (!header) return;
    if (document.body.classList.contains("subpage")) {
      header.classList.add("is-scrolled");
      return;
    }
    header.classList.toggle("is-scrolled", window.scrollY > 48);
  }
  window.addEventListener("scroll", syncHeader, { passive: true });
  syncHeader();

  const menuBtn = document.getElementById("mobileMenuBtn");
  const drawer = document.getElementById("mobileDrawer");
  const closeBtn = document.getElementById("mobileDrawerClose");
  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (menuBtn) menuBtn.addEventListener("click", function() { setDrawer(true); });
  if (closeBtn) closeBtn.addEventListener("click", function() { setDrawer(false); });
  if (drawer) {
    drawer.addEventListener("click", function(e) { if (e.target === drawer) setDrawer(false); });
    drawer.querySelectorAll("a").forEach(function(a) { a.addEventListener("click", function() { setDrawer(false); }); });
  }
  document.addEventListener("keydown", function(e) { if (e.key === "Escape") setDrawer(false); });

  const cForm = document.getElementById("contactForm");
  const cFeedback = document.getElementById("contactFeedback");
  if (cForm && cFeedback) {
    cForm.addEventListener("submit", function(e) {
      e.preventDefault();
      var nameEl = cForm.querySelector("[name=name]");
      var name = nameEl ? nameEl.value : "Guest";
      cFeedback.textContent = "Thank you, " + name + ". Your inquiry has been prepared for our 24h Paphos reception (demo preview mode — no external message sent).";
      cFeedback.classList.add("is-visible");
    });
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (typeof window.gsap === "undefined") return;
  if (typeof window.ScrollTrigger !== "undefined") window.gsap.registerPlugin(window.ScrollTrigger);

  var heroTargets = document.querySelectorAll(".hero-eyebrow, .hero-title, .hero-lead");
  if (heroTargets.length) {
    window.gsap.from(heroTargets, { y: 18, duration: 0.9, stagger: 0.1, ease: "power3.out", clearProps: "transform" });
  }
  if (typeof window.ScrollTrigger !== "undefined") {
    document.querySelectorAll(".hf-reveal").forEach(function(el) {
      window.gsap.from(el, { y: 22, duration: 0.85, ease: "power2.out", clearProps: "transform", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
    });
  }
})();
