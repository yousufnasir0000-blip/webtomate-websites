/* Webtomate v11 motion layer — vanilla JS, no libraries (fast). Respects reduced motion. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, W = window;
  var calm = W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = W.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var vh = function () { return W.innerHeight || root.clientHeight; };

  /* ---------- 1. Currency switcher (works on every page) ---------- */
  var RATES = { USD: [1, "$"], GBP: [0.79, "£"], CAD: [1.38, "C$"], EUR: [0.92, "€"] };
  var orig = new WeakMap(), curNodes = [];
  var RX = /\$(\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?/g;
  function pickDefault() {
    var l = (navigator.language || "en-US").toLowerCase();
    if (l === "en-gb") return "GBP";
    if (/-ca$/.test(l)) return "CAD";
    if (/^(fr|de|it|nl|pt|es-es)/.test(l)) return "EUR";
    return "USD";
  }
  function nice(n) {
    if (n >= 1000) return Math.round(n / 50) * 50;
    if (n >= 100) return Math.round(n / 5) * 5;
    return Math.round(n);
  }
  function collect() {
    var scope = d.querySelector("main"); if (!scope) return;
    var tw = d.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (n.nodeValue.indexOf("$") < 0) return NodeFilter.FILTER_REJECT;
        var p = n.parentElement;
        if (!p || p.closest("script,style,textarea,input,[data-nocur],[data-calc]")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var n; while ((n = tw.nextNode())) { RX.lastIndex = 0; if (RX.test(n.nodeValue)) { orig.set(n, n.nodeValue); curNodes.push(n); } }
  }
  function applyCur(code) {
    var r = RATES[code] || RATES.USD;
    curNodes.forEach(function (n) {
      var s = orig.get(n);
      n.nodeValue = code === "USD" ? s : s.replace(RX, function (_, num) {
        var v = nice(parseFloat(num.replace(/,/g, "")) * r[0]);
        return r[1] + v.toLocaleString("en-US");
      });
    });
    d.querySelectorAll("[data-curnote]").forEach(function (el) { el.hidden = code === "USD"; });
    d.querySelectorAll("select.cur").forEach(function (s) { s.value = code; });
    root.setAttribute("data-cur", code);
  }
  collect();
  var saved = null; try { saved = localStorage.getItem("wt-cur"); } catch (e) {}
  var cur = saved && RATES[saved] ? saved : pickDefault();
  applyCur(cur);
  d.querySelectorAll("select.cur").forEach(function (s) {
    s.addEventListener("change", function () {
      cur = s.value; try { localStorage.setItem("wt-cur", cur); } catch (e) {}
      applyCur(cur);
    });
  });

  /* ---------- 2. Page transitions ---------- */
  W.addEventListener("pageshow", function () { root.classList.remove("leaving"); });
  if (!calm) {
    d.addEventListener("click", function (ev) {
      var a = ev.target.closest && ev.target.closest("a[href]");
      if (!a || ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      var href = a.getAttribute("href");
      if (!href || href.charAt(0) === "#" || a.target === "_blank" || a.hasAttribute("download") || /^(mailto:|tel:|https?:|javascript:)/i.test(href)) return;
      if (href.split("#")[0] === "" ) return;
      ev.preventDefault();
      root.classList.add("leaving");
      setTimeout(function () { W.location.href = a.href; }, 260);
    });
  }

  if (calm) {
    root.classList.add("calm");
    var st = d.querySelector("[data-story]");
    if (st) {
      var upd = function () { var mid = vh() * 0.55, act = 0, ss = st.querySelectorAll(".sstep"); ss.forEach(function (s, k) { if (s.getBoundingClientRect().top < mid) act = k; }); ss.forEach(function (s, k) { s.classList.toggle("on", k === act); }); st.querySelector(".stage").setAttribute("data-scene", act); };
      W.addEventListener("scroll", upd, { passive: true }); upd();
    }
    return;
  }

  /* ---------- 3. Split-word heading reveals ---------- */
  var heads = d.querySelectorAll("[data-split], .pagehead h1, .band .head h2, .system h2, .split h2, .cta h2");
  heads.forEach(function (h) {
    if (h.dataset.splitDone || h.querySelector("a,svg,img")) return;
    h.dataset.splitDone = "1";
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = d.createDocumentFragment();
          c.nodeValue.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(d.createTextNode(w)); return; }
            var o = d.createElement("span"); o.className = "sw";
            var i = d.createElement("span"); i.className = "si"; i.textContent = w;
            o.appendChild(i); frag.appendChild(o);
          });
          c.parentNode.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== "BR") walk(c);
      });
    };
    walk(h);
    h.querySelectorAll(".si").forEach(function (s, k) { s.style.transitionDelay = Math.min(k, 14) * 45 + "ms"; });
    h.classList.add("splitting");
  });

  /* ---------- 4. Generic in-view observer ---------- */
  var io = new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("seen"); io.unobserve(x.target); } });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
  d.querySelectorAll(".splitting, [data-in], .kicker, .pathline, .hx, .shows .dev").forEach(function (el) { io.observe(el); });

  /* ---------- 5. Scroll engine (one rAF loop for everything) ---------- */
  var jobs = [];
  function prog(el) { var r = el.getBoundingClientRect(); var total = r.height - vh(); return total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : (r.top < vh() ? 1 : 0); }
  function through(el) { var r = el.getBoundingClientRect(); return Math.min(1, Math.max(0, (vh() - r.top) / (vh() + r.height))); }

  /* 5a. Story: sticky stage, step texts drive the scene */
  var story = d.querySelector("[data-story]");
  if (story) {
    var stage = story.querySelector(".stage"), steps = story.querySelectorAll(".sstep"), loss = story.querySelector("[data-loss]"), rail = story.querySelector(".srail i");
    jobs.push(function () {
      var mid = vh() * 0.55, act = 0;
      steps.forEach(function (s, k) { if (s.getBoundingClientRect().top < mid) act = k; });
      steps.forEach(function (s, k) { s.classList.toggle("on", k === act); });
      stage.setAttribute("data-scene", act);
      var p = prog(story.querySelector(".story-in") || story);
      if (rail) rail.style.transform = "scaleY(" + p + ")";
      if (loss) loss.textContent = "$" + Math.round(Math.min(1, p * 4) * 400);
    });
  }

  /* 5b. Horizontal agent rail (desktop only — mobile uses swipe) */
  var hs = d.querySelector("[data-hscroll]");
  if (hs) {
    var track = hs.querySelector(".htrack"), bar = hs.querySelector(".hbar i");
    hs.classList.add("on");
    var sizeH = function () {
      if (W.innerWidth < 900) { hs.style.height = ""; track.style.transform = ""; return; }
      var extra = track.scrollWidth - W.innerWidth + 2 * Math.max(18, W.innerWidth * .05);
      hs.style.height = (vh() + Math.max(0, extra)) + "px";
    };
    sizeH(); W.addEventListener("resize", sizeH);
    jobs.push(function () {
      if (W.innerWidth < 900) return;
      var p = prog(hs), extra = track.scrollWidth - W.innerWidth + 2 * Math.max(18, W.innerWidth * .05);
      track.style.transform = "translate3d(" + (-p * Math.max(0, extra)) + "px,0,0)";
      if (bar) bar.style.transform = "scaleX(" + p + ")";
    });
  }

  /* 5c. Device screens scroll through the real site screenshots */
  d.querySelectorAll("[data-screen]").forEach(function (box) {
    var img = box.querySelector("img"), sec = box.closest("section") || box;
    jobs.push(function () {
      var max = img.offsetHeight - box.clientHeight; if (max <= 0) return;
      var p = through(sec); p = Math.min(1, Math.max(0, (p - 0.15) / 0.7));
      img.style.transform = "translate3d(0," + (-p * max) + "px,0)";
    });
  });

  /* 5d. Parallax photos + process path drawing */
  d.querySelectorAll("[data-parallax], .photo-band img").forEach(function (img) {
    jobs.push(function () { var p = through(img.parentElement); img.style.transform = "translate3d(0," + ((p - 0.5) * 60) + "px,0) scale(1.12)"; });
  });
  d.querySelectorAll("[data-draw]").forEach(function (svg) {
    var path = svg.querySelector("path"), len = path.getTotalLength();
    path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
    var sec = svg.closest("section");
    jobs.push(function () { var p = Math.min(1, Math.max(0, (through(sec) - 0.2) / 0.5)); path.style.strokeDashoffset = len * (1 - p); sec.style.setProperty("--draw", p); });
  });

  var ticking = false;
  function run() { ticking = false; for (var i = 0; i < jobs.length; i++) jobs[i](); }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(run); } }
  W.addEventListener("scroll", req, { passive: true }); W.addEventListener("resize", req); run();

  /* ---------- 6. Hero node network (canvas, pauses when off-screen) ---------- */
  var cv = d.querySelector(".hx-net");
  if (cv && cv.getContext) {
    var ctx = cv.getContext("2d"), pts = [], on = true, raf = 0, dpr = Math.min(2, W.devicePixelRatio || 1), mx = -999, my = -999;
    var col = function () { return getComputedStyle(root).getPropertyValue("--teal").trim() || "#5b86ff"; };
    var c = col(); new MutationObserver(function () { c = col(); }).observe(root, { attributes: true, attributeFilter: ["data-accent", "data-mode"] });
    var setup = function () {
      var r = cv.getBoundingClientRect(); cv.width = r.width * dpr; cv.height = r.height * dpr;
      var n = W.innerWidth < 700 ? 26 : 60; pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * cv.width, y: Math.random() * cv.height, vx: (Math.random() - .5) * .3 * dpr, vy: (Math.random() - .5) * .3 * dpr });
    };
    var draw = function () {
      ctx.clearRect(0, 0, cv.width, cv.height);
      var L = 130 * dpr;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i]; p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > cv.width) p.vx *= -1; if (p.y < 0 || p.y > cv.height) p.vy *= -1;
        var dxm = p.x - mx, dym = p.y - my, dm = Math.sqrt(dxm * dxm + dym * dym);
        if (dm < 140 * dpr) { p.x += dxm / dm * .6; p.y += dym / dm * .6; }
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, dd = dx * dx + dy * dy;
          if (dd < L * L) { ctx.globalAlpha = (1 - Math.sqrt(dd) / L) * .35; ctx.strokeStyle = c; ctx.lineWidth = dpr; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        ctx.globalAlpha = .8; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(p.x, p.y, 1.6 * dpr, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (on) raf = requestAnimationFrame(draw);
    };
    setup(); draw();
    W.addEventListener("resize", setup);
    new IntersectionObserver(function (e) { on = e[0].isIntersecting; cancelAnimationFrame(raf); if (on) { c = col(); draw(); } }).observe(cv);
    cv.parentElement.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) * dpr; my = (e.clientY - r.top) * dpr; }, { passive: true });
    new MutationObserver(function () { c = col(); }).observe(root, { attributes: true, attributeFilter: ["data-accent", "data-mode"] });
  }

  /* ---------- 7. Desktop extras: magnetic buttons + cursor ring ---------- */
  if (fine) {
    d.querySelectorAll(".btn.primary, .hx .btn").forEach(function (b) {
      b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * .18) + "px," + ((e.clientY - r.top - r.height / 2) * .28) + "px)"; });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
    var ring = d.createElement("div"); ring.className = "cring"; ring.setAttribute("aria-hidden", "true"); d.body.appendChild(ring);
    var rx = 0, ry = 0, tx = 0, ty = 0, moving = false;
    d.addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY; ring.classList.add("on");
      ring.classList.toggle("big", !!(e.target.closest && e.target.closest("a,button,select,summary,input,label")));
      if (!moving) { moving = true; requestAnimationFrame(loop); }
    }, { passive: true });
    d.addEventListener("pointerleave", function () { ring.classList.remove("on"); });
    var loop = function () { rx += (tx - rx) * .2; ry += (ty - ry) * .2; ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)"; if (Math.abs(tx - rx) + Math.abs(ty - ry) > .3) requestAnimationFrame(loop); else moving = false; };
  }
})();

