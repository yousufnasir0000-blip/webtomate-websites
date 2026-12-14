/* Novara premium layer (v1, Dec 2026): smooth scroll, cinematic hero, sticky story,
   studio gallery, payment calculator, page transitions, new-patient forms, cookie notice. */
(function () {
  var d = document, W = window, root = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var reduce = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var desktop = W.matchMedia && W.matchMedia('(min-width: 901px) and (pointer: fine)').matches;
  var g = W.gsap, ST = W.ScrollTrigger;
  if (g && ST) g.registerPlugin(ST);
  root.classList.add('pv-js');

  /* ---------- smooth scroll ---------- */
  var lenis = null;
  if (!reduce && desktop && W.Lenis) {
    lenis = new W.Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
    W.lenis = lenis;
    if (g && ST) { lenis.on('scroll', ST.update); g.ticker.add(function (t) { lenis.raf(t * 1000); }); g.ticker.lagSmoothing(0); }
    else { (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0); }
  }

  /* ---------- progress bar ---------- */
  var bar = d.createElement('div'); bar.className = 'pv-progress'; bar.setAttribute('aria-hidden', 'true'); d.body.appendChild(bar);
  function prog() { var h = root.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')'; }
  addEventListener('scroll', prog, { passive: true }); prog();

  /* ---------- page curtain ---------- */
  var cur = $('.pv-curtain');
  var fineP = W.matchMedia && W.matchMedia('(pointer: fine)').matches;
  if (cur && (reduce || !fineP)) { cur.className = 'pv-curtain'; root.classList.remove('pv-enter'); try { sessionStorage.removeItem('pv-t'); } catch (e) {} }
  if (cur && !reduce && fineP) {
    if (root.classList.contains('pv-enter')) {
      try { sessionStorage.removeItem('pv-t'); } catch (e) {}
      requestAnimationFrame(function () { setTimeout(function () { cur.classList.add('out'); root.classList.remove('pv-enter'); setTimeout(function () { cur.className = 'pv-curtain'; }, 800); }, 120); });
    }
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
      var href = a.getAttribute('href');
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
      if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:|https?:\/\/(?!novara\.))/i.test(href)) return;
      var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
      if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
      e.preventDefault();
      try { sessionStorage.setItem('pv-t', '1'); } catch (x) {}
      cur.classList.add('in');
      setTimeout(function () { location.href = a.href; }, 320);
    });
    addEventListener('pageshow', function (e) { if (e.persisted) { cur.className = 'pv-curtain'; root.classList.remove('pv-enter'); } });
  }

  /* ---------- reveal ---------- */
  var io = 'IntersectionObserver' in W ? new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -10% 0px' }) : null;
  $$('.pv-rv').forEach(function (el) { io ? io.observe(el) : el.classList.add('in'); });

  /* ---------- hero: next available + cinematic motion ---------- */
  var slots = $('#pv-slots');
  if (slots) {
    var ny; try { ny = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })); } catch (e) { ny = new Date(); }
    var days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], out = [], day = new Date(ny), guard = 0;
    var plan = { 1: ['8:15 AM', '11:30 AM', '4:30 PM', '6:15 PM'], 2: ['9:00 AM', '1:45 PM', '5:30 PM'], 3: ['8:15 AM', '12:00 PM', '6:45 PM'], 4: ['10:30 AM', '3:15 PM', '7:00 PM'], 5: ['8:45 AM', '2:30 PM'], 6: ['9:00 AM', '11:15 AM'] };
    while (out.length < 3 && guard++ < 10) {
      var list = plan[day.getDay()] || [];
      list.forEach(function (t) {
        if (out.length >= 3) return;
        var p = t.match(/(\d+):(\d+) (AM|PM)/), h = (+p[1] % 12) + (p[3] === 'PM' ? 12 : 0);
        var when = new Date(day); when.setHours(h, +p[2], 0, 0);
        if (when - ny < 90 * 60000) return;
        var label = (guard === 1 ? 'Today' : guard === 2 ? 'Tomorrow' : days[day.getDay()]) + ', ' + t;
        out.push(label);
      });
      day.setDate(day.getDate() + 1);
    }
    slots.innerHTML = out.map(function (l) { return '<li><a href="book-appointment.html?slot=' + encodeURIComponent(l) + '">' + l + '</a></li>'; }).join('');
  }
  var hero = $('.hero');
  if (hero && g && ST && !reduce && !$('.cn-film', hero)) {
    var img = $('.hero__media img', hero), card = $('.pv-avail', hero), inner = $('.hero__inner', hero);
    g.fromTo($('.hero__media', hero), { clipPath: 'inset(7% 7% 7% 7% round 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.6, ease: 'expo.out', delay: .15 });
    if (img) g.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 2.4, ease: 'expo.out', delay: .15 });
    if (card) g.from(card, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', delay: 1.05 });
    if (desktop) {
      if (img) g.to(img, { yPercent: 10, scale: 1.06, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      if (inner) g.to(inner, { y: -80, opacity: .15, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    }
  }

  /* ---------- Novara Standard sticky story ---------- */
  var std = $('.pv-std');
  if (std) {
    var figs = $$('.pv-std__media figure', std), steps = $$('.pv-step', std), num = $('.pv-std__count b', std);
    var setStep = function (i) {
      steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      figs.forEach(function (f, k) { f.classList.toggle('on', k <= i); f.style.zIndex = k; });
      if (num) num.textContent = '0' + (i + 1);
    };
    setStep(0);
    if ('IntersectionObserver' in W) {
      var so = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) setStep(steps.indexOf(en.target)); }); }, { rootMargin: '-45% 0px -45% 0px' });
      steps.forEach(function (s) { so.observe(s); });
    }
  }

  /* ---------- studio gallery: sticky horizontal scroll on desktop (no pinning, layout-safe) ---------- */
  var gal = $('.pv-gal');
  if (gal && desktop && !reduce) {
    var track = $('.pv-gal__track', gal), fill = $('.pv-gal__bar i', gal), gimgs = $$('.pv-gal__img img', gal), dist = 0;
    gal.classList.add('pv-h');
    var size = function () { dist = Math.max(0, track.scrollWidth - innerWidth); gal.style.height = (innerHeight + dist) + 'px'; };
    var tick = function () {
      var r = gal.getBoundingClientRect(), p = dist ? Math.min(1, Math.max(0, -r.top / dist)) : 0;
      track.style.transform = 'translate3d(' + (-p * dist).toFixed(1) + 'px,0,0)';
      if (fill) fill.style.transform = 'scaleX(' + p.toFixed(3) + ')';
      gimgs.forEach(function (im) { im.style.transform = 'scale(' + (1.12 - .1 * p).toFixed(3) + ')'; });
    };
    size(); tick();
    addEventListener('resize', function () { size(); tick(); });
    addEventListener('load', function () { size(); tick(); });
    addEventListener('scroll', tick, { passive: true });
    if (lenis) lenis.on('scroll', tick);
  }

  /* ---------- payment calculator ---------- */
  var calc = $('#pv-calc');
  if (calc) {
    var T = { implant: { p: 3200, c: .3, n: 'Dental implant' }, aligners: { p: 4200, c: 0, cap: 1500, n: 'Clear aligners' }, crown: { p: 1150, c: .5, n: 'Ceramic crown' }, rootcanal: { p: 895, c: .6, n: 'Root canal' }, whitening: { p: 349, c: 0, n: 'Teeth whitening' } };
    var APR = { 12: 0, 24: .079, 36: .099 };
    var money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
    var run = function () {
      var t = T[(calc.querySelector('[name=pv-t]:checked') || {}).value || 'implant'];
      var m = +((calc.querySelector('[name=pv-m]:checked') || {}).value || 12);
      var ins = $('#pv-ins').checked;
      var cover = ins ? (t.cap ? Math.min(t.cap, t.p * .5) : t.p * t.c) : 0;
      var you = t.p - cover, r = APR[m] / 12;
      var mo = r ? you * r / (1 - Math.pow(1 + r, -m)) : you / m;
      $('#pv-mo').textContent = money(mo);
      $('#pv-fee').textContent = money(t.p);
      $('#pv-cover').textContent = cover ? '− ' + money(cover) : (ins ? 'Not usually covered' : '—');
      $('#pv-you').textContent = money(you);
      $('#pv-apr').textContent = APR[m] ? (APR[m] * 100).toFixed(1) + '% APR' : '0% APR';
      $('#pv-cta').href = 'book-appointment.html?treatment=' + encodeURIComponent(t.n);
    };
    calc.addEventListener('change', run); run();
  }

  /* ---------- magnetic primary buttons ---------- */
  if (desktop && !reduce) {
    $$('.btn--primary, .pv-calc__cta').forEach(function (b) {
      b.classList.add('pv-mag');
      b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .18) + 'px,' + ((e.clientY - r.top - r.height / 2) * .28) + 'px)'; });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------- cookie notice ---------- */
  (function () {
    return; /* cookie banner off (Dec 10) */ var k = 'pv-cookie', seen = null; try { seen = localStorage.getItem(k); } catch (e) {}
    if (seen) return;
    var c = d.createElement('div'); c.className = 'pv-cookie'; c.setAttribute('role', 'region'); c.setAttribute('aria-label', 'Cookie notice');
    c.innerHTML = '<p>We use a few cookies to understand which pages help patients. No advertising trackers. <a href="privacy-policy.html">Privacy policy</a></p><div><button type="button" class="pv-ok">Accept</button><button type="button">Decline</button></div>';
    d.body.appendChild(c);
    setTimeout(function () { c.classList.add('show'); }, 2200);
    $$('button', c).forEach(function (b) { b.addEventListener('click', function () { try { localStorage.setItem(k, b.classList.contains('pv-ok') ? 'yes' : 'no'); } catch (e) {} c.classList.remove('show'); setTimeout(function () { c.remove(); }, 700); }); });
  })();

  /* ---------- new-patient forms ---------- */
  var form = $('#pv-forms');
  if (form) {
    var sets = $$('fieldset', form), marks = $$('.pv-steps li'), at = 0, err = $('.pv-err', form);
    var back = $('#pv-back', form), next = $('#pv-next', form), send = $('#pv-send', form);
    var show = function (i) {
      at = i;
      sets.forEach(function (f, k) { f.hidden = k !== i; });
      marks.forEach(function (m, k) { m.classList.toggle('on', k === i); m.classList.toggle('done', k < i); });
      back.hidden = i === 0; next.hidden = i === sets.length - 1; send.hidden = i !== sets.length - 1;
      err.textContent = '';
      var first = $('input,select,textarea', sets[i]); if (first && i) first.focus({ preventScroll: true });
      var top = form.getBoundingClientRect().top + scrollY - 120; if (i) (lenis ? lenis.scrollTo(top) : scrollTo({ top: top, behavior: 'smooth' }));
    };
    var ok = function () {
      var bad = $$('[required]', sets[at]).filter(function (el) { return el.type === 'checkbox' ? !el.checked : !el.value.trim() || (el.checkValidity && !el.checkValidity()); });
      if (at === sets.length - 1 && !signed) { err.textContent = 'Please sign in the box above.'; return false; }
      if (bad.length) { err.textContent = 'Please complete the highlighted fields.'; bad[0].focus(); bad.forEach(function (b) { b.setAttribute('aria-invalid', 'true'); }); return false; }
      return true;
    };
    next.addEventListener('click', function () { if (ok()) show(at + 1); });
    back.addEventListener('click', function () { show(at - 1); });
    form.addEventListener('input', function (e) { e.target.removeAttribute('aria-invalid'); });
    /* signature pad */
    var cv = $('#pv-sig', form), ctx = cv && cv.getContext('2d'), drawing = false, signed = false;
    var size = function () { if (!cv) return; var r = cv.getBoundingClientRect(), dpr = W.devicePixelRatio || 1; cv.width = r.width * dpr; cv.height = r.height * dpr; ctx.scale(dpr, dpr); ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.strokeStyle = '#121212'; };
    var pos = function (e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    if (cv) {
      size(); addEventListener('resize', function () { if (!signed) size(); });
      cv.addEventListener('pointerdown', function (e) { drawing = true; cv.setPointerCapture(e.pointerId); var p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); });
      cv.addEventListener('pointermove', function (e) { if (!drawing) return; var p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); signed = true; $('#pv-signed').value = 'Signed on screen ' + new Date().toLocaleDateString('en-US'); });
      cv.addEventListener('pointerup', function () { drawing = false; });
      $('#pv-clear', form).addEventListener('click', function () { ctx.clearRect(0, 0, cv.width, cv.height); signed = false; $('#pv-signed').value = ''; });
    }
    form.addEventListener('submit', function (e) {
      if (!ok()) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      e.preventDefault();
      send.disabled = true;
      setTimeout(function () {
        form.innerHTML = '<div class="pv-done"><span class="pv-eyebrow">Received</span><h2>Thank you. Your forms are with us.</h2><p class="pv-lead" style="margin:0 auto">Our front desk will review them before your visit and call only if something needs a second look.</p><p><a class="pv-calc__cta" style="margin-top:24px" href="index.html">Back to the home page</a></p></div>';
        marks.forEach(function (m) { m.classList.remove('on'); m.classList.add('done'); });
      }, 450);
    });
    show(0);
  }

  if (ST) addEventListener('load', function () { ST.refresh(); });
})();
