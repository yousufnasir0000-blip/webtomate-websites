/* Vance & Sterling — motion + features (GSAP + ScrollTrigger + Lenis, self-hosted). Multi-page, or one-file preview (window.VS_SPA). */
(function () {
  "use strict";
  var d = document, W = window, root = d.documentElement;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var sess = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  var A11Y = {}; try { A11Y = JSON.parse(store.get("vs-a11y") || "{}") || {}; } catch (e) {}
  var calm = W.matchMedia("(prefers-reduced-motion: reduce)").matches || !!A11Y.still, SPA = !!W.VS_SPA;
  var desk = function () { return W.matchMedia("(min-width: 901px)").matches; };
  var fine = W.matchMedia("(hover:hover) and (pointer:fine)").matches;
  if (calm) root.classList.add("calm");
  var g = W.gsap, ST = W.ScrollTrigger, motion = !!(g && ST && !calm);
  if (motion) g.registerPlugin(ST);
  var $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var usd = function (v) { return "$" + Math.round(v).toLocaleString("en-US"); };
  var short = function (v) { return v >= 1e6 ? "$" + (v / 1e6).toFixed(1).replace(".0", "") + "M" : "$" + Math.round(v / 1000) + "K"; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var link = function (n) { return SPA ? "#" + n : n + ".html"; };

  /* ================= GLOBAL ================= */
  d.querySelectorAll(".mode").forEach(function (b) {
    b.addEventListener("click", function () {
      var next = root.getAttribute("data-mode") === "light" ? "dark" : "light";
      var swap = function () { root.setAttribute("data-mode", next); store.set("vs-mode", next); };
      if (!d.startViewTransition || calm) { swap(); return; }
      var r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      try { d.startViewTransition(swap).ready.then(function () { root.animate({ clipPath: ["circle(0 at " + x + "px " + y + "px)", "circle(" + R + "px at " + x + "px " + y + "px)"] }, { duration: 800, easing: "cubic-bezier(.7,0,.2,1)", pseudoElement: "::view-transition-new(root)" }); }); } catch (e) { swap(); }
    });
  });
  var menu = $(".menu");
  var toggleMenu = function (f) { var o = menu.classList.toggle("open", f); d.body.style.overflow = o ? "hidden" : ""; if (o && motion) g.from($$(".menu nav a"), { y: 60, opacity: 0, duration: .9, ease: "expo.out", stagger: .05, delay: .25 }); };
  $$("[data-menu]").forEach(function (b) { b.addEventListener("click", function () { toggleMenu(); }); });

  /* accessibility toolbar */
  var ap = $(".a11y");
  $$("[data-a11y]").forEach(function (b) { b.addEventListener("click", function () { ap.classList.toggle("open"); }); });
  var paintA = function () { $$(".a11y [data-a]").forEach(function (b) { b.classList.toggle("on", !!A11Y[b.getAttribute("data-a")]); }); };
  $$(".a11y [data-a]").forEach(function (b) {
    b.addEventListener("click", function () {
      var k = b.getAttribute("data-a");
      if (k === "reset") { A11Y = {}; ["big", "hc", "ul", "still"].forEach(function (x) { root.classList.remove("a-" + x); }); }
      else { A11Y[k] = !A11Y[k]; root.classList.toggle("a-" + k, A11Y[k]); }
      store.set("vs-a11y", JSON.stringify(A11Y)); paintA();
      if (k === "still" || k === "reset") setTimeout(function () { location.reload(); }, 250);
    });
  }); paintA();

  var lenis = null;
  if (motion && W.Lenis) { lenis = new W.Lenis({ duration: 1.2, smoothWheel: true }); lenis.on("scroll", ST.update); g.ticker.add(function (t) { lenis.raf(t * 1000); }); g.ticker.lagSmoothing(0); }
  var toTop = function () { if (lenis) lenis.scrollTo(0, { immediate: true }); W.scrollTo(0, 0); };

  var ring = $(".cur-ring"), dot = $(".cur");
  if (motion && fine && ring) {
    var cx = innerWidth / 2, cy = innerHeight / 2, rx = cx, ry = cy;
    d.addEventListener("pointermove", function (e) {
      cx = e.clientX; cy = e.clientY; dot.style.transform = "translate(" + cx + "px," + cy + "px)";
      var m = e.target.closest && e.target.closest(".btn,.icobtn");
      $$(".mag").forEach(function (o) { if (o !== m) { o.classList.remove("mag"); g.to(o, { x: 0, y: 0, duration: .7, ease: "elastic.out(1,.4)" }); } });
      if (m) { var r = m.getBoundingClientRect(); m.classList.add("mag"); g.to(m, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .4, ease: "power3.out" }); }
    });
    g.ticker.add(function () { rx += (cx - rx) * .16; ry += (cy - ry) * .16; ring.style.transform = "translate(" + rx + "px," + ry + "px)"; });
    d.addEventListener("pointerover", function (e) {
      var v = e.target.closest && e.target.closest(".hc,.pcard,.post,.vc,.tm,.rel"), h = e.target.closest && e.target.closest("a,button,summary,input,select,textarea");
      ring.classList.toggle("view", !!v); ring.classList.toggle("hov", !v && !!h);
    });
  } else if (ring) { ring.remove(); dot.remove(); }

  var hdr = $(".hdr"), prog = $(".prog"), lastY = 0;
  var onScroll = function (y, max) { hdr.classList.toggle("solid", y > 40); hdr.classList.toggle("hide", y > 600 && y > lastY && !menu.classList.contains("open")); lastY = y; if (prog) prog.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")"; };
  if (lenis) lenis.on("scroll", function (l) { onScroll(l.scroll, l.limit); }); else W.addEventListener("scroll", function () { onScroll(W.scrollY, root.scrollHeight - innerHeight); }, { passive: true });

  /* curtain: obsidian wipe with gold monogram */
  var cur = $(".curtain"), cmk = cur ? $(".mk", cur) : null;
  var curtainIn = function (cb) { if (!motion) { cb(); return; } cur.style.visibility = "visible"; g.timeline({ onComplete: cb }).fromTo(cur, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: .65, ease: "expo.inOut" }).fromTo(cmk, { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: .4, ease: "expo.out" }, .35); };
  var curtainOut = function () { if (!motion) return; cur.style.visibility = "visible"; g.timeline({ onComplete: function () { cur.style.visibility = "hidden"; } }).to(cmk, { opacity: 0, scale: 1.2, duration: .3 }, 0).fromTo(cur, { clipPath: "inset(0% 0 0 0)" }, { clipPath: "inset(0 0 100% 0)", duration: .8, ease: "expo.inOut" }, .1); };

  /* live recovered odometer */
  var ODO = 2481906420;
  setInterval(function () { ODO += Math.floor(Math.random() * 90) + 11; $$("[data-odo]").forEach(function (o) { o.textContent = usd(ODO); }); }, 120);

  /* ================= PAGE ================= */
  var cleanups = [];
  function initPage(main, first) {
    cleanups.forEach(function (f) { try { f(); } catch (e) {} }); cleanups = [];
    features(main);
    if (!motion) { main.querySelectorAll("[data-count]").forEach(function (el) { el.innerHTML = (el.getAttribute("data-pre") || "") + el.getAttribute("data-count") + (el.getAttribute("data-suf") || ""); }); $$(".manifesto .mw", main).forEach(function (w) { w.style.opacity = 1; }); return; }
    var start = first && $(".loader") ? 2.3 : (SPA && !first ? .7 : .25);

    /* split headings into masked words */
    $$(".head h2, .big, .prose h2", main).forEach(function (h) {
      if (h.dataset.split) return; h.dataset.split = 1;
      var walk = function (node) { [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) { var fr = d.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach(function (w) { if (!w) return; if (/^\s+$/.test(w)) { fr.appendChild(d.createTextNode(w)); return; } var o = d.createElement("span"); o.className = "sw"; o.innerHTML = "<span></span>"; o.firstChild.textContent = w; fr.appendChild(o); }); n.replaceWith(fr); }
        else if (n.nodeType === 1 && !n.classList.contains("sw")) walk(n); }); };
      walk(h);
      g.from(h.querySelectorAll(".sw>span"), { yPercent: 115, rotate: 5, duration: 1.2, ease: "expo.out", stagger: .05, scrollTrigger: { trigger: h, start: "top 88%" } });
    });
    $$(".head .lede, .head .more, .kick", main).forEach(function (el) { if (el.closest(".hero")) return; g.from(el, { y: 26, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 92%" } }); });

    /* ---------- HERO: warp light-streaks + 4-chapter case film ---------- */
    var hero = $(".hero", main);
    if (hero) heroFilm(hero, start);

    /* manifesto: words light up as you read */
    $$(".manifesto", main).forEach(function (m) {
      var walk = function (node) { [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) { var fr = d.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach(function (w) { if (!w) return; if (/^\s+$/.test(w)) fr.appendChild(d.createTextNode(w)); else { var s = d.createElement("span"); s.className = "mw"; s.textContent = w; fr.appendChild(s); } }); n.replaceWith(fr); }
        else if (n.nodeType === 1) walk(n); }); };
      walk(m);
      g.to(m.querySelectorAll(".mw"), { opacity: 1, stagger: .1, ease: "none", scrollTrigger: { trigger: m, start: "top 78%", end: "bottom 45%", scrub: true } });
    });

    /* horizontal practice gallery */
    var hz = $("[data-hz]", main);
    if (hz && desk()) {
      var tr = $(".track", hz), bar = $(".hzbar i", hz);
      var dist = function () { return tr.scrollWidth - innerWidth; };
      g.to(tr, { x: function () { return -dist(); }, ease: "none", scrollTrigger: { trigger: hz, start: "top top", end: function () { return "+=" + dist(); }, pin: true, scrub: 1, invalidateOnRefresh: true, onUpdate: function (s) { bar.style.transform = "scaleX(" + s.progress + ")"; } } });
      $$(".hc .ph img", hz).forEach(function (im) { g.fromTo(im, { xPercent: -6 }, { xPercent: 6, ease: "none", scrollTrigger: { trigger: hz, start: "top top", end: function () { return "+=" + dist(); }, scrub: true } }); });
    }

    /* counters */
    $$("[data-count]", main).forEach(function (el) {
      if (el.closest(".hstats")) return;
      countUp(el, { trigger: el, start: "top 88%" });
    });
    $$("[data-money]", main).forEach(function (el) {
      var end = +el.getAttribute("data-money"), o = { v: 0 };
      g.to(o, { v: end, duration: 2.2, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" }, onUpdate: function () { el.textContent = short(o.v); } });
    });

    /* verdict cards, cards, posts: rise */
    ST.batch($$(".vc, .rel, .feats>div, .olist li, .pcard, .post, .tm", main), { start: "top 90%", once: true, onEnter: function (b) { g.from(b, { y: 70, opacity: 0, duration: 1.1, ease: "expo.out", stagger: .08 }); } });
    $$(".pcard .ph, .post .ph, .tm .ph, .ptf", main).forEach(function (p) {
      g.fromTo(p, { clipPath: "inset(100% 0 0 0 round 24px)" }, { clipPath: "inset(0% 0 0 0 round 24px)", duration: 1.5, ease: "expo.inOut", scrollTrigger: { trigger: p, start: "top 88%" } });
      var im = $("img", p); if (im) g.from(im, { scale: 1.3, duration: 2.2, ease: "expo.out", scrollTrigger: { trigger: p, start: "top 88%" } });
    });
    $$(".ptf img", main).forEach(function (im) { g.fromTo(im, { yPercent: 12 }, { yPercent: -4, ease: "none", scrollTrigger: { trigger: im.parentNode, start: "top bottom", end: "bottom top", scrub: true } }); });

    /* path: gold line draws, steps light up */
    var pw = $("[data-path]", main);
    if (pw) {
      var pl = $(".pline path", pw), steps = $$(".step", pw);
      g.to(pl, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: $(".pwrap", pw), start: "top 65%", end: "bottom 60%", scrub: true, onUpdate: function () { steps.forEach(function (s) { s.classList.toggle("on", s.getBoundingClientRect().top < innerHeight * .62); }); } } });
      steps.forEach(function (s) { g.from(s.children, { x: 60, opacity: 0, duration: 1.1, ease: "expo.out", stagger: .08, scrollTrigger: { trigger: s, start: "top 78%" } }); });
    }

    /* wide image opens to full bleed */
    $$("[data-wide]", main).forEach(function (w) {
      g.fromTo($(".wimg", w), { clipPath: "inset(14% 18% round 28px)" }, { clipPath: "inset(0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: w, start: "top 85%", end: "top top", scrub: true } });
      g.fromTo($(".wimg img", w), { yPercent: -10 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: w, start: "top bottom", end: "bottom top", scrub: true } });
      g.from($$(".wq p, .wq span", w), { y: 70, opacity: 0, duration: 1.3, ease: "expo.out", stagger: .15, scrollTrigger: { trigger: w, start: "top 40%" } });
    });

    /* estimator, portal, booker rise */
    $$(".est, .portal, .booker, .vdb, .mapbox", main).forEach(function (r) { g.from(r, { y: 80, opacity: 0, duration: 1.3, ease: "expo.out", scrollTrigger: { trigger: r, start: "top 88%" } }); });
    $$(".pprev .portal", main).forEach(function (p) { g.fromTo(p, { rotateY: -22, rotateX: 8 }, { rotateY: -4, rotateX: 1, ease: "none", scrollTrigger: { trigger: p, start: "top bottom", end: "center center", scrub: true } }); });
    $$(".lamap .coast", main).forEach(function (c) { g.to(c, { strokeDashoffset: 0, duration: 2.6, ease: "power2.inOut", scrollTrigger: { trigger: c.closest(".mapbox"), start: "top 75%" } }); });
    $$(".pin", main).forEach(function (p, i) { g.from(p, { y: -40, opacity: 0, duration: .9, ease: "bounce.out", delay: .6 + i * .12, scrollTrigger: { trigger: p.closest(".mapbox"), start: "top 75%" } }); });

    /* velocity marquee */
    $$(".vm", main).forEach(function (vm) {
      var row = $(".row", vm), x = 0, dir = -1, vel = 0;
      var st = ST.create({ trigger: vm, start: "top bottom", end: "bottom top", onUpdate: function (s) { dir = s.direction > 0 ? -1 : 1; vel = Math.min(Math.abs(s.getVelocity()) / 240, 18); } });
      var tk = function () { var w = row.scrollWidth / 2; x += dir * (1.1 + vel); vel *= .92; if (x <= -w) x += w; if (x > 0) x -= w; row.style.transform = "translateX(" + x + "px) skewX(" + (-dir * vel * .7).toFixed(2) + "deg)"; };
      g.ticker.add(tk); cleanups.push(function () { g.ticker.remove(tk); st.kill(); });
    });

    /* inner hero */
    var ph = $(".ph-hero", main);
    if (ph) {
      g.from($$("h1 .ln>span", ph), { yPercent: 115, rotate: 3, duration: 1.5, ease: "expo.out", stagger: .1, delay: start });
      g.fromTo($(".bg img", ph), { scale: 1.4, filter: "blur(10px)" }, { scale: 1.05, filter: "blur(0px)", duration: 2.6, ease: "expo.out", delay: start - .3 });
      g.from($$(".crumbs, .lede, .row", ph), { y: 30, opacity: 0, duration: 1.1, ease: "expo.out", stagger: .08, delay: start + .45 });
      g.to($(".bg", ph), { yPercent: 18, ease: "none", scrollTrigger: { trigger: ph, start: "top top", end: "bottom top", scrub: true } });
      g.to($(".wrap", ph), { yPercent: -30, opacity: 0, ease: "none", scrollTrigger: { trigger: ph, start: "30% top", end: "bottom top", scrub: true } });
    }
    var gi = $(".giant");
    if (gi) { var gst = ST.create({ trigger: gi, start: "top bottom", end: "bottom 80%", scrub: true, onUpdate: function (s) { gi.style.setProperty("--fill", (s.progress * 100).toFixed(1) + "%"); } }); cleanups.push(function () { gst.kill(); }); }
    setTimeout(function () { ST.refresh(); }, 500);
  }

  function countUp(el, trig, tl, at) {
    var end = +el.getAttribute("data-count"), dec = +(el.getAttribute("data-dec") || 0), pre = el.getAttribute("data-pre") || "", suf = el.getAttribute("data-suf") || "", o = { v: 0 };
    var upd = function () { el.innerHTML = pre + (dec ? o.v.toFixed(dec) : Math.round(o.v).toLocaleString("en-US")) + (suf ? "<sup>" + suf + "</sup>" : ""); };
    if (tl) tl.to(o, { v: end, duration: .8, ease: "power2.out", onUpdate: upd }, at);
    else g.to(o, { v: end, duration: 2.2, ease: "power3.out", scrollTrigger: trig, onUpdate: upd });
  }

  /* ---------- hero film ---------- */
  function heroFilm(hero, start) {
    /* 1. warp canvas: light streaks rushing past — always moving */
    var cv = $(".warp", hero), cx = cv.getContext("2d"), WS = { v: .0045 }, P = [], N = desk() ? 260 : 130, dpr = Math.min(2, W.devicePixelRatio || 1), cw, ch, live = true;
    var size = function () { cw = cv.clientWidth; ch = cv.clientHeight; cv.width = cw * dpr; cv.height = ch * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); W.addEventListener("resize", size);
    var cols = ["242,220,165", "214,179,106", "255,255,255", "230,90,60"];
    var spawn = function (p, far) { p.x = (Math.random() - .5) * 2.4; p.y = (Math.random() - .5) * 1.3 + .15; p.z = far ? 1 : Math.random(); p.c = cols[Math.random() * 4 | 0]; p.w = Math.random() * 1.6 + .4; return p; };
    for (var i = 0; i < N; i++) P.push(spawn({}));
    var vx = .62, vy = .5, mxo = 0, myo = 0;
    var draw = function () {
      if (!live) return;
      cx.clearRect(0, 0, cw, ch);
      var f = Math.min(cw, ch) * .5, ox = cw * vx + mxo, oy = ch * vy + myo;
      for (var k = 0; k < P.length; k++) {
        var p = P[k], z0 = p.z; p.z -= WS.v;
        if (p.z <= .02) { spawn(p, true); continue; }
        var x1 = ox + p.x / z0 * f, y1 = oy + p.y / z0 * f, x2 = ox + p.x / p.z * f, y2 = oy + p.y / p.z * f;
        var tail = Math.min(8, 1 + WS.v * 260); x1 = x2 - (x2 - x1) * tail; y1 = y2 - (y2 - y1) * tail;
        var a = Math.min(1, (1 - p.z) * 1.3);
        cx.strokeStyle = "rgba(" + p.c + "," + a.toFixed(3) + ")"; cx.lineWidth = p.w * (1.2 - p.z) * 2; cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x2, y2); cx.stroke();
      }
    };
    g.ticker.add(draw);
    var io = new IntersectionObserver(function (en) { live = en[0].isIntersecting; }); io.observe(hero);
    cleanups.push(function () { g.ticker.remove(draw); io.disconnect(); W.removeEventListener("resize", size); });

    /* 2. intro */
    var fig = $(".hfig", hero), figImg = $(".hfig img", hero);
    g.from($(".hbg img", hero), { scale: 1.35, duration: 2.6, ease: "expo.out", delay: start - .4 });
    g.from($$("h1 .ln>span", hero), { yPercent: 120, rotate: 4, duration: 1.6, ease: "expo.out", stagger: .12, delay: start });
    g.from(figImg, { yPercent: 25, opacity: 0, duration: 1.8, ease: "expo.out", delay: start + .15 });
    g.from($(".halo", fig), { scale: 0, opacity: 0, duration: 2, ease: "expo.out", delay: start });
    g.from($$(".in .kick, .in .lede, .in .row, .odo, .hcue", hero), { y: 36, opacity: 0, duration: 1.2, ease: "expo.out", stagger: .08, delay: start + .45 });
    g.fromTo(WS, { v: .06 }, { v: .0045, duration: 2.6, ease: "power3.out", delay: start - .3 });
    var pm = function (e) { var x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; mxo = x * -60; myo = y * -30;
      g.to(figImg, { x: x * 26, y: y * 10, duration: 1.2, ease: "power3.out", overwrite: "auto" });
      g.to($(".hbg", hero), { x: x * -18, y: y * -10, duration: 1.4, ease: "power3.out", overwrite: "auto" }); };
    if (fine) hero.addEventListener("pointermove", pm);

    /* 3. pinned film */
    var chN = $("[data-ch]", hero), chT = $("[data-cht]", hero), chap = $(".chap", hero);
    var setCh = function (tl, at, n, t) { tl.to(chap, { opacity: 0, x: -20, duration: .15 }, at).add(function () { chN.textContent = n; chT.textContent = t; }, at + .16).to(chap, { opacity: 1, x: 0, duration: .25 }, at + .17); };
    var shardEls = $$(".shards i", hero), bt = { v: 0 }, btot = $("[data-btot]", hero), wn = { v: 7500 }, wEl = $("[data-win]", hero);
    var sp = $(".sparks", hero); for (var s = 0; s < 46; s++) { var sk = d.createElement("i"); sk.style.left = "50%"; sk.style.top = "38%"; sp.appendChild(sk); }
    var tl = g.timeline({ defaults: { ease: "power2.inOut" }, scrollTrigger: { trigger: hero, start: "top top", end: desk() ? "+=780%" : "+=560%", pin: true, scrub: 1.2, anticipatePin: 1 } });
    /* ch1 — the crash: we speed down the freeway, then impact */
    tl.to($$(".in, .odo, .hcue", hero), { x: -100, opacity: 0, duration: .6, ease: "power2.in" }, 0)
      .to(fig, { xPercent: 40, opacity: 0, duration: .8, ease: "power2.in" }, 0)
      .to($$(".hbg, .shards", hero), { scale: 1.3, duration: 1.2, ease: "power1.in" }, 0)
      .to(WS, { v: .05, duration: 1.1, ease: "power2.in" }, 0)
      .fromTo(chap, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: .3 }, .5)
      .to($(".flash", hero), { opacity: 1, duration: .06, ease: "none" }, 1.15).to($(".flash", hero), { opacity: 0, duration: .45, ease: "power2.out" }, 1.22)
      .set($(".crack", hero), { opacity: 1 }, 1.16)
      .to($$(".crack path", hero), { strokeDashoffset: 0, duration: .35, stagger: .008, ease: "power3.out" }, 1.16)
      .fromTo($$(".shards, .crack", hero), { x: -18, y: 8 }, { x: 0, y: 0, duration: .4, ease: "elastic.out(1.6,.2)" }, 1.18)
      .to(WS, { v: 0, duration: .1 }, 1.16).to(cv, { opacity: 0, duration: .1 }, 1.16)
      .set($(".shards", hero), { visibility: "visible" }, 1.2).set($(".hbg", hero), { visibility: "hidden" }, 1.21)
      .set($(".hosp", hero), { opacity: 1 }, 1.4);
    /* glass falls away to reveal the hospital */
    shardEls.forEach(function (sh, k) {
      var dx = (+sh.getAttribute("data-x") - 50) / 50, dy = (+sh.getAttribute("data-y") - 50) / 50;
      tl.to(sh, { x: dx * (innerWidth * .35) + (Math.random() - .5) * 120, y: innerHeight * (.7 + Math.random() * .6) + dy * 120, rotate: (Math.random() - .5) * 120, scale: .7 + Math.random() * .3, opacity: 0, duration: 1.1 + Math.random() * .4, ease: "power2.in" }, 1.55 + Math.random() * .3);
    });
    tl.to($(".crack", hero), { opacity: 0, duration: .4 }, 1.7)
      .fromTo($(".hosp img", hero), { scale: 1.25 }, { scale: 1, duration: 2.6, ease: "none" }, 1.5);
    /* ch2 — the bills */
    setCh(tl, 2.6, "02", "The bills");
    tl.to($(".bt", hero), { opacity: 1, y: 0, duration: .3 }, 2.8)
      .fromTo($$(".bill", hero), { opacity: 0, x: -70, rotateX: -50 }, { opacity: 1, x: 0, rotateX: 0, duration: .35, stagger: .22, ease: "power3.out" }, 2.95)
      .to($(".btot", hero), { opacity: 1, duration: .2 }, 3.9)
      .to(bt, { v: 147600, duration: .6, ease: "power1.inOut", onUpdate: function () { btot.textContent = usd(bt.v); } }, 3.9);
    /* ch3 — the insulting offer, stamped */
    setCh(tl, 4.6, "03", "The offer");
    tl.to($(".bills", hero), { x: -40, opacity: .35, filter: "blur(3px)", duration: .4 }, 4.6)
      .fromTo($(".offer", hero), { opacity: 0, x: 160, rotate: 10 }, { opacity: 1, x: 0, rotate: -3, duration: .5, ease: "power3.out" }, 4.75)
      .fromTo($(".stamp", hero), { opacity: 0, scale: 3.2 }, { opacity: 1, scale: 1, duration: .22, ease: "power4.in" }, 5.4)
      .fromTo($(".offer", hero), { y: 0 }, { y: 10, duration: .2, ease: "elastic.out(2,.2)" }, 5.62);
    /* ch4 — the verdict: we make them pay */
    setCh(tl, 6.1, "04", "The verdict");
    tl.to($$(".bills, .offer", hero), { opacity: 0, y: -60, duration: .4 }, 6.1)
      .set($(".win", hero), { visibility: "visible" }, 6.25)
      .fromTo($(".win", hero), { opacity: 0 }, { opacity: 1, duration: .4 }, 6.25)
      .fromTo($(".win .sky img", hero), { scale: 1.35 }, { scale: 1, duration: 2.4, ease: "none" }, 6.25)
      .fromTo($$(".duo img", hero), { yPercent: 50, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .7, stagger: .15, ease: "power3.out" }, 6.5)
      .fromTo($$(".wtxt small, .wtxt b", hero), { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: .4, stagger: .1 }, 6.45)
      .to(wn, { v: 1200000, duration: 1.4, ease: "power2.in", onUpdate: function () { wEl.textContent = usd(wn.v); } }, 6.9)
      .fromTo($(".wtxt p", hero), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .4 }, 8.1)
      .fromTo($(".wtxt b", hero), { scale: 1 }, { scale: 1.08, duration: .15, yoyo: true, repeat: 1 }, 8.3);
    $$(".sparks i", hero).forEach(function (k) {
      var a = Math.random() * 6.283, r = 160 + Math.random() * 520;
      tl.fromTo(k, { x: 0, y: 0, opacity: 1, scale: 1 }, { x: Math.cos(a) * r, y: Math.sin(a) * r * .7, opacity: 0, scale: .2, duration: .9, ease: "power2.out" }, 8.3 + Math.random() * .2);
    });
    /* outro — the numbers */
    tl.to(chap, { opacity: 0, duration: .2 }, 8.9)
      .to($(".hstats", hero), { yPercent: -101, duration: .6, ease: "power3.out" }, 9)
      .from($$(".hstats div", hero), { y: 40, opacity: 0, stagger: .1, duration: .4 }, 9.2);
    $$(".hstats [data-count]", hero).forEach(function (el) { countUp(el, null, tl, 9.25); });
    tl.to({}, { duration: .8 });
  }

  /* ================= FEATURES (work without motion too) ================= */
  function features(main) {
    $$("form.form:not(.bform)", main).forEach(function (f) { f.addEventListener("submit", function (e) { e.preventDefault(); f.classList.add("sent"); $$("input:not([type=checkbox]),select,textarea", f).forEach(function (i) { i.value = ""; }); }); });
    $$(".faq", main).forEach(function (fq) { var all = $$("details", fq); all.forEach(function (dt) { dt.addEventListener("toggle", function () { if (dt.open) { all.forEach(function (o) { if (o !== dt) o.open = false; }); if (motion) g.from($(".ans", dt), { y: -10, opacity: 0, duration: .5, ease: "expo.out" }); } }); }); });

    /* settlement estimator */
    $$(".est", main).forEach(function (est) {
      var Q = function (k) { return $('[data-e="' + k + '"]', est); }, O = function (k) { return $('[data-o="' + k + '"]', est); };
      var TF = { "truck-accidents": 1.35, "wrongful-death": 1.6, "brain-injury": 1.7, "motorcycle-accidents": 1.1, "rideshare-accidents": 1.15, "dog-bites": .9, "slip-and-fall": .95 };
      var M = [[1.5, 2.5], [2, 3.5], [2.5, 4.5], [3.5, 6], [5, 8]], SV = ["Minor", "Mild", "Moderate", "Serious", "Catastrophic"];
      var cur = { lo: 0, hi: 0, ec: 0, ne: 0 }, tw = null;
      var calc = function () {
        $$('input[type=range]', est).forEach(function (r) { r.style.setProperty("--v", ((r.value - r.min) / (r.max - r.min) * 100) + "%"); });
        var b = +Q("bills").value, w = +Q("wages").value, s = +Q("sev").value, f = +Q("fault").value / 100, tf = (TF[Q("type").value] || 1) * (Q("comm").checked ? 1.25 : 1);
        O("bills").textContent = usd(b); O("wages").textContent = usd(w); O("sev").textContent = SV[s - 1]; O("fault").textContent = Math.round(f * 100) + "%";
        var ec = Math.max(b + w, 3000), m = M[s - 1], k = (1 - f) * tf;
        var T = { lo: (ec + ec * m[0]) * k, hi: (ec + ec * m[1]) * k, ec: ec * (1 - f), ne: ec * (m[0] + m[1]) / 2 * k };
        var paint = function () {
          $('[data-r="lo"]', est).textContent = short(cur.lo); $('[data-r="hi"]', est).textContent = short(cur.hi);
          $('[data-v="ec"]', est).textContent = short(cur.ec); $('[data-v="ne"]', est).textContent = short(cur.ne);
        };
        var mx = Math.max(T.ec, T.ne) || 1; $('[data-b="ec"]', est).style.width = (T.ec / mx * 100) + "%"; $('[data-b="ne"]', est).style.width = (T.ne / mx * 100) + "%";
        if (g) { if (tw) tw.kill(); tw = g.to(cur, { lo: T.lo, hi: T.hi, ec: T.ec, ne: T.ne, duration: .7, ease: "power3.out", onUpdate: paint }); } else { cur = T; paint(); }
      };
      $$("input,select", est).forEach(function (i) { i.addEventListener("input", calc); i.addEventListener("change", calc); });
      calc();
    });

    /* verdicts database */
    $$("[data-vdb]", main).forEach(function (db) {
      var data = JSON.parse(db.getAttribute("data-vdb")), q = $("input", db), so = $("select", db), list = $(".vlist", db), k = "all";
      var render = function () {
        var t = q.value.trim().toLowerCase(), rows = data.filter(function (r) { return (k === "all" || r.k === k) && (!t || (r.s + " " + r.t + " " + r.c).toLowerCase().indexOf(t) > -1); });
        rows.sort(function (a, b) { return so.value === "lo" ? a.v - b.v : so.value === "new" ? b.y - a.y || b.v - a.v : b.v - a.v; });
        $("[data-n]", db).textContent = rows.length; $("[data-t]", db).textContent = short(rows.reduce(function (a, r) { return a + r.v; }, 0));
        list.innerHTML = rows.length ? rows.map(function (r) { return '<div class="vrow"><b>' + short(r.v) + '</b><p><small>' + esc(r.t) + '</small>' + esc(r.s) + '</p><span>' + esc(r.c) + ' County · ' + r.y + '</span></div>'; }).join("") : '<div class="vempty">No results match. Try another word.</div>';
        if (motion) g.from($$(".vrow", list), { y: 30, opacity: 0, duration: .6, ease: "expo.out", stagger: .04 });
        if (ST) ST.refresh();
      };
      $(".filters", db).addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; $$(".filters button", db).forEach(function (o) { o.classList.toggle("on", o === b); }); k = b.getAttribute("data-k"); render(); });
      q.addEventListener("input", render); so.addEventListener("change", render); render();
    });

    /* client portal demo */
    $$("[data-portal]", main).forEach(function (pt) {
      $("[data-enter]", pt).addEventListener("click", function () {
        pt.classList.add("in"); var r = $(".ring .rv", pt), lb = $("[data-ring]", pt), o = { v: 0 };
        setTimeout(function () { r.style.strokeDashoffset = 36; }, 60);
        if (g) g.to(o, { v: 64, duration: 1.6, ease: "expo.out", onUpdate: function () { lb.textContent = Math.round(o.v) + "%"; } }); else lb.textContent = "64%";
        if (motion) g.from($$(".pnow, .stages li", pt), { y: 20, opacity: 0, duration: .7, ease: "expo.out", stagger: .05, delay: .2 });
      });
      $$("aside button", pt).forEach(function (b) { b.addEventListener("click", function () {
        $$("aside button", pt).forEach(function (o) { o.classList.toggle("on", o === b); });
        $$(".ptab", pt).forEach(function (t) { t.classList.toggle("on", t.getAttribute("data-p") === b.getAttribute("data-pt")); });
        if (motion) g.from($$(".ptab.on > *", pt), { y: 16, opacity: 0, duration: .5, ease: "expo.out", stagger: .05 });
      }); });
      var sf = $(".send", pt), th = $(".thread", pt);
      sf.addEventListener("submit", function (e) { e.preventDefault(); var i = $("input", sf), v = i.value.trim(); if (!v) return; var m = d.createElement("div"); m.className = "m me"; m.textContent = v; th.appendChild(m); i.value = ""; th.scrollTop = th.scrollHeight;
        setTimeout(function () { var r = d.createElement("div"); r.className = "m t"; r.innerHTML = "<b>Case manager · Ana</b>Thanks — got it. (Demo reply: on the live portal your team answers within one business day.)"; th.appendChild(r); th.scrollTop = th.scrollHeight; }, 900); });
      $("[data-up]", pt).addEventListener("click", function () { var li = d.createElement("li"); li.innerHTML = '<span class="dic"></span><span>Pharmacy receipt.pdf</span><em class="ok">Uploaded · demo</em>'; $(".docs", pt).prepend(li); if (motion) g.from(li, { x: -30, opacity: 0, duration: .6, ease: "expo.out" }); });
    });

    /* booking */
    $$("[data-book]", main).forEach(function (bk) {
      var S = { t: "", d: "", h: "" }, steps = $$(".bsteps span", bk);
      var go = function (n) { $$(".bpane", bk).forEach(function (p) { p.classList.toggle("on", +p.getAttribute("data-s") === n); }); steps.forEach(function (s, i) { s.classList.toggle("on", i < n); }); if (motion) g.from($$('.bpane.on > *', bk), { y: 24, opacity: 0, duration: .6, ease: "expo.out", stagger: .05 }); };
      $$(".btype button", bk).forEach(function (b) { b.addEventListener("click", function () { S.t = b.getAttribute("data-t"); go(2); }); });
      var days = $(".days", bk), times = $(".times", bk), nx = $("[data-next]", bk), now = new Date();
      for (var i = 1; i <= 14; i++) { var dt = new Date(now); dt.setDate(now.getDate() + i); var b = d.createElement("button"); b.type = "button"; b.innerHTML = "<small>" + dt.toLocaleDateString("en-US", { weekday: "short" }) + "</small><b>" + dt.getDate() + "</b><small>" + dt.toLocaleDateString("en-US", { month: "short" }) + "</small>"; b.setAttribute("data-d", dt.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })); days.appendChild(b); }
      var hrs = ["8:00", "9:30", "11:00", "12:30", "2:00", "3:30", "5:00", "6:30", "8:00 pm", "9:30 pm", "Now-ish", "Weekend"];
      var fillT = function (seed) { times.innerHTML = ""; hrs.slice(0, 12).forEach(function (h, k) { var b = d.createElement("button"); b.type = "button"; b.textContent = h; if ((k * 7 + seed) % 5 === 0) b.disabled = true; times.appendChild(b); }); };
      fillT(0);
      days.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; $$("button", days).forEach(function (o) { o.classList.toggle("on", o === b); }); S.d = b.getAttribute("data-d"); S.h = ""; fillT([].indexOf.call(days.children, b)); nx.disabled = true; if (motion) g.from($$("button", times), { scale: .8, opacity: 0, duration: .4, stagger: .02, ease: "back.out(2)" }); });
      times.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b || b.disabled) return; $$("button", times).forEach(function (o) { o.classList.toggle("on", o === b); }); S.h = b.textContent; nx.disabled = !S.d; });
      nx.addEventListener("click", function () { go(3); });
      $(".bform", bk).addEventListener("submit", function (e) { e.preventDefault(); var n = $("input", this).value || "you"; $("[data-summary]", bk).textContent = S.t + " on " + S.d + " at " + S.h + " — we'll see you then, " + n + "."; go(4); });
      $("[data-again]", bk).addEventListener("click", function () { go(1); });
    });

    /* office map */
    $$("[data-locs]", main).forEach(function (lc) {
      $$(".pin", lc).forEach(function (p) { p.addEventListener("click", function () { var k = p.getAttribute("data-o");
        $$(".pin", lc).forEach(function (o) { o.classList.toggle("on", o === p); }); $$(".ocard", lc).forEach(function (c) { c.classList.toggle("on", c.getAttribute("data-oc") === k); }); }); });
    });
  }

  /* ================= CHAT INTAKE (rule-based, no paid API) ================= */
  var chat = $(".chat");
  if (chat) {
    var log = $(".log", chat), qr = $(".qr", chat), started = false;
    var add = function (t, me) { var m = d.createElement("div"); m.className = "msg " + (me ? "me" : "bot"); m.textContent = t; log.appendChild(m); log.scrollTop = log.scrollHeight; if (motion) g.from(m, { y: 14, opacity: 0, duration: .35, ease: "power3.out" }); };
    var bot = function (lines, opts, form) {
      qr.innerHTML = ""; var ty = d.createElement("div"); ty.className = "msg bot typing"; ty.innerHTML = "<i></i><i></i><i></i>"; log.appendChild(ty); log.scrollTop = log.scrollHeight;
      setTimeout(function () { ty.remove(); lines.forEach(function (l) { add(l); }); if (form) showForm(); else opts.forEach(function (o) { var b = d.createElement("button"); b.type = "button"; b.textContent = o[0]; b.addEventListener("click", function () { add(o[0], true); o[1](); }); qr.appendChild(b); }); }, 750);
    };
    var showForm = function () {
      qr.innerHTML = '<form style="width:100%;display:grid;gap:8px"><input placeholder="Your name" autocomplete="name" required><input placeholder="Phone number" type="tel" autocomplete="tel" required><button type="submit">Request a free call-back</button></form>';
      $("form", qr).addEventListener("submit", function (e) { e.preventDefault(); var n = $("input", this).value || "there"; qr.innerHTML = ""; add("Please call me back.", true); bot(["Thank you, " + n + ". On the live site a lawyer now calls you the same day.", "(Demo: nothing was sent.)"], [["Start over", start]]); });
    };
    var ask = function () { bot(["What's the best number to reach you?"], [], true); };
    var hurt = function () { bot(["I'm sorry. First: get medical care, even if you feel okay — some injuries show up days later.", "When did it happen?"], [["In the last week", recent], ["Within a year", recent], ["Over a year ago", old]]); };
    var recent = function () { bot(["Good — there is time to protect evidence. Don't give the other insurer a recorded statement.", "Want a free review with a lawyer?"], [["Yes, call me", ask], ["Estimate my case", function () { location.href = link("calculator"); }]]); };
    var old = function () { bot(["California usually allows two years — less for claims against a government agency. Let's check your deadline today."], [["Call me now", ask], ["Book a time", function () { location.href = link("book"); }]]); };
    var offer = function () { bot(["Don't sign anything yet. First offers are usually far below what a claim is worth — and signing ends your claim.", "We can review the offer for free."], [["Review my offer", ask], ["Back", start]]); };
    var cost = function () { bot(["Nothing upfront. We're paid only if we win — a share of the recovery. If we don't win, you owe no fee."], [["Free review", ask], ["Back", start]]); };
    var start = function () { bot(["Hi — this is the Vance & Sterling intake line. Free and confidential. What happened?"], [["I was hurt in an accident", hurt], ["The insurer made me an offer", offer], ["How much does it cost?", cost], ["Hablo español", function () { bot(["¡Claro! Un abogado que habla español le llamará hoy."], [["Llámenme", ask]]); }]]); };
    $$("[data-chat]").forEach(function (b) { b.addEventListener("click", function () { var o = chat.classList.toggle("open"); if (o && !started) { started = true; start(); } }); });
  }

  /* ================= LOADER ================= */
  var loader = $(".loader");
  if (loader) {
    if (!motion || sess.get("vs-seen")) loader.remove();
    else {
      sess.set("vs-seen", "1");
      var lc = { v: 0 }, ct = $(".lct b", loader);
      g.timeline({ onComplete: function () { loader.remove(); } })
        .to($(".lmk", loader), { opacity: 1, scale: 1, duration: 1, ease: "expo.out" }, 0)
        .to($$(".lnm span", loader), { y: 0, duration: .9, ease: "expo.out", stagger: .03 }, .2)
        .to($(".lbar i", loader), { scaleX: 1, duration: 1.4, ease: "power2.inOut" }, .1)
        .to(lc, { v: 2481906420, duration: 1.4, ease: "power2.inOut", onUpdate: function () { ct.textContent = Math.round(lc.v).toLocaleString("en-US"); } }, .1)
        .to($(".lin", loader), { y: -40, opacity: 0, duration: .5, ease: "power2.in" }, 1.6)
        .to(loader, { clipPath: "inset(0 0 100% 0)", duration: 1, ease: "expo.inOut" }, 1.7);
    }
  }

  /* ================= ROUTING ================= */
  var main = $("main");
  if (!SPA) {
    if (motion) {
      if (sess.get("vs-curtain")) { sess.set("vs-curtain", ""); g.set(cur, { clipPath: "inset(0% 0 0 0)" }); g.set(cmk, { opacity: 1 }); curtainOut(); } else if (cur) cur.style.visibility = "hidden";
      d.addEventListener("click", function (e) {
        var a = e.target.closest && e.target.closest("a[href]"); if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey) return;
        var h = a.getAttribute("href"); if (!h || h.charAt(0) === "#" || /^(https?:|mailto:|tel:)/.test(h)) return;
        e.preventDefault(); sess.set("vs-curtain", "1"); toggleMenu(false); curtainIn(function () { location.href = h; }); setTimeout(function () { location.href = h; }, 1500);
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
        $$(".nav a").forEach(function (a) { if (a.getAttribute("data-nav") === t.getAttribute("data-nav")) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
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
/* Dec 2026: reveal photos */
(function(){var els=document.querySelectorAll('[data-xim]');if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return}var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.2});els.forEach(function(e){io.observe(e)})})();
