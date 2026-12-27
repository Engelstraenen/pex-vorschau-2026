(function initBooking() {
  const suites = {
    standard: { img: "assets/img/standard-studio.jpg", size: "22 m²", nameKey: "suite.standard.name" },
    superior: { img: "assets/img/superior-studio.jpg", size: "25 m²", nameKey: "suite.superior.name" },
    apartment: { img: "assets/img/one-bedroom-apt.jpg", size: "35 m²", nameKey: "suite.apartment.name" }
  };

  const state = {
    checkin: "2027-05-14",
    checkout: "2027-05-19",
    adults: 2,
    children: 0,
    rooms: 1,
    suite: "superior",
    view: "sea",
    board: "bb"
  };

  const heroCheckin = document.getElementById("heroCheckin");
  const heroCheckout = document.getElementById("heroCheckout");
  const heroGuests = document.getElementById("heroGuests");
  const heroSuite = document.getElementById("heroSuite");
  const bkCheckin = document.getElementById("bkCheckin");
  const bkCheckout = document.getElementById("bkCheckout");

  const t = (key) => (window.PV_I18N ? window.PV_I18N.t(key) : key);

  function calcNights(a, b) {
    const d1 = new Date(a + "T12:00:00");
    const d2 = new Date(b + "T12:00:00");
    const diff = Math.round((d2 - d1) / 86400000);
    return diff > 0 ? diff : 1;
  }

  function render() {
    if (heroCheckin) heroCheckin.value = state.checkin;
    if (heroCheckout) heroCheckout.value = state.checkout;
    if (heroSuite) heroSuite.value = state.suite;
    if (bkCheckin) bkCheckin.value = state.checkin;
    if (bkCheckout) bkCheckout.value = state.checkout;

    const nights = calcNights(state.checkin, state.checkout);
    const isEl = window.PV_I18N && window.PV_I18N.lang === "el";
    const nightsText = isEl
      ? nights + (nights === 1 ? " Διανυκτέρευση" : " Διανυκτερεύσεις")
      : nights + (nights === 1 ? " Night" : " Nights");

    const nightsBadge = document.getElementById("nightsBadge");
    if (nightsBadge) nightsBadge.textContent = nightsText;

    const valAdults = document.getElementById("valAdults");
    const valChildren = document.getElementById("valChildren");
    const valRooms = document.getElementById("valRooms");
    if (valAdults) valAdults.textContent = String(state.adults);
    if (valChildren) valChildren.textContent = String(state.children);
    if (valRooms) valRooms.textContent = String(state.rooms);

    // Suite cards
    document.querySelectorAll(".suite-option").forEach((opt) => {
      const sel = opt.getAttribute("data-suite-opt") === state.suite;
      opt.classList.toggle("is-selected", sel);
      opt.setAttribute("aria-checked", String(sel));
    });

    // View & Board segments
    document.querySelectorAll("#viewOptions .seg-btn").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.getAttribute("data-view") === state.view);
    });
    document.querySelectorAll("#boardOptions .seg-btn").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.getAttribute("data-board") === state.board);
    });

    // Ledger summary
    const suiteMeta = suites[state.suite];
    const ledgerPhoto = document.getElementById("ledgerPhoto");
    const ledgerSuiteTag = document.getElementById("ledgerSuiteTag");
    if (ledgerPhoto) ledgerPhoto.src = suiteMeta.img;
    if (ledgerSuiteTag) ledgerSuiteTag.textContent = t(suiteMeta.nameKey) + " · " + suiteMeta.size;

    const sumDates = document.getElementById("sumDates");
    const sumNights = document.getElementById("sumNights");
    const sumOccupancy = document.getElementById("sumOccupancy");
    const sumView = document.getElementById("sumView");
    const sumBoard = document.getElementById("sumBoard");

    if (sumDates) sumDates.textContent = state.checkin + " → " + state.checkout;
    if (sumNights) sumNights.textContent = nightsText;
    if (sumOccupancy) {
      const occ = isEl
        ? state.adults + " Ενήλικες" + (state.children ? ", " + state.children + " Παιδιά" : "") + " · " + state.rooms + " Κατ."
        : state.adults + (state.adults === 1 ? " Adult" : " Adults") + (state.children ? ", " + state.children + (state.children === 1 ? " Child" : " Children") : "") + " · " + state.rooms + (state.rooms === 1 ? " Residence" : " Residences");
      sumOccupancy.textContent = occ;
    }
    if (sumView) sumView.textContent = t("view." + state.view);
    if (sumBoard) sumBoard.textContent = t("board." + state.board);
  }

  // Hero Bar Submit
  const heroForm = document.getElementById("heroBookingForm");
  if (heroForm) {
    heroForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (heroCheckin && heroCheckin.value) state.checkin = heroCheckin.value;
      if (heroCheckout && heroCheckout.value) state.checkout = heroCheckout.value;
      if (heroSuite) state.suite = heroSuite.value;
      if (heroGuests) {
        const g = heroGuests.value;
        if (g === "1") { state.adults = 1; state.children = 0; }
        else if (g === "2") { state.adults = 2; state.children = 0; }
        else if (g === "3") { state.adults = 2; state.children = 1; }
        else if (g === "4") { state.adults = 2; state.children = 2; }
      }
      render();
      const target = document.getElementById("booking");
      if (target) target.scrollIntoView({ behavior: "smooth" });
    });
  }

  // Date inputs
  if (bkCheckin) {
    bkCheckin.addEventListener("change", () => {
      if (bkCheckin.value) {
        state.checkin = bkCheckin.value;
        if (state.checkout <= state.checkin) {
          const next = new Date(state.checkin + "T12:00:00");
          next.setDate(next.getDate() + 3);
          state.checkout = next.toISOString().slice(0, 10);
        }
        render();
      }
    });
  }
  if (bkCheckout) {
    bkCheckout.addEventListener("change", () => {
      if (bkCheckout.value && bkCheckout.value > state.checkin) {
        state.checkout = bkCheckout.value;
        render();
      }
    });
  }

  // Steppers
  document.querySelectorAll(".step-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-step");
      const delta = Number(btn.getAttribute("data-delta"));
      const bounds = { adults: [1, 6], children: [0, 4], rooms: [1, 4] };
      const [min, max] = bounds[key];
      state[key] = Math.max(min, Math.min(max, state[key] + delta));
      render();
    });
  });

  // Suite selector buttons
  document.querySelectorAll(".suite-option").forEach((opt) => {
    opt.addEventListener("click", () => {
      state.suite = opt.getAttribute("data-suite-opt");
      render();
    });
  });

  // Residence gallery "Reserve This Residence" buttons
  document.querySelectorAll(".select-residence-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.suite = btn.getAttribute("data-select-suite");
      render();
      const target = document.getElementById("booking");
      if (target) target.scrollIntoView({ behavior: "smooth" });
    });
  });

  // View & Board segments
  document.querySelectorAll("#viewOptions .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.view = btn.getAttribute("data-view");
      render();
    });
  });
  document.querySelectorAll("#boardOptions .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.board = btn.getAttribute("data-board");
      render();
    });
  });

  // Form submit -> Demo Confirmation
  const form = document.getElementById("directBookingForm");
  const conf = document.getElementById("bookingConfirmation");
  const confRef = document.getElementById("confirmRef");
  const resetBtn = document.getElementById("resetBookingBtn");

  if (form && conf) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const code = "PVH-2027-" + String(Math.floor(1000 + Math.random() * 9000));
      if (confRef) confRef.textContent = code;
      form.hidden = true;
      conf.hidden = false;
    });
  }
  if (resetBtn && form && conf) {
    resetBtn.addEventListener("click", () => {
      conf.hidden = true;
      form.hidden = false;
    });
  }

  window.PV_BOOKING = {
    selectSuite(suiteKey, scrollToBooking) {
      if (suites[suiteKey]) {
        state.suite = suiteKey;
        render();
        if (scrollToBooking) {
          const target = document.getElementById("booking");
          if (target) target.scrollIntoView({ behavior: "smooth" });
        }
      }
    }
  };

  window.addEventListener("pv:langchange", render);
  render();
})();
