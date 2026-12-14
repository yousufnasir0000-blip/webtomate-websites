/* Harrow & Vale — motion + interactions v2 (GSAP + ScrollTrigger + Lenis, self-hosted).
   Works as a normal multi-page site, and as a one-file preview (window.HV_SPA) with #page routing. */
(function () {
  "use strict";
  var d = document, W = window, root = d.documentElement;
  var calm = W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SPA = !!W.HV_SPA;
  var desk = function () { return W.matchMedia("(min-width: 901px)").matches; };
  var fine = W.matchMedia("(hover:hover) and (pointer:fine)").matches;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var sess = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  if (calm) root.classList.add("calm");
  var g = W.gsap, ST = W.ScrollTrigger, motion = !!(g && ST && !calm);
  if (motion) g.registerPlugin(ST);

  /* ================= GLOBAL (runs once) ================= */
  var saved = store.get("hv-mode");
  if (saved) root.setAttribute("data-mode", saved);
  d.querySelectorAll(".mode").forEach(function (b) {
    b.addEventListener("click", function () {
      var next = root.getAttribute("data-mode") === "dark" ? "light" : "dark";
      var swap = function () { root.setAttribute("data-mode", next); store.set("hv-mode", next); };
      if (!d.startViewTransition || calm) { swap(); return; }
      var r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      var R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      try { d.startViewTransition(swap).ready.then(function () { root.animate({ clipPath: ["circle(0 at " + x + "px " + y + "px)", "circle(" + R + "px at " + x + "px " + y + "px)"] }, { duration: 750, easing: "cubic-bezier(.7,0,.2,1)", pseudoElement: "::view-transition-new(root)" }); }); } catch (e) { swap(); }
    });
  });
  var menu = d.querySelector(".menu");
  var toggleMenu = function (force) { var o = menu.classList.toggle("open", force); d.body.style.overflow = o ? "hidden" : ""; };
  d.querySelectorAll("[data-menu]").forEach(function (b) { b.addEventListener("click", function () { toggleMenu(); }); });

  var lenis = null;
  if (motion && W.Lenis) {
    lenis = new W.Lenis({ duration: 1.2, smoothWheel: true });
    lenis.on("scroll", ST.update);
    g.ticker.add(function (t) { lenis.raf(t * 1000); });
    g.ticker.lagSmoothing(0);
  }
  var toTop = function () { if (lenis) lenis.scrollTo(0, { immediate: true }); W.scrollTo(0, 0); };

  /* custom cursor + magnetic buttons */
  var ring = d.querySelector(".cur-ring"), dot = d.querySelector(".cur");
  if (motion && fine && ring) {
    var cx = innerWidth / 2, cy = innerHeight / 2, rx = cx, ry = cy;
    d.addEventListener("pointermove", function (e) { cx = e.clientX; cy = e.clientY; dot.style.transform = "translate(" + cx + "px," + cy + "px)"; });
    g.ticker.add(function () { rx += (cx - rx) * .16; ry += (cy - ry) * .16; ring.style.transform = "translate(" + rx + "px," + ry + "px)"; });
    d.addEventListener("pointerover", function (e) {
      var v = e.target.closest && e.target.closest(".prow,.person,.sc .ph,.card .ph");
      var h = e.target.closest && e.target.closest("a,button,summary,input,select,textarea");
      ring.classList.toggle("view", !!v); ring.classList.toggle("hov", !v && !!h);
    });
    d.addEventListener("pointermove", function (e) {
      var m = e.target.closest && e.target.closest(".btn,.icobtn,.wa");
      d.querySelectorAll(".mag").forEach(function (o) { if (o !== m) { o.classList.remove("mag"); g.to(o, { x: 0, y: 0, duration: .6, ease: "elastic.out(1,.4)" }); } });
      if (m) { var r = m.getBoundingClientRect(); m.classList.add("mag"); g.to(m, { x: (e.clientX - r.left - r.width / 2) * .3, y: (e.clientY - r.top - r.height / 2) * .35, duration: .4, ease: "power3.out" }); }
    });
  } else if (ring) { ring.remove(); dot.remove(); }

  /* scroll progress + header */
  var hdr = d.querySelector(".hdr"), prog = d.querySelector(".prog"), lastY = 0;
  var onScroll = function (y, max) {
    hdr.classList.toggle("solid", y > 40);
    hdr.classList.toggle("hide", y > 400 && y > lastY && !menu.classList.contains("open"));
    lastY = y;
    if (prog) prog.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
  };
  if (lenis) lenis.on("scroll", function (l) { onScroll(l.scroll, l.limit); });
  else W.addEventListener("scroll", function () { onScroll(W.scrollY, root.scrollHeight - innerHeight); }, { passive: true });

  /* curtain (page transition) */
  var cur = d.querySelector(".curtain");
  var curtainIn = function (cb) { if (!motion) { cb(); return; } cur.style.visibility = "visible"; g.fromTo(cur, { yPercent: 100 }, { yPercent: 0, duration: .75, ease: "expo.inOut", onComplete: cb }); };
  var curtainOut = function () { if (!motion) return; cur.style.visibility = "visible"; g.fromTo(cur, { yPercent: 0 }, { yPercent: -100, duration: .95, ease: "expo.inOut", delay: .05, onComplete: function () { cur.style.visibility = "hidden"; } }); };
  if (motion) { g.set(cur, { yPercent: 100 }); cur.style.visibility = "hidden"; }

  /* ================= PAGE (runs on every page / route) ================= */
  var cleanups = [];
  function initPage(main, first) {
    cleanups.forEach(function (f) { try { f(); } catch (e) {} }); cleanups = [];
    d.querySelectorAll("form.form").forEach(function (f) { f.addEventListener("submit", function (e) { e.preventDefault(); f.classList.add("sent"); f.querySelectorAll("input,select,textarea").forEach(function (i) { i.value = ""; }); }); });
    d.querySelectorAll(".faq details").forEach(function (dt, i, all) { dt.addEventListener("toggle", function () { if (dt.open) all.forEach(function (o) { if (o !== dt) o.open = false; }); }); });
    if (!motion) { d.querySelectorAll(".reveal").forEach(function (r) { r.style.opacity = 1; r.style.transform = "none"; }); return; }

    var start = first && d.querySelector(".loader") ? 2.3 : (SPA && !first ? .55 : .15);

    /* h1 lines rise; h2 words rise on scroll */
    var lines = main.querySelectorAll("h1 .ln>span");
    if (lines.length) g.from(lines, { yPercent: 118, rotate: 4, duration: 1.5, ease: "expo.out", stagger: .09, delay: start });
    main.querySelectorAll(".head h2, .steps h2, .prose h2, .split2>div>h2, .consult h2").forEach(function (h) {
      if (h.dataset.split) return; h.dataset.split = 1;
      var walk = function (node) {
        [].slice.call(node.childNodes).forEach(function (n) {
          if (n.nodeType === 3) { var frag = d.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach(function (w) { if (!w) return; if (/^\s+$/.test(w)) { frag.appendChild(d.createTextNode(w)); return; } var o = d.createElement("span"); o.className = "sw"; o.innerHTML = "<span></span>"; o.firstChild.textContent = w; frag.appendChild(o); }); n.replaceWith(frag); }
          else if (n.nodeType === 1 && !n.classList.contains("sw")) walk(n);
        });
      };
      walk(h);
      g.from(h.querySelectorAll(".sw>span"), { yPercent: 110, duration: 1.2, ease: "expo.out", stagger: .045, scrollTrigger: { trigger: h, start: "top 86%" } });
    });
    ST.batch(main.querySelectorAll(".reveal"), { start: "top 90%", once: true, onEnter: function (b) { g.to(b, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: .1 }); } });

    /* image reveals (cards, practice images, wide photos) */
    main.querySelectorAll(".card .ph, .mini a, .prow .mimg").forEach(function (el) {
      g.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.3, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 90%" } });
    });

    /* ---------- HOME HERO ---------- */
    var hero = main.querySelector(".hero");
    if (hero) {
      var arches = hero.querySelectorAll(".arch");
      g.from(arches, { clipPath: "inset(100% 0 0 0 round 999px 999px 14px 14px)", y: 80, duration: 1.7, ease: "expo.inOut", stagger: .14, delay: start - .1 });
      g.from(hero.querySelectorAll(".arch img"), { scale: 1.45, duration: 2.4, ease: "expo.out", stagger: .14, delay: start - .1 });
      g.from(hero.querySelector(".badge"), { scale: 0, rotate: -160, duration: 1.4, ease: "back.out(1.6)", delay: start + .9 });
      g.from(hero.querySelectorAll(".lede, .ctas, .trust, .kick"), { y: 34, opacity: 0, duration: 1.2, ease: "expo.out", stagger: .1, delay: start + .45 });
      /* arches float gently */
      arches.forEach(function (a, k) { g.to(a, { y: k === 1 ? -14 : 12, duration: 3.2 + k * .5, ease: "sine.inOut", yoyo: true, repeat: -1, delay: start + 1.5 }); });
      /* rotating stories in the centre arch */
      var slides = hero.querySelectorAll(".a2 .slide"), si = 0;
      if (slides.length > 1) {
        var iv = setInterval(function () {
          if (W.scrollY > innerHeight * .4) return;
          var nx; si = (si + 1) % slides.length; nx = slides[si];
          slides.forEach(function (s) { g.set(s, { zIndex: s === nx ? 2 : 1 }); });
          g.fromTo(nx, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.4, ease: "expo.inOut", onComplete: function () { slides.forEach(function (s) { if (s !== nx) g.set(s, { clipPath: "inset(100% 0 0 0)" }); }); } });
          g.fromTo(nx.querySelector("img"), { scale: 1.3 }, { scale: 1, duration: 2.2, ease: "expo.out" });
        }, 4200);
        cleanups.push(function () { clearInterval(iv); });
      }
      var imgs = hero.querySelectorAll(".arch img");
      var pm = function (e) { var x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; imgs.forEach(function (im, k) { g.to(im, { x: -x * (16 + k * 8), y: -y * (16 + k * 8), duration: 1.2, ease: "power3.out", overwrite: "auto" }); }); };
      hero.addEventListener("pointermove", pm);

      /* scroll: centre arch opens to full screen, words arrive, then a second photo wipes in */
      var open = hero.querySelector(".open"), a2 = hero.querySelector(".a2"), words = open.querySelectorAll(".say .w"), sub = open.querySelector(".say p");
      var box = { t: 0, r: 0, b: 0, l: 0, rad: 0 }, P = { p: 0 };
      var measure = function () { var h = hero.getBoundingClientRect(), a = a2.getBoundingClientRect(); box = { t: a.top - h.top, r: h.right - a.right, b: h.bottom - a.bottom, l: a.left - h.left, rad: a.width / 2 }; };
      var paint = function () { var e = 1 - P.p; open.style.clipPath = "inset(" + box.t * e + "px " + box.r * e + "px " + box.b * e + "px " + box.l * e + "px round " + box.rad * e + "px " + box.rad * e + "px " + 14 * e + "px " + 14 * e + "px)"; open.style.visibility = P.p > .001 ? "visible" : "hidden"; };
      measure(); paint();
      var tl = g.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: desk() ? "+=260%" : "+=170%", pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true, onRefreshInit: function () { g.set(a2, { y: 0 }); }, onRefresh: function () { measure(); paint(); } } });
      tl.to(hero.querySelectorAll("h1, .lede, .ctas, .trust, .kick"), { y: -110, opacity: 0, stagger: .03, duration: .5, ease: "power2.in" }, 0)
        .to(hero.querySelector(".a1"), { xPercent: -70, rotate: -8, opacity: 0, duration: .6, ease: "power2.in" }, .05)
        .to(hero.querySelector(".a3"), { xPercent: 70, rotate: 8, opacity: 0, duration: .6, ease: "power2.in" }, .05)
        .to(hero.querySelectorAll(".badge, .cap"), { scale: .3, opacity: 0, duration: .3 }, 0)
        .to(".scrollhint", { opacity: 0, duration: .2 }, 0)
        .to(P, { p: 1, duration: 1, ease: "power2.inOut", onUpdate: paint }, .25)
        .fromTo(open.querySelector(".o1"), { scale: 1.35 }, { scale: 1, duration: 1.2, ease: "power2.out" }, .25)
        .to(words, { opacity: 1, y: 0, rotate: 0, stagger: .07, duration: .4, ease: "power3.out" }, 1)
        .to(sub, { opacity: 1, duration: .4 }, 1.4)
        .fromTo(open.querySelector(".o2"), { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", duration: .9, ease: "power2.inOut" }, 1.9)
        .to(open.querySelector(".say"), { opacity: 0, y: -60, duration: .4 }, 1.9)
        .fromTo(open.querySelector(".say2"), { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: .5 }, 2.4)
        .to({}, { duration: .4 });
      var rs = function () { measure(); paint(); };
      W.addEventListener("resize", rs);
      cleanups.push(function () { W.removeEventListener("resize", rs); });
    }

    /* statement: words light up, photo pills grow */
    main.querySelectorAll(".state").forEach(function (st) {
      var ws = st.querySelectorAll(".w"), pills = st.querySelectorAll(".pill");
      ST.create({ trigger: st, start: "top 80%", end: "bottom 45%", scrub: true, onUpdate: function (s) { var n = Math.round(s.progress * ws.length); ws.forEach(function (w, i) { w.classList.toggle("on", i < n); }); } });
      pills.forEach(function (p) { g.fromTo(p, { scale: 0, rotate: -12 }, { scale: 1, rotate: 0, duration: 1.1, ease: "back.out(1.7)", scrollTrigger: { trigger: p, start: "top 82%", toggleActions: "play none none reverse" } }); });
    });

    /* statement photo composition */
    main.querySelectorAll(".state-art").forEach(function (sa) {
      var m = sa.querySelector(".sa-main"), sm = sa.querySelector(".sa-small"), seal = sa.querySelector(".sa-seal");
      var tl2 = g.timeline({ scrollTrigger: { trigger: sa, start: "top 80%" } });
      tl2.fromTo(m, { clipPath: "inset(100% 0 0 0 round 999px 999px 22px 22px)" }, { clipPath: "inset(0% 0 0 0 round 999px 999px 22px 22px)", duration: 1.7, ease: "expo.inOut" })
         .from(m.querySelector("img"), { scale: 1.4, duration: 2.2, ease: "expo.out" }, 0)
         .from(sm, { y: 120, rotate: -8, opacity: 0, duration: 1.4, ease: "expo.out" }, .5)
         .from(seal, { scale: 0, rotate: -180, duration: 1.3, ease: "back.out(1.7)" }, .9)
         .from(sa.querySelector(".sa-cap"), { x: 40, opacity: 0, duration: 1, ease: "expo.out" }, 1.1);
      g.to(m.querySelector("img"), { yPercent: 10, ease: "none", scrollTrigger: { trigger: sa, start: "top bottom", end: "bottom top", scrub: true } });
      g.to(sm, { y: -90, ease: "none", scrollTrigger: { trigger: sa, start: "top bottom", end: "bottom top", scrub: true } });
      g.to(sm.querySelector("img"), { yPercent: -8, ease: "none", scrollTrigger: { trigger: sa, start: "top bottom", end: "bottom top", scrub: true } });
      g.to(seal, { y: 70, ease: "none", scrollTrigger: { trigger: sa, start: "top bottom", end: "bottom top", scrub: true } });
    });

    /* velocity marquee */
    main.querySelectorAll(".vm").forEach(function (vm) {
      var row = vm.querySelector(".row"), x = 0, dir = -1, vel = 0;
      var st = ST.create({ trigger: vm, start: "top bottom", end: "bottom top", onUpdate: function (s) { dir = s.direction > 0 ? -1 : 1; vel = Math.min(Math.abs(s.getVelocity()) / 300, 14); } });
      var tick = function () { var w = row.scrollWidth / 2; x += dir * (1.1 + vel); vel *= .92; if (x <= -w) x += w; if (x > 0) x -= w; row.style.transform = "translateX(" + x + "px) skewX(" + (-dir * vel * .9).toFixed(2) + "deg)"; };
      g.ticker.add(tick);
      cleanups.push(function () { g.ticker.remove(tick); st.kill(); });
    });

    /* practice list: image follows the cursor */
    var fl = main.querySelector(".float");
    if (fl && fine) {
      var fimgs = fl.querySelectorAll("img"), fx = 0, fy = 0, mx = 0, my = 0, lx = 0;
      main.querySelectorAll(".prow").forEach(function (r, i) {
        r.addEventListener("pointerenter", function () { fimgs.forEach(function (im, k) { im.classList.toggle("on", k === i); }); g.to(fl, { opacity: 1, scale: 1, duration: .5, ease: "expo.out" }); });
        r.addEventListener("pointerleave", function () { g.to(fl, { opacity: 0, scale: .6, duration: .4 }); });
      });
      var mv = function (e) { mx = e.clientX; my = e.clientY; };
      d.addEventListener("pointermove", mv);
      var ft = function () { fx += (mx - fx) * .13; fy += (my - fy) * .13; var v = fx - lx; lx = fx; fl.style.left = fx + "px"; fl.style.top = fy + "px"; fl.style.rotate = Math.max(-14, Math.min(14, v * .5)) + "deg"; };
      g.ticker.add(ft);
      cleanups.push(function () { d.removeEventListener("pointermove", mv); g.ticker.remove(ft); });
    }

    /* horizontal steps */
    main.querySelectorAll(".steps").forEach(function (steps) {
      var track = steps.querySelector(".track"), rail = steps.querySelector(".rail i");
      if (desk()) {
        var dist = function () { return Math.max(0, track.scrollWidth - steps.querySelector(".wrap").clientWidth); };
        var t = g.timeline({ scrollTrigger: { trigger: steps, start: "top top", end: function () { return "+=" + dist(); }, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
        t.to(track, { x: function () { return -dist(); }, ease: "none" }, 0).to(rail, { scaleX: 1, ease: "none" }, 0);
        steps.querySelectorAll(".card").forEach(function (c, i) { t.fromTo(c, { rotate: i % 2 ? 2 : -2, y: 30 }, { rotate: 0, y: 0, ease: "none" }, 0); });
      } else steps.querySelectorAll(".card").forEach(function (c) { g.from(c, { y: 60, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: c, start: "top 88%" } }); });
    });

    /* stacking cards: earlier cards sink back as the next one arrives */
    var scs = main.querySelectorAll(".sc");
    if (desk()) scs.forEach(function (c, i) {
      g.from(c.querySelector(".ph img"), { scale: 1.3, ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "top 20%", scrub: true } });
      if (i < scs.length - 1) g.to(c, { scale: .9 - (scs.length - i) * .01, filter: "brightness(.72)", ease: "none", scrollTrigger: { trigger: scs[i + 1], start: "top bottom", end: "top 25%", scrub: true } });
    });

    /* people */
    main.querySelectorAll(".person .ph").forEach(function (p, i) {
      g.from(p, { clipPath: "inset(100% 0 0 0 round 200px 200px 18px 18px)", duration: 1.6, ease: "expo.inOut", delay: (i % 3) * .14, scrollTrigger: { trigger: p, start: "top 86%" } });
      g.from(p.querySelector("img"), { scale: 1.35, duration: 2.2, ease: "expo.out", delay: (i % 3) * .14, scrollTrigger: { trigger: p, start: "top 86%" } });
    });

    /* counters */
    main.querySelectorAll("[data-count]").forEach(function (el) {
      var end = +el.getAttribute("data-count"), suf = el.getAttribute("data-suf") || "", o = { v: 0 };
      g.to(o, { v: end, duration: 2.4, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 86%" }, onUpdate: function () { el.textContent = Math.round(o.v).toLocaleString("en-US") + suf; } });
    });

    /* inner page hero arch */
    var pa = main.querySelector(".ph-hero .ph-arch");
    if (pa) {
      g.from(pa, { clipPath: "inset(100% 0 0 0 round 999px 999px 18px 18px)", y: 60, duration: 1.7, ease: "expo.inOut", delay: start });
      g.from(pa.querySelector("img"), { scale: 1.4, duration: 2.4, ease: "expo.out", delay: start });
      g.to(pa.querySelector("img"), { yPercent: 12, ease: "none", scrollTrigger: { trigger: pa, start: "top top", end: "bottom top", scrub: true } });
      g.from(main.querySelectorAll(".ph-hero .crumbs"), { y: 20, opacity: 0, duration: 1, delay: start + .3 });
    }

    /* wide photo opens on scroll */
    main.querySelectorAll(".wide-photo").forEach(function (w) {
      g.fromTo(w, { clipPath: desk() ? "inset(0 10% round 34px)" : "inset(0 0 round 20px)" }, { clipPath: "inset(0 0% round 0px)", ease: "none", scrollTrigger: { trigger: w, start: "top 85%", end: "top 10%", scrub: true } });
      g.fromTo(w.querySelector("img"), { yPercent: -8, scale: 1.1 }, { yPercent: 8, scale: 1, ease: "none", scrollTrigger: { trigger: w, start: "top bottom", end: "bottom top", scrub: true } });
    });

    /* footer wordmark fills */
    var gi = d.querySelector(".giant");
    if (gi) ST.create({ trigger: gi, start: "top bottom", end: "bottom 85%", scrub: true, onUpdate: function (s) { gi.style.setProperty("--fill", (s.progress * 100).toFixed(1) + "%"); } });

    setTimeout(function () { ST.refresh(); }, 400);
  }

  /* ================= LOADER (first visit) ================= */
  var loader = d.querySelector(".loader");
  if (loader) {
    if (!motion || sess.get("hv-seen")) loader.remove();
    else {
      sess.set("hv-seen", "1");
      var lc = { v: 0 }, ct = loader.querySelector(".ct");
      var lt = g.timeline({ onComplete: function () { loader.remove(); } });
      lt.to(loader.querySelectorAll("svg path"), { strokeDashoffset: 0, duration: 1.3, ease: "power2.inOut", stagger: .1 }, 0)
        .to(loader.querySelectorAll(".nm span"), { y: 0, duration: 1, ease: "expo.out", stagger: .03 }, .3)
        .to(lc, { v: 100, duration: 1.5, ease: "power2.inOut", onUpdate: function () { ct.textContent = String(Math.round(lc.v)).padStart(3, "0"); } }, 0)
        .to(loader.querySelector(".bar"), { scaleX: 1, duration: 1.5, ease: "power2.inOut" }, 0)
        .to(loader.querySelector(".in"), { y: -60, opacity: 0, duration: .5, ease: "power2.in" }, 1.6)
        .to(loader, { clipPath: "inset(0 0 100% 0)", duration: 1, ease: "expo.inOut" }, 1.75);
    }
  }

  /* ================= ROUTING ================= */
  var main = d.querySelector("main");
  if (!SPA) {
    if (motion) {
      if (sess.get("hv-curtain")) { sess.set("hv-curtain", ""); curtainOut(); }
      d.addEventListener("click", function (e) {
        var a = e.target.closest && e.target.closest("a[href]");
        if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey) return;
        var h = a.getAttribute("href");
        if (!h || h.charAt(0) === "#" || /^(https?:|mailto:|tel:)/.test(h)) return;
        e.preventDefault(); sess.set("hv-curtain", "1"); toggleMenu(false);
        curtainIn(function () { location.href = h; });
        setTimeout(function () { location.href = h; }, 1500); /* safety net */
      });
      W.addEventListener("pageshow", function (e) { if (e.persisted) cur.style.visibility = "hidden"; });
    }
    initPage(main, true);
  } else {
    /* one-file preview: pages live in <template id="t-NAME">, links are #NAME */
    var current = null;
    var render = function (name, first) {
      var t = d.getElementById("t-" + name) || d.getElementById("t-index"); name = t.id.slice(2);
      if (name === current) return; current = name;
      var go = function () {
        if (motion) ST.getAll().forEach(function (s) { s.kill(true); });
        main.innerHTML = ""; main.appendChild(t.content.cloneNode(true));
        d.title = t.getAttribute("data-title") || d.title;
        d.querySelectorAll(".nav a").forEach(function (a) { var on = a.getAttribute("data-nav") === (t.getAttribute("data-nav") || name); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
        toTop(); toggleMenu(false);
        initPage(main, first);
        if (!first) curtainOut();
      };
      if (first) go(); else curtainIn(go);
    };
    W.addEventListener("hashchange", function () { var h = location.hash.slice(1); if (d.getElementById("t-" + h) || h === "") render(h || "index"); });
    d.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
      var h = a.getAttribute("href").slice(1);
      if (d.getElementById("t-" + h)) { e.preventDefault(); if (location.hash.slice(1) !== h) { try { history.pushState(null, "", "#" + h); } catch (er) {} } render(h); }
    });
    W.addEventListener("popstate", function () { render(location.hash.slice(1) || "index"); });
    render(location.hash.slice(1) || "index", true);
  }
  W.addEventListener("load", function () { if (motion) ST.refresh(); });
})();
