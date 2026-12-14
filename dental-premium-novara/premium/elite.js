/* Novara elite layer v1: reveals, counters, pinned private-care gallery */
(function(){
  var W=window,d=document,reduce=W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io=('IntersectionObserver' in W)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -10% 0px'}):null;
  d.querySelectorAll('.nv-reveal').forEach(function(el){io?io.observe(el):el.classList.add('is-in')});
  // counters
  function count(el){var to=parseFloat(el.getAttribute('data-to')),dec=(el.getAttribute('data-to').split('.')[1]||'').length,t0=null,dur=1600;
    if(reduce){el.textContent=to.toFixed(dec);return}
    function step(t){t0=t0||t;var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);el.textContent=(to*e).toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g,(dec||to<10000)?'':',');if(p<1)requestAnimationFrame(step)}requestAnimationFrame(step)}
  var cio=('IntersectionObserver' in W)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){count(e.target);cio.unobserve(e.target)}})},{threshold:.4}):null;
  d.querySelectorAll('[data-to]').forEach(function(el){cio?cio.observe(el):count(el)});
  // pinned horizontal gallery
  function pin(){var sec=d.querySelector('.nv-pc'),track=sec&&sec.querySelector('.nv-pc__track'),bar=sec&&sec.querySelector('.nv-pc__bar i');
    if(!sec||!track||reduce||!W.gsap||!W.ScrollTrigger||W.innerWidth<1024)return;
    var g=W.gsap;g.registerPlugin(W.ScrollTrigger);
    var dist=function(){return Math.max(0,track.scrollWidth-W.innerWidth)};
    g.to(track,{x:function(){return -dist()},ease:'none',scrollTrigger:{trigger:sec,start:'top top',end:function(){return '+='+dist()},pin:true,scrub:.8,invalidateOnRefresh:true,
      onUpdate:function(s){if(bar)bar.style.width=(s.progress*100)+'%'}}});
  }
  if(d.readyState==='complete')pin();else W.addEventListener('load',pin);
})();
