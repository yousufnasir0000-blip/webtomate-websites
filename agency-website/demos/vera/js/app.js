/* VÉRA — storefront engine (GSAP + ScrollTrigger + Flip + Lenis) */
(() => {
const D = window.VERA;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
gsap.registerPlugin(ScrollTrigger, Flip);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = matchMedia('(hover: none)').matches;

/* ---------- storage (safe) ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('vera_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('vera_' + k, JSON.stringify(v)); } catch (e) {} }
};
let bag = store.get('bag', []), wish = store.get('wish', []), cur = store.get('cur', 'USD');
const RATES = { USD: [1, '$'], GBP: [0.79, '£'], EUR: [0.92, '€'] };
const money = v => { const [r, s] = RATES[cur] || RATES.USD; return s + Math.round(v * r).toLocaleString('en-US'); };
const P = id => D.products.find(p => p.id === id);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const label = c => ({ all: 'All', essential: 'Essential Crew', heather: 'Slub Tees', heavy: 'Heavyweight' })[c] || cap(c);
const FREE = 150;
const heartSvg = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
const arrowSvg = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const lum = hex => { const n = parseInt(hex.slice(1), 16); const r = n >> 16, g = n >> 8 & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
const SH = 'drop-shadow(0 40px 40px rgba(0,0,0,.28))';
const grad = bg => `radial-gradient(120% 90% at 50% 72%, color-mix(in srgb, ${bg} 72%, #fff) 0%, ${bg} 52%, color-mix(in srgb, ${bg} 78%, #000) 100%)`;

/* ---------- smooth scroll ---------- */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

/* ---------- theme ---------- */
const root = document.documentElement;
root.dataset.theme = store.get('theme', 'light');
$('#themeBtn').addEventListener('click', e => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  const apply = () => { root.dataset.theme = next; store.set('theme', next); };
  if (!document.startViewTransition || reduce) return apply();
  const x = e.clientX, y = e.clientY, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(apply).ready.then(() => {
    root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 900, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
  });
});

/* ---------- currency ---------- */
const curSel = $('#cur'); curSel.value = cur;
curSel.addEventListener('change', () => { cur = curSel.value; store.set('cur', cur); refreshPrices(); renderBag(); toast('Prices now in ' + cur); });
function refreshPrices() { $$('[data-price]').forEach(el => el.textContent = money(+el.dataset.price)); }

/* ---------- cursor ---------- */
const curEl = $('.cur');
if (!isTouch) {
  const dx = gsap.quickTo('.cur-dot', 'x', { duration: .12 }), dy = gsap.quickTo('.cur-dot', 'y', { duration: .12 });
  const rx = gsap.quickTo('.cur-ring', 'x', { duration: .45, ease: 'power3' }), ry = gsap.quickTo('.cur-ring', 'y', { duration: .45, ease: 'power3' });
  addEventListener('mousemove', e => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
  document.addEventListener('mouseover', e => {
    const c = e.target.closest('[data-cursor]');
    curEl.classList.toggle('big', !!c);
    if (c) $('.cur-ring span').textContent = c.dataset.cursor;
    curEl.classList.toggle('link', !c && !!e.target.closest('a,button,select,input'));
  });
}

/* ---------- magnetic buttons ---------- */
if (!isTouch) document.addEventListener('mousemove', e => {
  const b = e.target.closest('.btn,.cat-go,.wa');
  $$('.btn.mag').forEach(x => { if (x !== b) { gsap.to(x, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,.4)' }); x.classList.remove('mag'); } });
  if (!b) return;
  const r = b.getBoundingClientRect();
  b.classList.add('mag');
  gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .4 });
});

/* ---------- toast ---------- */
let tt;
function toast(msg) { const t = $('#toast'); t.innerHTML = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); }

/* ---------- product card ---------- */
function card(p) {
  return `<a class="card z" href="#/product/${p.id}" data-cursor="View" data-id="${p.id}" data-flip-id="${p.id}">
  <div class="card-media" style="--tile:${p.tile}">
    ${p.tag ? `<span class="card-tag">${p.tag}</span>` : ''}
    <button class="heart ${wish.includes(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-label="Save ${p.name}">${heartSvg}</button>
    <img class="im" src="img/m/${p.img}.webp" alt="${p.name}" loading="lazy">
    <div class="zoom" style="background-image:url(img/m/${p.img}.webp)"></div>
    <div class="qadd"><p>Quick add</p><div>${['XS', 'S', 'M', 'L', 'XL'].map(s => `<button data-qadd="${p.id}" data-size="${s}">${s}</button>`).join('')}</div></div>
  </div>
  <div class="card-info"><div><h4>${p.name}</h4><p>${cap(p.cat)} · ${p.colour}</p></div><b data-price="${p.price}">${money(p.price)}</b></div></a>`;
}
function tilt(scope = document) {
  if (isTouch || reduce) return;
  $$('.card-media', scope).forEach(m => {
    m.addEventListener('mousemove', e => {
      const r = m.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      gsap.to(m, { rotateY: x * 9, rotateX: -y * 9, duration: .5, ease: 'power2' });
      const z = m.querySelector('.zoom'); if (z) z.style.backgroundPosition = `${50 + x * 60}% ${22 + y * 50}%`;
    });
    m.addEventListener('mouseleave', () => gsap.to(m, { rotateY: 0, rotateX: 0, duration: .8, ease: 'elastic.out(1,.5)' }));
  });
}

/* ---------- bag ---------- */
function saveBag() { store.set('bag', bag); renderBag(); }
function addToBag(id, size = 'M', colour, fromEl) {
  const p = P(id); if (!p) return;
  const c = colour || p.colour;
  const it = bag.find(b => b.id === id && b.size === size && b.c === c);
  it ? it.q++ : bag.push({ id, size, c, q: 1 });
  saveBag();
  if (fromEl) flyToBag(fromEl);
  const b = $('#bagCount'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  toast(`Added: ${p.name} · ${size} <u style="cursor:pointer" onclick="document.getElementById('bagBtn').click()">View bag</u>`);
}
function flyToBag(el) {
  if (reduce) return;
  const r = el.getBoundingClientRect(), t = $('#bagBtn').getBoundingClientRect();
  const c = el.cloneNode(); c.removeAttribute('class');
  Object.assign(c.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', objectFit: 'contain', zIndex: 130, pointerEvents: 'none' });
  document.body.appendChild(c);
  gsap.to(c, { left: t.left + t.width / 2 - 10, top: t.top + t.height / 2 - 12, width: 20, height: 24, opacity: .4, rotate: 25, duration: .9, ease: 'power3.inOut', onComplete: () => c.remove() });
}
function bagTotal() { return bag.reduce((s, b) => s + P(b.id).price * b.q, 0); }
function renderBag() {
  const n = bag.reduce((s, b) => s + b.q, 0), sub = bagTotal();
  const bc = $('#bagCount'); bc.textContent = n; bc.classList.toggle('on', n > 0);
  $('#bagN').textContent = n;
  const wc = $('#wishCount'); wc.textContent = wish.length; wc.classList.toggle('on', wish.length > 0);
  $('#bagSub').textContent = money(sub);
  const left = FREE - sub;
  $('#shipMsg').innerHTML = left > 0 ? `You're <b>${money(left)}</b> away from free shipping` : `<b>You've unlocked free shipping ✦</b>`;
  $('#shipBar').style.width = Math.min(100, sub / FREE * 100) + '%';
  $('#toCheckout').style.display = n ? '' : 'none';
  $('#bagItems').innerHTML = n ? bag.map((b, i) => { const p = P(b.id); return `
    <div class="bi"><div class="bi-img" style="--tile:${p.tile}"><img src="img/m/${p.img}.webp" alt=""></div>
    <div><h5>${p.name}</h5><p>${b.c} · Size ${b.size}</p>
    <div class="qty"><button data-q="${i}" data-d="-1" aria-label="Less">−</button><span>${b.q}</span><button data-q="${i}" data-d="1" aria-label="More">+</button></div>
    <button class="rm" data-rm="${i}">Remove</button></div><b>${money(p.price * b.q)}</b></div>`; }).join('')
    : `<div class="empty"><b>Your bag is empty</b>Find something you'll wear for years.<br><br><a class="btn" href="#/shop" onclick="window.__closeBag()">Shop new in</a></div>`;
}
const drawer = $('#drawer'), scrim = $('#scrim');
function openBag() { drawer.classList.add('on'); scrim.classList.add('on'); lenis.stop(); }
function closeBag() { drawer.classList.remove('on'); scrim.classList.remove('on'); lenis.start(); }
window.__closeBag = closeBag;
$('#bagBtn').onclick = openBag; $('#bagClose').onclick = closeBag; scrim.onclick = closeBag;
$('#bagItems').addEventListener('click', e => {
  const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
  if (q) { const b = bag[+q.dataset.q]; b.q += +q.dataset.d; if (b.q < 1) bag.splice(+q.dataset.q, 1); saveBag(); }
  if (rm) { bag.splice(+rm.dataset.rm, 1); saveBag(); }
});
$('#toCheckout').addEventListener('click', closeBag);

/* ---------- wishlist ---------- */
function toggleWish(id, btn) {
  const i = wish.indexOf(id);
  i > -1 ? wish.splice(i, 1) : wish.push(id);
  store.set('wish', wish); renderBag();
  $$(`[data-wish="${id}"]`).forEach(b => { b.classList.toggle('on', i < 0); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); });
  toast(i < 0 ? 'Saved to wishlist ♥' : 'Removed from wishlist');
}

/* ---------- global clicks ---------- */
document.addEventListener('click', e => {
  const w = e.target.closest('[data-wish]');
  if (w) { e.preventDefault(); e.stopPropagation(); return toggleWish(w.dataset.wish, w); }
  const q = e.target.closest('[data-qadd]');
  if (q) { e.preventDefault(); e.stopPropagation(); const img = q.closest('.card')?.querySelector('.im'); return addToBag(q.dataset.qadd, q.dataset.size, null, img); }
  const a = e.target.closest('a[href^="#/"]');
  if (a && a.closest('.rail.dragged')) { e.preventDefault(); return; }
  if (a) { closeAllOverlays(); }
});
function closeAllOverlays() {
  closeBag(); $('#search').classList.remove('on'); document.body.classList.remove('menu-open'); $('#modal').classList.remove('on');
}

/* ---------- search ---------- */
$('#searchBtn').onclick = () => { $('#search').classList.add('on'); setTimeout(() => $('#sq').focus(), 400); searchRender(''); };
$('#searchClose').onclick = () => $('#search').classList.remove('on');
$('#sq').addEventListener('input', e => searchRender(e.target.value));
function searchRender(v) {
  v = v.trim().toLowerCase();
  const res = D.products.filter(p => !v || (p.name + p.cat + p.colour + p.fabric).toLowerCase().includes(v)).slice(0, 8);
  $('#sres').innerHTML = `<p class="muted" style="margin-bottom:18px">${v ? res.length + ' results' : 'Trending now'}</p><div class="grid">${res.map(card).join('')}</div>`;
  tilt($('#sres'));
}

/* ---------- menu + modal ---------- */
$('#menuBtn').onclick = () => document.body.classList.toggle('menu-open');
function modal(html) { $('#modalBody').innerHTML = html; $('#modal').classList.add('on'); }
$('#modalX').onclick = () => $('#modal').classList.remove('on');
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') e.currentTarget.classList.remove('on'); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeAllOverlays(); });

/* ---------- WhatsApp + newsletter ---------- */
$('#wa').href = `https://wa.me/${D.whatsapp}?text=${encodeURIComponent('Hi VÉRA, I have a question about an order.')}`;
$('#newsForm').addEventListener('submit', e => { e.preventDefault(); e.target.reset(); toast('Welcome to VÉRA — your 10% code: <b>VERA10</b>'); });

/* ---------- nav behaviour ---------- */
const nav = $('#nav');
let lastY = 0;
lenis.on('scroll', ({ scroll }) => {
  nav.classList.toggle('solid', scroll > 60);
  nav.classList.toggle('hide', scroll > lastY && scroll > 400 && !document.body.classList.contains('menu-open'));
  lastY = scroll;
});

/* ============ shared animations ============ */
function splitWords(el) {
  if (el.dataset.split) return; el.dataset.split = 1;
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) return frag.appendChild(document.createTextNode(t));
          const w = document.createElement('span'); w.className = 'w'; w.innerHTML = `<span>${t}</span>`; frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
  };
  walk(el);
}
function initShared(scope = document) {
  $$('.split', scope).forEach(el => {
    splitWords(el);
    gsap.from($$('.w>span', el), { yPercent: 110, rotate: 4, duration: 1.1, ease: 'expo.out', stagger: .05, scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  ScrollTrigger.batch($$('.rv', scope), { start: 'top 90%', onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: .08, overwrite: true }) });
  // footer word
  gsap.fromTo('.foot-word span', { yPercent: 100 }, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: '.foot-word', start: 'top 95%' } });
  tilt(scope);
  $$('.rail', scope).forEach(railDrag);
  $$('.acc-i', scope).forEach(a => a.querySelector('button').addEventListener('click', () => {
    const b = a.querySelector('.acc-b'), on = a.classList.toggle('on');
    b.style.height = on ? b.scrollHeight + 'px' : 0; setTimeout(() => ScrollTrigger.refresh(), 520);
  }));
}
function railDrag(r) {
  const bar = r.parentElement.querySelector('.rail-bar i');
  const upd = () => { if (bar) { const m = r.scrollWidth - r.clientWidth; const w = r.clientWidth / r.scrollWidth * 100; bar.style.width = w + '%'; bar.style.left = (m ? r.scrollLeft / m : 0) * (100 - w) + '%'; } };
  r.addEventListener('scroll', upd, { passive: true }); upd();
  let down = false, sx = 0, sl = 0, moved = 0;
  r.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = r.scrollLeft; moved = 0; });
  addEventListener('pointermove', e => { if (!down) return; moved = Math.abs(e.clientX - sx); if (moved > 6) r.classList.add('drag', 'dragged'); r.scrollLeft = sl - (e.clientX - sx); });
  addEventListener('pointerup', () => { if (!down) return; down = false; r.classList.remove('drag'); setTimeout(() => r.classList.remove('dragged'), 50); });
  r.addEventListener('dragstart', e => e.preventDefault());
}

