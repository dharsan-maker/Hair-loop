/* Hair Loop — optional cloud account (Supabase): email sign-in,
   onboarding product survey, and backup/restore. The app keeps
   working fully offline and free with no account at all; this file
   only adds extra behaviour on top when the person chooses to sign
   in. Nothing here ever touches data outside the signed-in user's
   own rows (enforced server-side by supabase_schema.sql). */
(() => {
  const ready = !!(window.SUPABASE_URL && window.SUPABASE_ANON_KEY && window.supabase);
  const sbc = ready ? window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY) : null;
  let user = null;

  const BACKUP_SKIP_PREFIX = 'photo:'; // same rule as the existing free "Export backup"

  function localSnapshot() {
    const o = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k.startsWith(BACKUP_SKIP_PREFIX)) o[k] = localStorage.getItem(k);
    }
    return o;
  }
  function applySnapshot(o) {
    Object.keys(o).forEach(k => localStorage.setItem(k, o[k]));
  }

  async function signUp(email, password, username) {
    if (!sbc) throw new Error('Cloud sync is not set up yet.');
    const { data, error } = await sbc.auth.signUp({ email, password, options: { data: { username } } });
    if (error) throw error;
    return data.user;
  }
  async function signIn(email, password) {
    if (!sbc) throw new Error('Cloud sync is not set up yet.');
    const { data, error } = await sbc.auth.signInWithPassword({ email, password });
    if (error) throw error;
    user = data.user;
    return user;
  }

  // One email = one account, no password to type or forget. Supabase
  // sends a 6-digit code to that email (shouldCreateUser:true means a
  // brand-new email becomes a brand-new account automatically — it
  // can never collide with someone else's account since Supabase
  // only ever has one user per email address).
  async function requestCode(email) {
    if (!sbc) throw new Error('Cloud sync is not set up yet.');
    const { error } = await sbc.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    if (error) throw error;
  }
  async function verifyCode(email, token) {
    if (!sbc) throw new Error('Cloud sync is not set up yet.');
    const { data, error } = await sbc.auth.verifyOtp({ email, token, type: 'email' });
    if (error) throw error;
    user = data.user;
    const isNewUser = !!(user && user.created_at && user.last_sign_in_at &&
      Math.abs(new Date(user.created_at) - new Date(user.last_sign_in_at)) < 5000 &&
      (!user.user_metadata || !user.user_metadata.username));
    return { user, isNewUser };
  }
  async function setUsername(username) {
    if (!user) return;
    await sbc.auth.updateUser({ data: { username } });
    await sbc.from('profiles').upsert({ id: user.id, username });
  }
  async function signOut() {
    if (sbc) await sbc.auth.signOut();
    user = null;
  }
  async function currentUser() {
    if (!sbc) return null;
    const { data } = await sbc.auth.getUser();
    user = data && data.user ? data.user : null;
    return user;
  }

  // Reads this user's own profiles row (their own admin flag included —
  // RLS lets them read only their own row here, nobody else's).
  // is_admin is set manually by you in the Supabase Table Editor; the
  // app itself never writes it, so a user can never grant it to themself.
  async function myProfile() {
    if (!user) return null;
    const { data } = await sbc.from('profiles').select('username,is_admin').eq('id', user.id).maybeSingle();
    return data;
  }

  // Onboarding survey: which products the person already owns.
  // SHOP[] comes from content.js — [id, category, label, defaultOwned, note]
  async function saveSurvey(ownedIds) {
    if (!user) return;
    const H = JSON.parse(localStorage.getItem('have') || '{}');
    (window.SHOP || []).forEach(s => { H[s[0]] = ownedIds.includes(s[0]); });
    localStorage.setItem('have', JSON.stringify(H));
    const rows = (window.SHOP || []).map(s => ({ user_id: user.id, product_id: s[0], have: ownedIds.includes(s[0]) }));
    await sbc.from('user_products').upsert(rows);
    await sbc.from('user_plans').upsert({ user_id: user.id, plan: { builtFrom: 'survey', ownedIds, at: Date.now() } });
  }

  async function pushBackup() {
    if (!user) throw new Error('Sign in first.');
    const { error } = await sbc.from('user_backups').upsert({ user_id: user.id, data: localSnapshot(), updated_at: new Date().toISOString() });
    if (error) throw error;
  }
  async function pullBackup() {
    if (!user) throw new Error('Sign in first.');
    const { data, error } = await sbc.from('user_backups').select('data').eq('user_id', user.id).maybeSingle();
    if (error) throw error;
    if (data && data.data) applySnapshot(data.data);
  }

  window.Cloud = { ready, signUp, signIn, signOut, requestCode, verifyCode, setUsername, currentUser, myProfile, saveSurvey, pushBackup, pullBackup, user: () => user };
})();
