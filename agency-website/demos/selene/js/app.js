/* ================= SÉLÈNE app ================= */
gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const P = id => PRODUCTS.find(p => p.id === id);
const HS = { 'ambre-lunaire': .66, 'rose-ecarlate': .66, 'vetiver-jade': .66, 'ciel-dhiver': .86, 'indigo-mirage': 1 };
const SIZES = [[30, .65], [50, 1], [100, 1.45]], ASIZES = [[6, .6], [12, 1], [24, 1.8]];
const sizesFor = p => (p && p.attar ? ASIZES : SIZES);

/* ---------- state ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('selene_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('selene_' + k, JSON.stringify(v)); } catch (e) {} }
};
const S = {
  lang: store.get('lang', 'en'), cur: store.get('cur', 'USD'), theme: store.get('theme', 'dark'),
  bag: store.get('bag', []), wish: store.get('wish', []), user: store.get('user', null), orders: store.get('orders', [])
};
const save = () => ['lang', 'cur', 'theme', 'bag', 'wish', 'user', 'orders'].forEach(k => store.set(k, S[k]));
const li = () => Math.max(0, LANGS.findIndex(l => l[0] === S.lang));
const t = k => (DICT[k] ? (DICT[k][li()] || DICT[k][0]) : k);
const money = usd => { const v = usd * SITE.rates[S.cur]; return SITE.symbols[S.cur] + (S.cur === 'USD' || S.cur === 'CAD' ? Math.round(v) : Math.round(v)); };
const isTouch = matchMedia('(hover:none)').matches;

/* ---------- icons ---------- */
const I = {
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>',
  sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4 8h16M4 16h16"/></svg>',
  l: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  r: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  wa: '<svg viewBox="0 0 32 32"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.6c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6Zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.6.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.2 3.1 1.3 3.3c.2.2 2.3 3.5 5.5 4.9 2 .9 2.8.9 3.8.8.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5l-.7-.4Z"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4V5Z"/><path d="M8 10h8M8 13h5"/></svg>'
};

/* ---------- Lenis smooth scroll ---------- */
const lenis = new Lenis({ lerp: .09, smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(tm => lenis.raf(tm * 1000));
gsap.ticker.lagSmoothing(0);

/* ---------- theme ---------- */
const applyTheme = () => {
  document.documentElement.classList.toggle('light', S.theme === 'light');
  $('meta[name=theme-color]').content = S.theme === 'light' ? '#f6f1e8' : '#0c0a09';
};
function toggleTheme(e) {
  const x = e?.clientX ?? innerWidth - 60, y = e?.clientY ?? 40;
  const go = () => { S.theme = S.theme === 'light' ? 'dark' : 'light'; save(); applyTheme(); renderTools(); if (H3) H3.theme(H3.cur); };
  if (!document.startViewTransition) return go();
  const tr = document.startViewTransition(go);
  tr.ready.then(() => {
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.documentElement.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 1000, easing: 'cubic-bezier(.77,0,.18,1)', pseudoElement: '::view-transition-new(root)' });
  });
}

/* ---------- header ---------- */
const NAV = [['#shop', 'shop'], ['#finder', 'finder'], ['#maison', 'maison'], ['#portal', 'portal'], ['#contact', 'contact']];
function renderNav() {
  $('#nav').innerHTML = NAV.map(([h, k]) => `<a href="${h}" data-r="${h}">${t(k)}</a>`).join('');
  $('#mnav').innerHTML = `<a href="#home">Home</a>` + NAV.map(([h, k]) => `<a href="${h}">${t(k)}</a>`).join('');
}
function renderTools() {
  const bagN = S.bag.reduce((a, b) => a + b.q, 0);
  $('#tools').innerHTML = `
  <button class="ib hide-s" data-a="search" aria-label="Search">${I.search}</button>
  <div class="sel" id="langSel"><button aria-label="Language">${LANGS[li()][1]} ▾</button><ul>${LANGS.map(l => `<li><button data-lang="${l[0]}" class="${l[0] === S.lang ? 'on' : ''}">${l[2]}</button></li>`).join('')}</ul></div>
  <div class="sel" id="curSel"><button aria-label="Currency">${S.cur} ▾</button><ul>${Object.keys(SITE.rates).map(c => `<li><button data-cur="${c}" class="${c === S.cur ? 'on' : ''}">${SITE.symbols[c]} ${c}</button></li>`).join('')}</ul></div>
  <button class="ib" data-a="theme" aria-label="Toggle light and dark mode">${S.theme === 'light' ? I.moon : I.sun}</button>
  <a class="ib hide-s" href="#portal" aria-label="Account">${I.user}</a>
  <button class="ib" data-a="bag" aria-label="Bag">${I.bag}<span class="n ${bagN ? 'on' : ''}">${bagN}</span></button>
  <button class="ib burger" data-a="menu" aria-label="Menu">${I.menu}</button>`;
}
document.addEventListener('click', e => {
  const sel = e.target.closest('.sel');
  $$('.sel').forEach(s => s !== sel && s.classList.remove('open'));
  if (sel && e.target.closest('.sel>button')) sel.classList.toggle('open');
  const a = e.target.closest('[data-a]');
  if (a) {
    const k = a.dataset.a;
    if (k === 'theme') toggleTheme(e);
    if (k === 'bag') openBag();
    if (k === 'search') openSearch();
    if (k === 'menu') $('#mnav').classList.toggle('open');
  }
  const lg = e.target.closest('[data-lang]');
  if (lg) { S.lang = lg.dataset.lang; save(); setLang(); route(); }
  const cu = e.target.closest('[data-cur]');
  if (cu) { S.cur = cu.dataset.cur; save(); route(true); renderBag(); }
  if (e.target.closest('#mnav a')) $('#mnav').classList.remove('open');
  const add = e.target.closest('[data-add]');
  if (add) { e.preventDefault(); e.stopPropagation(); addToBag(add.dataset.add, +(add.dataset.size || 50), 1, add.closest('.pc,.pd,.hero,.qres')?.querySelector('img')); }
  const wl = e.target.closest('[data-wish]');
  if (wl) { e.preventDefault(); e.stopPropagation(); toggleWish(wl.dataset.wish); wl.classList.toggle('on', S.wish.includes(wl.dataset.wish)); }
  const go = e.target.closest('[data-go]');
  if (go && !add && !wl) location.hash = '#p-' + go.dataset.go;
});
function setLang() {
  document.documentElement.lang = S.lang;
  document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  renderNav(); renderTools(); renderFab(); renderChat(); renderBag();
}
let lastY = 0;
lenis.on('scroll', ({ scroll }) => {
  const h = $('#hdr');
  h.classList.toggle('scrolled', scroll > 40);
  h.classList.toggle('hide', scroll > lastY && scroll > 300 && !document.body.classList.contains('lock'));
  lastY = scroll;
});

