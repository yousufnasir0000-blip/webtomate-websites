/* Text used by scripts, in each site language */
const T = (() => {
  const all = {
    en: { close: "Close", menu: "Menu", sending: "Sending…", send: "Send request", play: "Play", pause: "Pause",
      ok: (n) => "<b>Thank you" + (n ? ", " + n : "") + ".</b> We'll reply within one business day on WhatsApp or email.",
      fail: (m) => "<b>Thanks for reaching out.</b> To make sure we get your message, please email us at <b>" + m + "</b>.",
      there: "", view: (m, w) => "Showing the " + m + " view (" + w + " px wide)", scaled: ", scaled to fit your screen.",
      modes: { desktop: "desktop", tablet: "tablet", mobile: "mobile" } },
    es: { close: "Cerrar", menu: "Menú", sending: "Enviando…", send: "Enviar solicitud", play: "Reproducir", pause: "Pausa",
      ok: (n) => "<b>Gracias" + (n ? ", " + n : "") + ".</b> Le responderemos en un día hábil por WhatsApp o correo electrónico.",
      fail: (m) => "<b>Gracias por escribirnos.</b> Para asegurarnos de recibir su mensaje, escríbanos a <b>" + m + "</b>.",
      there: "", view: (m, w) => "Vista " + m + " (" + w + " px de ancho)", scaled: ", ajustada a su pantalla.",
      modes: { desktop: "de escritorio", tablet: "de tableta", mobile: "móvil" } },
    fr: { close: "Fermer", menu: "Menu", sending: "Envoi…", send: "Envoyer la demande", play: "Lecture", pause: "Pause",
      ok: (n) => "<b>Merci" + (n ? ", " + n : "") + ".</b> Nous vous répondrons sous un jour ouvré par WhatsApp ou par e-mail.",
      fail: (m) => "<b>Merci de nous avoir écrit.</b> Pour être certain de recevoir votre message, écrivez-nous à <b>" + m + "</b>.",
      there: "", view: (m, w) => "Vue " + m + " (" + w + " px de large)", scaled: ", ajustée à votre écran.",
      modes: { desktop: "ordinateur", tablet: "tablette", mobile: "mobile" } }
  };
  return all[(document.documentElement.lang || "en").slice(0, 2)] || all.en;
})();

{
  // Paste your n8n webhook here (e.g. your Lead Engine: https://YOUR-N8N-DOMAIN/webhook/lead-intake).
  // Leave empty and the form shows a thank-you message with your email instead.
  const FORM_ENDPOINT = "";
  const CONTACT_EMAIL = "webtomate.agency@gmail.com";

  const btn = document.querySelector(".menu");
  const nav = document.querySelector(".nav");
  if (btn && nav) {
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? T.close : T.menu;
    });
  }

  const y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();

  // Pre-select a topic when arriving from links like contact.html#audit
  const topic = document.querySelector("#topic");
  if (topic && location.hash === "#audit") topic.value = "Free missed-call audit";

  document.querySelectorAll("#lead-form, #brief-form").forEach((form) => {
    const msg = form.querySelector(".formmsg");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const data = Object.fromEntries(fd.entries());
      // Gather every extra field (brief answers, ticked boxes) into the message saved in the portal
      const core = ["form-name", "company_website", "name", "email", "phone", "business", "industry", "topic", "message", "reply_by"];
      const extra = [];
      for (const k of new Set(fd.keys())) { if (!core.includes(k)) { const v = fd.getAll(k).filter(Boolean).join(", "); if (v) extra.push(k.replace(/_/g, " ") + ": " + v); } }
      data.details = extra.join("\n");
      data.source = "webtomate.com";
      data.page = location.pathname;
      const sendBtn = form.querySelector("button[type=submit]");
      sendBtn.disabled = true;
      sendBtn.textContent = T.sending;
      let ok = false;
      // 1) Save the lead in the Webtomate portal (Supabase); only "insert" is allowed for visitors
      try {
        const r2 = await fetch("https://onxlobsdacsazkghurfy.supabase.co/rest/v1/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json", apikey: "sb_publishable_8Gy50040_poSuyyxtJjB4g_-2M5wvFA", Prefer: "return=minimal" },
          body: JSON.stringify({ name: data.name || null, email: data.email || null, phone: data.phone || null, business: data.business || null, industry: data.industry || null, topic: data.topic || null, message: ((data.reply_by ? "[Reply by " + data.reply_by + "] " : "") + (data.message || "") + (data.details ? "\n\n" + data.details : "")) || null, source: "website (" + (document.documentElement.lang || "en") + ")", page: location.pathname })
        });
        ok = ok || r2.ok;
      } catch (err) {}
      // 2) Optional: also send the lead to your n8n webhook
      if (FORM_ENDPOINT) {
        try {
          const r = await fetch(FORM_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
          });
          ok = ok || r.ok;
        } catch (err) {}
      }
      msg.innerHTML = ok
        ? T.ok(escapeHtml(data.name || T.there))
        : T.fail(CONTACT_EMAIL);
      msg.classList.add("show");
      if (ok) form.reset();
      sendBtn.disabled = false;
      sendBtn.textContent = T.send;
      msg.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
}

