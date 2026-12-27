document.documentElement.classList.add("js-ready");
import { initProfile3D } from "./three-profile.js";

const translations = {
  el: {
    "nav.systems": "Προϊόντα",
    "nav.tech": "Τεχνολογία 3D",
    "nav.projects": "Τα Έργα μας",
    "nav.process": "Διαδικασία",
    "nav.contact": "Επικοινωνία",
    "nav.cta": "Πάρε Προσφορά",
    "hero.meta": "ΛΕΜΕΣΟΣ, ΚΥΠΡΟΣ · ΑΠΟ ΤΟΝ ΣΕΠΤΕΜΒΡΙΟ ΤΟΥ 2004",
    "hero.title": "Συνθετικά Κουφώματα <em>u-PVC</em> &amp; Συστήματα Ασφαλείας",
    "hero.lead": "Η Atrium Window Systems Ltd κατασκευάζει και τοποθετεί πιστοποιημένα κουφώματα u-PVC, θωρακισμένες εισόδους, εσωτερικές πόρτες, ρολά και εξωτερικά συστήματα με αυστηρές ευρωπαϊκές προδιαγραφές, προσαρμοσμένες στο κλίμα της Κύπρου.",
    "hero.cta1": "Ζητήστε Προσφορά & Μέτρηση",
    "hero.cta2": "Δείτε το Προφίλ u-PVC σε 3D",
    "hero.f1": "Παρουσία & έδρα στη Λεμεσό",
    "hero.f2": "Ολοκληρωμένα συστήματα κτηρίου",
    "hero.f3val": "12 Μήνες",
    "hero.f3": "Δωρεάν εξυπηρέτηση & εγγύηση τοποθέτησης",
    "hero.capLabel": "ΑΡΧΙΤΕΚΤΟΝΙΚΗ ΠΡΟΣΟΨΗ · ΚΥΠΡΟΣ",
    "hero.capText": "Θερμομόνωση για το κυπριακό καλοκαίρι & ηχομόνωση",
    "hero.partner": "Προφίλ Συνεργάτης",
    "s3d.idx": "01 / ΤΕΧΝΙΚΗ ΤΟΜΗ ΠΡΟΦΙΛ 3D",
    "s3d.title": "Εξερευνήστε την κατασκευή ενός κουφώματος u-PVC",
    "s3d.lead": "Περιστρέψτε το διαδραστικό 3D μοντέλο και επιλέξτε επίπεδο ανάλυσης για να δείτε πώς συνδυάζονται οι πολυθαλαμικοί πυρήνες, η ενίσχυση χάλυβα και η διπλή υάλωση.",
    "s3d.drag": "Σύρετε για περιστροφή 360°",
    "s3d.m1t": "Θερμομόνωση Πολυθαλαμικού Προφίλ",
    "s3d.m1d": "Προστασία του κτηρίου από τη ζέστη του καλοκαιριού και το κρύο του χειμώνα με πολλαπλούς θαλάμους αέρα.",
    "s3d.m2t": "Ηχομόνωση & Διπλή Υάλωση",
    "s3d.m2d": "Περιμετρικά λάστιχα στεγάνωσης EPDM και διπλοί υαλοπίνακες που περιορίζουν δραστικά τους εξωτερικούς θορύβους.",
    "s3d.m3t": "Ενίσχυση Χάλυβα & Ασφάλεια",
    "s3d.m3d": "Εσωτερικός οπλισμός και μηχανισμοί κλειδώματος υψηλών προδιαγραφών για αντοχή στον άνεμο και προστασία χώρου.",
    "s3d.sp1k": "Πρότυπο Κατασκευής",
    "s3d.sp1v": "Ευρωπαϊκές Προδιαγραφές",
    "s3d.sp2k": "Εφαρμογή",
    "s3d.sp2v": "Κατοικίες & Επαγγελματικοί Χώροι",
    "s3d.sp3k": "Εγγύηση Τοποθέτησης",
    "s3d.sp3v": "12 Μήνες Δωρεάν Εξυπηρέτηση",
    "sys.idx": "02 / ΚΑΤΑΛΟΓΟΣ ΣΥΣΤΗΜΑΤΩΝ",
    "sys.title": "Ολοκληρωμένες λύσεις για κάθε άνοιγμα & πρόσοψη",
    "sys.lead": "Από συνθετικά κουφώματα u-PVC και θωρακισμένες εισόδους μέχρι περιφράξεις, ρολά και σίτες — επιλεγμένα ώστε να συνδυάζουν αντοχή και αισθητική.",
    "sys.fAll": "Όλα τα Συστήματα (8)",
    "sys.fOpen": "Κουφώματα & Πόρτες",
    "sys.fExt": "Εξωτερικά & Προστασία",
    "sys.c1t": "Συνθετικά Κουφώματα u-PVC",
    "sys.c1d": "Ανοιγόμενα, ανακλινόμενα, συρόμενα και τοξωτά παράθυρα και μπαλκονόπορτες u-PVC σε λευκό ή αποχρώσεις ξύλου για μέγιστη θερμομόνωση και ηχομόνωση.",
    "sys.c2t": "Θωρακισμένες Πόρτες & Εισόδου",
    "sys.c2d": "Κύριες πόρτες εισόδου και θωρακισμένες πόρτες υψηλής ασφάλειας με σύγχρονο αρχιτεκτονικό σχεδιασμό και αντοχή στις καιρικές συνθήκες.",
    "sys.c3t": "Πόρτες Εισόδου u-PVC",
    "sys.c3d": "Εξατομικευμένα σχέδια με πάνελ ή υαλοπίνακες, απόλυτη στεγανότητα και χαμηλές απαιτήσεις συντήρησης.",
    "sys.c4t": "Εσωτερικές Πόρτες",
    "sys.c4d": "Εσωτερικές θύρες που ολοκληρώνουν την αισθητική του χώρου με καθαρές γραμμές και ανθεκτικά φινιρίσματα.",
    "sys.c5t": "Ρολά & Σκίαση",
    "sys.c5d": "Εξωτερικά ρολά προστασίας από τον έντονο ήλιο, τον άνεμο και για επιπλέον ασφάλεια και ιδιωτικότητα.",
    "sys.c6t": "Σίτες Προστασίας",
    "sys.c6d": "Πρακτικά συστήματα σίτας προσαρμοσμένα ακριβώς στις διαστάσεις κάθε παραθύρου και μπαλκονόπορτας.",
    "sys.c7t": "Περιφράξεις",
    "sys.c7d": "Ανθεκτικά εξωτερικά συστήματα περίφραξης που οριοθετούν τον χώρο με καθαρή αρχιτεκτονική εικόνα.",
    "sys.c8t": "Κάγκελα Ασφαλείας",
    "sys.c8d": "Κάγκελα μπαλκονιών και συστήματα ασφαλείας σχεδιασμένα για μακροχρόνια αντοχή στον εξωτερικό χώρο.",
    "sys.ask": "Ζητήστε πληροφορίες →",
    "why.idx": "03 / ΓΙΑΤΙ u-PVC",
    "why.title": "Έξι μετρήσιμα πλεονεκτήματα στην καθημερινή χρήση",
    "why.lead": "Βασισμένη στις αυστηρότερες ευρωπαϊκές προδιαγραφές αλλά προσαρμοσμένη στις εγχώριες ανάγκες αισθητικής και απόδοσης στην Κύπρο.",
    "why.a1t": "Μακροζωία",
    "why.a1d": "Εγγυημένα προϊόντα τα οποία, εκτός από υψηλή αισθητική, αντέχουν στην πάροδο του χρόνου χωρίς παραμορφώσεις.",
    "why.a2t": "Αντίσταση στον Αέρα",
    "why.a2d": "Ανώτερης ποιότητας κατασκευές σχεδιασμένες να αντιστέκονται σε δύσκολες καιρικές συνθήκες με δυνατό άνεμο.",
    "why.a3t": "Ασφάλεια",
    "why.a3d": "Προϊόντα υψηλών προδιαγραφών που ενισχύουν αποτελεσματικά την ασφάλεια της κατοικίας ή της επιχείρησής σας.",
    "why.a4t": "Θερμομόνωση",
    "why.a4d": "Απαραίτητη προστασία του κτηρίου σας από τη ζέστη του καλοκαιριού και το κρύο του χειμώνα, μειώνοντας τις απώλειες ενέργειας.",
    "why.a5t": "Σεβασμός στο Περιβάλλον",
    "why.a5d": "Ασφαλή και υπεύθυνα υλικά με απώτερο σκοπό την ορθή αντιμετώπιση απέναντι στο περιβάλλον.",
    "why.a6t": "Ηχομόνωση",
    "why.a6d": "Ενίσχυση του κτηρίου σας με αποτελεσματική ηχομόνωση ώστε να περιορίζεται η εισχώρηση των εξωτερικών ήχων.",
    "proj.idx": "04 / ΕΠΙΛΕΓΜΕΝΑ ΕΡΓΑ ΣΤΗΝ ΚΥΠΡΟ",
    "proj.title": "Πραγματικές εγκαταστάσεις της Atrium Window Systems",
    "proj.lead": "Αυθεντικά έργα κατοικιών σε όλη την Κύπρο — από κλασικές λευκές βίλες και τοξωτά ανοίγματα μέχρι σύγχρονες πέτρινες κατοικίες.",
    "proj.p1t": "Λευκή Κατοικία · Πλήρης Εγκατάσταση u-PVC",
    "proj.p1d": "Ανοιγόμενα & ανακλινόμενα λευκά κουφώματα και κάγκελα μπαλκονιών",
    "proj.p2t": "Κατοικία με Τοξωτά & Καμπύλα Κουφώματα",
    "proj.p2d": "Ειδικές κατασκευές σε απόχρωση ξύλου για πέτρινη πρόσοψη",
    "proj.p3t": "Σύγχρονη Κατοικία · Σκίαση & Περίφραξη",
    "proj.p3d": "Συνδυασμός κουφωμάτων, εξωτερικών ρολών και μεταλλικών κιγκλιδωμάτων",
    "proj.p4t": "Εξωτερικά Συστήματα Ρολών",
    "proj.p4d": "Ακριβής εφαρμογή για ηλιοπροστασία και ασφάλεια εξωτερικών χώρων",
    "proc.idx": "05 / ΔΙΑΔΙΚΑΣΙΑ & ΥΠΟΣΤΗΡΙΞΗ",
    "proc.title": "Από τη μέτρηση έως τη 12μηνη δωρεάν εξυπηρέτηση",
    "proc.lead": "Το τεχνικό τμήμα και τα εξειδικευμένα συνεργεία της Atrium Window Systems αναλαμβάνουν κάθε στάδιο με συνέπεια στον χρόνο παράδοσης.",
    "proc.s1t": "Τεχνική Συμβουλή & Μέτρηση",
    "proc.s1d": "Καταγράφουμε τις ανάγκες μόνωσης, ασφάλειας και αισθητικής του χώρου σας και πραγματοποιούμε ακριβή επιτόπια μέτρηση.",
    "proc.s2t": "Κατασκευή Ευρωπαϊκών Προδιαγραφών",
    "proc.s2d": "Παραγωγή πιστοποιημένων κουφωμάτων και συστημάτων με αυστηρό έλεγχο ποιότητας και επιλογές χρωμάτων.",
    "proc.s3t": "Τοποθέτηση από Συνεργεία Atrium",
    "proc.s3d": "Καθαρή και αξιόπιστη εγκατάσταση από το πλήρως καταρτισμένο τεχνικό προσωπικό μας με σεβασμό στον χρόνο παράδοσης.",
    "proc.s4t": "12 Μήνες Δωρεάν Εξυπηρέτηση",
    "proc.s4d": "Μετά από κάθε πώληση και τοποθέτηση, προσφέρουμε 12μηνη εγγύηση στην ποιότητα τοποθέτησης και δωρεάν after-sales υποστήριξη.",
    "rev.idx": "06 / ΥΠΟΣΧΕΣΕΙΣ ΠΟΥ ΕΓΙΝΑΝ ΠΡΑΞΕΙΣ",
    "rev.title": "Τι λένε οι πελάτες μας στη Λεμεσό & την Κύπρο",
    "rev.lead": "Αυθεντικές αξιολογήσεις πελατών που εμπιστεύτηκαν την Atrium Window Systems Ltd για την κατοικία τους.",
    "rev.q1": "«Από τον Μάιο του 2018 όπου μου εγκατέστησαν τα παράθυρά μου δεν έχω αντιμετωπίσει το παραμικρό πρόβλημα. Τα συστήνω ανεπιφύλακτα.»",
    "rev.a1": "Κα. Κατερίνα Πολυδώρου",
    "rev.q2": "«Άψογη ποιότητα και άρτιο τεχνικό προσωπικό.»",
    "rev.a2": "Κ. Νεόφυτος Παρέας",
    "rev.q3": "“I had a very pleasant experience with Atrium. They helped me to choose the correct items for my needs and were very patient with all the questions I had. I will use them again for sure.”",
    "car.idx": "ΚΑΡΙΕΡΑ · ΛΕΜΕΣΟΣ",
    "car.title": "Είστε τεχνικός ή εγκαταστάτης κουφωμάτων;",
    "car.lead": "Η Atrium Window Systems Ltd στηρίζεται στο καταρτισμένο τεχνικό προσωπικό της από το 2004. Στείλτε μας μια πρωτοβουλία εκδήλωσης ενδιαφέροντος για τα συνεργεία τοποθέτησης ή το τεχνικό τμήμα στη Λεμεσό.",
    "car.cta": "Αποστολή Ενδιαφέροντος →",
    "con.idx": "07 / ΕΠΙΚΟΙΝΩΝΙΑ & ΠΡΟΣΦΟΡΑ",
    "con.title": "Μιλήστε απευθείας με το τεχνικό μας τμήμα στη Λεμεσό",
    "con.lead": "Επισκεφθείτε μας στη Λεωφόρο Σπύρου Κυπριανού 5 ή στείλτε μας τα στοιχεία του έργου σας για μια ξεκάθαρη προσφορά.",
    "con.addrL": "Διεύθυνση / Showroom",
    "con.addrV": "Σπύρου Κυπριανού 5, Νικολάου Συγρού Κώρτ, 4001 Λεμεσός, Κύπρος",
    "con.telL": "Τηλέφωνα",
    "con.sinceL": "Εταιρεία",
    "con.sinceV": "Atrium Window Systems Ltd · Στην κυπριακή αγορά από τον Σεπτέμβριο 2004",
    "form.name": "Ονοματεπώνυμο *",
    "form.contact": "Τηλέφωνο ή E-Mail *",
    "form.system": "Ενδιαφέρον Συστήματος",
    "form.msg": "Περιγραφή Έργου / Περιοχή *",
    "form.note": "Δεν αποθηκεύονται cookies διαφήμισης. Άμεση απάντηση από το τεχνικό τμήμα.",
    "form.submit": "Αποστολή Αιτήματος",
    "foot.desc": "Atrium Window Systems Ltd — Συνθετικά κουφώματα u-PVC, πόρτες ασφαλείας και εξωτερικά συστήματα στη Λεμεσό, Κύπρος από το 2004.",
    "foot.nav": "Πλοήγηση",
    "foot.legal": "Στοιχεία & Νομικά",
    "foot.addrShort": "Σπύρου Κυπριανού 5, 4001 Λεμεσός",
    "foot.imp": "Νομικές Πληροφορίες",
    "foot.priv": "Πολιτική Απορρήτου",
    "mob.call": "Κλήση · 25 770022",
    "mob.quote": "Πάρε Προσφορά",
  }
};

