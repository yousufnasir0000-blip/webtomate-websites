/* MAREA premium layer: Supabase backend, concierge, booking calendar, compare, Arabic (RTL) and currency.
   Backend: Supabase project "webtomate-portal", tables re_listings / re_enquiries / re_viewings (row level security on).
   If Supabase cannot be reached (for example inside a sandboxed preview), everything keeps working in demo mode
   and requests are kept in this browser's storage instead. */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const A=window.MAREA,S=window.SITE;
const CFG={url:"https://onxlobsdacsazkghurfy.supabase.co",key:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9ueGxvYnNkYWNzYXprZ2h1cmZ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUwNzI1NDEsImV4cCI6MjExMDY0ODU0MX0.qlWTjYYoP_SnMhlmIE0sJ25QeiGnkpocRpCupqDMSPA"};
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const lang=store.get("marea-lang","en"),AR=lang==="ar";

/* ================= i18n ================= */
const T={ar:{menu:"القائمة",portal:"بوابة العملاء",estates:"العقارات",map:"البحث بالخريطة",concierge:"الكونسيرج",about:"من نحن",contact:"تواصل",book:"احجز معاينة",close:"إغلاق",home:"الرئيسية",quick:"عرض سريع",compare:"قارن",pv:"معاينات خاصة",byapp:"بموعد مسبق",cta1:"اصعد على متنها",cta2:"قبل أن يتغير المد",c1:"احجز معاينة خاصة",c1d:"اختر اليوم والوقت، حضورياً أو عبر الفيديو",c2:"اسأل الكونسيرج",c2d:"إجابات فورية عن المنازل والأسعار والشراء في دبي",c3:"راسل أحد الشركاء",fbig:"عقارات على الواجهة المائية في دبي، يقدّمها شركاء لا وسطاء.",join:"اشترك",explore:"استكشف",shortlist:"قائمتك المختصرة",company:"الشركة",partners:"دخول الشركاء",office:"المكتب",
  h1a:"منازل",h1b:"يقرؤها",h1c:"المدّ",hsub:"اثنا عشر عقاراً على الواجهة المائية في دبي، يختارها شركاؤنا بعناية ويعرضونها بشكل خاص.",explore2:"استكشف العقارات",ask:"اسأل الكونسيرج",ch1:"الوصول",ch2:"العمارة",ch3:"الماء",ch4:"الليل",featured:"عقارات مختارة",findmap:"ابحث على الخريطة",talk:"تحدث إلى الكونسيرج",sound:"الصوت"},
 en:{}};
function t(k,fb){return (AR&&T.ar[k])||fb}
function applyI18n(){if(!AR)return;document.documentElement.lang="ar";document.documentElement.dir="rtl";$$("[data-i18n]").forEach(el=>{const v=T.ar[el.dataset.i18n];if(v)el.textContent=v});$("#lang")&&($("#lang").innerHTML="<b>EN</b>")}

/* ================= backend ================= */
let sb=null;try{if(window.supabase)sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,storageKey:"marea-auth"}})}catch(e){sb=null}
const withTimeout=(p,ms=5000)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error("timeout")),ms))]);
const DB={online:null,sb,
  async ping(){if(!sb){this.online=false;return false}try{const {error}=await withTimeout(sb.from("re_listings").select("id",{head:true,count:"exact"}));this.online=!error}catch(e){this.online=false}return this.online},
  async listings(){if(!sb)return null;try{const {data,error}=await withTimeout(sb.from("re_listings").select("id,data,sort").eq("published",true).order("sort"));if(error)throw error;this.online=true;return data.map(r=>({...r.data,id:r.id}))}catch(e){this.online=false;return null}},
  async enquiry(o){const row={name:o.name,email:o.email,phone:o.phone||null,message:o.message||null,listing_id:o.listing_id||null,source:o.source||"website"};
    if(sb){try{const {error}=await withTimeout(sb.from("re_enquiries").insert(row));if(!error)return {ok:true,live:true};}catch(e){}}
    const q=store.get("marea-outbox",[]);q.push({type:"enquiry",...row,at:Date.now()});store.set("marea-outbox",q);return {ok:true,live:false}},
  async viewing(o){const row={listing_id:o.listing_id,view_date:o.date,view_time:o.time,name:o.name,email:o.email,phone:o.phone||null,mode:o.mode,note:o.note||null};
    if(sb){try{const {error}=await withTimeout(sb.from("re_viewings").insert(row));if(!error)return {ok:true,live:true};if(error)console.warn(error.message)}catch(e){}}
    const q=store.get("marea-outbox",[]);q.push({type:"viewing",...row,at:Date.now()});store.set("marea-outbox",q);return {ok:true,live:false}},
  async busy(id){const local=store.get("marea-outbox",[]).filter(r=>r.type==="viewing"&&r.listing_id===id).map(r=>r.view_date+"|"+r.view_time);
    if(sb){try{const {data,error}=await withTimeout(sb.rpc("re_busy_slots",{p_listing:id}),4000);if(!error)return new Set([...local,...data.map(r=>r.view_date+"|"+r.view_time)])}catch(e){}}return new Set(local)}};
