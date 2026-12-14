/* Webtomate assistant: free, rule-based answers (no paid AI), hands off to WhatsApp/email */
(function () {
  "use strict";
  var box = document.querySelector("[data-bot]"); if (!box) return;
  var fab = box.querySelector(".bot-fab"), panel = box.querySelector(".bot-panel"), log = box.querySelector(".bot-log"), chips = box.querySelector(".bot-chips"), form = box.querySelector(".bot-form"), input = form.querySelector("input");
  var dec = function (s) { var t = document.createElement("textarea"); t.innerHTML = s; return t.value; };
  var pairs = []; try { pairs = JSON.parse(box.querySelector('script[type="application/json"]').textContent).map(function (p) { return [dec(p[0]), dec(p[1])]; }); } catch (e) {}
  var nf = box.querySelector(".bot-nf"), links = box.querySelector(".bot-links");
  var STOP = /^(the|a|an|do|does|is|are|you|your|i|my|we|to|of|and|or|for|in|on|it|can|how|what|which|with|me|be|que|de|la|el|los|las|le|les|des|un|une|est|es|y|et)$/;
  var words = function (s) { return (s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").match(/[a-z0-9$]+/g) || []).filter(function (w) { return w.length > 2 && !STOP.test(w); }); };
  var add = function (txt, who) { var d = document.createElement("div"); d.className = "bm " + who; d.textContent = txt; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };
  var answer = function (q) {
    add(q, "u");
    var qw = words(q), best = null, score = 0;
    pairs.forEach(function (p) { var pw = words(p[0] + " " + p[0] + " " + p[1]), s = 0; qw.forEach(function (w) { pw.forEach(function (x) { if (x === w) s += 2; else if (x.length > 4 && w.length > 4 && (x.indexOf(w.slice(0, 5)) === 0)) s += 1; }); }); if (s > score) { score = s; best = p; } });
    var typing = add("…", "b typing");
    setTimeout(function () {
      typing.remove();
      if (best && score >= 2) add(best[1], "b");
      else { add(nf.textContent, "b"); var l = links.cloneNode(true); l.hidden = false; l.className = "bm b links"; log.appendChild(l); }
      log.scrollTop = log.scrollHeight;
    }, 650);
  };
  pairs.slice(0, 5).forEach(function (p) { var b = document.createElement("button"); b.type = "button"; b.textContent = p[0]; b.addEventListener("click", function () { answer(p[0]); }); chips.appendChild(b); });
  var open = function (v) { panel.hidden = !v; fab.setAttribute("aria-expanded", v ? "true" : "false"); box.classList.toggle("open", v); if (v) setTimeout(function () { input.focus(); }, 50); };
  fab.addEventListener("click", function () { open(panel.hidden); });
  box.querySelector(".bot-x").addEventListener("click", function () { open(false); fab.focus(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) open(false); });
  form.addEventListener("submit", function (e) { e.preventDefault(); var q = input.value.trim(); if (!q) return; input.value = ""; answer(q); });
})();