// Capture default English texts from DOM on load
const defaultEn = {};
const defaultEnHtml = {};
document.querySelectorAll("[data-i18n]").forEach((el) => {
  defaultEn[el.dataset.i18n] = el.textContent;
});
document.querySelectorAll("[data-i18n-html]").forEach((el) => {
  defaultEnHtml[el.dataset.i18nHtml] = el.innerHTML;
});

function setLang(lang) {
  document.documentElement.lang = lang;
  document.querySelectorAll(".lang-switch button").forEach((b) => {
    b.classList.toggle("active", b.dataset.lang === lang);
  });
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    el.textContent = lang === "el" && translations.el[key] ? translations.el[key] : defaultEn[key];
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.dataset.i18nHtml;
    el.innerHTML = lang === "el" && translations.el[key] ? translations.el[key] : defaultEnHtml[key];
  });
}

document.querySelectorAll(".lang-switch button").forEach((btn) => {
  btn.addEventListener("click", () => setLang(btn.dataset.lang));
});

// Initialize 3D Multi-Chamber u-PVC Profile
const canvas3d = document.getElementById("profile-3d-canvas");
const profile3d = initProfile3D(canvas3d);
const hudModeLabel = document.getElementById("hudModeLabel");
const modeLabels = {
  thermal: "MODE 01 · THERMAL CHAMBERS",
  acoustic: "MODE 02 · ACOUSTIC DOUBLE GLAZING",
  security: "MODE 03 · STEEL REINFORCEMENT",
};

