/* Webtomate dental lite layer v1. data-motion="1" turns on smooth scroll + hero/image motion (Standard tier). */
(function () {
  var d = document, W = window, root = d.documentElement, me = d.currentScript || d.querySelector('script[src*="lite.js"]');
  var motion = me && me.getAttribute('data-motion') === '1', accent = me && me.getAttribute('data-accent');
  var reduce = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var desktop = W.matchMedia && W.matchMedia('(min-width: 901px) and (pointer: fine)').matches;
  if (accent) root.style.setProperty('--wl-accent', accent);
  var $$ = function (s) { return Array.prototype.slice.call(d.querySelectorAll(s)); };

  /* cookie notice (all tiers) */
  (function () {
    return; /* cookie banner off (Dec 10) */ var k = 'wl-cookie', seen = null; try { seen = localStorage.getItem(k); } catch (e) {}
    if (seen) return;
    var priv = d.querySelector('a[href*="privacy"]'), href = priv ? priv.getAttribute('href') : 'privacy.html';
    var c = d.createElement('div'); c.className = 'wl-cookie'; c.setAttribute('role', 'region'); c.setAttribute('aria-label', 'Cookie notice');
    c.innerHTML = '<p>We use a few cookies to see which pages help patients. No ad trackers. <a href="' + href + '">Privacy</a></p><div><button type="button" class="wl-ok">Accept</button><button type="button">Decline</button></div>';
    d.body.appendChild(c); setTimeout(function () { c.classList.add('show'); }, 2400);
    $$('.wl-cookie button').forEach(function (b) { b.addEventListener('click', function () { try { localStorage.setItem(k, b.classList.contains('wl-ok') ? 'yes' : 'no'); } catch (e) {} c.classList.remove('show'); setTimeout(function () { c.remove(); }, 700); }); });
  })();

  if (!motion || reduce) return;
  var g = W.gsap, ST = W.ScrollTrigger; if (g && ST) g.registerPlugin(ST);

  /* smooth scroll */
  if (desktop && W.Lenis) {
    var lenis = new W.Lenis({ duration: 1.1 }); W.lenis = lenis;
    if (g && ST) { lenis.on('scroll', ST.update); g.ticker.add(function (t) { lenis.raf(t * 1000); }); g.ticker.lagSmoothing(0); }
    else { (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0); }
  }
  /* progress bar */
  var bar = d.createElement('div'); bar.className = 'wl-progress'; d.body.appendChild(bar);
  var prog = function () { var h = root.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')'; };
  addEventListener('scroll', prog, { passive: true }); prog();
  if (!g || !ST) return;

  /* hero: soft image reveal, then gentle parallax */
  var hero = d.querySelector('.hero'), himg = hero && hero.querySelector('img');
  if (himg) {
    var box = himg.closest('picture') || himg.parentElement;
    g.fromTo(box, { clipPath: 'inset(10% 10% 10% 10% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.5, ease: 'expo.out', delay: .1, clearProps: 'clipPath' });
    g.fromTo(himg, { scale: 1.15 }, { scale: 1, duration: 2.2, ease: 'expo.out', delay: .1, clearProps: 'transform' });
  }
  /* full-bleed photo moments: parallax */
  if (desktop) /* parallax desktop only */ $$('.moment img, .photo-band img').forEach(function (im) {
    g.fromTo(im, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: im.closest('section') || im, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  /* warm moments: fetch + decode full-width photos right after load so the first scroll is smooth */
  addEventListener('load', function () { setTimeout(function () { $$('.moment img, .photo-band img').forEach(function (im) { im.loading = 'eager'; if (im.decode) im.decode().catch(function () {}); }); }, 400); });
  /* section headings rise in */
  if ('IntersectionObserver' in W) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('main section h2').forEach(function (h) { if (h.closest('.hero') || h.getBoundingClientRect().top < innerHeight) return; h.classList.add('wl-rise'); io.observe(h); });
  }
  addEventListener('load', function () { ST.refresh(); });
})();