/* ============ PAGES ============ */
const pages = {};
let cleanups = [];

/* ---------- HOME ---------- */
pages.home = () => {
  const R = D.rail;
  const newIn = ['t04', 't05', 't07', 't13', 't12', 't08', 't10', 't15'].map(P);
  const best = ['t01', 't02', 't16', 't03', 't06', 't14', 't09', 't11'].map(P);
  const dye = D.dye[0];
  const stmt = 'Tees made to be {b37} lived in — knit slowly, {087} dyed by hand, and worn {c46} for years, not seasons.';
  return `
  <section class="hr" style="--n:${R.length}">
    <div class="hr-sticky">
      <div class="hr-bg"></div>
      <div class="hr-grain"></div>
      <div class="hr-word" aria-hidden="true"><div class="hr-word-in">${R[0].word.split('').map(c => `<span>${c}</span>`).join('')}</div></div>
      <div class="hr-rail"><i class="hr-bar"></i><i class="hr-cap l"></i><i class="hr-cap r"></i></div>
      <div class="hr-track">${R.map((r, k) => { const p = P(r.pid); return `<a class="hr-item" href="#/product/${p.id}" data-k="${k}" data-cursor="Shop"><svg class="hr-hook" viewBox="0 0 40 70"><path d="M20 2 a8 8 0 1 1 -6 13 M20 18 v10"/><path d="M20 28 L2 54 h36 Z" class="hb"/></svg><div class="hr-swing"><img src="img/m/${p.img}.webp" alt="${p.name}"></div></a>`; }).join('')}</div>
      <div class="hr-info">
        <div class="hr-k"><span class="hr-cat">${R[0].word}</span><span class="hr-no"><b>01</b> / 0${R.length}</span></div>
        <h1 class="hr-name">${P(R[0].pid).name}</h1>
        <div class="hr-row"><span class="hr-price" data-price="${P(R[0].pid).price}">${money(P(R[0].pid).price)}</span><span class="hr-fab">${P(R[0].pid).fabric}</span></div>
        <div class="hr-sizes">${['XS', 'S', 'M', 'L', 'XL'].map(s => `<button data-s="${s}" class="${s === 'M' ? 'on' : ''}">${s}</button>`).join('')}</div>
        <div class="hr-cta"><button class="btn hr-add" id="hrAdd">Add to bag <span class="arr">+</span></button><a class="hr-view" id="hrView" href="#/product/${R[0].pid}">View piece</a></div>
      </div>
      <div class="hr-head"><div class="hr-eye"><i></i>The Tee Rail</div><p>Scroll to move the rail.<br>Hover to touch the fabric.</p></div>
      <div class="hr-nav"><button class="hr-arr" data-d="-1" aria-label="Previous">←</button><div class="hr-prog"><i></i></div><button class="hr-arr" data-d="1" aria-label="Next">→</button></div>
    </div>
  </section>

  <section class="ribbons" aria-hidden="true">
    <div class="ribbon r1"><div class="rt">${'<span>New colours</span><span>Supima jersey</span><span>Heavyweight</span><span>Essentials</span>'.repeat(4)}</div></div>
    <div class="ribbon r2"><div class="rt">${'<span>Free shipping $150+</span><span>30-day returns</span><span>Made to last</span>'.repeat(5)}</div></div>
  </section>

  <section class="sec">
    <div class="sh"><div><div class="eyebrow">Just landed</div><h2 class="h2 split">New <em>in</em></h2></div><a href="#/shop" class="link-u rv">Shop all new in →</a></div>
    <div><div class="rail">${newIn.map(card).join('')}</div><div class="rail-bar"><i></i></div></div>
  </section>

  <section class="dye" style="--dbg:${dye.bg};--dhex:${dye.hex}">
    <div class="dye-name" aria-hidden="true"><span>${dye.name}</span></div>
    <div class="dye-in">
      <div class="dye-left"><div class="eyebrow">The Dye Lab</div><h2>One tee.<br><em>Six</em> moods.</h2>
        <p>Keep scrolling to dye the Everyday Heavy Tee. Every colour is garment-dyed by hand in small batches.</p>
        <div class="dye-list">${D.dye.map((d, k) => `<button data-dye="${k}" class="${k ? '' : 'on'}" style="--c:${d.hex}"><i></i><span>${d.name}</span></button>`).join('')}</div></div>
      <div class="dye-stage"><div class="dye-drop"></div><div class="dye-shirt"><img src="img/m/tee-white.webp" alt="Everyday Heavy Tee"><div class="tint"></div><div class="shine"></div></div></div>
      <div class="dye-right"><div class="k">Colour</div><div class="v" id="dv">${dye.name}</div><div class="k">Price</div><div class="v" data-price="68">${money(68)}</div>
        <button class="btn" id="dyeAdd">Add in <span id="dv2">${dye.name}</span></button></div>
    </div>
    <div class="dye-prog"><i></i></div>
  </section>

  <p class="statement" id="stmt">${stmt.split(' ').map(t => t.startsWith('{') ? `<span class="pill sw"><img src="img/l/${t.slice(1, -1)}.webp" alt=""></span>` : `<span class="sw">${t}</span>`).join(' ')}</p>

  <section class="sec" style="padding-top:0">
    <div class="sh"><div><div class="eyebrow">Shop by</div><h2 class="h2 split">Find your <em>fit</em></h2></div></div>
    <div class="cats rv">
      ${[['Essential Crew', 'essential', '#F2C9B8', 'tee-white', 'tee-clay', 'Supima jersey · 12 colours'], ['Slub Tees', 'heather', '#CFD8C0', 'heather-sky', 'heather-oat', 'Linen-cotton slub'], ['Heavyweight', 'heavy', '#E3DDF0', 'heavy-black', 'tee-black', '300gsm boxy fit']].map(c => `
      <a class="cat" href="#/shop?cat=${c[1]}" style="--c:${c[2]}" data-cursor="Shop">
        <div class="cat-l"><h3>${c[0]}</h3><p>${c[5]}</p></div>
        <img src="img/m/${c[3]}.webp" alt="" loading="lazy"><img src="img/m/${c[4]}.webp" alt="" loading="lazy">
        <span class="cat-go">${arrowSvg}</span></a>`).join('')}
    </div>
  </section>

  <section class="hlook">
    <div class="hlook-head"><div class="eyebrow">Lookbook 2026</div><h2 class="h2">Worn in<br><em>the wild.</em></h2><br><a href="#/lookbook" class="link-u">Open the lookbook →</a></div>
    <div class="hlook-big" aria-hidden="true">LOOKBOOK</div>
    <div class="hlook-track">${D.lookbook.slice(0, 8).map(l => `<figure class="hl-item"><img src="img/l/${l.img}.webp" alt="${l.c}" loading="lazy"><figcaption><span>${l.t}</span><span>${l.c}</span></figcaption></figure>`).join('')}</div>
    <div class="hlook-bar"><i></i></div>
  </section>

  <section class="sec">
    <div class="sh"><div><div class="eyebrow">Most loved</div><h2 class="h2 split">Best <em>sellers</em></h2></div><a href="#/shop" class="link-u rv">View all →</a></div>
    <div class="grid">${best.map(c => `<div class="rv">${card(c)}</div>`).join('')}</div>
  </section>

  <section style="padding-bottom:clamp(60px,8vw,110px)">
    <div class="sh" style="padding:0 var(--pad)"><div><div class="eyebrow">4.9 / 5 from 2,300+ orders</div><h2 class="h2 split">Worn &amp; <em>loved</em></h2></div></div>
    <div class="revs"><div class="revs-track">${[...D.reviews, ...D.reviews].map(r => `<div class="rev"><div class="st">★★★★★</div><p>“${r[0]}”</p><span>${r[1]} · Verified buyer</span></div>`).join('')}</div></div>
  </section>

  <div class="perks">
    ${[['Free shipping', 'On every order over $150, US, UK & Canada.'], ['30-day returns', 'Free returns and exchanges, no questions.'], ['Made to last', 'Natural fibres, reinforced seams, 2-year repair promise.'], ['Secure checkout', 'Apple Pay, Google Pay, cards and Klarna.']].map(x => `<div class="perk rv"><b>${x[0]}</b><p>${x[1]}</p></div>`).join('')}
  </div>`;
};