/* ================= v11.1 GSAP layer (heavy motion; skipped if GSAP missing or reduced motion) ================= */
(function () {
  "use strict";
  var W = window, d = document, root = d.documentElement;
  if (W.matchMedia("(prefers-reduced-motion: reduce)").matches) { root.classList.remove("first"); return; }
  var g = W.gsap, ST = W.ScrollTrigger;
  var loader = d.querySelector(".loader");
  function endLoader(cb) {
    try { sessionStorage.setItem("wt-seen", "1"); } catch (e) {}
    if (!loader || !root.classList.contains("first")) { cb && cb(); return; }
    if (!g) { root.classList.remove("first"); cb && cb(); return; }
    var n = loader.querySelector(".ld-n"), o = { v: 0 };
    g.to(o, { v: 100, duration: 1.1, ease: "power2.inOut", onUpdate: function () { n.textContent = Math.round(o.v); } });
    g.to(loader, { yPercent: -100, duration: .9, ease: "expo.inOut", delay: 1.25, onComplete: function () { root.classList.remove("first"); loader.remove(); } });
    setTimeout(function () { cb && cb(); }, 1500);
  }
  if (!g || !ST) { endLoader(); return; }
  g.registerPlugin(ST);
  root.classList.add("gs");
  var mm = g.matchMedia();

  endLoader(function () {
    var hx = d.querySelector(".hx");
    if (hx) {
      g.from(".hx .lede, .hx .ctas, .hx .proof", { y: 40, opacity: 0, stagger: .12, duration: 1.2, ease: "expo.out", delay: .2, clearProps: "opacity" });
      if (d.querySelector(".hx .chip")) g.from(".hx .chip", { y: 40, opacity: 0, stagger: .12, duration: 1, ease: "expo.out", delay: .3 });
    }
  });

  /* pagehead photo: cinematic reveal + parallax */
  d.querySelectorAll(".pagehead.has-photo").forEach(function (ph) {
    var bg = ph.querySelector(".ph-bg"), img = bg.querySelector("img");
    g.fromTo(bg, { clipPath: "inset(10% 8% 10% 8% round 32px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1.6, ease: "expo.out" });
    g.fromTo(img, { scale: 1.35 }, { scale: 1, duration: 2, ease: "expo.out" });
    g.to(img, { yPercent: 14, ease: "none", scrollTrigger: { trigger: ph, start: "top top", end: "bottom top", scrub: true } });
    g.to(ph.querySelector(".wrap"), { yPercent: -25, opacity: .3, ease: "none", scrollTrigger: { trigger: ph, start: "top top", end: "bottom top", scrub: true } });
  });

  /* image reveals: wipe + zoom */
  d.querySelectorAll(".thumb, .photo, .screen, .shot, .browser").forEach(function (w) {
    var img = w.querySelector("img");
    var tl = g.timeline({ scrollTrigger: { trigger: w, start: "top 88%", once: true } });
    tl.fromTo(w, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.2, ease: "expo.out" });
    if (img && !w.hasAttribute("data-screen")) tl.fromTo(img, { scale: 1.3 }, { scale: 1, duration: 1.6, ease: "expo.out" }, 0);
  });

  /* statement: words fill as you scroll */
  d.querySelectorAll("[data-fill]").forEach(function (el) {
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = d.createDocumentFragment();
          c.nodeValue.split(/(\s+)/).forEach(function (w) { if (!w) return; if (/^\s+$/.test(w)) f.appendChild(d.createTextNode(w)); else { var s = d.createElement("span"); s.className = "fw"; s.textContent = w; f.appendChild(s); } });
          c.parentNode.replaceChild(f, c);
        } else if (c.nodeType === 1) walk(c);
      });
    };
    walk(el);
    g.to(el.querySelectorAll(".fw"), { opacity: 1, stagger: .08, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 35%", scrub: true } });
  });

  /* kinetic band: CSS marquee always runs; scroll adds a parallax push (kin v1) */
  d.querySelectorAll(".kin").forEach(function (k) {
    var rows = k.querySelectorAll(".kin-row");
    if (rows[0]) g.fromTo(rows[0], { x: 0 }, { x: -220, ease: "none", scrollTrigger: { trigger: k, start: "top bottom", end: "bottom bottom", scrub: true } });
    if (rows[1]) g.fromTo(rows[1], { x: -220 }, { x: 0, ease: "none", scrollTrigger: { trigger: k, start: "top bottom", end: "bottom bottom", scrub: true } });
  });

  /* footer wordmark letters rise */
  d.querySelectorAll(".bigmark").forEach(function (b) {
    b.innerHTML = b.textContent.split("").map(function (ch) { return '<span class="bl">' + ch + "</span>"; }).join("");
    g.from(b.querySelectorAll(".bl"), { yPercent: 110, stagger: .04, ease: "power3.out", scrollTrigger: { trigger: b, start: "top 98%", end: "bottom 85%", scrub: 1 } });
  });

  /* big section headings: slight skew-in on desktop */
  mm.add("(min-width: 900px)", function () {
    d.querySelectorAll(".band.deep, .cta").forEach(function (s) {
      g.fromTo(s, { clipPath: "inset(6% 4% 6% 4% round 40px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: s, start: "top 95%", end: "top 35%", scrub: true } });
    });
    d.querySelectorAll(".stats > div").forEach(function (s, i) {
      g.from(s, { y: 60 + i * 25, ease: "none", scrollTrigger: { trigger: s.parentElement, start: "top bottom", end: "top 40%", scrub: true } });
    });
  });

  W.addEventListener("load", function () { ST.refresh(); });
})();

/* ================= v12 MOTION: smooth scroll, WebGL hero, shutter reveals, 3D card entrances, velocity skew, text decode ================= */
(function () {
  "use strict";
  var W = window, d = document, root = d.documentElement;
  var calm = W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var g = W.gsap, ST = W.ScrollTrigger;
  if (calm || !g || !ST) return;
  var desk = W.matchMedia("(min-width: 900px)").matches;

  /* ---- smooth scroll (Lenis) synced with GSAP ---- */
  var lenis = null;
  if (W.Lenis) {
    lenis = new W.Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
    lenis.on("scroll", ST.update);
    g.ticker.add(function (t) { lenis.raf(t * 1000); });
    g.ticker.lagSmoothing(0);
    W.wtLenis = lenis;
  }

  /* ---- WebGL hero: 3D particle sphere that assembles, becomes the W, then scatters on scroll ---- */
  var cv = d.querySelector(".hx-gl-v12-disabled");
  if (cv && W.THREE) {
    var T = W.THREE;
    var N = desk ? 9000 : 3500;
    var renderer;
    try { renderer = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, powerPreference: "high-performance" }); } catch (e) { renderer = null; }
    if (renderer) {
      d.querySelector(".hx-net") && (d.querySelector(".hx-net").style.opacity = ".25");
      renderer.setPixelRatio(Math.min(2, W.devicePixelRatio || 1));
      var scene = new T.Scene(), cam = new T.PerspectiveCamera(45, 1, 0.1, 100); cam.position.z = 6.2;
      var geo = new T.BufferGeometry();
      var A = new Float32Array(N * 3), B = new Float32Array(N * 3), C = new Float32Array(N * 3), R = new Float32Array(N);
      var Wp = [[-2, 1.2], [-1, -1.3], [0, .6], [1, -1.3], [2, 1.2]];
      for (var i = 0; i < N; i++) {
        var y = 1 - (i / (N - 1)) * 2, rr = Math.sqrt(1 - y * y), th = i * 2.399963;
        var rad = 1.75 + (Math.random() - .5) * .08;
        A[i * 3] = Math.cos(th) * rr * rad; A[i * 3 + 1] = y * rad; A[i * 3 + 2] = Math.sin(th) * rr * rad;
        var seg = Math.floor(Math.random() * 4), t = Math.random(), p0 = Wp[seg], p1 = Wp[seg + 1];
        var j = .09;
        B[i * 3] = (p0[0] + (p1[0] - p0[0]) * t) * .95 + (Math.random() - .5) * j * 2;
        B[i * 3 + 1] = (p0[1] + (p1[1] - p0[1]) * t) * .95 + (Math.random() - .5) * j * 2;
        B[i * 3 + 2] = (Math.random() - .5) * .35;
        var u = Math.random() * 6.283, v = Math.acos(2 * Math.random() - 1), sr = 6 + Math.random() * 6;
        C[i * 3] = sr * Math.sin(v) * Math.cos(u); C[i * 3 + 1] = sr * Math.sin(v) * Math.sin(u); C[i * 3 + 2] = sr * Math.cos(v) - 4;
        R[i] = Math.random();
      }
      geo.setAttribute("position", new T.BufferAttribute(A, 3));
      geo.setAttribute("aW", new T.BufferAttribute(B, 3));
      geo.setAttribute("aS", new T.BufferAttribute(C, 3));
      geo.setAttribute("aR", new T.BufferAttribute(R, 1));
      var col = function () { return new T.Color(getComputedStyle(root).getPropertyValue("--teal").trim() || "#5b86ff"); };
      var U = { uP: { value: 2 }, uT: { value: 0 }, uC: { value: col() }, uPx: { value: renderer.getPixelRatio() } };
      var mat = new T.ShaderMaterial({
        uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: "uniform float uP;uniform float uT;uniform float uPx;attribute vec3 aW;attribute vec3 aS;attribute float aR;varying float vA;" +
          "void main(){float a=smoothstep(0.,1.,clamp(uP,0.,1.));float b=smoothstep(0.,1.,clamp(uP-1.,0.,1.));" +
          "vec3 p=mix(position,aW,a);p=mix(p,aS,b);" +
          "p+=normalize(position+0.001)*sin(uT*1.6+aR*12.)*0.035*(1.-a);" +
          "vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;" +
          "gl_PointSize=(1.6+aR*2.2)*uPx*(6.0/-mv.z);vA=0.35+0.65*aR;}",
        fragmentShader: "uniform vec3 uC;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);if(d>.5)discard;float s=smoothstep(.5,0.,d);gl_FragColor=vec4(mix(uC,vec3(.85,.95,1.),s*.6),s*vA);}"
      });
      var pts = new T.Points(geo, mat), grp = new T.Group(); grp.add(pts); scene.add(grp);
      var size = function () { var r = cv.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / Math.max(1, r.height); cam.updateProjectionMatrix(); };
      size(); W.addEventListener("resize", size);
      var mx = 0, my = 0, run = true, clock = new T.Clock();
      d.addEventListener("pointermove", function (e) { mx = e.clientX / W.innerWidth - .5; my = e.clientY / W.innerHeight - .5; }, { passive: true });
      var spin = 0;
      var tick = function () {
        if (!run) return;
        var dt = clock.getDelta(); U.uT.value += dt;
        spin += dt * (0.25 * (1 - Math.min(1, U.uP.value)) + 0.04);
        var wFace = Math.min(1, Math.max(0, U.uP.value)) * (1 - Math.min(1, Math.max(0, U.uP.value - 1)));
        grp.rotation.y = spin * (1 - wFace) + mx * .5;
        grp.rotation.x = my * .35 + .15 * (1 - wFace);
        renderer.render(scene, cam);
        requestAnimationFrame(tick);
      };
      tick();
      new IntersectionObserver(function (e) { var was = run; run = e[0].isIntersecting; if (run && !was) { clock.getDelta(); tick(); } }).observe(cv);
      new MutationObserver(function () { U.uC.value = col(); }).observe(root, { attributes: true, attributeFilter: ["data-accent", "data-mode"] });
      /* intro: scattered stardust assembles into the sphere */
      g.to(U.uP, { value: 0, duration: 2.6, ease: "expo.out", delay: root.classList.contains("first") ? 1.6 : .2 });
      /* scroll: sphere -> W logo -> scatter */
      var hx = d.querySelector(".hx");
      g.timeline({ scrollTrigger: { trigger: hx, start: "top top", end: desk ? "+=140%" : "bottom top", scrub: 1, pin: desk, anticipatePin: 1 } })
        .to(U.uP, { value: 1, ease: "none", duration: .55 })
        .to({}, { duration: .1 })
        .to(U.uP, { value: 2, ease: "power2.in", duration: .35 })
        .to(".hx h1 .sw", { yPercent: function () { return -60 - Math.random() * 140; }, xPercent: function () { return (Math.random() - .5) * 80; }, rotate: function () { return (Math.random() - .5) * 30; }, opacity: 0, stagger: .01, ease: "power2.in", duration: .4 }, .45)
        .fromTo(".hx .lede, .hx .ctas, .hx .proof, .hx-k", { y: 0, opacity: 1 }, { y: -60, opacity: 0, stagger: .03, duration: .3, immediateRender: false }, .4)
        .to(".hx .chip", { x: function (k) { return (k % 2 ? 1 : -1) * 300; }, y: function (k) { return (k < 2 ? -1 : 1) * 200; }, opacity: 0, scale: .6, duration: .4 }, .3);
    }
  }

  /* ---- pagehead shutter reveal (5 strips open from the centre) ---- */
  d.querySelectorAll(".ph-shut").forEach(function (s) {
    g.to(s.children, { scaleY: 0, duration: 1.1, ease: "expo.inOut", stagger: { each: .08, from: "center" }, delay: .15 });
  });

  /* ---- 3D card entrances (replaces the simple fade) ---- */
  var cards = Array.prototype.slice.call(d.querySelectorAll(".grid > .card, .mod, .price, .leaks > div, .steps > div, .faq details, .ticks li"));
  cards.forEach(function (c) { c.classList.remove("reveal", "in"); c.style.transitionDelay = ""; });
  g.set(cards, { opacity: 0, y: 90, rotateX: -28, transformPerspective: 1000, transformOrigin: "50% 0%" });
  ST.batch(cards, { start: "top 92%", once: true, onEnter: function (b) { g.to(b, { opacity: 1, y: 0, rotateX: 0, duration: 1.2, ease: "expo.out", stagger: .09, overwrite: true }); } });

  /* ---- velocity skew on images/cards while scrolling (the "liquid" motion feel) ---- */
  var skewEls = d.querySelectorAll(".grid > .card, .dev, .shows .lap, .photo");
  if (skewEls.length && desk) {
    var setters = Array.prototype.map.call(skewEls, function (el) { return g.quickTo(el, "skewY", { duration: .5, ease: "power3" }); });
    ST.create({ onUpdate: function (self) { var v = g.utils.clamp(-6, 6, self.getVelocity() / -350); setters.forEach(function (fn) { fn(v); }); } });
  }

  /* ---- section-wide parallax depth: headings and leads move at different speeds ---- */
  if (desk) {
    d.querySelectorAll(".band .head").forEach(function (h) {
      var k = h.querySelector(".kicker"), p = h.querySelector(".lede");
      if (k) g.fromTo(k, { y: 50 }, { y: -20, ease: "none", scrollTrigger: { trigger: h, start: "top bottom", end: "bottom top", scrub: true } });
      if (p) g.fromTo(p, { y: 40 }, { y: -10, ease: "none", scrollTrigger: { trigger: h, start: "top bottom", end: "bottom top", scrub: true } });
    });
  }

  /* ---- text decode effect on kickers ---- */
  var CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*";
  d.querySelectorAll(".kicker").forEach(function (k) {
    if (k.children.length) return;
    var fin = k.textContent;
    ST.create({ trigger: k, start: "top 90%", once: true, onEnter: function () {
      var f = 0, total = 22;
      var step = function () {
        k.textContent = fin.split("").map(function (c, i) { return c === " " || i < (f / total) * fin.length ? c : CH[Math.floor(Math.random() * CH.length)]; }).join("");
        if (++f <= total) requestAnimationFrame(step); else k.textContent = fin;
      };
      step();
    } });
  });

  /* ---- cursor ring shows "View" over cards ---- */
  var ring = d.querySelector(".cring");
  if (ring) d.addEventListener("pointerover", function (e) { ring.classList.toggle("view", !!(e.target.closest && e.target.closest(".card, .acard, .dev"))); });

  /* anchors scroll smoothly with Lenis */
  if (lenis) d.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a && a.getAttribute("href").length > 1) { var t = d.querySelector(a.getAttribute("href")); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -80 }); } } });
  W.addEventListener("load", function () { ST.refresh(); });
})();