/* Live device preview: Desktop / Tablet / Mobile */
{
  const sizes = { desktop: [1366, 820], tablet: [820, 1100], mobile: [390, 780] };
  document.querySelectorAll("[data-device]").forEach((wrap) => {
    const stage = wrap.querySelector(".stage");
    const vp = wrap.querySelector(".viewport");
    const frame = vp.querySelector("iframe");
    const note = wrap.querySelector(".size-note");
    let mode = "desktop", loaded = false;
    const fit = () => {
      const [w, h] = sizes[mode];
      const pad = mode === "mobile" ? 16 : 2;
      const avail = stage.clientWidth - parseFloat(getComputedStyle(stage).paddingLeft) * 2 - pad;
      const s = Math.min(1, avail / w);
      frame.style.width = w + "px"; frame.style.height = h + "px";
      frame.style.transform = "scale(" + s + ")";
      vp.style.width = Math.round(w * s) + pad + "px";
      vp.style.height = Math.round(h * s) + pad + "px";
      vp.classList.toggle("mobile", mode === "mobile");
      if (note) note.textContent = T.view(T.modes[mode], w) + (s < 1 ? T.scaled : ".");
    };
    const load = () => { if (!loaded) { frame.src = frame.dataset.src; loaded = true; frame.addEventListener("load", () => { const w = vp.querySelector(".wait"); if (w) w.remove(); }); } };
    wrap.querySelectorAll(".seg button").forEach((b) => b.addEventListener("click", () => {
      mode = b.dataset.size;
      wrap.querySelectorAll(".seg button").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
      fit(); load();
    }));
    const ro = new ResizeObserver(fit); ro.observe(stage);
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) { load(); io.disconnect(); } }, { rootMargin: "200px" });
      io.observe(wrap);
    } else load();
    fit();
  });
}

/* Step-by-step walkthrough player */
{
  document.querySelectorAll("[data-player]").forEach((pl) => {
    const steps = JSON.parse(pl.querySelector("script[type='application/json']").textContent);
    const body = pl.querySelector(".body");
    const prog = pl.querySelector(".prog");
    const list = pl.querySelectorAll(".steplist button");
    const playBtn = pl.querySelector(".play");
    let i = 0, timer = null;
    prog.innerHTML = steps.map(() => "<i></i>").join("");
    const show = (n) => {
      i = (n + steps.length) % steps.length;
      const [k, t] = steps[i];
      body.innerHTML = steps.slice(Math.max(0, i - 2), i + 1).map((s, n, arr) => {
        const idx = i - (arr.length - 1 - n);
        return '<div class="bubble' + (idx === 0 ? "" : " sys") + '"' + (n < arr.length - 1 ? ' style="opacity:.55;animation:none"' : "") + '><small>' + s[0] + "</small>" + s[1] + "</div>";
      }).join("");
      prog.querySelectorAll("i").forEach((x, j) => x.classList.toggle("on", j <= i));
      list.forEach((b, j) => b.setAttribute("aria-current", j === i ? "true" : "false"));
    };
    const stop = () => { clearInterval(timer); timer = null; playBtn.textContent = T.play; };
    const play = () => { timer = setInterval(() => { if (i === steps.length - 1) stop(); else show(i + 1); }, 3200); playBtn.textContent = T.pause; };
    if (!playBtn) return;
    playBtn.addEventListener("click", () => { if (timer) stop(); else { if (i === steps.length - 1) show(0); play(); } });
    pl.querySelector(".prev").addEventListener("click", () => { stop(); show(i - 1); });
    pl.querySelector(".next").addEventListener("click", () => { stop(); show(i + 1); });
    list.forEach((b, j) => b.addEventListener("click", () => { stop(); show(j); }));
    show(0);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) { play(); io.disconnect(); } }, { threshold: 0.5 });
      io.observe(pl);
    }
  });
}