function initHome() {
  const R = D.rail, N = R.length, sec = $('.hr'), sticky = $('.hr-sticky'), items = $$('.hr-item'), track = $('.hr-track');
  const swings = items.map(it => it.querySelector('.hr-swing')), hooks = items.map(it => it.querySelector('.hr-hook'));
  const bg = $('.hr-bg'), colors = R.map(r => r.bg), mix = gsap.utils.interpolate(colors);
  let pos = 0, target = 0, vel = 0, active = 0, size = 'M', ready = false;
  const ang = items.map(() => 0), av = items.map(() => 0);
  const spacing = () => innerWidth < 760 ? innerWidth * .78 : Math.min(innerWidth * .34, 560);
  // hover = touching the fabric
  items.forEach((it, k) => {
    let lx = null;
    it.addEventListener('mousemove', e => { if (lx !== null) av[k] += (e.clientX - lx) * .012; lx = e.clientX; });
    it.addEventListener('mouseleave', () => lx = null);
  });
  const sizeBtns = $$('.hr-sizes button');
  sizeBtns.forEach(b => b.addEventListener('click', () => { size = b.dataset.s; sizeBtns.forEach(x => x.classList.toggle('on', x === b)); }));
  $('#hrAdd').addEventListener('click', () => { addToBag(R[active].pid, size, null, items[active].querySelector('img')); av[active] += 1.6; });
  // scroll drives the rail
  const st = ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', onUpdate: s => { target = s.progress * (N - 1); } });
  const goTo = k => { k = Math.max(0, Math.min(N - 1, k)); lenis.scrollTo(st.start + (st.end - st.start) * k / (N - 1), { duration: 1.4 }); };
  $$('.hr-arr').forEach(b => b.addEventListener('click', () => goTo(active + +b.dataset.d)));
  items.forEach((it, k) => it.addEventListener('click', e => { if (k !== active) { e.preventDefault(); e.stopPropagation(); goTo(k); } }));
  const onKey = e => { if (!document.body.contains(sec) || scrollY > st.end) return; if (e.key === 'ArrowRight') goTo(active + 1); if (e.key === 'ArrowLeft') goTo(active - 1); };
  addEventListener('keydown', onKey); cleanups.push(() => removeEventListener('keydown', onKey));
  function setActive(k) {
    if (k === active) return;
    const dir = k > active ? 1 : -1; active = k; const r = R[k], p = P(r.pid);
    const layer = document.createElement('i'); layer.style.background = rgrad(r.bg); bg.appendChild(layer);
    gsap.fromTo(layer, { clipPath: `circle(0% at 50% 40%)` }, { clipPath: `circle(150% at 50% 40%)`, duration: 1.1, ease: 'expo.inOut', onComplete: () => { while (bg.children.length > 1) bg.firstChild.remove(); } });
    sec.style.setProperty('--ink', r.ink); sec.style.setProperty('--hbtn', r.bg); nav.style.setProperty('--hero-ink', r.ink);
    // category word rolls letter by letter
    const w = $('.hr-word-in'), nw = document.createElement('div'); nw.className = 'hr-word-in'; nw.innerHTML = r.word.split('').map(c => `<span>${c}</span>`).join('');
    w.parentNode.appendChild(nw);
    gsap.to(w.children, { yPercent: -110 * dir, rotateX: 60 * dir, opacity: 0, duration: .5, ease: 'power3.in', stagger: .025, onComplete: () => w.remove() });
    gsap.fromTo(nw.children, { yPercent: 110 * dir, rotateX: -60 * dir, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: .035, delay: .15 });
    // product info
    const parts = ['.hr-cat', '.hr-name', '.hr-row'];
    gsap.to(parts, { y: -24 * dir, opacity: 0, duration: .3, ease: 'power2.in', stagger: .03, overwrite: true, onComplete: () => {
      $('.hr-cat').textContent = r.word; $('.hr-name').textContent = p.name; const pr = $('.hr-price'); pr.dataset.price = p.price; pr.textContent = money(p.price);
      $('.hr-fab').textContent = p.fabric; $('.hr-no b').textContent = String(k + 1).padStart(2, '0'); $('#hrView').href = `#/product/${p.id}`;
      gsap.fromTo(parts, { y: 24 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'expo.out', stagger: .06 });
    } });
    gsap.fromTo('.hr-sizes button', { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .03, ease: 'expo.out', delay: .3 });
    items.forEach((it, j) => it.classList.toggle('on', j === k));
  }
  const rgrad = c => `radial-gradient(120% 90% at 50% 40%, color-mix(in srgb, ${c} 80%, #fff) 0%, ${c} 55%, color-mix(in srgb, ${c} 82%, #000) 100%)`;
  bg.innerHTML = `<i style="background:${rgrad(R[0].bg)}"></i>`;
  gsap.set(items, { xPercent: -50 });
  items[0].classList.add('on');
  sec.style.setProperty('--ink', R[0].ink); sec.style.setProperty('--hbtn', R[0].bg); nav.style.setProperty('--hero-ink', R[0].ink);
  // physics loop: smooth rail, colour morph, pendulum swing per garment
  const tick = () => {
    if (!ready) return;
    const prev = pos; pos += (target - pos) * .085; vel = pos - prev;
    const sp = spacing(), cx = innerWidth / 2;
    gsap.set(track, { x: cx - pos * sp });
    items.forEach((it, k) => {
      const d = k - pos, ad = Math.min(Math.abs(d), 2);
      gsap.set(it, { x: k * sp, scale: 1 - ad * .3, opacity: 1 - Math.max(0, ad - .9) * .9, zIndex: 10 - Math.round(ad * 3) });
      // spring: driven by rail velocity + touch
      av[k] += (-ang[k] * .045) - av[k] * .055 + (-vel * 2.4);
      ang[k] += av[k]; ang[k] = Math.max(-28, Math.min(28, ang[k]));
      gsap.set(swings[k], { rotation: ang[k] * 1.6 + Math.sin(performance.now() / 1300 + k) * .8 });
      gsap.set(hooks[k], { rotation: ang[k] * .5 });
    });
    $('.hr-prog i').style.transform = `scaleX(${pos / (N - 1)})`;
    const a = Math.round(pos); if (a !== active) setActive(a);
  };
  gsap.ticker.add(tick); cleanups.push(() => gsap.ticker.remove(tick));
  // word parallax with mouse
  if (!isTouch && !reduce) {
    const wx = gsap.quickTo('.hr-word', 'x', { duration: 1.4, ease: 'power3' });
    sec.addEventListener('mousemove', e => wx((e.clientX / innerWidth - .5) * -60));
  }
  // intro: the rail draws, garments drop onto it and swing
  const intro = () => {
    ready = true; tick();
    gsap.timeline()
      .from('.hr-bg', { opacity: 0, duration: 1 }, 0)
      .from('.hr-bar', { scaleX: 0, duration: 1.2, ease: 'expo.inOut' }, 0)
      .from('.hr-cap', { scale: 0, duration: .6, ease: 'back.out(3)', stagger: .1 }, .9)
      .from('.hr-word-in span', { yPercent: 110, rotateX: -70, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: .05 }, .5)
      .from(items, { y: -innerHeight * 1.1, duration: 1.3, ease: 'bounce.out', stagger: { each: .09, from: 'start' }, onStart: () => items.forEach((_, k) => av[k] += (k % 2 ? 1 : -1) * 2.2) }, .7)
      .from(['.hr-info > *', '.hr-head', '.hr-nav'], { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: .07 }, 1.3);
  };
  firstLoad ? (window.__heroIntro = intro) : intro();

  // ribbons
  $$('.ribbon').forEach(r => { r.querySelector('.rt').insertAdjacentHTML('afterend', r.querySelector('.rt').outerHTML); });
  gsap.fromTo('.r1 .rt', { xPercent: 0 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: '.ribbons', start: 'top bottom', end: 'bottom top', scrub: 1 } });
  gsap.fromTo('.r2 .rt', { xPercent: -30 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.ribbons', start: 'top bottom', end: 'bottom top', scrub: 1 } });

  initDye(); initStatement(); initHLook();
}

/* Dye Lab */
function initDye() {
  const sec = $('.dye'), btns = $$('[data-dye]'), N = D.dye.length;
  let cur = 0;
  function setDye(k) {
    if (k === cur) return; const d = D.dye[k], dir = k > cur ? 1 : -1; cur = k;
    sec.style.setProperty('--dbg', d.bg); sec.style.setProperty('--dhex', d.hex);
    btns.forEach((b, j) => b.classList.toggle('on', j === k));
    $('#dv').textContent = d.name; $('#dv2').textContent = d.name;
    const nm = $('.dye-name'), s = document.createElement('span'); s.textContent = d.name;
    dir > 0 ? nm.appendChild(s) : nm.prepend(s);
    gsap.fromTo(nm.children, { yPercent: dir > 0 ? 0 : -100 }, { yPercent: dir > 0 ? -100 : 0, duration: .9, ease: 'expo.inOut', onComplete: () => { [...nm.children].forEach(c => { if (c !== s) c.remove(); }); gsap.set(s, { yPercent: 0 }); } });
    gsap.fromTo('.dye-shirt', { scale: .96 }, { scale: 1, duration: 1, ease: 'elastic.out(1,.45)' });
    gsap.fromTo('.dye-drop', { scale: 0, opacity: .9 }, { scale: 4, opacity: 0, duration: 1.4, ease: 'expo.out' });
  }
  const st = ScrollTrigger.create({
    trigger: sec, start: 'top top', end: '+=' + (innerHeight * 3.2), pin: true, scrub: true,
    onUpdate: s => {
      setDye(Math.min(N - 1, Math.floor(s.progress * N)));
      $('.dye-prog i').style.width = s.progress * 100 + '%';
      gsap.set('.dye-shirt', { rotate: Math.sin(s.progress * Math.PI * 4) * 4 });
      $('.dye-shirt .shine').style.backgroundPosition = `${100 - s.progress * 160}% 0`;
    }
  });
  btns.forEach((b, k) => b.addEventListener('click', () => lenis.scrollTo(st.start + (st.end - st.start) * (k + .5) / N, { duration: 1.4 })));
  $('#dyeAdd').addEventListener('click', () => addToBag('p24', 'M', D.dye[cur].name, $('.dye-shirt img')));
  gsap.from('.dye-left > *, .dye-right > *', { opacity: 0, y: 40, stagger: .06, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: sec, start: 'top 70%' } });
}