window.MAREA_DB=DB;
/* live listings: cache so the next page load renders straight from the database */
DB.listings().then(rows=>{if(!rows||!rows.length)return;const before=JSON.stringify(A.homes.map(h=>[h.id,h.p,h.n,h.s,h.img]));store.set("marea-live",rows);
  const after=JSON.stringify(rows.map(h=>[h.id,h.p,h.n,h.s,h.img]));if(before!==after){A.homes.splice(0,A.homes.length,...rows);document.dispatchEvent(new CustomEvent("marea:data"))}});

/* ================= shell: modal helper ================= */
function panel(id,html,cls=""){let m=$("#"+id);if(!m){m=document.createElement("div");m.id=id;m.className="mp "+cls;m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");document.body.appendChild(m)}
  m.innerHTML=`<div class="mp-scrim"></div><div class="mp-box">${html}<button class="mp-x" aria-label="Close">×</button></div>`;
  const close=()=>{m.classList.remove("open");S.lenis&&S.lenis.start();setTimeout(()=>{if(!m.classList.contains("open"))m.innerHTML=""},450)};
  $(".mp-scrim",m).onclick=close;$(".mp-x",m).onclick=close;m.close=close;requestAnimationFrame(()=>m.classList.add("open"));S.lenis&&S.lenis.stop();
  const k=e=>{if(e.key==="Escape"){close();removeEventListener("keydown",k)}};addEventListener("keydown",k);return m}

/* ================= compare ================= */
let cmp=store.get("marea-compare",[]);
function syncCmp(){cmp=cmp.filter(id=>A.homes.some(h=>h.id===id));store.set("marea-compare",cmp);
  $$(".cmp[data-id]").forEach(b=>{const on=cmp.includes(b.dataset.id);b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});
  let bar=$("#cmpbar");if(!bar){bar=document.createElement("div");bar.id="cmpbar";document.body.appendChild(bar)}
  bar.innerHTML=cmp.length?`<div class="cb-t">${cmp.map(id=>{const h=A.homes.find(x=>x.id===id);return `<img src="img/t/${h.img[0]}.webp" alt="${esc(h.n)}">`}).join("")}</div><span>${cmp.length} / 3 ${t("compare","selected")}</span><button class="pill cp" data-open-compare>${t("compare","Compare")}</button><button class="pill" id="cmpclear">Clear</button>`:"";
  bar.classList.toggle("show",cmp.length>0);const c=$("#cmpclear");c&&(c.onclick=()=>{cmp=[];syncCmp()})}
function toggleCmp(id){if(cmp.includes(id))cmp=cmp.filter(x=>x!==id);else{if(cmp.length>=3){S.toast("You can compare up to three estates");return}cmp.push(id)}syncCmp()}
function openCompare(){if(cmp.length<2){S.toast("Choose two or three estates to compare");return}
  const H=cmp.map(id=>A.homes.find(h=>h.id===id));const best=(f,dir)=>{const v=H.map(f);const b=dir>0?Math.max(...v):Math.min(...v);return v.map(x=>x===b)};
  const rows=[["Price",h=>A.aed(h.p),best(h=>h.p,-1)],["Price per sq ft",h=>A.aed(Math.round(h.p/h.a)),best(h=>h.p/h.a,-1)],["Bedrooms",h=>h.b,best(h=>h.b,1)],["Bathrooms",h=>h.ba,best(h=>h.ba,1)],["Built-up area",h=>h.a.toLocaleString("en-US")+" sq ft",best(h=>h.a,1)],["Plot",h=>h.plot?h.plot.toLocaleString("en-US")+" sq ft":"—",best(h=>h.plot,1)],["Location",h=>h.d],["View",h=>h.v],["Status",h=>h.s],["Completion",h=>h.y],["Parking",h=>h.park,best(h=>h.park,1)]];
  panel("cmpm",`<div class="cmpw"><p class="eyebrow">Side by side</p><h2 class="mp-h">Compare estates</h2><div class="cmpt" style="--n:${H.length}">
   <div class="ch0"></div>${H.map(h=>`<div class="chh"><img src="img/t/${h.img[0]}.webp" alt=""><b>${esc(h.n)}</b><a class="arrow" href="residence.html#${h.id}">View estate</a></div>`).join("")}
   ${rows.map(([l,f,b])=>`<div class="cl">${l}</div>${H.map((h,i)=>`<div class="cv ${b&&b[i]?"best":""}">${esc(f(h))}</div>`).join("")}`).join("")}</div>
   <p class="small" style="margin-top:14px">Highlighted values are the best in each row. Prices in ${A.cur}, indicative rates.</p></div>`,"wide")}

/* ================= booking calendar ================= */
const SLOTS=["10:00","11:00","12:00","14:00","15:00","16:00","17:00","18:00"];
async function openBooking(id){const H=A.homes;let h=H.find(x=>x.id===id)||null;const today=new Date();today.setHours(0,0,0,0);
  let view=new Date(today.getFullYear(),today.getMonth(),1),sel=null,slot=null,mode="in-person",busy=new Set();
  const m=panel("bookm",`<div class="bk"><div class="bk-l"><p class="eyebrow">Private viewing</p><h2 class="mp-h">Book a viewing</h2>
    <label class="f"><span>Estate</span><select id="bk-e">${H.map(x=>`<option value="${x.id}" ${h&&x.id===h.id?"selected":""}>${esc(x.n)} · ${esc(x.d)}</option>`).join("")}</select></label>
    <div class="bk-mode" role="group" aria-label="Viewing type"><button class="on" data-m="in-person">In person</button><button data-m="video">Video call</button></div>
    <div class="cal"><div class="cal-h"><button id="bk-p" aria-label="Previous month">‹</button><b id="bk-mo"></b><button id="bk-n" aria-label="Next month">›</button></div><div class="cal-g" id="bk-g"></div></div>
    <div class="slots" id="bk-s"><p class="small">Choose a day to see available times.</p></div></div>
   <form class="bk-r" id="bk-f" novalidate><div class="bk-sum" id="bk-sum"></div>
    <label class="f"><span>Full name</span><input id="bk-n1" autocomplete="name" required></label>
    <label class="f"><span>Email</span><input id="bk-em" type="email" autocomplete="email" required></label>
    <label class="f"><span>Phone or WhatsApp</span><input id="bk-ph" type="tel" autocomplete="tel"></label>
    <label class="f"><span>Anything we should know?</span><textarea id="bk-no" rows="3"></textarea></label>
    <button class="pill cp" type="submit" id="bk-go">Request viewing</button><p class="small" id="bk-msg" role="status"></p></form></div>`,"wide");
  const g=$("#bk-g",m);
  async function loadBusy(){busy=await DB.busy($("#bk-e",m).value);drawSlots()}
  function sum(){const e=H.find(x=>x.id===$("#bk-e",m).value);$("#bk-sum",m).innerHTML=`<img src="img/t/${e.img[0]}.webp" alt=""><div><b>${esc(e.n)}</b><p class="small">${esc(e.d)} · ${A.short(e.p)}</p><p class="small">${sel?sel.toLocaleDateString(AR?"ar-AE":"en-GB",{weekday:"long",day:"numeric",month:"long"}):"No day chosen"}${slot?" · "+slot:""} · ${mode==="video"?"Video call":"In person"}</p></div>`}
  function draw(){const y=view.getFullYear(),mo=view.getMonth();$("#bk-mo",m).textContent=view.toLocaleDateString(AR?"ar-AE":"en-GB",{month:"long",year:"numeric"});
    const first=(new Date(y,mo,1).getDay()+6)%7,days=new Date(y,mo+1,0).getDate(),max=new Date(today);max.setDate(max.getDate()+60);
    let s=["M","T","W","T","F","S","S"].map(d=>`<span class="dw">${d}</span>`).join("")+"<span></span>".repeat(first);
    for(let d=1;d<=days;d++){const dt=new Date(y,mo,d);const off=dt<=today||dt>max;const on=sel&&dt.getTime()===sel.getTime();s+=`<button type="button" data-d="${d}" ${off?"disabled":""} class="${on?"on":""}">${d}</button>`}
    g.innerHTML=s;$$("button[data-d]",g).forEach(b=>b.onclick=()=>{sel=new Date(y,mo,+b.dataset.d);slot=null;draw();drawSlots();sum()})}
  function drawSlots(){const box=$("#bk-s",m);if(!sel){sum();return}const key=sel.toLocaleDateString("en-CA");
    box.innerHTML=SLOTS.map(x=>{const b=busy.has(key+"|"+x);return `<button type="button" data-t="${x}" ${b?"disabled title='Already booked'":""} class="${slot===x?"on":""}">${x}</button>`}).join("");
    $$("button[data-t]",box).forEach(b=>b.onclick=()=>{slot=b.dataset.t;drawSlots();sum()});sum()}
  $("#bk-p",m).onclick=()=>{const p=new Date(view.getFullYear(),view.getMonth()-1,1);if(p>=new Date(today.getFullYear(),today.getMonth(),1)){view=p;draw()}};
  $("#bk-n",m).onclick=()=>{view=new Date(view.getFullYear(),view.getMonth()+1,1);draw()};
  $("#bk-e",m).onchange=()=>{slot=null;loadBusy()};
  $$(".bk-mode button",m).forEach(b=>b.onclick=()=>{mode=b.dataset.m;$$(".bk-mode button",m).forEach(x=>x.classList.toggle("on",x===b));sum()});
  $("#bk-f",m).onsubmit=async e=>{e.preventDefault();const msg=$("#bk-msg",m);const name=$("#bk-n1",m).value.trim(),em=$("#bk-em",m).value.trim();
    if(!sel||!slot){msg.textContent="Please choose a day and a time.";return}if(!name||!/\S+@\S+\.\S+/.test(em)){msg.textContent="Please add your name and a valid email.";return}
    $("#bk-go",m).disabled=true;msg.textContent="Sending…";
    const r=await DB.viewing({listing_id:$("#bk-e",m).value,date:sel.toLocaleDateString("en-CA"),time:slot,name,email:em,phone:$("#bk-ph",m).value.trim(),mode,note:$("#bk-no",m).value.trim()});
    $(".bk",m).innerHTML=`<div class="bk-done"><div class="tick"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" fill="none"/><path d="M15 27l7 7 15-16" fill="none"/></svg></div><h2 class="mp-h">Viewing requested</h2><p>Thank you, ${esc(name.split(" ")[0])}. A partner will confirm ${esc(sel.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"}))} at ${slot} within two hours.</p><p class="small">${r.live?"Saved to the Marea booking system.":"Demo mode: saved in this browser because the booking database is not reachable from this preview."}</p></div>`};
  draw();sum();loadBusy()}

/* ================= concierge (rule based, uses the live listings) ================= */
const FAQ=[[/(fee|cost|dld|transfer|commission)/,"Buyers in Dubai usually pay the Dubai Land Department transfer fee of 4% of the price, a registration fee, and agency fees. Ask a partner for a written estimate before you make an offer."],
 [/(golden visa|visa|residen)/,"Property buyers can be eligible for the UAE Golden Visa, depending on the value of the property and current rules. Our partners work with licensed advisers who check eligibility for you."],
 [/(mortgage|finance|loan)/,"Non-residents can usually borrow up to about half of a home's value from UAE banks; residents often more. Each estate page has a payment calculator, and a partner can introduce you to private banks."],
 [/(off.?plan|payment plan)/,"Off-plan estates are paid in stages during construction. Ask me to \"show off-plan estates\" and I will list them with their completion years."],
 [/(how.*buy|process|steps)/,"Buying with Marea takes four steps: a first call, a short list within a week, private viewings in one day, then offer, transfer and handover. Shall I book a viewing?"],
 [/(hello|hi|salam|hey)/,"Welcome to Marea. Tell me what you are looking for, for example \"a villa on the Palm with 6 bedrooms under 80 million\"."]];
function parse(q){q=q.toLowerCase();const o={};
  const m=q.match(/(\d+(?:\.\d+)?)\s*(m|mn|million|k)?\b/g);const money=q.match(/(under|below|max|up to|less than|budget)\s*(aed|\$|usd|£|€)?\s*(\d+(?:\.\d+)?)\s*(m|mn|million)?/);
  if(money){let v=parseFloat(money[3]);if(/m|million/.test(money[4]||"")||v<1000)v*=1e6;if(/\$|usd/.test(money[2]||""))v*=3.6725;o.max=v}
  const bd=q.match(/(\d+)\s*(\+)?\s*(bed|bedroom|br)/);if(bd)o.beds=+bd[1];
  A.districts.forEach(d=>{const k=d.toLowerCase(),w=k.split(" ")[0];if(q.includes(k))o.d=d;else if(!o.d&&w!=="dubai"&&w.length>4&&q.includes(w))o.d=d});{const full=A.districts.filter(d=>q.includes(d.toLowerCase())).sort((a,b)=>b.length-a.length)[0];if(full)o.d=full}
  if(/palm/.test(q))o.d="Palm Jumeirah";if(/creek/.test(q))o.d="Dubai Creek Harbour";if(/harbou?r|marina/.test(q))o.d=o.d||"Dubai Harbour";
  [["penthouse","Penthouse"],["mansion","Mansion"],["villa","Villa"],["townhouse","Townhouse"]].forEach(([k,v])=>{if(q.includes(k))o.t=v});
  if(/off.?plan/.test(q))o.s="Off-plan";if(/ready|move in/.test(q))o.s="Ready";
  o.kw=["yacht","berth","beach","pool","lagoon","golf","garden","skyline","island","sea"].filter(k=>q.includes(k));
  if(/cheapest|lowest|affordable/.test(q))o.sort="asc";if(/biggest|largest|most expensive|best/.test(q))o.sort="desc";return o}
function search(o){let L=A.homes.filter(h=>(!o.max||h.p<=o.max)&&(!o.beds||h.b>=o.beds)&&(!o.d||h.d===o.d)&&(!o.t||h.t===o.t)&&(!o.s||h.s===o.s));
  if(o.kw&&o.kw.length)L=L.map(h=>({h,sc:o.kw.filter(k=>(h.desc+h.f.join(" ")+h.v).toLowerCase().includes(k)).length})).filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc).map(x=>x.h);
  if(o.sort)L.sort((a,b)=>o.sort==="asc"?a.p-b.p:b.p-a.p);return L}