/* ================= v13: cinematic 4-act WebGL hero, light-mode aware; live agent consoles; section-hero overlays ================= */
(function () {
  "use strict";
  var W = window, d = document, root = d.documentElement;
  var calm = W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var g = W.gsap, ST = W.ScrollTrigger;
  var desk = W.matchMedia("(min-width: 900px)").matches;
  var isLight = function () { return root.getAttribute("data-mode") === "light"; };

  /* ---------- live agent console (works even without GSAP) ---------- */
  d.querySelectorAll("[data-console]").forEach(function (box) {
    var nodes = box.querySelectorAll(".cn"), logs = box.querySelectorAll(".clog li"), runs = box.querySelector("[data-runs]"), saved = box.querySelector("[data-saved]");
    if (calm) { nodes.forEach(function (n) { n.classList.add("on", "done"); }); logs.forEach(function (l) { l.classList.add("on"); }); return; }
    var k = 0, vis = false, timer = null, nRuns = 128, nSaved = 6.4;
    var step = function () {
      if (!vis) { timer = setTimeout(step, 500); return; }
      if (k === 0) { nodes.forEach(function (n) { n.classList.remove("on", "done", "cur"); }); logs.forEach(function (l) { l.classList.remove("on"); }); }
      if (k < nodes.length) {
        nodes.forEach(function (n) { n.classList.remove("cur"); });
        if (k > 0) nodes[k - 1].classList.add("done");
        nodes[k].classList.add("on", "cur");
        if (logs[k]) logs[k].classList.add("on");
        k++; timer = setTimeout(step, 1100);
      } else {
        nodes[nodes.length - 1].classList.add("done"); nodes[nodes.length - 1].classList.remove("cur");
        nRuns++; nSaved = Math.round((nSaved + 0.1) * 10) / 10;
        if (runs) runs.textContent = nRuns; if (saved) saved.textContent = nSaved + " h";
        box.classList.add("flash"); setTimeout(function () { box.classList.remove("flash"); }, 700);
        k = 0; timer = setTimeout(step, 2200);
      }
    };
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(box);
    step();
  });

  if (calm || !g || !ST) return;

  /* ---------- section heroes: live network overlay + light sweep + staggered intro ---------- */
  d.querySelectorAll(".pagehead").forEach(function (ph) {
    var wrap = ph.querySelector(".wrap");
    if (wrap) g.from(wrap.querySelectorAll(".crumbs, .lede, .facts, .ctas, .proof, .meta, .console, .device, .browser, .shot"), { y: 50, opacity: 0, stagger: .1, duration: 1.3, ease: "expo.out", delay: .5, clearProps: "opacity,transform" });
    var bg = ph.querySelector(".ph-bg"); if (!bg) return;
    var c = d.createElement("canvas"); c.className = "ph-net"; bg.appendChild(c);
    var s = d.createElement("i"); s.className = "ph-sweep"; bg.appendChild(s);
    var ctx = c.getContext("2d"), dpr = Math.min(2, W.devicePixelRatio || 1), P = [], on = true;
    var setup = function () { var r = c.getBoundingClientRect(); c.width = r.width * dpr; c.height = r.height * dpr; P = []; for (var i = 0; i < (desk ? 46 : 20); i++) P.push({ x: Math.random() * c.width, y: Math.random() * c.height, vx: (Math.random() - .5) * .35 * dpr, vy: (Math.random() - .5) * .35 * dpr }); };
    var draw = function () {
      ctx.clearRect(0, 0, c.width, c.height); var L = 150 * dpr;
      for (var i = 0; i < P.length; i++) { var p = P[i]; p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > c.width) p.vx *= -1; if (p.y < 0 || p.y > c.height) p.vy *= -1;
        for (var j = i + 1; j < P.length; j++) { var q = P[j], dx = p.x - q.x, dy = p.y - q.y, dd = dx * dx + dy * dy; if (dd < L * L) { ctx.globalAlpha = (1 - Math.sqrt(dd) / L) * .5; ctx.strokeStyle = (W.__wtc || "#9fc3ff"); ctx.lineWidth = dpr; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } }
        ctx.globalAlpha = .9; ctx.fillStyle = (W.__wtc || "#cfe0ff"); ctx.beginPath(); ctx.arc(p.x, p.y, 1.8 * dpr, 0, 6.283); ctx.fill(); }
      if (on) requestAnimationFrame(draw);
    };
    setup(); draw(); W.addEventListener("resize", setup);
    new IntersectionObserver(function (e) { var was = on; on = e[0].isIntersecting; if (on && !was) draw(); }).observe(c);
  });

  /* ---------- home hero v13: 4 acts — stardust -> sphere -> W -> loop ring -> galaxy ---------- */
  var cv = d.querySelector(".hx-gl-v13-off");
  if (!cv || !W.THREE) return;
  var T = W.THREE, renderer;
  try { renderer = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, powerPreference: "high-performance" }); } catch (e) { return; }
  var net = d.querySelector(".hx-net"); if (net) net.style.opacity = ".22";
  renderer.setPixelRatio(Math.min(2, W.devicePixelRatio || 1));
  var N = desk ? 12000 : 4500;
  var scene = new T.Scene(), cam = new T.PerspectiveCamera(45, 1, .1, 100); cam.position.z = 6.4;
  var geo = new T.BufferGeometry();
  var A = new Float32Array(N * 3), B = new Float32Array(N * 3), C = new Float32Array(N * 3), D = new Float32Array(N * 3), R = new Float32Array(N);
  var Wp = [[-2, 1.2], [-1, -1.3], [0, .6], [1, -1.3], [2, 1.2]];
  for (var i = 0; i < N; i++) {
    var y = 1 - (i / (N - 1)) * 2, rr = Math.sqrt(1 - y * y), th = i * 2.399963, rad = 1.75 + (Math.random() - .5) * .1;
    A[i*3] = Math.cos(th) * rr * rad; A[i*3+1] = y * rad; A[i*3+2] = Math.sin(th) * rr * rad;
    var seg = Math.floor(Math.random() * 4), t = Math.random(), p0 = Wp[seg], p1 = Wp[seg + 1];
    B[i*3] = (p0[0] + (p1[0] - p0[0]) * t) * .95 + (Math.random() - .5) * .18; B[i*3+1] = (p0[1] + (p1[1] - p0[1]) * t) * .95 + (Math.random() - .5) * .18; B[i*3+2] = (Math.random() - .5) * .35;
    var u = Math.random() * 6.283, v = Math.random() * 6.283, Rt = 1.9, rt = .32 + Math.random() * .12;
    C[i*3] = (Rt + rt * Math.cos(v)) * Math.cos(u); C[i*3+1] = (Rt + rt * Math.cos(v)) * Math.sin(u) * .55; C[i*3+2] = rt * Math.sin(v) + (Rt + rt * Math.cos(v)) * Math.sin(u) * .5;
    var arm = Math.floor(Math.random() * 3), dist = Math.pow(Math.random(), .6) * 7, ang = arm * 2.094 + dist * .7 + (Math.random() - .5) * .6;
    D[i*3] = Math.cos(ang) * dist; D[i*3+1] = (Math.random() - .5) * .5 * (1 + dist * .1); D[i*3+2] = Math.sin(ang) * dist - 2;
    R[i] = Math.random();
  }
  geo.setAttribute("position", new T.BufferAttribute(A, 3)); geo.setAttribute("aW", new T.BufferAttribute(B, 3));
  geo.setAttribute("aT", new T.BufferAttribute(C, 3)); geo.setAttribute("aG", new T.BufferAttribute(D, 3)); geo.setAttribute("aR", new T.BufferAttribute(R, 1));
  var col = function () { return new T.Color(getComputedStyle(root).getPropertyValue("--teal").trim() || "#5b86ff"); };
  var U = { uP: { value: 4 }, uT: { value: 0 }, uC: { value: col() }, uPx: { value: renderer.getPixelRatio() }, uL: { value: isLight() ? 1 : 0 }, uM: { value: new T.Vector2(9, 9) } };
  var mat = new T.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: isLight() ? T.NormalBlending : T.AdditiveBlending,
    vertexShader: "uniform float uP;uniform float uT;uniform float uPx;uniform vec2 uM;attribute vec3 aW;attribute vec3 aT;attribute vec3 aG;attribute float aR;varying float vA;" +
      "float s(float x){return smoothstep(0.,1.,clamp(x,0.,1.));}" +
      "void main(){vec3 p=mix(position,aW,s(uP));p=mix(p,aT,s(uP-1.));p=mix(p,aG,s(uP-2.));" +
      "float sc=s(uP-3.);p=mix(p,position*(4.+aR*5.)+vec3(0.,0.,-3.),sc);" +
      "p+=normalize(position+0.001)*sin(uT*1.6+aR*12.)*0.04;" +
      "vec4 mv=modelViewMatrix*vec4(p,1.);vec4 pr=projectionMatrix*mv;" +
      "vec2 sp=pr.xy/pr.w;vec2 dm=sp-uM;float dl=length(dm);pr.xy+=normalize(dm+0.0001)*smoothstep(.28,0.,dl)*.12*pr.w;" +
      "gl_Position=pr;gl_PointSize=(1.5+aR*2.4)*uPx*(6.0/-mv.z);vA=0.35+0.65*aR;}",
    fragmentShader: "uniform vec3 uC;uniform float uL;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);if(d>.5)discard;float s=smoothstep(.5,0.,d);" +
      "vec3 dark=mix(uC,vec3(.85,.95,1.),s*.6);vec3 light=mix(uC*.75,uC,s);gl_FragColor=vec4(mix(dark,light,uL),mix(s*vA,s*vA*1.15,uL));}"
  });
  var grp = new T.Group(); grp.add(new T.Points(geo, mat)); scene.add(grp);
  var size = function () { var r = cv.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / Math.max(1, r.height); cam.updateProjectionMatrix(); };
  size(); W.addEventListener("resize", size);
  var mx = 0, my = 0, run = true, clock = new T.Clock(), spin = 0;
  d.addEventListener("pointermove", function (e) {
    mx = e.clientX / W.innerWidth - .5; my = e.clientY / W.innerHeight - .5;
    var r = cv.getBoundingClientRect(); U.uM.value.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
  }, { passive: true });
  var tick = function () {
    if (!run) return;
    var dt = clock.getDelta(); U.uT.value += dt;
    var p = U.uP.value, face = p > .2 && p < 1.8 ? Math.sin(Math.min(1, Math.max(0, p - .2) / 1.6) * Math.PI) : 0;
    spin += dt * (0.22 * (1 - face) + 0.03);
    grp.rotation.y = spin * (1 - face) + mx * .5;
    grp.rotation.x = my * .35 + (p > 1.6 && p < 3 ? .5 : .12) * (1 - face);
    grp.rotation.z = p > 2.5 ? (p - 2.5) * .3 : 0;
    renderer.render(scene, cam); requestAnimationFrame(tick);
  };
  tick();
  new IntersectionObserver(function (e) { var was = run; run = e[0].isIntersecting; if (run && !was) { clock.getDelta(); tick(); } }).observe(cv);
  new MutationObserver(function () { U.uC.value = col(); U.uL.value = isLight() ? 1 : 0; mat.blending = isLight() ? T.NormalBlending : T.AdditiveBlending; mat.needsUpdate = true; }).observe(root, { attributes: true, attributeFilter: ["data-accent", "data-mode"] });

  /* intro: galaxy of dust collapses into the sphere */
  g.to(U.uP, { value: 0, duration: 3.2, ease: "expo.out", delay: root.classList.contains("first") ? 1.6 : .2 });
  g.fromTo(cam.position, { z: 11 }, { z: 6.4, duration: 3.2, ease: "expo.out", delay: root.classList.contains("first") ? 1.6 : .2 });

  /* long pinned scroll film */
  var hx = d.querySelector(".hx"), caps = d.querySelectorAll(".hx-cap");
  var tl = g.timeline({ scrollTrigger: { trigger: hx, start: "top top", end: desk ? "+=320%" : "+=220%", scrub: 1.2, pin: true, anticipatePin: 1 } });
  tl.to(".hx h1 .sw", { yPercent: function () { return -80 - Math.random() * 160; }, xPercent: function () { return (Math.random() - .5) * 90; }, rotate: function () { return (Math.random() - .5) * 40; }, opacity: 0, stagger: .012, ease: "power2.in", duration: .6 }, 0)
    .fromTo(".hx .lede, .hx .ctas, .hx .proof, .hx-k", { y: 0, opacity: 1 }, { y: -80, opacity: 0, stagger: .04, duration: .45, immediateRender: false }, 0)
    .to(".hx .chip", { x: function (k) { return (k % 2 ? 1 : -1) * 380; }, y: function (k) { return (k < 2 ? -1 : 1) * 260; }, rotate: function (k) { return (k % 2 ? 1 : -1) * 20; }, opacity: 0, scale: .5, duration: .6 }, 0)
    .to(".scrollcue", { opacity: 0, duration: .2 }, 0)
    .to(".hx-orb", { xPercent: desk ? -78 : 0, scale: desk ? 1.12 : 1.1, duration: .8, ease: "power2.inOut" }, .2)
    /* act 1: W */
    .to(U.uP, { value: 1, duration: 1, ease: "power1.inOut" }, .3)
    .to(cam.position, { z: 5.2, duration: 1 }, .3)
    .fromTo(caps[0], { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: .4 }, .8)
    .to(caps[0], { opacity: 0, y: -60, duration: .3 }, 1.6)
    /* act 2: loop ring */
    .to(U.uP, { value: 2, duration: 1, ease: "power1.inOut" }, 1.5)
    .to(cam.position, { z: 6.2, duration: 1 }, 1.5)
    .fromTo(caps[1], { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: .4 }, 2)
    .to(caps[1], { opacity: 0, y: -60, duration: .3 }, 2.8)
    /* act 3: galaxy */
    .to(U.uP, { value: 3, duration: 1, ease: "power1.inOut" }, 2.7)
    .to(cam.position, { z: 8, duration: 1 }, 2.7)
    .fromTo(caps[2], { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: .4 }, 3.2)
    .to(caps[2], { opacity: 0, y: -60, duration: .3 }, 3.9)
    /* finale: burst outward, fly through */
    .to(U.uP, { value: 4, duration: .8, ease: "power2.in" }, 3.9)
    .to(cam.position, { z: 2, duration: .8, ease: "power2.in" }, 3.9)
    .to(".hx-orb", { opacity: 0, duration: .3 }, 4.4);
})();

/* unify v1: canvas lines follow the chosen colour theme */
(function(){var r=document.documentElement;function u(){window.__wtc=getComputedStyle(r).getPropertyValue("--teal").trim()||null}u();new MutationObserver(u).observe(r,{attributes:true,attributeFilter:["data-accent","data-mode"]});})();