/* Statement word scrub */
function initStatement() {
  gsap.to('#stmt .sw', { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '#stmt', start: 'top 80%', end: 'bottom 45%', scrub: true } });
  gsap.from('#stmt .pill', { width: 0, duration: 1, ease: 'expo.out', stagger: .15, scrollTrigger: { trigger: '#stmt', start: 'top 70%' } });
}

/* Horizontal lookbook */
function initHLook() {
  const sec = $('.hlook'), track = $('.hlook-track');
  const dist = () => track.scrollWidth - innerWidth;
  const tw = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, onUpdate: s => gsap.set('.hlook-bar i', { scaleX: s.progress }) } });
  $$('.hl-item img', track).forEach(img => gsap.fromTo(img, { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: img.parentElement, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } }));
  $$('.hl-item', track).forEach(it => gsap.from(it, { rotate: 6, scale: .85, ease: 'none', scrollTrigger: { trigger: it, containerAnimation: tw, start: 'left right', end: 'center center', scrub: true } }));
  gsap.to('.hlook-big', { xPercent: -30, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), scrub: true } });
}

/* ---------- SHOP ---------- */
pages.shop = q => {
  const cat = q.get('cat') || 'all';
  const title = cat === 'all' ? 'Shop' : label(cat);
  return `<section class="ph"><div class="eyebrow">The tee collection</div><h1 class="ph-t split">${title}<sup id="cnt"></sup></h1></section>
  <div class="filters"><div class="chips">${['all', 'essential', 'heather', 'heavy'].map(c => `<button class="chip ${c === cat ? 'on' : ''}" data-cat="${c}">${label(c)}</button>`).join('')}</div>
  <select class="sort" id="sort" aria-label="Sort"><option value="f">Featured</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option><option value="az">Name A–Z</option></select></div>
  <section class="shop-grid"><div class="grid" id="sg">${D.products.map(card).join('')}</div></section>`;
};
function initShop(q) {
  let cat = q.get('cat') || 'all', sort = 'f';
  const grid = $('#sg');
  const apply = (anim) => {
    const state = anim ? Flip.getState('#sg .card') : null;
    let list = D.products.slice();
    if (sort === 'lo') list.sort((a, b) => a.price - b.price);
    if (sort === 'hi') list.sort((a, b) => b.price - a.price);
    if (sort === 'az') list.sort((a, b) => a.name.localeCompare(b.name));
    let n = 0;
    list.forEach(p => { const el = grid.querySelector(`[data-id="${p.id}"]`); const show = cat === 'all' || p.cat === cat; el.style.display = show ? '' : 'none'; if (show) n++; grid.appendChild(el); });
    $('#cnt').textContent = n;
    if (anim && !reduce) Flip.from(state, { duration: .8, ease: 'expo.inOut', stagger: .015, absolute: true,
      onEnter: els => gsap.fromTo(els, { opacity: 0, scale: .85 }, { opacity: 1, scale: 1, duration: .7, ease: 'expo.out' }),
      onLeave: els => gsap.to(els, { opacity: 0, scale: .85, duration: .4 }), onComplete: () => ScrollTrigger.refresh() });
  };
  apply(false);
  gsap.from('#sg .card', { opacity: 0, y: 60, duration: 1.1, ease: 'expo.out', stagger: .05, delay: .2 });
  $$('.chip').forEach(c => c.addEventListener('click', () => {
    cat = c.dataset.cat; $$('.chip').forEach(x => x.classList.toggle('on', x === c));
    const h = $('.ph-t'); h.dataset.split = ''; h.innerHTML = (cat === 'all' ? 'Shop' : label(cat)) + '<sup id="cnt"></sup>';
    gsap.from(h, { yPercent: 30, opacity: 0, duration: .8, ease: 'expo.out' });
    history.replaceState(null, '', cat === 'all' ? '#/shop' : '#/shop?cat=' + cat); apply(true);
  }));
  $('#sort').addEventListener('change', e => { sort = e.target.value; apply(true); });
}