/* Light / dark mode toggle: dark by default, the choice is kept on every page */
{
  const root = document.documentElement;
  const btn = document.querySelector(".theme");
  if (btn) btn.addEventListener("click", () => {
    const next = root.getAttribute("data-mode") === "light" ? "dark" : "light";
    root.setAttribute("data-mode", next);
    try { localStorage.setItem("wt-mode", next); } catch (e) {}
    try { sessionStorage.setItem("wt-mode", next); } catch (e) {}
    try { document.cookie = "wt-mode=" + next + ";path=/;max-age=31536000;SameSite=Lax"; } catch (e) {}
  });
}

/* Scroll reveal + number count-up (skipped when the visitor prefers less motion) */
{
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const els = document.querySelectorAll(".head, .card, .leaks > div, .steps > div, .mod, .price, .faq details, .stats > div, .ticks li, .shot, .flow, .browser, .note");
  if (!calm && "IntersectionObserver" in window) {
    els.forEach((el) => el.classList.add("reveal"));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const sib = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
        el.style.transitionDelay = Math.min(sib, 6) * 70 + "ms";
        el.classList.add("in");
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach((el) => io.observe(el));
    const nums = document.querySelectorAll("[data-count]");
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target, end = +el.dataset.count, t0 = performance.now();
        const tick = (t) => { const p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
        io2.unobserve(el);
      });
    }, { threshold: 0.6 });
    nums.forEach((n) => io2.observe(n));
  }
}

/* Colour theme picker (remembered on every page) */
{
  const root = document.documentElement;
  const btn = document.querySelector(".palette-btn");
  const pop = document.querySelector(".popover");
  if (btn && pop) {
    const mark = () => { const cur = root.getAttribute("data-accent") || "cobalt"; pop.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.accent === cur ? "true" : "false")); };
    btn.addEventListener("click", (e) => { e.stopPropagation(); const o = pop.classList.toggle("open"); btn.setAttribute("aria-expanded", o ? "true" : "false"); mark(); });
    document.addEventListener("click", (e) => { if (!pop.contains(e.target)) { pop.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") pop.classList.remove("open"); });
    pop.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      const a = b.dataset.accent;
      if (a === "cobalt") root.removeAttribute("data-accent"); else root.setAttribute("data-accent", a);
      try { localStorage.setItem("wt-accent", a); } catch (e) {}
      try { document.cookie = "wt-accent=" + a + ";path=/;max-age=31536000;SameSite=Lax"; } catch (e) {}
      mark();
    }));
  }
}

