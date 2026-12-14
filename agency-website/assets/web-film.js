/* Webtomate website film v16 — scattered page shots → site map grid → laptop / tablet / phone showing the real site.
   Vanilla JS + GSAP ScrollTrigger. Config comes from data-wf on .wf (cards, desk, mob, cycle, k, c, ch). */
(function () {
  "use strict";
  var W = window, d = document, root = d.documentElement;
  var host = d.querySelector(".wfx");
  if (!host) return;
  var hx = host.closest(".hx"), g = W.gsap, ST = W.ScrollTrigger;
  var calm = W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var C = {}; try { C = JSON.parse(host.getAttribute("data-wf") || "{}"); } catch (e) {}
  var cards = (C.cards || []).slice(0, 12), cyc = C.cycle && C.cycle.length ? C.cycle : [C.desk];
  var mobOf = function (s, i) { return (i === 0 && C.mob) ? C.mob : String(s).replace(/-(desktop|thumb)\.(jpg|webp)$/, "-mobile.jpg"); };
  var cyImgs = function (f) { return cyc.map(function (s, i) { return '<img alt="" src="' + esc(f(s, i)) + '"' + (i ? ' class="cy"' : "") + ">"; }).join(""); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  host.innerHTML = '<div class="hf-cap wf-cap" aria-hidden="true">' + (C.c || []).map(function (c, i) { return "<p><em>" + esc((C.k || [])[i] || "") + "</em>" + esc(c) + "</p>"; }).join("") + "</div>" +
    '<div class="wf-stage">' +
    '<div class="wf-dev wf-tab"><div class="scr">' + cyImgs(function (s) { return s; }) + '</div></div>' +
    '<div class="wf-dev wf-lap"><div class="bar"><i></i><i></i><i></i><span>' + esc(C.url || "") + '</span></div><div class="scr">' + cyc.map(function (s, i) { return '<img alt="" src="' + esc(s) + '"' + (i ? ' class="cy"' : "") + ">"; }).join("") + '</div><div class="base"></div></div>' +
    '<div class="wf-dev wf-mob"><div class="scr">' + cyImgs(mobOf) + '</div></div>' +
    '<div class="wf-cards">' + cards.map(function (s) { return '<div class="wf-card"><i></i><img alt="" loading="lazy" src="' + esc(s) + '"></div>'; }).join("") + "</div>" +
    '<div class="wf-chips">' + (C.ch || []).map(function (c, i) { return '<div class="hf-chip q' + i + '"><i></i><b>' + esc(c[0]) + "</b> " + esc(c[1]) + "</div>"; }).join("") + "</div></div>";

  var stage = host.querySelector(".wf-stage"), cardEls = [].slice.call(host.querySelectorAll(".wf-card"));
  var devs = host.querySelectorAll(".wf-dev"), caps = host.querySelectorAll(".wf-cap p"), chips = host.querySelectorAll(".hf-chip"), cyEls = host.querySelectorAll(".wf-lap .cy");
  var rnd = function (a) { var x = Math.sin(a * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  var portrait = false, SW = 1200, SH = 700, P = { sc: [], gr: [], in: [] };

  var layout = function () {
    portrait = W.innerWidth < 900;
    SW = portrait ? 700 : 1200; SH = portrait ? 1150 : 700;
    host.classList.toggle("pt", portrait);
    stage.style.width = SW + "px"; stage.style.height = SH + "px";
    var n = cardEls.length, cols = portrait ? 3 : 4, cw = 200, ch = 125;
    var gx = (SW - (cols * cw + (cols - 1) * 26)) / 2, rows = Math.ceil(n / cols), gy = portrait ? 330 : (SH - (rows * ch + (rows - 1) * 26)) / 2 + 40;
    for (var i = 0; i < n; i++) {
      P.sc[i] = portrait ? [i % 2 ? 470 + rnd(i) * 180 : 20 + rnd(i) * 160, 60 + rnd(i + 9) * 980, (rnd(i + 3) - .5) * 30]
                         : [640 + (i % 3) * 170 + (rnd(i) - .5) * 60, 30 + Math.floor(i / 3) * 150 + (rnd(i + 9) - .5) * 50, (rnd(i + 3) - .5) * 28];
      P.gr[i] = [gx + (i % cols) * (cw + 26), gy + Math.floor(i / cols) * (ch + 26), 0];
    }
    P.lap = portrait ? [80, 330, 540, 340] : [330, 150, 540, 340];
    var r = hx.getBoundingClientRect(), vw = r.width, vh = W.innerHeight, top = portrait ? 150 : 170, bot = 26;
    var s = Math.min(vw * (portrait ? .98 : .94) / SW, (vh - top - bot) / SH);
    stage.style.transform = "translate(" + (vw - SW * s) / 2 + "px," + (top + (vh - top - bot - SH * s) / 2) + "px) scale(" + s + ")";
  };
  layout();
  var rt; W.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { layout(); if (ST) ST.refresh(); }, 150); });

  var place = function (el, p, extra) { g ? g.set(el, Object.assign({ x: p[0], y: p[1], rotation: p[2] || 0 }, extra || {})) : (el.style.transform = "translate(" + p[0] + "px," + p[1] + "px)"); };
  /* floating drift while scattered */
  var drift = true, t0 = performance.now();
  var float = function (now) {
    if (!drift) return;
    var t = (now - t0) / 1000;
    cardEls.forEach(function (el, i) { el.style.translate = (Math.sin(t * .7 + i) * 10).toFixed(1) + "px " + (Math.cos(t * .55 + i * 1.7) * 9).toFixed(1) + "px"; });
    requestAnimationFrame(float);
  };

  if (calm || !g || !ST) { hx.classList.add("wf-still"); cardEls.forEach(function (el, i) { place(el, P.gr[i]); }); return; }
  g.registerPlugin(ST);
  hx.classList.add("hf-on", "wf-on");
  cardEls.forEach(function (el, i) { place(el, P.sc[i], { opacity: 0, scale: .6 }); });
  requestAnimationFrame(float);
  g.to(cardEls, { opacity: 1, scale: 1, duration: 1.6, ease: "expo.out", stagger: .06, delay: root.classList.contains("first") ? 1.5 : .2 });
  g.set(devs, { opacity: 0, y: 90, scale: .82 }); g.set(caps, { opacity: 0 }); g.set(chips, { opacity: 0, y: 20 }); g.set(host.querySelectorAll(".wf-dev .cy"), { opacity: 0 });

  var desk = !portrait, q = function (s) { return hx.querySelectorAll(s); };
  var tl = g.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: hx, start: "top top", end: desk ? "+=420%" : "+=320%", scrub: 1.2, pin: true, anticipatePin: 1, invalidateOnRefresh: true,
    onUpdate: function (st) { var was = drift; drift = st.progress < .05; if (drift && !was) requestAnimationFrame(float); } } });
  if (q("h1 .sw").length) tl.to(q("h1 .sw"), { yPercent: function () { return -80 - Math.random() * 160; }, xPercent: function () { return (Math.random() - .5) * 90; }, rotate: function () { return (Math.random() - .5) * 40; }, opacity: 0, stagger: .012, ease: "power2.in", duration: .9 }, 0);
  if (q(".wrap .lede, .wrap .ctas, .wrap .proof, .wrap .crumbs, .wrap .facts, .hx-k").length) tl.fromTo(q(".wrap .lede, .wrap .ctas, .wrap .proof, .wrap .crumbs, .wrap .facts, .hx-k"), { y: 0, opacity: 1 }, { y: -80, opacity: 0, stagger: .05, duration: .7, immediateRender: false }, 0);
  if (q(".scrollcue").length) tl.to(q(".scrollcue"), { opacity: 0, duration: .2 }, 0);
  /* 1 · pages line up into a site map */
  cardEls.forEach(function (el, i) { tl.to(el, { x: function () { return P.gr[i][0]; }, y: function () { return P.gr[i][1]; }, rotation: 0, translate: "0px 0px", duration: 2, ease: "power2.inOut" }, .5 + i * .05); });
  tl.fromTo(caps[0], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .45 }, 1.2).to(caps[0], { opacity: 0, y: -40, duration: .35 }, 3.6);
  /* 2 · they fly into the laptop and the devices appear */
  cardEls.forEach(function (el, i) { tl.to(el, { x: function () { return P.lap[0] + P.lap[2] / 2 - 100; }, y: function () { return P.lap[1] + P.lap[3] / 2 - 62; }, scale: .35, opacity: 0, duration: 1.4, ease: "power2.in" }, 3.8 + rnd(i) * .5); });
  tl.to(devs[1], { opacity: 1, y: 0, scale: 1, duration: 1.4, ease: "power3.out" }, 4.6)
    .to([devs[0], devs[2]], { opacity: 1, y: 0, scale: 1, duration: 1.4, ease: "power3.out", stagger: .2 }, 5.1)
    .fromTo(caps[1], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .45 }, 4.8).to(caps[1], { opacity: 0, y: -40, duration: .35 }, 7.4);
  /* 3 · live: screens change, results pop */
  [].forEach.call(cyEls, function (el, i) { tl.to(host.querySelectorAll(".wf-dev .scr img:nth-of-type(" + (i + 2) + ")"), { opacity: 1, duration: .5 }, 7.6 + i * .9); });
  tl.fromTo(caps[2], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .45 }, 7.6)
    .to(chips, { opacity: 1, y: 0, stagger: .35, duration: .5 }, 8.2)
    .to(q(".wf-lap"), { rotateX: 0, duration: 1 }, 8.2)
    .to({}, { duration: 1.2 }, 7.6 + Math.max(2, cyEls.length * .9));
})();

/* final fixes v1: keep project titles readable on phones */
(function(){var h=document.querySelector('.hx.hxp .wfx');if(!h||window.innerWidth>899)return;function u(){h.style.opacity=Math.min(1,.18+window.scrollY/280)}window.addEventListener('scroll',u,{passive:true});u()})();