/* ---------- PRODUCT ---------- */
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
pages.product = (q, id) => {
  const p = P(id) || D.products[0];
  const views = [['contain', ''], ['260%', '50% 14%'], ['230%', '50% 48%'], ['210%', '50% 92%']];
  const related = D.products.filter(x => x.id !== p.id && (x.cat === p.cat || x.cat === 'unisex')).slice(0, 4);
  return `<section class="pd" style="--tile:${p.tile}">
    <div class="pd-gal">
      <div class="pd-thumbs">${views.map((v, k) => `<button class="${k ? '' : 'on'}" data-v="${k}" style="--tile:${p.tile};background-image:url(img/m/${p.img}.webp);background-size:${v[0]};background-position:${v[1] || 'center bottom'}" aria-label="View ${k + 1}"></button>`).join('')}</div>
      <div class="pd-main" id="pdm" data-cursor="Zoom"><img src="img/m/${p.img}.webp" alt="${p.name}"><div class="pz" style="background-image:url(img/m/${p.img}.webp)"></div></div>
    </div>
    <div class="pd-info">
      <div class="crumbs"><a href="#/shop">Shop</a> / <a href="#/shop?cat=${p.cat}">${cap(p.cat)}</a> / ${p.name}</div>
      <h1 class="split">${p.name}</h1>
      <div class="pd-price" data-price="${p.price}">${money(p.price)}</div>
      <div class="pd-rate"><b>★★★★★</b> 4.8 · ${40 + p.price % 90} reviews</div>
      <p class="pd-desc">${p.fabric}. ${p.fit}. Designed in our studio, made in small runs.</p>
      <div class="opt-h"><span>Colour: ${p.colour}</span></div>
      <div class="opt-h"><span>Size <span id="selSize" class="muted"></span></span><button id="sgBtn">Size guide</button></div>
      <div class="sizes" id="sizes">${SIZES.map((s, k) => `<button class="${(p.price + k) % 7 === 0 ? 'out' : ''}" data-s="${s}">${s}</button>`).join('')}</div>
      <div class="pd-actions"><button class="btn" id="pdAdd">Add to bag — <span data-price="${p.price}">${money(p.price)}</span></button><button class="heart ${wish.includes(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-label="Save">${heartSvg}</button></div>
      <div class="pd-perks"><div><b>Free shipping</b>Over $150 · 2–4 days</div><div><b>Free returns</b>30 days, easy exchange</div></div>
      <div class="acc">
        ${[['Details & fabric', `${p.fabric}. Pre-washed and pre-shrunk, with a taped neck and twin-needle hems.`], ['Fit', `${p.fit}. Model is 5'10" / 178cm and wears size S.`], ['Shipping & returns', 'Free standard shipping over $150 to US, UK and Canada. Express available. Free returns within 30 days.'], ['Care', 'Wash cold, inside out. Dry flat. Warm iron if needed.']].map(a => `<div class="acc-i"><button>${a[0]}<i>+</i></button><div class="acc-b"><p>${a[1]}</p></div></div>`).join('')}
      </div>
    </div>
  </section>
  <section class="sec" style="padding-top:20px"><div class="sh"><div><div class="eyebrow">Complete the look</div><h2 class="h2 split">Pairs <em>well</em></h2></div></div><div class="grid">${related.map(c => `<div class="rv">${card(c)}</div>`).join('')}</div></section>
  <div class="sticky-buy" id="sb"><div><b>${p.name}</b><br><span class="muted" style="color:inherit;opacity:.7" data-price="${p.price}">${money(p.price)}</span></div><button class="btn" id="sbAdd">Add to bag</button></div>`;
};
function initProduct(q, id) {
  const p = P(id) || D.products[0];
  let size = null;
  const main = $('#pdm'), pz = $('.pz', main), img = $('img', main);
  const views = [null, ['260%', '50% 14%'], ['230%', '50% 48%'], ['210%', '50% 92%']];
  $$('.pd-thumbs button').forEach(b => b.addEventListener('click', () => {
    $$('.pd-thumbs button').forEach(x => x.classList.toggle('on', x === b));
    const v = views[+b.dataset.v];
    gsap.fromTo(main, { clipPath: 'inset(0 0 100% 0 round 28px)' }, { clipPath: 'inset(0 0 0% 0 round 28px)', duration: .9, ease: 'expo.inOut' });
    if (!v) { main.classList.remove('zoom'); main.dataset.fixed = ''; }
    else { main.classList.add('zoom'); main.dataset.fixed = 1; pz.style.backgroundSize = v[0]; pz.style.backgroundPosition = v[1]; }
  }));
  if (!isTouch) {
    main.addEventListener('mousemove', e => {
      if (main.dataset.fixed) return;
      const r = main.getBoundingClientRect();
      main.classList.add('zoom'); pz.style.backgroundSize = '250%';
      pz.style.backgroundPosition = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`;
    });
    main.addEventListener('mouseleave', () => { if (!main.dataset.fixed) main.classList.remove('zoom'); });
  }
  gsap.from(img, { yPercent: 12, opacity: 0, scale: .92, duration: 1.4, ease: 'expo.out', delay: .1 });
  gsap.from('.pd-info > *:not(h1)', { opacity: 0, y: 30, duration: 1, ease: 'expo.out', stagger: .05, delay: .25 });
  $$('#sizes button').forEach(b => b.addEventListener('click', () => {
    size = b.dataset.s; $$('#sizes button').forEach(x => x.classList.toggle('on', x === b)); $('#selSize').textContent = '— ' + size;
  }));
  const add = () => {
    if (!size) { gsap.fromTo('#sizes', { x: -10 }, { x: 0, duration: .6, ease: 'elastic.out(1,.3)' }); return toast('Please pick a size first'); }
    addToBag(p.id, size, null, img);
  };
  $('#pdAdd').addEventListener('click', add); $('#sbAdd').addEventListener('click', add);
  $('#sgBtn').addEventListener('click', () => modal(`<h3>Size guide</h3><p class="muted" style="margin-bottom:14px">Body measurements in cm. Between sizes? Size up for a relaxed fit.</p>
    <table class="sg"><tr><th>Size</th><th>Chest</th><th>Waist</th><th>Hip</th><th>US</th><th>UK</th></tr>
    ${[['XS', 82, 66, 90, 2, 6], ['S', 88, 72, 96, 4, 8], ['M', 94, 78, 102, 6, 10], ['L', 100, 84, 108, 8, 12], ['XL', 106, 90, 114, 10, 14], ['XXL', 112, 96, 120, 12, 16]].map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`));
  ScrollTrigger.create({ trigger: '#pdAdd', start: 'bottom 70px', endTrigger: '.foot', end: 'top bottom', onToggle: s => $('#sb').classList.toggle('on', s.isActive) });
  document.title = `${p.name} — VÉRA`;
}

