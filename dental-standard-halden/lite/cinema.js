/* Webtomate dental "cinema" motion layer v2. <script src="cinema.js" data-tier="premium|standard" data-words="A|B|C"> */
(function () {
  var d = document, W = window, root = d.documentElement;
  var me = d.currentScript || d.querySelector('script[src*="cinema.js"]');
  var tier = (me && me.getAttribute('data-tier')) || 'standard', premium = tier === 'premium';
  var words = ((me && me.getAttribute('data-words')) || 'Unhurried|Precise|Gentle').split('|');
  var g = W.gsap, ST = W.ScrollTrigger;
  var reduce = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var desktop = W.matchMedia('(min-width: 901px) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  if (!g || !ST || reduce) return;
  g.registerPlugin(ST);
  root.classList.add('cn-ready');

  /* ---------- helpers ---------- */
  function splitWords(el) {
    if (el.getAttribute('data-cn-split')) return $$('.cn-w>span', el);
    el.setAttribute('data-cn-split', '1');
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          if (!c.nodeValue.trim()) return;
          var f = d.createDocumentFragment();
          c.nodeValue.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { f.appendChild(d.createTextNode(' ')); return; }
            var o = d.createElement('span'); o.className = 'cn-w'; var i = d.createElement('span'); i.textContent = w; o.appendChild(i); f.appendChild(o);
          });
          c.parentNode.replaceChild(f, c);
        } else if (c.nodeType === 1 && !/^(BR|SVG|IMG)$/.test(c.tagName)) walk(c);
      });
    })(el);
    return $$('.cn-w>span', el);
  }

  /* ---------- 1. loader (premium, once per visit) ---------- */
  var seen = false; try { seen = sessionStorage.getItem('cn-seen'); sessionStorage.setItem('cn-seen', '1'); } catch (e) {}
  var heroDelay = 0;
  if (premium && desktop && !seen && !root.classList.contains('pv-enter')) {
    var brand = (me && me.getAttribute('data-brand')) || 'Novara';
    var L = d.createElement('div'); L.className = 'cn-loader'; L.setAttribute('aria-hidden', 'true');
    L.innerHTML = '<div class="cn-loader__word">' + brand.split('').map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</div><div class="cn-loader__line"><i></i></div><div class="cn-loader__n">000</div>';
    d.body.appendChild(L);
    var o = { v: 0 }, n = $('.cn-loader__n', L);
    var tl0 = g.timeline({ onComplete: function () { L.remove(); } });
    tl0.fromTo($$('.cn-loader__word span', L), { yPercent: 110 }, { yPercent: 0, duration: .9, ease: 'expo.out', stagger: .06 })
      .to($('.cn-loader__line i', L), { scaleX: 1, duration: 1.1, ease: 'power2.inOut' }, .2)
      .to(o, { v: 100, duration: 1.1, ease: 'power2.inOut', onUpdate: function () { n.textContent = ('00' + Math.round(o.v)).slice(-3); } }, .2)
      .to($$('.cn-loader__word span', L), { yPercent: -110, duration: .6, ease: 'expo.in', stagger: .03 }, 1.45)
      .to(L, { yPercent: -100, duration: .9, ease: 'expo.inOut' }, 1.8);
    heroDelay = 2.1;
  }

  /* ---------- 2. hero ---------- */
  var hero = $('.hero');
  if (hero) {
    var h1 = $('h1', hero), himg = $('img', hero);
    if (h1) {
      var hw = splitWords(h1);
      g.set(hw, { yPercent: 110 });
      g.fromTo(hw, { yPercent: 110 }, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: .05, delay: heroDelay + .25 });
    }
    var film = $('.cn-film', hero);
    if (premium && film) {
      /* pinned film: headline flies out, two new scenes open through circle + wipe */
      var s1 = $('.cn-scene--1', film), s2 = $('.cn-scene--2', film);
      var c1 = splitWords($('.cn-scene--1 h2', film)), c2 = splitWords($('.cn-scene--2 h2', film));
      g.set(c1.concat(c2), { yPercent: 105 });
      var bars = $$('.cn-meter b', hero);
      var out = $$('.hero__inner > *, .pv-avail, .pv-cue', hero);
      var tl = g.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: '+=' + (desktop ? 260 : 170) + '%', pin: true, scrub: 1, anticipatePin: 1 } });
      tl.fromTo(hw || [], { yPercent: 0, opacity: 1 }, { yPercent: -120, opacity: 0, stagger: .015, ease: 'power2.in', duration: .25, immediateRender: false }, 0)
        .fromTo(out, { y: 0, opacity: 1 }, { y: -60, opacity: 0, stagger: .02, duration: .22, ease: 'power2.in', immediateRender: false }, 0)
        .to([himg, $('.cn-depth', hero)].filter(Boolean), { scale: 1.35, duration: .5, ease: 'none' }, 0)
        .to(bars[0] || {}, { scaleY: 1, duration: .33, ease: 'none' }, 0)
        .to(s1, { clipPath: 'circle(150% at 50% 55%)', duration: .3, ease: 'power2.inOut' }, .2)
        .to($('img', s1), { scale: 1, duration: .5, ease: 'none' }, .2)
        .to($('small', s1), { opacity: 1, duration: .08 }, .36)
        .to(c1, { yPercent: 0, stagger: .015, duration: .14, ease: 'power3.out' }, .36)
        .to(bars[1] || {}, { scaleY: 1, duration: .33, ease: 'none' }, .33)
        .to(c1, { yPercent: -110, stagger: .01, duration: .1, ease: 'power2.in' }, .6)
        .to($('small', s1), { opacity: 0, duration: .06 }, .6)
        .to(s2, { clipPath: 'inset(0 0 0 0%)', duration: .22, ease: 'power3.inOut' }, .64)
        .to($('img', s2), { scale: 1, duration: .36, ease: 'none' }, .64)
        .to($('small', s2), { opacity: 1, duration: .08 }, .8)
        .to(c2, { yPercent: 0, stagger: .015, duration: .14, ease: 'power3.out' }, .8)
        .to(bars[2] || {}, { scaleY: 1, duration: .34, ease: 'none' }, .66)
        .to({}, { duration: .06 }, 1);
    } else if (himg && premium) {
      g.fromTo(himg, { scale: 1.2 }, { scale: 1, duration: 2.2, ease: 'expo.out', delay: heroDelay });
      g.to(himg, { scale: 1.18, yPercent: 6, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      if (h1) g.to(h1, { yPercent: -40, opacity: .2, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    }
  }

  /* ---------- 3. split headings everywhere ---------- */
  $$('main h2, main .doc__quote p').forEach(function (h) {
    if (h.closest('.hero') || h.closest('.cn-film') || h.closest('.pv-calc') || h.closest('.pv-done')) return;
    var cs = getComputedStyle(h); if (h.getBoundingClientRect().width < 40 || cs.position === 'absolute' || cs.clip !== 'auto' || /sr-only|visually-hidden/.test(h.className)) return;
    var ws = splitWords(h); h.classList.add('cn-split'); g.set(ws, { yPercent: 105 });
    ST.create({ trigger: h, start: 'top 88%', once: true, onEnter: function () { h.classList.add('cn-in'); g.fromTo(ws, { yPercent: 105 }, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: .035 }); } });
  });

  /* ---------- 4. image reveals + inner parallax ---------- */
  $$('main picture, main .ph').forEach(function (p) {
    if (p.closest('.moment') || p.closest('.photo-band') || p.closest('.hero') || p.closest('.pv-std__media') || p.closest('.pv-gal') || p.closest('.cn-film') || p.closest('.ba') || p.closest('[class*="ba-"]') || p.closest('.pv-step__img')) return;
    var img = p.tagName === 'IMG' ? p : $('img', p); if (!img) return;
    var box = p.parentElement && p.parentElement.children.length === 1 ? p.parentElement : p;
    if (box.getBoundingClientRect().width < 120) return;
    box.classList.add('cn-reveal');
    var pre = null, warm = function () { if (pre) return pre; img.loading = 'eager';
      pre = (img.complete && img.naturalWidth ? Promise.resolve() : new Promise(function (r) { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); setTimeout(r, 2500); }))
        .then(function () { return img.decode ? img.decode().catch(function () {}) : 0; }); return pre; };
    /* v2: download + decode well before it is seen, reveal only when ready (no stall on first visit) */
    ST.create({ trigger: box, start: 'top 250%', once: true, onEnter: warm });
    ST.create({ trigger: box, start: 'top 90%', once: true, onEnter: function () {
      warm().then(function () { box.classList.add('cn-in');
        g.fromTo(box, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.inOut', clearProps: 'clipPath' });
        g.fromTo(img, { scale: 1.12 }, { scale: 1, duration: 1.4, ease: 'expo.out', clearProps: 'transform' }); });
    } });
  });

  /* ---------- 5. kinetic band ---------- */
  $$('.cn-kin').forEach(function (k) {
    var rows = $$('.cn-kin__row', k);
    rows.forEach(function (r, i) {
      g.fromTo(r, { xPercent: i % 2 ? -30 : 0 }, { xPercent: i % 2 ? 0 : -30, ease: 'none', scrollTrigger: { trigger: k, start: 'top bottom', end: 'bottom top', scrub: .6 } });
    });
  });

  /* ---------- 6. quote word fill (doctor) ---------- */
  $$('.doc__body, .phil__body, .phil p').slice(0, 2).forEach(function (p) {
    if (p.textContent.length < 80) return;
    p.classList.add('cn-fill');
    (function walk(node) { Array.prototype.slice.call(node.childNodes).forEach(function (c) { if (c.nodeType === 3 && c.nodeValue.trim()) { var f = d.createDocumentFragment(); c.nodeValue.split(/(\s+)/).forEach(function (w) { if (!w) return; if (/^\s+$/.test(w)) f.appendChild(d.createTextNode(w)); else { var s = d.createElement('span'); s.className = 'cn-fw'; s.textContent = w; f.appendChild(s); } }); c.parentNode.replaceChild(f, c); } else if (c.nodeType === 1) walk(c); }); })(p);
    g.to($$('.cn-fw', p), { opacity: 1, stagger: .05, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  });

  /* ---------- 7. premium extras: hover-follow, cursor, footer wordmark ---------- */
  if (premium && desktop) {
    var rows = $$('.treat__row');
    if (rows.length) {
      var map = { implants: 'treat-implants', whitening: 'treat-whitening', braces: 'treat-aligners', crowns: 'treat-crowns', checkup: 'treat-checkup', pediatric: 'treat-children' };
      var F = d.createElement('div'); F.className = 'cn-follow'; F.setAttribute('aria-hidden', 'true'); d.body.appendChild(F);
      var imgs = {};
      rows.forEach(function (r) {
        var key = Object.keys(map).filter(function (k) { return r.getAttribute('href').indexOf(k) > -1; })[0]; if (!key) return;
        if (!imgs[key]) { var im = d.createElement('img'); im.alt = ''; im.src = (me.getAttribute('data-img') || 'img/home/') + map[key] + '.webp'; F.appendChild(im); imgs[key] = im; }
        r.addEventListener('mouseenter', function () { F.classList.add('on'); for (var k in imgs) imgs[k].classList.toggle('on', k === key); });
        r.addEventListener('mouseleave', function () { F.classList.remove('on'); });
      });
      var fx = 0, fy = 0, tx = 0, ty = 0;
      addEventListener('mousemove', function (e) { tx = e.clientX + 170; ty = e.clientY; });
      g.ticker.add(function () { fx += (tx - fx) * .12; fy += (ty - fy) * .12; F.style.left = fx + 'px'; F.style.top = fy + 'px'; });
    }
    var C = d.createElement('div'); C.className = 'cn-cur'; C.setAttribute('aria-hidden', 'true'); d.body.appendChild(C);
    var cx = innerWidth / 2, cy = innerHeight / 2, mx = cx, my = cy;
    addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; C.classList.add('on'); });
    g.ticker.add(function () { cx += (mx - cx) * .2; cy += (my - cy) * .2; C.style.transform = 'translate(' + cx + 'px,' + cy + 'px)'; });
    d.addEventListener('mouseover', function (e) {
      var t = e.target;
      if (t.closest && t.closest('.pv-gal__card, .treat__row')) { C.className = 'cn-cur on big'; C.setAttribute('data-l', t.closest('.treat__row') ? 'Open' : 'Drag'); }
      else if (t.closest && t.closest('a, button, input, label, select')) C.className = 'cn-cur on link';
      else C.className = 'cn-cur on';
    });
  }
  var foot = $('footer.site-footer');
  if (foot && !$('.cn-mark', foot)) {
    foot.style.contentVisibility = 'visible';
    var M = d.createElement('div'); M.className = 'cn-mark'; M.setAttribute('aria-hidden', 'true');
    var bn = (me && me.getAttribute('data-brand')) || 'Novara', sub = (me && me.getAttribute('data-sub')) || '';
    M.innerHTML = '<span class="cn-mark__w">' + bn.split('').map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</span>' + (sub ? '<span class="cn-mark__s">' + sub + '</span>' : '');
    foot.appendChild(M);
    var ms = $$('.cn-mark__w span', M); g.set(ms, { yPercent: 100 });
    var mo = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { mo.disconnect(); g.to(ms, { yPercent: 0, stagger: .05, ease: 'expo.out', duration: 1.2 }); } }, { threshold: .2 });
    mo.observe(M);
  }

  addEventListener('load', function () { ST.refresh(); });
})();