function reply(q){const qq=q.toLowerCase();for(const [re,a] of FAQ)if(re.test(qq)&&!/(show|find|villa|penthouse|mansion|bed|under|palm|bay|harbour|island)/.test(qq))return {text:a};
  if(/book|viewing|visit/.test(qq)){return {text:"Of course. Choose an estate, a day and a time in the booking calendar.",action:"book"}}
  if(/compare/.test(qq)){return {text:"Tap Compare on two or three estates, then open the compare bar at the bottom of the screen.",action:null}}
  const o=parse(q);const L=search(o);const bits=[];{const one=L.length===1,tn=o.t?o.t.toLowerCase():"estate";bits.push(one?tn:tn+"s")}if(o.d)bits.push("in "+o.d);if(o.beds)bits.push(`with ${o.beds}+ bedrooms`);if(o.max)bits.push("under "+A.short(o.max));if(o.s)bits.push("("+o.s.toLowerCase()+")");
  if(!L.length){bits[0]=(o.t?o.t.toLowerCase():"estate")+"s";return {text:`I could not find ${bits.join(" ")} right now. Would you like me to widen the search, or ask a partner about homes that are not listed?`,chips:["Show all estates","Ask a partner"]}}
  return {text:`I found ${L.length===1?"one":L.length} ${bits.join(" ")}. Here ${L.length===1?"is":"are"} the best match${L.length===1?"":"es"}:`,homes:L.slice(0,3),chips:["Book a viewing","Compare these","Show off-plan estates"]}}
