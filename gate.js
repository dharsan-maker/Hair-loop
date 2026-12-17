/* Hair Loop - sign in / create account flow.
   Full-screen pages shown until the person is signed in, has answered the
   product survey once and has agreed to the Terms. If cloud sign-in is not
   configured the app simply stays offline, exactly as before. */
(() => {
  const E = s => window.HL.esc(s);
  const ICO = {
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/></svg>'
  };
  const TERMS = `<p><b>General information only.</b> Hair Loop is not medical advice and does not replace a doctor. Always see a doctor before starting any medicine, including minoxidil or finasteride. The app never prescribes anything.</p>
    <p>Results differ from person to person. You use every routine, diet or product suggestion at your own discretion.</p>
    <p><b>Your data.</b> Your routine data stays on your phone. If you sign in, a private backup is stored in your own account and only you can read it. We do not sell your data. You can delete your cloud backup at any time from Account.</p>`;

  window.HL.TERMS = TERMS;

  function boot() {
    const C = window.Cloud;
    if (!C || !C.ready) return;
    C.currentUser().then(u => {
      const ok = u && localStorage.getItem('termsAgreed') === '1' && localStorage.getItem('onboarded') === '1' && C.displayName();
      if (ok) return;
      show(u);
    }).catch(() => show(null));
  }

  function show(existingUser) {
    const C = window.Cloud;
    let isNew = false;
    const wrap = document.createElement('div');
    wrap.className = 'hlg'; wrap.id = 'hlgate';
    document.body.appendChild(wrap);

    let mode = 'login', email = '', name = '', stage = 'email', restored = false, timer = null, own = [];
    const st = { sending: false };

    const STEPS_REG = ['email', 'code', 'survey', 'terms'];
    const steps = cur => {
      const list = mode === 'register' || stage === 'survey' || stage === 'terms' || stage === 'name' ? STEPS_REG : ['email', 'code'];
      const key = stage === 'name' ? 'code' : stage;
      const i = Math.max(0, list.indexOf(key));
      return `<div class="hlg-steps" aria-hidden="true">${list.map((s, k) => `<i class="${k < i ? 'done' : k === i ? 'on' : ''}"></i>`).join('')}</div>`;
    };
    const page = (title, sub, body, showSteps) => {
      wrap.innerHTML = `<div class="hlg-in"><div class="hlg-brand">${window.HL.logo(72, 'g')}<h1>Hair Loop</h1><p>Your hair routine, on time.</p></div>
        <div class="hlg-card" role="main">${showSteps === false ? '' : steps()}<h2>${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}${body}<div id="hlmsg"></div></div></div>`;
    };
    const say = (type, text, extra) => { const m = wrap.querySelector('#hlmsg'); if (m) m.innerHTML = text ? window.HL.msgHtml(type, text) + (extra || '') : ''; };
    const busy = (btn, on) => { if (!btn) return; btn.classList.toggle('loading', !!on); btn.disabled = !!on; };
    const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

    function seg() {
      return `<div class="hlg-seg ${mode === 'register' ? 'r' : ''}" role="tablist"><i></i><button role="tab" data-m="login" class="${mode === 'login' ? 'on' : ''}">Sign in</button><button role="tab" data-m="register" class="${mode === 'register' ? 'on' : ''}">Create account</button></div>`;
    }

    function renderEmail(pref) {
      stage = 'email';
      const isReg = mode === 'register';
      page(isReg ? 'Create your account' : 'Welcome back',
        isReg ? 'Free, private and no password. We email you a 6-digit code.' : 'Enter your email and we will send you a 6-digit code.',
        `${seg()}${isReg ? `<div class="hl-field"><label for="hlg_name">Your name</label><input id="hlg_name" class="nopad" autocomplete="given-name" placeholder="What should we call you?" maxlength="40" value="${E(name)}"></div>` : ''}
         <div class="hl-field" id="hlf_email"><label for="hlg_email">Email</label>${ICO.mail}<input id="hlg_email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="you@email.com" value="${E(email)}"></div>
         <button class="hl-btn" id="hlg_send">Send me a code</button>`, false);
      // steps indicator only in register mode
      if (isReg) wrap.querySelector('.hlg-card').insertAdjacentHTML('afterbegin', steps());
      wrap.querySelectorAll('.hlg-seg button').forEach(b => b.onclick = () => { name = (wrap.querySelector('#hlg_name') || {}).value || name; email = wrap.querySelector('#hlg_email').value.trim(); mode = b.dataset.m; renderEmail(); });
      const inp = wrap.querySelector('#hlg_email');
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
      wrap.querySelector('#hlg_send').onclick = send;
      if (pref) say(pref.type, pref.text, pref.extra);
      const b = wrap.querySelector('#hlmsg [data-go=register]'); if (b) b.onclick = () => { mode = 'register'; renderEmail(); };
    }

    async function send() {
      if (st.sending) return;
      const btn = wrap.querySelector('#hlg_send'), f = wrap.querySelector('#hlf_email');
      const v = wrap.querySelector('#hlg_email').value.trim().toLowerCase();
      if (mode === 'register') { name = (wrap.querySelector('#hlg_name').value || '').trim(); if (!name) { say('err', 'Please tell us your name.'); wrap.querySelector('#hlg_name').focus(); return; } }
      if (!validEmail(v)) { f.classList.add('bad'); say('err', 'Enter a valid email address, like you@email.com.'); return; }
      f.classList.remove('bad'); say('', '');
      email = v; st.sending = true; busy(btn, true);
      try { await C.requestCode(v, mode === 'register'); startCode(); }
      catch (e) {
        if (e.kind === 'noaccount') {
          renderEmail({ type: 'info', text: 'No account found for this email. Create one to get started.', extra: '<button class="hl-btn" data-go="register" style="margin-top:10px">Create account with this email</button>' });
        } else say('err', e.message);
      } finally { st.sending = false; busy(wrap.querySelector('#hlg_send'), false); }
    }

    function startCode() {
      stage = 'code'; let left = 45;
      page('Check your email', `We sent a 6-digit code to <b>${E(email)}</b>.`,
        `<div class="hlg-otp" id="hlotp">${[0, 1, 2, 3, 4, 5].map(i => `<input inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="${i ? 'off' : 'one-time-code'}" aria-label="Digit ${i + 1}">`).join('')}</div>
         <button class="hl-btn" id="hlg_verify">Verify and continue</button>
         <div class="hlg-row"><button class="hlg-link" id="hlg_back">Change email</button><button class="hlg-link" id="hlg_resend" disabled>Resend in ${left}s</button></div>`);
      const boxes = [...wrap.querySelectorAll('#hlotp input')], rs = wrap.querySelector('#hlg_resend');
      const code = () => boxes.map(b => b.value).join('');
      boxes[0].focus();
      boxes.forEach((b, i) => {
        b.addEventListener('input', () => { b.value = b.value.replace(/\D/g, '').slice(-1); b.classList.toggle('f', !!b.value); wrap.querySelector('#hlotp').classList.remove('bad'); if (b.value && boxes[i + 1]) boxes[i + 1].focus(); if (code().length === 6) verify(); });
        b.addEventListener('keydown', e => { if (e.key === 'Backspace' && !b.value && boxes[i - 1]) { boxes[i - 1].focus(); boxes[i - 1].value = ''; boxes[i - 1].classList.remove('f'); } });
        b.addEventListener('paste', e => { const t = ((e.clipboardData || window.clipboardData).getData('text') || '').replace(/\D/g, '').slice(0, 6); if (!t) return; e.preventDefault(); boxes.forEach((x, k) => { x.value = t[k] || ''; x.classList.toggle('f', !!x.value); }); (boxes[Math.min(t.length, 5)]).focus(); if (t.length === 6) verify(); });
      });
      clearInterval(timer);
      timer = setInterval(() => { left--; if (!rs.isConnected) { clearInterval(timer); return; } if (left <= 0) { clearInterval(timer); rs.disabled = false; rs.textContent = 'Send a new code'; } else rs.textContent = 'Resend in ' + left + 's'; }, 1000);
      wrap.querySelector('#hlg_back').onclick = () => { clearInterval(timer); renderEmail(); };
      rs.onclick = async () => { rs.disabled = true; say('', ''); try { await C.requestCode(email, mode === 'register'); say('ok', 'A new code is on its way.'); startCode(); window.HL.toast('New code sent', 'ok'); } catch (e) { say('err', e.message); rs.disabled = false; } };
      wrap.querySelector('#hlg_verify').onclick = verify;
      async function verify() {
        if (st.sending) return;
        if (code().length < 6) { say('err', 'Enter all 6 digits from the email.'); return; }
        st.sending = true; busy(wrap.querySelector('#hlg_verify'), true); say('', '');
        try { await C.verifyCode(email, code()); clearInterval(timer); await afterVerify(); }
        catch (e) { const o = wrap.querySelector('#hlotp'); if (o) { o.classList.add('bad'); boxes.forEach(b => { b.value = ''; b.classList.remove('f'); }); boxes[0].focus(); } say('err', e.message); }
        finally { st.sending = false; busy(wrap.querySelector('#hlg_verify'), false); }
      }
    }

    // After a valid code: new device with a backup -> restore, then continue.
    async function afterVerify() {
      const old = C.user() && C.user().created_at && (Date.now() - new Date(C.user().created_at).getTime()) > 10 * 60 * 1000;
      if (mode === 'register' && old) { mode = 'login'; window.HL.toast('This email already has an account, so we signed you in.', 'info'); }
      else if (mode === 'register' && name) await C.setUsername(name);
      const haveLocal = !!localStorage.getItem('start');
      if (!haveLocal && mode === 'login') {
        try { restored = await C.pullBackup(); } catch (e) { restored = false; }
        if (restored) { localStorage.setItem('onboarded', '1'); }
      }
      next();
    }

    function next() {
      if (!C.displayName() && !name) return askName();
      if (localStorage.getItem('onboarded') !== '1') { isNew = true; return survey(); }
      if (localStorage.getItem('termsAgreed') !== '1') return terms();
      finish();
    }

    function askName() {
      stage = 'name';
      page('What should we call you?', 'We use your name to greet you in the app.', `<div class="hl-field"><label for="hlg_n2">Your name</label><input id="hlg_n2" class="nopad" autocomplete="given-name" maxlength="40" placeholder="Your name"></div><button class="hl-btn" id="hlg_go">Continue</button>`);
      const go = async () => { const v = wrap.querySelector('#hlg_n2').value.trim(); if (!v) { say('err', 'Please enter your name.'); return; } name = v; await C.setUsername(v); next(); };
      wrap.querySelector('#hlg_go').onclick = go; wrap.querySelector('#hlg_n2').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    }

    function survey() {
      stage = 'survey';
      const SHOP = window.SHOP || [];
      let H = {}; try { H = typeof haveMap === 'function' ? haveMap() : {}; } catch (e) {}
      const cats = []; SHOP.forEach(s => { if (!cats.includes(s[1])) cats.push(s[1]); });
      const list = () => cats.map(c => `<div class="hl-cat">${E(c)}</div>${SHOP.filter(s => s[1] === c).map(s => `<button class="hl-pick ${(H[s[0]] != null ? H[s[0]] : s[3]) ? 'on' : ''}" data-id="${E(s[0])}"><span class="hl-box"></span><span><b>${E(s[2])}</b><small>${E(s[4])}</small></span></button>`).join('')}`).join('');
      const ownHtml = () => { const L = window.HLCustom ? window.HLCustom.list() : []; return L.length ? `<div class="hl-cat">Your own products</div>${L.map(p => `<div class="hl-pick on" style="cursor:default"><span class="hl-box"></span><span><b>${E(p.name)}</b><small>${E(window.HLCustom.describe(p))}</small></span></div>`).join('')}` : ''; };
      page('What is on your shelf?', 'Tick what you already have. Your plan marks anything you still need to buy.',
        `<div class="hlg-scroll" id="hlsv">${list()}<div id="hlown">${ownHtml()}</div></div>
         <button class="hl-btn ghost" id="hlg_add" style="margin-top:12px">+ Add a product that is not listed</button>
         <button class="hl-btn" id="hlg_svnext" style="margin-top:10px">Save and continue</button>`);
      wrap.querySelector('#hlsv').addEventListener('click', e => { const b = e.target.closest('.hl-pick[data-id]'); if (!b) return; b.classList.toggle('on'); });
      wrap.querySelector('#hlg_add').onclick = () => window.HLCustom && window.HLCustom.openForm(() => { const o = wrap.querySelector('#hlown'); if (o) o.innerHTML = ownHtml(); });
      wrap.querySelector('#hlg_svnext').onclick = async () => {
        const btn = wrap.querySelector('#hlg_svnext'); busy(btn, true);
        const ids = [...wrap.querySelectorAll('.hl-pick[data-id].on')].map(b => b.dataset.id);
        try { await C.saveSurvey(ids); } catch (e) {}
        busy(btn, false); next();
      };
    }

    function terms() {
      stage = 'terms';
      page('Before you start', 'Please read and accept to continue.', `<div class="hlg-terms">${TERMS}</div>
        <label class="hlg-agree"><input type="checkbox" class="hl-box" id="hlg_agree"><span>I have read and agree to the Terms and Privacy.</span></label>
        <button class="hl-btn" id="hlg_done" style="margin-top:14px">Agree and continue</button>`);
      wrap.querySelector('#hlg_done').onclick = () => {
        if (!wrap.querySelector('#hlg_agree').checked) { say('err', 'Tick the box to agree and continue.'); return; }
        localStorage.setItem('termsAgreed', '1'); finish();
      };
    }

    function finish() {
      const who = (C.displayName() || name || '').split(' ')[0];
      wrap.style.transition = 'opacity .3s'; wrap.style.opacity = '0';
      setTimeout(() => { wrap.remove(); if (restored) location.reload(); else { try { window.render && window.render(); } catch (e) {} window.HL.toast(who ? 'Welcome, ' + who : 'You are signed in', 'ok'); if (isNew && window.HLCoach) window.HLCoach.maybeStart(); } }, 280);
    }

    if (existingUser) { mode = 'login'; email = existingUser.email || ''; next(); } else renderEmail();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
