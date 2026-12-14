/* Webtomate admin panel */
{
  const { sb, esc, money, date, month, label, badge, toast } = WT;
  const main = document.getElementById("main");
  const dlg = document.getElementById("dlg");
  const dform = document.getElementById("dform");
  let clients = [];

  const INDUSTRIES = ["Dental", "Med spa", "Cosmetic surgery", "Law firm", "Real estate", "Home services", "Other"];
  const ST = {
    leads: ["new", "contacted", "call_booked", "proposal", "won", "lost"],
    clients: ["onboarding", "active", "paused", "ended"],
    projects: ["planning", "design", "build", "testing", "live", "paused"],
    payments: ["due", "paid", "overdue", "cancelled"],
  };

  const F = {
    leads: [
      { k: "name", l: "Name" }, { k: "email", l: "Email", t: "email" }, { k: "phone", l: "Phone", t: "tel" },
      { k: "business", l: "Business" }, { k: "industry", l: "Industry", t: "select", o: INDUSTRIES },
      { k: "topic", l: "Interested in" }, { k: "status", l: "Status", t: "select", o: ST.leads },
      { k: "message", l: "Message", t: "textarea" }, { k: "notes", l: "Your notes", t: "textarea" },
    ],
    clients: [
      { k: "business_name", l: "Business name", req: 1 }, { k: "contact_name", l: "Contact person" },
      { k: "email", l: "Email (used for their portal login)", t: "email" }, { k: "phone", l: "Phone", t: "tel" },
      { k: "industry", l: "Industry", t: "select", o: INDUSTRIES }, { k: "country", l: "Country", t: "select", o: ["United States", "United Kingdom", "Canada", "Other"] },
      { k: "website", l: "Website" }, { k: "package", l: "Package", t: "select", o: ["Essential", "Growth", "Premium", "Custom", "Single module"] },
      { k: "setup_fee", l: "Setup fee ($)", t: "number" }, { k: "monthly_fee", l: "Monthly fee ($)", t: "number" },
      { k: "status", l: "Status", t: "select", o: ST.clients }, { k: "start_date", l: "Start date", t: "date" },
      { k: "notes", l: "Notes", t: "textarea" },
    ],
    projects: [
      { k: "client_id", l: "Client", t: "client", req: 1 }, { k: "name", l: "Project name", req: 1 },
      { k: "type", l: "Type", t: "select", o: ["website", "ai_receptionist", "automation", "other"] },
      { k: "status", l: "Status", t: "select", o: ST.projects }, { k: "start_date", l: "Start date", t: "date" },
      { k: "due_date", l: "Due date", t: "date" }, { k: "live_url", l: "Live link" }, { k: "notes", l: "Notes", t: "textarea" },
    ],
    payments: [
      { k: "client_id", l: "Client", t: "client", req: 1 }, { k: "amount", l: "Amount ($)", t: "number", req: 1 },
      { k: "kind", l: "Type", t: "select", o: ["setup", "monthly", "other"] }, { k: "status", l: "Status", t: "select", o: ST.payments },
      { k: "due_date", l: "Due date", t: "date" }, { k: "paid_date", l: "Paid date", t: "date" }, { k: "note", l: "Note" },
    ],
    monthly_reports: [
      { k: "client_id", l: "Client", t: "client", req: 1 }, { k: "month", l: "Month", t: "month", req: 1 },
      { k: "calls_answered", l: "Calls answered", t: "number" }, { k: "chats_handled", l: "Chats handled", t: "number" },
      { k: "new_leads", l: "New leads", t: "number" }, { k: "bookings", l: "Appointments booked", t: "number" },
      { k: "reviews", l: "New reviews", t: "number" }, { k: "no_shows_saved", l: "No-shows saved / slots refilled", t: "number" },
      { k: "revenue_estimate", l: "Estimated revenue ($)", t: "number" },
      { k: "summary", l: "Summary for the client", t: "textarea" }, { k: "next_steps", l: "Next month's plan", t: "textarea" },
      { k: "published", l: "Show this report to the client", t: "checkbox" },
    ],
  };

  const cname = (id) => (clients.find((c) => c.id === id) || {}).business_name || "—";
  const loadClients = async () => { const { data } = await sb.from("clients").select("*").order("business_name"); clients = data || []; };
  const fail = (error) => { if (error) { toast("Error: " + error.message); return true; } return false; };

  /* ---------- generic form dialog ---------- */
  function field(f, v) {
    const id = "f_" + f.k, req = f.req ? " required" : "";
    if (f.t === "textarea") return `<label>${f.l}<textarea id="${id}" name="${f.k}"${req}>${esc(v)}</textarea></label>`;
    if (f.t === "checkbox") return `<label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="${id}" name="${f.k}" style="width:20px;min-height:0"${v ? " checked" : ""}> ${f.l}</label>`;
    if (f.t === "select" || f.t === "client") {
      const opts = f.t === "client" ? clients.map((c) => [c.id, c.business_name]) : f.o.map((o) => [o, label(o)]);
      return `<label>${f.l}<select id="${id}" name="${f.k}"${req}><option value="">—</option>${opts.map(([a, b]) => `<option value="${esc(a)}"${a === v ? " selected" : ""}>${esc(b)}</option>`).join("")}</select></label>`;
    }
    const val = f.t === "month" && v ? String(v).slice(0, 7) : v ?? "";
    return `<label>${f.l}<input id="${id}" name="${f.k}" type="${f.t || "text"}"${f.t === "number" ? ' step="any"' : ""} value="${esc(val)}"${req}></label>`;
  }

  function openForm(table, row, title, after, extra = "") {
    const fs = F[table];
    dform.innerHTML = `<h2>${esc(title)}</h2><div class="fields">${fs.map((f) => field(f, row?.[f.k])).join("")}</div>${extra}
      <div class="frow">${row?.id ? '<button type="button" class="btn ghost sm" id="del">Delete</button>' : ""}<button type="button" class="btn ghost sm" id="cancel">Cancel</button><button type="submit" class="btn primary sm">Save</button></div>`;
    dlg.showModal();
    dform.querySelector("#cancel").onclick = () => dlg.close();
    const del = dform.querySelector("#del");
    if (del) del.onclick = async () => {
      if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = "Click again to delete"; return; }
      const { error } = await sb.from(table).delete().eq("id", row.id);
      if (fail(error)) return; dlg.close(); toast("Deleted"); after();
    };
    dform.onsubmit = async (e) => {
      e.preventDefault();
      const rec = {};
      for (const f of fs) {
        const el = dform.querySelector("#f_" + f.k);
        let v = f.t === "checkbox" ? el.checked : el.value.trim();
        if (f.req && (v === "" || v == null)) { el.focus(); toast("Please fill in: " + f.l); return; }
        if (f.t === "number") v = v === "" ? null : +v;
        else if (f.t === "month") v = v ? v + "-01" : null;
        else if (v === "" && f.t !== "checkbox") v = null;
        rec[f.k] = v;
      }
      if (rec.status === null) delete rec.status;
      const q = row?.id ? sb.from(table).update(rec).eq("id", row.id) : sb.from(table).insert(rec);
      const { error } = await q;
      if (fail(error)) return;
      dlg.close(); toast("Saved"); after();
    };
  }

  const statusSelect = (table, row) => `<select data-st="${table}" data-id="${row.id}" aria-label="Status">${ST[table].map((s) => `<option value="${s}"${s === row.status ? " selected" : ""}>${label(s)}</option>`).join("")}</select>`;
  function bindStatus(after) {
    main.querySelectorAll("select[data-st]").forEach((s) => s.addEventListener("change", async () => {
      const patch = { status: s.value };
      if (s.dataset.st === "payments" && s.value === "paid") patch.paid_date = new Date().toISOString().slice(0, 10);
      const { error } = await sb.from(s.dataset.st).update(patch).eq("id", s.dataset.id);
      if (!fail(error)) { toast("Status updated"); if (after) after(); }
    }));
  }

  function table(cols, rows, rowFn, emptyText) {
    if (!rows.length) return `<div class="empty">${emptyText}</div>`;
    return `<div class="wrapt"><table class="tbl"><thead><tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.map(rowFn).join("")}</tbody></table></div>`;
  }
  const head = (title, sub, btn) => `<div class="bar2"><div><h1>${title}</h1><p class="muted small" style="margin:0">${sub}</p></div>${btn || ""}</div>`;

  /* ---------- pages ---------- */
  const pages = {
    async overview() {
      const today = new Date().toISOString().slice(0, 10);
      const m0 = today.slice(0, 7) + "-01";
      const [{ data: leads }, { data: projects }, { data: pays }] = await Promise.all([
        sb.from("leads").select("*").order("created_at", { ascending: false }).limit(200),
        sb.from("projects").select("*"),
        sb.from("payments").select("*").in("status", ["due", "overdue"]).order("due_date"),
      ]);
      const active = clients.filter((c) => c.status === "active");
      const mrr = active.reduce((s, c) => s + (+c.monthly_fee || 0), 0);
      const leadsMonth = (leads || []).filter((l) => l.created_at >= m0).length;
      const openLeads = (leads || []).filter((l) => !["won", "lost"].includes(l.status)).length;
      const inProg = (projects || []).filter((p) => !["live", "paused"].includes(p.status)).length;
      const dueSum = (pays || []).reduce((s, p) => s + (+p.amount || 0), 0);
      const late = (pays || []).filter((p) => p.status === "overdue" || (p.due_date && p.due_date < today));
      const pipe = ST.leads.map((s) => [s, (leads || []).filter((l) => l.status === s).length]);
      main.innerHTML = head("Overview", new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })) +
        `<div class="kpis">
          <div class="kpi"><small>Active clients</small><b>${active.length}</b></div>
          <div class="kpi"><small>Monthly recurring revenue</small><b>${money(mrr)}</b></div>
          <div class="kpi"><small>New leads this month</small><b>${leadsMonth}</b></div>
          <div class="kpi"><small>Open leads</small><b>${openLeads}</b></div>
          <div class="kpi"><small>Projects in progress</small><b>${inProg}</b></div>
          <div class="kpi"><small>Unpaid invoices</small><b>${money(dueSum)}</b></div>
        </div>
        <div class="cols2">
          <div class="panel"><h2>Lead pipeline</h2>${pipe.map(([s, n]) => `<div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--rule)"><span>${badge(s)}</span><b>${n}</b></div>`).join("")}</div>
          <div class="panel"><h2>Payments to chase${late.length ? ` <span class="badge bad">${late.length} late</span>` : ""}</h2>
            ${table(["Client", "Due", "Amount"], (pays || []).slice(0, 8), (p) => `<tr><td>${esc(cname(p.client_id))}</td><td>${date(p.due_date)}</td><td class="num">${money(p.amount)}</td></tr>`, "Nothing due. ")}</div>
        </div>
        <div class="panel"><h2>Latest leads</h2>${table(["Received", "Name", "Business", "Interested in", "Status"], (leads || []).slice(0, 6), (l) => `<tr><td>${date(l.created_at.slice(0, 10))}</td><td>${esc(l.name)}</td><td>${esc(l.business)}</td><td>${esc(l.topic)}</td><td>${badge(l.status)}</td></tr>`, "No leads yet. Leads from your website contact and audit forms appear here automatically.")}</div>`;
    },

    async leads() {
      const { data } = await sb.from("leads").select("*").order("created_at", { ascending: false });
      const rows = data || [];
      main.innerHTML = head("Leads", "Every website form submission lands here. Move each lead through your pipeline.", `<button class="btn primary sm" id="add">Add lead</button>`) +
        `<div class="panel">${table(["Received", "Name", "Business", "Industry", "Interested in", "Status", ""], rows, (l) => `<tr>
          <td>${date(l.created_at.slice(0, 10))}</td><td><b>${esc(l.name)}</b><br><span class="small muted">${esc(l.email)} ${esc(l.phone || "")}</span></td>
          <td>${esc(l.business)}</td><td>${esc(l.industry)}</td><td>${esc(l.topic)}</td><td>${statusSelect("leads", l)}</td>
          <td style="white-space:nowrap"><button class="btn ghost sm" data-edit="${l.id}">Open</button> ${l.status !== "won" ? `<button class="btn ghost sm" data-conv="${l.id}">Make client</button>` : ""}</td></tr>`, "No leads yet. When someone fills in your contact or audit form, they show up here.")}</div>`;
      main.querySelector("#add").onclick = () => openForm("leads", null, "Add a lead", pages.leads);
      main.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => openForm("leads", rows.find((r) => r.id === b.dataset.edit), "Lead", pages.leads)));
      main.querySelectorAll("[data-conv]").forEach((b) => (b.onclick = () => {
        const l = rows.find((r) => r.id === b.dataset.conv);
        const ind = INDUSTRIES.find((i) => (l.industry || "").toLowerCase().startsWith(i.toLowerCase().slice(0, 4))) || null;
        openForm("clients", { business_name: l.business || l.name, contact_name: l.name, email: l.email, phone: l.phone, industry: ind, status: "onboarding", start_date: new Date().toISOString().slice(0, 10), notes: l.message }, "New client from lead", async () => {
          await sb.from("leads").update({ status: "won" }).eq("id", l.id); await loadClients(); location.hash = "clients";
        });
      }));
      bindStatus();
    },

    async clients() {
      await loadClients();
      main.innerHTML = head("Clients", "Your client list. A client's email is what they use to sign in to their portal.", `<button class="btn primary sm" id="add">Add client</button>`) +
        `<div class="panel">${table(["Business", "Contact", "Industry", "Package", "Monthly", "Status", "Since", ""], clients, (c) => `<tr>
          <td><b>${esc(c.business_name)}</b><br><span class="small muted">${esc(c.website || "")}</span></td><td>${esc(c.contact_name)}<br><span class="small muted">${esc(c.email || "")}</span></td>
          <td>${esc(c.industry)}</td><td>${esc(c.package)}</td><td class="num">${money(c.monthly_fee)}</td><td>${statusSelect("clients", c)}</td><td>${date(c.start_date)}</td>
          <td><button class="btn ghost sm" data-edit="${c.id}">Edit</button></td></tr>`, "No clients yet. Add your first client, or turn a lead into a client from the Leads page.")}</div>`;
      main.querySelector("#add").onclick = () => openForm("clients", { status: "onboarding" }, "Add a client", pages.clients);
      main.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => openForm("clients", clients.find((r) => r.id === b.dataset.edit), "Edit client", pages.clients)));
      bindStatus(loadClients);
    },

    async projects() {
      const [{ data }, { data: tasks }] = await Promise.all([sb.from("projects").select("*").order("created_at", { ascending: false }), sb.from("tasks").select("*").order("created_at")]);
      const rows = data || [], ts = tasks || [];
      const pct = (id) => { const t = ts.filter((x) => x.project_id === id); return t.length ? Math.round((t.filter((x) => x.done).length / t.length) * 100) : 0; };
      main.innerHTML = head("Projects", "Track every website, AI receptionist and automation you build.", `<button class="btn primary sm" id="add"${clients.length ? "" : " disabled title='Add a client first'"}>Add project</button>`) +
        `<div class="panel">${table(["Project", "Client", "Type", "Status", "Progress", "Due", ""], rows, (p) => `<tr>
          <td><b>${esc(p.name)}</b>${p.live_url ? `<br><a class="small" href="${esc(p.live_url)}" target="_blank" rel="noopener">${esc(p.live_url)}</a>` : ""}</td><td>${esc(cname(p.client_id))}</td><td>${label(p.type)}</td>
          <td>${statusSelect("projects", p)}</td><td style="min-width:110px"><div class="prog2"><i style="width:${pct(p.id)}%"></i></div><span class="small muted">${pct(p.id)}%</span></td><td>${date(p.due_date)}</td>
          <td><button class="btn ghost sm" data-edit="${p.id}">Open</button></td></tr>`, clients.length ? "No projects yet." : "Add a client first, then create their project here.")}</div>`;
      const addBtn = main.querySelector("#add");
      if (addBtn) addBtn.onclick = () => openForm("projects", { status: "planning", type: "website" }, "Add a project", pages.projects);
      main.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => {
        const p = rows.find((r) => r.id === b.dataset.edit);
        const list = ts.filter((t) => t.project_id === p.id);
        const extra = `<div class="panel" style="margin-top:14px"><h2>Checklist (the client sees this)</h2><ul class="tasks" id="tl">${list.map((t) => `<li><input type="checkbox" data-t="${t.id}"${t.done ? " checked" : ""} aria-label="Done"> <span style="flex:1">${esc(t.title)}</span><button type="button" class="btn ghost sm" data-tdel="${t.id}">Remove</button></li>`).join("") || '<li class="muted">No steps yet.</li>'}</ul>
          <div style="display:flex;gap:8px;margin-top:10px"><input id="tnew" placeholder="Add a step, e.g. Design approved"><button type="button" class="btn ghost sm" id="tadd">Add</button></div>
          <p class="small muted" style="margin:8px 0 0">Quick start: <button type="button" class="btn ghost sm" id="tpl">Add standard steps</button></p></div>`;
        openForm("projects", p, "Project", pages.projects, extra);
        dform.querySelectorAll("[data-t]").forEach((c) => (c.onchange = async () => { await sb.from("tasks").update({ done: c.checked }).eq("id", c.dataset.t); toast("Updated"); }));
        dform.querySelectorAll("[data-tdel]").forEach((c) => (c.onclick = async () => { await sb.from("tasks").delete().eq("id", c.dataset.tdel); c.closest("li").remove(); }));
        dform.querySelector("#tadd").onclick = async () => {
          const v = dform.querySelector("#tnew").value.trim(); if (!v) return;
          const { error } = await sb.from("tasks").insert({ project_id: p.id, title: v }); if (fail(error)) return;
          dlg.close(); toast("Step added"); await pages.projects(); main.querySelector(`[data-edit="${p.id}"]`).click();
        };
        dform.querySelector("#tpl").onclick = async () => {
          const steps = { website: ["Strategy call done", "Content and photos received", "Design approved", "All pages built", "Mobile and speed checks", "Launched on domain"], ai_receptionist: ["Discovery call done", "Services, prices and rules collected", "Voice and scripts approved", "Calendar connected", "Test calls passed", "Live on phone line"], automation: ["Audit done", "Workflow approved", "Built and connected", "All paths tested", "Live", "First monthly report sent"] }[p.type] || ["Kick-off", "Build", "Test", "Launch"];
          const { error } = await sb.from("tasks").insert(steps.map((title) => ({ project_id: p.id, title }))); if (fail(error)) return;
          dlg.close(); toast("Standard steps added"); await pages.projects(); main.querySelector(`[data-edit="${p.id}"]`).click();
        };
      }));
      bindStatus(pages.projects);
    },

    async payments() {
      const { data } = await sb.from("payments").select("*").order("due_date", { ascending: false });
      const rows = data || [];
      const paid = rows.filter((p) => p.status === "paid").reduce((s, p) => s + (+p.amount || 0), 0);
      const due = rows.filter((p) => ["due", "overdue"].includes(p.status)).reduce((s, p) => s + (+p.amount || 0), 0);
      main.innerHTML = head("Payments", "Setup fees and monthly invoices for every client.", `<button class="btn primary sm" id="add"${clients.length ? "" : " disabled"}>Add payment</button>`) +
        `<div class="kpis"><div class="kpi"><small>Received (all time)</small><b>${money(paid)}</b></div><div class="kpi"><small>Waiting to be paid</small><b>${money(due)}</b></div></div>
        <div class="panel">${table(["Client", "Type", "Amount", "Due", "Status", "Paid on", ""], rows, (p) => `<tr><td>${esc(cname(p.client_id))}</td><td>${label(p.kind)}</td><td class="num">${money(p.amount)}</td><td>${date(p.due_date)}</td><td>${statusSelect("payments", p)}</td><td>${date(p.paid_date)}</td><td><button class="btn ghost sm" data-edit="${p.id}">Edit</button></td></tr>`, clients.length ? "No payments yet." : "Add a client first.")}</div>`;
      const addBtn = main.querySelector("#add");
      if (addBtn) addBtn.onclick = () => openForm("payments", { status: "due", kind: "monthly" }, "Add a payment", pages.payments);
      main.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => openForm("payments", rows.find((r) => r.id === b.dataset.edit), "Edit payment", pages.payments)));
      bindStatus(pages.payments);
    },

    async reports() {
      const { data } = await sb.from("monthly_reports").select("*").order("month", { ascending: false });
      const rows = data || [];
      main.innerHTML = head("Monthly reports", "Each client's monthly review. Tick “Show to the client” and it appears in their portal.", `<button class="btn primary sm" id="add"${clients.length ? "" : " disabled"}>New report</button>`) +
        `<div class="panel">${table(["Client", "Month", "Calls", "Bookings", "Est. revenue", "Visible to client", ""], rows, (r) => `<tr><td>${esc(cname(r.client_id))}</td><td>${month(r.month)}</td><td class="num">${r.calls_answered ?? 0}</td><td class="num">${r.bookings ?? 0}</td><td class="num">${money(r.revenue_estimate)}</td><td>${r.published ? '<span class="badge good">Shown</span>' : '<span class="badge">Draft</span>'}</td><td><button class="btn ghost sm" data-edit="${r.id}">Edit</button></td></tr>`, clients.length ? "No reports yet. Create one at the end of each month from your agents' monthly ROI emails." : "Add a client first.")}</div>`;
      const addBtn = main.querySelector("#add");
      if (addBtn) addBtn.onclick = () => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); openForm("monthly_reports", { month: d.toISOString().slice(0, 10) }, "New monthly report", pages.reports); };
      main.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => openForm("monthly_reports", rows.find((r) => r.id === b.dataset.edit), "Edit report", pages.reports)));
    },
  };

  async function route() {
    const name = (location.hash || "#overview").slice(1);
    const fn = pages[name] || pages.overview;
    document.querySelectorAll(".side a[href^='#']").forEach((a) => a.setAttribute("aria-current", a.getAttribute("href") === "#" + name ? "true" : "false"));
    document.getElementById("side").classList.remove("open");
    main.innerHTML = '<p class="muted">Loading…</p>';
    try { await fn(); } catch (e) { main.innerHTML = `<div class="empty">Could not load this page: ${esc(e.message)}</div>`; }
  }

  (async () => {
    const me = await WT.guard("admin");
    if (!me) return;
    document.getElementById("who").textContent = me.email;
    await loadClients();
    addEventListener("hashchange", route);
    document.getElementById("mb").onclick = () => document.getElementById("side").classList.toggle("open");
    route();
  })();
}
