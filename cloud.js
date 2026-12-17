/* Hair Loop - cloud account (Supabase): email-code sign in, register,
   product survey, custom products and backup/restore.
   The app still works offline; cloud only adds sign-in and backup.
   Every read/write is limited to the signed-in user's own rows
   (enforced server-side by supabase_schema.sql). */
(() => {
  const ready = !!(window.SUPABASE_URL && window.SUPABASE_ANON_KEY && window.supabase);
  const sbc = ready ? window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
  }) : null;
  let user = null;

  const SKIP = ['photo:', 'scan:'];            // photos stay on the phone
  const snapshotKeys = () => { const a = []; for (let i = 0; i < localStorage.length; i++) a.push(localStorage.key(i)); return a; };
  function localSnapshot() {
    const o = {};
    snapshotKeys().forEach(k => { if (!SKIP.some(p => k.startsWith(p))) o[k] = localStorage.getItem(k); });
    return o;
  }
  function applySnapshot(o) { Object.keys(o).forEach(k => localStorage.setItem(k, o[k])); }

  // Turn raw service errors into short messages a person can act on.
  function friendly(e) {
    const m = String((e && (e.message || e.error_description)) || e || '').toLowerCase();
    const c = String((e && e.code) || '').toLowerCase();
    if (c === 'otp_disabled' || m.includes('signups not allowed') || m.includes('user not found')) return { kind: 'noaccount', text: 'No account found for this email.' };
    if (m.includes('error sending') || m.includes('sending confirmation') || m.includes('sending magic') || c === 'unexpected_failure' && m.includes('email')) return { kind: 'mail', text: 'We could not send the email right now. Please try again in a few minutes.' };
    if (c === 'pgrst202' || m.includes('could not find the function')) return { kind: 'cfg', text: 'Account deletion is not switched on yet. Run the latest supabase_schema.sql, then try again.' };
    if (c === 'over_email_send_rate_limit' || m.includes('rate limit') || m.includes('security purposes')) return { kind: 'wait', text: 'Too many tries. Wait a minute, then ask for a new code.' };
    if (m.includes('expired') || m.includes('invalid') && m.includes('token')) return { kind: 'code', text: 'That code is wrong or has expired. Check it or ask for a new one.' };
    if (m.includes('invalid') && m.includes('email')) return { kind: 'email', text: 'That email address does not look right.' };
    if (m.includes('failed to fetch') || m.includes('network') || m.includes('load failed')) return { kind: 'net', text: 'No internet connection. Connect and try again.' };
    if (m.includes('invalid path')) return { kind: 'cfg', text: 'Sign-in is not configured correctly. Please update the app.' };
    return { kind: 'other', text: 'Something went wrong. Please try again.' };
  }
  const fail = e => { const f = friendly(e); const x = new Error(f.text); x.kind = f.kind; return x; };

  // create=false  -> sign-in only: an unknown email is refused (kind 'noaccount')
  // create=true   -> register: a new email becomes a new account
  async function requestCode(email, create) {
    if (!sbc) throw fail('Failed to fetch');
    const { error } = await sbc.auth.signInWithOtp({ email, options: { shouldCreateUser: !!create } });
    if (error) throw fail(error);
  }
  async function verifyCode(email, token) {
    if (!sbc) throw fail('Failed to fetch');
    const { data, error } = await sbc.auth.verifyOtp({ email, token, type: 'email' });
    if (error) throw fail(error);
    user = data.user;
    return { user };
  }
  async function setUsername(username) {
    if (!sbc) return;
    if (!user) await currentUser();
    if (!user) return;
    try { await sbc.auth.updateUser({ data: { username } }); } catch (e) {}
    try { await sbc.from('profiles').upsert({ id: user.id, username }); } catch (e) {}
  }
  async function signOut() { try { if (sbc) await sbc.auth.signOut(); } catch (e) {} user = null; }

  // Reads the saved session from the phone first, so a person who is
  // already signed in is never sent back to sign-in just because the
  // network is off.
  async function currentUser() {
    if (!sbc) return null;
    try {
      const { data } = await sbc.auth.getSession();
      user = data && data.session ? data.session.user : null;
    } catch (e) { user = null; }
    return user;
  }
  const displayName = () => (user && user.user_metadata && user.user_metadata.username) || '';

  async function myProfile() {
    if (!user) return null;
    try {
      const { data } = await sbc.from('profiles').select('username').eq('id', user.id).maybeSingle();
      return data;
    } catch (e) { return null; }
  }

  // Products the person already has. SHOP[] = [id, category, label, defaultOwned, note]
  async function saveSurvey(ownedIds) {
    const H = JSON.parse(localStorage.getItem('have') || '{}');
    (window.SHOP || []).forEach(s => { H[s[0]] = ownedIds.includes(s[0]); });
    localStorage.setItem('have', JSON.stringify(H));
    localStorage.setItem('onboarded', '1');
    if (!user || !sbc) return;
    const rows = (window.SHOP || []).map(s => ({ user_id: user.id, product_id: s[0], have: ownedIds.includes(s[0]) }));
    try { await sbc.from('user_products').upsert(rows); } catch (e) {}
    try { await sbc.from('user_plans').upsert({ user_id: user.id, plan: { builtFrom: 'survey', ownedIds, at: Date.now() } }); } catch (e) {}
  }

  async function pushBackup() {
    if (!user) await currentUser();
    if (!user) throw fail('Failed to fetch');
    const at = new Date().toISOString();
    const { error } = await sbc.from('user_backups').upsert({ user_id: user.id, data: localSnapshot(), updated_at: at });
    if (error) throw fail(error);
    localStorage.setItem('lastSync', at);
    return at;
  }
  async function pullBackup() {
    if (!user) await currentUser();
    if (!user) throw fail('Failed to fetch');
    const { data, error } = await sbc.from('user_backups').select('data,updated_at').eq('user_id', user.id).maybeSingle();
    if (error) throw fail(error);
    if (data && data.data && Object.keys(data.data).length) { applySnapshot(data.data); localStorage.setItem('lastSync', data.updated_at || new Date().toISOString()); return true; }
    return false;
  }
  async function hasBackup() {
    if (!user) await currentUser();
    if (!user || !sbc) return false;
    try {
      const { data } = await sbc.from('user_backups').select('updated_at').eq('user_id', user.id).maybeSingle();
      return !!data;
    } catch (e) { return false; }
  }
  // Removes everything the app stored for this person in the cloud.
  async function deleteCloudData() {
    if (!user) await currentUser();
    if (!user) throw fail('Failed to fetch');
    for (const t of ['user_backups', 'user_plans', 'user_products']) {
      const { error } = await sbc.from(t).delete().eq('user_id', user.id);
      if (error) throw fail(error);
    }
    localStorage.removeItem('lastSync');
  }

  // Permanently removes the account and everything stored for it in the cloud.
  async function deleteAccount() {
    if (!user) await currentUser();
    if (!user) throw fail('Failed to fetch');
    const { error } = await sbc.rpc('delete_my_account');
    if (error) throw fail(error);
    await signOut();
  }

  window.Cloud = { deleteAccount, ready, requestCode, verifyCode, setUsername, signOut, currentUser, displayName, myProfile, saveSurvey, pushBackup, pullBackup, hasBackup, deleteCloudData, user: () => user };
})();
