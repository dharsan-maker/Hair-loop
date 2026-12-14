/* Hair Loop — mandatory sign-in gate.
   Shown as a full-screen overlay on top of the app until the person
   verifies an email code and agrees to Terms & Privacy. If cloud
   sync has not been set up yet (supabase-config.js left blank), this
   does nothing and the app stays free & offline, exactly as before. */
(() => {
  function boot() {
    const C = window.Cloud;
    if (!C || !C.ready) return; // no Supabase configured -> app stays fully offline/free

    const agreed = localStorage.getItem('termsAgreed') === '1';
    C.currentUser().then(u => {
      if (u && agreed) return; // already signed in and agreed -> let them straight in
      showGate(!!u, agreed);
    }).catch(() => showGate(false, agreed));
  }

  function showGate(signedIn) {
    const wrap = document.createElement('div');
    wrap.id = 'hlgate';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:99998;background:linear-gradient(160deg,#120c24,#1b1233);display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto;-webkit-user-select:text;user-select:text';
    document.body.appendChild(wrap);

    let email = '', stage = signedIn ? 'terms' : 'email'; // email -> code -> name -> terms

    function card(inner) {
      wrap.innerHTML = `<div style="width:100%;max-width:380px;background:#221b38;border:1px solid #2b2344;border-radius:22px;padding:26px 22px;color:#f3effc;font:16px/1.5 Manrope,system-ui,sans-serif">
        <div style="text-align:center;margin-bottom:16px"><div style="width:56px;height:56px;border-radius:18px;margin:0 auto 10px;background:linear-gradient(135deg,#caa8ff,#b79cf8);display:grid;place-items:center;font-size:26px">🌿</div>
        <h2 style="margin:0;font-size:1.3rem">Hair Loop</h2></div>
        ${inner}
        <p id="hlgmsg" style="color:#f0a;min-height:18px;font-size:.85rem;margin-top:10px"></p>
      </div>`;
    }

    function renderStage() {
      if (stage === 'email') {
        card(`<p style="opacity:.85">Sign in or create your free account with just your email — no password to remember.</p>
          <input id="hlg_email" type="email" placeholder="you@email.com" style="width:100%;padding:12px;margin-top:10px;border-radius:12px;border:1px solid #3a3157;background:#181327;color:#fff">
          <button id="hlg_send" style="width:100%;margin-top:14px;padding:13px;border:0;border-radius:12px;background:#b79cf8;color:#1b1233;font-weight:700;font-size:1rem">Send me a code</button>`);
        document.getElementById('hlg_send').onclick = async () => {
          const v = document.getElementById('hlg_email').value.trim();
          const msg = document.getElementById('hlgmsg');
          if (!v || !v.includes('@')) { msg.textContent = 'Enter a valid email.'; return; }
          msg.textContent = 'Sending...';
          try { await window.Cloud.requestCode(v); email = v; stage = 'code'; renderStage(); }
          catch (e) { msg.textContent = String((e && e.message) || e); }
        };
      } else if (stage === 'code') {
        card(`<p style="opacity:.85">We sent a 6-digit code to <b>${email}</b>. Enter it below.</p>
          <input id="hlg_code" inputmode="numeric" maxlength="6" placeholder="123456" style="width:100%;padding:12px;margin-top:10px;border-radius:12px;border:1px solid #3a3157;background:#181327;color:#fff;letter-spacing:4px;text-align:center;font-size:1.2rem">
          <button id="hlg_verify" style="width:100%;margin-top:14px;padding:13px;border:0;border-radius:12px;background:#b79cf8;color:#1b1233;font-weight:700;font-size:1rem">Verify &amp; continue</button>
          <button id="hlg_back" style="width:100%;margin-top:8px;padding:10px;border:0;background:transparent;color:#9d94b9">Use a different email</button>`);
        document.getElementById('hlg_back').onclick = () => { stage = 'email'; renderStage(); };
        document.getElementById('hlg_verify').onclick = async () => {
          const code = document.getElementById('hlg_code').value.trim();
          const msg = document.getElementById('hlgmsg');
          if (!code) { msg.textContent = 'Enter the code from your email.'; return; }
          msg.textContent = 'Checking...';
          try {
            const r = await window.Cloud.verifyCode(email, code);
            stage = (r && r.isNewUser) ? 'name' : 'terms';
            renderStage();
          } catch (e) { msg.textContent = String((e && e.message) || e); }
        };
      } else if (stage === 'name') {
        card(`<p style="opacity:.85">What should we call you?</p>
          <input id="hlg_name" placeholder="Your name" style="width:100%;padding:12px;margin-top:10px;border-radius:12px;border:1px solid #3a3157;background:#181327;color:#fff">
          <button id="hlg_namenext" style="width:100%;margin-top:14px;padding:13px;border:0;border-radius:12px;background:#b79cf8;color:#1b1233;font-weight:700;font-size:1rem">Continue</button>`);
        document.getElementById('hlg_namenext').onclick = async () => {
          const name = document.getElementById('hlg_name').value.trim() || 'Friend';
          try { await window.Cloud.setUsername(name); } catch (e) {}
          stage = 'survey'; renderStage();
        };
      } else if (stage === 'survey') {
        const SHOP = window.SHOP || [];
        card(`<p style="opacity:.85">Quick check — tick everything you already have on your shelf:</p>
          <div style="max-height:260px;overflow:auto;margin-top:10px;text-align:left">${SHOP.map(s=>`<label style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #2b2344"><input type="checkbox" data-sv="${s[0]}" ${s[3]?'checked':''}><span style="font-size:.92rem">${s[2]}</span></label>`).join('')}</div>
          <button id="hlg_svnext" style="width:100%;margin-top:14px;padding:13px;border:0;border-radius:12px;background:#b79cf8;color:#1b1233;font-weight:700;font-size:1rem">Save &amp; continue</button>`);
        document.getElementById('hlg_svnext').onclick = async () => {
          const ids = [...wrap.querySelectorAll('[data-sv]:checked')].map(c => c.dataset.sv);
          try { await window.Cloud.saveSurvey(ids); } catch (e) {}
          stage = 'terms'; renderStage();
        };
      } else if (stage === 'terms') {
        card(`<p style="opacity:.85;font-size:.92rem;max-height:220px;overflow:auto;text-align:left;border:1px solid #2b2344;border-radius:12px;padding:12px;background:#181327">
          <b>This app gives general information only</b> — it is not medical advice and does not replace a doctor. Always consult a doctor before any medicine, including minoxidil or finasteride; this app never prescribes anything.<br><br>
          Results vary between people. By continuing, you agree you are using any routine or diet suggestion at your own discretion.<br><br>
          Your account data is private to you and protected — only you can see it. You can delete your account any time from the menu.</p>
          <label style="display:flex;gap:10px;align-items:center;margin-top:14px;font-size:.92rem"><input type="checkbox" id="hlg_agree"> I have read and agree to the Terms &amp; Privacy</label>
          <button id="hlg_done" style="width:100%;margin-top:14px;padding:13px;border:0;border-radius:12px;background:#b79cf8;color:#1b1233;font-weight:700;font-size:1rem">Agree &amp; continue</button>`);
        document.getElementById('hlg_done').onclick = () => {
          if (!document.getElementById('hlg_agree').checked) {
            document.getElementById('hlgmsg').textContent = 'Please tick the box to continue.';
            return;
          }
          localStorage.setItem('termsAgreed', '1');
          wrap.remove();
        };
      }
    }
    renderStage();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
