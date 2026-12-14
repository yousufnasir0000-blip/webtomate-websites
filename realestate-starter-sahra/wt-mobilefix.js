/* wt mobile fix v1: back button + hidden-until-scroll content */
(function(){var SEL='.wl-rise,.nv-reveal,.pv-rv,.reveal,[data-reveal],[data-animate],.hx-in';
function show(){var vh=innerHeight;document.querySelectorAll(SEL).forEach(function(e){var r=e.getBoundingClientRect();if(r.top<vh*1.05&&r.bottom>-40&&+getComputedStyle(e).opacity<.1){e.classList.add('in','is-in','is-visible','visible','revealed');e.style.opacity='1';e.style.transform='none';e.style.visibility='visible'}})}
function unlock(){var b=document.body,h=document.documentElement;['menu-open','nav-open','no-scroll','is-locked','lock'].forEach(function(c){b.classList.remove(c);h.classList.remove(c)});b.style.overflow='';h.style.overflow='';document.querySelectorAll('.is-open[class*=nav],.is-open[class*=menu],.nav.open').forEach(function(x){x.classList.remove('is-open','open')});document.querySelectorAll('[aria-expanded=true]').forEach(function(x){x.setAttribute('aria-expanded','false')})}
addEventListener('pageshow',function(e){if(e.persisted){unlock();try{window.ScrollTrigger&&ScrollTrigger.refresh()}catch(x){}dispatchEvent(new Event('scroll'));setTimeout(show,300)}});
addEventListener('load',function(){setTimeout(show,1500)});var t;addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(show,350)},{passive:true});})();
/* wt image warm-up v2: big photos load + decode before they scroll into view (no stutter on first visit) */
(function(){if(!('IntersectionObserver' in window))return;var warm=function(i){i.loading='eager';i.decoding='async';if(i.decode){i.decode().catch(function(){})}};
function go(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);warm(e.target)}})},{rootMargin:'1800px 0px 1800px 0px'});
document.querySelectorAll('img[loading="lazy"]').forEach(function(i){io.observe(i)});}
if(document.readyState==='complete')setTimeout(go,300);else addEventListener('load',function(){setTimeout(go,300)});})();
