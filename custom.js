/* Hair Loop - "My own products": add a product that is not in the app's
   shopping list and the plan adds it to the daily routine, reminders,
   score and reports. Also hosts the "What I have" product picker. */
(() => {
  const E = s => window.HL.esc(s);
  const CATS = [['oil', 'Hair oil', '💧', '21:00'], ['serum', 'Serum or tonic', '🧴', '21:10'], ['shampoo', 'Shampoo or wash', '🧼', '06:35'], ['supp', 'Supplement or vitamin', '💊', '08:00'], ['food', 'Food or drink', '🥣', '08:00'], ['tool', 'Tool', '🔧', '20:00'], ['other', 'Other', '✨', '09:00']];
  const DAYN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const cat = id => CATS.find(c => c[0] === id) || CATS[6];

  const list = () => { try { const v = JSON.parse(localStorage.getItem('custom')); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const save = L => { localStorage.setItem('custom', JSON.stringify(L)); syncWeights(); };
  const syncWeights = () => { try { if (typeof WT !== 'undefined') list().forEach(p => { WT['cp_' + p.id] = 1; }); } catch (e) {} };
  syncWeights();

  const t12 = t => { const [h, m] = String(t || '09:00').split(':').map(Number); return ((h % 12) || 12) + ':' + String(m || 0).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'); };
  function describe(p) {
    const f = p.freq === 'alt' ? 'Every other day' : p.freq === 'days' ? (p.days || []).map(d => DAYN[d]).join(', ') || 'Chosen days' : 'Every day';
    return cat(p.cat)[1] + '. ' + f + ' at ' + t12(p.time);
  }
  function due(p, d, s) {
    if (p.freq === 'alt') return d % 2 === 1;
    if (p.freq === 'days') { const w = new Date(s + 'T12:00:00').getDay(); return (p.days || []).includes(w); }
    return true;
  }

  // Put custom products into the plan as normal tasks.
  const T0 = window.tasks;
  if (typeof T0 === 'function') {
    window.tasks = function (d, s) {
      const t = T0.apply(this, arguments);
      try {
        s = s || (typeof TODAY === 'function' ? TODAY() : '');
        list().forEach(p => { if (p.on !== false && due(p, d, s)) t.push([p.time || '09:00', 'cp_' + p.id, p.name, p.note || ('Your own product: ' + cat(p.cat)[1].toLowerCase()), 'Own product', '']); });
        t.sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0));
      } catch (e) { console.error(e); }
      return t;
    };
  }

  function rerender() { try { window.render && window.render(); } catch (e) {} }

  /* ---------- Add / edit form ---------- */
  function openForm(done, editId) {
    const cur = editId ? list().find(p => p.id === editId) : null;
    const f = Object.assign({ name: '', cat: 'serum', time: '21:10', freq: 'daily', days: [1, 3, 5], note: '' }, cur || {});
    const w = window.HL.page('', { title: cur ? 'Edit product' : 'Add your product' });
    const body = w.querySelector('.hl-pg-body');
    const draw = () => {
      body.innerHTML = `<div class="hl-form">
        <p class="hl-note" style="margin:0 2px 16px">Use this for anything you already own that is not in the shopping list. It joins your daily routine and reminders.</p>
        <div class="hl-field"><label for="cp_name">Product name</label><input id="cp_name" class="nopad" maxlength="50" placeholder="Example: Onion hair oil" value="${E(f.name)}"></div>
        <div class="hl-field"><label>Type</label><div class="hl-chips">${CATS.map(c => `<button class="hl-chip ${f.cat === c[0] ? 'on' : ''}" data-cat="${c[0]}">${c[2]} ${c[1]}</button>`).join('')}</div></div>
        <div class="hl-field"><label for="cp_time">When do you use it?</label><input id="cp_time" type="time" class="nopad" value="${E(f.time)}"></div>
        <div class="hl-field"><label>How often</label><div class="hl-chips">${[['daily', 'Every day'], ['alt', 'Every other day'], ['days', 'Pick days']].map(x => `<button class="hl-chip ${f.freq === x[0] ? 'on' : ''}" data-freq="${x[0]}">${x[1]}</button>`).join('')}</div></div>
        ${f.freq === 'days' ? `<div class="hl-field"><div class="hl-chips">${DAYN.map((d, i) => `<button class="hl-chip ${f.days.includes(i) ? 'on' : ''}" data-day="${i}">${d}</button>`).join('')}</div></div>` : ''}
        <div class="hl-field"><label for="cp_note">How to use it (optional)</label><textarea id="cp_note" maxlength="140" placeholder="Example: 5 drops on the scalp, massage 2 minutes">${E(f.note)}</textarea></div>
        <button class="hl-btn" id="cp_save" style="margin-top:8px">${cur ? 'Save changes' : 'Add to my routine'}</button>
        <div id="cp_msg"></div></div>`;
    };
    const grab = () => { f.name = body.querySelector('#cp_name').value.trim(); f.time = body.querySelector('#cp_time').value || f.time; f.note = body.querySelector('#cp_note').value.trim(); };
    let touched = !!cur;
    const guess = n => { n = n.toLowerCase(); return /shampoo|wash|cleanser|soap/.test(n) ? 'shampoo' : /serum|tonic|spray|minox/.test(n) ? 'serum' : /oil/.test(n) ? 'oil' : /tablet|capsule|vitamin|biotin|supplement|gummy|zinc|iron|omega/.test(n) ? 'supp' : /tea|juice|drink|powder|seed|nuts|food|shake/.test(n) ? 'food' : /roller|comb|brush|device|massager|laser/.test(n) ? 'tool' : null; };
    draw();
    body.addEventListener('change', e => { if (e.target.id === 'cp_name' && !touched) { const g = guess(e.target.value); if (g && g !== f.cat) { const was = cat(f.cat)[3]; f.cat = g; body.querySelectorAll('[data-cat]').forEach(b => b.classList.toggle('on', b.dataset.cat === g)); const ti = body.querySelector('#cp_time'); if (!cur && ti && ti.value === was) { ti.value = cat(g)[3]; f.time = ti.value; } } } });
    body.addEventListener('click', e => {
      const c = e.target.closest('[data-cat]'), q = e.target.closest('[data-freq]'), d = e.target.closest('[data-day]');
      if (c) { touched = true; grab(); const was = cat(f.cat)[3]; f.cat = c.dataset.cat; if (!cur && f.time === was) f.time = cat(f.cat)[3]; draw(); }
      else if (q) { grab(); f.freq = q.dataset.freq; draw(); }
      else if (d) { grab(); const i = +d.dataset.day; f.days = f.days.includes(i) ? f.days.filter(x => x !== i) : f.days.concat(i); draw(); }
      else if (e.target.closest('#cp_save')) {
        grab();
        if (!f.name) { body.querySelector('#cp_msg').innerHTML = window.HL.msgHtml('err', 'Enter the product name.'); return; }
        if (f.freq === 'days' && !f.days.length) { body.querySelector('#cp_msg').innerHTML = window.HL.msgHtml('err', 'Pick at least one day.'); return; }
        const L = list();
        if (cur) { Object.assign(L.find(p => p.id === cur.id), f); }
        else L.push(Object.assign({}, f, { id: Date.now().toString(36), on: true, at: Date.now() }));
        save(L); window.HL.closePage(); window.HL.toast(cur ? 'Product updated' : f.name + ' added to your routine', 'ok');
        if (done) done(); rerender();
      }
    });
  }

  /* ---------- Manage list ---------- */
  function ownList() {
    const L = list();
    return L.length ? L.map(p => `<div class="hl-cp"><div class="em">${cat(p.cat)[2]}</div><div><b>${E(p.name)}</b><small>${E(describe(p))}${p.on === false ? ' (paused)' : ''}</small></div><button class="mini" data-cp="edit" data-id="${p.id}">Edit</button><button class="mini quiet" data-cp="del" data-id="${p.id}">Remove</button></div>`).join('') : '<div class="hl-empty">No products of your own yet.</div>';
  }
  function manage() {
    const w = window.HL.page('', { title: 'My products' });
    const body = w.querySelector('.hl-pg-body');
    const have = () => { let H = {}; try { H = haveMap(); } catch (e) {} const S = window.SHOP || []; return S.filter(s => H[s[0]]).length + ' of ' + S.length; };
    const draw = () => {
      body.innerHTML = `<div class="hl-sec" style="margin-top:2px">From the app list</div>
        <div class="hl-list"><button class="hl-li" data-cp="survey"><svg viewBox="0 0 24 24"><path d="M5 7h14l-1.5 11a2 2 0 0 1-2 1.7h-7a2 2 0 0 1-2-1.7zM9 7a3 3 0 0 1 6 0"/></svg><span><b>What I have</b><small>${have()} items ticked</small></span><i>›</i></button></div>
        <div class="hl-sec">My own products</div><div class="hl-list" id="cp_list">${ownList()}</div>
        <button class="hl-btn" data-cp="add" style="margin-top:16px">+ Add a product</button>`;
    };
    draw();
    body.addEventListener('click', async e => {
      const b = e.target.closest('[data-cp]'); if (!b) return; const a = b.dataset.cp;
      if (a === 'add') openForm(draw);
      if (a === 'edit') openForm(draw, b.dataset.id);
      if (a === 'survey') openSurvey(draw);
      if (a === 'del') { if (await window.HL.confirmBox('Remove this product?', 'It is removed from your routine and reminders.', 'Remove', true)) { save(list().filter(p => p.id !== b.dataset.id)); rerender(); draw(); } }
    });
  }

  /* ---------- "What I have" picker (page version) ---------- */
  function openSurvey(done) {
    const S = window.SHOP || [];
    let H = {}; try { H = haveMap(); } catch (e) {}
    const cats = []; S.forEach(s => { if (!cats.includes(s[1])) cats.push(s[1]); });
    const w = window.HL.page('', { title: 'What I have' });
    const body = w.querySelector('.hl-pg-body');
    body.innerHTML = `<p class="hl-note" style="margin:0 2px 4px">Tick everything you already own. The plan marks tasks that need something you do not have.</p>
      ${cats.map(c => `<div class="hl-cat">${E(c)}</div>${S.filter(s => s[1] === c).map(s => `<button class="hl-pick ${H[s[0]] ? 'on' : ''}" data-id="${E(s[0])}"><span class="hl-box"></span><span><b>${E(s[2])}</b><small>${E(s[4])}</small></span></button>`).join('')}`).join('')}
      <button class="hl-btn" id="sv_save" style="margin-top:18px">Save</button>`;
    body.addEventListener('click', async e => {
      const b = e.target.closest('.hl-pick[data-id]');
      if (b) { b.classList.toggle('on'); return; }
      if (e.target.closest('#sv_save')) {
        const ids = [...body.querySelectorAll('.hl-pick.on')].map(x => x.dataset.id);
        try { if (window.Cloud && window.Cloud.ready) await window.Cloud.saveSurvey(ids); else { const o = {}; S.forEach(s => { o[s[0]] = ids.includes(s[0]); }); localStorage.setItem('have', JSON.stringify(o)); localStorage.setItem('onboarded', '1'); } }
        catch (er) {}
        window.HL.closePage(); window.HL.toast('Shopping list updated', 'ok'); if (done) done(); rerender();
      }
    });
  }

  /* ---------- Shop tab: block under the list ---------- */
  function inject() {
    if (typeof tab === 'undefined' || tab !== 'shop') return;
    const sh = document.querySelector('#app .sheet'); if (!sh || sh.querySelector('#hl_own')) return;
    sh.insertAdjacentHTML('beforeend', `<div class="sec hl-own" id="hl_own"><h2>My own products (${list().length})</h2><div class="hl-list">${ownList()}</div><button class="hl-btn" data-cp="add" style="margin-top:12px">+ Add a product that is not listed</button></div>`);
  }
  const R0 = window.render;
  if (typeof R0 === 'function') window.render = function () { const r = R0.apply(this, arguments); try { inject(); } catch (e) { console.error(e); } return r; };

  document.addEventListener('click', async e => {
    const b = e.target.closest('#hl_own [data-cp]'); if (!b) return; const a = b.dataset.cp;
    if (a === 'add') openForm();
    if (a === 'edit') openForm(null, b.dataset.id);
    if (a === 'del') { if (await window.HL.confirmBox('Remove this product?', 'It is removed from your routine and reminders.', 'Remove', true)) { save(list().filter(p => p.id !== b.dataset.id)); rerender(); } }
  });

  window.HLCustom = { list, describe, openForm, manage, openSurvey, CATS };
})();
