/* Webtomate: saves every contact / booking / newsletter form of this site into Supabase (Webtomate portal > Leads). */
(function () {
  var API = "https://onxlobsdacsazkghurfy.supabase.co/rest/v1/leads";
  var KEY = "sb_publishable_8Gy50040_poSuyyxtJjB4g_-2M5wvFA";
  var me = document.currentScript;
  var SITE = (me && me.getAttribute("data-site")) || location.hostname.replace(/-webtomate\.pages\.dev$/, "");
  var HONEY = /^(company_website|bot-field|website_hp|hp)$/i;

  function cut(s, n) { s = String(s == null ? "" : s).trim(); return s ? s.slice(0, n) : null; }
  function labelOf(el) {
    var l = el.id && document.querySelector('label[for="' + el.id + '"]');
    var t = (l && l.textContent) || el.getAttribute("aria-label") || el.placeholder || el.name || el.id || "field";
    return t.replace(/\s+/g, " ").replace(/[*:]/g, "").trim().slice(0, 60);
  }
  function collect(form) {
    var r = { first: "", last: "", extra: [] };
    if (form.querySelector('input[type=password]')) return null;
    Array.prototype.forEach.call(form.elements, function (el) {
      var type = (el.type || "").toLowerCase(), key = ((el.name || "") + " " + (el.id || "") + " " + (el.placeholder || "") + " " + (el.autocomplete || "")).toLowerCase();
      if (!el.name && !el.id) return;
      if (/^(submit|button|reset|file|image|password|hidden|search)$/.test(type) || HONEY.test(el.name || "")) return;
      if ((type === "checkbox" || type === "radio") && !el.checked) return;
      var v = (el.value || "").trim(); if (!v) return;
      if (type === "email" || /e-?mail/.test(key)) { r.email = r.email || v; return; }
      if (type === "tel" || /phone|mobile|\btel\b|whatsapp/.test(key)) { r.phone = r.phone || v; return; }
      if (/first/.test(key) && /name/.test(key)) { r.first = v; return; }
      if (/(last|sur)/.test(key) && /name/.test(key)) { r.last = v; return; }
      if (/(^|[\s_-])(full_?name|your-?name|name)([\s_-]|$)/.test(key) && !/company|business|clinic|firm|user/.test(key) && !r.name) { r.name = v; return; }
      if (/company|business|clinic|practice|firm/.test(key) && !r.business) { r.business = v; return; }
      if (el.tagName === "TEXTAREA" || /message|comment|note|details|enquiry|inquiry/.test(key)) { r.message = r.message ? r.message + "\n" + v : v; return; }
      r.extra.push(labelOf(el) + ": " + v);
    });
    if (!r.name && (r.first || r.last)) r.name = (r.first + " " + r.last).trim();
    if (!r.email && !r.phone) return null; // not a lead form (search, chat, quiz...)
    return r;
  }
  function save(form) {
    var r = collect(form);
    if (!r) return Promise.resolve({ ok: false, skipped: true });
    var onlyEmail = !r.name && !r.phone && !r.message && !r.extra.length;
    var topic = onlyEmail ? "Newsletter signup" : (form.getAttribute("data-enquiry") || form.getAttribute("name") || form.id || "Contact form");
    var msg = [r.message, r.extra.join("\n")].filter(Boolean).join("\n\n");
    var rec = {
      name: cut(r.name, 200), email: cut(r.email, 200), phone: cut(r.phone, 60), business: cut(r.business, 200),
      industry: null, topic: cut(topic, 200), message: cut(msg, 6000),
      source: cut("demo: " + SITE, 120), page: cut(location.pathname, 300)
    };
    return fetch(API, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json", apikey: KEY, Prefer: "return=minimal" }, body: JSON.stringify(rec) });
  }
  window.wtSaveLead = function (form) { form._wtSaved = Date.now(); return save(form); };
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f || f.tagName !== "FORM" || f.hasAttribute("data-wt-skip")) return;
    if (f.hasAttribute("data-booking")) return; // saved by the site's own script via wtSaveLead
    if (f.noValidate && f.checkValidity && !f.checkValidity()) return;
    var now = Date.now(); if (f._wtSaved && now - f._wtSaved < 4000) return; f._wtSaved = now;
    try { save(f).catch(function () {}); } catch (err) {}
  }, true);
})();
