/* ==========================================================================
   Halden Dental Studio — site behavior
   Vanilla JS, no dependencies. Every module is defensive: if its markup is
   not on the page it simply does nothing.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (sel, ctx) {
    return (ctx || document).querySelector(sel);
  };
  var $$ = function (sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  };
  var reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  /* ---------------------------------------------------------------- header */
  function initHeader() {
    var header = $('.site-header');
    if (!header) return;
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ----------------------------------------------------------- active nav */
  function initActiveNav() {
    var path = window.location.pathname.split('/').pop() || 'index.html';
    var dir = window.location.pathname.indexOf('/demos/halden/services/') > -1
      ? 'services'
      : window.location.pathname.indexOf('/demos/halden/blog/') > -1
      ? 'blog'
      : '';

    $$('[data-nav]').forEach(function (link) {
      var key = link.getAttribute('data-nav');
      var match =
        key === path ||
        (dir === 'services' && key === 'services.html') ||
        (dir === 'blog' && key === 'blog.html');
      if (match) link.classList.add('is-active');
    });
  }

  /* --------------------------------------------------------- mobile drawer */
  function initMobileNav() {
    var drawer = $('#mobile-nav');
    var openBtn = $('#menu-open');
    var closeBtn = $('#menu-close');
    if (!drawer || !openBtn) return;

    var lastFocus = null;

    function open() {
      lastFocus = document.activeElement;
      drawer.classList.add('is-open');
      document.body.classList.add('body-locked');
      openBtn.setAttribute('aria-expanded', 'true');
      $$('.mobile-nav__link', drawer).forEach(function (l, i) {
        l.style.setProperty('--i', i * 45 + 'ms');
      });
      var first = drawer.querySelector('a, button');
      if (first) first.focus();
    }

    function close() {
      drawer.classList.remove('is-open');
      document.body.classList.remove('body-locked');
      openBtn.setAttribute('aria-expanded', 'false');
      if (lastFocus) lastFocus.focus();
    }

    openBtn.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);

    drawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) close();
    });

    document.addEventListener('keydown', function (e) {
      if (!drawer.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        close();
        return;
      }
      if (e.key !== 'Tab') return;
      var items = $$(
        'a[href], button:not([disabled])',
        drawer
      ).filter(function (el) {
        return el.offsetParent !== null;
      });
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

  }

  /* --------------------------------------------------------- scroll reveal */
  // L13: content is NEVER hidden in advance. A section plays a short fade-up
  // (<=450ms) only at the moment it first enters the viewport from below.
  // Anything not yet seen stays fully visible, so fast scrolling, full-page
  // screenshots, print and slow devices never show blank sections.
  function initReveal() {
    var items = $$('[data-reveal]');
    if (!items.length) return;
    var small = window.matchMedia('(max-width: 767.98px)').matches;
    if (reduceMotion || small || !('IntersectionObserver' in window)) return;

    // stagger children of any [data-stagger] container
    $$('[data-stagger]').forEach(function (group) {
      var step = Math.min(parseInt(group.getAttribute('data-stagger'), 10) || 60, 60);
      $$('[data-reveal]', group).forEach(function (child, i) {
        child.style.setProperty('--reveal-delay', i * step + 'ms');
      });
    });

    var first = true;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var el = entry.target;
        if (first) {
          // already on screen at load: no animation, stop watching
          if (entry.isIntersecting) io.unobserve(el);
          return;
        }
        if (!entry.isIntersecting) return;
        io.unobserve(el);
        // only when entering from below (scrolling down), not when jumping back up
        if (entry.boundingClientRect.top > 0) {
          el.classList.add('is-entering');
          el.addEventListener('animationend', function done() {
            el.classList.remove('is-entering');
            el.removeEventListener('animationend', done);
          });
        }
      });
      first = false;
    }, { threshold: 0.01 });

    items.forEach(function (el) {
      io.observe(el);
    });
  }

  /* ------------------------------------------- warm lazy images (L13) */
  // After load + idle, switch the remaining lazy images to eager so fast
  // scrolling and full-page captures never show empty photo frames.
  // L13b: phones too, but only on a fast connection (home ≈ 1.4 MB of 800w
  // photos). On Data Saver / 2g / 3g, phones instead load photos two screens
  // ahead of the reader, so a normal flick still never meets an empty frame.
  function warmLazyImages() {
    var conn = navigator.connection || {};
    var small = window.matchMedia('(max-width: 767.98px)').matches;
    var slow = conn.saveData || /(^|-)(2g|3g)$/.test(conn.effectiveType || '');
    function eager(img) {
      img.loading = 'eager';
    }
    if (slow) {
      if (!small || !('IntersectionObserver' in window)) return;
      var ahead = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          ahead.unobserve(entry.target);
          eager(entry.target);
        });
      }, { rootMargin: '0px 0px 200% 0px' });
      $$('img[loading="lazy"]').forEach(function (img) {
        ahead.observe(img);
      });
      return;
    }
    function go() {
      $$('img[loading="lazy"]').forEach(eager);
    }
    function later() {
      if ('requestIdleCallback' in window) window.requestIdleCallback(go, { timeout: 2500 });
      else window.setTimeout(go, 1200);
    }
    if (document.readyState === 'complete') later();
    else window.addEventListener('load', later);
  }

  /* ------------------------------------------------------ animated counter */

  /* -------------------------------------------------------------- accordion */
  function initAccordions() {
    $$('.accordion').forEach(function (group) {
      var single = group.hasAttribute('data-single');
      $$('.acc', group).forEach(function (acc) {
        var btn = $('.acc__btn', acc);
        var panel = $('.acc__panel', acc);
        if (!btn || !panel) return;

        function setOpen(open) {
          acc.classList.toggle('is-open', open);
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
          panel.style.maxHeight = open ? panel.scrollHeight + 'px' : '';
          panel.hidden = false;
        }

        btn.addEventListener('click', function () {
          var willOpen = !acc.classList.contains('is-open');
          if (single && willOpen) {
            $$('.acc.is-open', group).forEach(function (other) {
              other.classList.remove('is-open');
              $('.acc__btn', other).setAttribute('aria-expanded', 'false');
              $('.acc__panel', other).style.maxHeight = '';
            });
          }
          setOpen(willOpen);
        });

        if (acc.hasAttribute('data-open')) setOpen(true);
      });
    });

    // keep open panels correctly sized after a resize
    var t;
    window.addEventListener('resize', function () {
      clearTimeout(t);
      t = setTimeout(function () {
        $$('.acc.is-open .acc__panel').forEach(function (p) {
          p.style.maxHeight = p.scrollHeight + 'px';
        });
      }, 150);
    });
  }

  /* ------------------------------------------------------------------ tabs */

  /* --------------------------------------------------------------- filters */
  function initFilters() {
    $$('[data-filter-group]').forEach(function (group) {
      var targetSel = group.getAttribute('data-filter-group');
      var items = $$('[data-cat]', $(targetSel) || document);
      var empty = $(targetSel + '-empty');

      $$('.filter-btn', group).forEach(function (btn) {
        btn.addEventListener('click', function () {
          var cat = btn.getAttribute('data-filter');

          // A search box pointed at the same list would fight with the filter,
          // so clear it and un-hide everything it had hidden.
          var search = $('[data-search="' + targetSel + '"]');
          if (search && search.value) {
            search.value = '';
            $$('[data-searchable]', $(targetSel)).forEach(function (el) {
              el.hidden = false;
            });
            if (empty) empty.hidden = true;
          }

          $$('.filter-btn', group).forEach(function (b) {
            b.classList.toggle('is-active', b === btn);
            b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
          });
          var shown = 0;
          items.forEach(function (item) {
            var match =
              cat === 'all' || item.getAttribute('data-cat').split(' ').indexOf(cat) > -1;
            item.classList.toggle('is-hidden', !match);
            if (match) {
              shown++;
              if (!reduceMotion) {
                item.style.animation = 'none';
                /* force reflow so the animation restarts */
                void item.offsetWidth;
                item.style.animation =
                  'fade-up .45s cubic-bezier(.16,1,.3,1) both';
                item.style.animationDelay = shown * 35 + 'ms';
              }
            }
          });
          if (empty) empty.hidden = shown !== 0;
        });
      });
    });
  }

  /* -------------------------------------------------------------- lightbox */
  function initLightbox() {
    var box = $('#lightbox');
    if (!box) return;
    var img = $('#lightbox-img', box);
    var caption = $('#lightbox-caption', box);
    var items = [];
    var index = 0;
    var lastFocus = null;

    function show(i) {
      index = (i + items.length) % items.length;
      var el = items[index];
      img.src = el.getAttribute('data-full') || $('img', el).src;
      img.alt = $('img', el).alt;
      if (caption) caption.textContent = el.getAttribute('data-caption') || '';
    }

    function open(i) {
      items = $$('[data-lightbox]').filter(function (el) {
        return !el.classList.contains('is-hidden');
      });
      lastFocus = document.activeElement;
      show(items.indexOf(i));
      box.classList.add('is-open');
      document.body.classList.add('body-locked');
      $('.lightbox__close', box).focus();
    }

    function close() {
      box.classList.remove('is-open');
      document.body.classList.remove('body-locked');
      if (lastFocus) lastFocus.focus();
    }

    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-lightbox]');
      if (trigger) {
        e.preventDefault();
        open(trigger);
      }
    });

    $('.lightbox__close', box).addEventListener('click', close);
    $('.lightbox__prev', box).addEventListener('click', function () {
      show(index - 1);
    });
    $('.lightbox__next', box).addEventListener('click', function () {
      show(index + 1);
    });
    box.addEventListener('click', function (e) {
      if (e.target === box) close();
    });
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
  }

  /* ------------------------------------------------------- before / after */
  function initBeforeAfter() {
    $$('.ba').forEach(function (ba) {
      var range = $('.ba__range', ba);
      var afterImg = $('.ba__clip img', ba);

      function setPos(pct) {
        pct = Math.max(0, Math.min(100, pct));
        ba.style.setProperty('--pos', pct + '%');
        if (afterImg) {
          afterImg.style.width = (100 / pct) * 100 + '%';
        }
      }

      function sync() {
        var w = ba.clientWidth;
        if (afterImg) afterImg.style.maxWidth = 'none';
        if (afterImg) afterImg.style.width = w + 'px';
      }

      // Use a fixed pixel width on the clipped image so it never squashes.
      function setPosPx(pct) {
        pct = Math.max(0, Math.min(100, pct));
        ba.style.setProperty('--pos', pct + '%');
        if (afterImg) afterImg.style.width = ba.clientWidth + 'px';
      }

      function fromClientX(clientX) {
        var rect = ba.getBoundingClientRect();
        setPosPx(((clientX - rect.left) / rect.width) * 100);
        if (range) range.value = ((clientX - rect.left) / rect.width) * 100;
      }

      sync();
      setPosPx(range ? parseFloat(range.value) : 50);
      window.addEventListener('resize', function () {
        setPosPx(range ? parseFloat(range.value) : 50);
      });

      if (range) {
        range.addEventListener('input', function () {
          setPosPx(parseFloat(range.value));
        });
      }

      var dragging = false;
      ba.addEventListener('pointerdown', function (e) {
        if (e.target === range) return;
        dragging = true;
        ba.setPointerCapture(e.pointerId);
        fromClientX(e.clientX);
      });
      ba.addEventListener('pointermove', function (e) {
        if (dragging) fromClientX(e.clientX);
      });
      ['pointerup', 'pointercancel'].forEach(function (ev) {
        ba.addEventListener(ev, function () {
          dragging = false;
        });
      });
      ba.addEventListener('mouseleave', function () {
        dragging = false;
      });
      // silence unused warning for setPos in older paths
      void setPos;

      /* L6b: one-time hint — the handle sways 50 → 40 → 60 → 50 the first time the slider is
         in view, so people see it can be dragged. Skipped for reduced motion or once touched. */
      var touched = false;
      ['pointerdown', 'keydown'].forEach(function (ev) {
        ba.addEventListener(ev, function () { touched = true; });
      });
      if (range) range.addEventListener('input', function () { touched = true; });
      if (reduceMotion || !('IntersectionObserver' in window)) return;
      var hintIo = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        hintIo.disconnect();
        var start = parseFloat(range ? range.value : 50);
        var keys = [0, -10, 10, 0]; // offsets at t = 0, 1/3, 2/3, 1
        var dur = 1500;
        var t0 = null;
        function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
        function frame(ts) {
          if (touched) return;
          if (t0 === null) t0 = ts;
          var p = Math.min((ts - t0) / dur, 1);
          var seg = Math.min(Math.floor(p * 3), 2);
          var local = ease(p * 3 - seg);
          var v = start + keys[seg] + (keys[seg + 1] - keys[seg]) * local;
          setPosPx(v);
          if (range) range.value = v;
          if (p < 1) requestAnimationFrame(frame);
        }
        setTimeout(function () { if (!touched) requestAnimationFrame(frame); }, 400);
      }, { threshold: 0.6 });
      hintIo.observe(ba);
    });
  }

  /* ------------------------------------------------------------------ form */
  function initForms() {
    $$('form[data-validate]').forEach(function (form) {
      var success = $('#' + form.getAttribute('data-success'));
      var submitBtn = form.querySelector('[type="submit"]');

      function fieldOf(input) {
        return input.closest('.field');
      }

      function setError(input, message) {
        var field = fieldOf(input);
        if (!field) return;
        field.classList.add('field--invalid');
        input.setAttribute('aria-invalid', 'true');
        // Respect the message authored in the markup; only fall back to the
        // generic one when the page did not supply its own.
        var slot = $('.field__error span', field) || $('.field__error', field);
        if (slot && message && !slot.textContent.trim()) slot.textContent = message;
      }

      function clearError(input) {
        var field = fieldOf(input);
        if (!field) return;
        field.classList.remove('field--invalid');
        input.removeAttribute('aria-invalid');
      }

      function validate(input) {
        var value = (input.value || '').trim();
        var type = input.getAttribute('type');
        var required = input.hasAttribute('required');

        if (required && !value) {
          setError(input, input.getAttribute('data-msg-required') || 'This field is required.');
          return false;
        }
        if (input.type === 'checkbox' && required && !input.checked) {
          setError(input, 'Please tick this box to continue.');
          return false;
        }
        if (value && type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
          setError(input, 'Enter a valid email address, e.g. name@example.com.');
          return false;
        }
        if (value && type === 'tel' && value.replace(/[^\d]/g, '').length < 7) {
          setError(input, 'Enter a valid phone number with at least 7 digits.');
          return false;
        }
        if (value && type === 'date') {
          var chosen = new Date(value + 'T00:00:00');
          var today = new Date();
          today.setHours(0, 0, 0, 0);
          if (chosen < today) {
            setError(input, 'Please choose today or a future date.');
            return false;
          }
        }
        clearError(input);
        return true;
      }

      var controls = $$('input, select, textarea', form).filter(function (el) {
        return el.type !== 'submit' && el.type !== 'hidden';
      });

      controls.forEach(function (input) {
        input.addEventListener('blur', function () {
          validate(input);
        });
        input.addEventListener('input', function () {
          if (fieldOf(input) && fieldOf(input).classList.contains('field--invalid')) {
            validate(input);
          }
        });
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var firstBad = null;
        controls.forEach(function (input) {
          if (!validate(input) && !firstBad) firstBad = input;
        });
        if (firstBad) {
          firstBad.focus();
          firstBad.scrollIntoView({
            behavior: reduceMotion ? 'auto' : 'smooth',
            block: 'center'
          });
          return;
        }

        // Demo build: nothing is sent. Show the demo notice (never claim success).
        if (submitBtn) submitBtn.classList.add('is-loading');
        setTimeout(function () {
          if (submitBtn) submitBtn.classList.remove('is-loading');
          if (success) {
            var name = (form.querySelector('[name="name"]') || {}).value || '';
            var slot = $('[data-success-name]', success);
            if (slot) slot.textContent = name.split(' ')[0] || 'there';
            form.hidden = true;
            success.classList.add('is-visible');
            success.setAttribute('tabindex', '-1');
            success.focus();
            success.scrollIntoView({
              behavior: reduceMotion ? 'auto' : 'smooth',
              block: 'center'
            });
          }
        }, 900);
      });

      // min date = today on any date input
      $$('input[type="date"]', form).forEach(function (d) {
        if (!d.min) d.min = new Date().toISOString().split('T')[0];
      });
    });
  }

  /* --------------------------------------------------------- search filter */
  function initSearchFilter() {
    $$('[data-search]').forEach(function (input) {
      var scope = $(input.getAttribute('data-search'));
      var empty = $(input.getAttribute('data-search') + '-empty');
      if (!scope) return;
      if (input.form) {
        input.form.addEventListener('submit', function (e) {
          e.preventDefault();
        });
      }
      input.addEventListener('input', function () {
        var q = input.value.trim().toLowerCase();
        var shown = 0;
        $$('[data-searchable]', scope).forEach(function (item) {
          var hit = !q || item.textContent.toLowerCase().indexOf(q) > -1;
          item.hidden = !hit;
          if (hit) shown++;
        });
        if (empty) empty.hidden = shown !== 0;
      });
    });
  }

  /* ------------------------------------------- mobile sticky Call | Book */
  // Hidden (with JS) until the visitor scrolls past the first section.
  function initMobileBar() {
    var bar = $('[data-mobile-bar]');
    if (!bar) return;
    var first = $('main > section');
    /* L8: the bar never covers interactive content. It hides while a form, the quiz, an accordion,
       a slider, the videos, tabs, any button or a
       [data-hide-bar] block passes under the bar's strip, and while any field has focus. */
    var zones = $$('main form, .quiz-card, main .accordion, main .ba, .reviews-video, main .tabs, main .btn, main button, [data-hide-bar]');
    var typing = false;
    function overlapsBar() {
      var strip = window.innerHeight - 96;
      for (var i = 0; i < zones.length; i++) {
        var r = zones[i].getBoundingClientRect();
        if (r.height && r.top < window.innerHeight && r.bottom > strip) return true;
      }
      return false;
    }
    function update() {
      var limit = first ? first.offsetTop + first.offsetHeight * 0.6 : 480;
      var show = window.scrollY > limit && !typing && !overlapsBar();
      bar.classList.toggle('is-visible', show);
      document.body.classList.toggle('has-mobile-bar', show);
    }
    document.addEventListener('focusin', function (e) {
      if (e.target.matches('input, select, textarea')) {
        typing = true;
        update();
      }
    });
    document.addEventListener('focusout', function () {
      typing = false;
      setTimeout(update, 50);
    });
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* -------------------------------------------------------- read progress */
  function initReadProgress() {
    var bar = $('#read-progress');
    var article = $('[data-article]');
    if (!bar || !article) return;
    function update() {
      var rect = article.getBoundingClientRect();
      var total = rect.height - window.innerHeight;
      var done = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      bar.style.width = (done / Math.max(total, 1)) * 100 + '%';
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
  }

  /* ------------------------------------------------ video testimonials (L7b) */
  /* Native controls stay on without JS. With JS: controls hidden behind a quiet play button
     until the first click; only one clip plays at a time; nothing autoplays. */
  function initVideos() {
    var cards = $$('.vcard');
    if (!cards.length) return;
    if ('IntersectionObserver' in window) { var vio = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = $('video', e.target); if (!e.isIntersecting && v && !v.paused) v.pause(); }); }, { threshold: 0.2 }); cards.forEach(function (c) { vio.observe(c); }); }
    cards.forEach(function (card) {
      var video = $('video', card);
      var btn = $('.vcard__play', card);
      if (!video || !btn) return;
      video.removeAttribute('controls');
      btn.hidden = false;
      card.classList.add('is-ready');
      btn.addEventListener('click', function () {
        cards.forEach(function (other) {
          var v = $('video', other);
          if (v && v !== video && !v.paused) v.pause();
        });
        video.setAttribute('controls', '');
        card.classList.add('is-playing');
        btn.hidden = true;
        var tracks = video.textTracks;
        for (var i = 0; i < tracks.length; i++) tracks[i].mode = 'showing';
        var pr = video.play();
        if (pr && pr.catch) pr.catch(function () {});
        try { video.focus({ preventScroll: true }); } catch (e) {}
      });
    });
  }

  /* --------------------------------------------------------- smile quiz (L7b) */
  /* One question at a time with JS (all visible without). Scores come from the JSON block
     written by smileQuizPage(); nothing is stored or sent. */
  function initQuiz() {
    var form = $('#smile-quiz');
    var dataEl = $('#quiz-data');
    if (!form || !dataEl) return;
    var data;
    try {
      data = JSON.parse(dataEl.textContent);
    } catch (e) {
      return;
    }
    var steps = $$('.quiz__step', form);
    var back = $('[data-quiz-back]', form);
    var submit = $('[data-quiz-submit]', form);
    var count = $('[data-quiz-count]', form);
    var bar = $('[data-quiz-bar]', form);
    var result = $('[data-quiz-result]');
    var current = 0;
    form.classList.add('quiz--js');

    function answered(i) {
      return !!$('input:checked', steps[i]);
    }
    function show(i, focus) {
      current = i;
      steps.forEach(function (s, k) {
        s.hidden = k !== i;
      });
      back.hidden = i === 0;
      submit.hidden = i !== steps.length - 1;
      count.textContent = 'Question ' + (i + 1) + ' of ' + steps.length;
      bar.style.width = ((i + (answered(i) ? 1 : 0)) / steps.length) * 100 + '%';
      if (focus) {
        var first = $('input:checked', steps[i]) || $('input', steps[i]);
        if (first) first.focus();
      }
    }
    steps.forEach(function (step, i) {
      $$('input', step).forEach(function (input) {
        input.addEventListener('change', function () {
          bar.style.width = ((i + 1) / steps.length) * 100 + '%';
          if (i < steps.length - 1) {
            setTimeout(function () {
              show(i + 1, true);
            }, reduceMotion ? 0 : 260);
          }
        });
      });
    });
    back.addEventListener('click', function () {
      if (current > 0) show(current - 1, true);
    });

    function money(n) {
      return '$' + n.toLocaleString('en-US');
    }
    function esc(t) {
      var d = document.createElement('div');
      d.textContent = t;
      return d.innerHTML;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      for (var i = 0; i < steps.length; i++) {
        if (!answered(i)) {
          show(i, true);
          return;
        }
      }
      var totals = {};
      var flags = {};
      data.questions.forEach(function (q, qi) {
        var picked = $('input:checked', steps[qi]);
        var opt = q.options[Number(picked.value)];
        Object.keys(opt.scores).forEach(function (id) {
          totals[id] = (totals[id] || 0) + opt.scores[id];
        });
        if (opt.flag) flags[opt.flag] = true;
      });
      var ids = Object.keys(totals).filter(function (id) {
        return totals[id] > 0 && data.services[id];
      });
      ids.sort(function (a, b) {
        return totals[b] - totals[a];
      });
      if (flags.pain) {
        ids = ['emergency-dental-care'].concat(
          ids.filter(function (id) {
            return id !== 'emergency-dental-care';
          })
        );
      }
      if (!ids.length) ids = ['checkups-hygiene'];
      ids = ids.slice(0, 3);
      var picks = ids.map(function (id) {
        return data.services[id];
      });
      var froms = picks
        .map(function (s) {
          return s.from;
        })
        .filter(Boolean);
      var lo = Math.min.apply(null, froms);
      var hi = Math.max.apply(null, froms);
      var lead = picks[0];
      var book = data.bookingUrl + '?treatment=' + encodeURIComponent(lead.name);
      var notes = [];
      if (flags.pain) {
        notes.push('You mentioned pain or a broken tooth, so that comes first. Call ' + esc(data.phone) +
          ': same-day slots on weekdays, and an on-call dentist at weekends for registered patients.');
      }
      if (flags.overdue && ids.indexOf('checkups-hygiene') === -1) {
        notes.push('It has been a while since your last check-up, so we would start with one before any cosmetic work.');
      }

      var html =
        '<p class="eyebrow">Your short list</p>' +
        '<h2 id="quiz-result-title">Worth asking about: <em>' + esc(lead.name) + '</em></h2>' +
        (notes.length
          ? '<ul class="quiz-result__notes dot-list">' +
            notes.map(function (n) { return '<li>' + n + '</li>'; }).join('') +
            '</ul>'
          : '') +
        '<ol class="quiz-picks">' +
        picks
          .map(function (s, k) {
            return (
              '<li class="quiz-pick' + (k === 0 ? ' quiz-pick--lead' : '') + '">' +
              '<a href="' + s.href + '">' +
              (k === 0
                ? '<span class="quiz-pick__media"><img src="assets/images/' + s.img + '" alt="" width="1024" height="768" loading="lazy"></span>'
                : '') +
              '<span class="quiz-pick__body"><span class="quiz-pick__num">0' + (k + 1) + '</span>' +
              '<span class="quiz-pick__name">' + esc(s.name) + '</span>' +
              '<span class="quiz-pick__text">' + esc(s.short) + '</span>' +
              '<span class="quiz-pick__price">' + esc(s.price) + '</span></span></a></li>'
            );
          })
          .join('') +
        '</ol>' +
        '<p class="quiz-result__range">Starting prices for this list: <strong>' +
        (lo === hi ? 'from ' + money(lo) : money(lo) + ' – ' + money(hi)) +
        '</strong>. Your exact figure comes in writing after the exam. <span class="sample-tag">Sample pricing · demo</span></p>' +
        '<div class="quiz-result__cta">' +
        '<a class="btn btn--primary btn--lg" href="' + book + '" rel="noopener">Book: ' + esc(lead.name) + '</a>' +
        '<a class="btn btn--secondary btn--lg" href="' + data.phoneHref + '">Call ' + esc(data.phone) + '</a>' +
        '</div>' +
        '<p class="quiz-result__foot">A guide, not a diagnosis. Nothing you chose was stored or sent. ' +
        '<button type="button" class="quiz-result__again" data-quiz-again>Start again</button></p>';
      result.innerHTML = html;
      form.hidden = true;
      result.hidden = false;
      result.focus();
      $('[data-quiz-again]', result).addEventListener('click', function () {
        form.reset();
        result.hidden = true;
        form.hidden = false;
        show(0, true);
      });
    });
    show(0, false);
  }

  /* ------------------------------------------------------------------ year */
  function initYear() {
    $$('[data-year]').forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  }

  /* ------------------------------------------------------------------ boot */
  function boot() {
    initHeader();
    initActiveNav();
    initMobileNav();
    initReveal();
    warmLazyImages();
    initAccordions();
    initFilters();
    initLightbox();
    initBeforeAfter();
    initForms();
    initSearchFilter();
    initMobileBar();
    initReadProgress();
    initVideos();
    initQuiz();
    initYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
