/* Novara hero 3D (Dec 10 2026): the hero reacts to the mouse in 3D — photo, text and the
   "Next available" card tilt at different depths, with a soft light that follows the cursor.
   Desktop + mouse only; off for touch and reduced motion. Uses the CSS rotate/translate
   properties so it never fights GSAP's transform animations. */
(function () {
  var W = window, d = document;
  if (!W.matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine)').matches) return;
  if (W.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var hero = d.querySelector('.hero'); if (!hero) return;
  hero.classList.add('h3d');
  var glow = d.createElement('div'); glow.className = 'h3d-glow'; glow.setAttribute('aria-hidden', 'true');
  hero.appendChild(glow);
  var tx = 0, ty = 0, cx = 0, cy = 0, gx = 50, gy = 40, cgx = 50, cgy = 40, run = false, inView = true;
  function layers() {
    return [
      [hero.querySelector('.hero__media'), 2.2, -10, 1.06],
      [hero.querySelector('.cn-depth'), 2.2, -10, 1.06],
      [hero.querySelector('.hero__inner'), 3.2, 30, 1],
      [hero.querySelector('.pv-avail'), 9, 70, 1]
    ].filter(function (l) { return l[0]; });
  }
  var L = layers();
  function apply() {
    cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
    cgx += (gx - cgx) * 0.12; cgy += (gy - cgy) * 0.12;
    if (!L.length || !L[L.length - 1][0].isConnected) L = layers();
    for (var i = 0; i < L.length; i++) {
      var el = L[i][0], a = L[i][1], z = L[i][2], s = L[i][3];
      el.style.rotate = (-cy).toFixed(4) + ' ' + cx.toFixed(4) + ' 0 ' + (Math.hypot(cx, cy) * a).toFixed(3) + 'deg';
      el.style.translate = (cx * z * 0.35).toFixed(2) + 'px ' + (cy * z * 0.35).toFixed(2) + 'px ' + z + 'px';
      if (s !== 1) el.style.scale = s;
    }
    hero.style.setProperty('--h3d-x', cgx.toFixed(2) + '%');
    hero.style.setProperty('--h3d-y', cgy.toFixed(2) + '%');
    if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001 || Math.abs(gx - cgx) > 0.05) { W.requestAnimationFrame(apply); }
    else run = false;
  }
  function kick() { if (!run) { run = true; W.requestAnimationFrame(apply); } }
  hero.addEventListener('mousemove', function (e) {
    if (!inView) return;
    var r = hero.getBoundingClientRect();
    var nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / Math.min(r.height, W.innerHeight);
    tx = (nx - 0.5) * 2; ty = (ny - 0.5) * 2;
    tx = Math.max(-1, Math.min(1, tx)); ty = Math.max(-1, Math.min(1, ty));
    gx = nx * 100; gy = ny * 100; hero.classList.add('h3d-on'); kick();
  });
  hero.addEventListener('mouseleave', function () { tx = 0; ty = 0; gx = 50; gy = 40; hero.classList.remove('h3d-on'); kick(); });
  if ('IntersectionObserver' in W) new IntersectionObserver(function (en) { inView = en[0].isIntersecting; if (!inView) { tx = 0; ty = 0; kick(); } }).observe(hero);
})();