/* ---------- LOOKBOOK ---------- */
pages.lookbook = () => `<section class="ph"><div class="eyebrow">The Tee Edit</div><h1 class="ph-t split">Lookbook</h1></section>
  <section class="lb">${D.lookbook.map((l, k) => `<figure class="rv" data-cursor="Open" data-k="${k}"><img src="img/l/${l.img}.webp" alt="${l.c}" loading="lazy"><figcaption><span>${l.t}</span><span>${l.c}</span></figcaption></figure>`).join('')}</section>
  <div class="lightbox" id="lbx"><img alt=""></div>`;
function initLookbook() {
  const lb = $('#lbx');
  $$('.lb figure').forEach(f => f.addEventListener('click', () => { lb.querySelector('img').src = f.querySelector('img').src; lb.classList.add('on'); gsap.fromTo(lb.querySelector('img'), { scale: .85, opacity: 0 }, { scale: 1, opacity: 1, duration: .8, ease: 'expo.out' }); }));
  lb.addEventListener('click', () => lb.classList.remove('on'));
}

/* ---------- ABOUT ---------- */
pages.about = () => `<h1 class="ab-hero split">We make one thing — the T-shirt — <em>better</em>, so you can buy less and wear it longer.</h1>
  <section class="ab-split"><div class="ab-img"><img src="img/l/087.webp" alt="VÉRA studio rail" class="par"></div>
  <div><div class="eyebrow">Our story</div><p>VÉRA started in a small studio with one rule: make the tee you reach for every single day.</p><p style="color:var(--ink2)">We knit long-staple Supima and organic cotton with family-run mills, garment-dye in small batches and refine one pattern season after season. No endless drops — just better tees.</p><a href="#/shop" class="btn">Shop the collection <span class="arr">→</span></a></div></section>
  <section class="stats">${[[3, 'Partner mills'], [100, '% cotton'], [2, 'Year repair promise'], [30, 'Day free returns']].map(s => `<div class="stat rv"><b data-n="${s[0]}">0</b><span>${s[1]}</span></div>`).join('')}</section>
  <section class="ab-split"><div><div class="eyebrow">The studio</div><h2 class="h2 split">Knit slowly, <em>worn</em> forever.</h2></div><div class="ab-img"><img src="img/l/096.webp" alt="Hangers in the VÉRA studio" class="par"></div></section>`;
