// always open a new page at the top (not where the last page was scrolled)
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
const toTop = () => { if (!location.hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); };
toTop();
window.addEventListener('pageshow', toTop);

{
  const head = document.querySelector('.site-head');
  const onScroll = () => head && head.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // mobile menu
  const btn = document.querySelector('.menu-btn');
  const nav = document.querySelector('.nav');
  if (btn && nav) {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      const head = document.querySelector('.site-head');
      const fit = () => head && nav.style.setProperty('--nav-h', (window.innerHeight - head.getBoundingClientRect().bottom) + 'px');
      fit(); setTimeout(fit, 350);
      nav.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
    });
  }

  // dropdowns (click on touch / mobile, hover handled in CSS on desktop)
  document.querySelectorAll('.has-drop > button').forEach(b => {
    b.addEventListener('click', e => {
      const li = b.parentElement;
      const open = !li.classList.contains('open');
      document.querySelectorAll('.has-drop.open').forEach(x => x !== li && x.classList.remove('open'));
      li.classList.toggle('open', open);
      b.setAttribute('aria-expanded', String(open));
      e.stopPropagation();
    });
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.has-drop')) document.querySelectorAll('.has-drop.open').forEach(x => x.classList.remove('open'));
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') document.querySelectorAll('.has-drop.open').forEach(x => x.classList.remove('open'));
  });

  // photos: load only files that exist (data-src). Missing ones keep the tonal frame, no slow 404 requests.
  document.querySelectorAll('.ph img[data-src]').forEach(img => {
    if (img.dataset.ready === 'yes') img.src = img.dataset.src; else img.remove();
  });

  // load the next page early when a link is hovered or touched, so it opens faster
  const seen = new Set();
  const prefetch = a => {
    const u = a.getAttribute('href');
    if (!u || seen.has(u) || u.startsWith('#') || u.startsWith('tel:') || u.startsWith('mailto:') || u.startsWith('http')) return;
    seen.add(u);
    const l = document.createElement('link'); l.rel = 'prefetch'; l.href = u.split('#')[0]; document.head.appendChild(l);
  };
  document.querySelectorAll('a[href]').forEach(a => {
    a.addEventListener('mouseenter', () => prefetch(a), { once: true });
    a.addEventListener('touchstart', () => prefetch(a), { once: true, passive: true });
  });

  // missing photos: drop the broken <img> so the tonal panel shows instead
  document.querySelectorAll('.ph img').forEach(img => {
    const fail = () => img.remove();
    if (img.complete && img.naturalWidth === 0) fail(); else img.addEventListener('error', fail);
  });

  // booking form: saves into Supabase (Webtomate portal > Leads); tells the truth if it fails
  document.querySelectorAll('form[data-booking]').forEach(f => {
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      const msg = f.querySelector('.form-msg');
      const btn = f.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'Sending…';
      try {
        const r = await window.wtSaveLead(f);
        if (!r.ok) throw new Error(r.status);
        window.location.href = 'thanks.html';
      } catch (err) {
        btn.disabled = false; btn.textContent = 'Send request';
        msg.textContent = "Sorry, your request couldn't be sent right now. Please call us and we'll book you in.";
        msg.classList.add('show');
      }
    });
  });

  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
}

// fix v7: back button on mobile — close the menu and show the page straight away
(function(){var reset=function(){var b=document.querySelector('.menu-btn'),n=document.querySelector('.nav');if(b)b.setAttribute('aria-expanded','false');if(n)n.classList.remove('open');document.body.classList.remove('menu-open');document.querySelectorAll('.has-drop.open').forEach(function(x){x.classList.remove('open')});var h=document.querySelector('.site-head');if(h)h.classList.toggle('scrolled',scrollY>8);};
window.addEventListener('pageshow',function(e){reset();if(e.persisted){document.querySelectorAll('.hero h1 span').forEach(function(s){s.style.animation='none';s.style.opacity='1';s.style.transform='none'});}});
window.addEventListener('pagehide',reset);
document.querySelectorAll('.nav a').forEach(function(a){a.addEventListener('click',reset)});})();
// fix v9: hide the up/down button while the hero is on screen (it covered the hero buttons on phones)
(function(){var f=function(){document.body.classList.toggle('at-top',scrollY<window.innerHeight*.6)};addEventListener('scroll',f,{passive:true});f();})();