function openConcierge(prefill){let w=$("#cg");if(!w){w=document.createElement("div");w.id="cg";w.setAttribute("role","dialog");w.setAttribute("aria-label","Marea concierge");
  w.innerHTML=`<div class="cg-h"><div class="cg-av"><span></span></div><div><b>Marea Concierge</b><p class="small">Answers from our live listings, instantly</p></div><button class="cg-x" aria-label="Close concierge">×</button></div><div class="cg-b" id="cg-b" aria-live="polite"></div><div class="cg-chips" id="cg-c"></div><form class="cg-f" id="cg-f"><input id="cg-i" placeholder="Ask about homes, prices or buying…" aria-label="Your question" autocomplete="off"><button class="pill cp" aria-label="Send">↑</button></form>`;
  document.body.appendChild(w);$(".cg-x",w).onclick=()=>w.classList.remove("open");
  $("#cg-f").onsubmit=e=>{e.preventDefault();const v=$("#cg-i").value.trim();if(v){ask(v);$("#cg-i").value=""}};
  say("bot","Good evening. I can find estates, compare them and book viewings. What are you looking for?");chips(["Villa on the Palm under 80M","Penthouse with a marina view","Off-plan with payment plan","How do I buy in Dubai?"])}
  w.classList.add("open");setTimeout(()=>$("#cg-i").focus(),300);if(prefill)ask(prefill)}
