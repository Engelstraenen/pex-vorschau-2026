(() => {
  document.documentElement.classList.add("js");

  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  const expRoot = document.querySelector("[data-explainer]");
  if (expRoot) {
    const tabs = [...expRoot.querySelectorAll("[data-exp-tab]")];
    const nodes = [...expRoot.querySelectorAll("[data-exp-node]")];
    const capTitle = expRoot.querySelector("[data-exp-title]");
    const capBody = expRoot.querySelector("[data-exp-body]");
    const stepNum = expRoot.querySelector("[data-exp-counter]");
    let idx = 0;
    let timer = null;

    const activate = (n, manual) => {
      idx = n % tabs.length;
      tabs.forEach((t, i) => {
        t.classList.toggle("is-active", i === idx);
        t.setAttribute("aria-selected", i === idx ? "true" : "false");
      });
      nodes.forEach((nd, i) => nd.classList.toggle("is-on", i <= idx));
      const cur = tabs[idx];
      if (capTitle) capTitle.textContent = cur.dataset.title || "";
      if (capBody) capBody.textContent = cur.dataset.body || "";
      if (stepNum) stepNum.textContent = "0" + (idx + 1) + " / 0" + tabs.length;
      if (manual && timer) { clearInterval(timer); timer = setInterval(() => activate(idx + 1, false), 5000); }
    };

    tabs.forEach((t, i) => t.addEventListener("click", () => activate(i, true)));
    activate(0, false);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      timer = setInterval(() => activate(idx + 1, false), 5000);
    }
  }

  const root = document.querySelector("[data-configurator]");
  if (!root) return;
  const mode = root.dataset.mode || "demo";
  const slug = root.dataset.slug || "";
  const form = root.querySelector("form");
  const steps = [...root.querySelectorAll(".fstep")];
  const qs = [...steps[1].querySelectorAll(".q")];
  const bar = root.querySelector(".progress span");
  const stepLabel = root.querySelector("[data-step-label]");
  const chips = root.querySelector("[data-chips]");
  const nav = root.querySelector(".cfg-nav");
  const backBtn = root.querySelector("[data-back]");
  const subBtn = root.querySelector("[data-submit]");
  const hint = root.querySelector("[data-tap-hint]");
  const err = root.querySelector(".err");
  const res = root.querySelector(".result");
  const dl = res.querySelector("dl");
  const labels = JSON.parse(root.dataset.labels || "{}");
  const editLbl = root.dataset.edit || "Change";
  const defaultErr = err.textContent;
  const sendErr = root.dataset.sendError || defaultErr;
  const sendingLbl = root.dataset.sending || "...";
  const submitLbl = subBtn.textContent;
  const screens = 1 + qs.length + 1;
  let step = 0, q = 0, adv = null;

  const screenIdx = () => (step === 0 ? 0 : step === 1 ? 1 + q : screens - 1);

  const renderChips = () => {
    chips.innerHTML = "";
    const add = (name, goStep, goQ) => {
      const checked = form.querySelector("input[name=\"" + name + "\"]:checked");
      if (!checked) return;
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.title = editLbl;
      const strong = document.createElement("b");
      strong.textContent = (labels[name] || name) + ": ";
      b.appendChild(strong);
      b.appendChild(document.createTextNode(checked.value));
      b.addEventListener("click", () => { step = goStep; q = goQ; render(); });
      li.appendChild(b);
      chips.appendChild(li);
    };
    const r0 = steps[0].querySelector("input[type=\"radio\"]");
    if (r0) add(r0.name, 0, 0);
    qs.forEach((el, qi) => {
      const r = el.querySelector("input[type=\"radio\"]");
      if (r) add(r.name, 1, qi);
    });
    chips.hidden = !chips.children.length;
  };

  const render = () => {
    steps.forEach((s, i) => { s.hidden = i !== step; });
    if (step === 1) qs.forEach((el, i) => { el.hidden = i !== q; });
    const pct = Math.round(((screenIdx() + 1) / screens) * 100);
    bar.style.width = pct + "%";
    stepLabel.textContent = (step + 1) + "/3";
    const isStart = step === 0;
    const isFinal = step === 2;
    nav.hidden = isStart;
    backBtn.hidden = isStart;
    subBtn.hidden = !isFinal;
    if (hint) hint.hidden = isFinal;
    err.hidden = true;
    err.textContent = defaultErr;
    renderChips();
    if (isFinal) {
      const first = steps[2].querySelector("input");
      if (first) setTimeout(() => first.focus(), 40);
    }
  };

  const advance = () => {
    clearTimeout(adv);
    adv = setTimeout(() => {
      if (step === 0) { step = 1; q = 0; render(); }
      else if (step === 1) {
        if (q < qs.length - 1) { q++; render(); }
        else { step = 2; render(); }
      }
    }, 115);
  };

  root.querySelectorAll(".opt input[type=\"radio\"]").forEach((inp) => {
    inp.addEventListener("change", () => {
      const group = inp.closest(".opts");
      if (group) group.querySelectorAll(".opt").forEach((l) => l.classList.remove("is-picked"));
      const lbl = inp.closest(".opt");
      if (lbl) lbl.classList.add("is-picked");
      advance();
    });
  });

  backBtn.addEventListener("click", () => {
    clearTimeout(adv);
    if (step === 2) { step = 1; q = qs.length - 1; }
    else if (step === 1 && q > 0) { q--; }
    else { step = 0; q = 0; }
    render();
  });

  const showResult = (fd) => {
    dl.innerHTML = "";
    for (const [k, v] of fd.entries()) {
      if (!v || k === "consent" || k === "website" || k === "slug") continue;
      const dt = document.createElement("dt");
      dt.textContent = labels[k] || k;
      const dd = document.createElement("dd");
      dd.textContent = String(v);
      dl.append(dt, dd);
    }
    form.hidden = true;
    res.hidden = false;
  };

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const req = [...steps[2].querySelectorAll("[required]")];
    const ok = req.every((el) => (el.type === "checkbox" ? el.checked : el.value.trim() !== ""));
    if (!ok) {
      err.textContent = defaultErr;
      err.hidden = false;
      return;
    }
    const fd = new FormData(form);
    if (mode === "live") {
      subBtn.disabled = true;
      subBtn.textContent = sendingLbl;
      err.hidden = true;
      try {
        const payload = { slug, url: window.location.href };
        for (const [k, v] of fd.entries()) payload[k] = String(v);
        const r = await fetch("/submit.php", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await r.json().catch(() => ({}));
        if (!r.ok || !data.ok) throw new Error(data.error || "submit_failed");
        showResult(fd);
      } catch (_e) {
        err.textContent = sendErr;
        err.hidden = false;
      } finally {
        subBtn.disabled = false;
        subBtn.textContent = submitLbl;
      }
    } else {
      showResult(fd);
    }
  });

  root.querySelector("[data-restart]").addEventListener("click", () => {
    form.reset();
    root.querySelectorAll(".opt.is-picked").forEach((l) => l.classList.remove("is-picked"));
    form.hidden = false;
    res.hidden = true;
    step = 0;
    q = 0;
    render();
  });

  render();
})();