function initAbout() {
  $$('[data-n]').forEach(el => gsap.to({ v: 0 }, { v: +el.dataset.n, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate() { el.textContent = Math.round(this.targets()[0].v); } }));
  $$('.par').forEach(im => gsap.fromTo(im, { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: im.parentElement, scrub: true } }));
}

/* ---------- CONTACT ---------- */
const faq = [['When will my order ship?', 'Orders placed before 2pm ship the same day. Standard delivery takes 2–4 business days to the US, UK and Canada.'], ['How do returns work?', 'You have 30 days to return or exchange unworn items. Returns are free — start one from your order email.'], ['Do you restock sold-out sizes?', 'Most core pieces are restocked within 4–6 weeks. Join the waitlist on the product page to be told first.'], ['Can I get styling help?', 'Yes. Message our stylists on WhatsApp and we will build a look for you within a day.']];
pages.contact = () => `<section class="ph"><div class="eyebrow">We reply within 24h</div><h1 class="ph-t split">Contact</h1></section>
  <section class="two"><div>
    <div class="info-list rv"><div><b>Email</b><span>hello@vera-studio.com</span></div><div><b>WhatsApp</b><span>Chat with a stylist</span></div><div><b>Studio</b><span>Mon–Sat, 10am–7pm</span></div></div>
    <div class="acc rv">${faq.map(a => `<div class="acc-i"><button>${a[0]}<i>+</i></button><div class="acc-b"><p>${a[1]}</p></div></div>`).join('')}</div>
  </div>
  <form class="box form rv" id="cform"><h3 class="full">Send a message</h3>
    <div class="field"><input id="c1" placeholder=" " required><label for="c1">Name</label></div>
    <div class="field"><input id="c2" type="email" placeholder=" " required><label for="c2">Email</label></div>
    <div class="field full"><input id="c3" placeholder=" "><label for="c3">Order number (optional)</label></div>
    <div class="field full"><textarea id="c4" placeholder=" " required></textarea><label for="c4">How can we help?</label></div>
    <button class="btn full">Send message <span class="arr">→</span></button></form></section>`;
function initContact() { $('#cform').addEventListener('submit', e => { e.preventDefault(); e.target.reset(); toast('Thanks — we will reply within 24 hours.'); }); }

/* ---------- WISHLIST ---------- */
pages.wishlist = () => `<section class="ph"><div class="eyebrow">Saved for later</div><h1 class="ph-t split">Wishlist<sup>${wish.length}</sup></h1></section>
  <section class="shop-grid">${wish.length ? `<div class="grid">${wish.map(P).filter(Boolean).map(c => `<div class="rv">${card(c)}</div>`).join('')}</div>` : `<div class="empty"><b>Nothing saved yet</b>Tap the heart on any piece to keep it here.<br><br><a class="btn" href="#/shop">Start browsing</a></div>`}</section>`;