/* ---------- bag / wishlist ---------- */
function addToBag(id, size = 50, q = 1, fromImg, custom) {
  const key = id + '|' + size;
  const ex = S.bag.find(b => b.k === key);
  if (ex) ex.q += q; else S.bag.push({ k: key, id, size, q, custom });
  save(); renderTools(); renderBag();
  const p = P(id) || custom;
  toast(`<img src="${p.img}" alt="">${t('added')} — ${p.name}`);
  if (fromImg) flyToBag(fromImg);
}
function flyToBag(img) {
  const r = img.getBoundingClientRect(), tgt = $('[data-a=bag]').getBoundingClientRect();
  const f = img.cloneNode(); f.className = 'flyer'; document.body.appendChild(f);
  gsap.set(f, { left: r.left + r.width / 2 - 40, top: r.top + r.height / 2 - 60 });
  gsap.to(f, { duration: 1, left: tgt.left - 20, top: tgt.top - 30, scale: .25, rotate: 25, ease: 'power3.in', onComplete: () => { f.remove(); gsap.fromTo('[data-a=bag]', { scale: 1.35 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.4)' }); } });
}
function toggleWish(id) { S.wish = S.wish.includes(id) ? S.wish.filter(w => w !== id) : [...S.wish, id]; save(); }
const lineP = b => (P(b.id) ? P(b.id).price : b.custom.price) * (sizesFor(P(b.id)).find(s => s[0] === b.size) || [50, 1])[1];
const subtotal = () => S.bag.reduce((a, b) => a + lineP(b) * b.q, 0);
function renderBag() {
  const st = subtotal(), need = Math.max(0, 150 - st);
  $('#bagD').innerHTML = `<div class="dh"><h3>${t('bag')}</h3><button class="ib" data-close aria-label="Close">✕</button></div>
  <div class="db">${S.bag.length ? `<div class="ship">${need ? money(need) + ' ' + t('away') : t('freeship')}<i><b style="width:${Math.min(100, st / 150 * 100)}%"></b></i></div>` +
    S.bag.map((b, i) => { const p = P(b.id) || b.custom; return `<div class="li" style="--pc:${p.c}"><div class="lt"><img src="${p.img}" alt=""></div><div><h4>${p.name}</h4><small>${b.size} ml · ${t('edp')}</small><div class="qty" style="margin-top:8px;width:max-content"><button data-q="${i}|-1">−</button><span>${b.q}</span><button data-q="${i}|1">+</button></div></div><div style="text-align:end"><b>${money(lineP(b) * b.q)}</b><br><button class="rm" data-rm="${i}">${t('remove')}</button></div></div>`; }).join('')
    : `<div class="empty"><b>${t('empty')}</b><br><a class="btn btn-line" href="#shop" data-close>${t('shop')}</a></div>`}</div>
  ${S.bag.length ? `<div class="df"><div class="sl t" style="border:0;margin:0;padding:0 0 16px"><span>${t('subtotal')}</span><span>${money(st)}</span></div><a href="#checkout" class="btn btn-solid" data-close style="width:100%;justify-content:center">${t('checkout')} ${I.arrow}</a></div>` : ''}`;
}
$('#bagD').addEventListener('click', e => {
  const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
  if (q) { const [i, d] = q.dataset.q.split('|').map(Number); S.bag[i].q += d; if (S.bag[i].q < 1) S.bag.splice(i, 1); save(); renderBag(); renderTools(); }
  if (rm) { S.bag.splice(+rm.dataset.rm, 1); save(); renderBag(); renderTools(); }
  if (e.target.closest('[data-close]')) closeAll();
});
function openBag() { renderBag(); $('#bagD').classList.add('on'); $('#veil').classList.add('on'); lenis.stop(); }
function closeAll() { $$('.drawer,#veil,#search').forEach(x => x.classList.remove('on')); lenis.start(); }
$('#veil').onclick = closeAll;
addEventListener('keydown', e => e.key === 'Escape' && (closeAll(), $('#chat').classList.remove('on')));

/* ---------- search ---------- */
function openSearch() {
  $('#search').innerHTML = `<button class="ib x" aria-label="Close">✕</button><div class="eyebrow">${t('shop')}</div><input id="sq" placeholder="${t('search')}" autocomplete="off"><div class="res" id="sres"></div>`;
  $('#search').classList.add('on'); lenis.stop();
  const draw = q => $('#sres').innerHTML = PRODUCTS.filter(p => (p.name + p.fam + p.top + p.heart + p.base).toLowerCase().includes(q.toLowerCase())).map(card).join('');
  draw(''); setTimeout(() => $('#sq').focus(), 400);
  $('#sq').oninput = e => draw(e.target.value);
  $('#search .x').onclick = closeAll;
  $('#sres').onclick = e => e.target.closest('[data-go]') && closeAll();
}

/* ---------- toast ---------- */
let tt;
function toast(h) { const el = $('#toast'); el.innerHTML = h; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 2600); }

/* ---------- WhatsApp + concierge chat ---------- */
const waLink = msg => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg || 'Hello SÉLÈNE, I would like help choosing a fragrance.')}`;
function renderFab() {
  $('#fab').innerHTML = `<a class="wa" href="${waLink()}" target="_blank" rel="noopener" aria-label="WhatsApp">${I.wa}<span class="tip">${t('waTip')}</span></a>
  <button class="ch" id="chatBtn" aria-label="Chat">${I.chat}<span class="tip">${t('chatTip')}</span></button>`;
  $('#chatBtn').onclick = () => { $('#chat').classList.toggle('on'); if (!$('#cm').children.length) bot(GREET); };
}
const GREET = 'Bonsoir ✦ I am Céleste, the SÉLÈNE concierge. I can help you find a scent, track an order or arrange a gift.';
const QR = ['Find my scent', 'Shipping & returns', 'Gift wrapping', 'Samples', 'Talk on WhatsApp'];
function renderChat() {
  $('#chat').innerHTML = `<div class="ct"><div class="av">C</div><div><b>Céleste · Concierge</b><small>Online now</small></div><button aria-label="Close" id="chatX">×</button></div>
  <div class="cm" id="cm"></div><div class="qr" id="qr">${QR.map(q => `<button>${q}</button>`).join('')}</div>
  <form class="cin" id="cf"><input id="ci" placeholder="Type a message…" autocomplete="off"><button aria-label="Send">→</button></form>`;
  $('#chatX').onclick = () => $('#chat').classList.remove('on');
  $('#qr').onclick = e => e.target.tagName === 'BUTTON' && ask(e.target.textContent);
  $('#cf').onsubmit = e => { e.preventDefault(); const v = $('#ci').value.trim(); if (v) { ask(v); $('#ci').value = ''; } };
}
function bot(txt) {
  const cm = $('#cm'), ty = document.createElement('div'); ty.className = 'msg b typing'; ty.innerHTML = '<i></i><i></i><i></i>'; cm.appendChild(ty); cm.scrollTop = 1e5;
  setTimeout(() => { ty.className = 'msg b'; ty.innerHTML = txt; cm.scrollTop = 1e5; }, 700 + Math.min(txt.length * 8, 900));
}
function ask(q) {
  const m = document.createElement('div'); m.className = 'msg u'; m.textContent = q; $('#cm').appendChild(m);
  const s = q.toLowerCase(); let a;
  if (/find|scent|recommend|perfume|suggest/.test(s)) a = 'Lovely! Take our 3-question <a href="#finder" style="text-decoration:underline">Scent Finder</a>. Or tell me: do you prefer warm, fresh or floral?';
  else if (/warm|amber|vanilla|oud/.test(s)) a = 'For warmth I adore <a href="#p-ambre-lunaire" style="text-decoration:underline">Ambre Lunaire</a> — vanilla, saffron and soft oud.';
  else if (/fresh|clean|citrus|sea/.test(s)) a = 'Try <a href="#p-indigo-mirage" style="text-decoration:underline">Indigo Mirage</a> — sea salt, lavender and ambergris.';
  else if (/flor|rose|jasmine/.test(s)) a = '<a href="#p-rose-ecarlate" style="text-decoration:underline">Rose Écarlate</a> is our most-loved floral — Damask rose with pink pepper.';
  else if (/ship|deliver|return|track/.test(s)) a = 'Free express shipping over $150 to the US, UK and Canada (2–4 days). Returns are free within 30 days, even if opened.';
  else if (/gift|wrap|box/.test(s)) a = 'Every order arrives in our lacquered box. Add free engraving and a handwritten card at checkout.';
  else if (/sample|try|discover/.test(s)) a = 'Two complimentary samples come with every order — just tell us your favourites in the order notes.';
  else if (/whatsapp|human|call|talk/.test(s)) a = `Of course — <a href="${waLink()}" target="_blank" style="text-decoration:underline">continue on WhatsApp</a> and a perfumer will reply within minutes.`;
  else a = `Thank you! A perfumer will reply shortly. For an instant answer you can also <a href="${waLink(q)}" target="_blank" style="text-decoration:underline">message us on WhatsApp</a>.`;
  bot(a);
}

/* ---------- product card ---------- */
const card = p => `<article class="pc" style="--pc:${p.c}" data-go="${p.id}">
  <div class="ph">${p.tag ? `<span class="tg">${p.tag}</span>` : ''}<button class="wl ${S.wish.includes(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-label="Wishlist">${I.heart}</button>
  <img src="${p.img}" alt="${p.name} perfume bottle" loading="lazy"><img class="dk" src="${p.dark}" alt="" loading="lazy"><button class="qa" data-add="${p.id}" data-size="${p.attar ? 12 : 50}">${p.attar ? t('quick').replace('50', '12') : t('quick')}</button></div>
  <div class="mt"><div><h3>${p.name}</h3><small>${p.fam} · ${p.top.split(',')[0]}</small></div><b>${money(p.price)}</b></div></article>`;

/* ---------- footer ---------- */
const footer = () => `<footer><div class="wrap"><div class="fg">
  <div><div class="logo">SÉLÈNE<small>PARFUMS</small></div><p style="color:var(--mut);margin-top:18px;max-width:320px">${t('news')}</p>
  <form class="news" onsubmit="event.preventDefault();toast('✦ Welcome to the Maison');this.reset()"><input type="email" required placeholder="${t('email')}"><button aria-label="Subscribe">${I.arrow}</button></form></div>
  <div><h4>${t('shop')}</h4><a href="#shop">${t('all')}</a><a href="#p-duo-prismatique">Gift sets</a><a href="#finder">${t('finder')}</a><a href="#home">Bespoke Lab</a></div>
  <div><h4>${t('maison')}</h4><a href="#maison">Our story</a><a href="#maison">Grasse atelier</a><a href="#home">${t('journal')}</a><a href="#contact">Boutiques</a></div>
  <div><h4>${t('contact')}</h4><a href="${waLink()}" target="_blank">WhatsApp</a><a href="mailto:${SITE.email}">${SITE.email}</a><a href="#portal">${t('portal')}</a><a href="#contact">Shipping & returns</a></div>
  </div><div class="fbig">SÉLÈNE</div><div class="fb2"><span>© 2026 SÉLÈNE Parfums. Demo website by Webtomate.</span><span>Photography: Unsplash contributors</span></div></div></footer>`;

/* ================= HOME ================= */
const heroes = PRODUCTS.filter(p => p.hero);
function homeView() {
  const h = heroes[0];
  const notesRow = p => `<div><span>${t('top')}</span>${p.top}</div><div><span>${t('heart')}</span>${p.heart}</div><div><span>${t('base')}</span>${p.base}</div>`;
  const words = MANIFESTO[li()].split(' ');
  const mf = words.map((w, i) => (i === 6 ? `<span class="pill"><img src="img/a-velvet2.webp" alt=""></span> ` : i === 19 ? `<span class="pill"><img src="img/a-rose.webp" alt=""></span> ` : '') + `<span class="w">${w}</span>`).join(' ');
  const reviews = [['A compliment magnet. Ambre Lunaire lasts from morning meetings to dinner.', 'Olivia R. — London'], ['The bottle alone is a work of art. Packaging felt like opening jewellery.', 'Marcus T. — Toronto'], ['Rose Écarlate is the most elegant rose I have ever worn.', 'Sofia L. — New York'], ['The Scent Finder nailed it. Indigo Mirage is now my signature.', 'James W. — Manchester'], ['Fast shipping, beautiful engraving, and two generous samples.', 'Hannah K. — Vancouver'], ['Smells far more expensive than it is. Truly niche quality.', 'Daniel P. — Los Angeles']];
  return `
  <section class="hero" id="hero" style="--c:${h.c};--deep:${h.deep};--pale:${h.pale}">
    <div class="hero-bg"></div>
    <div id="h3d"></div>
    <div class="moon"></div>
    <canvas id="mist"></canvas>
    <div class="drag"><i>⟲</i>Drag to turn the flacon</div>
    <div class="ring-ui"><div class="rt"><div class="eyebrow">✦ ${t('coll')}</div><h2>Five moods.<br><span class="it">One moon.</span></h2></div>
      <div class="rc"><small id="rcIdx">01 / 05</small><h3 id="rcName">${h.name}</h3><p id="rcNotes">${h.top} · ${h.heart}</p><div class="rcb"><b id="rcPrice">${money(h.price)}</b><a class="btn btn-solid" id="rcBtn" href="#p-${h.id}">Discover ${I.arrow}</a></div></div></div>
    <div class="badge"><svg viewBox="0 0 100 100"><defs><path id="cp" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0"/></defs><text font-size="9.5" letter-spacing="3.2"><textPath href="#cp">MAISON DE PARFUM · GRASSE · 1998 · </textPath></text></svg><b>S</b></div>
    <div class="hero-ui">
      <div class="h-left"><div class="idx"><b id="hIdx">01</b> / 0${heroes.length}</div>
        <div class="eyebrow" style="margin-top:20px">${t('heroTag')}</div>
        <h1 id="hName">${h.name}</h1><p id="hLine">${h.line}</p><div class="notes" id="hNotes">${notesRow(h)}</div></div>
      <div class="h-right"><div class="price"><span id="hPrice">${money(h.price)}</span><small>${t('edp')} · <span id="hMl">50</span> ml</small></div>
        <div class="sizes" id="hSizes">${SIZES.map(s => `<button class="${s[0] === 50 ? 'on' : ''}" data-s="${s[0]}">${s[0]} ml</button>`).join('')}</div>
        <button class="btn btn-solid" id="hAdd">${t('add')} ${I.arrow}</button>
        <button class="spray" id="spray"><i>✦</i>${t('spray')}</button></div>
      <div class="h-bot"><div class="thumbs" id="thumbs">${heroes.map((p, i) => `<button class="${i ? '' : 'on'}" data-i="${i}" aria-label="${p.name}"><img src="${p.img}" alt=""><svg viewBox="0 0 70 86" preserveAspectRatio="none"><rect x="1" y="1" width="68" height="84" rx="15" pathLength="1"/></svg></button>`).join('')}</div>
        <div class="scrollcue"><i></i>${t('scroll')}</div>
        <div class="arrows"><button id="hPrev" aria-label="Previous">${I.l}</button><button id="hNext" aria-label="Next">${I.r}</button></div></div>
    </div>
  </section>
  <div class="marq"><div class="tr">${Array(2).fill(`<span>Eau de Parfum</span><span>Composed in Grasse</span><span>Aged six weeks</span><span>Bottled under the moon</span><span>Refillable glass</span>`).join('')}</div></div>
  <section class="pad"><div class="wrap"><div class="eyebrow" style="margin-bottom:30px">✦ ${t('maison')}</div><p class="manifesto" id="mf">${mf}</p></div></section>
  <section class="anat" id="anat">
    <div class="bgs"><img src="img/a-ember.webp" alt=""><img src="img/a-rose.webp" alt=""><img src="img/a-gold.webp" alt=""></div>
    <div class="ttl"><div class="eyebrow">Ambre Lunaire</div><h2>${t('anat')}</h2></div>
    <img class="ing" src="img/i-orange.webp" alt="" style="left:56%;top:16%"><img class="ing" src="img/i-rose.webp" alt="" style="left:57%;top:28%"><img class="ing" src="img/i-vanilla.webp" alt="" style="left:62%;top:14%;width:clamp(90px,10vw,150px)">
    <div class="ab" id="ab"><img src="img/r/ambre-cut.webp" alt="Ambre Lunaire flacon"></div>
    <div class="layer">${[['topn', 'topd', 'Bergamot · Pink Pepper'], ['heartn', 'heartd', 'Orange Blossom · Saffron · Rose'], ['basen', 'based', 'Vanilla · Oud · Benzoin']].map(([a, b, c]) => `<div><div class="ti">${c}</div><div class="k">${t(a)}</div><p>${t(b)}</p></div>`).join('')}</div>
    <div class="rail"><div>01 · ${t('top')}</div><div>02 · ${t('heart')}</div><div>03 · ${t('base')}</div></div>
  </section>
  <section class="hz" id="hz"><div class="track" id="track">
    <div class="intro"><div class="eyebrow">✦ 12 ${t('edp')}</div><h2>${t('coll')}</h2><p>${t('collp')}</p><a href="#shop" class="btn btn-line">${t('viewall')} ${I.arrow}</a></div>
    ${PRODUCTS.filter(p => !p.attar && !p.stone).slice(0, 9).map(card).join('')}
    <div class="intro" style="align-items:center;text-align:center"><a href="#shop" class="btn btn-solid">${t('viewall')} ${I.arrow}</a></div>
  </div></section>
  <section class="attar" id="attar"><div class="wrap ag">
    <div class="ai"><img src="img/r/attar-set.webp" alt="SÉLÈNE attar collection in cut-crystal flacons" loading="lazy"></div>
    <div><div class="eyebrow">✦ Pure perfume oils</div><h2>The Attar Room</h2><p>Alcohol-free oils, aged in sandalwood and hand-poured into 12 ml cut-crystal flacons with a gold filigree collar. One drop lasts the whole day.</p>
    <div class="grid ag2">${PRODUCTS.filter(p => p.attar).map(card).join('')}</div></div></div></section>
  <section class="pad" style="padding-top:40px"><div class="wrap lab" id="lab" style="--lab:#d4922e">
    <div class="flask" id="flask"><span class="hint">Drag to turn · your engraving updates live</span></div>
    <div><div class="eyebrow">✦ Bespoke</div><div class="sh" style="margin:14px 0 0;display:block"><h2>${t('lab')}</h2></div><p style="color:var(--mut);margin-top:18px;max-width:440px">${t('labp')}</p>
      <div class="moods" id="moods">${[['Amber', '#d4922e'], ['Rose', '#c84a35'], ['Ocean', '#3c55e0'], ['Vetiver', '#3f9a6c'], ['Violet', '#8a52b8'], ['Cashmere', '#cdbfa3']].map((m, i) => `<button class="${i ? '' : 'on'}" data-m="${m[1]}"><i style="background:${m[1]}"></i>${m[0]}</button>`).join('')}</div>
      <div class="field"><label>${t('intensity')}</label><input type="range" class="range" id="lvl" min="10" max="60" value="30"></div>
      <div class="field"><label>${t('engrave')}</label><input id="engIn" maxlength="14" value="Amelia"></div>
      <button class="btn btn-solid" id="labAdd">${t('create')} ${I.arrow}</button></div>
  </div></section>
  <section class="xf" id="xf"><div class="xg" id="xg"><div class="t"><img src="img/r/rose-ecarlate-c.webp" alt="" loading="lazy"></div><div class="t"><img src="img/a-rose.webp" alt="" loading="lazy"></div><div class="t"><img src="img/r/indigo-mirage-c.webp" alt="" loading="lazy"></div><div class="t"><img src="img/a-prism.webp" alt="" loading="lazy"></div><div class="t"><img src="img/r/vetiver-jade-c.webp" alt="" loading="lazy"></div><div class="t"><img src="img/a-jasmine.webp" alt="" loading="lazy"></div><div class="t"><img src="img/r/ambre-lunaire-c.webp" alt="" loading="lazy"></div><div class="t c"><img src="img/a-ember.webp" alt="" loading="lazy"></div><div class="t"><img src="img/r/violette-nocturne-c.webp" alt="" loading="lazy"></div><div class="t"><img src="img/a-gold.webp" alt="" loading="lazy"></div><div class="t"><img src="img/r/braise-c.webp" alt="" loading="lazy"></div><div class="t"><img src="img/a-obsidian.webp" alt="" loading="lazy"></div><div class="t"><img src="img/r/minuit-saphir-c.webp" alt="" loading="lazy"></div><div class="t"><img src="img/a-forest.webp" alt="" loading="lazy"></div><div class="t"><img src="img/r/ciel-dhiver-c.webp" alt="" loading="lazy"></div></div>
    <div class="cap c1"><div class="eyebrow" style="color:#d8b77c">Collection Nuit</div><h2>${t('after')}</h2></div>
    <div class="cap c2"><div class="eyebrow" style="color:#d8b77c">✦ The world of SÉLÈNE</div><h2>Every flacon,<br><span class="it">a night to remember.</span></h2><a href="#shop" class="btn btn-solid" style="margin-top:26px">${t('shop')} ${I.arrow}</a></div></section>
  <section class="pad" id="finder"><div class="wrap"><div class="quiz" id="quiz"></div></div></section>
  <section style="padding-bottom:clamp(90px,10vw,150px)"><div class="wrap"><div class="gift"><div class="gi"><img src="img/a-arches.webp" alt="Perfume gift presentation" id="gimg"></div>
    <div class="gt"><div class="eyebrow">✦ Gifting</div><h2>${t('gift')}</h2><p style="color:var(--mut)">${t('giftp')}</p><ul><li>${t('g1')}</li><li>${t('g2')}</li><li>${t('g3')}</li></ul>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><a href="#p-duo-prismatique" class="btn btn-solid">${t('shopgifts')} ${I.arrow}</a><a href="${waLink('Hello, I would like help with a gift.')}" target="_blank" class="btn btn-line">WhatsApp</a></div></div></div></div></section>
  <section style="padding-bottom:clamp(90px,10vw,150px)"><div class="wrap sh"><h2>${t('loved')}</h2><p>★★★★★ 4.9 / 5 — 2,340 reviews</p></div>
    <div class="rev"><div class="tr">${[...reviews, ...reviews].map(r => `<div class="rv"><div class="st">★★★★★</div><p>“${r[0]}”</p><small>${r[1]} · Verified buyer</small></div>`).join('')}</div></div>
    <div class="wrap press"><span>Vogue</span><span>Harper’s Bazaar</span><span>ELLE</span><span>Wallpaper*</span><span>GQ</span><span>Monocle</span></div></section>
  <section style="padding-bottom:clamp(90px,10vw,150px)"><div class="wrap"><div class="sh"><h2>${t('journal')}</h2><a href="#maison" class="btn btn-line">${t('read')} ${I.arrow}</a></div>
    <div class="jg">${JOURNAL.map(j => `<a class="jc" href="#maison"><div class="jim"><img src="${j.img}" alt="" loading="lazy"></div><h3>${j.t}</h3><p>${j.d}</p></a>`).join('')}</div></div></section>`;
}

/* ---- Mist canvas (coloured smoke + spray) ---- */
class Mist {
  constructor(cv) {
    this.cv = cv; this.x = cv.getContext('2d'); this.ps = []; this.sp = []; this.on = true;
    this.resize(); addEventListener('resize', this.rz = () => this.resize());
    for (let i = 0; i < 46; i++) this.ps.push(this.np(true));
    this.io = new IntersectionObserver(([e]) => this.on = e.isIntersecting); this.io.observe(cv);
    this.loop = this.loop.bind(this); gsap.ticker.add(this.loop);
  }
  resize() { const d = Math.min(devicePixelRatio, 1.5); this.w = this.cv.offsetWidth; this.h = this.cv.offsetHeight; this.cv.width = this.w * d; this.cv.height = this.h * d; this.x.setTransform(d, 0, 0, d, 0, 0); }
  color(hex) {
    const s = document.createElement('canvas'); s.width = s.height = 128; const c = s.getContext('2d');
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, hex + 'aa'); g.addColorStop(.5, hex + '33'); g.addColorStop(1, hex + '00');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128); this.spr = s;
  }
  np(init) { return { x: this.w * (.2 + Math.random() * .6), y: init ? Math.random() * this.h : this.h + 200, r: 160 + Math.random() * 320, vy: .15 + Math.random() * .45, ph: Math.random() * 6, a: .25 + Math.random() * .45 }; }
  burst(x, y) {
    for (let i = 0; i < 140; i++) { const an = -Math.PI / 2 + (Math.random() - .5) * 1.3, v = 3 + Math.random() * 9; this.sp.push({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, l: 1, s: 1 + Math.random() * 2.4 }); }
    for (let i = 0; i < 8; i++) this.ps.push({ x: x + (Math.random() - .5) * 80, y: y - Math.random() * 120, r: 80 + Math.random() * 160, vy: .9, ph: 0, a: .9, puff: 1 });
  }
  loop() {
    if (!this.on || !this.spr) return;
    const c = this.x, T = performance.now() / 1000; c.clearRect(0, 0, this.w, this.h);
    c.globalCompositeOperation = 'lighter';
    this.ps.forEach((p, i) => {
      p.y -= p.vy; p.x += Math.sin(T * .4 + p.ph) * .35;
      if (p.puff) { p.r += 1.6; p.a -= .012; if (p.a <= 0) this.ps.splice(i, 1); }
      else if (p.y < -p.r) Object.assign(p, this.np());
      c.globalAlpha = Math.max(0, p.a) * (p.puff ? .16 : .06); c.drawImage(this.spr, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    });
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#fff';
    this.sp = this.sp.filter(s => s.l > 0);
    this.sp.forEach(s => { s.x += s.vx; s.y += s.vy; s.vx *= .95; s.vy = s.vy * .95 - .02; s.l -= .012; c.globalAlpha = s.l * .8; c.beginPath(); c.arc(s.x, s.y, s.s, 0, 7); c.fill(); });
    c.globalAlpha = 1;
  }
  kill() { gsap.ticker.remove(this.loop); this.io.disconnect(); removeEventListener('resize', this.rz); }
}

let mist, cleanups = [];
function splitGiant(name) { return [...name].map(ch => `<span class="ch">${ch === ' ' ? '&nbsp;' : ch}</span>`).join(''); }
/* ---- live 3D hero (three.js) ---- */
let H3 = null;
function textTex(THREE, txt, col) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = 'italic 400 360px "Cormorant Garamond", Georgia, serif'; x.fillText(txt, 1024, 270, 2000);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
async function hero3D(hero, p0) {
  const THREE = await import('three'), B = await import('./bottle.js');
  await Promise.all([document.fonts.load('italic 400 60px "Cormorant Garamond"'), document.fonts.load('500 40px "Cormorant Garamond"'), document.fonts.load('600 20px Manrope')]).catch(() => {});
  const box = $('#h3d'); if (!box || !document.body.contains(box)) return null;
  const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, isTouch ? 1.25 : 1.6));
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace;
  box.appendChild(r.domElement);
  const scene = new THREE.Scene(); scene.environment = B.makeEnv(r);
  const cam = new THREE.PerspectiveCamera(22, 1, .1, 100);
  const dark = () => S.theme !== 'light';
  // backdrop (two layers for cross-fade)
  const mkBd = (col) => new THREE.Mesh(new THREE.PlaneGeometry(70, 44), new THREE.MeshBasicMaterial({ map: B.backdrop(col, dark()), transparent: true, opacity: 1, depthWrite: false, toneMapped: false }));
  let bd = mkBd(p0.c); bd.position.set(0, 2, -10); bd.renderOrder = -2; scene.add(bd);
  // giant name behind the glass (alphaTest => opaque pass => refracted through the flacon)
  const txtMat = new THREE.MeshBasicMaterial({ map: textTex(THREE, p0.name.split(' ')[0], dark() ? '#f4ede2' : '#16120e'), alphaTest: .45 });
  const txt = new THREE.Mesh(new THREE.PlaneGeometry(13, 3.25), txtMat); txt.position.set(0, 1.75, -3.2); scene.add(txt);
  // flacon
  const fl = new B.Flacon({ color: p0.c, name: p0.name, ml: 50 }); fl.p = p0; scene.add(fl.group);
  const sh = B.shadowBlob(dark() ? .7 : .45); scene.add(sh);
  const others = heroes.filter(h => h !== p0).map(h => { const f = new B.Flacon({ color: h.c, name: h.name, ml: 50 }); f.group.visible = false; f.p = h; scene.add(f.group); return f; });
  const all = [fl, ...others];
  // drifting gold dust (background motion)
  const DN = 700, dg = new THREE.BufferGeometry(), dp = new Float32Array(DN * 3), dv = new Float32Array(DN);
  for (let k = 0; k < DN; k++) { dp[k * 3] = (Math.random() - .5) * 30; dp[k * 3 + 1] = Math.random() * 16 - 3; dp[k * 3 + 2] = -10 + Math.random() * 13; dv[k] = .002 + Math.random() * .006; }
  dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dustMat = new THREE.PointsMaterial({ color: dark() ? 0xf3d9a0 : 0x9c7838, size: .055, transparent: true, opacity: .85, depthWrite: false, blending: dark() ? THREE.AdditiveBlending : THREE.NormalBlending });
  const dust = new THREE.Points(dg, dustMat); scene.add(dust);
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let frontK = 0;
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 2); rim.position.set(4, 3, -3); scene.add(rim);
  // orbiting ingredients
  const loader = new THREE.TextureLoader(), orbit = new THREE.Group(); scene.add(orbit);
  const ingMats = [];
  const setIngr = (p) => {
    while (orbit.children.length) orbit.remove(orbit.children[0]);
    p.ingr.slice(0, 3).forEach((k, i) => {
      const tx = loader.load(INGR[k].img, t => { t.colorSpace = THREE.SRGBColorSpace; const a = t.image.width / t.image.height; m.userData.bx = a > 1 ? 1 : a; m.userData.by = a > 1 ? 1 / a : 1; });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(.85, .85), new THREE.MeshBasicMaterial({ map: tx, alphaTest: .5 }));
      m.userData.ph = i * Math.PI * 2 / 3; m.userData.bx = m.userData.by = 1; orbit.add(m);
    });
  };
  setIngr(p0);
  const st = { rot: -0.4, drag: 0, vel: 0, ing: 0, t: 0, mx: 0, my: 0, sp: 0, spS: 0 };
  const resize = () => {
    const w = box.clientWidth, h = box.clientHeight; r.setSize(w, h, false); cam.aspect = w / h;
    const narrow = cam.aspect < .9; cam.fov = narrow ? 30 : 22; st.z0 = narrow ? 16.5 : 14.8; st.ly = narrow ? 1.7 : 1.4; cam.position.set(0, 1.8, st.z0); cam.lookAt(0, st.ly, 0);
    cam.updateProjectionMatrix(); txt.scale.setScalar(narrow ? .62 : .95);
  };
  resize(); addEventListener('resize', resize);
  // drag to rotate
  let down = false, lx = 0;
  box.addEventListener('pointerdown', e => { down = true; lx = e.clientX; box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove', e => { st.mx = e.clientX / innerWidth - .5; st.my = e.clientY / innerHeight - .5; if (!down) return; const d = (e.clientX - lx) * .012; lx = e.clientX; st.drag += d; st.vel = d; });
  box.addEventListener('pointerup', () => down = false);
  let vis = true; const io = new IntersectionObserver(([e]) => vis = e.isIntersecting); io.observe(box);
  const clock = new THREE.Clock();
  const loop = () => {
    if (!vis) return;
    const dt = Math.min(clock.getDelta(), .05); st.t += dt;
    if (!down) { st.vel *= .94; st.drag += st.vel; }
    st.spS += (st.sp - st.spS) * .1; const A = sm(.05, .42, st.spS), Bq = sm(.42, 1, st.spS), narrow = cam.aspect < .9;
    fl.group.rotation.y = st.rot + st.drag + Math.sin(st.t * .45) * .32;
    const R = narrow ? 2.3 : 2.85, ring = Bq * Math.PI * 2 * .8;
    all.forEach((f, k) => {
      const a = k * Math.PI * 2 / 5 - ring, x = Math.sin(a) * R * A, z = (Math.cos(a) * R - R) * A;
      if (k === 0) { f.group.position.set(x, Math.sin(st.t * 1.1) * .06, z); }
      else { f.group.visible = A > .002; f.group.position.set(x, -8 * (1 - A) + Math.sin(st.t * 1.1 + k) * .06, z); f.group.rotation.y = -.4 + Math.sin(st.t * .4 + k) * .3 + (1 - A) * 4 * (k % 2 ? 1 : -1); }
    });
    sh.position.x = fl.group.position.x; sh.position.z = fl.group.position.z; sh.scale.setScalar(1 - fl.group.position.y * .8); sh.visible = A < .5;
    if (!st.intro) { cam.position.z = st.z0 + A * (narrow ? 7 : 3); cam.position.y = 1.8 + A * 1.6; }
    cam.position.x += (st.mx * 1.2 - cam.position.x) * .04; cam.lookAt(0, st.ly - A * .2, -A * R * .8);
    const ta = sm(0, .22, A); txt.scale.y = txt.scale.x * (1 - ta); txt.position.y = 1.75 + ta * 1.5; txt.visible = ta < .99;
    const pa = dust.geometry.attributes.position.array; for (let k = 0; k < DN; k++) { pa[k * 3 + 1] += dv[k] + (st.sp - st.spS) * .3; if (pa[k * 3 + 1] > 13) pa[k * 3 + 1] = -3; if (pa[k * 3 + 1] < -3) pa[k * 3 + 1] = 13; }
    dust.geometry.attributes.position.needsUpdate = true; dust.rotation.y = st.t * .015;
    if (Bq > .02) { const nk = ((Math.round(ring / (Math.PI * 2 / 5)) % 5) + 5) % 5; if (nk !== frontK) { frontK = nk; api.onFront && api.onFront(all[nk].p || api.cur, all[nk]); } }
    orbit.children.forEach((m, i) => {
      const a = st.t * .35 + m.userData.ph, R = cam.aspect < .9 ? 1.9 : 2.5;
      m.position.set(Math.cos(a) * R, 1.45 + Math.sin(a * 2 + i) * .35, Math.sin(a) * R * .8);
      m.lookAt(cam.position); m.rotateZ(Math.cos(a) * .3);
      const s = Math.max(.001, st.ing * (1 - A) * (1 + Math.sin(a) * .12)); m.scale.set(m.userData.bx * s, m.userData.by * s, 1);
      m.visible = st.ing * (1 - A) > .01;
    });
    r.render(scene, cam);
  };
  gsap.ticker.add(loop);
  const api = {
    cam, fl,
    scroll(p) { st.sp = p; },
    fadeBd(col) { const nb = mkBd(col); nb.position.set(0, 2, -9.9); nb.material.opacity = 0; nb.renderOrder = -1; scene.add(nb); gsap.to(nb.material, { opacity: 1, duration: .9, onComplete: () => { scene.remove(bd); bd.material.map.dispose(); bd = nb; bd.renderOrder = -2; } }); },
    capScreen() { const v = new THREE.Vector3(); fl.cap.getWorldPosition(v); v.project(cam); const b = box.getBoundingClientRect(); return { x: (v.x + 1) / 2 * b.width, y: (1 - v.y) / 2 * b.height }; },
    ingIn(d = 1.4) { gsap.to(st, { ing: 1, duration: d, ease: 'elastic.out(1,.6)' }); },
    intro() {
      st.intro = true; gsap.fromTo(cam.position, { z: st.z0 + 9, y: 4 }, { z: st.z0, y: 1.8, duration: 2.4, ease: 'expo.out', onComplete: () => st.intro = false });
      gsap.fromTo(st, { rot: -Math.PI * 1.6 }, { rot: -.4, duration: 2.6, ease: 'expo.out' });
      api.ingIn(1.8);
    },
    cur: p0,
    swap(p, dir = 1) {
      api.cur = p;
      const tl = gsap.timeline();
      tl.to(st, { rot: st.rot + dir * Math.PI * 2, duration: 1.5, ease: 'power3.inOut' }, 0)
        .to(fl.group.position, { y: .5, duration: .75, ease: 'power2.out', yoyo: true, repeat: 1 }, 0)
        .to(st, { ing: 0, duration: .45, ease: 'power2.in' }, 0)
        ;
      const c = fl.glassMat.color.clone(), to = new THREE.Color(p.c), o = { k: 0 };
      tl.to(o, { k: 1, duration: .8, ease: 'none', onUpdate: () => fl.setColor('#' + c.clone().lerp(to, o.k).getHexString()) }, .3)
        .add(() => {
          fl.setLabel(p.name, 50); txtMat.map.dispose(); txtMat.map = textTex(THREE, p.name.split(' ')[0], dark() ? '#f4ede2' : '#16120e'); txtMat.needsUpdate = true;
          setIngr(p); fl.p = p; api.fadeBd(p.c);
          heroes.filter(h => h !== p).forEach((h, j) => { others[j].setColor(h.c); others[j].setLabel(h.name, 50); others[j].p = h; });
        }, .55)
        
        .to(st, { ing: 1, duration: 1.4, ease: 'elastic.out(1,.6)' }, .9);
      return tl;
    },
    theme(p) {
      bd.material.map = B.backdrop(p.c, dark()); bd.material.needsUpdate = true; dustMat.color.set(dark() ? 0xf3d9a0 : 0x9c7838); dustMat.blending = dark() ? THREE.AdditiveBlending : THREE.NormalBlending; dustMat.needsUpdate = true;
      txtMat.map = textTex(THREE, p.name.split(' ')[0], dark() ? '#f4ede2' : '#16120e'); txtMat.needsUpdate = true;
    },
    kill() { gsap.ticker.remove(loop); io.disconnect(); removeEventListener('resize', resize); r.dispose(); r.forceContextLoss?.(); }
  };
  return api;
}

function initHero() {
  const hero = $('#hero'); if (!hero) return;
  let i = 0, busy = false, size = 50, auto;
  mist = new Mist($('#mist')); mist.color(heroes[0].c);
  const upd = p => {
    $('#hIdx').textContent = '0' + (heroes.indexOf(p) + 1);
    $('#hName').textContent = p.name; $('#hLine').textContent = p.line;
    $('#hNotes').innerHTML = `<div><span>${t('top')}</span>${p.top}</div><div><span>${t('heart')}</span>${p.heart}</div><div><span>${t('base')}</span>${p.base}</div>`;
    $('#hPrice').textContent = money(p.price * SIZES.find(s => s[0] === size)[1]);
    $$('#thumbs button').forEach((b, k) => b.classList.toggle('on', k === heroes.indexOf(p)));
  };
  const ready = hero3D(hero, heroes[0]).then(api => { H3 = api; return api; }).catch(err => {
    console.warn('3D unavailable', err);
    $('#h3d').innerHTML = `<img class="h3d-fallback" src="${heroes[0].dark}" alt="${heroes[0].name}">`; return null;
  });
  function go(n, dir = 1) {
    if (busy) return; n = (n + heroes.length) % heroes.length; if (n === i) return;
    busy = true; i = n; const p = heroes[n];
    hero.style.setProperty('--c', p.c); hero.style.setProperty('--deep', p.deep); hero.style.setProperty('--pale', p.pale);
    mist.color(p.c);
    gsap.timeline({ onComplete: () => { busy = false; startAuto(); } })
      .to('.h-left>*:not(.idx), .h-right .price', { y: -18, opacity: 0, stagger: .04, duration: .4 }, 0)
      .add(() => upd(p), .5)
      .to('.h-left>*:not(.idx), .h-right .price', { y: 0, opacity: 1, stagger: .05, duration: .8, ease: 'expo.out' }, .55)
      .add(() => { if (H3) H3.swap(p, dir); else { const im = $('.h3d-fallback'); if (im) im.src = p.dark; } }, 0)
      .to({}, { duration: 1.5 }, 0);
    gsap.fromTo('#hIdx', { yPercent: 100 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .8, delay: .5, ease: 'expo.out' });
  }
  const startAuto = () => {
    if (auto) auto.kill();
    const rect = $$('#thumbs rect')[i]; $$('#thumbs rect').forEach(r => gsap.set(r, { strokeDashoffset: 1 }));
    auto = gsap.fromTo(rect, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 8, ease: 'none', onComplete: () => go(i + 1, 1) });
  };
  $('#hNext').onclick = () => go(i + 1, 1);
  $('#hPrev').onclick = () => go(i - 1, -1);
  $('#thumbs').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i, +b.dataset.i > i ? 1 : -1); };
  $('#hSizes').onclick = e => { const b = e.target.closest('button'); if (!b) return; size = +b.dataset.s; $$('#hSizes button').forEach(x => x.classList.toggle('on', x === b)); $('#hMl').textContent = size; $('#hPrice').textContent = money(heroes[i].price * SIZES.find(s => s[0] === size)[1]); };
  $('#hAdd').onclick = () => addToBag(heroes[i].id, size, 1, $('#thumbs .on img'));
  const spray = () => { if (!H3) return; const c = H3.capScreen(); mist.burst(c.x - 10, c.y - 10); };
  $('#spray').onclick = spray;
  const kd = e => { if (lenis.scroll < innerHeight * .5) { if (e.key === 'ArrowRight') go(i + 1, 1); if (e.key === 'ArrowLeft') go(i - 1, -1); } };
  addEventListener('keydown', kd); cleanups.push(() => removeEventListener('keydown', kd));
  gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: () => '+=' + innerHeight * 3.6, pin: true, scrub: true,
      onUpdate: s => { H3 && H3.scroll(s.progress); if (auto) { if (s.progress > .02 && !auto.paused()) auto.pause(); else if (s.progress <= .02 && auto.paused() && !busy) auto.resume(); } } } })
    .to('.hero-ui, .drag, .badge', { opacity: 0, y: -50, duration: .1 }, 0).to('.moon', { scale: 1.8, opacity: 0, duration: .3 }, 0)
    .fromTo('.rt', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: .12 }, .26).to('.rt', { opacity: 0, y: -50, duration: .1 }, .4)
    .fromTo('.rc', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: .1 }, .46).to({}, { duration: .44 }, .56);
  ready.then(api => { if (!api) return; api.onFront = (p) => {
    const k = heroes.indexOf(p); $('#rcIdx').textContent = `0${k + 1} / 0${heroes.length}`;
    gsap.fromTo('#rcName, #rcNotes, .rcb', { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: .05, duration: .6, ease: 'expo.out' });
    $('#rcName').textContent = p.name; $('#rcNotes').textContent = p.top + ' · ' + p.heart; $('#rcPrice').textContent = money(p.price); $('#rcBtn').href = '#p-' + p.id;
    api.fadeBd(p.c); mist.color(p.c); }; });
  cleanups.push(() => { mist.kill(); auto && auto.kill(); if (H3) { H3.kill(); H3 = null; } });
  hero._intro = () => {
    upd(heroes[0]);
    ready.then(api => api && api.intro());
    gsap.timeline()
      .from('.hero .moon', { scale: .3, opacity: 0, duration: 1.8, ease: 'expo.out' }, 0)
      .from('.hero-ui .h-left>*, .hero-ui .h-right>*, .h-bot>*, .badge, .drag', { y: 30, opacity: 0, stagger: .05, duration: 1, ease: 'expo.out' }, .6)
      .add(() => { startAuto(); ready.then(() => setTimeout(spray, 900)); }, 1.2);
  };
}

async function lab3D() {
  const box = $('#flask'); if (!box) return null;
  const THREE = await import('three'), B = await import('./bottle.js');
  if (!document.body.contains(box)) return null;
  const r = new THREE.WebGLRenderer({ antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace; box.prepend(r.domElement);
  const sc = new THREE.Scene(); sc.environment = B.makeEnv(r);
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ map: B.backdrop('#8a6a44', true), toneMapped: false })); bd.position.set(0, 2, -8); sc.add(bd);
  const fl = new B.Flacon({ color: '#d4922e', name: 'Bespoke Blend', ml: 50, engrave: $('#engIn').value }); sc.add(fl.group); sc.add(B.shadowBlob(.7));
  const l1 = new THREE.DirectionalLight(0xffffff, 1.4); l1.position.set(-3, 5, 4); sc.add(l1);
  const cam = new THREE.PerspectiveCamera(24, 1, .1, 100); cam.position.set(0, 1.7, 11.5); cam.lookAt(0, 1.3, 0);
  const rs = () => { const w = box.clientWidth, h = box.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  rs(); addEventListener('resize', rs);
  const st = { d: 0, v: 0, t: 0, lv: .85 }; let down = false, lx = 0;
  box.addEventListener('pointerdown', e => { down = true; lx = e.clientX; box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove', e => { if (down) { st.v = (e.clientX - lx) * .012; st.d += st.v; lx = e.clientX; } });
  box.addEventListener('pointerup', () => down = false);
  let vis = false; const io = new IntersectionObserver(([e]) => vis = e.isIntersecting); io.observe(box);
  const LH = 1.42, loop = () => { if (!vis) return; st.t += .016; if (!down) { st.v *= .94; st.d += st.v + .003; }
    fl.group.rotation.y = -.4 + st.d; r.render(sc, cam); };
  gsap.ticker.add(loop);
  return {
    color(h) { const c = fl.glassMat.color.clone(), to = new THREE.Color(h), o = { k: 0 }; gsap.to(o, { k: 1, duration: .9, onUpdate: () => fl.setColor('#' + c.clone().lerp(to, o.k).getHexString()) }); gsap.fromTo(st, { v: .18 }, { v: 0, duration: 1 }); },
    level(v) { gsap.to(fl.glassMat, { attenuationDistance: .35 + (1 - v) * 2.2, duration: .6, ease: 'power3.out' }); },
    engrave(txt) { fl.setLabel('Bespoke Blend', 50, txt); },
    kill() { gsap.ticker.remove(loop); io.disconnect(); removeEventListener('resize', rs); r.dispose(); }
  };
}

function initHome() {
  initHero();
  /* manifesto word scrub */
  gsap.to('#mf .w', { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '#mf', start: 'top 80%', end: 'bottom 45%', scrub: true } });
  gsap.from('#mf .pill', { width: 0, scrollTrigger: { trigger: '#mf', start: 'top 70%', end: 'center 50%', scrub: true } });

  /* anatomy pinned story */
  const an = $('#anat'), bgs = $$('.bgs img', an), lys = $$('.layer>div', an), rails = $$('.rail div', an), ings = $$('.ing', an), tint = $('#ab img');
  const cols = ['hue-rotate(0deg) saturate(1.1)', 'hue-rotate(-28deg) saturate(1.2)', 'hue-rotate(-12deg) sepia(.45) brightness(.82)'];
  const atl = gsap.timeline({ scrollTrigger: { trigger: an, start: 'top top', end: '+=300%', scrub: 1, pin: true, onUpdate: s => { const k = Math.min(2, Math.floor(s.progress * 3)); rails.forEach((r, j) => r.classList.toggle('on', j === k)); } } });
  gsap.set('#ab', { xPercent: -50, yPercent: -50 });
  atl.fromTo('#ab', { scale: .7, rotate: -8, y: 80 }, { scale: 1, rotate: 0, y: 0, duration: 1 }, 0);
  [0, 1, 2].forEach(k => {
    const at = k * 3;
    atl.to(bgs[k], { opacity: 1, scale: 1, duration: 1.4 }, at)
      .fromTo(lys[k], { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1 }, at + .3)
      .fromTo(ings[k], { opacity: 0, xPercent: 160, yPercent: 40, rotate: 60, scale: .4 }, { opacity: 1, xPercent: 0, yPercent: 0, rotate: -8, scale: 1, duration: 1.4, ease: 'power2.out' }, at + .2)
      .to(tint, { filter: cols[k] + ' drop-shadow(0 50px 60px rgba(0,0,0,.6))', duration: 1 }, at + .2)
      .to('#ab', { rotateY: k * 0, rotate: [0, 6, -4][k], scale: [1, 1.08, .96][k], duration: 1.2 }, at + .2);
    if (k < 2) atl.to(lys[k], { opacity: 0, y: -60, duration: .8 }, at + 2.4).to(ings[k], { opacity: 0, xPercent: -220, yPercent: -60, rotate: -40, scale: .5, duration: 1.2 }, at + 2.3).to(bgs[k], { opacity: 0, duration: 1 }, at + 2.6);
  });
  atl.to({}, { duration: .6 });

  /* horizontal collection */
  const track = $('#track');
  gsap.to(track, { x: () => -(track.scrollWidth - innerWidth + innerWidth * .04), ease: 'none', scrollTrigger: { trigger: '#hz', start: 'top top', end: () => '+=' + (track.scrollWidth - innerWidth), scrub: 1, pin: true, invalidateOnRefresh: true } });
  gsap.from('#track .pc', { y: 120, opacity: 0, stagger: .08, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '#hz', start: 'top 70%' } });

  /* lab */
  const lab = $('#lab'), liq = $('.liq', lab);
  const bubbles = () => { for (let k = 0; k < 14; k++) { const b = document.createElement('i'); b.className = 'bub'; const s = 4 + Math.random() * 10; Object.assign(b.style, { width: s + 'px', height: s + 'px', left: 38 + Math.random() * 24 + '%', bottom: '18%' }); $('#flask').appendChild(b); gsap.to(b, { y: -(120 + Math.random() * 200), x: (Math.random() - .5) * 40, opacity: 0, duration: 1.4 + Math.random(), ease: 'power1.out', onComplete: () => b.remove() }); } };
  $('#moods').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('#moods button').forEach(x => x.classList.toggle('on', x === b)); bubbles(); L3 && L3.color(b.dataset.m); };
  let L3 = null, et; lab3D().then(a => { L3 = a; if (a) cleanups.push(() => a.kill()); }).catch(e => console.warn(e));
  $('#lvl').oninput = e => L3 && L3.level(.3 + (e.target.value - 10) / 50 * .7);
  $('#engIn').oninput = e => { clearTimeout(et); et = setTimeout(() => L3 && L3.engrave(e.target.value), 180); };
  $('#labAdd').onclick = () => { const m = $('#moods .on'); addToBag('bespoke-' + m.textContent.trim().toLowerCase() + '-' + ($('#engIn').value || 'x'), 50, 1, null, { name: 'Bespoke ' + m.textContent.trim() + ($('#engIn').value ? ' · “' + $('#engIn').value + '”' : ''), img: 'img/r/eau-de-verre-a.webp', c: m.dataset.m, price: 240 }); };
  gsap.from('#flask', { yPercent: 12, opacity: 0, scrollTrigger: { trigger: lab, start: 'top bottom', end: 'top 40%', scrub: true } });

  /* full-screen image that zooms out into a 15-image gallery */
  const xg = $('#xg'), tiles = $$('#xg .t'), cimg = $('#xg .c');
  const coverScale = () => { const r = cimg.getBoundingClientRect(), g = xg.getBoundingClientRect(); return Math.max(innerWidth / (r.width / (gsap.getProperty(xg, 'scale') || 1)), innerHeight / (r.height / (gsap.getProperty(xg, 'scale') || 1))) * 1.02; };
  const xtl = gsap.timeline({ scrollTrigger: { trigger: '#xf', start: 'top top', end: () => '+=' + innerHeight * 3, scrub: 1, pin: true, invalidateOnRefresh: true } });
  xtl.fromTo(xg, { scale: () => coverScale() }, { scale: 1, duration: 1, ease: 'power2.inOut' }, .25)
    .fromTo('#xg .t:not(.c)', { opacity: 0, x: (i, el) => (el.offsetLeft + el.offsetWidth / 2 - innerWidth / 2) * .9, y: (i, el) => (el.offsetTop + el.offsetHeight / 2 - innerHeight / 2) * .9, rotate: () => gsap.utils.random(-14, 14) }, { opacity: 1, x: 0, y: 0, rotate: 0, stagger: { each: .03, from: 'center' }, duration: .8, ease: 'power3.out' }, .35)
    .fromTo('#xg img', { scale: 1.5 }, { scale: 1, duration: 1.3, ease: 'none' }, .2)
    .to('.xf .c1', { opacity: 0, y: -60, duration: .25 }, .2)
    .to('#xg .t:nth-child(5n+1), #xg .t:nth-child(5n+3), #xg .t:nth-child(5n+5)', { yPercent: -14, duration: .8, ease: 'none' }, 1.25)
    .to('#xg .t:nth-child(5n+2), #xg .t:nth-child(5n+4)', { yPercent: 14, duration: .8, ease: 'none' }, 1.25)
    .to(xg, { filter: 'brightness(.42)', duration: .4 }, 1.4)
    .fromTo('.xf .c2', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: .4 }, 1.55)
    .to({}, { duration: .3 });

  /* 3D tilt on showcase images */
  if (!isTouch) $$('.ag .ai').forEach(ai => { const im = $('img', ai); ai.onmousemove = e => { const r = ai.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; gsap.to(ai, { rotateY: x * 14, rotateX: -y * 10, transformPerspective: 900, duration: .9, ease: 'power3.out' }); gsap.to(im, { x: -x * 24, y: -y * 18, duration: .9 }); }; ai.onmouseleave = () => { gsap.to(ai, { rotateY: 0, rotateX: 0, duration: 1.2 }); gsap.to(im, { x: 0, y: 0, duration: 1.2 }); }; });
  /* attar room */
  gsap.from('#attar .ai img', { scale: 1.25, ease: 'none', scrollTrigger: { trigger: '#attar', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('#attar .pc', { y: 80, opacity: 0, stagger: .1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '#attar .ag2', start: 'top 85%' } });
  /* gift parallax */
  gsap.to('#gimg', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '#gimg', start: 'top bottom', end: 'bottom top', scrub: true } });
  /* reveal headings */
  $$('.sh h2, .jc, .rv').forEach(el => gsap.from(el, { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
  quiz();
}

/* ---- scent finder ---- */
function quiz() {
  const el = $('#quiz'); if (!el) return;
  const Q = [['How should it feel?', 'mood', [['Warm', 'warm', 'Amber, vanilla, spice'], ['Fresh', 'fresh', 'Citrus, sea, green'], ['Floral', 'floral', 'Rose, jasmine, violet'], ['Soft', 'soft', 'Musk, iris, cashmere']]],
  ['When will you wear it?', 'time', [['By day', 'day', 'Office, brunch, travel'], ['After dark', 'night', 'Dinners, evenings, events']]],
  ['How present should it be?', 'inten', [['A whisper', 'soft', 'Close to the skin'], ['A statement', 'bold', 'Noticed across the room']]]];
  const A = {}; let step = 0;
  const side = `<div><div class="eyebrow">✦ ${t('finder')}</div><h2 class="serif" style="font-size:clamp(40px,4.4vw,68px);line-height:1;margin:16px 0">${t('quizt')}</h2><p style="color:var(--mut)">${t('quizp')}</p></div>`;
  const draw = () => {
    if (step < 3) {
      const [q, key, opts] = Q[step];
      el.innerHTML = side + `<div><div class="qsteps">${[0, 1, 2].map(k => `<i class="${k <= step ? 'on' : ''}"></i>`).join('')}</div><div class="qq"><h3>${q}</h3><div class="qo">${opts.map(o => `<button data-v="${o[1]}"><b>${o[0]}</b><small>${o[2]}</small></button>`).join('')}</div></div></div>`;
      gsap.from('.qq>*, .qo button', { y: 30, opacity: 0, stagger: .06, duration: .7, ease: 'expo.out' });
      $('.qo', el).onclick = e => { const b = e.target.closest('button'); if (!b) return; A[key] = b.dataset.v; step++; gsap.to('.qq', { x: -40, opacity: 0, duration: .35, onComplete: draw }); };
    } else {
      const best = PRODUCTS.filter(p => !p.set).map(p => ({ p, s: (p.mood === A.mood ? 3 : 0) + (p.time === A.time ? 1 : 0) + (p.inten === A.inten ? 1 : 0) })).sort((a, b) => b.s - a.s)[0].p;
      store.set('profile', A);
      el.innerHTML = side + `<div class="qres" style="--pc:${best.c}"><div class="qb"><img src="${best.img}" alt="${best.name}"></div><div><div class="eyebrow">${t('match')} · 96%</div><h3 class="serif" style="font-size:52px;font-weight:400;line-height:1;margin:10px 0">${best.name}</h3><p style="color:var(--mut);margin-bottom:22px">${best.line}</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-solid" data-add="${best.id}">${t('add')} · ${money(best.price)}</button><a class="btn btn-line" href="#p-${best.id}">Discover</a><button class="btn btn-line" id="qagain">${t('again')}</button></div></div></div>`;
      gsap.from('.qb img', { y: 80, rotate: -20, opacity: 0, duration: 1.4, ease: 'expo.out' });
      gsap.from('.qres>div:last-child>*', { y: 30, opacity: 0, stagger: .08, duration: 1, ease: 'expo.out' });
      $('#qagain').onclick = () => { step = 0; draw(); };
    }
  };
  draw();
}

