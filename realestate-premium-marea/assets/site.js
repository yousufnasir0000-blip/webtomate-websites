/* Marea shared behaviour: mode, loader, page transitions, smooth scroll, menu, saved homes, cards, quick view, reveals */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement,A=window.MAREA;
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const ss={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}};
const ICON={
 pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
 bed:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 18V7M3 13h18v5M21 18v-3a3 3 0 0 0-3-3h-7v1"/><circle cx="7" cy="10.5" r="1.5"/></svg>',
 bath:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3zM6 12V6a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2"/></svg>',
 area:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
 heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
 arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
 eye:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>'};

/* ---------- mode ---------- */
const saved=store.get("marea-mode",null);if(saved)root.dataset.mode=saved;else if(root.dataset.theme==="light")root.dataset.mode="light";
const modeHooks=[];
function setMode(m){root.dataset.mode=m;store.set("marea-mode",m);modeHooks.forEach(f=>f(m))}

/* ---------- saved homes ---------- */
let favs=store.get("marea-saved",[]);
function isFav(id){return favs.includes(id)}
function toggleFav(id){favs=isFav(id)?favs.filter(x=>x!==id):[...favs,id];store.set("marea-saved",favs);syncFavs();toast(isFav(id)?"Saved to your shortlist":"Removed from your shortlist");document.dispatchEvent(new CustomEvent("favs"))}
function syncFavs(){$$(".save[data-id]").forEach(b=>{const on=isFav(b.dataset.id);b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);b.setAttribute("aria-label",on?"Remove from shortlist":"Save to shortlist")});const bd=$("#favCount");if(bd){bd.textContent=favs.length;bd.classList.toggle("show",favs.length>0)}}
let tt;function toast(msg){let t=$(".toast");if(!t){t=document.createElement("div");t.className="toast";t.setAttribute("role","status");document.body.appendChild(t)}t.textContent=msg;t.classList.add("show");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("show"),2200)}

/* ---------- cards ---------- */
function card(h,opts={}){
  const imgs=h.img.slice(0,4);
  return `<article class="card" data-id="${h.id}" data-type="${h.t}" data-price="${h.p}">
  <div class="ph">${imgs.map((s,i)=>`<img class="${i?"alt":""}" src="img/t/${s}.webp" alt="${i?"":h.n+", "+h.d}" loading="lazy" decoding="async">`).join("")}
   <div class="badges"><span class="tagb ${h.s==="Off-plan"?"cpb":""}">${h.tag}</span><span class="tagb">${h.t}</span></div>
   <button class="save" data-id="${h.id}" aria-pressed="false" aria-label="Save to shortlist">${ICON.heart}</button>
   <div class="segs">${imgs.map((_,i)=>`<i class="${i?"":"on"}"></i>`).join("")}</div></div>
  <div class="body"><p class="price">${h.s==="Off-plan"?"From ":""}${A.aed(h.p)}</p><h3>${h.n}</h3><p class="loc">${ICON.pin}${h.d}</p>
   <div class="specs"><span>${ICON.bed}${h.b} beds</span><span>${ICON.bath}${h.ba} baths</span><span>${ICON.area}${h.a.toLocaleString("en-US")} sq ft</span></div>
   <div class="acts"><button class="pill qv" data-id="${h.id}">${ICON.eye}<span data-i18n="quick">Quick view</span></button><button class="pill cmp" data-id="${h.id}" aria-pressed="false"><span data-i18n="compare">Compare</span></button><a class="arrow" href="residence.html#${h.id}">Details ${ICON.arrow}</a></div></div>
  <a class="stretched" href="residence.html#${h.id}" aria-label="${h.n} details" tabindex="-1"></a></article>`}
function bindCards(scope=document){
  $$(".card",scope).forEach(c=>{if(c.dataset.b)return;c.dataset.b=1;const ph=$(".ph",c),imgs=$$("img",ph),segs=$$(".segs i",ph);let cur=0;
    const show=i=>{if(i===cur)return;imgs[cur].classList.add("alt");segs[cur]&&segs[cur].classList.remove("on");cur=i;imgs[i].classList.remove("alt");segs[i]&&segs[i].classList.add("on")};
    ph.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;const r=ph.getBoundingClientRect();show(Math.min(imgs.length-1,Math.floor((e.clientX-r.left)/r.width*imgs.length)))});
    ph.addEventListener("pointerleave",()=>show(0))});
  syncFavs()}
document.addEventListener("click",e=>{const s=e.target.closest(".save[data-id]");if(s){e.preventDefault();e.stopPropagation();toggleFav(s.dataset.id);if(window.gsap)gsap.fromTo(s,{scale:.7},{scale:1,duration:.6,ease:"elastic.out(1,.4)"});return}
  const q=e.target.closest(".qv[data-id]");if(q){e.preventDefault();quickView(q.dataset.id)}});

