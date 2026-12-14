/* Webtomate floating buttons + mobile hero polish.
   <script src="wt-fab.js" data-site="aurum" defer></script>
   - WhatsApp stays at the bottom-right, AI chat sits ABOVE it (separate button),
     a back-to-top button with a scroll-progress ring sits above both.
   - Small-screen fixes for each site's hero (shorter text, uncut pictures). */
(function () {
  var me = document.currentScript || document.querySelector('script[src*="wt-fab.js"]');
  var site = (me && me.getAttribute('data-site')) || '';

  /* wa = WhatsApp button, chat = chat launcher, bar = fixed bottom bar on phones,
     chatOpen = make a separate chat button that clicks this element, flip = one box holding both (show chat on top) */
  var CFG = {
    webtomate: { wa: '.reach', chat: '.bot' },
    aurum: { wa: '.wa-fab' },
    'harrow-vale': { wa: '.wa' },
    'kade-rowe': { wa: '.wa', chat: '.chatbtn', bar: '.sos', bubble: '.chat' },
    'vance-sterling': { wa: '.wa', chat: '.a11y-btn', bar: '.dock' },
    vera: { wa: '#wa' },
    veltra: { wa: '.wa' },
    selene: { flip: '#fab' },
    marea: { waFrom: '.cfab .cf-it.wa', hide: '.cfab', chatOpen: '[data-open-concierge]' },
    sahra: { wa: '.cfab' },
    alder: { bar: '.mbar', waNew: 'https://wa.me/923216307395?text=Hi%20Alder%20Dental%20Studio%2C%20I%27d%20like%20to%20book%20a%20visit.' },
    halden: { bar: '.mobile-bar', waNew: 'https://wa.me/13105550198?text=Hi%20Halden%20Dental%20Studio%2C%20I%27d%20like%20to%20book%20a%20visit.', hide: '.back-to-top' },
    novara: { bar: '.mobile-bar', stack: '#floaters', hide: '#back-to-top' }
  };

  var M = '@media(max-width:760px){';
  var HERO = {
    webtomate: M + 'h1~p.lede{display:none!important}}',
    alder: M + '.hero img{object-position:38% 30%!important}}',
    aurum: M + '#hero .word{font-size:15vw!important;left:0!important;right:0!important;justify-content:center;gap:2vw}}',
    halden: '.hero__img{object-position:42% 45%!important}' + M + '.brand__city{display:none!important}.hero__copy p.lead,.hero__quiz{display:none!important}.hero__media{order:-1;margin:0 0 18px!important;max-width:none!important}.hero__media,.hero__media picture{display:block!important;opacity:1!important;transform:none!important;clip-path:none!important}.hero__img{width:100%!important;height:auto!important;aspect-ratio:4/3;object-fit:cover!important;border-radius:20px!important}}',
    'harrow-vale': M + 'h1~p.lede{display:none!important}}',
    'kade-rowe': M + 'p.lede{display:none!important}}',
    sahra: M + '#hero p.lead{display:none!important}}',
    'vance-sterling': M + '.wrap.in p.lede{display:none!important}}',
    novara: M + '.hero__sub{font-size:15px!important}}',
    vera: M + '.nav-r>.ic{width:36px!important;min-width:36px!important}}'
  };

  var css =     '.wt-chat{all:unset;box-sizing:border-box;cursor:pointer;width:54px;height:54px;border-radius:50%;display:grid;place-items:center;background:#111317;color:#fff;box-shadow:0 14px 30px -12px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.12) inset}' +
    '.wt-chat svg{width:24px;height:24px}.wt-chat:hover{transform:translateY(-2px)}' +
    '.wt-top{all:unset;box-sizing:border-box;cursor:pointer;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;color:#fff;background:rgba(17,19,23,.72);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 12px 28px -12px rgba(0,0,0,.55);opacity:0;transform:translateY(14px) scale(.85);pointer-events:none;transition:opacity .35s,transform .35s cubic-bezier(.2,.8,.2,1),bottom .3s}' +
    '.wt-top.on{opacity:1;transform:none;pointer-events:auto}.wt-top:hover{background:rgba(17,19,23,.9)}' +
    '.wt-top svg.ar{width:18px;height:18px;position:relative}.wt-top svg.rg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}' +
    '.wt-top svg.ar{transition:transform .4s cubic-bezier(.2,.8,.2,1)}.wt-top.dn svg.ar{transform:rotate(180deg)}' +
    '.wt-top .rg circle{fill:none;stroke-width:2.2}.wt-top .rg .bg{stroke:rgba(255,255,255,.18)}.wt-top .rg .fg{stroke:#fff;stroke-linecap:round;stroke-dasharray:138.2;stroke-dashoffset:138.2}' +
    '.wt-wa-x{position:fixed;z-index:9980;width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:#25d366;color:#fff;box-shadow:0 14px 30px -12px rgba(0,0,0,.5);transition:transform .25s}.wt-wa-x:hover{transform:translateY(-2px)}.wt-wa-x svg{width:28px;height:28px}' +
    '.wt-fabx{position:fixed!important;z-index:9980;right:var(--wt-r);bottom:var(--wt-b)}' +
    '@media(prefers-reduced-motion:reduce){.wt-top{transition:none}}' +
    (HERO[site] || '');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var cfg = CFG[site] || {};
  function q(s) { return s ? document.querySelector(s) : null; }
  function set(el, k, v) { el.style.setProperty(k, v, 'important'); }

  function run() {
    var W = innerWidth, mob = W <= 760, R = mob ? 14 : 22, GAP = 12;
    var base = mob ? 14 : 22;
    var bar = q(cfg.bar);
    if (bar && mob) { var br = bar.getBoundingClientRect(), bs = getComputedStyle(bar);
      if (bs.position === 'fixed' && bs.display !== 'none' && br.height && br.top > innerHeight * .6) base = Math.round(innerHeight - br.top) + 12; }
    var y = base;

    if (cfg.flip) { var f = q(cfg.flip); if (f) {
      set(f, 'display', 'flex'); set(f, 'flex-direction', 'column-reverse'); set(f, 'gap', GAP + 'px');
      set(f, 'right', R + 'px'); set(f, 'bottom', y + 'px'); set(f, 'top', 'auto'); set(f, 'left', 'auto');
      y += f.getBoundingClientRect().height + GAP; } }

    if (cfg.hide) { var hd0 = q(cfg.hide); if (hd0) set(hd0, 'display', 'none'); }
    if (cfg.stack) { var sk = q(cfg.stack); if (sk && getComputedStyle(sk).display !== 'none' && sk.getBoundingClientRect().height) { set(sk, 'right', R + 'px'); set(sk, 'bottom', y + 'px'); set(sk, 'top', 'auto'); set(sk, 'left', 'auto'); y += sk.getBoundingClientRect().height + GAP; } }
    var wa = q(cfg.wa);
    if (!wa && ((cfg.waFrom && q(cfg.waFrom)) || cfg.waNew)) {
      wa = document.querySelector('.wt-wa-x');
      if (!wa) { wa = document.createElement('a'); wa.className = 'wt-wa-x'; wa.style.zIndex = '85'; wa.href = cfg.waNew || q(cfg.waFrom).href; wa.target = '_blank'; wa.rel = 'noopener'; wa.setAttribute('aria-label', 'Chat on WhatsApp');
        wa.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-.9 1.2-.3.2-.6.1a8 8 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1 2.5 5.9 5.9 0 0 0 1.2 3.1 13.5 13.5 0 0 0 5.2 4.6c1.9.8 2.7.9 3.6.7a3.1 3.1 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.1-.3-.2-.6-.3zM12 21.8a9.9 9.9 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zM12 0a12 12 0 0 0-10.3 18L0 24l6.2-1.6A12 12 0 1 0 12 0z"/></svg>';
        document.body.appendChild(wa); }
      var hd = q(cfg.hide); if (hd) set(hd, 'display', 'none');
    }
    if (wa) { set(wa, 'right', R + 'px'); set(wa, 'bottom', y + 'px'); set(wa, 'top', 'auto'); set(wa, 'left', 'auto'); set(wa, 'transform', 'none');
      var waH = wa.querySelector('.cf-main') ? 56 : wa.getBoundingClientRect().height || 56; y += Math.min(waH, 64) + GAP; }

    var ch = q(cfg.chat);
    if (!ch && cfg.chatOpen && q(cfg.chatOpen)) {
      ch = document.querySelector('.wt-chat-x');
      if (!ch) { ch = document.createElement('button'); ch.type = 'button'; ch.className = 'wt-chat wt-fabx wt-chat-x'; ch.style.zIndex = '85'; ch.setAttribute('aria-label', 'Chat with us');
        ch.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4"/></svg>';
        ch.addEventListener('click', function () { var o = q(cfg.chatOpen); if (o) o.click(); });
        document.body.appendChild(ch); }
      ch.style.setProperty('--wt-r', R + 'px'); ch.style.setProperty('--wt-b', y + 'px');
      y += 54 + GAP;
    } else if (ch) { set(ch, 'position', 'fixed'); set(ch, 'right', R + 'px'); set(ch, 'bottom', y + 'px'); set(ch, 'top', 'auto'); set(ch, 'left', 'auto'); set(ch, 'transform', 'none');
      var chH = Math.min(ch.getBoundingClientRect().height || 52, 64);
      var bub = q(cfg.bubble); if (bub) { set(bub, 'right', (R + chH + 10) + 'px'); set(bub, 'bottom', y + 'px'); set(bub, 'top', 'auto'); set(bub, 'left', 'auto'); }
      y += chH + GAP; }

    top.style.setProperty('--wt-r', (R + 4) + 'px'); top.style.setProperty('--wt-b', y + 'px');
  }

  var top = document.createElement('button'); top.type = 'button'; top.className = 'wt-top wt-fabx'; top.setAttribute('aria-label', 'Back to top');
  top.innerHTML = '<svg class="rg" viewBox="0 0 48 48"><circle class="bg" cx="24" cy="24" r="22"/><circle class="fg" cx="24" cy="24" r="22"/></svg><svg class="ar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>';
  top.addEventListener('click', function () {
    var to = top.classList.contains('dn') ? document.documentElement.scrollHeight - innerHeight : 0; /* updown v1 */
    if (window.lenis && window.lenis.scrollTo) { window.lenis.scrollTo(to, { duration: 1.2 }); return; }
    try { scrollTo({ top: to, behavior: 'smooth' }); } catch (e) { scrollTo(0, to); }
  });
  var fg;
  function onScroll() {
    var h = document.documentElement.scrollHeight - innerHeight, p = h > 0 ? Math.min(1, scrollY / h) : 0;
    var dn = p < .5; top.classList.toggle('on', h > innerHeight * .5); top.classList.toggle('dn', dn);
    top.setAttribute('aria-label', dn ? 'Go to bottom' : 'Back to top'); top.title = dn ? 'Go to bottom' : 'Back to top';
    if (fg) fg.style.strokeDashoffset = (138.2 * (1 - p)).toFixed(1);
  }

  function init() {
    document.body.appendChild(top); fg = top.querySelector('.fg');
    run(); setTimeout(run, 800); setTimeout(run, 2500);
    addEventListener('resize', run); addEventListener('scroll', onScroll, { passive: true }); onScroll();
    var n = 0, iv = setInterval(function () { run(); if (++n > 6) clearInterval(iv); }, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
