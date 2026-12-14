/* Webtomate demo tools — language switcher (+ optional currency switcher).
   <script src="wt-tools.js" data-mount="CSS selector to insert before" data-cur="AED" defer></script>
   Language uses Google's website translator (needs internet). Currency rates are approximate. */
(function () {
  var me = document.currentScript || document.querySelector('script[src*="wt-tools.js"]');
  var cfg = { mobile: me && me.getAttribute('data-mobile'), mount: me && me.getAttribute('data-mount'), cur: me && me.getAttribute('data-cur'), theme: (me && me.getAttribute('data-theme')) || 'auto', langs: me && me.getAttribute('data-langs'), curs: me && me.getAttribute('data-curs') };
  var LS = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  var LANGS = [['en', 'EN', 'English'], ['es', 'ES', 'Español'], ['fr', 'FR', 'Français'], ['de', 'DE', 'Deutsch'], ['it', 'IT', 'Italiano'], ['ar', 'AR', 'العربية'], ['zh-CN', '中文', '中文']];
  var ALLCUR = { USD: { s: '$', u: 1 }, GBP: { s: '£', u: 0.79 }, EUR: { s: '€', u: 0.92 }, CAD: { s: 'CA$', u: 1.37 }, AUD: { s: 'A$', u: 1.52 }, AED: { s: 'AED ', u: 3.6725 } };
  /* v2: data-langs="en,es,fr" or "none" limits the languages; data-curs="USD,GBP,EUR" limits the currencies (rates approximate) */
  if (cfg.langs) LANGS = cfg.langs === 'none' ? [] : LANGS.filter(function (l) { return cfg.langs.split(',').indexOf(l[0]) > -1; });
  var BASE = cfg.cur || 'AED', CUR = {};
  (cfg.curs ? cfg.curs.split(',') : (BASE === 'AED' ? ['AED', 'USD', 'GBP', 'EUR'] : ['USD', 'GBP', 'EUR'])).forEach(function (k) { if (ALLCUR[k]) CUR[k] = { s: ALLCUR[k].s, r: ALLCUR[k].u / ALLCUR[BASE].u }; });
  if (!LANGS.length && !cfg.cur) return;


  var css =
    '.wt-lx{position:relative;display:inline-flex;align-items:center;z-index:60;font-family:inherit}' +
    '.wt-lx>.wt-lb{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:7px;height:var(--wt-h,40px);min-width:var(--wt-h,40px);padding:0 13px;border-radius:var(--wt-rad,999px);color:inherit;font:600 12px/1 inherit;font-family:inherit;letter-spacing:.09em;border:var(--wt-bd,1px solid color-mix(in srgb,currentColor 22%,transparent));background:var(--wt-bgc,transparent);transition:background .2s,border-color .2s,opacity .2s;white-space:nowrap}' +
    '.wt-lx>.wt-lb:hover{background:color-mix(in srgb,currentColor 9%,transparent)}' +
    '.wt-lx>.wt-lb svg{width:17px;height:17px;flex:none}.wt-lx .wt-cr{width:9px;height:9px;opacity:.6}' +
    '.wt-lx.pl>.wt-lb{padding:0 8px}.wt-lx.ic>.wt-lb{padding:0}.wt-lx.ic .wt-t,.wt-lx.ic .wt-cr{display:none}' +
    '.wt-lp{position:absolute;top:calc(100% + 10px);right:0;width:236px;padding:8px;border-radius:16px;background:var(--wt-pbg,#fff);color:var(--wt-pfg,#16171a);box-shadow:0 28px 70px -22px rgba(0,0,0,.45),0 0 0 1px color-mix(in srgb,var(--wt-pfg,#16171a) 10%,transparent);opacity:0;visibility:hidden;transform:translateY(-6px) scale(.98);transform-origin:top right;transition:.22s cubic-bezier(.2,.8,.2,1);max-height:72vh;overflow:auto;text-align:left;letter-spacing:normal;text-transform:none}' +
    '.wt-lx.wt-open .wt-lp{opacity:1;visibility:visible;transform:none}' +
    '@media(max-width:760px){.wt-lp{position:fixed;left:12px;right:12px;width:auto;top:var(--wt-pt,70px)}}' +
    '.wt-lp h6{all:unset;display:block;padding:8px 10px 6px;font:600 10.5px/1 system-ui,-apple-system,Segoe UI,sans-serif;letter-spacing:.14em;text-transform:uppercase;opacity:.5}' +
    '.wt-lp .wt-g{display:grid;grid-template-columns:1fr 1fr;gap:2px}.wt-lp .wt-g+h6{margin-top:6px;border-top:1px solid color-mix(in srgb,currentColor 10%,transparent);padding-top:12px}' +
    '.wt-lp button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:6px;padding:9px 10px;border-radius:9px;font:500 13.5px/1.2 system-ui,-apple-system,Segoe UI,sans-serif;color:inherit}' +
    '.wt-lp button small{font-size:10.5px;letter-spacing:.06em;opacity:.5}' +
    '.wt-lp button:hover{background:color-mix(in srgb,currentColor 7%,transparent)}' +
    '.wt-lp button[aria-current=true]{background:var(--wt-acc,currentColor);color:var(--wt-pbg,#fff)}.wt-lp button[aria-current=true] small{opacity:.75}' +
    '.wt-lx.fx{position:fixed;top:var(--wt-top,12px);right:max(12px,env(safe-area-inset-right));z-index:9990;transition:transform .35s,opacity .3s}.wt-lx.fx.hide{transform:translateY(-150%);opacity:0;pointer-events:none}' +
    '.wt-lx.fx>.wt-lb{background:var(--wt-pbg,#fff);color:var(--wt-pfg,#16171a);box-shadow:0 10px 26px -12px rgba(0,0,0,.4)}' +
    'iframe.skiptranslate,.goog-te-banner-frame,#goog-gt-tt,.goog-te-balloon-frame,.VIpgJd-ZVi9od-ORHb-OEVmcd,.VIpgJd-ZVi9od-aZ2wEe-wOHMyf,#google_translate_element{display:none!important}' +
    'body{top:0!important}.goog-text-highlight{background:none!important;box-shadow:none!important}font[style]{background:none!important;box-shadow:none!important}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var GLOBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>';
  var CARET = '<svg class="wt-cr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 9l6 6 6-6"/></svg>';
  var lang = LS('wt-lang') || 'en'; if (!LANGS.filter(function (l) { return l[0] === lang; }).length) lang = 'en';
  var cur = cfg.cur ? (LS('wt-cur') || cfg.cur) : null; if (cur && !CUR[cur]) cur = BASE;
  function loadGT(cb) {
    if (window.google && google.translate && google.translate.TranslateElement) return cb();
    window.__wtGT = function () { new google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'google_translate_element'); cb(); };
    var d = document.createElement('div'); d.id = 'google_translate_element'; document.body.appendChild(d);
    var s = document.createElement('script'); s.src = 'https://translate.google.com/translate_a/element.js?cb=__wtGT'; s.async = true;
    s.onerror = function () { console.warn('Translator could not load (offline?)'); }; document.head.appendChild(s);
  }
  /* letters split into separate spans (for animation) can't be translated one by one — keep those headings as they are */
  function protectSplit() {
    var all = document.body.getElementsByTagName('*');
    for (var i = 0; i < all.length; i++) { var el = all[i], k = el.children; if (k.length < 3 || el.classList.contains('notranslate')) continue;
      var small = 0; for (var j = 0; j < k.length; j++) { var t = k[j].textContent; if (t.length <= 2) small++; }
      if (small >= 3 && small / k.length > .6) { var blk = el.closest('h1,h2,h3,h4,p,a,button,li') || el; blk.classList.add('notranslate'); blk.setAttribute('translate', 'no'); } }
  }
  function applyLang(code, tries) {
    tries = tries || 0;
    var sel = document.querySelector('select.goog-te-combo');
    if (!sel || !sel.options || sel.options.length < 2) { if (tries < 60) setTimeout(function () { applyLang(code, tries + 1); }, 200); return; }
    protectSplit(); sel.value = code; sel.dispatchEvent(new Event('change')); setTimeout(protectSplit, 1500);
    document.documentElement.setAttribute('data-wt-lang', code);
  }
  var RX = BASE === 'AED' ? /AED\s?(\d[\d,]*(?:\.\d+)?)\s?(M|K|B|bn|m|k)?(?![\w])/g : /\$\s?(\d[\d,]*(?:\.\d+)?)\s?(M|K|B|bn|m|k)?(?![\w])/g, HAS = BASE === 'AED' ? /AED/ : /\$\s?\d/;
  function fmt(v, unit, c) {
    var C = CUR[c]; var x = v * C.r;
    if (unit) { var s = x >= 100 ? Math.round(x) : x >= 10 ? Math.round(x * 10) / 10 : Math.round(x * 100) / 100; return C.s + s.toLocaleString('en-US') + unit; }
    var r = x >= 100000 ? Math.round(x / 1000) * 1000 : Math.round(x);
    return C.s + r.toLocaleString('en-US');
  }
  function conv(t) { return t.replace(RX, function (m, n, u) { if (cur === BASE) return m; var v = parseFloat(n.replace(/,/g, '')); return isNaN(v) ? m : fmt(v, u || '', cur); }); }
  var busy = false;
  function doNode(n) {
    if (n.__wc !== undefined && n.data === n.__wc) { /* already ours */ } else { if (!HAS.test(n.data) && n.__wo === undefined) return; if (n.__wc === undefined || n.data !== n.__wc) n.__wo = n.data; }
    var out = conv(n.__wo); n.__wc = out; if (n.data !== out) n.data = out;
  }
  function walk(root) {
    if (!cfg.cur) return;
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(p.nodeName) || (p.closest && p.closest('.wt-sw'))) return 2; return (HAS.test(n.data) || n.__wo !== undefined) ? 1 : 2; } });
    var list = []; while (tw.nextNode()) list.push(tw.currentNode); list.forEach(doNode);
  }
  function convertAll() { busy = true; walk(document.body); busy = false; }

  /* ---------- one switcher: language (+ currency) in a single menu ---------- */
  var box = document.createElement('div'); box.className = 'wt-lx notranslate'; box.setAttribute('translate', 'no');
  function code() { var L = LANGS.filter(function (l) { return l[0] === lang; })[0]; if (!LANGS.length) return cur || ''; return (L ? L[1] : 'EN') + (cur ? ' · ' + cur : ''); }
  box.innerHTML = '<button type="button" class="wt-lb" aria-haspopup="true" aria-expanded="false" aria-label="Language' + (cur ? ' and currency' : '') + '">' + GLOBE + '<span class="wt-t"></span>' + CARET + '</button><div class="wt-lp" role="menu"></div>';
  var btn = box.querySelector('.wt-lb'), panel = box.querySelector('.wt-lp');
  function render() {
    box.querySelector('.wt-t').textContent = code();
    var h = !LANGS.length ? '' : '<h6>Language</h6><div class="wt-g">' + LANGS.map(function (l) { return '<button type="button" data-l="' + l[0] + '"' + (l[0] === lang ? ' aria-current="true"' : '') + '><span>' + l[2] + '</span><small>' + l[1] + '</small></button>'; }).join('') + '</div>';
    if (cur) h += '<h6>Currency</h6><div class="wt-g">' + Object.keys(CUR).map(function (k) { return '<button type="button" data-c="' + k + '"' + (k === cur ? ' aria-current="true"' : '') + '><span>' + CUR[k].s.trim() + '</span><small>' + k + '</small></button>'; }).join('') + '</div>';
    panel.innerHTML = h;
  }
  render();
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.l) { box.classList.remove('wt-open'); LS('wt-lang', b.dataset.l); if (b.dataset.l === 'en') { location.reload(); return; } lang = b.dataset.l; render(); loadGT(function () { applyLang(lang); }); }
    if (b.dataset.c) { cur = b.dataset.c; LS('wt-cur', cur); render(); convertAll(); }
  });
  btn.addEventListener('click', function (e) { e.stopPropagation(); box.style.setProperty('--wt-pt', Math.round(btn.getBoundingClientRect().bottom + 10) + 'px'); box.classList.toggle('wt-open'); btn.setAttribute('aria-expanded', box.classList.contains('wt-open')); });
  document.addEventListener('click', function (e) { if (!box.contains(e.target)) box.classList.remove('wt-open'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') box.classList.remove('wt-open'); });

  /* colours: copy the site's own button look + page colours */
  function solid(el) { while (el && el.nodeType === 1) { var c = getComputedStyle(el).backgroundColor; if (c && !/rgba\(0, 0, 0, 0\)|transparent/.test(c)) return c; el = el.parentElement; } return getComputedStyle(document.body).backgroundColor || '#fff'; }
  function dark(c) { var m = (c || '').match(/\d+(\.\d+)?/g); if (!m) return false; return (m[0] * 299 + m[1] * 587 + m[2] * 114) / 1000 < 128; }
  function theme(ref) {
    var bg = solid(document.body), fg = getComputedStyle(document.body).color;
    if (dark(bg) === dark(fg)) fg = dark(bg) ? '#f4f2ee' : '#16171a';
    box.style.setProperty('--wt-pbg', bg); box.style.setProperty('--wt-pfg', fg); box.style.setProperty('--wt-acc', fg);
    if (ref && ref.getBoundingClientRect().width > 70) { box.style.setProperty('--wt-bd', '0'); box.style.color = getComputedStyle(ref.parentNode).color; box.classList.add('pl'); return; }
    if (ref) { var cs = getComputedStyle(ref), h = ref.getBoundingClientRect().height;
      if (h >= 28 && h <= 56) box.style.setProperty('--wt-h', Math.round(h) + 'px');
      box.style.setProperty('--wt-rad', cs.borderRadius && cs.borderRadius !== '0px' ? cs.borderRadius : '999px');
      if (cs.borderStyle !== 'none' && parseFloat(cs.borderWidth) > 0) box.style.setProperty('--wt-bd', cs.borderWidth + ' solid ' + cs.borderColor);
      var b2 = cs.backgroundColor; if (b2 && !/rgba\(0, 0, 0, 0\)|transparent/.test(b2)) box.style.setProperty('--wt-bgc', b2);
      box.style.color = cs.color; }
  }

  function vis(e) { var r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; }
  function headerTarget() {
    var t = cfg.mount && document.querySelector(cfg.mount); if (t && vis(t)) return t;
    var hd = document.querySelector('header, .site-head, .hdr, .header, nav'); if (!hd) return null;
    var bs = [].slice.call(hd.querySelectorAll('button, a')).filter(vis);
    for (var i = bs.length - 1; i >= 0; i--) { var r = bs[i].getBoundingClientRect(); if (r.width < 70 && r.height < 70) return bs[i]; }
    for (i = bs.length - 1; i >= 0; i--) { r = bs[i].getBoundingClientRect(); if (r.width < 240 && r.height < 70) return bs[i]; }
    return null;
  }
  function hit(a, b) { return b.width && b.right > a.left - 4 && b.left < a.right + 4 && b.bottom > a.top + 2 && b.top < a.bottom - 2; }
  function overflows(t) { var r = box.getBoundingClientRect(), W = document.documentElement.clientWidth; if (r.right > W - 2 || r.left < 2 || !r.width) return true;
    if (t) { var tr = t.getBoundingClientRect(); if (tr.right > W - 2 || tr.left < 0) return true; }
    var hd = box.closest('header, .site-head, .hdr, .header, nav') || box.parentNode;
    var all = hd.querySelectorAll('a, button, img, svg, h1, h2, span, b, strong, div');
    for (var i = 0; i < all.length; i++) { var e = all[i]; if (box.contains(e) || e.contains(box)) continue; if (e.tagName === 'DIV' && e.children.length) continue; if (hit(r, e.getBoundingClientRect())) return true; }
    return false; }
  function topOf() { var W = document.documentElement.clientWidth, edge = 0, ok = [], els = document.querySelectorAll('body > *, body > * > *, body > * > * > *');
    for (var i = 0; i < els.length; i++) { var el = els[i]; if (el === box || box.contains(el)) continue; var r = el.getBoundingClientRect(); if (r.height < 8 || r.height > 170 || r.width < W * .6 || r.top > 260 || r.bottom <= 0) continue; ok.push(r); }
    for (var n = 0; n < 6; n++) for (var j = 0; j < ok.length; j++) if (ok[j].top <= edge + 4 && ok[j].bottom > edge) edge = ok[j].bottom;
    return Math.max(10, Math.round(edge + 8)); }
  function floatIt() { box.className = 'wt-lx fx ic notranslate'; document.body.appendChild(box); theme(null);
    var last = scrollY, place = function () { box.style.setProperty('--wt-top', 'calc(' + topOf() + 'px + env(safe-area-inset-top))'); }; place(); setTimeout(place, 800); addEventListener('resize', place);
    addEventListener('scroll', function () { var y = scrollY; if (!box.classList.contains('wt-open')) { if (y > last + 6 && y > 160) box.classList.add('hide'); else if (y < last - 6 || y < 160) box.classList.remove('hide'); } if (Math.abs(y - last) > 6) last = y; place(); }, { passive: true }); }

  function mount() {
    var t = headerTarget();
    if (t && t.parentNode) {
      var h0 = t.offsetHeight; t.parentNode.insertBefore(box, t); theme(t);
      if (innerWidth < 760) box.classList.add('ic');
      if (getComputedStyle(t.parentNode).display.indexOf('flex') < 0 && getComputedStyle(t.parentNode).display.indexOf('grid') < 0) box.style.verticalAlign = 'middle';
      var bad = function () { return overflows(t) || t.offsetHeight > h0 + 4; };
      var fit = function () { if (box.classList.contains('fx') || !bad()) return;
        if (!box.classList.contains('ic')) { box.classList.add('ic'); if (!bad()) return; }
        var p = t.parentNode, ps = getComputedStyle(p), g = parseFloat(ps.columnGap || ps.gap) || 0;
        if (g > 8) { p.style.setProperty('column-gap', Math.max(4, Math.round(g * .45)) + 'px', 'important'); if (!bad()) return; }
        var sz = [38, 34]; for (var i = 0; i < sz.length; i++) { box.style.setProperty('--wt-h', sz[i] + 'px'); if (!bad()) return; }
        if (g > 8) p.style.removeProperty('column-gap');
        floatIt(); };
      setTimeout(fit, 700);
    } else floatIt();
    if (cfg.cur) { convertAll();
      new MutationObserver(function (ms) { if (busy) return; busy = true; ms.forEach(function (m) { if (m.type === 'characterData') { if (m.target.nodeType === 3) doNode(m.target); } else m.addedNodes.forEach(function (a) { if (a.nodeType === 3) { if (HAS.test(a.data)) doNode(a); } else if (a.nodeType === 1) walk(a); }); }); busy = false; }).observe(document.body, { childList: true, subtree: true, characterData: true }); }
    if (lang !== 'en') setTimeout(function () { loadGT(function () { applyLang(lang); }); }, 1400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