let lastHomes=[];
function say(who,html){const b=$("#cg-b");const d=document.createElement("div");d.className="cg-m "+who;d.innerHTML=html;b.appendChild(d);b.scrollTop=b.scrollHeight;window.gsap&&gsap.from(d,{y:12,opacity:0,duration:.45,ease:"power3.out"});return d}
function chips(list){const c=$("#cg-c");c.innerHTML=list.map(x=>`<button type="button">${esc(x)}</button>`).join("");$$("button",c).forEach(b=>b.onclick=()=>ask(b.textContent))}
function ask(q){say("me",esc(q));if(q==="Compare these"&&lastHomes.length>1){cmp=lastHomes.slice(0,3).map(h=>h.id);syncCmp();openCompare();return}
  if(q==="Ask a partner"){location.href="contact.html";return}if(q==="Show all estates"){location.href="residences.html";return}
  const typing=say("bot",'<span class="dots"><i></i><i></i><i></i></span>');
  setTimeout(()=>{typing.remove();const r=reply(q);let h=`<p>${esc(r.text)}</p>`;
    if(r.homes){lastHomes=r.homes;h+=`<div class="cg-res">${r.homes.map(x=>`<a href="residence.html#${x.id}"><img src="img/t/${x.img[0]}.webp" alt=""><span><b>${esc(x.n)}</b><small>${esc(x.d)} · ${x.b} bd · ${A.short(x.p)}</small></span></a>`).join("")}</div>`}
    say("bot",h);if(r.action==="book")openBooking(lastHomes[0]&&lastHomes[0].id);if(r.chips)chips(r.chips)},650+Math.random()*400)}