/* ================= SHOP ================= */
function shopView() {
  const fams = ['all', ...new Set(PRODUCTS.map(p => p.fam))];
  return `<section class="wrap page-top"><div class="eyebrow">✦ ${PRODUCTS.length} ${t('edp')}</div><h1>${t('shop')}</h1><p>${t('collp')}</p></section>
  <section class="wrap" style="padding-bottom:120px"><div class="filters" id="filters">${fams.map((f, i) => `<button class="chip ${i ? '' : 'on'}" data-f="${f}">${f === 'all' ? t('all') : f}</button>`).join('')}
  <select id="sort" aria-label="${t('sort')}"><option value="f">${t('sort')}: Featured</option><option value="a">Price ↑</option><option value="d">Price ↓</option></select></div><div class="grid" id="grid"></div></section>`;
}
function initShop() {
  let f = 'all', so = 'f';
  const draw = () => {
    let L = PRODUCTS.filter(p => f === 'all' || p.fam === f);
    if (so === 'a') L = [...L].sort((a, b) => a.price - b.price); if (so === 'd') L = [...L].sort((a, b) => b.price - a.price);
    $('#grid').innerHTML = L.map(card).join('');
    gsap.from('#grid .pc', { y: 60, opacity: 0, stagger: .06, duration: 1, ease: 'expo.out' });
    ScrollTrigger.refresh();
  };
  $('#filters').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; f = b.dataset.f; $$('.chip').forEach(c => c.classList.toggle('on', c === b)); draw(); };
  $('#sort').onchange = e => { so = e.target.value; draw(); };
  draw();
  gsap.from('.page-top>*', { y: 80, opacity: 0, stagger: .1, duration: 1.3, ease: 'expo.out' });
}