/* Missed-call calculator */
{
  const loc = { es: "es-US", fr: "fr-CA" }[document.documentElement.lang] || "en-US";
  /* calc currency v1: follow the header currency switcher (sliders stay in USD, display converts) */
  const CUR = { USD: 1, GBP: 0.79, CAD: 1.38, EUR: 0.92 };
  const curCode = () => { const c = document.documentElement.getAttribute("data-cur"); return CUR[c] ? c : "USD"; };
  const money = (n) => new Intl.NumberFormat(loc, { style: "currency", currency: curCode(), maximumFractionDigits: 0 }).format(Math.round(n * CUR[curCode()]));
  document.querySelectorAll("[data-calc]").forEach((c) => {
    const w = c.querySelector(".c-w"), v = c.querySelector(".c-v"), r = c.querySelector(".c-r"), ind = c.querySelector(".c-ind");
    const run = () => {
      /* calc fix v2: customers rounded to 1 decimal, revenue built from that same number so everything on screen matches */
      const lost = Math.round((+w.value) * 4.33 * (+r.value / 100) * 10) / 10;
      const month = Math.round(lost * +v.value);
      c.querySelector(".o-w").textContent = w.value;
      c.querySelector(".o-v").textContent = money(+v.value);
      c.querySelector(".o-r").textContent = r.value + "%";
      c.querySelector(".r-m").textContent = money(month);
      c.querySelector(".r-y").textContent = money(month * 12);
      c.querySelector(".r-c").textContent = lost.toLocaleString(loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      const lab = v.closest("label"); if (lab && lab.firstChild && lab.firstChild.nodeType === 3) lab.firstChild.nodeValue = lab.firstChild.nodeValue.replace(/\([^)]*\)/, "(" + curCode() + ")");
    };
    new MutationObserver(run).observe(document.documentElement, { attributes: true, attributeFilter: ["data-cur"] });
    ind.addEventListener("change", () => { const [a, b, d] = ind.value.split(","); w.value = a; v.value = b; r.value = d; run(); });
    [w, v, r].forEach((x) => x.addEventListener("input", run));
    run();
  });
}
/* label table cells for small screens */
document.querySelectorAll("table.stack").forEach((t) => {
  const heads = Array.from(t.querySelectorAll("thead th")).map((h) => h.textContent);
  t.querySelectorAll("tbody tr").forEach((tr) => Array.from(tr.children).forEach((td, i) => td.setAttribute("data-l", heads[i] || "")));
});

/* v9 motion: progress bar, hero word reveal, card spotlight */
{
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bar = document.querySelector(".progress");
  if (bar) {
    let ticking = false;
    const upd = () => { const h = document.documentElement; const max = h.scrollHeight - h.clientHeight; bar.style.transform = "scaleX(" + (max > 0 ? h.scrollTop / max : 0) + ")"; ticking = false; };
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }
  const h1 = document.querySelector(".hero h1");
  if (h1 && !calm && h1.children.length === 0) {
    const words = h1.textContent.trim().split(/\s+/);
    h1.setAttribute("aria-label", h1.textContent.trim());
    h1.innerHTML = words.map((w, i) => '<span class="w" aria-hidden="true" style="animation-delay:' + (i * 70) + 'ms">' + w.replace(/</g, "&lt;") + "</span>").join(" ");
  }
  if (!calm && window.matchMedia("(hover: hover)").matches) {
    document.addEventListener("pointermove", (ev) => {
      const c = ev.target.closest && ev.target.closest(".card");
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", ev.clientX - r.left + "px");
      c.style.setProperty("--my", ev.clientY - r.top + "px");
    }, { passive: true });
  }
}

