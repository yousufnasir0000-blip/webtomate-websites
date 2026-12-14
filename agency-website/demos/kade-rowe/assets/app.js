/* Kade & Rowe — motion + features (GSAP + ScrollTrigger + Lenis, self-hosted). Multi-page, or one-file preview (window.KR_SPA). */
(function () {
  "use strict";
  var d = document, W = window, root = d.documentElement;
  var calm = W.matchMedia("(prefers-reduced-motion: reduce)").matches, SPA = !!W.KR_SPA;
  var desk = function () { return W.matchMedia("(min-width: 901px)").matches; };
  var fine = W.matchMedia("(hover:hover) and (pointer:fine)").matches;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var sess = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  if (calm) root.classList.add("calm");
  var g = W.gsap, ST = W.ScrollTrigger, motion = !!(g && ST && !calm);
  if (motion) g.registerPlugin(ST);

  /* ================= GLOBAL ================= */
  var saved = store.get("kr-mode"); if (saved) root.setAttribute("data-mode", saved);
  d.querySelectorAll(".mode").forEach(function (b) {
    b.addEventListener("click", function () {
      var next = root.getAttribute("data-mode") === "light" ? "dark" : "light";
      var swap = function () { root.setAttribute("data-mode", next); store.set("kr-mode", next); };
      if (!d.startViewTransition || calm) { swap(); return; }
      var r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      try { d.startViewTransition(swap).ready.then(function () { root.animate({ clipPath: ["circle(0 at " + x + "px " + y + "px)", "circle(" + R + "px at " + x + "px " + y + "px)"] }, { duration: 750, easing: "cubic-bezier(.7,0,.2,1)", pseudoElement: "::view-transition-new(root)" }); }); } catch (e) { swap(); }
    });
  });
  var menu = d.querySelector(".menu");
  var toggleMenu = function (f) { var o = menu.classList.toggle("open", f); d.body.style.overflow = o ? "hidden" : ""; };
  d.querySelectorAll("[data-menu]").forEach(function (b) { b.addEventListener("click", function () { toggleMenu(); }); });

  /* Chicago time on the "on call" card */
  var tick = function () { var t = new Date().toLocaleTimeString("en-US", { timeZone: "America/Chicago", hour: "numeric", minute: "2-digit" }); d.querySelectorAll("[data-chi]").forEach(function (e) { e.textContent = t + " CT"; }); };
  tick(); setInterval(tick, 20000);

  var lenis = null;
  if (motion && W.Lenis) { lenis = new W.Lenis({ duration: 1.15, smoothWheel: true }); lenis.on("scroll", ST.update); g.ticker.add(function (t) { lenis.raf(t * 1000); }); g.ticker.lagSmoothing(0); }
  var toTop = function () { if (lenis) lenis.scrollTo(0, { immediate: true }); W.scrollTo(0, 0); };

  var ring = d.querySelector(".cur-ring"), dot = d.querySelector(".cur");
  if (motion && fine && ring) {
    var cx = innerWidth / 2, cy = innerHeight / 2, rx = cx, ry = cy;
    d.addEventListener("pointermove", function (e) {
      cx = e.clientX; cy = e.clientY; dot.style.transform = "translate(" + cx + "px," + cy + "px)";
      var m = e.target.closest && e.target.closest(".btn,.icobtn,.wa");
      d.querySelectorAll(".mag").forEach(function (o) { if (o !== m) { o.classList.remove("mag"); g.to(o, { x: 0, y: 0, duration: .6, ease: "elastic.out(1,.4)" }); } });
      if (m) { var r = m.getBoundingClientRect(); m.classList.add("mag"); g.to(m, { x: (e.clientX - r.left - r.width / 2) * .28, y: (e.clientY - r.top - r.height / 2) * .35, duration: .4, ease: "power3.out" }); }
    });
    g.ticker.add(function () { rx += (cx - rx) * .17; ry += (cy - ry) * .17; ring.style.transform = "translate(" + rx + "px," + ry + "px)"; });
    d.addEventListener("pointerover", function (e) {
      var v = e.target.closest && e.target.closest(".rc,.tm,.post,.file"), h = e.target.closest && e.target.closest("a,button,summary,input,select,textarea");
      ring.classList.toggle("view", !!v); ring.classList.toggle("hov", !v && !!h);
    });
  } else if (ring) { ring.remove(); dot.remove(); }

  var hdr = d.querySelector(".hdr"), prog = d.querySelector(".prog"), lastY = 0;
  var onScroll = function (y, max) { hdr.classList.toggle("solid", y > 40); hdr.classList.toggle("hide", y > 500 && y > lastY && !menu.classList.contains("open")); lastY = y; if (prog) prog.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")"; };
  if (lenis) lenis.on("scroll", function (l) { onScroll(l.scroll, l.limit); }); else W.addEventListener("scroll", function () { onScroll(W.scrollY, root.scrollHeight - innerHeight); }, { passive: true });

  /* curtain: red/black shutters */
  var cur = d.querySelector(".curtain"), bars = cur ? cur.querySelectorAll("i") : [];
  var curtainIn = function (cb) { if (!motion) { cb(); return; } cur.style.visibility = "visible"; g.fromTo(bars, { scaleY: 0, transformOrigin: "bottom" }, { scaleY: 1, duration: .55, ease: "expo.in", stagger: .05, onComplete: cb }); };
  var curtainOut = function () { if (!motion) return; cur.style.visibility = "visible"; g.fromTo(bars, { scaleY: 1, transformOrigin: "top" }, { scaleY: 0, duration: .7, ease: "expo.out", stagger: .05, delay: .05, onComplete: function () { cur.style.visibility = "hidden"; } }); };

  /* ================= PAGE ================= */
  var cleanups = [];
  function initPage(main, first) {
    cleanups.forEach(function (f) { try { f(); } catch (e) {} }); cleanups = [];
    features(main);
    if (!motion) { main.querySelectorAll(".reveal").forEach(function (r) { r.style.opacity = 1; r.style.transform = "none"; }); return; }
    var start = first && d.querySelector(".loader") ? 2.4 : (SPA && !first ? .6 : .2);

    /* split headings */
    main.querySelectorAll(".head h2, .big, .prose h2, .consult h2").forEach(function (h) {
      if (h.dataset.split) return; h.dataset.split = 1;
      var walk = function (node) { [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) { var fr = d.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach(function (w) { if (!w) return; if (/^\s+$/.test(w)) { fr.appendChild(d.createTextNode(w)); return; } var o = d.createElement("span"); o.className = "sw"; o.innerHTML = "<span></span>"; o.firstChild.textContent = w; fr.appendChild(o); }); n.replaceWith(fr); }
        else if (n.nodeType === 1 && !n.classList.contains("sw")) walk(n); }); };
      walk(h);
      g.from(h.querySelectorAll(".sw>span"), { yPercent: 110, rotate: 6, duration: 1.1, ease: "expo.out", stagger: .05, scrollTrigger: { trigger: h, start: "top 86%" } });
    });
    ST.batch(main.querySelectorAll(".reveal"), { start: "top 90%", once: true, onEnter: function (b) { g.to(b, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: .08 }); } });

    /* ---------- HERO v2: red field, cut-out, layered words, 6-chapter scroll film ---------- */
    var hero = main.querySelector(".hero");
    if (hero) {
      var man = hero.querySelector(".hman"), word = hero.querySelector(".hword"), wds = hero.querySelectorAll(".wd"), chips = hero.querySelectorAll(".chip");
      /* intro */
      g.from(hero.querySelector(".hfield"), { scale: 1.4, opacity: 0, duration: 1.6, ease: "expo.out", delay: start - .3 });
      g.from(wds[0].querySelectorAll(".c"), { yPercent: 110, rotateX: -80, opacity: 0, duration: 1.4, ease: "expo.out", stagger: .05, delay: start });
      g.from(man, { yPercent: 18, opacity: 0, duration: 1.6, ease: "expo.out", delay: start + .2 });
      g.from(chips, { scale: 0, opacity: 0, duration: 1, ease: "back.out(1.8)", stagger: .12, delay: start + .9 });
      g.from(hero.querySelectorAll(".in .kick, .in h1, .in .lede, .in .btn, .oncall"), { y: 34, opacity: 0, duration: 1.1, ease: "expo.out", stagger: .07, delay: start + .5 });
      chips.forEach(function (c, i) { g.to(c, { y: i % 2 ? 14 : -14, duration: 2.6 + i * .4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: start + 2 }); });
      /* mouse depth: word, man and chips move at different speeds */
      var pmv = function (e) { var x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
        g.to(word, { x: x * -40, y: y * -20, duration: 1.2, ease: "power3.out", overwrite: "auto" });
        g.to(man.querySelector("img"), { x: x * 24, y: y * 10, duration: 1.2, ease: "power3.out", overwrite: "auto" });
        g.to(hero.querySelector(".hsky img"), { x: x * -14, duration: 1.4, ease: "power3.out", overwrite: "auto" }); };
      hero.addEventListener("pointermove", pmv);
      /* word swap helper */
      var swap = function (tl, from, to, at) {
        tl.to(from.querySelectorAll(".c"), { yPercent: -110, rotateX: 80, opacity: 0, stagger: .02, duration: .25, ease: "power2.in" }, at)
          .set(from, { visibility: "hidden" }, at + .35).set(to, { visibility: "visible" }, at + .35)
          .fromTo(to.querySelectorAll(".c"), { yPercent: 110, rotateX: -80, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, stagger: .02, duration: .3, ease: "power3.out" }, at + .35);
      };
      var sc = hero.querySelector(".scene"), strips = sc.querySelectorAll(".strips i"), ws = sc.querySelectorAll(".w"), clk = hero.querySelector(".clockp .t"), CK = { m: 0 };
      var tl = g.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: desk() ? "+=650%" : "+=480%", pin: true, scrub: 1.1, anticipatePin: 1 } });
      /* 1 — push in: copy leaves, attorney steps forward */
      tl.to(hero.querySelectorAll(".in, .oncall"), { x: -80, opacity: 0, duration: .6, ease: "power2.in" }, 0)
        .to(chips, { scale: 0, opacity: 0, duration: .4, stagger: .05 }, 0)
        .to(man, { scale: 1.06, translate: desk() ? "-50% 0" : "-50% 0", duration: 1, ease: "power2.inOut", transformOrigin: "50% 100%" }, 0)
        .to(word, { scale: 1.12, duration: 1 }, 0)
        .to(hero.querySelector(".hsky img"), { scale: 1.2, opacity: .7, duration: 1.2 }, 0);
      /* 2 — words behind him change: defense → freedom → future */
      swap(tl, wds[0], wds[1], 1.1); swap(tl, wds[1], wds[2], 1.9);
      tl.fromTo(hero.querySelector(".cap2"), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .4 }, 1.2).to(hero.querySelector(".cap2"), { opacity: 0, duration: .3 }, 2.6);
      /* 3 — the night of the arrest: red field fades into the city at night, sirens glow */
      tl.to(hero.querySelector(".hnight"), { opacity: 1, duration: .9, ease: "power1.inOut" }, 2.7)
        .fromTo(hero.querySelector(".hnight img"), { scale: 1.3 }, { scale: 1, duration: 2, ease: "none" }, 2.7)
        .to(wds[2], { color: "transparent", webkitTextStroke: "2px #f4efe7", duration: .6 }, 2.8)
        .to(hero.querySelector(".glow"), { opacity: 1, duration: .6 }, 2.9)
        .to(man.querySelector("img"), { filter: "drop-shadow(0 30px 60px rgba(0,0,0,.6)) drop-shadow(-24px 0 30px rgba(229,57,45,.55)) drop-shadow(24px 0 30px rgba(42,91,255,.5))", duration: .6 }, 2.9);
      /* 4 — the call: attorney moves aside, a clock counts to 00:15 */
      tl.to(man, { xPercent: desk() ? -62 : 0, scale: desk() ? 1 : .8, duration: .9, ease: "power2.inOut" }, 3.6)
        .to(word, { opacity: .25, duration: .6 }, 3.6)
        .fromTo(hero.querySelector(".clockp"), { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: .6 }, 3.9)
        .to(CK, { m: 15, duration: .9, ease: "none", onUpdate: function () { clk.innerHTML = "00<span>:</span>" + String(Math.round(CK.m)).padStart(2, "0"); } }, 4)
        .to(hero.querySelector(".clockp"), { opacity: 0, y: -40, duration: .4 }, 5.1);
      /* 5 — shutters close on the courtroom; words are stamped and struck */
      tl.set(sc, { visibility: "visible" }, 5.2)
        .fromTo(strips, { scaleY: 0 }, { scaleY: 1, duration: .5, stagger: .04, ease: "power3.in" }, 5.2)
        .set(sc.querySelector(".simg"), { opacity: 1 }, 5.82)
        .fromTo(sc.querySelector(".simg img"), { scale: 1.4 }, { scale: 1.05, duration: 3, ease: "none" }, 5.8)
        .to(strips, { scaleY: 0, duration: .55, stagger: .04, ease: "power3.out" }, 5.85);
      var at = 6.4;
      ws.forEach(function (w, i) {
        var fin = w.classList.contains("fin");
        tl.fromTo(w, { opacity: 0, scale: 2.6, rotate: i % 2 ? 4 : -4 }, { opacity: 1, scale: 1, rotate: 0, duration: .35, ease: "power4.in" }, at)
          .fromTo(w, { x: -16 }, { x: 0, duration: .25, ease: "elastic.out(1.4,.25)" }, at + .35);
        if (!fin) tl.fromTo(w, { "--s": 0 }, { "--s": 1, duration: .3 }, at + .45).to(w, { opacity: 0, y: -40, duration: .3 }, at + .95);
        at += fin ? .6 : 1.05;
      });
      /* 6 — the numbers rise */
      tl.to(hero.querySelector(".hstats"), { yPercent: -101, duration: .6, ease: "power3.out" }, at)
        .from(hero.querySelectorAll(".hstats div"), { y: 40, opacity: 0, stagger: .1, duration: .4 }, at + .2)
        .to({}, { duration: .8 });
      ws.forEach(function (w) { w.style.setProperty("--s", 0); });
    }

    /* struck words: draw the red line with --s */
    main.querySelectorAll(".words .w:not(.fin)").forEach(function (w) {
      var line = d.createElement("i"); line.style.cssText = "position:absolute;left:-3%;right:-3%;top:46%;height:.08em;background:var(--red);transform-origin:left;transform:scaleX(var(--s,0))"; w.appendChild(line);
    });

    /* counters */
    main.querySelectorAll("[data-count]").forEach(function (el) {
      var end = +el.getAttribute("data-count"), suf = el.getAttribute("data-suf") || "", o = { v: 0 };
      g.to(o, { v: end, duration: 2.2, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" }, onUpdate: function () { el.innerHTML = Math.round(o.v).toLocaleString("en-US") + (suf ? "<sup>" + suf + "</sup>" : ""); } });
    });

    /* 3D practice ring: scroll spins it */
    var rs = main.querySelector(".ringsec");
    if (rs && desk()) {
      var rg = rs.querySelector(".ring"), cards = rg.querySelectorAll(".rc"), n = cards.length, rad = Math.round(150 / Math.tan(Math.PI / n)) + 200;
      cards.forEach(function (c, i) { c.style.transform = "rotateY(" + (360 / n * i) + "deg) translateZ(" + rad + "px)"; });
      g.set(rg, { rotateX: -6 });
      var lab = rs.querySelector(".ringnav b");
      g.fromTo(rg, { rotateY: 20 }, { rotateY: -360 + 360 / n - 20, ease: "none", scrollTrigger: { trigger: rs, start: "top top", end: "+=" + n * 55 + "%", pin: true, scrub: 1, onUpdate: function (s) { if (lab) lab.textContent = String(Math.min(n, 1 + Math.round(s.progress * (n - 1)))).padStart(2, "0"); } } });
    }

    /* first 48 hours: clock counts while events light up */
    var hrs = main.querySelector(".hours");
    if (hrs) {
      var clk = hrs.querySelector(".clock .t"), evs = hrs.querySelectorAll(".ev"), fill = hrs.querySelector(".tl .fill");
      ST.create({ trigger: hrs.querySelector(".tl"), start: "top 60%", end: "bottom 70%", scrub: true, onUpdate: function (s) {
        var mins = Math.round(s.progress * 48 * 60), h = Math.floor(mins / 60), m = mins % 60;
        clk.innerHTML = String(h).padStart(2, "0") + "<span>:</span>" + String(m).padStart(2, "0");
        fill.style.transform = "scaleY(" + s.progress + ")";
        evs.forEach(function (e) { e.classList.toggle("on", e.getBoundingClientRect().top < innerHeight * .62); });
      } });
      evs.forEach(function (e) { g.from(e.children, { x: 40, opacity: 0, duration: 1, ease: "expo.out", stagger: .08, scrollTrigger: { trigger: e, start: "top 75%" } }); });
    }

    /* case files: stamps slam in */
    main.querySelectorAll(".file").forEach(function (f, i) {
      g.from(f, { y: 70, opacity: 0, rotate: i % 2 ? 2 : -2, duration: 1, ease: "expo.out", scrollTrigger: { trigger: f, start: "top 90%" } });
      g.from(f.querySelector(".stamp"), { scale: 3, opacity: 0, rotate: -30, duration: .45, ease: "power4.in", delay: .45, scrollTrigger: { trigger: f, start: "top 90%" } });
    });

    /* flip cards rise, team photos open */
    main.querySelectorAll(".flip").forEach(function (f, i) { g.from(f, { y: 80, rotateY: -25, opacity: 0, duration: 1.1, ease: "expo.out", delay: i * .08, scrollTrigger: { trigger: f, start: "top 90%" } }); });
    main.querySelectorAll(".tm .ph, .post .ph").forEach(function (p, i) {
      g.fromTo(p, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.4, ease: "expo.inOut", delay: (i % 3) * .12, scrollTrigger: { trigger: p, start: "top 88%" } });
      g.from(p.querySelector("img"), { scale: 1.35, duration: 2, ease: "expo.out", delay: (i % 3) * .12, scrollTrigger: { trigger: p, start: "top 88%" } });
    });
    main.querySelectorAll(".rv, .prow, .eval").forEach(function (r) { g.from(r, { y: 50, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: r, start: "top 90%" } }); });

    /* velocity marquee */
    main.querySelectorAll(".vm").forEach(function (vm) {
      var row = vm.querySelector(".row"), x = 0, dir = -1, vel = 0;
      var st = ST.create({ trigger: vm, start: "top bottom", end: "bottom top", onUpdate: function (s) { dir = s.direction > 0 ? -1 : 1; vel = Math.min(Math.abs(s.getVelocity()) / 260, 16); } });
      var tk = function () { var w = row.scrollWidth / 2; x += dir * (1.3 + vel); vel *= .92; if (x <= -w) x += w; if (x > 0) x -= w; row.style.transform = "translateX(" + x + "px) skewX(" + (-dir * vel * .8).toFixed(2) + "deg)"; };
      g.ticker.add(tk); cleanups.push(function () { g.ticker.remove(tk); st.kill(); });
    });

    /* inner hero */
    var ph = main.querySelector(".ph-hero");
    if (ph) {
      g.from(ph.querySelectorAll("h1 .ln>span"), { yPercent: 115, duration: 1.4, ease: "expo.out", stagger: .09, delay: start });
      g.from(ph.querySelector(".bg img"), { scale: 1.35, duration: 2.4, ease: "expo.out", delay: start - .2 });
      g.from(ph.querySelectorAll(".crumbs, .lede, .btn"), { y: 24, opacity: 0, duration: 1, ease: "expo.out", stagger: .08, delay: start + .4 });
      g.to(ph.querySelector(".bg"), { yPercent: 14, ease: "none", scrollTrigger: { trigger: ph, start: "top top", end: "bottom top", scrub: true } });
    }
    main.querySelectorAll(".wide").forEach(function (w) {
      g.fromTo(w, { clipPath: "inset(10% 12% round 24px)" }, { clipPath: "inset(0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: w, start: "top 90%", end: "top 15%", scrub: true } });
      g.fromTo(w.querySelector("img"), { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: w, start: "top bottom", end: "bottom top", scrub: true } });
      g.from(w.querySelector(".q p"), { y: 60, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: w, start: "top 50%" } });
    });
    var gi = d.querySelector(".giant");
    if (gi) ST.create({ trigger: gi, start: "top bottom", end: "bottom 85%", scrub: true, onUpdate: function (s) { gi.style.setProperty("--fill", (s.progress * 100).toFixed(1) + "%"); } });
    setTimeout(function () { ST.refresh(); }, 400);
  }

  /* ================= FEATURES (work without motion too) ================= */
  function features(main) {
    main.querySelectorAll("form.form").forEach(function (f) { f.addEventListener("submit", function (e) { e.preventDefault(); f.classList.add("sent"); f.querySelectorAll("input:not([type=checkbox]),select,textarea").forEach(function (i) { i.value = ""; }); }); });
    main.querySelectorAll(".faq").forEach(function (fq) { var all = fq.querySelectorAll("details"); all.forEach(function (dt) { dt.addEventListener("toggle", function () { if (dt.open) all.forEach(function (o) { if (o !== dt) o.open = false; }); }); }); });
    main.querySelectorAll(".flip").forEach(function (f) { f.addEventListener("click", function () { f.classList.toggle("on"); }); });
    /* results filter */
    main.querySelectorAll(".filters").forEach(function (fl) {
      var files = main.querySelectorAll(".file");
      fl.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        fl.querySelectorAll("button").forEach(function (o) { o.classList.toggle("on", o === b); });
        var k = b.getAttribute("data-k");
        files.forEach(function (f) { var show = k === "all" || f.getAttribute("data-k") === k; f.classList.toggle("hide", !show); });
        if (motion) { g.fromTo(main.querySelectorAll(".file:not(.hide)"), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: "expo.out", stagger: .05 }); ST.refresh(); }
      });
    });
    /* case evaluator */
    main.querySelectorAll(".eval").forEach(function (ev) {
      var Q = JSON.parse(ev.getAttribute("data-q")), box = ev.querySelector(".ebody"), bar = ev.querySelector(".ebar i"), ans = [];
      var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
      var show = function (i) {
        bar.style.width = (i / Q.qs.length * 100) + "%";
        if (i >= Q.qs.length) return result();
        var q = Q.qs[i];
        box.innerHTML = '<div class="estep"><small>' + esc(Q.step) + " " + (i + 1) + " / " + Q.qs.length + '</small><h3>' + esc(q.q) + '</h3><div class="opts">' + q.o.map(function (o, k) { return '<button type="button" data-k="' + k + '">' + esc(o[0]) + "</button>"; }).join("") + "</div>" + (i ? '<button class="eback" type="button">' + esc(Q.back) + "</button>" : "") + "</div>";
        box.querySelectorAll(".opts button").forEach(function (b) { b.addEventListener("click", function () { ans[i] = Q.qs[i].o[+b.getAttribute("data-k")][1]; show(i + 1); }); });
        var bk = box.querySelector(".eback"); if (bk) bk.addEventListener("click", function () { show(i - 1); });
        if (motion) g.from(box.querySelectorAll("h3, .opts button"), { y: 24, opacity: 0, duration: .6, ease: "expo.out", stagger: .05 });
      };
      var result = function () {
        var score = ans.reduce(function (a, b) { return a + b; }, 0), lv = score >= 7 ? 0 : score >= 4 ? 1 : 2, R = Q.res[lv];
        box.innerHTML = '<div class="eres"><span class="lvl ' + ["", "mid", "low"][lv] + '">' + esc(R.t) + '</span><h3 style="font-size:clamp(34px,4vw,58px);margin-bottom:18px">' + esc(R.h) + '</h3><ul>' + R.l.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul><div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:24px"><a class="btn red" href="' + esc(Q.call) + '">' + esc(Q.cta) + '</a><button class="btn line" type="button" data-restart>' + esc(Q.again) + "</button></div><p class=\"note\">" + esc(Q.note) + "</p></div>";
        box.querySelector("[data-restart]").addEventListener("click", function () { ans = []; show(0); });
        if (motion) g.from(box.querySelectorAll(".lvl, h3, li, .btn"), { y: 24, opacity: 0, duration: .7, ease: "expo.out", stagger: .06 });
      };
      show(0);
    });
  }

  /* ================= CHAT INTAKE (rule-based, no paid API) ================= */
  var chat = d.querySelector(".chat");
  if (chat) {
    var log = chat.querySelector(".log"), qr = chat.querySelector(".qr"), started = false;
    var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
    var add = function (t, me) { var m = d.createElement("div"); m.className = "msg " + (me ? "me" : "bot"); m.textContent = t; log.appendChild(m); log.scrollTop = log.scrollHeight; if (motion) g.from(m, { y: 14, opacity: 0, duration: .35, ease: "power3.out" }); };
    var bot = function (lines, opts, form) {
      qr.innerHTML = ""; var ty = d.createElement("div"); ty.className = "msg bot typing"; ty.innerHTML = "<i></i><i></i><i></i>"; log.appendChild(ty); log.scrollTop = log.scrollHeight;
      setTimeout(function () { ty.remove(); lines.forEach(function (l) { add(l); }); if (form) showForm(); else opts.forEach(function (o) { var b = d.createElement("button"); b.type = "button"; b.textContent = o[0]; b.addEventListener("click", function () { add(o[0], true); o[1](); }); qr.appendChild(b); }); }, 700);
    };
    var showForm = function () {
      qr.innerHTML = '<form style="width:100%;display:grid;gap:8px"><input placeholder="Your name" autocomplete="name" required><input placeholder="Phone number" type="tel" autocomplete="tel" required><button type="submit">Request a call-back</button></form>';
      qr.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); var n = this.querySelector("input").value || "there"; qr.innerHTML = ""; add("Call me back, please.", true); bot(["Thank you, " + n + ". On the live site an attorney now calls you within 15 minutes.", "(Demo: nothing was sent.)"], [["Start over", start]]); });
    };
    var menu1 = function () { return [["I was just arrested", arrested], ["Someone I love is in custody", family], ["I have a court date", court], ["How much does it cost?", cost]]; };
    var arrested = function () { bot(["Stay calm and say only: “I want a lawyer.” Don't explain or sign anything.", "An attorney can call you back right now."], [["Call me back", function () { bot(["What's the best number to reach you?"], [], true); }], ["Call (312) 555-0199", function () { location.href = "tel:+13125550199"; }]]); };
    var family = function () { bot(["We can find where they are held and get an attorney to them before questioning continues.", "Tell us your number and their full name when we call."], [["Call me back", function () { bot(["Your number?"], [], true); }]]); };
    var court = function () { bot(["Bring every paper you received. Deadlines matter — some options close within days.", "Want a free case review before your date?"], [["Yes, call me", function () { bot(["Your number?"], [], true); }], ["Check my case online", function () { location.href = (W.KR_SPA ? "#evaluate" : "evaluate.html"); }]]); };
    var cost = function () { bot(["We work on clear flat fees with payment plans. After a free review you get a written quote — no surprises."], [["Free review", function () { bot(["Your number?"], [], true); }], ["Back", start]]); };
    var start = function () { bot(["Hi — this is the Kade & Rowe intake line. What's happening?"], menu1()); };
    d.querySelectorAll("[data-chat]").forEach(function (b) { b.addEventListener("click", function () { var o = chat.classList.toggle("open"); if (o && !started) { started = true; start(); } }); });
  }

  /* ================= LOADER ================= */
  var loader = d.querySelector(".loader");
  if (loader) {
    if (!motion || sess.get("kr-seen")) loader.remove();
    else {
      sess.set("kr-seen", "1");
      var lc = { v: 0 }, ct = loader.querySelector(".ct b");
      g.timeline({ onComplete: function () { loader.remove(); } })
        .to(loader.querySelector(".scan"), { top: "100%", duration: 1.4, ease: "power2.inOut" }, 0)
        .to(loader.querySelectorAll(".nm span"), { y: 0, duration: .9, ease: "expo.out", stagger: .025 }, .2)
        .to(lc, { v: 100, duration: 1.4, ease: "power2.inOut", onUpdate: function () { ct.textContent = String(Math.round(lc.v)).padStart(3, "0"); } }, 0)
        .to(loader.querySelector(".in"), { scale: .9, opacity: 0, duration: .45, ease: "power2.in" }, 1.6)
        .to(loader, { clipPath: "polygon(0 0,100% 0,100% 0,0 0)", duration: .9, ease: "expo.inOut" }, 1.75);
    }
  }

  /* ================= ROUTING ================= */
  var main = d.querySelector("main");
  if (!SPA) {
    if (motion) {
      if (sess.get("kr-curtain")) { sess.set("kr-curtain", ""); g.set(bars, { scaleY: 1 }); curtainOut(); } else if (cur) cur.style.visibility = "hidden";
      d.addEventListener("click", function (e) {
        var a = e.target.closest && e.target.closest("a[href]"); if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey) return;
        var h = a.getAttribute("href"); if (!h || h.charAt(0) === "#" || /^(https?:|mailto:|tel:)/.test(h)) return;
        e.preventDefault(); sess.set("kr-curtain", "1"); toggleMenu(false); curtainIn(function () { location.href = h; }); setTimeout(function () { location.href = h; }, 1500);
      });
      W.addEventListener("pageshow", function (e) { if (e.persisted && cur) cur.style.visibility = "hidden"; });
    }
    initPage(main, true);
  } else {
    var current = null;
    var render = function (name, first) {
      var t = d.getElementById("t-" + name) || d.getElementById("t-index"); name = t.id.slice(2);
      if (name === current) return; current = name;
      var go = function () {
        if (motion) ST.getAll().forEach(function (s) { s.kill(true); });
        main.innerHTML = ""; main.appendChild(t.content.cloneNode(true));
        d.title = t.getAttribute("data-title") || d.title;
        d.querySelectorAll(".nav a").forEach(function (a) { if (a.getAttribute("data-nav") === t.getAttribute("data-nav")) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
        toTop(); toggleMenu(false); initPage(main, first); if (!first) curtainOut();
      };
      if (first) { if (cur) cur.style.visibility = "hidden"; go(); } else curtainIn(go);
    };
    d.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
      var h = a.getAttribute("href").slice(1);
      if (d.getElementById("t-" + h)) { e.preventDefault(); try { history.pushState(null, "", "#" + h); } catch (er) {} render(h); }
    });
    W.addEventListener("popstate", function () { render(location.hash.slice(1) || "index"); });
    W.addEventListener("hashchange", function () { var h = location.hash.slice(1); if (d.getElementById("t-" + h)) render(h); });
    render(location.hash.slice(1) || "index", true);
  }
  W.addEventListener("load", function () { if (motion) ST.refresh(); });
})();