/* ---------- quick view modal ---------- */
let qvOpen=false;
function quickView(id){const h=A.homes.find(x=>x.id===id);if(!h)return;let m=$("#qv");
  if(!m){m=document.createElement("div");m.className="modal";m.id="qv";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");m.innerHTML='<div class="scrim"></div><div class="box"></div>';document.body.appendChild(m);m.querySelector(".scrim").addEventListener("click",closeQV)}
  $(".box",m).innerHTML=`<button class="pill x glass" aria-label="Close quick view">Close</button>
  <div class="qv-g">${h.img.map((s,i)=>`<img src="img/${s}.webp" alt="${h.n} photo ${i+1}" style="opacity:${i?0:1}">`).join("")}<div class="thumbs">${h.img.map((s,i)=>`<button class="${i?"":"on"}" data-i="${i}" aria-label="Photo ${i+1}"><img src="img/t/${s}.webp" alt=""></button>`).join("")}</div></div>
  <div class="qv-i"><div style="display:flex;gap:6px;flex-wrap:wrap"><span class="tagb ${h.s==="Off-plan"?"cpb":""}">${h.tag}</span><span class="tagb">${h.s}</span></div>
   <h3>${h.n}</h3><p class="loc small" style="display:flex;gap:6px;align-items:center">${ICON.pin.replace("<svg",'<svg width="14" height="14"')}${h.d}</p>
   <p class="cop" style="font-size:30px">${h.s==="Off-plan"?"From ":""}${A.aed(h.p)}</p>
   <dl class="facts"><div><dt>Bedrooms</dt><dd>${h.b}</dd></div><div><dt>Bathrooms</dt><dd>${h.ba}</dd></div><div><dt>Built area</dt><dd>${h.a.toLocaleString("en-US")} sq ft</dd></div><div><dt>View</dt><dd>${h.v}</dd></div></dl>
   <p style="color:var(--mute)">${h.desc}</p>
   <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:auto"><a class="pill cp" href="residence.html#${h.id}">View full details</a><button class="pill save-inline" data-id="${h.id}">${isFav(h.id)?"Saved":"Save"}</button></div></div>`;
  const imgs=$$(".qv-g>img",m),th=$$(".thumbs button",m);th.forEach(b=>b.addEventListener("click",()=>{imgs.forEach((im,i)=>im.style.opacity=i==b.dataset.i?1:0);th.forEach(x=>x.classList.toggle("on",x===b))}));
  $(".x",m).addEventListener("click",closeQV);$(".save-inline",m).addEventListener("click",e=>{toggleFav(h.id);e.currentTarget.textContent=isFav(h.id)?"Saved":"Save"});
  $$('a[href]',m).forEach(a=>a.addEventListener("click",ev=>{closeQV();nav(ev,a)}));
  m.style.visibility="visible";qvOpen=true;SITE.lenis&&SITE.lenis.stop();
  if(window.gsap){gsap.to($(".scrim",m),{opacity:1,duration:.4});gsap.fromTo($(".box",m),{y:60,opacity:0,scale:.97},{y:0,opacity:1,scale:1,duration:.8,ease:"expo.out"})}else{$(".scrim",m).style.opacity=1}
  $(".x",m).focus()}
function closeQV(){const m=$("#qv");if(!m||!qvOpen)return;qvOpen=false;SITE.lenis&&SITE.lenis.start();if(window.gsap){gsap.to($(".scrim",m),{opacity:0,duration:.3});gsap.to($(".box",m),{y:40,opacity:0,duration:.35,ease:"power2.in",onComplete:()=>m.style.visibility="hidden"})}else m.style.visibility="hidden"}
addEventListener("keydown",e=>{if(e.key==="Escape"){closeQV();closeMenu&&closeMenu()}});

/* ---------- page transitions ---------- */
function internal(a){const h=a.getAttribute("href");if(!h||h.startsWith("#")||a.target==="_blank"||/^(mailto|tel|https?):/.test(h))return false;return /\.html(#.*)?$/.test(h)}
function nav(e,a){if(!internal(a))return;e.preventDefault();const href=a.getAttribute("href");
  const same=href.split("#")[0]===location.pathname.split("/").pop()||(href.split("#")[0]==="index.html"&&/\/$/.test(location.pathname));
  if(same&&href.includes("#")){location.hash=href.split("#")[1];return}
  if(!window.gsap||!window.matchMedia("(pointer: fine)").matches){location.href=href;return}
  const c=$("#curtain");$("b",c).textContent=a.dataset.label||a.textContent.trim().split("\n")[0].slice(0,28)||"Marea";
  gsap.timeline({onComplete:()=>location.href=href}).set(c,{pointerEvents:"auto"}).to($$("i",c),{scaleY:1,duration:.75,ease:"expo.inOut",stagger:.06}).to($("b",c),{opacity:1,duration:.3},"-=.2")}
document.addEventListener("click",e=>{const a=e.target.closest("a[href]");if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey)return;if(a.getAttribute("href").startsWith("#")){const t=$(a.getAttribute("href"));if(t){e.preventDefault();closeMenu&&closeMenu();SITE.lenis?SITE.lenis.scrollTo(t,{duration:1.6}):t.scrollIntoView({behavior:"smooth"})}return}nav(e,a)});
addEventListener("pageshow",e=>{if(e.persisted&&window.gsap){gsap.set("#curtain i",{scaleY:0});gsap.set("#curtain b",{opacity:0})}});

/* ---------- menu ---------- */
let mtl=null,closeMenu=null;

/* ---------- boot ---------- */
const SITE={$,$$,card,bindCards,quickView,toast,isFav,toggleFav,store,ss,ICON,setMode,onMode:f=>modeHooks.push(f),lenis:null,favs:()=>favs,ready:[]};
window.SITE=SITE;
document.addEventListener("DOMContentLoaded",()=>{
  document.body.classList.remove("nojs");
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const first=!(ss.get("marea-seen")||!window.matchMedia("(pointer: fine)").matches)&&document.body.dataset.page==="home";ss.set("marea-seen","1");
  if(first)document.body.classList.add("first");
  /* active nav */
  const page=document.body.dataset.page;$$(`header.site nav.main a[data-p="${page}"]`).forEach(a=>a.setAttribute("aria-current","page"));
  $("#mode")&&$("#mode").addEventListener("click",()=>{setMode(root.dataset.mode==="light"?"dark":"light");window.gsap&&gsap.fromTo("main",{opacity:.5},{opacity:1,duration:.7})});
  $("#nl")&&$("#nl").addEventListener("submit",e=>{e.preventDefault();const i=$("input",e.target);if(!/\S+@\S+\.\S+/.test(i.value)){toast("Please enter a valid email");return}i.value="";toast("Thank you. This demo site does not send email.")});
  syncFavs();bindCards();
  const ck=$("#clock");if(ck){const tick=()=>{try{ck.textContent=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Dubai",hour:"2-digit",minute:"2-digit"}).format(new Date())}catch(e){}};tick();setInterval(tick,30000)}
  $("#totop")&&$("#totop").addEventListener("click",()=>SITE.lenis?SITE.lenis.scrollTo(0,{duration:2}):scrollTo({top:0,behavior:"smooth"}));
  if(!window.gsap||!window.ScrollTrigger||reduce){$("#loader")&&$("#loader").remove();$("#curtain")&&($("#curtain").style.display="none");SITE.static=true;SITE.ready.forEach(f=>f(SITE));return}
  gsap.registerPlugin(ScrollTrigger);window.SplitText&&gsap.registerPlugin(SplitText);window.Flip&&gsap.registerPlugin(Flip);
  if(window.CustomEase){gsap.registerPlugin(CustomEase);CustomEase.create("lux","M0,0 C0.16,1 0.3,1 1,1")}
  if(window.Lenis){SITE.lenis=new Lenis({lerp:.08});SITE.lenis.on("scroll",ScrollTrigger.update);gsap.ticker.add(t=>SITE.lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
  /* curtain out */
  const c=$("#curtain");gsap.set($$("i",c),{scaleY:first?0:1});gsap.set($("b",c),{opacity:0});
  const intro=gsap.timeline({paused:true});
  intro.to($$("i",c),{scaleY:0,duration:.9,ease:"expo.inOut",stagger:.06,transformOrigin:(i)=>i?"bottom":"top"}).set(c,{pointerEvents:"none"});
  SITE.intro=intro;
  /* header */
  const hdr=$("header.site");let last=0;
  ScrollTrigger.create({start:0,end:"max",onUpdate:s=>{const y=s.scroll();hdr.classList.toggle("solid",y>60);hdr.classList.toggle("hide",y>last&&y>innerHeight*.9&&!qvOpen);last=y}});
  gsap.to("#prog",{scaleX:1,ease:"none",scrollTrigger:{start:0,end:"max",scrub:.3}});
  /* menu */
  const menu=$("#menu");
  if(menu){mtl=gsap.timeline({paused:true}).set(menu,{visibility:"visible"}).to(menu,{clipPath:"inset(0 0 0% 0)",duration:1,ease:"expo.inOut"}).from($$("nav a span",menu),{yPercent:110,stagger:.06,duration:.9,ease:"expo.out"},"-=.4").from($$(".mfoot,.close",menu),{opacity:0,duration:.5},"-=.6");
    closeMenu=()=>{if(mtl.progress()===0)return;mtl.timeScale(1.6).reverse();$("#mbtn").setAttribute("aria-expanded","false");SITE.lenis&&SITE.lenis.start()};
    $("#mbtn").addEventListener("click",()=>{mtl.timeScale(1).play();$("#mbtn").setAttribute("aria-expanded","true");SITE.lenis&&SITE.lenis.stop()});
    $(".close",menu).addEventListener("click",closeMenu);
    $$("nav a",menu).forEach(a=>a.addEventListener("mouseenter",()=>{const m=$("#mimg");if(!a.dataset.img)return;gsap.to(m,{opacity:0,duration:.25,onComplete:()=>{m.src=`img/${a.dataset.img}.webp`;gsap.to(m,{opacity:1,duration:.5})}})}))}
  /* generic reveals */
  document.fonts.ready.then(()=>{
    $$("[data-split]").forEach(h=>{const sp=SplitText.create(h.querySelectorAll(".ln>span").length?h.querySelectorAll(".ln>span"):h,{type:"chars,words",charsClass:"ch"});sp.chars.forEach(ch=>{if(ch.parentNode.closest(".cop"))ch.classList.add("cop")});
      const tw={yPercent:110,rotateX:-75,opacity:0,transformOrigin:"50% 100%",stagger:.016,duration:1.2,ease:"lux"};
      if(h.dataset.split==="now")SITE.heroSplit=gsap.from(sp.chars,{...tw,paused:true});else gsap.from(sp.chars,{...tw,scrollTrigger:{trigger:h,start:"top 88%"}})});
    $$("[data-words]").forEach(p=>{const sp=SplitText.create(p,{type:"words"});gsap.fromTo(sp.words,{opacity:.14},{opacity:1,stagger:.05,ease:"none",scrollTrigger:{trigger:p,start:"top 78%",end:"bottom 55%",scrub:true}})});
    $$("[data-lines]").forEach(p=>{const sp=SplitText.create(p,{type:"lines",mask:"lines"});gsap.from(sp.lines,{yPercent:100,duration:1.1,stagger:.08,ease:"lux",scrollTrigger:{trigger:p,start:"top 88%"}})});
    ScrollTrigger.refresh()});
  $$("[data-reveal]").forEach(el=>gsap.from(el.children.length&&el.dataset.reveal==="kids"?el.children:el,{y:50,opacity:0,duration:1.1,stagger:.09,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 88%"}}));
  $$("[data-clip]").forEach(f=>{gsap.fromTo(f,{clipPath:"inset(100% 0 0 0)"},{clipPath:"inset(0% 0 0 0)",duration:1.5,ease:"expo.inOut",scrollTrigger:{trigger:f,start:"top 82%"}});const im=$("img,video",f);im&&gsap.fromTo(im,{scale:1.35},{scale:1,duration:2,ease:"expo.out",scrollTrigger:{trigger:f,start:"top 82%"}})});
  $$("[data-par]").forEach(im=>gsap.fromTo(im,{yPercent:-(+im.dataset.par||8)},{yPercent:+im.dataset.par||8,ease:"none",scrollTrigger:{trigger:im.parentNode,start:"top bottom",end:"bottom top",scrub:true}}));
  $$("[data-count]").forEach(n=>{const o={v:0},v=+n.dataset.count,d=+(n.dataset.d||0);n.textContent=(0).toFixed(d);gsap.to(o,{v,duration:2.2,ease:"power3.out",scrollTrigger:{trigger:n,start:"top 90%"},onUpdate:()=>n.textContent=o.v.toFixed(d)})});
  $$(".giant").forEach(g=>gsap.from(g.children,{yPercent:100,duration:1.4,stagger:.07,ease:"expo.out",scrollTrigger:{trigger:g,start:"top 98%"}}));
  $$(".clinks a").forEach((a,i)=>gsap.from(a,{y:30,opacity:0,duration:1,delay:i*.08,ease:"power3.out",scrollTrigger:{trigger:".clinks",start:"top 88%"}}));
  /* magnetic pills */
  if(matchMedia("(hover:hover) and (pointer:fine)").matches)document.addEventListener("pointermove",e=>{const b=e.target.closest(".pill.cp,.ico,.mag");if(!b)return;const r=b.getBoundingClientRect();gsap.to(b,{x:(e.clientX-r.left-r.width/2)*.25,y:(e.clientY-r.top-r.height/2)*.35,duration:.4});if(!b.dataset.m){b.dataset.m=1;b.addEventListener("pointerleave",()=>gsap.to(b,{x:0,y:0,duration:.7,ease:"elastic.out(1,.4)"}))}});
  SITE.ready.forEach(f=>f(SITE));
  if(!document.body.classList.contains("first"))intro.play();
  addEventListener("load",()=>ScrollTrigger.refresh());
});
})();