/* ================= PRODUCT ================= */
function productView(id) {
  const p = P(id) || PRODUCTS[0];
  const views = [p.dark, p.img, ['img/a-ember.webp', 'img/a-rose.webp', 'img/a-gold.webp', 'img/a-obsidian.webp'][PRODUCTS.indexOf(p) % 4]];
  const rel = PRODUCTS.filter(x => x.id !== p.id && x.fam === p.fam).concat(PRODUCTS.filter(x => x.id !== p.id && x.fam !== p.fam)).slice(0, 4);
  return `<section class="wrap pd" style="--pc:${p.c}"><div class="gal" id="gal"><img id="gimg2" src="${p.dark}" alt="${p.name}"><div class="vt">${views.map((v, i) => `<button class="${i ? '' : 'on'}" data-v="${v}" aria-label="View ${i + 1}"></button>`).join('')}</div></div>
  <div class="info"><a href="#shop" class="eyebrow">← ${t('shop')} / ${p.fam}</a><h1>${p.name}</h1><p class="lead">${p.line}</p>
  <div class="price" style="margin-top:28px"><span id="pp">${money(p.price)}</span><small>${t('edp')} · <span id="pml">${p.attar ? 12 : 50}</span> ml · ★★★★★ 4.9</small></div>
  <div class="sizes" id="psz" style="margin-top:20px">${sizesFor(p).map(s => `<button class="${s[1] === 1 ? 'on' : ''}" data-s="${s[0]}">${s[0]} ml</button>`).join('')}</div>
  <div class="buy"><div class="qty"><button id="qm">−</button><span id="qv">1</span><button id="qp">+</button></div><button class="btn btn-solid" id="padd" style="flex:1;justify-content:center">${t('add')} ${I.arrow}</button><button class="ib pc-w wl ${S.wish.includes(p.id) ? 'on' : ''}" data-wish="${p.id}" style="border:1px solid var(--line);width:50px;height:50px" aria-label="Wishlist">${I.heart}</button></div>
  <a class="btn btn-line" style="margin-top:10px;width:100%;justify-content:center" target="_blank" href="${waLink('Hello, I have a question about ' + p.name)}">Ask on WhatsApp</a>
  <div class="perks"><div><b>Free express</b>over $150</div><div><b>2 samples</b>with every order</div><div><b>30-day</b>free returns</div></div>
  <div class="pyr"><div><span>${t('top')}</span>${p.top}</div><div><span>${t('heart')}</span>${p.heart}</div><div><span>${t('base')}</span>${p.base}</div></div>
  <div class="meters">${[['Longevity', p.inten === 'bold' ? .9 : .65], ['Sillage', p.inten === 'bold' ? .82 : .5], ['Warmth', p.mood === 'warm' ? .9 : p.mood === 'fresh' ? .3 : .55]].map(m => `<div class="meter">${m[0]}<i><b style="transform:scaleX(${m[1]})"></b></i></div>`).join('')}</div>
  <div class="acc"><details open><summary>The story</summary><p>${p.line} Composed in our Grasse atelier from natural absolutes and responsibly sourced materials, then aged for six weeks before bottling.</p></details>
  <details><summary>Ingredients</summary><p>Alcohol denat., parfum (fragrance), aqua, ${p.top}, ${p.heart}, ${p.base}. Vegan and cruelty-free.</p></details>
  <details><summary>Shipping & returns</summary><p>Free express shipping on orders over $150 to the US, UK, Canada and EU. Free returns within 30 days.</p></details></div></div></section>
  <section class="wrap" style="padding:60px 0 120px"><div class="sh"><h2>You may also love</h2></div><div class="grid">${rel.map(card).join('')}</div></section>`;
}
function initProduct(id) {
  const p = P(id) || PRODUCTS[0]; let size = p.attar ? 12 : 50, q = 1;
  const g = $('#gal'), gi = $('#gimg2');
  if (!isTouch) { g.onmousemove = e => { const r = g.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; gsap.to(gi, { scale: 1.08, x: -x * 30, y: -y * 30, duration: 1.2, ease: 'power3.out' }); }; g.onmouseleave = () => gsap.to(gi, { scale: 1, x: 0, y: 0, duration: 1.2 }); }
  $('.vt', g).onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('.vt button').forEach(x => x.classList.toggle('on', x === b)); gsap.to(gi, { opacity: 0, scale: .9, duration: .3, onComplete: () => { gi.src = b.dataset.v; gsap.to(gi, { opacity: 1, scale: 1, duration: .6, ease: 'expo.out' }); } }); };
  const pr = () => $('#pp').textContent = money(p.price * sizesFor(p).find(s => s[0] === size)[1] * q);
  $('#psz').onclick = e => { const b = e.target.closest('button'); if (!b) return; size = +b.dataset.s; $$('#psz button').forEach(x => x.classList.toggle('on', x === b)); $('#pml').textContent = size; pr(); };
  $('#qm').onclick = () => { q = Math.max(1, q - 1); $('#qv').textContent = q; pr(); };
  $('#qp').onclick = () => { q++; $('#qv').textContent = q; pr(); };
  $('#padd').onclick = () => addToBag(p.id, size, q, gi);
  gsap.from(gi, { y: 120, rotate: -12, opacity: 0, duration: 1.6, ease: 'expo.out' });
  gsap.from('.pd .info>*', { y: 40, opacity: 0, stagger: .05, duration: 1.1, ease: 'expo.out' });
  gsap.from('.meter b', { scaleX: 0, duration: 1.6, stagger: .15, ease: 'expo.out', delay: .5 });
}

