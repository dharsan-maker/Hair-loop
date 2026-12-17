/* Hair Loop - Account page: profile, cloud backup, products, sign out. */
(() => {
  const E = s => window.HL.esc(s);
  const ico = p => `<svg viewBox="0 0 24 24"><path d="${p}"/></svg>`;
  const when = iso => { if (!iso) return 'Not backed up yet'; const d = new Date(iso); if (isNaN(d)) return 'Not backed up yet'; return d.toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); };

  async function open() {
    const C = window.Cloud;
    if (!C || !C.ready) {
      const w = window.HL.page('', { title: 'Account' });
      w.querySelector('.hl-pg-body').innerHTML = `<div class="hl-empty">Sign-in needs an internet connection the first time. Your routine keeps working on this phone.</div>`;
      return;
    }
    const u = await C.currentUser();
    if (!u) { window.HL.toast('You are signed out. Restart the app to sign in.', 'info'); return; }
    const prof = await C.myProfile().catch(() => null);
    const nm = (prof && prof.username) || C.displayName() || (u.email || '').split('@')[0] || 'You';
    const w = window.HL.page('', { title: 'Account' });
    const body = w.querySelector('.hl-pg-body');
    const draw = () => {
      const n = window.HLCustom ? window.HLCustom.list().length : 0;
      body.innerHTML = `<div class="hl-prof"><div class="hl-ava">${E(nm.trim().charAt(0).toUpperCase() || 'H')}</div><div><b>${E(nm)}</b><small>${E(u.email || '')}</small></div></div>
        <div class="hl-sec" style="margin-top:6px">Backup</div>
        <div class="hl-list"><div class="hl-li" style="cursor:default">${ico('M4 15a4 4 0 0 1 1-7.9A6 6 0 0 1 16.7 7 4.5 4.5 0 0 1 17 16H7')}<span><b>Cloud backup</b><small>Last backup: ${E(when(localStorage.getItem('lastSync')))}</small></span></div></div>
        <button class="hl-btn" data-ac="sync" style="margin-top:12px">Back up now</button>
        <button class="hl-btn ghost" data-ac="restore" style="margin-top:10px">Restore from cloud</button>
        <div id="ac_msg"></div>
        <div class="hl-sec">Products</div>
        <div class="hl-list"><button class="hl-li" data-ac="products">${ico('M5 7h14l-1.5 11a2 2 0 0 1-2 1.7h-7a2 2 0 0 1-2-1.7zM9 7a3 3 0 0 1 6 0')}<span><b>My products</b><small>What I have and ${n} of my own</small></span><i>›</i></button></div>
        <div class="hl-sec">About</div>
        <div class="hl-list"><button class="hl-li" data-ac="terms">${ico('M6 2h9l5 5v15H6z')}<span><b>Terms and Privacy</b><small>How your data is used</small></span><i>›</i></button></div>
        <div class="hl-sec">Account actions</div>
        <button class="hl-btn ghost" data-ac="out">Sign out</button>
        <button class="hl-btn ghost danger" data-ac="wipe" style="margin-top:10px">Delete my cloud backup</button>
        <button class="hl-btn ghost danger" data-ac="delacc" style="margin-top:10px">Delete account and start again</button>
        <p class="hl-note">Signing out keeps your routine on this phone. Deleting the cloud backup removes the copy stored in your account.</p>`;
    };
    draw();
    const msg = (t, x) => { const m = body.querySelector('#ac_msg'); if (m) m.innerHTML = window.HL.msgHtml(t, x); };
    body.addEventListener('click', async e => {
      const b = e.target.closest('[data-ac]'); if (!b) return; const a = b.dataset.ac;
      const busy = on => { b.classList.toggle('loading', on); b.disabled = on; };
      if (a === 'sync') { busy(true); try { await C.pushBackup(); draw(); window.HL.toast('Backup saved', 'ok'); } catch (er) { busy(false); msg('err', er.message); } }
      if (a === 'restore') {
        if (!await window.HL.confirmBox('Restore from cloud?', 'This replaces matching data on this phone with your last cloud backup.', 'Restore')) return;
        busy(true);
        try { const ok = await C.pullBackup(); if (ok) { window.HL.toast('Restored. Reloading...', 'ok'); setTimeout(() => location.reload(), 700); } else { busy(false); msg('info', 'There is no backup in your account yet.'); } }
        catch (er) { busy(false); msg('err', er.message); }
      }
      if (a === 'products') window.HLCustom && window.HLCustom.manage();
      if (a === 'terms') { const t = window.HL.page('', { title: 'Terms and Privacy' }); t.querySelector('.hl-pg-body').innerHTML = `<div class="hlg-terms" style="max-height:none">${window.HL.TERMS || ''}</div>`; }
      if (a === 'out') {
        if (!await window.HL.confirmBox('Sign out?', 'Your routine stays on this phone. Sign in again any time with an email code.', 'Sign out')) return;
        await C.signOut(); localStorage.removeItem('termsAgreed'); localStorage.removeItem('onboarded'); location.reload();
      }
      if (a === 'delacc') {
        if (!await window.HL.confirmBox('Delete your account?', 'Your account and cloud backup are removed for good. You can then register again from the beginning.', 'Continue', true)) return;
        if (!await window.HL.confirmBox('Are you sure?', 'This cannot be undone. Data on this phone is erased too, so back it up first if you need it.', 'Delete everything', true)) return;
        busy(true);
        try { await C.deleteAccount(); localStorage.clear(); window.HL.toast('Account deleted. Starting fresh...', 'ok'); setTimeout(() => location.reload(), 900); }
        catch (er) { busy(false); msg('err', er.message); }
      }
      if (a === 'wipe') {
        if (!await window.HL.confirmBox('Delete cloud backup?', 'Your saved copy in the cloud is removed. Data on this phone is not touched.', 'Delete', true)) return;
        busy(true);
        try { await C.deleteCloudData(); draw(); window.HL.toast('Cloud backup deleted', 'ok'); } catch (er) { busy(false); msg('err', er.message); }
      }
    });
  }
  window.HLAccount = { open };
})();
