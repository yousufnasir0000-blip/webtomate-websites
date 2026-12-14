/* ==========================================================================
   Admin console — Supabase Auth gate + live data.

   IMPORTANT, read before trusting this page:

   This gate is a USABILITY boundary, not a security boundary. The site is
   static: admin-dashboard.html is served to anyone who requests the URL, and
   everything below only shows or hides DOM that has already been delivered.
   Anyone can read the markup, and anyone can call the same Supabase endpoints
   this file calls.

   The ONLY thing actually protecting patient data is Row Level Security. The
   SELECT policies must be scoped to authenticated users; if they are ever
   loosened to `using (true)` or the anon role, this page's login prompt becomes
   decorative and the data is world-readable regardless of what is on screen.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };

  var gate = $('#admin-gate');
  var shell = $('#admin-shell');
  if (!gate || !shell) return;

  var sb = window.nvSupabase;
  function settle() { gate.removeAttribute('data-auth-pending'); }
  var form = $('#admin-login-form');
  var errBox = $('#admin-login-error');
  var errText = $('#admin-login-error-text');
  var submit = $('#admin-login-submit');
  var whoami = $('#admin-whoami');

  /* --------------------------------------------------------------- helpers */
  function showError(msg) {
    if (errText) errText.textContent = msg;
    if (errBox) errBox.hidden = false;
  }
  function clearError() { if (errBox) errBox.hidden = true; }

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fmtDate(v) {
    if (!v) return '—';
    var d = new Date(v);
    if (isNaN(d)) return esc(v);
    return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function fmtDateTime(v) {
    if (!v) return '—';
    var d = new Date(v);
    if (isNaN(d)) return esc(v);
    return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) +
           ' · ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }

  /* A plain-date column (preferred_date) must not be pushed through the local
     timezone, or it renders a day early west of UTC. Split the string instead. */
  function fmtPlainDate(v) {
    if (!v) return '—';
    var m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return fmtDate(v);
    var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return Number(m[3]) + ' ' + months[Number(m[2]) - 1] + ' ' + m[1];
  }

  function emptyRow(cols, msg) {
    return '<tr><td colspan="' + cols + '" class="acct-table__empty">' +
           esc(msg) + '</td></tr>';
  }

  var STATUS_CLASS = { confirmed: 'ok', cancelled: 'can', pending: 'pend', new: 'info' };
  function statusPill(v) {
    var key = String(v || 'new').toLowerCase();
    var cls = STATUS_CLASS[key] || 'info';
    return '<span class="status status--' + cls + '">' + esc(v || 'New') + '</span>';
  }

  /* ------------------------------------------------------------- rendering */
  function renderAppointments(rows, error) {
    var body = $('#admin-appointments-body');
    if (!body) return;
    if (error) { body.innerHTML = emptyRow(6, 'Could not load appointments: ' + error.message); return; }
    if (!rows || !rows.length) { body.innerHTML = emptyRow(6, 'No appointments yet.'); return; }
    body.innerHTML = rows.map(function (r) {
      return '<tr>' +
        '<td><strong style="color:var(--navy)">' + esc(r.name) + '</strong>' +
          (r.email ? '<br><span style="font-size:.8125rem;color:var(--muted)">' + esc(r.email) + '</span>' : '') + '</td>' +
        '<td>' + esc(r.phone || '—') + '</td>' +
        '<td>' + esc(r.service || '—') + '</td>' +
        '<td>' + fmtPlainDate(r.preferred_date) + '</td>' +
        '<td>' + statusPill(r.status) + '</td>' +
        '<td style="white-space:nowrap">' + fmtDateTime(r.created_at) + '</td>' +
      '</tr>';
    }).join('');
  }

  function renderContacts(rows, error) {
    var body = $('#admin-contacts-body');
    if (!body) return;
    if (error) { body.innerHTML = emptyRow(5, 'Could not load submissions: ' + error.message); return; }
    if (!rows || !rows.length) { body.innerHTML = emptyRow(5, 'No submissions yet.'); return; }
    body.innerHTML = rows.map(function (r) {
      var msg = String(r.message || '');
      var short = msg.length > 160 ? msg.slice(0, 157) + '…' : msg;
      return '<tr>' +
        '<td><strong style="color:var(--navy)">' + esc(r.name) + '</strong></td>' +
        '<td>' + (r.email ? '<a href="mailto:' + esc(r.email) + '">' + esc(r.email) + '</a>' : '—') + '</td>' +
        '<td>' + (r.phone ? '<a href="tel:' + esc(r.phone) + '">' + esc(r.phone) + '</a>' : '—') + '</td>' +
        '<td style="min-width:22rem;white-space:pre-wrap">' + esc(short) + '</td>' +
        '<td style="white-space:nowrap">' + fmtDateTime(r.created_at) + '</td>' +
      '</tr>';
    }).join('');
  }

  function setKpi(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  /* Only figures that are genuinely derivable from these two tables. Anything
     needing billing or clinical records (revenue, no-show rate) was removed
     rather than left as invented numbers sitting beside real data. */
  function renderKpis(appts, contacts) {
    var now = new Date();
    var thisMonth = (appts || []).filter(function (a) {
      var d = new Date(a.created_at);
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    }).length;
    setKpi('kpi-appts-total', String((appts || []).length));
    setKpi('kpi-appts-month', String(thisMonth));
    setKpi('kpi-contacts-total', String((contacts || []).length));
    var latest = (contacts || [])[0] || (appts || [])[0];
    setKpi('kpi-latest', latest ? fmtDate(latest.created_at) : '—');
  }

  /* ------------------------------------------------------------- data load */
  function loadData() {
    var busy = $('#admin-refresh');
    if (busy) { busy.disabled = true; busy.setAttribute('aria-busy', 'true'); }

    return Promise.all([
      sb.from('appointments').select('*').order('created_at', { ascending: false }).limit(200),
      sb.from('contact_submissions').select('*').order('created_at', { ascending: false }).limit(200)
    ]).then(function (res) {
      var appts = res[0], contacts = res[1];
      renderAppointments(appts.data, appts.error);
      renderContacts(contacts.data, contacts.error);
      renderKpis(appts.data, contacts.data);

      /* An RLS misconfiguration returns no error and an empty array, which is
         indistinguishable from "genuinely empty" — say so rather than let the
         operator assume the inbox is clear. */
      var noPolicy = !appts.error && !contacts.error &&
                     (appts.data || []).length === 0 && (contacts.data || []).length === 0;
      var hint = $('#admin-rls-hint');
      if (hint) hint.hidden = !noPolicy;

      if (busy) { busy.disabled = false; busy.removeAttribute('aria-busy'); }
    });
  }

  /* ------------------------------------------------------------ auth state */
  function showDashboard(session) {
    settle();
    gate.hidden = true;
    shell.hidden = false;
    if (whoami && session && session.user) whoami.textContent = session.user.email;
    loadData();
  }

  function showLogin() {
    settle();
    shell.hidden = true;
    gate.hidden = false;
    var email = $('#admin-email');
    if (email) email.focus();
  }

  if (!sb) {
    settle();
    gate.hidden = false;
    showError('Could not reach the authentication service. Check your connection and reload.');
    if (submit) submit.disabled = true;
    return;
  }

  sb.auth.getSession().then(function (r) {
    var session = r && r.data ? r.data.session : null;
    if (session) showDashboard(session); else showLogin();
  }).catch(showLogin);

  sb.auth.onAuthStateChange(function (event, session) {
    if (event === 'SIGNED_OUT' || !session) showLogin();
  });

  /* ---------------------------------------------------------------- login */
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearError();
      var email = ($('#admin-email').value || '').trim();
      var password = $('#admin-password').value || '';
      if (!email || !password) { showError('Enter your email and password.'); return; }

      var idle = submit ? submit.innerHTML : '';
      if (submit) { submit.disabled = true; submit.textContent = 'Signing in…'; }

      sb.auth.signInWithPassword({ email: email, password: password }).then(function (r) {
        if (submit) { submit.disabled = false; submit.innerHTML = idle; }
        if (r.error) {
          /* Deliberately does not distinguish unknown-email from wrong-password:
             that difference is a user-enumeration oracle. */
          showError('Incorrect email or password.');
          var pw = $('#admin-password');
          if (pw) { pw.value = ''; pw.focus(); }
          return;
        }
        showDashboard(r.data.session);
      }).catch(function () {
        if (submit) { submit.disabled = false; submit.innerHTML = idle; }
        showError('Could not sign in — please check your connection and try again.');
      });
    });
  }

  /* --------------------------------------------------------------- logout */
  var out = $('#admin-logout');
  if (out) {
    out.addEventListener('click', function () {
      out.disabled = true;
      sb.auth.signOut().then(function () {
        out.disabled = false;
        /* Wipe rendered patient data from the DOM before showing the gate, so a
           signed-out screen cannot be scrolled back to. */
        var ab = $('#admin-appointments-body'), cb = $('#admin-contacts-body');
        if (ab) ab.innerHTML = '';
        if (cb) cb.innerHTML = '';
        ['kpi-appts-total', 'kpi-appts-month', 'kpi-contacts-total', 'kpi-latest']
          .forEach(function (id) { setKpi(id, '—'); });
        var pw = $('#admin-password'); if (pw) pw.value = '';
        showLogin();
      });
    });
  }

  var refresh = $('#admin-refresh');
  if (refresh) refresh.addEventListener('click', loadData);
})();
