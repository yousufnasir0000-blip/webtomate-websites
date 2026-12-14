/* ==========================================================================
   Patient portal — Supabase Auth (signup + login) and the patient's own data.

   Same caveat as the admin console: this gate hides DOM that has already been
   delivered. The real boundary is Row Level Security — `patients` scoped to
   auth.uid() = id, and `appointments` scoped to the row's email matching the
   session email.

   ---------------------------------------------------------------------------
   WHY THE `patients` ROW IS NOT WRITTEN DURING SIGNUP

   This project has email confirmation ON (auth settings: mailer_autoconfirm =
   false). signUp() therefore returns a user but NO session. With no session
   there is no auth.uid(), so an immediate

       insert into patients (id, ...) values (user.id, ...)

   is executed as `anon` and is rejected by the `auth.uid() = id` policy. The
   row would never be created and the patient would land in a broken state.

   So the name and phone are handed to signUp() as user metadata, which is
   stored server-side on auth.users. The `patients` row is then created on the
   first authenticated session — after the patient confirms their email and
   logs in. That also survives them confirming on a different device, which a
   localStorage stash would not.

   If email confirmation is ever switched off, signUp() returns a session
   immediately and the same code path creates the row on that first session
   without any change.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };

  var gate = $('#portal-gate');
  var shell = $('#portal-shell');
  if (!gate || !shell) return;

  var sb = window.nvSupabase;

  /* The gate is held invisible (CSS [data-auth-pending]) until we know which
     state to show; release it on the first decision. */
  function settle() { gate.removeAttribute('data-auth-pending'); }

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fmtDateTime(v) {
    if (!v) return '—';
    var d = new Date(v);
    if (isNaN(d)) return esc(v);
    return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  /* Plain date column: split the string rather than parsing, or it renders a
     day early west of UTC. */
  function fmtPlainDate(v) {
    if (!v) return '—';
    var m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return fmtDateTime(v);
    var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return Number(m[3]) + ' ' + months[Number(m[2]) - 1] + ' ' + m[1];
  }

  var STATUS_CLASS = { confirmed: 'ok', cancelled: 'can', pending: 'pend', new: 'info' };
  function statusPill(v) {
    var key = String(v || 'new').toLowerCase();
    return '<span class="status status--' + (STATUS_CLASS[key] || 'info') + '">' + esc(v || 'New') + '</span>';
  }

  /* Supabase auth errors are developer strings, not patient-facing copy.
     "email rate limit exceeded" in particular tells a patient nothing and reads
     as a dead button, which is exactly how this bug was reported. Map the codes
     we can actually hit onto instructions someone can act on. */
  function authMessage(error, context) {
    var code = (error && (error.code || error.error_code)) || '';
    var status = (error && error.status) || 0;
    var msg = String((error && error.message) || '');

    if (code === 'over_email_send_rate_limit' || status === 429 || /rate limit/i.test(msg)) {
      return 'We could not send the confirmation email — the clinic mailbox has hit its hourly limit. ' +
             'No account was created. Please try again in an hour, or call the clinic and we will set you up.';
    }
    if (code === 'user_already_exists' || /already registered|already exists/i.test(msg)) {
      return 'An account with this email already exists. Try logging in instead, or reset your password.';
    }
    if (code === 'email_address_invalid' || /invalid.*email|email.*invalid/i.test(msg)) {
      return 'That email address was rejected. Please check it and try again.';
    }
    if (code === 'weak_password' || /password.*(short|weak|least)/i.test(msg)) {
      return 'Please choose a stronger password — at least 8 characters.';
    }
    if (code === 'email_not_confirmed' || /confirm/i.test(msg)) {
      return 'Please confirm your email address first — check your inbox for the link we sent.';
    }
    if (code === 'invalid_credentials' || /invalid login/i.test(msg)) {
      return 'Incorrect email or password.';
    }
    if (/failed to fetch|networkerror|load failed/i.test(msg)) {
      return 'We could not reach the sign-in service. Check your connection and try again.';
    }
    return context === 'login'
      ? 'Incorrect email or password.'
      : ('We could not create your account. ' + msg);
  }

  function note(box, textEl, msg, show) {
    if (textEl) textEl.textContent = msg || '';
    if (box) box.hidden = !show;
  }

  /* ------------------------------------------------------------ mode toggle */
  var tabLogin = $('#portal-tab-login');
  var tabSignup = $('#portal-tab-signup');
  var formLogin = $('#portal-login-form');
  var formSignup = $('#portal-signup-form');

  function setMode(mode) {
    var login = mode === 'login';
    if (tabLogin) { tabLogin.setAttribute('aria-selected', String(login)); tabLogin.classList.toggle('is-active', login); }
    if (tabSignup) { tabSignup.setAttribute('aria-selected', String(!login)); tabSignup.classList.toggle('is-active', !login); }
    if (formLogin) formLogin.hidden = !login;
    if (formSignup) formSignup.hidden = login;
    note($('#portal-auth-error'), $('#portal-auth-error-text'), '', false);
    note($('#portal-auth-ok'), $('#portal-auth-ok-text'), '', false);
  }
  if (tabLogin) tabLogin.addEventListener('click', function () { setMode('login'); });
  if (tabSignup) tabSignup.addEventListener('click', function () { setMode('signup'); });

  /* ------------------------------------------------------------- rendering */
  function renderAppointments(rows, error) {
    var host = $('#portal-appointments');
    if (!host) return;
    if (error) {
      host.innerHTML = '<div class="acct__msg acct__msg--err"><p>Could not load your appointments: ' + esc(error.message) + '</p></div>';
      return;
    }
    if (!rows || !rows.length) {
      host.innerHTML =
        '<div class="acct-empty">' +
        '<p>No appointment requests yet. Requests you send from the booking page with this email address appear here.</p>' +
        '<a class="link-arrow" href="book-appointment.html">Book a visit <span aria-hidden="true">→</span></a>' +
        '</div>';
      return;
    }
    host.innerHTML =
      '<div class="table-wrap acct-table-wrap" tabindex="0" role="region" aria-label="My appointments"><table class="data-table acct-table">' +
      '<thead><tr><th>Service</th><th>Preferred date</th><th>Status</th><th>Requested</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr>' +
          '<td><strong style="color:var(--navy)">' + esc(r.service || '—') + '</strong></td>' +
          '<td>' + fmtPlainDate(r.preferred_date) + '</td>' +
          '<td>' + statusPill(r.status) + '</td>' +
          '<td style="white-space:nowrap">' + fmtDateTime(r.created_at) + '</td>' +
        '</tr>';
      }).join('') +
      '</tbody></table></div>';
  }

  function fillProfile(row, session) {
    var name = $('#portal-name'), phone = $('#portal-phone');
    if (name) name.value = (row && row.full_name) || '';
    if (phone) phone.value = (row && row.phone) || '';
    var hello = $('#portal-hello');
    if (hello) {
      var first = ((row && row.full_name) || '').trim().split(' ')[0];
      hello.textContent = first ? 'Welcome back, ' + first : 'Welcome back';
    }
    var who = $('#portal-whoami');
    if (who && session && session.user) who.textContent = session.user.email;
  }

  /* -------------------------------------------------- ensure patients row */
  /* Runs on every authenticated session. If the row is missing (first login
     after email confirmation) it is created from the metadata captured at
     signup. Idempotent, so it is safe to call on each load. */
  function ensurePatient(session) {
    var user = session.user;
    return sb.from('patients').select('*').eq('id', user.id).maybeSingle()
      .then(function (r) {
        if (r.data) return r.data;
        var meta = user.user_metadata || {};
        return sb.from('patients')
          .insert({ id: user.id, full_name: meta.full_name || '', phone: meta.phone || '' })
          .then(function (ins) {
            if (ins.error) return null;
            return { id: user.id, full_name: meta.full_name || '', phone: meta.phone || '' };
          });
      })
      .catch(function () { return null; });
  }

  function loadPortal(session) {
    return Promise.all([
      ensurePatient(session),
      sb.from('appointments').select('*').order('created_at', { ascending: false }).limit(100)
    ]).then(function (res) {
      fillProfile(res[0], session);
      renderAppointments(res[1].data, res[1].error);
    });
  }

  /* ------------------------------------------------------------ auth state */
  function showPortal(session) {
    settle();
    gate.hidden = true;
    shell.hidden = false;
    loadPortal(session);
  }
  function showGate() {
    settle();
    shell.hidden = true;
    gate.hidden = false;
    var apps = $('#portal-appointments');
    if (apps) apps.innerHTML = '';
    var n = $('#portal-name'), p = $('#portal-phone');
    if (n) n.value = '';
    if (p) p.value = '';
  }

  if (!sb) {
    settle();
    gate.hidden = false;
    note($('#portal-auth-error'), $('#portal-auth-error-text'),
         'Could not reach the sign-in service. Check your connection and reload.', true);
    return;
  }

  sb.auth.getSession().then(function (r) {
    var s = r && r.data ? r.data.session : null;
    if (s) showPortal(s); else showGate();
  }).catch(showGate);

  sb.auth.onAuthStateChange(function (event, session) {
    if (event === 'SIGNED_OUT' || !session) showGate();
  });

  /* ----------------------------------------------------------------- login */
  if (formLogin) {
    formLogin.addEventListener('submit', function (e) {
      e.preventDefault();
      note($('#portal-auth-error'), $('#portal-auth-error-text'), '', false);
      note($('#portal-auth-ok'), $('#portal-auth-ok-text'), '', false);
      var btn = $('#portal-login-submit');
      var email = ($('#portal-login-email').value || '').trim();
      var pass = $('#portal-login-password').value || '';
      if (!email || !pass) {
        note($('#portal-auth-error'), $('#portal-auth-error-text'), 'Enter your email and password.', true);
        return;
      }
      if (btn) { btn.disabled = true; btn.textContent = 'Signing in…'; }
      sb.auth.signInWithPassword({ email: email, password: pass }).then(function (r) {
        if (btn) { btn.disabled = false; btn.textContent = 'Log in'; }
        if (r.error) {
          /* "Not confirmed yet" is distinct and actionable, and is not a
             user-enumeration leak: the person already proved they know this
             address by signing up with it. Everything else stays generic. */
          note($('#portal-auth-error'), $('#portal-auth-error-text'), authMessage(r.error, 'login'), true);
          var pw = $('#portal-login-password'); if (pw) pw.value = '';
          return;
        }
        showPortal(r.data.session);
      }).catch(function (e) {
        /* Without this, a rejected promise left the button stuck on
           "Signing in…" with nothing on screen — a genuinely silent failure. */
        if (btn) { btn.disabled = false; btn.textContent = 'Log in'; }
        note($('#portal-auth-error'), $('#portal-auth-error-text'), authMessage(e, 'login'), true);
      });
    });
  }

  /* ---------------------------------------------------------------- signup */
  if (formSignup) {
    formSignup.addEventListener('submit', function (e) {
      e.preventDefault();
      note($('#portal-auth-error'), $('#portal-auth-error-text'), '', false);
      note($('#portal-auth-ok'), $('#portal-auth-ok-text'), '', false);
      var btn = $('#portal-signup-submit');
      var fullName = ($('#portal-signup-name').value || '').trim();
      var phone = ($('#portal-signup-phone').value || '').trim();
      var email = ($('#portal-signup-email').value || '').trim();
      var pass = $('#portal-signup-password').value || '';

      if (!fullName || !email || !pass) {
        note($('#portal-auth-error'), $('#portal-auth-error-text'), 'Please fill in your name, email and a password.', true);
        return;
      }
      if (pass.length < 8) {
        note($('#portal-auth-error'), $('#portal-auth-error-text'), 'Please choose a password of at least 8 characters.', true);
        return;
      }

      if (btn) { btn.disabled = true; btn.textContent = 'Creating account…'; }

      sb.auth.signUp({
        email: email,
        password: pass,
        /* Carried on auth.users so the patients row can be built on first
           authenticated session — see the note at the top of this file. */
        options: { data: { full_name: fullName, phone: phone } }
      }).then(function (r) {
        if (btn) { btn.disabled = false; btn.textContent = 'Create account'; }
        if (r.error) {
          note($('#portal-auth-error'), $('#portal-auth-error-text'), authMessage(r.error, 'signup'), true);
          return;
        }
        if (r.data && r.data.session) {
          showPortal(r.data.session);       // confirmation disabled: straight in
          return;
        }
        /* With confirmation on, Supabase deliberately returns 200 and a user
           object for an address that is ALREADY registered, with identities[]
           emptied, so the endpoint cannot be used to enumerate accounts. Telling
           that person "check your inbox" sends them to wait for a mail that will
           never arrive, so detect it and point them at login instead. */
        var u = r.data && r.data.user;
        if (u && Array.isArray(u.identities) && u.identities.length === 0) {
          setMode('login');
          note($('#portal-auth-ok'), $('#portal-auth-ok-text'),
               'An account with this email already exists. Log in below, or use "forgot password" if you need to reset it.', true);
          return;
        }
        /* Confirmation required — no session yet. */
        formSignup.reset();
        setMode('login');
        note($('#portal-auth-ok'), $('#portal-auth-ok-text'),
             'Account created. We have emailed ' + email + ' a confirmation link — click it, then log in below.', true);
      }).catch(function (e) {
        if (btn) { btn.disabled = false; btn.textContent = 'Create account'; }
        note($('#portal-auth-error'), $('#portal-auth-error-text'), authMessage(e, 'signup'), true);
      });
    });
  }

  /* --------------------------------------------------------- update profile */
  var profileForm = $('#portal-profile-form');
  if (profileForm) {
    profileForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = $('#portal-profile-ok'), err = $('#portal-profile-error');
      if (ok) ok.hidden = true;
      if (err) err.hidden = true;
      var btn = $('#portal-profile-submit');
      if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }

      sb.auth.getUser().then(function (u) {
        var user = u && u.data ? u.data.user : null;
        if (!user) { showGate(); return; }
        return sb.from('patients').update({
          full_name: ($('#portal-name').value || '').trim(),
          phone: ($('#portal-phone').value || '').trim()
        }).eq('id', user.id).then(function (r) {
          if (btn) { btn.disabled = false; btn.textContent = 'Save changes'; }
          if (r.error) {
            if (err) { err.hidden = false; $('#portal-profile-error-text').textContent = r.error.message; }
            return;
          }
          if (ok) ok.hidden = false;
          var hello = $('#portal-hello');
          var first = ($('#portal-name').value || '').trim().split(' ')[0];
          if (hello && first) hello.textContent = 'Welcome back, ' + first;
        });
      }).catch(function (e) {
        if (btn) { btn.disabled = false; btn.textContent = 'Save changes'; }
        if (err) { err.hidden = false; $('#portal-profile-error-text').textContent = authMessage(e, 'profile'); }
      });
    });
  }

  /* --------------------------------------------------------------- logout */
  var out = $('#portal-logout');
  if (out) {
    out.addEventListener('click', function () {
      out.disabled = true;
      sb.auth.signOut().then(function () {
        out.disabled = false;
        showGate();
        setMode('login');
      });
    });
  }

  setMode('login');
})();