/* ================= stylised Dubai coast map (pure SVG, works offline) ================= */
function mapSVG(el,homes,opts={}){const W=100,Hh=80;
  const pins=homes.map(h=>`<g class="pin${opts.active===h.id?" on":""}" data-id="${h.id}" transform="translate(${h.x} ${(h.yy*.8).toFixed(1)})" tabindex="0" role="button" aria-label="${esc(h.n)}, ${esc(h.d)}, ${A.short(h.p)}"><circle class="pl" r="2.6"/><circle class="pd" r="1.1"/><g class="tip" transform="translate(0 -4.2)"><rect x="-13" y="-4.4" width="26" height="5.6" rx="2.8"/><text y="-.6" text-anchor="middle">${esc(A.short(h.p))}</text></g></g>`).join("");
  el.innerHTML=`<svg viewBox="0 0 ${W} ${Hh}" class="msvg" role="img" aria-label="Map of Marea estates along the Dubai coast">
   <defs><linearGradient id="sea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--bg2)"/><stop offset="1" stop-color="var(--bg3)"/></linearGradient><pattern id="grid" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M4 0H0V4" fill="none" stroke="var(--line)" stroke-width=".12"/></pattern></defs>
   <rect width="${W}" height="${Hh}" fill="url(#sea)"/><rect width="${W}" height="${Hh}" fill="url(#grid)"/>
   <path class="land" d="M0,80 L0,63 C9,58 16,52 24,47 C33,41 43,34 55,27 C67,20 80,15 100,9 L100,80 Z"/>
   <path class="creek" d="M84,13.5 C86,20 85,27 89,34 C92,40 96,44 100,47"/>
   <g class="palm"><path d="M24.5,46.5 L18.5,37.5"/><path d="M19,38 C14,36 13,33 16,31 M19.5,38.6 C15,37.5 13.6,35 15.6,33.5 M20.5,40 C15.5,40 14,37.6 15.5,36 M18.5,37.5 C17,33 18.5,31 21,31 M18.8,37.8 C19.5,33.5 22,32.5 23.6,33.8 M19.6,39 C21.8,35.5 24.5,35.5 25.4,37.2"/><path d="M12.6,33 C13,26 21,24.5 27,29"/></g>
   <circle class="isl" cx="48" cy="24.5" r="1.6"/><circle class="isl" cx="15.2" cy="39.4" r="1.2"/><path class="isl" d="M52,21 c2,-1 4,-1 5,0.5 c-1,1.2 -3,1.4 -5,-0.5z"/>
   <g class="lbl"><text x="7" y="70">EMIRATES HILLS</text><text x="62" y="66">AL BARARI</text><text x="78" y="8">CREEK</text><text x="4" y="27">ARABIAN GULF</text></g>
   ${pins}</svg>`;
  $$(".pin",el).forEach(p=>{const go=()=>opts.onPin&&opts.onPin(p.dataset.id);p.addEventListener("click",go);p.addEventListener("keydown",e=>{if(e.key==="Enter")go()});p.addEventListener("mouseenter",()=>opts.onHover&&opts.onHover(p.dataset.id))})}
