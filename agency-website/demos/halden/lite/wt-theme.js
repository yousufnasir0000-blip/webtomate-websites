/* Webtomate light / dark mode toggle. <script src="wt-theme.js" data-mount="CSS selector to insert before" defer></script>
   Pair with the site's generated *-dark.css and the small head script that applies a saved choice before paint. */
(function () {
  var d = document, root = d.documentElement, me = d.currentScript || d.querySelector('script[src*="wt-theme.js"]');
  var LS = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  var css = '.wt-theme{all:unset;box-sizing:border-box;cursor:pointer;display:inline-grid;place-items:center;width:40px;height:40px;flex:none;border-radius:999px;color:inherit;border:1px solid color-mix(in srgb,currentColor 24%,transparent);transition:background .2s,transform .3s;margin:0 6px;vertical-align:middle}' +
    '.wt-theme:hover{background:color-mix(in srgb,currentColor 9%,transparent)}.wt-theme:focus-visible{outline:2px solid currentColor;outline-offset:3px}' +
    '.wt-theme svg{width:18px;height:18px;transition:transform .5s cubic-bezier(.2,.8,.2,1),opacity .3s}.wt-theme .s{position:absolute;opacity:0;transform:rotate(-90deg) scale(.6)}' +
    'html[data-theme=dark] .wt-theme .m{opacity:0;transform:rotate(90deg) scale(.6)}html[data-theme=dark] .wt-theme .s{opacity:1;transform:none}' +
    '@media(max-width:760px){.wt-theme{width:36px;height:36px;margin:0 4px}}';
  var st = d.createElement('style'); st.textContent = css; d.head.appendChild(st);
  var b = d.createElement('button'); b.type = 'button'; b.className = 'wt-theme';
  b.innerHTML = '<svg class="m" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg><svg class="s" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
  function label() { var dk = root.getAttribute('data-theme') === 'dark'; b.setAttribute('aria-label', dk ? 'Switch to light mode' : 'Switch to dark mode'); b.title = dk ? 'Light mode' : 'Dark mode'; b.setAttribute('aria-pressed', dk ? 'true' : 'false'); }
  b.addEventListener('click', function () {
    var dk = root.getAttribute('data-theme') !== 'dark';
    root.classList.add('wt-theme-anim'); setTimeout(function () { root.classList.remove('wt-theme-anim'); }, 600);
    if (dk) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    LS('wt-theme', dk ? 'dark' : 'light'); label();
    var m = d.querySelector('meta[name=theme-color]'); if (m) { if (!m.dataset.l) m.dataset.l = m.content; m.content = dk ? getComputedStyle(d.body).backgroundColor : m.dataset.l; }
    try { window.ScrollTrigger && ScrollTrigger.refresh(); } catch (e) {}
  });
  label();
  function mount() {
    var t = me && me.getAttribute('data-mount') && d.querySelector(me.getAttribute('data-mount'));
    if (t && t.parentNode) t.parentNode.insertBefore(b, t);
    else { b.style.cssText = 'position:fixed;top:14px;right:70px;z-index:9991;background:#fff;color:#111'; d.body.appendChild(b); }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', mount); else mount();
})();