document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const m = btn.dataset.mode;
    profile3d.setMode(m);
    if (hudModeLabel) hudModeLabel.textContent = modeLabels[m] || "";
  });
});

// Product Catalog Filter
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const cat = btn.dataset.filter;
    document.querySelectorAll(".sys-card").forEach((card) => {
      const show = cat === "all" || card.dataset.cat === cat;
      card.classList.toggle("hidden", !show);
    });
  });
});

// Mobile Menu
const mobileBtn = document.getElementById("mobileMenuBtn");
const mainNav = document.getElementById("mainNav");
if (mobileBtn && mainNav) {
  mobileBtn.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    mobileBtn.setAttribute("aria-expanded", String(open));
  });
  mainNav.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      mainNav.classList.remove("open");
      mobileBtn.setAttribute("aria-expanded", "false");
    });
  });
}

// Scroll Progress, Shrinking Header, Mobile Sticky Bar & Subtle Hero Parallax
const header = document.getElementById("siteHeader");
const progress = document.getElementById("scrollProgress");
const stickyBar = document.getElementById("mobileStickyBar");
const heroPhoto = document.getElementById("heroPhoto");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function onScroll() {
  const y = window.scrollY || 0;
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  if (progress) progress.style.width = ((y / max) * 100).toFixed(2) + "%";
  if (header) header.classList.toggle("scrolled", y > 24);
  if (stickyBar) stickyBar.classList.toggle("visible", y > 520);
  if (heroPhoto && !reducedMotion && y < 900) {
    heroPhoto.style.transform = `scale(1.03) translateY(${(y * 0.06).toFixed(1)}px)`;
  }
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Scroll Reveal
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reducedMotion) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.01, rootMargin: "0px 0px 80px 0px" });
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("in"));
}

