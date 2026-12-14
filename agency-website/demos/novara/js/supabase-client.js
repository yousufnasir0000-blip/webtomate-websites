/* ==========================================================================
   Supabase client — shared by every page.

   The publishable key is intentionally in plain text here. It is the anon /
   publishable key, not the secret service_role key: it grants only what the
   table's Row Level Security policies allow, which for this project is
   insert-only on `contact_submissions` and `appointments`. Nothing can be read
   back, updated or deleted with it.

   Two behaviors of this project's RLS were verified against the live API and
   constrain how the client may be used:

     1. There is no SELECT policy. Any request that asks PostgREST to return the
        inserted row — i.e. chaining `.select()` onto an insert, which sends
        `Prefer: return=representation` — is rejected with 42501
        "new row violates row-level security policy", even though the insert
        itself is allowed. So: never chain .select() on these inserts.

     2. Insert-only means a successful write returns HTTP 201 with an empty
        body. `error === null` is the success signal, not returned data.
   ========================================================================== */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://bpkqowntgtnqxrpfokby.supabase.co';
  var SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_CQbCsKX8_tDzqSgXaDZYtg_teW5SaQQ';

  /* The CDN bundle is loaded ahead of this file and exposes window.supabase.
     If it failed to load (offline, blocked, CDN outage) leave the handle null —
     the form handlers check for it and surface a real error to the user rather
     than throwing and silently losing the submission. */
  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    window.nvSupabase = null;
    return;
  }

  window.nvSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );
})();