/* ================= MAISON ================= */
const maisonView = () => `<section class="about-hero"><img src="img/a-obsidian.webp" alt="" id="mimg"><div><div class="eyebrow" style="color:#d8b77c">✦ Since 1998</div><h1>The Maison<br><span class="it">of the Moon</span></h1></div></section>
  <section class="pad"><div class="wrap split"><img src="img/a-prism.webp" alt="Glass flacon in coloured light" loading="lazy"><div><div class="eyebrow">Grasse, France</div><h2>Three generations of noses, one obsession.</h2><p>SÉLÈNE was founded by perfumer Hélène Moreau in a small atelier above the flower fields of Grasse. Today our house still composes every fragrance by hand, using natural absolutes, rare resins and the slow patience of six-week maturation.</p><p>We bottle in refillable glass, sourced in France, and ship from London, New York and Toronto.</p></div></div></section>
  <section class="wrap" style="padding-bottom:120px"><div class="stats">${[['28', 'Years of craft'], ['140+', 'Raw materials'], ['6 wk', 'Maturation'], ['32', 'Countries']].map(s => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join('')}</div></section>
  <section class="wrap" style="padding-bottom:140px"><div class="sh"><h2>Our timeline</h2></div><div class="tl">${[['1998', 'Hélène Moreau opens the Grasse atelier.'], ['2006', 'Ambre Lunaire launches and becomes our signature.'], ['2015', 'First boutique opens in Paris, Rue Saint-Honoré.'], ['2021', 'The Bespoke Lab begins blending personal fragrances.'], ['2026', 'Express delivery across the US, UK and Canada.']].map(r => `<div><b>${r[0]}</b><p style="color:var(--mut);font-size:17px">${r[1]}</p></div>`).join('')}</div></section>
  <section class="wrap" style="padding-bottom:140px"><div class="split"><div><div class="eyebrow">Atelier</div><h2>Visit us for a private consultation.</h2><p>Book a 45-minute session with a SÉLÈNE perfumer — in boutique or by video call.</p><a href="#contact" class="btn btn-solid" style="margin-top:26px">${t('contact')} ${I.arrow}</a></div><img src="img/a-forest.webp" alt="" loading="lazy"></div></section>`;