/* v9 live agent demo: plays each situation step by step */
{
  const box = document.querySelector(".agentdemo");
  if (box) {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tabs = Array.from(box.querySelectorAll(".adtabs button"));
    const scns = Array.from(box.querySelectorAll(".scn"));
    let idx = 0, timer = null, visible = false, started = false;
    const stop = () => { clearTimeout(timer); timer = null; };
    const play = (i) => {
      stop(); idx = i;
      tabs.forEach((t, j) => t.setAttribute("aria-selected", j === i ? "true" : "false"));
      scns.forEach((s, j) => { s.hidden = j !== i; });
      const sc = scns[i];
      const steps = Array.from(sc.querySelectorAll("[data-step]")).sort((a, b) => a.dataset.step - b.dataset.step);
      const typing = sc.querySelector(".typing");
      steps.forEach((el) => el.classList.remove("show", "on", "cur"));
      if (calm) { steps.forEach((el) => el.classList.add("show", "on")); return; }
      let k = 0;
      const next = () => {
        if (!visible) { timer = setTimeout(next, 400); return; }
        if (k >= steps.length) { timer = setTimeout(() => play((idx + 1) % scns.length), 4200); return; }
        const el = steps[k];
        if (el.classList.contains("msg") && el.classList.contains("b") && typing) {
          typing.classList.add("on");
          el.parentElement.after(typing);
          timer = setTimeout(() => { typing.classList.remove("on"); show(el); }, 1100);
          return;
        }
        show(el);
      };
      const show = (el) => {
        sc.querySelectorAll(".node.cur").forEach((n) => n.classList.remove("cur"));
        el.classList.add("show");
        if (el.classList.contains("node")) el.classList.add("on", "cur");
        k++;
        const wait = el.classList.contains("msg") ? 1300 : el.classList.contains("node") ? 650 : 750;
        timer = setTimeout(next, wait);
      };
      next();
    };
    tabs.forEach((t, j) => t.addEventListener("click", () => play(j)));
    box.querySelector(".replay").addEventListener("click", () => play(idx));
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => {
        visible = en.some((x) => x.isIntersecting);
        if (visible && !started) { started = true; play(0); }
      }, { threshold: 0.25 }).observe(box);
    } else { visible = true; play(0); }
  }
}

/* ---- Agent library filter ---- */
(function () {
  var box = document.querySelector('.filters'); var grid = document.querySelector('[data-agents]');
  if (!box || !grid) return;
  var count = document.querySelector('.filter-count'); var tpl = count ? count.textContent.replace(/\d+/, '{n}') : '';
  function apply(f) {
    var n = 0;
    grid.querySelectorAll('.card.agent').forEach(function (c) {
      var show = f === 'all' || (' ' + c.getAttribute('data-fits') + ' ').indexOf(' ' + f + ' ') > -1;
      c.hidden = !show; if (show) n++; c.style.order = (f !== 'all' && c.getAttribute('data-primary') === f) ? '-1' : '';
    });
    box.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-filter') === f ? 'true' : 'false'); });
    if (count) count.textContent = tpl.replace('{n}', n);
  }
  box.addEventListener('click', function (e) { var b = e.target.closest('button[data-filter]'); if (b) apply(b.getAttribute('data-filter')); });
  var h = (location.hash || '').replace('#', ''); if (h && box.querySelector('[data-filter="' + h + '"]')) apply(h);
})();

/* Floating contact button: WhatsApp / email / message */
(function () {
  var reach = document.querySelector("[data-reach]");
  if (!reach) return;
  var btn = reach.querySelector(".reach-btn"), panel = reach.querySelector(".reach-panel");
  function set(open) { btn.setAttribute("aria-expanded", open ? "true" : "false"); panel.hidden = !open; reach.classList.toggle("open", open); }
  btn.addEventListener("click", function () { set(panel.hidden); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { set(false); btn.focus(); } });
  document.addEventListener("click", function (e) { if (!reach.contains(e.target)) set(false); });
})();

/* Cookie consent: Google Analytics loads only after the visitor clicks Accept */
(function () {
  var id = window.WT_GTAG, bar = document.querySelector("[data-cookie]");
  if (!id || !bar) return;
  function get() { try { return localStorage.getItem("wt-consent"); } catch (e) { var m = document.cookie.match(/(?:^|; )wt-consent=(yes|no)/); return m ? m[1] : null; } }
  function set(v) { try { localStorage.setItem("wt-consent", v); } catch (e) {} document.cookie = "wt-consent=" + v + "; max-age=31536000; path=/; SameSite=Lax"; }
  function load() {
    if (window.__wtGa) return; window.__wtGa = true;
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); }; gtag("js", new Date());
    var s = document.createElement("script"); s.async = true;
    s.src = "https://www.googletagmanager.com/" + (id.indexOf("GTM-") === 0 ? "gtm.js?id=" : "gtag/js?id=") + id;
    document.head.appendChild(s); if (id.indexOf("G-") === 0) gtag("config", id);
  }
  var c = get();
  if (c === "yes") load(); else if (c !== "no") bar.hidden = false;
  bar.addEventListener("click", function (e) {
    var b = e.target.closest("[data-consent]"); if (!b) return;
    var v = b.getAttribute("data-consent"); set(v); bar.hidden = true; if (v === "yes") load();
  });
  document.querySelectorAll("[data-cookie-settings]").forEach(function (b) { b.addEventListener("click", function () { bar.hidden = false; }); });
})();