function checkVisibleReveals() {
  const vh = window.innerHeight || 900;
  document.querySelectorAll(".reveal:not(.in)").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < vh + 60) el.classList.add("in");
  });
}
window.addEventListener("scroll", checkVisibleReveals, { passive: true });
checkVisibleReveals();

// 4-Field Inquiry Form (Client-side Demo Preview Confirmation — Zero External Send)
const form = document.getElementById("inquiryForm");
const statusEl = document.getElementById("formStatus");
if (form && statusEl) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.querySelector("#fName").value.trim();
    const contact = form.querySelector("#fContact").value.trim();
    const msg = form.querySelector("#fMsg").value.trim();
    const isEl = document.documentElement.lang === "el";
    if (!name || !contact || !msg) {
      statusEl.textContent = isEl
        ? "Παρακαλούμε συμπληρώστε ονοματεπώνυμο, στοιχεία επικοινωνίας και περιγραφή έργου."
        : "Please fill in your name, contact details, and project description.";
      statusEl.classList.add("visible");
      return;
    }
    statusEl.textContent = isEl
      ? "Λειτουργία προεπισκόπησης: το αίτημά σας ελέγχθηκε επιτυχώς. Στην τελική έκδοση αποστέλλεται απευθείας στο info@atriumwindowsystems.com."
      : "Preview mode: your inquiry is validated. In the live version, this sends directly to info@atriumwindowsystems.com.";
    statusEl.classList.add("visible");
    form.reset();
  });
}
