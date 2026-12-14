/* Marea polish layer: contact button, cursor, velocity skew, line draws */
(()=>{const d=document,fine=matchMedia("(hover:hover) and (pointer:fine)").matches,reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
const fab=d.querySelector(".cfab");
if(fab){const m=fab.querySelector(".cf-main"),set=o=>{fab.classList.toggle("open",o);m.setAttribute("aria-expanded",o)};
  m.addEventListener("click",e=>{e.preventDefault();set(!fab.classList.contains("open"))});
  d.addEventListener("click",e=>{if(!fab.contains(e.target))set(false)});
  d.addEventListener("keydown",e=>{if(e.key==="Escape")set(false)});
  setTimeout(()=>fab.classList.add("hint"),5000);setTimeout(()=>fab.classList.remove("hint"),10500);fab.querySelectorAll(".cf-it").forEach(a=>a.addEventListener("click",()=>set(false)))}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.25});
d.querySelectorAll(".nums,.clinks").forEach(el=>io.observe(el));
if(reduce||!window.gsap)return;
if(fine){const c=d.createElement("div");c.className="cur";c.setAttribute("aria-hidden","true");c.innerHTML="<i></i><b></b>";d.body.appendChild(c);
  const lb=c.querySelector("b"),xq=gsap.quickTo(c,"x",{duration:.5,ease:"power3"}),yq=gsap.quickTo(c,"y",{duration:.5,ease:"power3"});
  addEventListener("pointermove",e=>{xq(e.clientX);yq(e.clientY);c.classList.add("on")},{passive:true});
  d.documentElement.addEventListener("pointerleave",()=>c.classList.remove("on"));
  d.addEventListener("pointerover",e=>{const t=e.target,v=t.closest(".ap,.card .ph,.card figure,.scard .ph,.gal img,.mhov img"),a=t.closest("a,button,input,label,select,[role=button]");
    if(v){lb.textContent=v.closest(".ap")?(v.classList.contains("on")?"Open":"Explore"):"View";c.classList.add("big")}else c.classList.remove("big");
    c.classList.toggle("link",!!a&&!v)})}
})();