/* ================= wiring ================= */
document.addEventListener("click",e=>{const b=e.target.closest("[data-book],[data-open-concierge],[data-open-compare],.cmp[data-id]");if(!b)return;e.preventDefault();e.stopPropagation();
  if(b.matches(".cmp[data-id]"))toggleCmp(b.dataset.id);else if(b.hasAttribute("data-book"))openBooking(b.dataset.book);else if(b.hasAttribute("data-open-concierge"))openConcierge(b.dataset.openConcierge||"");else openCompare()},true);
document.addEventListener("DOMContentLoaded",()=>{applyI18n();
  const cur=$("#cur");if(cur){cur.value=A.cur;cur.onchange=()=>{store.set("marea-cur",cur.value);location.reload()}}
  const lg=$("#lang");if(lg)lg.onclick=()=>{store.set("marea-lang",AR?"en":"ar");location.reload()};
  const fab=document.createElement("button");fab.id="cgfab";fab.setAttribute("data-open-concierge","");fab.setAttribute("aria-label","Open the Marea concierge");fab.innerHTML='<span class="ring"></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 5h16v11H8l-4 4z"/><path d="M8 10h8M8 13h5"/></svg>';document.body.appendChild(fab);
  syncCmp();document.addEventListener("marea:data",syncCmp);
  $$("form[data-enquiry]").forEach(f=>f.addEventListener("submit",async e=>{e.preventDefault();const g=n=>(f.querySelector(`[name=${n}]`)||{}).value||"";const out=f.querySelector(".ok")||f.appendChild(Object.assign(document.createElement("p"),{className:"ok small"}));
    if(!g("name").trim()||!/\S+@\S+\.\S+/.test(g("email"))){out.textContent="Please add your name and a valid email.";out.classList.add("show");return}
    const r=await DB.enquiry({name:g("name").trim(),email:g("email").trim(),phone:g("phone"),message:g("message"),listing_id:f.dataset.listing||null,source:f.dataset.enquiry});
    out.textContent=r.live?`Thank you, ${g("name").split(" ")[0]}. Your message is with a Marea partner, who will reply within one working day.`:"Thank you. Demo mode: your message was kept in this browser because the database is not reachable from this preview.";out.classList.add("show");f.reset()}));
  DB.ping().then(ok=>{document.documentElement.dataset.backend=ok?"live":"demo";const l=$(".legal span");if(l&&!ok)l.insertAdjacentHTML("beforeend",' <em class="demo">Demo mode: database not reachable from this preview.</em>')});
});
window.MAREA_UI={openBooking,openConcierge,openCompare,toggleCmp,t,AR,mapSVG,esc};
})();