/* Copy email address */
document.querySelectorAll("[data-copy]").forEach(function (b) {
  b.addEventListener("click", function () {
    var v = b.getAttribute("data-copy"), label = b.textContent;
    function done() { b.textContent = "✓"; setTimeout(function () { b.textContent = label; }, 1600); }
    if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, done); else { var t = document.createElement("textarea"); t.value = v; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) {} t.remove(); done(); }
  });
});

/* agent demo video industry tabs */
document.querySelectorAll("[data-vtabs]").forEach(function (g) {
  var v = g.closest(".wrap").querySelector(".video video");
  g.addEventListener("click", function (ev) {
    var b = ev.target.closest("button[data-v]"); if (!b || !v) return;
    g.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    v.pause(); v.setAttribute("poster", b.getAttribute("data-p")); v.src = b.getAttribute("data-v"); v.load(); v.play().catch(function () {});
  });
});

/* pricing v2: industry tabs (also opens pricing.html#law-firms etc.) */
document.querySelectorAll(".ptabs").forEach(function (g) {
  var panels = document.querySelectorAll("[data-panel]");
  function show(s) {
    var ok = false;
    panels.forEach(function (p) { var on = p.getAttribute("data-panel") === s; p.hidden = !on; if (on) ok = true; });
    if (!ok) return false;
    g.querySelectorAll("button[data-ind]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-ind") === s ? "true" : "false"); });
    return true;
  }
  g.addEventListener("click", function (ev) { var b = ev.target.closest("button[data-ind]"); if (b) show(b.getAttribute("data-ind")); });
  var h = (location.hash || "").slice(1);
  if (h && show(h)) { var t = document.getElementById("packages"); if (t) setTimeout(function () { t.scrollIntoView(); }, 300); }
});

/* descender fix v2: after a split heading has revealed, open its word masks so no letter is ever clipped */
(function () {
  var mark = function (el) { setTimeout(function () { el.classList.add("wt-open"); }, 1300); };
  var go = function () {
    document.querySelectorAll(".splitting:not([data-wto])").forEach(function (el) {
      el.setAttribute("data-wto", "1");
      if (el.classList.contains("seen")) { mark(el); return; }
      new MutationObserver(function (m, o) { if (el.classList.contains("seen")) { o.disconnect(); mark(el); } }).observe(el, { attributes: true, attributeFilter: ["class"] });
    });
  };
  go(); window.addEventListener("load", go); setTimeout(go, 1500);
})();

/* lang memory v1: the language you pick stays while you browse (Dec 8 2026) */
(function () {
  var nav = document.querySelector('nav.lang'); if (!nav) return;
  var cur = (document.documentElement.lang || 'en').slice(0, 2);
  var base = function (u) { try { u = new URL(u, location.href).pathname; } catch (e) {} u = u.replace(/\/index(\.html)?$/, '/').replace(/\.html$/, ''); return u.replace(/\/(es|fr)(\/[^\/]*)$/, '$2'); };
  nav.querySelectorAll('a[hreflang]').forEach(function (a) {
    a.addEventListener('click', function () { try { localStorage.setItem('wt-lang', a.getAttribute('hreflang')); } catch (e) {} });
  });
  var saved = null; try { saved = localStorage.getItem('wt-lang'); } catch (e) {}
  if (!saved || saved === cur || /[?&]lang=keep/.test(location.search)) return;
  var t = nav.querySelector('a[hreflang="' + saved + '"]'); if (!t) return;
  /* only jump when that language has this same page (never to a fallback page) */
  if (base(t.getAttribute('href')) !== base(location.pathname)) return;
  location.replace(new URL(t.getAttribute('href'), location.href).href + location.hash);
})();