/* ---------- CHECKOUT ---------- */
pages.checkout = () => {
  if (!bag.length) return `<section class="ph"><h1 class="ph-t split">Checkout</h1></section><div class="empty" style="padding-bottom:140px"><b>Your bag is empty</b><br><a class="btn" href="#/shop">Go shopping</a></div>`;
  const sub = bagTotal();
  return `<section class="ph"><div class="eyebrow">Secure checkout · demo</div><h1 class="ph-t split">Checkout</h1></section>
  <section class="two"><form class="form" id="coForm"><div class="steps full"><span class="on"></span><span class="on"></span><span></span></div>
    <div class="field full"><input id="e1" type="email" placeholder=" " required><label for="e1">Email</label></div>
    <div class="field"><input id="e2" placeholder=" " required><label for="e2">First name</label></div>
    <div class="field"><input id="e3" placeholder=" " required><label for="e3">Last name</label></div>
    <div class="field full"><input id="e4" placeholder=" " required><label for="e4">Address</label></div>
    <div class="field"><input id="e5" placeholder=" " required><label for="e5">City</label></div>
    <div class="field"><input id="e6" placeholder=" " required><label for="e6">Postcode / ZIP</label></div>
    <div class="field full"><select id="e7" style="padding-top:6px"><option>United States</option><option>United Kingdom</option><option>Canada</option></select></div>
    <div class="box full" style="padding:20px"><b>Payment</b><p class="muted">At launch this step connects to Stripe or Shopify Payments (cards, Apple Pay, Google Pay, Klarna). This demo does not take payment.</p></div>
    <button class="btn btn-full full">Place order — ${money(sub >= FREE ? sub : sub + 8)}</button></form>
  <aside class="box"><h3>Order summary</h3>${bag.map(b => { const p = P(b.id); return `<div class="sum-i"><div class="bi-img" style="--tile:${p.tile}"><img src="img/m/${p.img}.webp" alt=""></div><div><b>${p.name}</b><br><span class="muted">${b.c} · ${b.size} · ×${b.q}</span></div><b>${money(p.price * b.q)}</b></div>`; }).join('')}
    <div class="sum-row" style="margin-top:12px"><span>Subtotal</span><span>${money(sub)}</span></div><div class="sum-row"><span>Shipping</span><span>${sub >= FREE ? 'Free' : money(8)}</span></div>
    <div class="sum-row t"><span>Total</span><span>${money(sub >= FREE ? sub : sub + 8)}</span></div></aside></section>`;
};
function initCheckout() {
  const f = $('#coForm'); if (!f) return;
  f.addEventListener('submit', e => {
    e.preventDefault(); const name = $('#e2').value;
    bag = []; saveBag();
    $('#app').innerHTML = `<section class="done"><div class="ck"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h2>Thank you, ${name.replace(/[<>&]/g, '')}.</h2><p class="muted" style="font-size:16px;margin:16px 0 30px">Order #VR${Math.floor(Math.random() * 90000 + 10000)} is confirmed. A receipt is on its way.</p><a class="btn" href="#/">Back to home</a></section>`;
    gsap.from('.ck', { scale: 0, duration: 1, ease: 'back.out(2)' }); gsap.to('.ck path', { strokeDashoffset: 0, duration: .8, delay: .4 }); gsap.from('.done h2', { y: 40, opacity: 0, duration: 1, ease: 'expo.out', delay: .3 });
    lenis.scrollTo(0, { immediate: true });
  });
}

/* ============ ROUTER ============ */
const app = $('#app');
let firstLoad = true;
function parse() {
  const h = (location.hash || '#/').slice(1); const [path, qs] = h.split('?');
  const parts = path.split('/').filter(Boolean);
  return { name: parts[0] || 'home', id: parts[1], q: new URLSearchParams(qs || '') };
}
const inits = { home: initHome, shop: initShop, product: initProduct, lookbook: initLookbook, about: initAbout, contact: initContact, checkout: initCheckout };
function render() {
  const r = parse(); if (!pages[r.name]) r.name = 'home';
  cleanups.forEach(f => f()); cleanups = [];
  ScrollTrigger.getAll().forEach(t => t.kill());
  gsap.killTweensOf(app.querySelectorAll('*'));
  app.innerHTML = pages[r.name](r.q, r.id);
  document.title = r.name === 'home' ? 'VÉRA — Modern Clothing, Made to Be Lived In' : `${cap(r.name)} — VÉRA`;
  nav.classList.toggle('onhero', r.name === 'home');
  nav.classList.remove('hide');
  window.scrollTo(0, 0); lenis.scrollTo(0, { immediate: true, force: true });
  inits[r.name] && inits[r.name](r.q, r.id);
  initShared(app);
  $$('.nav-l a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === location.hash));
  requestAnimationFrame(() => ScrollTrigger.refresh());
}
let transitioning = false;
addEventListener('hashchange', () => {
  if (reduce || transitioning) return render();
  transitioning = true;
  const tl = gsap.timeline({ onComplete: () => { transitioning = false; } });
  tl.set(['.pt-a', '.pt-b'], { yPercent: 100, y: 0 })
    .to('.pt-a', { yPercent: 0, duration: .55, ease: 'expo.in' })
    .to('.pt-b', { yPercent: 0, duration: .55, ease: 'expo.in' }, .08)
    .from('.pt-b span', { yPercent: 60, opacity: 0, duration: .4, ease: 'expo.out' }, .45)
    .add(() => render())
    .to('.pt-b', { yPercent: -100, duration: .7, ease: 'expo.inOut' }, '+=.08')
    .to('.pt-a', { yPercent: -100, duration: .7, ease: 'expo.inOut' }, '<.08');
});

/* ============ BOOT ============ */
renderBag();
render();
(function loader() {
  const lc = $('#lc'), o = { v: 0 };
  const done = () => {
    firstLoad = false;
    gsap.timeline()
      .to('.loader-word span', { yPercent: -105, duration: .7, ease: 'expo.in', stagger: .05 })
      .to('.loader-count', { opacity: 0, duration: .3 }, 0)
      .to('.lp1', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, .55)
      .to('.lp2', { yPercent: 100, duration: 1.1, ease: 'expo.inOut' }, .55)
      .add(() => { window.__heroIntro && window.__heroIntro(); window.__heroIntro = null; }, .8)
      .set('#loader', { display: 'none' });
  };
  if (reduce) { $('#loader').style.display = 'none'; firstLoad = false; window.__heroIntro && window.__heroIntro(); return; }
  gsap.to('.loader-word span', { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: .08 });
  const ready = Promise.all([document.fonts ? document.fonts.ready : 0, ...$$('.hr-item img').map(i => i.decode ? i.decode().catch(() => 0) : 0)]);
  gsap.to(o, { v: 100, duration: 1.8, ease: 'power2.inOut', onUpdate: () => lc.textContent = Math.round(o.v), onComplete: () => ready.then(done) });
})();
})();
