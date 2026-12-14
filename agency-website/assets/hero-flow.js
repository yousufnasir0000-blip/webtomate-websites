/* Webtomate hero v14 — "Workflow → Agent" scroll film.
   Floating n8n-style app nodes → assemble into one big workflow → the workflow runs (packets + green checks)
   → the same nodes rebuild themselves into an AI agent that talks. Vanilla JS + GSAP ScrollTrigger, no WebGL. */
(function () {
  "use strict";
  var W = window, d = document, root = d.documentElement;
  var host = d.querySelector(".hf");
  if (!host) return;
  var hx = host.closest(".hx"), isAgent = host.hasAttribute("data-agent");
  var lay = isAgent && !host.hasAttribute("data-hero");
  var calm = W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var g = W.gsap, ST = W.ScrollTrigger;
  var lang = (root.lang || "en").slice(0, 2);

  /* ---------------- text (EN / ES / FR) ---------------- */
  var TX = {
    en: { n: ["Missed call", "Website form", "WhatsApp", "Instagram DM", "Facebook lead", "Email inbox", "Every morning", "Merge inputs", "AI Agent", "Chat model", "Memory", "Knowledge base", "Urgent?", "Wait 2 days", "Book appointment", "Create lead", "Confirm email", "Follow-up SMS", "Ask for review", "Alert the team", "Payment link", "Log to sheet"],
      s: ["Trigger", "Trigger", "Trigger", "Trigger", "Lead ads", "Trigger", "Schedule", "Core", "Tools agent", "LLM", "Context", "Vector store", "IF", "Wait", "Google Calendar", "CRM", "Gmail", "Twilio", "Google", "Slack", "Stripe", "Google Sheets"],
      k: ["01 · Connect", "02 · Automate", "03 · Your AI agent"],
      c: ["Every app your business runs on…", "…wired into one workflow that runs itself…", "…that becomes an AI agent, working for you 24/7."],
      say: "Hi, I’m your AI receptionist. I just answered Sarah’s missed call and booked her for Thu 10:00 am.",
      tag: "Webtomate Agent", on: "online", hi: "Hi, I’m ", done: "done", ak: ["01 · Trigger", "02 · The workflow", "03 · Goes live"], ac: "…and becomes {n}, working for you 24/7.",
      ch: [["Call answered", "1 ring"], ["Booked", "Thu 10:00 am"], ["5-star review", "sent to Google"], ["Lead replied", "in 30 sec"]] },
    es: { n: ["Llamada perdida", "Formulario web", "WhatsApp", "DM de Instagram", "Lead de Facebook", "Bandeja de entrada", "Cada mañana", "Unir entradas", "Agente IA", "Modelo de chat", "Memoria", "Base de conocimiento", "¿Urgente?", "Esperar 2 días", "Reservar cita", "Crear lead", "Email de confirmación", "SMS de seguimiento", "Pedir reseña", "Avisar al equipo", "Enlace de pago", "Guardar en hoja"],
      s: ["Disparador", "Disparador", "Disparador", "Disparador", "Lead ads", "Disparador", "Programado", "Core", "Agente con herramientas", "LLM", "Contexto", "Vector store", "SI", "Espera", "Google Calendar", "CRM", "Gmail", "Twilio", "Google", "Slack", "Stripe", "Google Sheets"],
      k: ["01 · Conectar", "02 · Automatizar", "03 · Tu agente IA"],
      c: ["Cada app con la que funciona tu negocio…", "…conectada en un flujo que trabaja solo…", "…que se vuelve un agente IA que trabaja 24/7."],
      say: "Hola, soy tu recepcionista IA. Acabo de atender la llamada perdida de Sarah y la reservé para el jue. a las 10:00.",
      tag: "Agente Webtomate", on: "en línea", hi: "Hola, soy ", done: "hecho", ak: ["01 · Disparador", "02 · El flujo", "03 · En vivo"], ac: "…y se convierte en {n}, trabajando 24/7.",
      ch: [["Llamada atendida", "1 tono"], ["Reservada", "jue. 10:00"], ["Reseña 5★", "enviada a Google"], ["Lead respondido", "en 30 s"]] },
    fr: { n: ["Appel manqué", "Formulaire du site", "WhatsApp", "DM Instagram", "Lead Facebook", "Boîte mail", "Chaque matin", "Fusionner", "Agent IA", "Modèle de chat", "Mémoire", "Base de connaissances", "Urgent ?", "Attendre 2 jours", "Prendre RDV", "Créer le lead", "E-mail de confirmation", "SMS de relance", "Demander un avis", "Alerter l’équipe", "Lien de paiement", "Noter dans le tableur"],
      s: ["Déclencheur", "Déclencheur", "Déclencheur", "Déclencheur", "Lead ads", "Déclencheur", "Planifié", "Core", "Agent outillé", "LLM", "Contexte", "Vector store", "SI", "Attente", "Google Agenda", "CRM", "Gmail", "Twilio", "Google", "Slack", "Stripe", "Google Sheets"],
      k: ["01 · Connecter", "02 · Automatiser", "03 · Votre agent IA"],
      c: ["Chaque outil de votre entreprise…", "…relié dans un workflow qui tourne tout seul…", "…qui devient un agent IA, actif 24h/24."],
      say: "Bonjour, je suis votre réceptionniste IA. Je viens de répondre à l’appel manqué de Sarah et de la réserver jeudi à 10 h.",
      tag: "Agent Webtomate", on: "en ligne", hi: "Bonjour, je suis ", done: "fait", ak: ["01 · Déclencheur", "02 · Le workflow", "03 · En ligne"], ac: "…et devient {n}, au travail 24h/24.",
      ch: [["Appel décroché", "1 sonnerie"], ["Réservé", "jeu. 10 h"], ["Avis 5★", "envoyé sur Google"], ["Lead relancé", "en 30 s"]] }
  };
  var L = JSON.parse(JSON.stringify(TX[lang] || TX.en));
  /* agent pages: the film uses this agent's own name and steps (read from the page's console) */
  if (isAgent) {
    var steps = [].map.call(d.querySelectorAll(".cflow .cn"), function (li) { var b = li.querySelector("b"), sp = li.querySelector("span"); return [b ? b.textContent : "", sp ? sp.textContent : ""]; });
    var h1 = d.querySelector("h1"), nm = (h1 ? h1.textContent : "AI Agent").split(" — ")[0].trim();
    [0, 12, 14, 15, 16, 18].forEach(function (ni, k) { if (steps[k]) L.n[ni] = steps[k][0]; });
    L.n[8] = nm; L.k = L.ak;
    L.c = [(steps[0] ? steps[0][0] : "") + "…", L.c[1], L.ac.replace("{n}", nm)];
    L.say = L.hi + nm + ". " + (steps.length ? steps[steps.length - 1][1] : "");
    L.tag = nm;
    L.ch = steps.slice(0, 4).map(function (x) { return [x[0], "✓ " + L.done]; });
  }

  /* page-specific labels (agents library, industries, agent features) */
  try { var X = JSON.parse(host.getAttribute("data-x") || "null"); if (X) { var k;
    if (X.n) for (k in X.n) L.n[+k] = X.n[k];
    if (X.s) for (k in X.s) L.s[+k] = X.s[k];
    ["k", "c", "say", "tag", "ch"].forEach(function (f) { if (X[f]) L[f] = X[f]; }); } } catch (er) {}

  /* ---------------- icons (simple generic line icons) ---------------- */
  var P = {
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/><path d="M15 3l6 6M21 3l-6 6"/>',
    form: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    chat: '<path d="M4 20l1.4-4A8 8 0 1 1 8 18.6z"/><path d="M9 10.5c.5 2 2 3.5 4 4l1-1.2 2 .8"/>',
    cam: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6"/>',
    merge: '<path d="M6 4v4a6 6 0 0 0 6 6h6M6 20v-4a6 6 0 0 1 6-6"/><path d="M15 11l3 3-3 3"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/>',
    branch: '<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="9" r="2"/><path d="M6 8v8M6 14c0-3 4-5 10-5"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M9 15l2 2 4-4"/>',
    user: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0M17 8v6M14 11h6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    ad: '<path d="M3 10v4h3l6 4V6L6 10z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
    inbox: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1.5 2.5h5L16 13h5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    hour: '<path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
    grid: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>'
  };
  /* id, icon, colour, level (execution order), kind */
  var NODES = [
    ["phone", "#ff6d5a", 0], ["form", "#8b5cf6", 0], ["chat", "#25d366", 0], ["cam", "#e1306c", 0], ["ad", "#1877f2", 0], ["inbox", "#0ea5e9", 0],
    ["clock", "#a3a3a3", 0], ["merge", "#94a3b8", 1], ["spark", "#5b86ff", 2, "big"], ["brain", "#10a37f", 2, "sub"], ["chip", "#f59e0b", 2, "sub"], ["book", "#06b6d4", 2, "sub"],
    ["branch", "#94a3b8", 3], ["hour", "#a78bfa", 4], ["cal", "#4285f4", 4], ["user", "#ff7a59", 4], ["mail", "#ea4335", 4], ["send", "#f22f46", 5],
    ["star", "#fbbc05", 4], ["bell", "#e01e5a", 4], ["card", "#635bff", 4], ["grid", "#0f9d58", 4]
  ];
  var MAXL = 5;
  /* workflow layout (landscape stage 1200×700) */
  var FLOW = [[110, 85], [110, 195], [110, 305], [110, 415], [110, 525], [110, 635], [335, 150], [335, 365], [565, 330], [445, 555], [565, 575], [685, 555], [800, 365], [845, 580],
    [1060, 55], [1060, 140], [1060, 225], [1060, 650], [1060, 310], [1060, 395], [1060, 480], [1060, 565]];
  var FEDGE = [[0, 7], [1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 8], [7, 8], [9, 8], [10, 8], [11, 8], [8, 12], [12, 14], [12, 15], [12, 16], [12, 18], [12, 19], [12, 20], [12, 21], [12, 13], [13, 17]];
  /* agent (robot head): antenna = AI Agent, eyes = chat model + memory, smile = WhatsApp, email, SMS, wait */
  var AG = [];
  AG[8] = [600, 70]; AG[6] = [600, 140];
  AG[1] = [490, 205]; AG[7] = [600, 205]; AG[14] = [710, 205];
  AG[0] = [425, 285]; AG[3] = [425, 400]; AG[15] = [775, 285]; AG[18] = [775, 400];
  AG[11] = [490, 490]; AG[12] = [600, 490]; AG[19] = [710, 490];
  AG[4] = [360, 342]; AG[20] = [840, 342];
  AG[9] = [532, 300]; AG[10] = [668, 300]; AG[5] = [600, 352];
  AG[2] = [515, 395]; AG[16] = [570, 422]; AG[17] = [630, 422]; AG[13] = [685, 395];
  AG[21] = [600, 562];
  AG.forEach(function (p, i) { AG[i] = [600 + (p[0] - 600) * 1.15, 372 + (p[1] - 340) * 1.15]; });
  var AEDGE = [[1, 7], [7, 14], [14, 15], [15, 18], [18, 19], [19, 12], [12, 11], [11, 3], [3, 0], [0, 1], [8, 6], [6, 7], [4, 0], [4, 3], [20, 15], [20, 18], [2, 16], [16, 17], [17, 13], [12, 21]];
  var N = NODES.length;

  /* ---------------- build DOM ---------------- */
  var NS = "http://www.w3.org/2000/svg";
  host.innerHTML = '<div class="hf-cap" aria-hidden="true"></div><div class="hf-stage"><svg class="hf-wires" viewBox="0 0 1200 700" preserveAspectRatio="none"><defs><radialGradient id="hfPlate" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="var(--teal)" stop-opacity=".22"/><stop offset="1" stop-color="var(--teal)" stop-opacity="0"/></radialGradient></defs><rect class="hf-plate" x="368" y="190" width="464" height="398" rx="84"/><path class="hf-body" d="M330 760 C330 690 440 662 600 662 C760 662 870 690 870 760"/><g class="hf-fl"></g><g class="hf-ag"></g><g class="hf-pk"></g></svg><div class="hf-nodes"></div><div class="hf-say"><p></p></div><div class="hf-tag"><i></i><b></b><span></span></div><div class="hf-chips"></div></div>';
  var stage = host.querySelector(".hf-stage"), capBox = host.querySelector(".hf-cap"), nodesBox = host.querySelector(".hf-nodes");
  var gF = host.querySelector(".hf-fl"), gA = host.querySelector(".hf-ag"), gP = host.querySelector(".hf-pk");
  var plate = host.querySelector(".hf-plate"), body = host.querySelector(".hf-body");
  var say = host.querySelector(".hf-say"), sayP = say.querySelector("p"), tag = host.querySelector(".hf-tag"), chipsBox = host.querySelector(".hf-chips");
  tag.querySelector("b").textContent = L.tag; tag.querySelector("span").textContent = L.on;
  capBox.innerHTML = L.c.map(function (c, i) { return '<p><em>' + L.k[i] + '</em>' + c + '</p>'; }).join("");
  var caps = capBox.querySelectorAll("p");
  chipsBox.innerHTML = L.ch.map(function (c, i) { return '<div class="hf-chip q' + i + '"><i></i><b>' + c[0] + '</b> ' + c[1] + '</div>'; }).join("");
  var chips = chipsBox.querySelectorAll(".hf-chip");

  var els = [], wF = [], wA = [], pk = [];
  NODES.forEach(function (n, i) {
    var el = d.createElement("div");
    el.className = "hn" + (n[3] ? " " + n[3] : "");
    el.style.setProperty("--c", n[1]);
    el.innerHTML = '<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + P[n[0]] + '</svg></span><span class="tx"><b>' + L.n[i] + '</b><small>' + L.s[i] + '</small></span><i class="ok"></i>' + (n[3] === "big" ? '<span class="ports"><u></u><u></u><u></u></span>' : "");
    nodesBox.appendChild(el); els.push(el);
  });
  var mk = function (parent, cls) { var p = d.createElementNS(NS, "path"); p.setAttribute("class", cls); p.setAttribute("pathLength", "1"); parent.appendChild(p); return p; };
  FEDGE.forEach(function (e) { wF.push(mk(gF, "w" + (NODES[e[0]][3] === "sub" ? " dash" : ""))); var c = d.createElementNS(NS, "circle"); c.setAttribute("r", "5"); c.setAttribute("class", "pk"); gP.appendChild(c); pk.push(c); });
  AEDGE.forEach(function () { wA.push(mk(gA, "w a")); });
  /* circuit sparks that run around the agent's face */
  var sparks = [0, 1, 2].map(function () { var c = d.createElementNS(NS, "circle"); c.setAttribute("r", "4"); c.setAttribute("class", "pk sp"); gP.appendChild(c); return c; });

  /* ---------------- layout / responsive ---------------- */
  var portrait = false, SW = 1200, SH = 700, fit = { s: 1, x: 0, y: 0 };
  var rnd = function (a) { var x = Math.sin(a * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  var SC = [], flowP = [], agP = [], ORD = [9, 2, 14, 6, 0, 11, 5, 15, 3, 12, 7, 1, 13, 8, 10, 4, 21, 17, 19, 16, 20, 18];
  var layout = function () {
    portrait = W.innerWidth < 900;
    SW = portrait ? 700 : 1200; SH = portrait ? 1200 : 700;
    stage.style.width = SW + "px"; stage.style.height = SH + "px";
    host.querySelector(".hf-wires").setAttribute("viewBox", "0 0 " + SW + " " + SH);
    host.classList.toggle("pt", portrait);
    for (var i = 0; i < N; i++) {
      var f = FLOW[i], a = AG[i];
      flowP[i] = portrait ? [f[1], f[0] * 0.92 + 40] : [f[0], f[1]];
      agP[i] = portrait ? [a[0] - 250, a[1] + 200] : [a[0], a[1]];
      /* scattered: right half on desktop, around the edges on phones */
      if (portrait) { var side = i % 2; SC[i] = [side ? 520 + rnd(i) * 150 : 30 + rnd(i) * 150, 80 + rnd(i + 9) * 1050]; }
      else { var o = ORD[i], cx = o % 4, cy = Math.floor(o / 4); SC[i] = lay ? [140 + cx * 300 + (cy % 2) * 120 + (rnd(i) - .5) * 40, 70 + cy * 112 + (rnd(i + 9) - .5) * 30] : [735 + cx * 130 + (cy % 2) * 48 + (rnd(i) - .5) * 24, 45 + cy * 118 + (rnd(i + 9) - .5) * 30]; }
      SC[i][2] = (rnd(i + 3) - .5) * 26;   // rotation
      SC[i][3] = rnd(i + 5) * 6.28;         // drift phase
    }
    var pl = portrait ? { x: 118, y: 390 } : { x: 368, y: 190 };
    plate.setAttribute("x", pl.x); plate.setAttribute("y", pl.y);
    body.setAttribute("transform", portrait ? "translate(-250 200)" : "");
    var r = hx.getBoundingClientRect(), vw = r.width, vh = W.innerHeight;
    var top = portrait ? 150 : 170, bot = portrait ? 24 : 26;
    var s = Math.min(vw * (portrait ? .98 : .94) / SW, (vh - top - bot) / SH);
    fit = { s: s, x: (vw - SW * s) / 2, y: top + (vh - top - bot - SH * s) / 2 };
    stage.style.transform = "translate(" + fit.x + "px," + fit.y + "px) scale(" + s + ")";
    measure();
  };
  var half = [];
  var measure = function () { for (var i = 0; i < N; i++) half[i] = [els[i].offsetWidth / 2, els[i].offsetHeight / 2]; };

  /* ---------------- state + render ---------------- */
  var S = { m1: 0, run: 0, m2: 0, talk: 0, intro: 0 };
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var mode = "", t0 = performance.now(), tiltX = 0, tiltY = 0, mx = 0, my = 0, pos = [];
  var setMode = function (m) {
    if (m === mode) return; mode = m;
    host.classList.toggle("mini", m === "agent" || portrait);
    host.classList.toggle("agent", m === "agent");
    setTimeout(measure, 460); measure();
  };
  var wirePath = function (a, b, sub) {
    var A = pos[a], B = pos[b], ha = half[a] || [60, 28], hb = half[b] || [60, 28];
    if (sub) { // sub-node → agent: comes up from below (or from the side on phones)
      if (portrait) { var x1 = A[0] - ha[0], x2 = B[0] + hb[0]; return "M" + x1 + " " + A[1] + "C" + (x1 - 50) + " " + A[1] + " " + (x2 + 50) + " " + B[1] + " " + x2 + " " + B[1]; }
      var y1 = A[1] - ha[1], y2 = B[1] + hb[1]; return "M" + A[0] + " " + y1 + "C" + A[0] + " " + (y1 - 50) + " " + B[0] + " " + (y2 + 50) + " " + B[0] + " " + y2;
    }
    if (portrait) { var ya = A[1] + ha[1], yb = B[1] - hb[1], k = Math.max(40, (yb - ya) * .5); return "M" + A[0] + " " + ya + "C" + A[0] + " " + (ya + k) + " " + B[0] + " " + (yb - k) + " " + B[0] + " " + yb; }
    var xa = A[0] + ha[0], xb = B[0] - hb[0], kk = Math.max(40, (xb - xa) * .5);
    return "M" + xa + " " + A[1] + "C" + (xa + kk) + " " + A[1] + " " + (xb - kk) + " " + B[1] + " " + xb + " " + B[1];
  };
  var lastSay = -1, ring = [1, 7, 14, 15, 18, 19, 12, 11, 3, 0];

  var render = function (now) {
    var t = (now - t0) / 1000;
    tiltX += (my - tiltX) * .06; tiltY += (mx - tiltY) * .06;
    nodesBox.parentNode.style.setProperty("--rx", (-tiltX * 5).toFixed(2) + "deg");
    nodesBox.parentNode.style.setProperty("--ry", (tiltY * 7).toFixed(2) + "deg");
    var m1 = S.m1, m2 = S.m2, r5 = S.run * (MAXL + 1.2);
    setMode(m2 > .32 ? "agent" : m1 > .05 ? "flow" : "scatter");
    for (var i = 0; i < N; i++) {
      var lv = NODES[i][2], sc = SC[i];
      var a = ease(clamp((m1 - lv * .07) / .62));                       // assemble, left→right
      var b = ease(clamp((m2 - rnd(i + 17) * .3) / .7));                // morph into the agent, staggered
      var dr = (1 - a) * 1 + b * .25;                                    // drift amount
      var sx = sc[0] + Math.sin(t * .7 + sc[3]) * 14 * dr, sy = sc[1] + Math.cos(t * .55 + sc[3]) * 12 * dr;
      /* intro: nodes fly in from far away */
      var ii = ease(clamp(S.intro * 1.3 - rnd(i + 2) * .3));
      sx += (1 - ii) * (sc[0] - SW / 2) * 1.4; sy += (1 - ii) * (sc[1] - SH / 2) * 1.4;
      var F = flowP[i], G = agP[i];
      var x = sx + (F[0] - sx) * a, y = sy + (F[1] - sy) * a;
      y -= Math.sin(a * Math.PI) * 60 * (i % 2 ? 1 : -1);                // curved flight
      x += (G[0] - x) * b; y += (G[1] - y) * b;
      y -= Math.sin(b * Math.PI) * 40;
      if (b > .99) { y += Math.sin(t * 1.6) * 5; }                       // agent breathing
      pos[i] = [x, y];
      var rot = sc[2] * (1 - a) * (1 - b), scl = (.82 + .18 * a) * (.55 + .45 * ii);
      var el = els[i];
      el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) translate(-50%,-50%) rotate(" + rot.toFixed(1) + "deg) scale(" + scl.toFixed(3) + ")";
      el.style.opacity = (.25 + .75 * ii) * (m1 < .05 && !portrait ? 1 : 1) * (portrait && m1 < .05 ? .55 : 1);
      /* execution state */
      var run = r5 >= lv && r5 < lv + .6 && m2 < .3, ok = r5 >= lv + .6 && m2 < .3;
      el.classList.toggle("run", run); el.classList.toggle("done", ok);
      el.classList.toggle("eye", b > .7 && (i === 9 || i === 10));
      el.classList.toggle("ant", b > .7 && i === 8);
    }
    /* workflow wires */
    var fA = 1 - clamp(m2 / .3);
    for (var e = 0; e < FEDGE.length; e++) {
      var s = FEDGE[e][0], tt = FEDGE[e][1], sub = NODES[s][3] === "sub";
      var lv2 = NODES[s][2], dA = ease(clamp((m1 - lv2 * .07 - .45) / .4));
      var p = wF[e]; if (NODES[tt][2] - lv2 > 1) lv2 = NODES[tt][2] - 1;
      p.setAttribute("d", wirePath(s, tt, sub));
      p.style.strokeDashoffset = sub ? 0 : (1 - dA);
      p.style.opacity = (sub ? dA : 1) * fA * (dA > 0 ? 1 : 0);
      var hot = r5 >= lv2 + .6 && m2 < .3; p.classList.toggle("hot", hot);
      var q = clamp((r5 - lv2 - .6) / .45), c = pk[e];
      if (q > 0 && q < 1 && m2 < .3 && !sub) { var L2 = p.getTotalLength(), pt = p.getPointAtLength(q * L2); c.setAttribute("cx", pt.x); c.setAttribute("cy", pt.y); c.style.opacity = 1; }
      else c.style.opacity = 0;
    }
    /* agent wires + face */
    var aA = clamp((m2 - .55) / .4);
    for (var j = 0; j < AEDGE.length; j++) {
      var A = pos[AEDGE[j][0]], B = pos[AEDGE[j][1]], w = wA[j];
      w.setAttribute("d", "M" + A[0] + " " + A[1] + "L" + B[0] + " " + B[1]);
      w.style.strokeDashoffset = 1 - ease(clamp(aA * 1.4 - j * .03));
      w.style.opacity = aA > 0 ? 1 : 0;
    }
    plate.style.opacity = aA; body.style.opacity = aA * .9;
    body.style.strokeDashoffset = 1 - aA;
    for (var k = 0; k < sparks.length; k++) {
      if (aA < 1) { sparks[k].style.opacity = 0; continue; }
      var u = ((t * .12 + k / 3) % 1) * ring.length, i0 = Math.floor(u), f = u - i0, P0 = pos[ring[i0]], P1 = pos[ring[(i0 + 1) % ring.length]];
      sparks[k].setAttribute("cx", P0[0] + (P1[0] - P0[0]) * f); sparks[k].setAttribute("cy", P0[1] + (P1[1] - P0[1]) * f); sparks[k].style.opacity = 1;
    }
    /* speech bubble + chips */
    var tk = S.talk;
    say.style.opacity = clamp(tk * 5); say.style.transform = "translateY(" + (1 - clamp(tk * 5)) * 20 + "px)";
    var n = Math.round(L.say.length * clamp((tk - .1) / .6));
    if (n !== lastSay) { lastSay = n; sayP.textContent = L.say.slice(0, n); say.classList.toggle("typing", n < L.say.length); }
    tag.style.opacity = aA;
    for (var c2 = 0; c2 < chips.length; c2++) { var o = clamp((tk - .55 - c2 * .1) / .12); chips[c2].style.opacity = o; chips[c2].style.transform = "scale(" + (.6 + .4 * o) + ")"; }
  };

  /* render loop runs only while the hero is on screen */
  var vis = true, raf = 0;
  var loop = function (now) { render(now); raf = vis ? requestAnimationFrame(loop) : 0; };
  new IntersectionObserver(function (en) { vis = en[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(loop); }).observe(hx);
  d.addEventListener("pointermove", function (e) { mx = e.clientX / W.innerWidth - .5; my = e.clientY / W.innerHeight - .5; }, { passive: true });
  layout();
  var rt; W.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { layout(); if (ST) ST.refresh(); }, 150); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(measure);

  /* no GSAP or reduced motion: show the finished workflow, still and readable */
  if (calm || !g || !ST) { S.intro = 1; S.m1 = 1; S.run = 1; hx.classList.add("hf-still"); raf = requestAnimationFrame(loop); return; }

  g.registerPlugin(ST);
  hx.classList.add("hf-on");
  raf = requestAnimationFrame(loop);
  var desk = !portrait, q = function (sel) { return hx.querySelectorAll(sel); };
  var side = hx.querySelector(".hx-side");
  if (lay) g.to(S, { intro: 1, duration: 2.4, ease: "expo.out", scrollTrigger: { trigger: hx, start: "top 85%", once: true } });
  else if (side) { g.set(host, { opacity: 0 }); }
  if (!lay && !side) g.to(S, { intro: 1, duration: 2.6, ease: "expo.out", delay: root.classList.contains("first") ? 1.5 : .15 });
  var tl = g.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: hx, start: "top top", end: desk ? "+=560%" : (side ? "+=480%" : "+=240%"), scrub: 1.2, pin: true, anticipatePin: 1, invalidateOnRefresh: true } });
  if (q("h1 .sw").length) tl.to(q("h1 .sw"), { yPercent: function () { return -80 - Math.random() * 160; }, xPercent: function () { return (Math.random() - .5) * 90; }, rotate: function () { return (Math.random() - .5) * 40; }, opacity: 0, stagger: .012, ease: "power2.in", duration: .9 }, 0);
  if (q(".lede, .ctas, .proof, .hx-k, .crumbs, .facts").length) tl.fromTo(q(".lede, .ctas, .proof, .hx-k, .crumbs, .facts"), { y: 0, opacity: 1 }, { y: -80, opacity: 0, stagger: .05, duration: .7, immediateRender: false }, 0);
  if (q(".scrollcue").length) tl.to(q(".scrollcue"), { opacity: 0, duration: .2 }, 0);
  if (side) tl.to(side, { x: 120, opacity: 0, duration: .6, ease: "power2.in" }, 0).to(host, { opacity: 1, duration: .5 }, .2).to(S, { intro: 1, duration: 1.2, ease: "power2.out" }, .2);
  var c0 = lay ? 0 : 1.2;
  tl.to(S, { m1: 1, duration: 3 }, .4)
    .fromTo(caps[0], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .45 }, c0)
    .to(caps[0], { opacity: 0, y: -40, duration: .35 }, 3.5)
    .to(S, { run: 1, duration: 3.4 }, 3.6)
    .fromTo(caps[1], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .45 }, 3.8)
    .to(caps[1], { opacity: 0, y: -40, duration: .35 }, 7)
    .to(S, { m2: 1, duration: 2.8, ease: "power1.inOut" }, 7.3)
    .fromTo(caps[2], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .45 }, 8.4)
    .to(S, { talk: 1, duration: 3 }, 10.2)
    .to({}, { duration: 1.2 }, 13.2);
  /* mobile agent pages: let the live console scroll fully into view first, then start the film */
  if (!desk && side) {
    hx.classList.add("hf-mside");
    var wr = hx.querySelector(".wrap"), lead = 1.6;
    tl.shiftChildren(lead, true);
    tl.to(wr, { y: function () { return -Math.max(0, side.getBoundingClientRect().bottom - hx.getBoundingClientRect().top - hx.clientHeight + 28); }, duration: lead, ease: "none" }, 0);
  }
})();