function initMaison() {
  gsap.from('.about-hero h1, .about-hero .eyebrow', { y: 120, opacity: 0, stagger: .12, duration: 1.6, ease: 'expo.out' });
  gsap.to('#mimg', { yPercent: 15, ease: 'none', scrollTrigger: { trigger: '.about-hero', start: 'top top', end: 'bottom top', scrub: true } });
  $$('.split img').forEach(im => gsap.from(im, { clipPath: 'inset(100% 0 0 0)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: im, start: 'top 80%' } }));
  $$('.stats b').forEach(b => { const n = parseFloat(b.textContent), suf = b.textContent.replace(/[\d.]/g, ''), o = { v: 0 }; gsap.to(o, { v: n, duration: 2, ease: 'power2.out', scrollTrigger: { trigger: b, start: 'top 90%' }, onUpdate: () => b.textContent = Math.round(o.v) + suf }); });
  $$('.tl div').forEach(d => gsap.from(d, { x: -60, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: d, start: 'top 90%' } }));
}

/* ================= PORTAL ================= */
function portalView() {
  if (!S.user) return `<section class="login"><div class="eyebrow">✦ ${t('portal')}</div><h1>${t('login')}</h1><p style="color:var(--mut);margin:16px 0 30px">Track orders, manage your scent subscription and collect Lune points. <br><b>Demo:</b> use any email and password.</p>
    <form id="lf"><div class="field"><label>Email</label><input type="email" required value="client@example.com"></div><div class="field"><label>Password</label><input type="password" required value="demo1234"></div>
    <button class="btn btn-solid" style="width:100%;justify-content:center">${t('signin')} ${I.arrow}</button></form><p style="color:var(--mut);font-size:13px;margin-top:16px;text-align:center">New here? Signing in creates your account.</p></section>`;
  return `<section class="wrap portal"><aside class="side" id="ptabs"><div class="who"><small style="color:var(--mut)">Welcome back</small><b>${S.user.name}</b><small style="color:var(--accent)">✦ Gold member</small></div>
    ${[['ov', 'Overview'], ['or', 'Orders'], ['wl', 'Wishlist'], ['sub', 'Subscription'], ['pr', 'Scent profile'], ['out', 'Sign out']].map((x, i) => `<button data-tab="${x[0]}" class="${i ? '' : 'on'}">${x[1]}</button>`).join('')}</aside><div id="pbody"></div></section>`;
}
function initPortal() {
  if (!S.user) { $('#lf').onsubmit = e => { e.preventDefault(); const em = $('#lf input').value; S.user = { email: em, name: em.split('@')[0].replace(/^\w/, c => c.toUpperCase()) }; if (!S.orders.length) S.orders = [{ n: 'SL-20418', d: 'Oct 12, 2026', items: 'Ambre Lunaire 50 ml', tot: 185, st: 'Delivered' }, { n: 'SL-20977', d: 'Nov 18, 2026', items: 'Rose Écarlate 100 ml', tot: 283, st: 'In transit' }]; save(); route(); }; gsap.from('.login>*', { y: 40, opacity: 0, stagger: .08, duration: 1, ease: 'expo.out' }); return; }
  const prof = store.get('profile', null);
  const pts = 1240 + S.orders.reduce((a, o) => a + Math.round(o.tot), 0);
  const tabs = {
    ov: () => `<h2 class="ph2">Overview</h2><div class="cards"><div class="kp"><small>Lune points</small><b>${pts.toLocaleString()}</b><div class="tier"><i style="width:${Math.min(100, pts / 30)}%"></i></div><small style="letter-spacing:0;text-transform:none;font-weight:500">${Math.max(0, 3000 - pts)} points to Platinum</small></div><div class="kp"><small>Orders</small><b>${S.orders.length}</b></div><div class="kp"><small>Wishlist</small><b>${S.wish.length}</b></div></div>
      <div class="kp" style="margin-top:16px;display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap"><div><small>Next delivery</small><b style="font-size:30px">Discovery box · Dec 1</b></div><a class="btn btn-solid" href="#shop">Shop new arrivals ${I.arrow}</a></div>`,
    or: () => `<h2 class="ph2">Orders</h2><table><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr>${S.orders.map(o => `<tr><td>${o.n}</td><td>${o.d}</td><td>${o.items}</td><td>${money(o.tot)}</td><td><span class="stt">${o.st}</span></td></tr>`).join('')}</table>`,
    wl: () => `<h2 class="ph2">Wishlist</h2>${S.wish.length ? `<div class="grid">${S.wish.map(w => P(w)).filter(Boolean).map(card).join('')}</div>` : `<p style="color:var(--mut)">Tap the ♡ on any fragrance to save it here.</p>`}`,
    sub: () => `<h2 class="ph2">Scent subscription</h2><div class="kp"><small>Plan</small><b style="font-size:32px">Monthly Discovery · ${money(29)}/mo</b><p style="color:var(--mut);margin:10px 0 20px">Four 2 ml vials each month, chosen by a perfumer from your scent profile. Pause or cancel anytime.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-solid" onclick="toast('✦ Subscription paused for one month')">Pause next box</button><button class="btn btn-line" onclick="toast('✦ Delivery date updated')">Change date</button></div></div>`,
    pr: () => `<h2 class="ph2">Scent profile</h2>${prof ? `<div class="cards">${Object.entries(prof).map(([k, v]) => `<div class="kp"><small>${{ mood: 'Mood', time: 'Moment', inten: 'Presence' }[k]}</small><b style="font-size:34px;text-transform:capitalize">${v}</b></div>`).join('')}</div>` : `<p style="color:var(--mut)">Take the <a href="#finder" style="text-decoration:underline">Scent Finder</a> to build your profile.</p>`}`
  };
  const show = k => { if (k === 'out') { S.user = null; save(); return route(); } $('#pbody').innerHTML = tabs[k](); $$('#ptabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === k)); gsap.from('#pbody>*', { y: 30, opacity: 0, stagger: .06, duration: .8, ease: 'expo.out' }); };
  $('#ptabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) show(b.dataset.tab); };
  show('ov');
}

/* ================= CONTACT ================= */
const contactView = () => `<section class="wrap page-top"><div class="eyebrow">✦ ${t('contact')}</div><h1>We would love<br><span class="it">to hear from you</span></h1></section>
  <section class="wrap cgrid"><form id="cform"><div class="row2"><div class="field"><label>Name</label><input required></div><div class="field"><label>Email</label><input type="email" required></div></div>
  <div class="field"><label>Topic</label><select><option>Choosing a fragrance</option><option>My order</option><option>Bespoke Lab</option><option>Corporate gifting</option><option>Wholesale</option></select></div>
  <div class="field"><label>Message</label><textarea rows="6" required></textarea></div><button class="btn btn-solid">${t('send')} ${I.arrow}</button></form>
  <div class="cinfo"><div><small>Boutique</small><p>Grasse · Paris · London</p></div><div><small>WhatsApp</small><p><a href="${waLink()}" target="_blank">+${SITE.whatsapp}</a></p></div><div><small>Email</small><p><a href="mailto:${SITE.email}">${SITE.email}</a></p></div><div><small>Hours</small><p>Mon–Sat · 10:00–19:00</p></div></div></section>`;
function initContact() {
  $('#cform').onsubmit = e => { e.preventDefault(); e.target.reset(); toast('✦ Message sent — a perfumer will reply within 24 hours'); };
  gsap.from('.page-top h1, .cgrid>*', { y: 60, opacity: 0, stagger: .1, duration: 1.2, ease: 'expo.out' });
}

/* ================= CHECKOUT ================= */
function checkoutView() {
  if (!S.bag.length) return `<section class="wrap page-top"><h1>${t('empty')}</h1><a href="#shop" class="btn btn-solid" style="margin-top:30px">${t('shop')} ${I.arrow}</a></section>`;
  const st = subtotal(), ship = st >= 150 ? 0 : 12, tax = Math.round(st * .08);
  return `<section class="wrap co"><form id="cof"><div class="eyebrow">✦ Secure checkout · Demo</div><h1 class="serif" style="font-size:64px;font-weight:400;margin:10px 0 30px">${t('checkout')}</h1>
  <div class="row2"><div class="field"><label>First name</label><input required value="${S.user ? S.user.name : ''}"></div><div class="field"><label>Last name</label><input required></div></div>
  <div class="field"><label>Email</label><input type="email" required value="${S.user ? S.user.email : ''}"></div><div class="field"><label>Address</label><input required></div>
  <div class="row2"><div class="field"><label>City</label><input required></div><div class="field"><label>Country</label><select><option>United States</option><option>United Kingdom</option><option>Canada</option><option>France</option></select></div></div>
  <div class="field"><label>Gift message (optional)</label><textarea rows="3" placeholder="Written by hand on our wax-sealed card"></textarea></div>
  <div class="field"><label>Payment</label><div style="border:1px dashed var(--line);border-radius:12px;padding:16px;color:var(--mut);font-size:13px">Payment is disabled on this demo. In the live store this connects to Stripe / Shopify Payments (Apple Pay, Google Pay, cards).</div></div>
  <button class="btn btn-solid" style="width:100%;justify-content:center">${t('placed')} · ${money(st + ship + tax)}</button></form>
  <aside class="sum"><h3 class="serif" style="font-size:30px;font-weight:400;margin-bottom:10px">Summary</h3>${S.bag.map(b => { const p = P(b.id) || b.custom; return `<div class="li" style="--pc:${p.c};grid-template-columns:60px 1fr auto"><div class="lt" style="height:70px"><img src="${p.img}" alt=""></div><div><h4 style="font-size:18px">${p.name}</h4><small>${b.size} ml × ${b.q}</small></div><b>${money(lineP(b) * b.q)}</b></div>`; }).join('')}
  <div class="sl" style="margin-top:14px"><span>${t('subtotal')}</span><span>${money(st)}</span></div><div class="sl"><span>Shipping</span><span>${ship ? money(ship) : 'Free'}</span></div><div class="sl"><span>Tax (est.)</span><span>${money(tax)}</span></div><div class="sl t"><span>Total</span><span>${money(st + ship + tax)}</span></div></aside></section>`;
}
function initCheckout() {
  const f = $('#cof'); if (!f) return;
  f.onsubmit = e => {
    e.preventDefault();
    const n = 'SL-' + (21000 + Math.floor(Math.random() * 900));
    S.orders.unshift({ n, d: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), items: S.bag.map(b => (P(b.id) || b.custom).name + ' ' + b.size + ' ml').join(', '), tot: subtotal(), st: 'Processing' });
    S.bag = []; save(); renderTools();
    $('#app').innerHTML = `<section class="wrap page-top" style="min-height:80vh;text-align:center"><div class="eyebrow">✦ Order ${n}</div><h1>Merci<span class="it">.</span></h1><p style="margin:20px auto">Your fragrance is being wrapped by hand in Grasse. A confirmation is on its way to your inbox.</p><div style="display:flex;gap:10px;justify-content:center;margin-top:30px"><a class="btn btn-solid" href="#portal">Track in portal ${I.arrow}</a><a class="btn btn-line" href="#home">Home</a></div></section>` + footer();
    gsap.from('.page-top>*', { y: 60, opacity: 0, stagger: .1, duration: 1.2, ease: 'expo.out' });
    lenis.scrollTo(0, { immediate: true });
  };
  gsap.from('.co>*', { y: 50, opacity: 0, stagger: .1, duration: 1.1, ease: 'expo.out' });
}

/* ================= ROUTER ================= */
let firstLoad = true;
function route(keepScroll) {
  let h = location.hash.replace(/^#\/?/, '').replace(/\/$/, '');
  if (h.startsWith('p/')) h = 'p-' + h.slice(2);
  let r = h, arg; if (h.startsWith('p-')) { r = 'p'; arg = h.slice(2); } if (r === 'home') r = '';
  const y = lenis.scroll;
  cleanups.forEach(f => f()); cleanups = [];
  ScrollTrigger.getAll().forEach(s => s.kill());
  gsap.globalTimeline.getChildren(false, true, true).forEach(x => x.kill());
  $$('.flyer').forEach(f => f.remove());
  closeAll();
  const views = { '': [homeView, initHome], finder: [homeView, initHome], shop: [shopView, initShop], p: [() => productView(arg), () => initProduct(arg)], maison: [maisonView, initMaison], portal: [portalView, initPortal], contact: [contactView, initContact], checkout: [checkoutView, initCheckout] };
  const [v, init] = views[r] || views[''];
  const app = $('#app');
  app.innerHTML = v() + footer();
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === '#' + r));
  document.title = (r === 'p' && P(arg) ? P(arg).name + ' — ' : r ? t(r === 'p' ? 'shop' : r) + ' — ' : '') + 'SÉLÈNE Maison de Parfum';
  init();
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
    if (r === 'finder') setTimeout(() => lenis.scrollTo('#finder', { immediate: !firstLoad, offset: -80 }), 60);
    else lenis.scrollTo(keepScroll ? y : 0, { immediate: true });
    if (!firstLoad && $('#hero')) $('#hero')._intro();
    if (!firstLoad) gsap.fromTo(app, { opacity: 0 }, { opacity: 1, duration: .6 });
  });
  if (!isTouch) cursorBind();
}
addEventListener('hashchange', () => route());

/* ---------- cursor ---------- */
const cur = $('#cursor');
if (isTouch) cur.remove(); else {
  addEventListener('mousemove', e => gsap.to(cur, { x: e.clientX, y: e.clientY, duration: .25, ease: 'power3.out' }));
}
function cursorBind() { if (isTouch) return; $$('.pc, .thumbs button, .btn, #bimg').forEach(el => { el.addEventListener('mouseenter', () => cur.classList.add('big')); el.addEventListener('mouseleave', () => cur.classList.remove('big')); }); }

/* ---------- boot + loader ---------- */
applyTheme(); setLang(); route();
(function loader() {
  const imgs = [...heroes.map(p => p.img), ...Object.values(INGR).map(i => i.img), 'img/a-ember.webp'];
  let done = 0; const c = { v: 0 };
  const loads = imgs.map(src => new Promise(res => { const im = new Image(); im.onload = im.onerror = () => { done++; res(); }; im.src = src; }));
  gsap.set('#loader .lw span', { yPercent: 110 });
  gsap.to('#loader .lw span', { yPercent: 0, stagger: .07, duration: 1.1, ease: 'expo.out' });
  const tick = gsap.to(c, { v: 100, duration: 2.2, ease: 'power2.inOut', onUpdate: () => { const v = Math.min(c.v, 30 + done / imgs.length * 70); $('#lcount').textContent = String(Math.round(v)).padStart(3, '0'); gsap.set('#loader .bar i', { scaleX: v / 100 }); } });
  Promise.all([Promise.all(loads), new Promise(r => setTimeout(r, 2300))]).then(() => {
    $('#lcount').textContent = '100'; gsap.set('#loader .bar i', { scaleX: 1 });
    const h = heroes[0], col = S.theme === 'light' ? h.pale : h.deep;
    gsap.timeline({ onComplete: () => { $('#loader').remove(); document.body.classList.remove('lock'); firstLoad = false; } })
      .to('#loader .lw span', { yPercent: -110, stagger: .05, duration: .7, ease: 'expo.in' })
      .to('#loader .lc, #loader .bar', { opacity: 0, duration: .4 }, '<')
      .set('#loader .drop', { background: h.c })
      .to('#loader .drop', { scale: 1, duration: .4, ease: 'back.out(3)' })
      .to('#loader .drop', { scale: Math.hypot(innerWidth, innerHeight) / 7, background: col, duration: 1.1, ease: 'expo.inOut' })
      .add(() => { if ($('#hero')) $('#hero')._intro(); }, '-=.35')
      .to('#loader', { opacity: 0, duration: .5 }, '-=.2');
  });
})();
