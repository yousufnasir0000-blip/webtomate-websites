/* Shared portal helpers. The publishable key is safe to show in the browser:
   every table is protected by row-level security in Supabase. */
window.WT = (() => {
  const SUPABASE_URL = "https://onxlobsdacsazkghurfy.supabase.co";
  const SUPABASE_KEY = "sb_publishable_8Gy50040_poSuyyxtJjB4g_-2M5wvFA";
  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true } });

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => "$" + Math.round(+n || 0).toLocaleString("en-US");
  const date = (d) => (d ? new Date(d + (String(d).length === 10 ? "T00:00:00" : "")).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—");
  const month = (d) => (d ? new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "—");
  const label = (s) => String(s ?? "").replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  const tone = { active: "good", live: "good", paid: "good", won: "good", new: "info", onboarding: "info", build: "info", design: "info", testing: "warn", due: "warn", contacted: "warn", call_booked: "warn", proposal: "warn", planning: "", paused: "", ended: "", overdue: "bad", lost: "bad", cancelled: "" };
  const badge = (s) => `<span class="badge ${tone[s] || ""}">${esc(label(s))}</span>`;

  function toast(text) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = text; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2600);
  }

  async function profile() {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) return null;
    const { data } = await sb.from("profiles").select("*").eq("id", session.user.id).maybeSingle();
    return data ? { ...data, user: session.user } : { role: "pending", email: session.user.email, user: session.user };
  }

  async function guard(role) {
    const p = await profile();
    if (!p) { location.replace("index.html"); return null; }
    if (role === "admin" && p.role !== "admin") { location.replace(p.role === "client" ? "client.html" : "index.html?pending=1"); return null; }
    if (role === "client" && p.role !== "client") { location.replace(p.role === "admin" ? "admin.html" : "index.html?pending=1"); return null; }
    return p;
  }

  async function logout() { await sb.auth.signOut(); location.replace("index.html"); }

  // mode memory shared with the main site
  try { const m = localStorage.getItem("wt-mode"); document.documentElement.setAttribute("data-mode", m || "dark"); const a = localStorage.getItem("wt-accent"); if (a) document.documentElement.setAttribute("data-accent", a); } catch (e) { document.documentElement.setAttribute("data-mode", "dark"); }
  function toggleMode() {
    const r = document.documentElement, n = r.getAttribute("data-mode") === "light" ? "dark" : "light";
    r.setAttribute("data-mode", n); try { localStorage.setItem("wt-mode", n); } catch (e) {}
  }

  return { sb, esc, money, date, month, label, badge, toast, profile, guard, logout, toggleMode };
})();
