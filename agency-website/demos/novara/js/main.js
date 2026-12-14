/* ==========================================================================
   Novara Dental Studio — global behavior
   Vanilla JS, no dependencies. Every module guards on presence.
   ========================================================================== */
(function () {
  'use strict';

  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header: shadow on scroll ----------
     Two guards against the bar flickering near the threshold:

     1. Hysteresis. A single 8px trip point meant one scroll wheel tick, one
        momentum bounce at the top of the page, or one rubber-band on a
        trackpad could cross it repeatedly and strobe the shadow on and off.
        The class is now added at 64px and only removed again below 24px, so
        nothing short of a deliberate scroll back to the top can flip it.
     2. rAF coalescing. Scroll fires far more often than the screen repaints;
        writing a class on every event invalidates style more times per frame
        than the browser can use.

     The state itself no longer changes the header's height — see the note in
     style.css. It only changes paint, so a toggle cannot move the page. */
  (function header() {
    var h = $('.site-header');
    if (!h) return;
    var ON = 80, OFF = 40;
    var stuck = false, ticking = false;
    var apply = function () {
      ticking = false;
      var y = window.scrollY;
      if (!stuck && y > ON) { stuck = true; h.classList.add('is-stuck'); }
      else if (stuck && y < OFF) { stuck = false; h.classList.remove('is-stuck'); }
    };
    var onScroll = function () {
      if (!ticking) { ticking = true; requestAnimationFrame(apply); }
    };
    /* First check in the next frame: reading scrollY now would force a full
       layout in the middle of start-up, before the other modules have made
       their DOM changes. */
    requestAnimationFrame(apply);
    window.addEventListener('scroll', onScroll, { passive: true });
  })();

  /* ---------- Mobile drawer ---------- */
  (function drawer() {
    var btn = $('.nav__toggle'), drw = $('#nav-drawer'), scrim = $('#scrim');
    if (!btn || !drw) return;
    var setOpen = function (open) {
      btn.setAttribute('aria-expanded', String(open));
      drw.classList.toggle('is-open', open);
      /* Over the home hero the bar is transparent; an open drawer needs it solid. */
      var hdr = $('.site-header');
      if (hdr) hdr.classList.toggle('is-open', open);
      if (scrim) scrim.classList.toggle('is-on', open);
      document.body.classList.toggle('no-scroll', open);
    };
    btn.addEventListener('click', function () { setOpen(btn.getAttribute('aria-expanded') !== 'true'); });
    if (scrim) scrim.addEventListener('click', function () { setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });

    $$('.drawer__link[aria-controls]', drw).forEach(function (t) {
      t.addEventListener('click', function () {
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        var open = t.getAttribute('aria-expanded') === 'true';
        t.setAttribute('aria-expanded', String(!open));
        if (panel) panel.style.maxHeight = open ? 0 : panel.scrollHeight + 'px';
      });
    });
  })();

  /* ---------- Multi-language (i18n) ----------
     English is the shipped DOM, so it needs no bundle and doubles as the
     fallback: a key missing from another language simply leaves the original
     English text in place. Nothing can ever render blank or show a raw key.

     Bundles are fetched once per language and cached, so switching back and
     forth is instant and costs no further requests. */
  var i18n = (function () {
    var STORE = 'nv_lang';
    var DEFAULT = 'en';
    var cache = {};
    var current = DEFAULT;

    var read = function () {
      try { return localStorage.getItem(STORE) || DEFAULT; } catch (e) { return DEFAULT; }
    };

    /* Remember the shipped English once, so switching back restores it exactly. */
    var snapshot = function (el, prop) {
      var k = 'i18nOrig' + prop;
      if (el.dataset[k] === undefined) el.dataset[k] = prop === 'Text' ? el.textContent : '';
      return el.dataset[k];
    };

    var apply = function (dict) {
      $$('[data-i18n]').forEach(function (el) {
        var fallback = snapshot(el, 'Text');
        var v = dict[el.getAttribute('data-i18n')];
        var next = (v === undefined || v === null || v === '') ? fallback : v;
        /* Unchanged text is left alone: keeps inline markup (headline word
           wrappers) in English and skips needless DOM writes at start-up. */
        if (el.textContent !== next) el.textContent = next;
      });
      $$('[data-i18n-attr]').forEach(function (el) {
        el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
          var bits = pair.split(':');
          var attr = (bits[0] || '').trim();
          var key = (bits[1] || '').trim();
          if (!attr || !key) return;
          var store = 'i18nAttr' + attr.replace(/[^a-z]/gi, '');
          if (el.dataset[store] === undefined) el.dataset[store] = el.getAttribute(attr) || '';
          var v = dict[key];
          el.setAttribute(attr, (v === undefined || v === null || v === '') ? el.dataset[store] : v);
        });
      });
    };

    var load = function (code, cb) {
      if (code === DEFAULT) { cb({}); return; }            // English = untouched DOM
      if (cache[code]) { cb(cache[code]); return; }
      if (!window.fetch) { cb({}); return; }
      /* Default caching, not force-cache: force-cache would keep serving a stale
         bundle after a deploy until it expired, so corrected translations would
         not reach returning visitors. Normal HTTP caching is the right control. */
      fetch('/demos/novara/i18n/' + code + '.json')
        .then(function (r) { return r.ok ? r.json() : {}; })
        .then(function (d) { cache[code] = d; cb(d); })
        .catch(function () { cb({}); });                    // offline / 404 -> English
    };

    var set = function (code, opts) {
      opts = opts || {};
      load(code, function (dict) {
        current = code;
        /* Start-up in English: the DOM already is English, so skip apply().
           It would only write a snapshot attribute onto every translatable
           element (hundreds of DOM writes and a style invalidation during
           first paint). The first switch away from English still runs apply(),
           which snapshots the untouched English DOM at that moment. */
        if (!opts.initial || code !== DEFAULT) apply(dict);
        /* Write only what changes: re-setting <html lang> to the same value
           still re-styles every element (:lang), and re-setting the label or
           aria-checked trips the header's :has() rules, all during first paint. */
        var root = document.documentElement;
        if (root.lang !== code) root.lang = code;
        try { localStorage.setItem(STORE, code); } catch (e) {}
        var label = $('[data-lang-label]');
        if (label && label.textContent !== code.toUpperCase()) label.textContent = code.toUpperCase();
        $$('.lang-switch__menu button').forEach(function (b) {
          var on = String(b.dataset.code === code);
          if (b.getAttribute('aria-checked') !== on) b.setAttribute('aria-checked', on);
        });
        document.dispatchEvent(new CustomEvent('nv:lang', { detail: { code: code, dict: dict } }));
        if (opts.announce) {
          var name = $('.lang-switch__menu button[data-code="' + code + '"]');
          toast((dict['js.langSet'] || 'Language set to') + ' ' + (name ? name.textContent.trim() : code));
        }
      });
    };

    return {
      init: function () { set(read(), { announce: false, initial: true }); },
      set: set,
      /* Look up a runtime string (toasts etc.) with English passed in as the
         fallback, so JS-generated copy follows the same rule as the DOM. */
      s: function (key, english) {
        var d = cache[current];
        return (d && d[key]) || english;
      }
    };
  })();
  window.nvI18n = i18n;

  (function langSwitcher() {
    var wrap = $('.lang-switch');
    if (!wrap) { i18n.init(); return; }
    var btn = $('.lang-switch__btn', wrap);
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = wrap.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', function () {
      wrap.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { wrap.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); }
    });
    $$('.lang-switch__menu button', wrap).forEach(function (b) {
      b.addEventListener('click', function () {
        i18n.set(b.dataset.code, { announce: true });
        wrap.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      });
    });
    i18n.init();
  })();

  /* ---------- Signature treatments: the hovered (or focused) row's image
     crossfades in. No autoplay: with no hover the first image rests. ---------- */
  (function treatments() {
    var sec = document.querySelector('.treat');
    if (!sec) return;
    var imgs = $$('.treat__img', sec), rows = $$('.treat__row', sec);
    if (!imgs.length || !rows.length) return;
    function show(i) { imgs.forEach(function (im, k) { im.classList.toggle('is-on', k === i); }); }
    sec.classList.add('treat--live');
    show(0);
    rows.forEach(function (r, i) {
      function on() { show(i); }
      r.addEventListener('mouseenter', on);
      r.addEventListener('focus', on);
    });
  })();

  /* ---------- Stat counters ---------- */
  (function counters() {
    /* Real final numbers are in the HTML; animate only when JS runs. */
    var nodes = $$('[data-count]');
    if (!nodes.length || reduceMotion) return;
    var run = function (el) {
      var target = parseFloat(el.dataset.count),
          dec = (el.dataset.count.split('.')[1] || '').length,
          dur = 1500, t0 = null;
      el.textContent = (0).toFixed(dec);
      var tick = function (ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(dec);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if (!('IntersectionObserver' in window)) { nodes.forEach(run); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.5 });
    nodes.forEach(function (n) { io.observe(n); });
  })();

  /* ---------- Hero parallax ---------- */
  (function parallax() {
    var layers = $$('[data-parallax]');
    if (!layers.length || reduceMotion) return;
    var ticking = false;
    var update = function () {
      var y = window.scrollY;
      layers.forEach(function (l) {
        var speed = parseFloat(l.dataset.parallax) || 0.18;
        l.style.transform = 'translate3d(0,' + (y * speed).toFixed(1) + 'px,0)';
      });
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
  })();

  /* ---------- Accordions ---------- */
  (function accordion() {
    $$('.accordion').forEach(function (acc) {
      var single = acc.dataset.single === 'true';
      $$('.accordion__btn', acc).forEach(function (btn) {
        var panel = document.getElementById(btn.getAttribute('aria-controls'));
        if (!panel) return;
        /* An item that starts open needs no measuring: 'none' shows it whole,
           and reading scrollHeight here would force a full layout at start-up. */
        if (btn.getAttribute('aria-expanded') === 'true') panel.style.maxHeight = 'none';
        btn.addEventListener('click', function () {
          var open = btn.getAttribute('aria-expanded') === 'true';
          /* Closing from 'none': pin the real height first so the close animates. */
          if (open && panel.style.maxHeight === 'none') { panel.style.maxHeight = panel.scrollHeight + 'px'; void panel.offsetHeight; }
          if (single && !open) {
            $$('.accordion__btn[aria-expanded="true"]', acc).forEach(function (o) {
              o.setAttribute('aria-expanded', 'false');
              var p = document.getElementById(o.getAttribute('aria-controls'));
              if (p && p.style.maxHeight === 'none') { p.style.maxHeight = p.scrollHeight + 'px'; void p.offsetHeight; }
              if (p) p.style.maxHeight = 0;
            });
          }
          btn.setAttribute('aria-expanded', String(!open));
          panel.style.maxHeight = open ? 0 : panel.scrollHeight + 'px';
        });
      });
    });
    window.addEventListener('resize', function () {
      $$('.accordion__btn[aria-expanded="true"]').forEach(function (b) {
        var p = document.getElementById(b.getAttribute('aria-controls'));
        if (p && p.style.maxHeight !== 'none') p.style.maxHeight = p.scrollHeight + 'px';
      });
    });
  })();

  /* ---------- Carousel ---------- */
  (function carousel() {
    $$('[data-carousel]').forEach(function (root) {
      var track = $('.carousel__track', root),
          slides = $$('.carousel__slide', track),
          prev = $('[data-car="prev"]', root),
          next = $('[data-car="next"]', root),
          dotsWrap = $('.carousel__dots', root);
      if (!track || !slides.length) return;

      /* Position readout for narrow screens, where the dot strip is hidden
         because nine dots cannot fit beside two 46px arrows. */
      var count = null;
      if (dotsWrap) {
        count = document.createElement('span');
        count.className = 'carousel__count';
        count.setAttribute('aria-live', 'polite');
        dotsWrap.insertAdjacentElement('afterend', count);
      }

      var index = 0;
      var perView = function () {
        var w = window.innerWidth;
        return w <= 640 ? 1 : w <= 980 ? 2 : parseInt(root.dataset.perView || '3', 10);
      };
      var pages = function () { return Math.max(1, Math.ceil(slides.length / perView())); };

      var dots = [];
      var buildDots = function () {
        if (!dotsWrap) return;
        dotsWrap.innerHTML = '';
        dots = [];
        for (var i = 0; i < pages(); i++) {
          var b = document.createElement('button');
          b.type = 'button';
          b.setAttribute('aria-label', 'Go to slide group ' + (i + 1));
          (function (n) { b.addEventListener('click', function () { index = n; render(); }); })(i);
          dotsWrap.appendChild(b);
          dots.push(b);
        }
      };
      var render = function () {
        var pv = perView();
        index = Math.max(0, Math.min(index, pages() - 1));
        track.style.transform = 'translateX(-' + (index * 100) + '%)';
        slides.forEach(function (s) { s.style.flexBasis = (100 / pv) + '%'; });
        dots.forEach(function (d, i) { d.setAttribute('aria-selected', String(i === index)); });
        if (count) count.textContent = (index + 1) + ' / ' + pages();
      };
      if (prev) prev.addEventListener('click', function () { index = index <= 0 ? pages() - 1 : index - 1; render(); });
      if (next) next.addEventListener('click', function () { index = index >= pages() - 1 ? 0 : index + 1; render(); });

      // swipe
      var x0 = null;
      root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      root.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 45) { index += dx < 0 ? 1 : -1; index = (index + pages()) % pages(); render(); }
        x0 = null;
      });

      buildDots(); render();
      window.addEventListener('resize', function () { buildDots(); render(); });

      if (root.dataset.autoplay === 'true' && !reduceMotion) {
        /* Previously this cleared the interval on mouseenter and never restarted
           it, so one hover killed autoplay for the rest of the visit. */
        var timer = null;
        var start = function () { if (!timer) timer = setInterval(function () { index = (index + 1) % pages(); render(); }, 6500); };
        var stop = function () { clearInterval(timer); timer = null; };
        start();
        root.addEventListener('mouseenter', stop);
        root.addEventListener('mouseleave', start);
        root.addEventListener('focusin', stop);
        root.addEventListener('focusout', start);
        document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
      }
    });
  })();

  /* ---------- Before / After slider ---------- */
  (function beforeAfter() {
    $$('.ba').forEach(function (ba) {
      var after = $('.ba__after', ba), handle = $('.ba__handle', ba), range = $('.ba__range', ba);
      var set = function (pct) {
        pct = Math.max(0, Math.min(100, pct));
        if (after) after.style.clipPath = 'inset(0 0 0 ' + pct + '%)';
        if (handle) handle.style.left = pct + '%';
        if (range) range.value = pct;
      };
      var fromEvent = function (clientX) {
        var r = ba.getBoundingClientRect();
        set(((clientX - r.left) / r.width) * 100);
      };
      var dragging = false;
      ba.addEventListener('pointerdown', function (e) { dragging = true; ba.setPointerCapture(e.pointerId); fromEvent(e.clientX); });
      ba.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e.clientX); });
      ba.addEventListener('pointerup', function () { dragging = false; });
      ba.addEventListener('pointercancel', function () { dragging = false; });
      if (range) range.addEventListener('input', function () { set(parseFloat(range.value)); });
      set(parseFloat(ba.dataset.start || '50'));

      /* Homepage featured case: the first time it scrolls into view the handle
         eases from 50% to 65% and back, once, to show that it can be dragged.
         Skipped if the visitor has already touched it or prefers less motion. */
      if (ba.closest('.res__feature') && !reduceMotion && 'IntersectionObserver' in window) {
        var touched = false;
        var touch = function () { touched = true; };
        ba.addEventListener('pointerdown', touch);
        if (range) { range.addEventListener('input', touch); range.addEventListener('keydown', touch); }
        var hint = new IntersectionObserver(function (entries) {
          if (!entries[0].isIntersecting) return;
          hint.disconnect();
          var t0 = null, D = 1800;
          var step = function (ts) {
            if (touched) return;
            if (t0 === null) t0 = ts;
            var p = Math.min(1, (ts - t0) / D);
            set(50 + 15 * (1 - Math.cos(2 * Math.PI * p)) / 2);
            if (p < 1) requestAnimationFrame(step);
          };
          setTimeout(function () { requestAnimationFrame(step); }, 400);
        }, { threshold: 0.6 });
        hint.observe(ba);
      }
    });
  })();

  /* ---------- Filter chips (gallery / testimonials / blog) ---------- */
  (function filters() {
    $$('[data-filter-group]').forEach(function (group) {
      var targetSel = group.dataset.filterTarget;
      var items = $$(targetSel + ' [data-cat]');
      var empty = $(group.dataset.filterEmpty || '#filter-empty');
      var apply = function (cat) {
        var shown = 0;
        items.forEach(function (it) {
          var match = cat === 'all' || (it.dataset.cat || '').split(' ').indexOf(cat) > -1;
          it.hidden = !match;
          if (match) shown++;
        });
        if (empty) empty.hidden = shown !== 0;
      };
      $$('.chip', group).forEach(function (chip) {
        chip.addEventListener('click', function () {
          $$('.chip', group).forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
          chip.setAttribute('aria-pressed', 'true');
          apply(chip.dataset.cat);
        });
      });
      var sel = $('select[data-filter-select]', group);
      if (sel) sel.addEventListener('change', function () { apply(sel.value); });
    });
  })();

  /* ---------- Live search filter (FAQ) ---------- */
  (function searchFilter() {
    $$('[data-search-for]').forEach(function (input) {
      var scope = $(input.dataset.searchFor);
      if (!scope) return;
      var empty = $('#faq-empty');
      input.addEventListener('input', function () {
        var q = input.value.trim().toLowerCase(), shown = 0;
        $$('[data-searchable]', scope).forEach(function (item) {
          var hit = !q || item.textContent.toLowerCase().indexOf(q) > -1;
          item.hidden = !hit;
          if (hit) shown++;
        });
        $$('[data-search-group]', scope).forEach(function (g) {
          g.hidden = $$('[data-searchable]:not([hidden])', g).length === 0;
        });
        if (empty) empty.hidden = shown !== 0;
      });
    });
  })();

  /* ---------- Lightbox ---------- */
  (function lightbox() {
    var lb = $('#lightbox');
    if (!lb) return;
    var content = $('#lightbox-content', lb);
    var open = function (html) {
      content.innerHTML = html;
      lb.classList.add('is-open');
      document.body.classList.add('no-scroll');
      // re-init any BA slider inside
      $$('.ba', content).forEach(function () {});
      initDynamicBA(content);
      var c = $('.lightbox__close', lb); if (c) c.focus();
    };
    var close = function () { lb.classList.remove('is-open'); document.body.classList.remove('no-scroll'); content.innerHTML = ''; };
    $$('[data-lightbox]').forEach(function (t) {
      t.addEventListener('click', function (e) {
        e.preventDefault();
        var tpl = document.getElementById(t.dataset.lightbox);
        if (tpl) open(tpl.innerHTML);
      });
    });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    $$('.lightbox__close', lb).forEach(function (b) { b.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  })();

  function initDynamicBA(scope) {
    $$('.ba', scope).forEach(function (ba) {
      if (ba.dataset.bound) return;
      ba.dataset.bound = '1';
      var after = $('.ba__after', ba), handle = $('.ba__handle', ba);
      var set = function (pct) {
        pct = Math.max(0, Math.min(100, pct));
        if (after) after.style.clipPath = 'inset(0 0 0 ' + pct + '%)';
        if (handle) handle.style.left = pct + '%';
      };
      var dragging = false;
      var move = function (x) { var r = ba.getBoundingClientRect(); set(((x - r.left) / r.width) * 100); };
      ba.addEventListener('pointerdown', function (e) { dragging = true; move(e.clientX); });
      ba.addEventListener('pointermove', function (e) { if (dragging) move(e.clientX); });
      window.addEventListener('pointerup', function () { dragging = false; });
      set(50);
    });
  }

  /* ---------- Modals (team profiles, video) ---------- */
  (function modals() {
    $$('[data-modal-open]').forEach(function (t) {
      t.addEventListener('click', function () {
        var m = document.getElementById(t.dataset.modalOpen);
        if (!m) return;
        m.classList.add('is-open');
        document.body.classList.add('no-scroll');
      });
    });
    $$('[data-modal]').forEach(function (m) {
      m.addEventListener('click', function (e) {
        if (e.target === m || e.target.closest('[data-modal-close]')) {
          m.classList.remove('is-open'); document.body.classList.remove('no-scroll');
        }
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        $$('[data-modal].is-open').forEach(function (m) { m.classList.remove('is-open'); });
        document.body.classList.remove('no-scroll');
      }
    });
  })();

  /* ---------- Back to top ---------- */
  (function backTop() {
    var b = $('#back-to-top');
    if (!b) return;
    window.addEventListener('scroll', function () { b.classList.toggle('is-on', window.scrollY > 700); }, { passive: true });
    b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });
  })();

  /* ---------- TOC scroll spy ---------- */
  (function toc() {
    var links = $$('.toc a');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (l) {
      var el = document.querySelector(l.getAttribute('href'));
      if (el) map[el.id] = l;
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('is-active'); });
          if (map[e.target.id]) map[e.target.id].classList.add('is-active');
        }
      });
    }, { rootMargin: '-15% 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
  })();

  /* ---------- Toast ---------- */
  function toast(msg) {
    var t = document.createElement('div');
    t.setAttribute('role', 'status');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:32px;transform:translateX(-50%) translateY(16px);z-index:500;' +
      'background:#12302A;color:#fff;padding:.85rem 1.25rem;border-radius:999px;font-size:.875rem;font-weight:600;' +
      'box-shadow:0 18px 50px rgba(31,77,64,.3);opacity:0;transition:all .3s cubic-bezier(.16,1,.3,1);max-width:92vw;text-align:center';
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.style.opacity = '1'; t.style.transform = 'translateX(-50%) translateY(0)'; });
    setTimeout(function () {
      t.style.opacity = '0'; t.style.transform = 'translateX(-50%) translateY(16px)';
      setTimeout(function () { t.remove(); }, 350);
    }, 3800);
  }
  window.nvToast = toast;

  /* ---------- Supabase helpers ----------
     One place that knows how to talk to the backend, so both forms behave
     identically on success and on failure. */
  function sbInsert(table, payload) {
    if (!window.nvSupabase) {
      return Promise.resolve({ error: { message: 'The connection to our booking system could not be loaded. Please check your internet connection.' } });
    }
    /* No .select() chained on purpose: this project's RLS is insert-only, and
       asking PostgREST to return the row is rejected as an RLS violation even
       though the insert itself succeeds. */
    return window.nvSupabase.from(table).insert(payload)
      .then(function (res) { return { error: res.error || null }; })
      .catch(function (err) { return { error: { message: (err && err.message) || 'Network error' } }; });
  }

  /* Human-readable reason, without leaking Postgres internals at the visitor. */
  function sbMessage(error) {
    if (!error) return '';
    var m = String(error.message || '');
    if (/Failed to fetch|NetworkError|connection/i.test(m)) return 'We could not reach the server — please check your connection.';
    if (/row-level security|42501/i.test(m)) return 'The server refused the submission.';
    return m;
  }

  function showFormError(scope, error) {
    var box = scope.querySelector('[data-form-error]') || document.getElementById('book-error');
    if (!box) { toast(sbMessage(error)); return; }
    var detail = box.querySelector('[data-form-error-detail]');
    if (detail) detail.textContent = sbMessage(error);
    box.hidden = false;
    box.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  }

  function setBusy(btn, busy, busyLabel) {
    if (!btn) return;
    if (busy) {
      btn.dataset.idleHtml = btn.innerHTML;
      btn.setAttribute('aria-busy', 'true');
      btn.disabled = true;
      btn.textContent = busyLabel;
    } else {
      if (btn.dataset.idleHtml) btn.innerHTML = btn.dataset.idleHtml;
      btn.removeAttribute('aria-busy');
      btn.disabled = false;
    }
  }

  /* ---------- Generic form handling ---------- */
  (function forms() {
    var emailRe = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
    var phoneRe = /^[\d\s()+-]{7,}$/;

    window.nvValidate = function (scope) {
      var ok = true;
      $$('[required]', scope).forEach(function (f) {
        var field = f.closest('.field') || f.closest('.checkbox');
        var bad = false;
        if (f.type === 'checkbox') bad = !f.checked;
        else if (!f.value.trim()) bad = true;
        else if (f.type === 'email' && !emailRe.test(f.value)) bad = true;
        else if (f.type === 'tel' && !phoneRe.test(f.value)) bad = true;
        if (field) field.classList.toggle('has-error', bad);
        if (bad && ok) { f.focus(); }
        if (bad) ok = false;
      });
      return ok;
    };

    $$('form[data-demo-form]').forEach(function (form) {
      form.addEventListener('input', function (e) {
        var field = e.target.closest('.field');
        if (field) field.classList.remove('has-error');
      });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!window.nvValidate(form)) { toast(i18n.s('js.formIncomplete', 'Please complete the highlighted fields.')); return; }

        var done = document.getElementById(form.dataset.demoForm);
        var table = form.dataset.supabase;
        var errBox = form.querySelector('[data-form-error]');
        if (errBox) errBox.hidden = true;

        var reveal = function () {
          if (!done) { toast('Demo: on your live site this goes to your email.'); form.reset(); return; }
          form.hidden = true;
          done.hidden = false;
          done.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        };

        if (!table) { reveal(); return; }          // forms with no backend binding

        var fd = new FormData(form);
        var val = function (n) { return (fd.get(n) || '').toString().trim(); };

        /* The table has no columns for service / preferred date / location, but
           dropping them would lose real lead intent, so they are appended to the
           message body rather than discarded. */
        var extras = [];
        if (val('service')) extras.push('Service of interest: ' + val('service'));
        if (val('preferred_date')) extras.push('Preferred date: ' + val('preferred_date'));
        if (val('location')) extras.push('Preferred location: ' + val('location'));
        var message = val('message');
        if (extras.length) message += '\n\n---\n' + extras.join('\n');

        var btn = form.querySelector('button[type="submit"]');
        setBusy(btn, true, 'Sending…');

        sbInsert(table, {
          name: val('name'),
          email: val('email'),
          phone: val('phone'),
          message: message
        }).then(function (r) {
          setBusy(btn, false);
          /* On failure the form is left exactly as the visitor filled it. */
          if (r.error) { showFormError(form, r.error); return; }
          reveal();
        });
      });
    });

    // Smart contact form: guess service interest from the message text
    var msg = $('#contact-message'), guess = $('#contact-guess'), guessName = $('#contact-guess-name'), svcSel = $('#contact-service');
    if (msg && guess) {
      var rules = [
        ['whitening', ['whiten', 'bleach', 'brighter', 'stain', 'shade']],
        ['braces', ['brace', 'align', 'invisalign', 'crooked', 'straighten', 'ortho']],
        ['dental-implants', ['implant', 'missing tooth', 'missing teeth', 'denture']],
        ['emergency-dental-care', ['emergency', 'urgent', 'severe pain', 'knocked', 'broken tooth', 'bleeding']],
        ['root-canal-treatment', ['root canal', 'nerve', 'abscess', 'throbbing']],
        ['pediatric-dentistry', ['child', 'kid', 'son', 'daughter', 'toddler']],
        ['teeth-cleaning', ['clean', 'scaling', 'hygien', 'plaque', 'tartar']],
        ['gum-treatment', ['gum', 'bleeding gums', 'perio']],
        ['wisdom-teeth-removal', ['wisdom']]
      ];
      var labels = {
        'whitening': 'Teeth Whitening', 'braces': 'Braces & Orthodontics', 'dental-implants': 'Dental Implants',
        'emergency-dental-care': 'Emergency Dental Care', 'root-canal-treatment': 'Root Canal Treatment',
        'pediatric-dentistry': 'Pediatric Dentistry', 'teeth-cleaning': 'Teeth Cleaning',
        'gum-treatment': 'Gum Treatment', 'wisdom-teeth-removal': 'Wisdom Teeth Removal'
      };
      msg.addEventListener('input', function () {
        var text = msg.value.toLowerCase(), hit = null;
        rules.some(function (r) {
          return r[1].some(function (k) { if (text.indexOf(k) > -1) { hit = r[0]; return true; } return false; });
        });
        if (hit) {
          guess.hidden = false;
          if (guessName) guessName.textContent = labels[hit];
          if (svcSel && !svcSel.dataset.touched) svcSel.value = hit;
        } else { guess.hidden = true; }
      });
      if (svcSel) svcSel.addEventListener('change', function () { svcSel.dataset.touched = '1'; });
    }
  })();

  /* ---------- Newsletter ---------- */
  (function newsletter() {
    $$('form[data-newsletter]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var i = $('input', f);
        if (!i.value.trim() || i.value.indexOf('@') < 0) { toast(i18n.s('js.emailInvalid', 'Please enter a valid email address.')); return; }
        toast(i18n.s('js.subscribed', 'Demo: on your live site, subscribers go straight to your email list.'));
        f.reset();
      });
    });
  })();

  /* ---------- Sticky book: mini form ---------- */
  (function miniBook() {
    var trigger = $('#mini-book-toggle'), panel = $('#mini-book');
    if (!trigger || !panel) return;
    trigger.addEventListener('click', function (e) { e.preventDefault(); panel.classList.toggle('is-open'); });
    $$('[data-mini-close]', panel).forEach(function (b) { b.addEventListener('click', function () { panel.classList.remove('is-open'); }); });
  })();

  /* ---------- Chat assistant (Nova) ----------
     Two modes, set by CHAT_MODE below:
       'faq' – free built-in answers, no server (public demo link).
       'ai'  – n8n AI receptionist that can book, reschedule and cancel.
     If the AI cannot be reached, the built-in answers are used instead, so
     the bubble never hangs or shows a blank reply. */
  (function chat() {
    var fab = $('#chat-fab'), panel = $('#chat-panel');
    if (!fab || !panel) return;
    var body = $('#chat-body', panel), form = $('#chat-form', panel), input = $('#chat-input', panel);
    var chips = $('#chat-chips', panel), badge = $('#chat-badge');
    var sendBtn = form ? form.querySelector('button[type="submit"]') : null;

    /* ================= CHAT MODE (change this one line) =================
       'faq' = free built-in answers. No AI, no server, costs nothing.
               Use this for the public demo link you send to clinics.
       'ai'  = n8n AI receptionist: answers AND books, reschedules and
               cancels in Google Calendar. Uses OpenAI credits, and only
               works while n8n is running at AI_WEBHOOK.
       ==================================================================== */
    var CHAT_MODE = 'faq';
    var AI_WEBHOOK = 'http://localhost:5678/webhook/3cc8c2f9-8762-4d33-b064-2f2bd4b8c2ff/chat';

    var PHONE = '(212) 555-0134';
    var PHONE_RAW = '+12125550134';
    var EMERGENCY = '(212) 555-0199';
    var EMERGENCY_RAW = '+12125550199';
    var BOOK_URL = '/demos/novara/book-appointment.html';
    var MIN_GAP_MS = 2500;      // client-side throttle
    var TIMEOUT_MS = 45000;     // AI replies that use several tools can take ~15s

    var busy = false;
    var lastSentAt = 0;

    /* One id per browser tab so the AI remembers the conversation. */
    var SESSION = (function () {
      var id = 'web-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      try {
        var s = sessionStorage.getItem('nova-chat-sid');
        if (s) return s;
        sessionStorage.setItem('nova-chat-sid', id);
      } catch (e) { /* private mode: fall back to a per-load id */ }
      return id;
    })();

    var callLink = '<a href="tel:' + PHONE_RAW + '">' + PHONE + '</a>';
    var emergencyLink = '<a href="tel:' + EMERGENCY_RAW + '">' + EMERGENCY + '</a>';
    var bookLink = '<a href="' + BOOK_URL + '">book online</a>';

    /* Built-in answers used in 'faq' mode (and as a safety net in 'ai' mode
       if n8n cannot be reached). Keep in sync with src/data and the Sheet.
       Longer keywords score higher, so specific questions beat general ones. */
    var KB = [
      { k: ['hour', 'open', 'opening', 'close', 'closing', 'timing', 'saturday', 'sunday', 'weekend', 'early', 'late appointment', 'evening'],
        a: 'We are open Monday to Thursday 8:00am–7:00pm, Friday 8:00am–5:00pm and Saturday 9:00am–4:00pm. Closed Sunday, but our emergency line is open 24/7 on ' + emergencyLink + '.' },
      { k: ['insurance', 'insured', 'delta', 'cigna', 'aetna', 'metlife', 'guardian', 'concordia', 'humana', 'ameritas', 'ppo', 'in-network', 'in network', 'covered', 'coverage'],
        a: 'We are in-network with Delta Dental, Cigna, Aetna, MetLife, Guardian, United Concordia, Humana and Ameritas, and accept most other PPO plans. We verify your benefits before your visit and file every claim for you.' },
      { k: ['no insurance', 'without insurance', "don't have insurance", 'do not have insurance', 'uninsured', 'membership', 'novara care'],
        a: 'No insurance? Our Novara Care membership is $29 a month and includes two exams, two cleanings, all routine X-rays and 20% off any other treatment.' },
      { k: ['payment plan', 'payment', 'pay monthly', 'monthly', 'financing', 'finance', 'carecredit', 'installment', 'afford'],
        a: 'Yes — interest-free plans over 12 months for treatment above $500, and CareCredit plans up to 60 months. We accept cash and all major cards too.' },
      { w: 0.5, k: ['price', 'prices', 'cost', 'how much', 'fee', 'fees', 'expensive', 'cheap'],
        a: 'Typical starting prices: checkup & exam $89, cleaning $129, fillings $185, whitening $349, root canal $895, crowns $1,150, implants $3,200, braces $3,400, kids visits $69. You always get a written estimate before any treatment.' },
      { k: ['service', 'services', 'treatment', 'treatments', 'what do you offer', 'what do you do'],
        a: 'We offer checkups and cleanings, fillings, root canals, crowns, implants, whitening, braces and clear aligners, gum treatment, wisdom teeth removal, kids dentistry and 24/7 emergency care. Ask me about any of them!' },
      { k: ['address', 'location', 'located', 'where are you', 'where is', 'directions', 'parking', 'park', 'subway', 'train'],
        a: 'We are at 123 Madison Avenue, New York, NY 10016 (between East 30th and 31st). Free validated garage parking, and the 6 train at 28 St is two blocks away.' },
      { k: ['emergency', 'pain', 'hurt', 'hurts', 'swelling', 'swollen', 'broken', 'chipped', 'cracked', 'bleeding', 'urgent', 'toothache', 'abscess', 'knocked'],
        a: 'I am sorry you are in pain. Please call our emergency line ' + emergencyLink + ' right now — we hold same-day emergency slots every weekday and the line is answered 24/7. If swelling is near your eye or affects swallowing, go to an emergency room.' },
      { k: ['book', 'appointment', 'schedule', 'slot', 'available', 'availability'],
        a: 'You can pick a time on our ' + bookLink + ' calendar — confirmation is instant — or call ' + callLink + ' and we will book it for you.' },
      { k: ['reschedule', 'cancel', 'cancel my', 'change my appointment', 'move my appointment'],
        a: 'No problem — use the link in your confirmation email or call ' + callLink + '. We ask for 48 hours notice; a first missed appointment is never charged.' },
      { k: ['new patient', 'first visit', 'first appointment', 'first time', 'accepting new'],
        a: 'Yes, we welcome new patients! Your first visit takes 60–90 minutes: digital X-rays, a full exam, gum check and oral cancer screening, then a written, costed treatment plan. The checkup starts from $89.' },
      { k: ['bring', 'paperwork', 'forms', 'arrive'],
        a: 'Please bring a photo ID, your insurance card, a list of current medications and any recent X-rays. Arrive 10 minutes early if you filled in the forms online, or 20 minutes if not.' },
      { k: ['cleaning', 'clean my teeth', 'hygiene', 'hygienist', 'scale', 'polish'],
        a: 'A professional cleaning (scaling, polishing and hygiene) starts from $129 and takes about 60 minutes. Most insurance covers two a year.' },
      { k: ['checkup', 'check-up', 'exam', 'how often'],
        a: 'Our comprehensive checkup and exam starts from $89. We recommend a checkup and cleaning every six months.' },
      { k: ['whiten', 'whitening', 'bleach', 'yellow', 'stain', 'brighter'],
        a: 'Whitening options: in-office Zoom (90 minutes, up to 8 shades) $349, custom take-home trays $249, or both for $479.' },
      { k: ['filling', 'fillings', 'cavity', 'cavities', 'amalgam'],
        a: 'Tooth-colored fillings start from $185, usually done the same day in 30–50 minutes. We do not use mercury amalgam.' },
      { k: ['root canal', 'nerve', 'infected tooth'],
        a: 'Root canal treatment saves your natural tooth. It starts from $895 and takes 60–90 minutes, with modern anesthetic so most patients feel pressure, not pain.' },
      { k: ['crown', 'crowns', 'cap'],
        a: 'Ceramic and zirconia crowns start from $1,150. A crown preparation takes about 75 minutes.' },
      { k: ['implant', 'implants', 'missing tooth', 'missing teeth', 'replace a tooth'],
        a: 'Dental implants are a permanent tooth replacement, starting from $3,200. Implant consultations are free.' },
      { k: ['invisalign', 'aligner', 'aligners', 'braces', 'orthodont', 'straighten', 'crooked'],
        a: 'We offer clear aligners (from $4,200, usually 6–18 months), ceramic braces (from $4,800), metal braces (from $3,400) and lingual braces (from $7,900). Consultations include a 3D smile preview.' },
      { k: ['kid', 'kids', 'child', 'children', 'son', 'daughter', 'baby', 'toddler', 'pediatric', 'family'],
        a: 'Yes — gentle pediatric care starts from $69, and we recommend a first visit by age one. Families can book back-to-back slots.' },
      { k: ['wisdom'],
        a: 'Wisdom teeth removal starts from $395, with nitrous, oral or IV sedation available.' },
      { k: ['gum', 'gums', 'bleeding gums', 'deep cleaning', 'periodont'],
        a: 'Gum treatment and deep cleaning start from $395. A checkup will show exactly what your gums need.' },
      { k: ['nervous', 'anxious', 'anxiety', 'scared', 'afraid', 'fear', 'terrified', 'sedation', 'does it hurt', 'painless'],
        a: 'You are in good hands. We offer a free familiarisation visit, nitrous oxide, oral and IV sedation, noise-canceling headphones, and a stop signal we always honor. Tell us when you book and we allow extra time.' },
      { k: ['x-ray', 'xray', 'radiation'],
        a: 'We use digital, ultra-low-dose X-rays (from $45). They are quick, safe and show what the eye cannot.' },
      { k: ['spanish', 'español', 'espanol', 'language', 'languages'],
        a: 'Our team speaks English and Spanish — ¡hablamos español! Some team members also speak Italian and Portuguese.' },
      { k: ['phone number', 'call you', 'contact', 'email', 'reach you', 'human', 'real person', 'speak to someone', 'talk to someone'],
        a: 'You can reach our team on ' + callLink + ' or hello@novaradental.com. For emergencies call ' + emergencyLink + ' (24/7).' },
      { k: ['are you a bot', 'are you real', 'who are you', 'are you human'],
        a: 'I am Nova, Novara Dental’s virtual assistant. I answer common questions instantly — for anything else our team is a call away on ' + callLink + '.' },
      { k: ['thank', 'thanks', 'thx', 'great', 'perfect', 'awesome'],
        a: 'You are welcome! Is there anything else I can help you with?' },
      { k: ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening'],
        a: 'Hello! How can I help you today? You can ask about treatments, prices, insurance, opening hours or booking.' }
    ];

    var escapeHtml = function (v) {
      return String(v).replace(/[&<>"']/g, function (c) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
      });
    };

    var say = function (html, who) {
      var d = document.createElement('div');
      d.className = 'msg msg--' + (who || 'bot');
      d.innerHTML = html;
      body.appendChild(d);
      body.scrollTop = body.scrollHeight;
      return d;
    };

    var typingBubble = function () {
      var t = say('<span class="typing"><i></i><i></i><i></i></span>');
      return {
        replace: function (html) { t.innerHTML = html; body.scrollTop = body.scrollHeight; },
        remove: function () { t.remove(); }
      };
    };

    var setBusy = function (on) {
      busy = on;
      if (sendBtn) sendBtn.disabled = on;
      if (input) input.disabled = on;
    };

    /* Best built-in answer for a question, or null. */
    var kbAnswer = function (text) {
      var q = ' ' + String(text).toLowerCase() + ' ', best = null, score = 0;
      for (var i = 0; i < KB.length; i++) {
        var s = 0;
        for (var j = 0; j < KB[i].k.length; j++) {
          var k = KB[i].k[j];
          var hit = k.length <= 3 ? new RegExp('[^a-z]' + k + '[^a-z]').test(q) : q.indexOf(k) > -1;
          if (hit) s += k.length;
        }
        s *= (KB[i].w || 1);
        if (s > score) { score = s; best = KB[i]; }
      }
      return best ? best.a : null;
    };

    var FALLBACK =
      'Great question — our team will be happy to help with that. Please call ' + callLink +
      ' or ' + bookLink + '.';
    var UNAVAILABLE =
      'Sorry, I am having trouble responding right now — please call us on ' + callLink +
      ' or try again in a moment.';

    /* AI replies are plain text with light markdown: keep it safe, keep **bold**. */
    var formatAi = function (txt) {
      return escapeHtml(txt)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br>');
    };

    var ask = function (text) {
      var bubble = typingBubble();

      if (CHAT_MODE !== 'ai') {
        setTimeout(function () { bubble.replace(kbAnswer(text) || FALLBACK); }, 450);
        return;
      }

      setBusy(true);
      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, TIMEOUT_MS);
      var opts = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sendMessage', sessionId: SESSION, chatInput: text })
      };
      if (ctrl) opts.signal = ctrl.signal;

      fetch(AI_WEBHOOK, opts)
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (data) {
          clearTimeout(timer);
          setBusy(false);
          var reply = data && (data.output || data.text);
          bubble.replace(reply ? formatAi(reply) : (kbAnswer(text) || UNAVAILABLE));
        })
        .catch(function () {
          clearTimeout(timer);
          setBusy(false);
          bubble.replace(kbAnswer(text) || UNAVAILABLE);
        });
    };

    var send = function (text) {
      text = String(text || '').trim();
      if (!text || busy) return;

      var since = Date.now() - lastSentAt;
      if (since < MIN_GAP_MS) {
        /* Throttle rather than queue: the daily quota is small and a queued
           burst would drain it just as fast. */
        setBusy(true);
        var wait = MIN_GAP_MS - since;
        var note = say('<em style="opacity:.8">Please wait a moment…</em>');
        setTimeout(function () {
          note.remove();
          setBusy(false);
          say(escapeHtml(text), 'me');
          lastSentAt = Date.now();
          ask(text);
        }, wait);
        return;
      }

      say(escapeHtml(text), 'me');
      lastSentAt = Date.now();
      ask(text);
    };

    var opened = false;
    var open = function () {
      panel.classList.add('is-open');
      if (badge) badge.hidden = true;
      if (!opened) {
        opened = true;
        say(CHAT_MODE === 'ai'
          ? 'Hi, I am Nova — the Novara Dental assistant. Ask me anything, or I can book, reschedule or cancel an appointment for you.'
          : 'Hi, I am Nova — the Novara Dental assistant. Ask me about treatments, prices, insurance, opening hours or booking.');
      }
      setTimeout(function () { if (input) input.focus(); }, 320);
    };

    fab.addEventListener('click', function () {
      panel.classList.contains('is-open') ? panel.classList.remove('is-open') : open();
    });
    $$('[data-chat-close]', panel).forEach(function (b) {
      b.addEventListener('click', function () { panel.classList.remove('is-open'); });
    });

    if (chips) $$('button', chips).forEach(function (c) {
      c.addEventListener('click', function () { send(c.textContent); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value;
      input.value = '';
      send(v);
    });
  })();

  /* ---------- Messaging panel (WhatsApp / text) ----------
     The square button above the chat and the icon in the Call / Book bar
     open the same panel. Without JS the bar icon is a plain WhatsApp link. */
  (function messaging() {
    var panel = $('#dm-panel');
    if (!panel) return;
    var triggers = $$('#dm-fab, [data-dm-open]');
    var chat = $('#chat-panel');
    var set = function (open) {
      panel.classList.toggle('is-open', open);
      triggers.forEach(function (t) { t.setAttribute('aria-expanded', open ? 'true' : 'false'); });
      if (open) {
        if (chat) chat.classList.remove('is-open');
        var first = panel.querySelector('.dm__list a');
        setTimeout(function () { if (first) first.focus({ preventScroll: true }); }, 60);
      }
    };
    triggers.forEach(function (t) {
      t.addEventListener('click', function (e) { e.preventDefault(); set(!panel.classList.contains('is-open')); });
    });
    $$('[data-dm-close]', panel).forEach(function (b) { b.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('is-open')) set(false); });
    document.addEventListener('click', function (e) {
      if (panel.classList.contains('is-open') && !panel.contains(e.target) && !triggers.some(function (t) { return t.contains(e.target); })) set(false);
    });
    var fab = $('#chat-fab');
    if (fab) fab.addEventListener('click', function () { set(false); });
  })();

  /* The multistep booking module lived here. It was removed when Cal.com took
     over scheduling: Cal owns availability, slot selection, the confirmation
     email and calendar sync, so a second hand-rolled stepper writing to the
     Supabase `appointments` table would have been a competing source of truth.
     NOTE: appointments no longer land in Supabase — Cal.com is now the record.
     To mirror them back, add a Cal.com webhook -> Supabase function. */

  /* ---------- Google Reviews widget (demo data; swap for Places API) ---------- */
  (function reviews() {
    var host = $('#google-reviews');
    if (!host) return;
    /* The "Sample reviews (demo)" label lives in the markup; no date is faked. */
  })();

  /* ---------- Lazy-load videos on click ----------
     The clips are self-hosted, so this swaps in a plain <video> rather than a
     third-party iframe: nothing loads from another origin until the visitor
     actually presses play, and there is no embed to track them. `data-video`
     holds a file path, not a provider id. */
  (function videos() {
    $$('[data-video]').forEach(function (card) {
      var play = function () {
        var src = card.dataset.video;
        if (!src) return;
        var wrap = document.createElement('div');
        wrap.style.cssText = 'aspect-ratio:16/9;border-radius:18px;overflow:hidden;background:#163A30';
        var v = document.createElement('video');
        v.src = src;
        v.controls = true;
        v.autoplay = true;
        v.playsInline = true;
        v.preload = 'metadata';
        v.setAttribute('title', card.getAttribute('aria-label') || 'Patient video testimonial');
        v.style.cssText = 'width:100%;height:100%;display:block;object-fit:cover';
        wrap.appendChild(v);
        card.replaceWith(wrap);
      };
      card.addEventListener('click', play);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); }
      });
    });
  })();

  /* ---------- In-page anchors ----------
     Sections further down are not laid out until they are near the viewport,
     so their heights are estimates at first and a jump to #membership can land
     slightly off. Once the scroll has settled, nudge the target into place -
     unless the visitor has started scrolling themselves. */
  (function anchorSettle() {
    var settle = function () {
      var id = decodeURIComponent(location.hash.slice(1));
      var el = id && document.getElementById(id);
      if (!el) return;
      var moved = false;
      var stop = function () { moved = true; };
      ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, stop, { once: true, passive: true }); });
      [900, 1600].forEach(function (ms) {
        setTimeout(function () {
          if (moved) return;
          var want = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
          var off = el.getBoundingClientRect().top - want;
          if (Math.abs(off) > 24) window.scrollBy({ top: off, behavior: 'instant' });
        }, ms);
      });
    };
    window.addEventListener('hashchange', settle);
    if (location.hash) window.addEventListener('load', settle);
  })();

  /* ---------- Headlines: lines rise one by one ----------
     Home hero and inner page headers. The build already wraps every word in
     .hero__w, and the CSS delays each word by 120ms per line (--l). Here we only
     read which line each word landed on, after the first paint, when layout is
     already done, so this costs no extra layout. Without JS every word rises
     together. */
  (function headlineLines() {
    var hs = $$('h1.is-lines');
    if (!hs.length || reduceMotion) return;
    requestAnimationFrame(function () { setTimeout(function () {
      hs.forEach(function (h) {
        var words = $$('.hero__w', h), line = -1, top = null;
        var tops = words.map(function (s) { return s.offsetTop; });
        words.forEach(function (s, i) {
          if (top === null || Math.abs(tops[i] - top) > 12) { top = tops[i]; line++; }
          if (line) s.style.setProperty('--l', line);
        });
      });
    }, 0); });
  })();

  /* ---------- Section motion: one image per section, hairlines ----------
     No layout is read at start-up: IntersectionObserver reports each element
     once off the main path. Whatever is already on screen in that first report
     is left as it is; the rest is put in its waiting state (.m-wait, set only
     by this script, so the page is complete without JS) and
     plays once when it scrolls into view. */
  (function sectionMotion() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    /* Set up in an idle moment after start-up, in its own short task, so it
       never adds to the start-up work (Lighthouse TBT). */
    var later = window.requestIdleCallback
      ? function (fn) { window.requestIdleCallback(fn, { timeout: 1500 }); }
      : function (fn) { setTimeout(fn, 200); };
    later(function () {
    var MEDIA = '.phil__media, .doc__media, .visit__media, .pay__media, .ab-space__media, .tm-row__media, .gl-case__media, .jr-feat__media, .esplit__media, .story__frame, .photo';
    var LINES = '.hairline, .treat__list, .doc__creds, .pay__ins, .pay__fin, .pay__rows, .svc-group__list, .faq .accordion, .fq .accordion, .facts, .nsteps, .dlist, .ab-time, .ab-team__list, .ct-list, .jr-list, .est-ranges__list';
    var targets = [];
    $$('main section').forEach(function (sec) {
      if (sec.matches('.hero, .page-hero, .treat')) return;
      var m = sec.querySelector(MEDIA);
      if (!m || m.closest('.m-img') || !m.querySelector('img, video')) return;
      m.classList.add('m-img'); targets.push(m);
    });
    $$(LINES).forEach(function (el) { el.classList.add('m-line'); targets.push(el); });
    if (!targets.length) return;
    var seen = typeof WeakSet === 'function' ? new WeakSet() : null;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var el = en.target, first = seen && !seen.has(el);
        if (seen) seen.add(el);
        if (en.isIntersecting) {
          io.unobserve(el);
          if (first) return;                 // on screen from the start: no motion
          el.classList.add('m-in');
          el.classList.remove('m-wait');
        } else if (first) {
          el.classList.add('m-wait');
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
    });
  })();

  /* ---------- Doctor numerals count up once ----------
     The real figures are in the HTML; this only animates towards them and
     puts the original text back at the end. */
  (function countUp() {
    var nums = $$('.doc__num');
    if (!nums.length || reduceMotion || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, final = el.textContent, digits = final.replace(/\D/g, '');
        if (!digits) return;
        var target = parseInt(digits, 10), sep = (final.match(/\D/) || [''])[0], t0 = null, D = 1400;
        var fmt = function (n) { var s = String(n); return sep ? s.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : s; };
        var step = function (ts) {
          if (t0 === null) t0 = ts;
          var p = Math.min(1, (ts - t0) / D), e = 1 - Math.pow(1 - p, 3);
          if (p < 1) { el.textContent = fmt(Math.round(target * e)); requestAnimationFrame(step); }
          else el.textContent = final;
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  })();

  /* ---------- Homepage film ----------
     Plays on click only, muted. The markup ships with native controls so the
     film still works without this script; here they are swapped for one plain
     button until the visitor starts it. */
  (function film() {
    $$('.story__frame').forEach(function (frame) {
      var v = $('video', frame), b = $('.story__play', frame);
      if (!v || !b) return;
      v.controls = false;
      b.hidden = false;
      b.addEventListener('click', function () {
        b.hidden = true;
        v.controls = true;
        v.muted = true;
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      });
    });
  })();

  /* ---------- Dashboard demo interactions ---------- */
  (function dash() {
    $$('[data-appt-action]').forEach(function (b) {
      b.addEventListener('click', function () {
        var row = b.closest('tr');
        var cell = $('[data-status]', row);
        var act = b.dataset.apptAction;
        if (!cell) return;
        if (act === 'approve') cell.innerHTML = '<span class="status status--ok">Confirmed</span>';
        if (act === 'cancel') cell.innerHTML = '<span class="status status--can">Cancelled</span>';
        if (act === 'reschedule') cell.innerHTML = '<span class="status status--pend">Reschedule sent</span>';
        toast('Demo action: appointment ' + act + 'd. Wire to your backend before launch.');
      });
    });
    $$('.bar-chart').forEach(function (c) {
      $$('div', c).forEach(function (bar) {
        var h = bar.dataset.h || '50';
        setTimeout(function () { bar.style.height = h + '%'; }, 120);
      });
    });
  })();

  /* ---------- Speed-dial floating actions (mobile) ----------
     Only meaningful below 1180px, where CSS collapses the stack; above that the
     class is inert because the options are visible regardless. */
  (function speedDial() {
    var wrap = $('#floaters'), btn = $('#floaters-toggle');
    if (!wrap || !btn) return;

    var setOpen = function (open) {
      wrap.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    };

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var willOpen = btn.getAttribute('aria-expanded') !== 'true';
      setOpen(willOpen);
      if (willOpen) {
        /* move focus to the first revealed action so keyboard users land inside
           the group rather than having to tab back through the page */
        var first = wrap.querySelector('.floaters__actions .fab');
        if (first) setTimeout(function () { first.focus(); }, 60);
      }
    });

    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && wrap.classList.contains('is-open')) {
        setOpen(false);
        btn.focus();
      }
    });

    /* Collapse once an action is taken, so the dial never sits open over content. */
    $$('.floaters__actions .fab', wrap).forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
  })();

  /* ---------- Button click ripple ---------- */
  (function ripple() {
    if (reduceMotion) return;
    document.addEventListener('pointerdown', function (e) {
      var btn = e.target.closest ? e.target.closest('.btn') : null;
      if (!btn) return;
      var r = btn.getBoundingClientRect();
      var size = Math.max(r.width, r.height);
      var span = document.createElement('span');
      span.className = 'ripple';
      span.style.width = span.style.height = size + 'px';
      span.style.left = (e.clientX - r.left - size / 2) + 'px';
      span.style.top = (e.clientY - r.top - size / 2) + 'px';
      btn.appendChild(span);
      span.addEventListener('animationend', function () { span.remove(); });
    }, { passive: true });
  })();

  /* ---------- Dashboard loading shimmer ----------
     The dashboards are static markup, so there is no real fetch to wait on.
     This paints the skeleton for one short beat purely so the demo reads like
     a live data view; it is skipped entirely under reduced motion. */
  (function shimmer() {
    var targets = $$('[data-skeleton]');
    if (!targets.length) return;
    if (reduceMotion) { targets.forEach(function (t) { t.classList.remove('skeleton'); }); return; }
    targets.forEach(function (t) { t.classList.add('skeleton'); });
    setTimeout(function () {
      targets.forEach(function (t) { t.classList.remove('skeleton'); });
    }, 650);
  })();

  /* ---------- Plan your smile (P7 estimator) ----------
     Without JS the page is a plain form with every question showing. Here it
     becomes one question per screen. All words are already in the markup; this
     only shows and hides them and writes the numbers. The figures come from
     data-* attributes the build reads out of the treatment data. */
  (function estimator() {
    var form = $('[data-estimator]');
    var result = $('#est-result');
    if (!form || !result) return;
    var steps = $$('[data-est-step]', form);
    var bar = $('.est-progress__bar');
    var live = $('[data-est-live]');
    var cfg = {};
    try { cfg = JSON.parse(($('#est-data') || {}).textContent || '{}'); } catch (e) { cfg = {}; }
    var CUR = (cfg.care && cfg.care.currency) || '$';
    var n = steps.length;
    var cur = 0;

    var money = function (v) { return CUR + Math.round(v).toLocaleString('en-US'); };
    var round10 = function (v) { return Math.round(v / 10) * 10; };
    var picked = function (name) { return $('input[name="' + name + '"]:checked', form); };
    var num = function (el, k) { return Number(el.getAttribute('data-' + k)) || 0; };

    form.classList.add('is-stepped');

    var show = function (i, focus) {
      cur = i;
      var done = i >= n;
      steps.forEach(function (s, j) { s.hidden = j !== i; });
      form.hidden = done;
      result.hidden = !done;
      if (bar) bar.style.transform = 'scaleX(' + ((Math.min(i, n) + 1) / (n + 1)) + ')';
      if (live) live.textContent = done ? '' : (steps[i].querySelector('.est-step__count') || {}).textContent || '';
      if (!focus) return;
      var target = done ? result : steps[i].querySelector('.est-step__q');
      if (target) target.focus({ preventScroll: true });
      var top = (done ? result : form).closest('.est__main');
      if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    };

    var compute = function () {
      var g = picked('goal'), t = picked('teeth'), w = picked('timing'), c = picked('cover');
      var lo = num(g, 'lo'), hi = num(g, 'hi'), per = num(g, 'per') === 1;
      var L, H;
      if (per) { L = lo * num(t, 'nmin'); H = hi * num(t, 'nmax'); }
      else { L = round10(lo + (hi - lo) * num(t, 'smin')); H = round10(lo + (hi - lo) * num(t, 'smax')); }
      $('[data-est-lo]', result).textContent = money(L);
      $('[data-est-hi]', result).textContent = money(H);
      $$('[data-est-rec]', result).forEach(function (el) { el.hidden = el.getAttribute('data-est-rec') !== g.value; });
      $$('[data-est-cover]', result).forEach(function (el) { el.hidden = el.getAttribute('data-est-cover') !== c.value; });
      $$('[data-est-time]', result).forEach(function (el) { el.hidden = el.getAttribute('data-est-time') !== w.value; });
      var many = $('[data-est-many]', result);
      if (many) many.hidden = !(per && t.value === 'many');
      var d = (cfg.care && cfg.care.discount) || 0;
      var care = $('[data-est-care]', result);
      if (care) care.textContent = money(round10(L * (1 - d / 100))) + '–' + money(round10(H * (1 - d / 100)));
      low = L;
      renderMonth();
    };

    /* Monthly line: "or from $X a month over N months". The low end of the
       range divided by the chosen term; the toggle only changes the term. */
    var low = 0;
    var term = cfg.months || 24;
    var renderMonth = function () {
      var month = $('[data-est-month]', result);
      if (month) month.textContent = money(Math.ceil(low / term));
      var tn = $('[data-est-term-n]', result);
      if (tn) tn.textContent = term;
      $$('[data-est-term]', result).forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-est-term')) === term)); });
    };
    $$('[data-est-term]', result).forEach(function (b) {
      b.addEventListener('click', function () { term = Number(b.getAttribute('data-est-term')) || term; renderMonth(); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var step = steps[cur];
      var name = step.querySelector('input[type="radio"]').name;
      var err = step.querySelector('.est-step__err');
      if (!picked(name)) {
        if (err) err.hidden = false;
        step.classList.add('has-error');
        var first = step.querySelector('input[type="radio"]');
        if (first) first.focus();
        return;
      }
      if (cur === n - 1) compute();
      show(cur + 1, true);
    });

    form.addEventListener('change', function (e) {
      var step = e.target.closest('[data-est-step]');
      if (!step) return;
      step.classList.remove('has-error');
      var err = step.querySelector('.est-step__err');
      if (err) err.hidden = true;
    });

    $$('[data-est-back]').forEach(function (b) {
      b.addEventListener('click', function () { show(Math.max(0, cur - 1), true); });
    });
    $$('[data-est-restart]').forEach(function (b) {
      b.addEventListener('click', function () { form.reset(); show(0, true); });
    });

    show(0, false);
  })();

  /* ---------- Virtual smile consultation ----------
     Shows the chosen photo inside its guide frame. Nothing is uploaded: the
     demo form handler only reveals the "nothing was sent" note. */
  (function virtualConsult() {
    var form = $('[data-vc-form]');
    if (!form) return;
    var urls = [];
    var paint = function (input) {
      var slot = input.closest('.vc-slot');
      var f = input.files && input.files[0];
      var img = $('.vc-slot__preview', slot);
      var name = $('[data-vc-file]', slot);
      if (img.src && img.src.indexOf('blob:') === 0) URL.revokeObjectURL(img.src);
      if (f && /^image\//.test(f.type)) {
        var u = URL.createObjectURL(f);
        urls.push(u);
        img.src = u;
        img.hidden = false;
      } else {
        img.removeAttribute('src');
        img.hidden = true;
      }
      slot.classList.toggle('is-filled', !!f);
      if (f) slot.classList.remove('has-error');
      name.textContent = f ? f.name : '';
      $('[data-vc-choose]', slot).hidden = !!f;
      $('[data-vc-replace]', slot).hidden = !f;
    };
    $$('.vc-slot__input', form).forEach(function (i) {
      i.addEventListener('change', function () { paint(i); });
    });
    form.addEventListener('reset', function () {
      setTimeout(function () { $$('.vc-slot__input', form).forEach(paint); }, 0);
    });
    var again = $('[data-vc-again]');
    if (again) again.addEventListener('click', function () {
      form.reset();
      urls.forEach(function (u) { URL.revokeObjectURL(u); });
      urls = [];
      $('#vc-done').hidden = true;
      form.hidden = false;
      var first = $('.vc-slot__input', form);
      if (first) first.focus();
    });
  })();

  /* ---------- Current year ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

})();
