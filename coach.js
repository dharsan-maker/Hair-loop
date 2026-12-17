/* Hair Loop - Halo, your routine coach.
   Full-page questions about you, hair, skin, exercise and your day; builds
   a routine that fits (default 14-day Loop, a light Normal routine, or a
   custom one); friendly coaching messages; skin care and exercise pages.
   Everything is additive: with "14-day Loop" selected the original plan is
   untouched. Halo gives routine and lifestyle guidance, never medical advice. */
(() => {
  const E = s => window.HL.esc(s);
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const P = () => { try { const v = JSON.parse(localStorage.getItem('prof')); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } };
  const IDS = ['cr_wake', 'cr_wash', 'cr_oil', 'cr_mas', 'cr_prot', 'cr_photo', 'cr_wind', 'cr_bed', 'sk_am', 'sk_pm', 'sk_wk', 'ex_s', 'cw_1', 'cw_2', 'cw_3', 'cw_4'];
  const syncWT = () => { try { if (typeof WT !== 'undefined') IDS.forEach(i => { WT[i] = i === 'cr_bed' ? 2 : 1; }); } catch (e) {} };
  // Every saved change starts a new "epoch", so past days keep the plan that
  // was really in force then and old scores never change retroactively.
  const saveP = o => {
    if (o.done) {
      const snap = JSON.parse(JSON.stringify(o)); delete snap.hist; const h = (o.hist || []).slice(), t = TODAY();
      if (h.length && h[h.length - 1].from === t) h[h.length - 1].p = snap; else h.push({ from: t, p: snap });
      o.hist = h.slice(-40);
    }
    localStorage.setItem('prof', JSON.stringify(o)); syncWT();
  };
  const epochFor = (p, s) => { const h = p.hist || []; let r = null; h.forEach(e => { if (e.from <= s) r = e.p; }); return r; };
  syncWT();
  const tm = s => { const m = /^(\d{1,2}):(\d{2})/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const hm = n => { n = ((Math.round(n) % 1440) + 1440) % 1440; return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); };
  const t12 = s => { const [h, m] = String(s).split(':').map(Number); return ((h % 12) || 12) + ':' + String(m || 0).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'); };
  const ageOf = dob => { if (!dob) return null; const d = new Date(dob + 'T12:00:00'); if (isNaN(d)) return null; const n = new Date(); let a = n.getFullYear() - d.getFullYear(); const m = n.getMonth() - d.getMonth(); if (m < 0 || (m === 0 && n.getDate() < d.getDate())) a--; return a >= 0 && a < 120 ? a : null; };
  const nameOf = p => (p.call || (window.Cloud && Cloud.displayName && Cloud.displayName()) || 'there').trim().split(' ')[0];

  // General hydration guide by age and gender (fluids from water, tea, buttermilk and so on).
  function water(p) {
    const a = ageOf(p.dob), g = p.gender; if (a == null) return null;
    let L = a < 9 ? 1.2 : a < 14 ? 1.8 : a < 19 ? (g === 'Male' ? 2.6 : g === 'Female' ? 1.9 : 2.2) : (g === 'Male' ? 3.0 : g === 'Female' ? 2.2 : 2.6);
    return { L, glasses: Math.round(L * 1000 / 250) };
  }
  function sleepNote(bed, wake) {
    const b = tm(bed), w = tm(wake); if (b == null || w == null) return null;
    const h = (((w - b) % 1440) + 1440) % 1440 / 60;
    let msg, tone = 'ok';
    if (h < 6.5) { msg = `That is only ${h.toFixed(1)} hours. Hair and skin repair during sleep. Aim for 7 to 8 hours.`; tone = 'err'; }
    else if (h < 7) { msg = `${h.toFixed(1)} hours is a little short. Try for 7 to 8 hours.`; tone = 'info'; }
    else if (h > 9.5) { msg = `${h.toFixed(1)} hours is long. A steady 7 to 9 hours works best.`; tone = 'info'; }
    else msg = `${h.toFixed(1)} hours. That is a healthy amount.`;
    const late = b >= 23 * 60 || b < 4 * 60;
    if (late) { msg += ' A bedtime after 11 PM is late. Try to be asleep by 10:30 PM.'; tone = tone === 'err' ? 'err' : 'info'; }
    return { h, msg, tone };
  }

  /* ---------------- your day, in minutes ---------------- */
  function life(p) {
    const d = p.day || {}, wake = tm(d.wake) ?? 360, bed = tm(d.bed) ?? 1350, role = d.role || 'At home';
    const out = role !== 'At home' && tm(d.ws) != null && tm(d.we) != null;
    const trv = +d.trv || 0, ws = tm(d.ws), we = tm(d.we);
    return { has: !!p.day, wake, bed, role, out, ws, we, trv, leave: out ? ws - trv : null, home: out ? we + trv : null, bath: tm(d.bath) ?? wake + 30, lunch: tm(d.lunch) ?? 780, dinner: tm(d.dinner) ?? 1230, wdays: d.wd === 'Mon to Sat' ? [1, 2, 3, 4, 5, 6] : d.wd === 'Every day' ? [0, 1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5] };
  }
  const free = (D, t) => (D.out && t >= D.leave - 5 && t < D.home) ? D.home + 15 : t;

  /* ---------------- routine builder ---------------- */
  function hairItems(p, D) {
    const L = [], sc = p.scalp || 'Not sure', hair = p.hair || '', cons = p.concerns || [];
    const dand = cons.includes('Dandruff') || cons.includes('Itchy scalp'), fall = cons.includes('Hair fall') || cons.includes('Thinning') || cons.includes('Slow growth'), dry = sc === 'Dry' || cons.includes('Dryness or frizz');
    let n = sc === 'Oily' ? 3 : sc === 'Dry' ? 2 : 2; if (dand && n < 3 && sc !== 'Dry') n = 3; if ((hair === 'Curly' || hair === 'Coily') && n > 2) n = 2; if (cons.includes('Greasy roots') && n < 3) n = 3;
    const wd = n === 1 ? [0] : n === 2 ? [1, 4] : [1, 3, 5];
    const bathMin = free(D, D.bath);
    let wnote = sc === 'Oily' ? 'Massage the scalp with your fingertips for 2 minutes, rinse well. Condition only the lengths.' : dry ? 'Use a gentle shampoo on the scalp, then a conditioner on the lengths. Use lukewarm water.' : 'Shampoo the scalp, rinse well and condition the lengths.';
    if (dand) wnote = 'Use an anti-dandruff shampoo as its label says and leave it on 3 minutes. If flakes or itch last for weeks, a dermatologist can check.';
    L.push({ id: 'cr_wake', t: hm(D.wake + 10), name: 'Drink a glass of water', note: 'Start the day hydrated before tea or coffee.', tag: 'Hair', freq: 'daily' });
    L.push({ id: 'cr_wash', t: hm(bathMin), name: 'Hair wash day', note: wnote, tag: 'Hair', freq: 'days', days: wd });
    const oilN = (p.oil || '') === 'Never' ? 0 : (dry || fall || (p.oil && p.oil !== 'Never')) ? 1 : 0;
    if (oilN && sc !== 'Oily') L.push({ id: 'cr_oil', t: hm(free(D, 1260)), name: 'Warm oil massage', note: 'Warm a little oil, massage the scalp for 5 minutes, leave 1 hour or overnight, wash next day.', tag: 'Hair', freq: 'days', days: wd.map(x => (x + 6) % 7).slice(0, 1) });
    const massage = fall || dand || p.mode === 'custom';
    L.push({ id: 'cr_mas', t: hm(D.bed - 40), name: 'Scalp massage, 5 minutes', note: 'Slow circles with fingertips. No nails. Skip it on the evening you oil.', tag: 'Hair', freq: massage ? 'daily' : 'days', days: [1, 3, 6] });
    if (fall || p.mode === 'custom') L.push({ id: 'cr_prot', t: hm(D.lunch), name: 'Protein with lunch', note: 'Add dal, eggs, curd, paneer, sprouts or soya to this meal.', tag: 'Hair', freq: 'daily' });
    if (cons.length && !cons.includes('No problem')) L.push({ id: 'cr_photo', t: hm(D.wake + 60), name: 'Weekly progress photos', note: 'Same place, same light, dry hair: front, top, crown and sides.', tag: 'Hair', freq: 'days', days: [0] });
    L.push({ id: 'cr_wind', t: hm(D.bed - 30), name: 'Wind down', note: 'Phone away, lights low, no heavy screen time.', tag: 'Sleep', freq: 'daily' });
    L.push({ id: 'cr_bed', t: hm(D.bed), name: 'Lights out', note: 'A steady bedtime helps hair and skin recover.', tag: 'Sleep', freq: 'daily' });
    return L;
  }
  function waterItems(p, D, mode) {
    if (!D.has) return [];
    const W = water(p), g = W ? `Aim for about ${W.L.toFixed(1)} L of fluids today.` : 'Keep sipping water through the day.';
    const times = D.out ? [D.ws + 120, D.ws + 240, D.home + 10, D.home + 180] : [D.wake + 150, D.wake + 330, D.wake + 570, D.wake + 750];
    const ok = t => t > D.wake + 60 && (D.out && t < D.home ? t < D.we : t < D.bed - 90);
    return times.filter(ok).slice(0, 4).map((t, i) => ({ id: 'cw_' + (i + 1), t: hm(t), name: 'Water break', note: D.out && i < 2 ? 'Use your break to have a glass of water. ' + g : g, tag: 'Water', freq: 'daily' }));
  }
  function skinItems(p, D) {
    const s = p.skin || {}, ty = s.type || 'Not sure', con = s.concerns || [];
    const am = ty === 'Oily' ? 'Gel cleanser, light gel moisturiser, matte sunscreen SPF 30 or higher.' : ty === 'Dry' ? 'Creamy cleanser, rich moisturiser, hydrating sunscreen SPF 30 or higher.' : ty === 'Sensitive' ? 'Mild fragrance-free cleanser, simple moisturiser, mineral sunscreen SPF 30 or higher.' : 'Gentle cleanser, light moisturiser, sunscreen SPF 30 or higher.';
    let pm = 'Cleanse well (twice if you wore sunscreen), then moisturise.';
    if (con.includes('Acne')) pm += ' Use spot products only as their label says. Do not pick pimples.';
    if (con.includes('Dark spots') || con.includes('Tan') || con.includes('Dullness')) pm += ' Use your brightening or treatment product as its label says.';
    if (con.includes('Dryness')) pm += ' Add a second thin layer of moisturiser.';
    const spf = s.spf === 'Never' ? ' Daily sunscreen is the biggest step against tan and dark spots.' : '';
    const wk = ty === 'Oily' ? [0, 3] : [0];
    return [
      { id: 'sk_am', t: hm(free(D, D.bath + 10)), name: 'Skin care: morning', note: am + spf + ' Patch test any new product on your inner arm first.', tag: 'Skin', freq: 'daily' },
      { id: 'sk_pm', t: hm(D.bed - 50), name: 'Skin care: night', note: pm, tag: 'Skin', freq: 'daily' },
      { id: 'sk_wk', t: hm(D.bed - 70), name: ty === 'Sensitive' ? 'Gentle hydrating mask' : 'Exfoliate gently, then hydrate', note: ty === 'Sensitive' ? 'Use a soothing mask. Skip any scrub.' : 'Use a mild exfoliant once and follow with moisturiser. Skip it if your skin is irritated.', tag: 'Skin', freq: 'days', days: wk }
    ];
  }
  const EXG = { 'Stay active': ['Brisk walk or easy jog', 'Bodyweight circuit', 'Yoga and stretching'], 'Lose fat': ['Cardio: brisk walk, jog or cycle', 'Full body strength circuit', 'Cardio intervals', 'Core and mobility'], 'Build strength': ['Upper body strength', 'Lower body strength', 'Full body strength', 'Core and mobility'], 'Flexibility and calm': ['Yoga flow', 'Stretch and mobility', 'Easy walk and breathing'] };
  function exItems(p, D) {
    const e = p.ex || {}, n = Math.min(6, Math.max(2, +e.days || 3)), min = +e.min || 30, goal = e.goal || 'Stay active', S = EXG[goal] || EXG['Stay active'];
    const wd = { 2: [2, 5], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6] }[n];
    const where = e.where || 'Home', lv = e.level || 'Beginner';
    const how = where === 'Gym' ? 'Machines or free weights, 2 to 3 sets.' : where === 'Outdoors' ? 'Walk, run or cycle outside.' : 'Squats, push-ups (knees is fine), lunges and plank.';
    const easy = lv === 'Beginner' ? ' Keep it easy: you should be able to talk.' : '';
    const t = e.time === 'Morning' ? free(D, D.wake + 50) : e.time === 'Night' ? D.bed - 120 : (D.out ? D.home + 40 : 1080);
    const by = {}; wd.forEach((d, i) => { by[d] = { name: S[i % S.length], note: `${min} minutes: 5 warm up, main work, 5 cool down. ${how}${easy}${e.limit ? ' Stop if you feel pain. Check with your doctor first because of your injury or condition.' : ''}` }; });
    return [{ id: 'ex_s', t: hm(t), name: 'Workout', note: '', tag: 'Exercise', freq: 'days', days: wd, by }];
  }
  function items(p, mode) {
    mode = mode || p.mode || 'loop'; const D = life(p), L = [];
    if (mode !== 'loop') hairItems(Object.assign({}, p, { mode }), D).forEach(x => L.push(x));
    waterItems(p, D, mode).forEach(x => L.push(x));
    if (p.skin && p.skin.on) skinItems(p, D).forEach(x => L.push(x));
    if (p.ex && p.ex.on) exItems(p, D).forEach(x => L.push(x));
    return L;
  }
  const dueOn = (it, wd) => it.freq === 'daily' ? {} : (it.days || []).includes(wd) ? (it.by && it.by[wd] || {}) : null;

  // Hook into the plan. "14-day Loop" keeps every original task.
  const T1 = window.tasks;
  if (typeof T1 === 'function') {
    window.tasks = function (d, s) {
      let t = T1.apply(this, arguments);
      try {
        const p0 = P(); if (!p0.done) return t;
        s = s || (typeof TODAY === 'function' ? TODAY() : '');
        const p = epochFor(p0, s); if (!p) return t;
        if (p.mode === 'normal' || p.mode === 'custom') t = t.filter(x => String(x[1]).indexOf('cp_') === 0);
        const wd = new Date(s + 'T12:00:00').getDay();
        items(p).forEach(it => { const r = dueOn(it, wd); if (r) t.push([it.t, it.id, r.name || it.name, r.note || it.note, it.tag, '']); });
        t.sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0));
      } catch (e) { console.error(e); }
      return t;
    };
  }

  /* ---------------- coach messages ---------------- */
  const missedOn = s => { try { const st = get('start', null); if (!st || diff(s, st) < 0 || isPaused(s)) return []; const d = dayOf(s); if (!d) return []; const D = get('done:' + s, []), K = get('skip:' + s, []); return tasks(d, s).filter(x => wt(x) > 0 && !D.includes(x[1]) && !K.includes(x[1])).map(x => ({ id: x[1], name: x[2], day: s })); } catch (e) { return []; } };
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  function coachHtml(compact) {
    const p = P(), name = nameOf(p), t = TODAY(), hr = new Date().getHours(), tone = p.tone || 'balanced';
    const greet = hr < 5 ? 'Hello' : hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    const st = get('start', null); const L = [];
    if (st && dayOf(t)) {
      const T = tasks(dayOf(t), t), D = get('done:' + t, []), K = get('skip:' + t, []), open = T.filter(x => wt(x) > 0 && !D.includes(x[1]) && !K.includes(x[1]));
      const now = new Date().getHours() * 60 + new Date().getMinutes(), nx = open.find(x => (tm(x[0]) ?? 0) >= now) || open[0];
      L.push(`${greet}, ${name}!` + (open.length ? ` You have ${open.length} step${open.length > 1 ? 's' : ''} left today.${nx ? ` Next: ${nx[2]} at ${t12(nx[0])}.` : ''}` : ' You finished today\'s steps. I am proud of you.'));
    } else L.push(`${greet}, ${name}!`);
    const m1 = missedOn(addD(t, -1)), m2 = missedOn(addD(t, -2)).filter(x => !m1.some(y => y.id === x.id)), miss = m1.concat(m2).slice(0, 3);
    if (miss.length) { const nm = list(miss.map(x => x.name)); L.push(tone === 'strict' ? `${name}, you missed ${nm}. A routine only works when you follow it. Why did that happen?` : tone === 'gentle' ? `${nm} did not get done. No stress. What made it hard?` : `You missed ${nm}. Once is fine, but it must not become a habit. What got in the way?`); }
    const sr = (() => { try { return streak(); } catch (e) { return 0; } })(); if (sr >= 3) L.push(`${sr} days in a row. Keep going.`);
    const sl = sleepNote((p.day || {}).bed, (p.day || {}).wake); if (sl && (tm((p.day || {}).bed) >= 1380 || sl.h < 7) && !compact) L.push('Your sleep plan needs work: ' + sl.msg);
    return { lines: L, miss };
  }
  function planCard() {
    const p = P();
    if (!p.done) return `<div class="hs-card" id="hl_coach"><div class="hs-row"><div class="hs-ava">H</div><div><b>Meet Halo, your coach</b><small>Answer a few questions and Halo shapes a routine that fits your hair, skin, exercise and day.</small></div></div><button class="hl-btn" data-hs="start" style="margin-top:12px">Start (about 3 minutes)</button></div>`;
    const c = coachHtml(true);
    return `<div class="hs-card" id="hl_coach"><div class="hs-row"><div class="hs-ava">H</div><div class="hs-say">${c.lines.map(l => `<p>${E(l)}</p>`).join('')}</div></div>${c.miss.length ? `<div class="hs-chips">${c.miss.map(m => `<button class="hl-chip" data-hs="why" data-day="${m.day}" data-id="${E(m.id)}">Why: ${E(m.name)}</button>`).join('')}</div>` : ''}<button class="hl-btn ghost sm" data-hs="hub" style="margin-top:10px;width:100%">Open Halo</button></div>`;
  }
  const R0 = window.render;
  if (typeof R0 === 'function') window.render = function () {
    const r = R0.apply(this, arguments);
    try { if (typeof tab !== 'undefined' && tab === 'plan' && get('start', null)) { const sh = document.querySelector('#app .sheet'); if (sh && !sh.querySelector('#hl_coach')) sh.insertAdjacentHTML('afterbegin', planCard()); } } catch (e) { console.error(e); }
    return r;
  };

  /* ---------------- questions ---------------- */
  const INFO = {
    scalp: ['How do I find my scalp type?', '<p>Wash with a mild shampoo and use no oil, serum or styling product. Do not wash again for 24 hours, then look at your roots and feel your scalp.</p><ul><li><b>Oily:</b> roots look greasy or flat, scalp feels slick.</li><li><b>Dry:</b> scalp feels tight or itchy, with small white flakes.</li><li><b>Normal:</b> roots look fine and comfortable, no flakes.</li><li><b>Combination:</b> oily at the roots but dry on the lengths and ends.</li></ul><p>Not sure? Pick Not sure and Halo starts with a balanced plan.</p>'],
    hair: ['How do I tell my hair type?', '<p>Wash, let your hair air dry with no product and look at it.</p><ul><li><b>Straight:</b> falls flat with no curve.</li><li><b>Wavy:</b> a loose S shape.</li><li><b>Curly:</b> clear spirals or ringlets.</li><li><b>Coily:</b> tight small coils or zigzags.</li></ul>'],
    concerns: ['Dandruff or dry scalp?', '<p>Dandruff flakes are often larger, white to yellowish, and the scalp can look oily or red. Dry scalp flakes are small, white and fine, and the scalp feels tight. Both can itch.</p><p>If flakes or itching last for weeks, or the scalp is red, painful or patchy, a dermatologist can check it.</p>'],
    hf: ['About hair fall', '<p>Losing about 50 to 100 hairs a day is common. Shedding after illness, stress, weight loss or poor sleep often settles over time.</p><p>Halo cannot diagnose hair loss. A dermatologist can check the cause and pattern. Your answers only help Halo plan your routine.</p>'],
    skin: ['How do I find my skin type?', '<p>Wash your face with a gentle cleanser, pat dry and apply nothing. Check after 30 minutes.</p><ul><li><b>Oily:</b> shiny all over.</li><li><b>Dry:</b> tight or flaky.</li><li><b>Combination:</b> shiny forehead and nose only.</li><li><b>Normal:</b> comfortable.</li><li><b>Sensitive:</b> stings, turns red or itches with many products.</li></ul>'],
    ex: ['Before you start exercising', '<p>If you have an injury, a heart or breathing problem, or you are pregnant, check with your doctor before starting a new exercise plan. Stop if you feel pain, dizziness or chest discomfort.</p>']
  };
  const Y = [[true, 'Yes'], [false, 'No']];
  const STEPS = [
    { id: 'intro', sec: 'Welcome', intro: 1 },
    { id: 'call', sec: 'About you', title: 'What should I call you?', sub: 'I am Halo, your coach. Tell me your name or a nickname.', req: 1, f: [{ k: 'call', t: 'text', ph: 'Your name or nickname', max: 30 }] },
    { id: 'dob', sec: 'About you', title: 'When were you born?', sub: 'Halo works out your age to give you the right guidance.', f: [{ k: 'dob', t: 'date' }], x: A => { const a = ageOf(A.dob); return a == null ? '' : `<div class="hl-msg ok"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/></svg><span>You are ${a} years old.</span></div>`; } },
    { id: 'gender', sec: 'About you', title: 'Are you male or female?', sub: 'It helps with water and exercise guidance.', f: [{ k: 'gender', t: 'one', o: [['Male'], ['Female'], ['Prefer not to say']] }] },
    { id: 'wt', sec: 'About you', title: 'What is your weight?', sub: 'Optional. It sets your protein goal.', f: [{ k: 'wt', t: 'num', ph: 'Weight in kg', min: 20, max: 250 }] },
    { id: 'scalp', sec: 'Hair and scalp', title: 'What is your scalp type?', sub: 'Choose what fits you best.', info: 'scalp', f: [{ k: 'scalp', t: 'one', o: [['Oily', 'Greasy roots, needs frequent washing'], ['Normal', 'Comfortable, no flakes'], ['Dry', 'Tight, itchy or flaky'], ['Combination', 'Oily roots, dry ends'], ['Not sure']] }] },
    { id: 'hair', sec: 'Hair and scalp', title: 'What is your hair type?', info: 'hair', f: [{ k: 'hair', t: 'one', o: [['Straight'], ['Wavy'], ['Curly'], ['Coily']] }] },
    { id: 'concerns', sec: 'Hair and scalp', title: 'What problems do you have?', sub: 'Pick all that apply.', info: 'concerns', f: [{ k: 'concerns', t: 'many', o: [['Dandruff'], ['Itchy scalp'], ['Hair fall'], ['Thinning'], ['Dryness or frizz'], ['Greasy roots'], ['Slow growth'], ['Split ends'], ['No problem']] }] },
    { id: 'hf', sec: 'Hair and scalp', title: 'About your hair fall', sub: 'Halo plans the routine only. It does not diagnose.', info: 'hf', show: A => (A.concerns || []).some(c => c === 'Hair fall' || c === 'Thinning'), f: [{ k: 'hfDur', t: 'one', lab: 'For how long?', o: [['Less than a month'], ['1 to 3 months'], ['3 to 6 months'], ['More than 6 months']] }, { k: 'hfPat', t: 'many', lab: 'Where do you notice it?', o: [['Hairline'], ['Crown'], ['Parting'], ['All over'], ['Not sure']] }, { k: 'hfDoc', t: 'one', lab: 'Has a doctor checked it?', o: [['Yes'], ['Not yet']] }] },
    { id: 'wash', sec: 'Hair and scalp', title: 'Your hair habits today', sub: 'So Halo knows where you start.', f: [{ k: 'washNow', t: 'one', lab: 'How often do you wash your hair?', o: [['Every day'], ['Every other day'], ['2 to 3 times a week'], ['Once a week']] }, { k: 'oil', t: 'one', lab: 'How often do you oil your hair?', o: [['Never'], ['Once a week'], ['2 to 3 times a week']] }] },
    { id: 'skinq', sec: 'Skin care', title: 'Add a skin care routine?', sub: 'Optional. You can switch it on or off any time.', f: [{ k: 'skin.on', t: 'one', bool: 1, o: [[true, 'Yes, add skin care', 'Morning, night and weekly steps'], [false, 'No, hair only']] }] },
    { id: 'skin1', sec: 'Skin care', title: 'What is your skin type?', info: 'skin', show: A => A.skin && A.skin.on, f: [{ k: 'skin.type', t: 'one', o: [['Oily'], ['Dry'], ['Combination'], ['Normal'], ['Sensitive'], ['Not sure']] }] },
    { id: 'skin2', sec: 'Skin care', title: 'Skin goals and sunscreen', show: A => A.skin && A.skin.on, f: [{ k: 'skin.concerns', t: 'many', lab: 'What do you want to improve?', o: [['Acne'], ['Dark spots'], ['Tan'], ['Dullness'], ['Dryness'], ['Oiliness'], ['None']] }, { k: 'skin.spf', t: 'one', lab: 'Do you use sunscreen?', o: [['Every day'], ['Sometimes'], ['Never']] }] },
    { id: 'exq', sec: 'Exercise', title: 'Add an exercise plan?', sub: 'Optional. Halo plans simple weekly workouts.', info: 'ex', f: [{ k: 'ex.on', t: 'one', bool: 1, o: [[true, 'Yes, plan my workouts'], [false, 'No, not now']] }] },
    { id: 'ex1', sec: 'Exercise', title: 'Your exercise goal', show: A => A.ex && A.ex.on, f: [{ k: 'ex.level', t: 'one', lab: 'Your level', o: [['Beginner', 'New or restarting'], ['Some experience'], ['Regular', 'I train often']] }, { k: 'ex.goal', t: 'one', lab: 'Your goal', o: [['Stay active'], ['Lose fat'], ['Build strength'], ['Flexibility and calm']] }] },
    { id: 'ex2', sec: 'Exercise', title: 'Plan your week', show: A => A.ex && A.ex.on, f: [{ k: 'ex.days', t: 'one', lab: 'Days per week', o: [[2], [3], [4], [5], [6]], compact: 1 }, { k: 'ex.min', t: 'one', lab: 'Minutes per session', o: [[15], [20], [30], [45], [60]], compact: 1 }, { k: 'ex.where', t: 'one', lab: 'Where', o: [['Home'], ['Gym'], ['Outdoors']], compact: 1 }, { k: 'ex.time', t: 'one', lab: 'When', o: [['Morning'], ['Evening'], ['Night']], compact: 1 }, { k: 'ex.limit', t: 'one', bool: 1, lab: 'Any injury or health condition?', o: [[true, 'Yes'], [false, 'No']], compact: 1 }] },
    { id: 'sleep', sec: 'Your day', title: 'Your sleep', sub: 'When do you usually sleep and wake up?', f: [{ k: 'day.bed', t: 'time', lab: 'Bedtime' }, { k: 'day.wake', t: 'time', lab: 'Wake up time' }], x: A => { const n = sleepNote((A.day || {}).bed, (A.day || {}).wake); return n ? window.HL.msgHtml(n.tone, n.msg) : ''; } },
    { id: 'role', sec: 'Your day', title: 'What do you do in the day?', f: [{ k: 'day.role', t: 'one', o: [['Student'], ['Working'], ['Student and working'], ['At home']] }] },
    { id: 'sched', sec: 'Your day', title: 'Your college or work time', sub: 'Halo plans around it and reminds you to drink water in your breaks.', show: A => A.day && A.day.role && A.day.role !== 'At home', f: [{ k: 'day.ws', t: 'time', lab: 'Starts at' }, { k: 'day.we', t: 'time', lab: 'Ends at' }, { k: 'day.wd', t: 'one', lab: 'Days', o: [['Mon to Fri'], ['Mon to Sat'], ['Every day']], compact: 1 }, { k: 'day.trv', t: 'num', lab: 'Travel time each way (minutes)', ph: 'Minutes', min: 0, max: 300 }] },
    { id: 'bath', sec: 'Your day', title: 'Bath and meals', sub: 'Halo fits hair wash and skin care around these.', f: [{ k: 'day.bath', t: 'time', lab: 'Usual bath time' }, { k: 'day.lunch', t: 'time', lab: 'Lunch time' }, { k: 'day.dinner', t: 'time', lab: 'Dinner time' }] },
    { id: 'mode', sec: 'Your routine', title: 'Choose your hair routine', sub: 'You can change this later.', f: [{ k: 'mode', t: 'one', lbl: 1, o: [['loop', '14-day Loop', 'The full original plan: oil, ketoconazole wash, dermaroller and more'], ['normal', 'Normal routine', 'Light and simple: about two washes a week, scalp massage, water and sleep'], ['custom', 'Build mine', 'Halo builds it from your scalp, problems, habits and daily schedule']] }] },
    { id: 'rname', sec: 'Your routine', title: 'Name your routine', sub: 'Give it a name you like.', show: A => A.mode === 'normal' || A.mode === 'custom', f: [{ k: 'rname', t: 'text', ph: 'My routine', max: 30 }] },
    { id: 'review', sec: 'Your routine', review: 1 }
  ];

  /* ---------------- survey screen ---------------- */
  let S = null;
  const gv = (A, k) => k.split('.').reduce((o, x) => (o == null ? undefined : o[x]), A);
  const sv = (A, k, v) => { const a = k.split('.'); let o = A; a.slice(0, -1).forEach(x => { o = o[x] = o[x] || {}; }); o[a[a.length - 1]] = v; };
  const vis = () => STEPS.filter(s => !s.show || s.show(S.A));
  const same = (a, b) => String(a) === String(b);

  function fieldHtml(f) {
    const v = gv(S.A, f.k), lab = f.lab ? `<div class="hs-lab">${E(f.lab)}</div>` : '';
    if (f.t === 'one' || f.t === 'many') {
      const tiles = f.o.map(o => {
        const val = o[0], on = f.t === 'many' ? (v || []).includes(val) : same(v, val);
        const label = (f.bool || f.lbl) ? o[1] : String(val), sub = (f.bool || f.lbl) ? o[2] : o[1];
        return `<button class="hs-t ${on ? 'on' : ''} ${f.compact ? 'c' : ''}" data-k="${f.k}" data-v="${E(val)}" data-m="${f.t}" data-b="${f.bool ? 1 : ''}"><span class="hs-ck"></span><span><b>${E(label)}</b>${sub ? `<small>${E(sub)}</small>` : ''}</span></button>`;
      }).join('');
      return `${lab}<div class="${f.compact ? 'hs-grid' : 'hs-list'}">${tiles}</div>`;
    }
    const type = f.t === 'num' ? 'number' : f.t;
    return `<div class="hl-field">${f.lab ? `<label>${E(f.lab)}</label>` : ''}<input class="nopad" data-k="${f.k}" data-t="${f.t}" type="${type}" ${f.t === 'num' ? `inputmode="decimal" min="${f.min ?? 0}" max="${f.max ?? 999}"` : ''} ${f.t === 'text' ? `maxlength="${f.max || 40}"` : ''} placeholder="${E(f.ph || '')}" value="${E(v == null ? '' : v)}"></div>`;
  }
  function reviewHtml() {
    const A = S.A, mode = A.mode || 'loop', its = items(A, mode), W = water(A), D = life(A);
    const daily = its.filter(i => i.freq === 'daily').sort((a, b) => (a.t < b.t ? -1 : 1)), weekly = its.filter(i => i.freq !== 'daily');
    const row = i => `<div class="hs-li"><span class="hs-tm">${t12(i.t)}</span><span><b>${E(i.name)}</b></span></div>`;
    const wrow = i => `<div class="hs-li"><span class="hs-tm">${t12(i.t)}</span><span><b>${E(i.name)}</b><small>${(i.days || []).map(d => DAYS[d]).join(', ')}${i.by ? '. ' + E(Object.values(i.by).map(b => b.name).slice(0, 3).join(', ')) : ''}</small></span></div>`;
    const sl = sleepNote((A.day || {}).bed, (A.day || {}).wake);
    return `<h1>Your plan is ready${A.call ? ', ' + E(A.call.split(' ')[0]) : ''}</h1><p class="hs-sub">${mode === 'loop' ? 'You are using the 14-day Loop. Halo adds your extras on top.' : E(A.rname || 'My routine') + ' replaces the 14-day Loop. You can switch back any time.'}</p>
      ${W ? `<div class="hl-msg info"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.1"/></svg><span>Water guide for you: about ${W.L.toFixed(1)} L of fluids a day (${W.glasses} glasses). More in hot weather or on workout days. This is a general guide, not medical advice.</span></div>` : ''}
      ${sl && sl.tone !== 'ok' ? `<div style="margin-top:10px">${window.HL.msgHtml(sl.tone, sl.msg)}</div>` : ''}
      ${daily.length ? `<div class="hl-cat">Every day</div><div class="hl-list">${daily.map(row).join('')}</div>` : ''}
      ${weekly.length ? `<div class="hl-cat">Each week</div><div class="hl-list">${weekly.map(wrow).join('')}</div>` : ''}
      ${!its.length ? '<p class="hs-sub">Add your sleep and day times to get timed reminders.</p>' : ''}
      <p class="hl-note">Halo gives routine and lifestyle guidance, not medical advice. See a doctor for any medical question.</p>`;
  }
  function draw(keepScroll) {
    const V = vis(), i = Math.min(S.i, V.length - 1), st = V[i], last = i === V.length - 1, body = document.querySelector('#hl-sv .hs-body');
    const y = keepScroll && body ? body.scrollTop : 0;
    let h;
    if (st.intro) h = `<div class="hs-hero"><div class="hs-ava big">H</div><h1>Hi, I am Halo</h1><p class="hs-sub">I am your hair, skin and fitness coach inside Hair Loop. I will ask a few questions about you and your day, then build a routine that fits you.</p><ul class="hs-pts"><li>About 3 minutes</li><li>No medical advice, only routine guidance</li><li>You can change everything later</li></ul></div>`;
    else if (st.review) h = reviewHtml();
    else h = `<h1>${E(st.title)}</h1>${st.sub ? `<p class="hs-sub">${E(st.sub)}</p>` : ''}${st.f.map(fieldHtml).join('')}<div id="hs-x">${st.x ? st.x(S.A) : ''}</div>${st.info ? `<details class="hs-info"><summary>${E(INFO[st.info][0])}</summary><div>${INFO[st.info][1]}</div></details>` : ''}`;
    const pct = Math.round(i / (V.length - 1) * 100);
    document.getElementById('hl-sv').innerHTML = `<div class="hs-top"><div class="hs-tr"><span class="hs-sec">${E(st.sec)}</span><button class="hs-x" data-hs="later">${i ? 'Save and exit' : 'Later'}</button></div><div class="hs-bar"><i style="width:${pct}%"></i></div></div>
      <div class="hs-body">${h}</div>
      <div class="hs-foot">${i ? '<button class="hl-btn ghost" data-hs="back">Back</button>' : '<span></span>'}<button class="hl-btn" data-hs="next">${last ? 'Save and start' : st.intro ? 'Let us start' : 'Continue'}</button></div>`;
    const nb = document.querySelector('#hl-sv .hs-body'); if (nb) nb.scrollTop = y;
    S.i = i;
  }
  function start(fromId) {
    const A = JSON.parse(JSON.stringify(P()));
    if (!A.call && window.Cloud && Cloud.displayName) A.call = Cloud.displayName();
    A.day = Object.assign({ bed: '22:30', wake: '06:00', bath: '07:00', lunch: '13:00', dinner: '20:30', ws: '09:00', we: '17:00', wd: 'Mon to Fri' }, A.day || {});
    S = { A, i: 0 };
    let o = document.getElementById('hl-sv'); if (o) o.remove();
    o = document.createElement('div'); o.id = 'hl-sv'; o.className = 'hs'; document.body.appendChild(o);
    if (fromId) { const k = vis().findIndex(s => s.id === fromId); if (k > 0) S.i = k; }
    draw();
    o.addEventListener('click', onClick); o.addEventListener('input', onInput); o.addEventListener('change', onInput);
  }
  function onInput(e) {
    const el = e.target.closest('input[data-k]'); if (!el) return;
    let v = el.value; if (el.dataset.t === 'num') v = v === '' ? null : +v; sv(S.A, el.dataset.k, v);
    const st = vis()[S.i]; const x = document.getElementById('hs-x'); if (x && st && st.x) x.innerHTML = st.x(S.A);
  }
  function onClick(e) {
    const t = e.target.closest('.hs-t');
    if (t) {
      const k = t.dataset.k; let v = t.dataset.v; if (t.dataset.b) v = v === 'true'; else if (/^\d+$/.test(v) && STEPS.some(s => s.f && s.f.some(f => f.k === k && f.o.some(o => typeof o[0] === 'number')))) v = +v;
      if (t.dataset.m === 'many') { const a = gv(S.A, k) || []; let n = a.includes(v) ? a.filter(x => x !== v) : a.concat(v); if (v === 'No problem' || v === 'None') n = a.includes(v) ? [] : [v]; else n = n.filter(x => x !== 'No problem' && x !== 'None'); sv(S.A, k, n); }
      else sv(S.A, k, v);
      draw(true); return;
    }
    const b = e.target.closest('[data-hs]'); if (!b) return; const a = b.dataset.hs;
    if (a === 'back') { S.i = Math.max(0, S.i - 1); draw(); }
    if (a === 'later') { if (S.i > 0) { const A = S.A; A.draft = 1; const cur = P(); saveP(Object.assign({}, cur, A, { done: cur.done })); } close(); }
    if (a === 'next') {
      const st = vis()[S.i];
      if (st.req && st.f) { const miss = st.f.find(f => f.req !== 0 && !(gv(S.A, f.k) || '').toString().trim()); if (miss) { window.HL.toast('Please fill this in to continue.', 'err'); return; } }
      if (st.review) return finish();
      S.i++; draw(); }
  }
  function close() { const o = document.getElementById('hl-sv'); if (o) o.remove(); S = null; try { render(); } catch (e) {} }
  function finish() {
    const A = S.A; A.done = 1; delete A.draft; A.mode = A.mode || 'loop'; A.rname = (A.rname || '').trim() || 'My routine';
    if (A.wt && A.wt >= 20) localStorage.setItem('wtkg', JSON.stringify(+A.wt));
    if (A.mode !== 'loop' && !get('start', null)) localStorage.setItem('start', JSON.stringify(TODAY()));
    saveP(A); close(); window.HL.toast('Halo is ready. Your routine is set.', 'ok');
  }

  /* ---------------- Halo hub and area pages ---------------- */
  const sw = (on, a) => `<button class="hs-sw ${on ? 'on' : ''}" role="switch" aria-checked="${on}" data-hs="${a}"><i></i></button>`;
  function tips(p) {
    const T = [], c = p.concerns || [], sc = p.scalp;
    if (c.includes('Hair fall') || c.includes('Thinning')) T.push('Handle wet hair gently, avoid tight hairstyles and keep protein, iron-rich food and sleep steady. A dermatologist can check the cause if shedding continues.');
    if (c.includes('Dandruff') || c.includes('Itchy scalp')) T.push('Do not scratch with nails. Wash on schedule and rinse fully. If it keeps coming back, ask a dermatologist.');
    if (sc === 'Oily') T.push('Wash more often, do not oil the roots and keep conditioner on the lengths only.');
    if (sc === 'Dry') T.push('Use lukewarm water, a gentle shampoo and a conditioner on the lengths. Oil once a week before a wash.');
    if (c.includes('Slow growth')) T.push('Growth follows sleep, protein and low stress more than any product. Photos every week show real change.');
    if (p.skin && p.skin.on) T.push('Introduce one new skin product at a time and patch test it first.');
    if (!T.length) T.push('Follow your plan for two weeks and let Halo see the pattern.');
    return T;
  }
  function hub() {
    const p = P(), c = coachHtml(false), W = water(p), w = window.HL.page('', { title: 'Halo coach' }), body = w.querySelector('.hl-pg-body');
    const mode = p.mode || 'loop';
    const draw2 = () => { const q = P(); body.innerHTML = `<div class="hs-card"><div class="hs-row"><div class="hs-ava">H</div><div class="hs-say">${coachHtml(false).lines.map(l => `<p>${E(l)}</p>`).join('')}</div></div>${coachHtml(false).miss.length ? `<div class="hs-chips">${coachHtml(false).miss.map(m => `<button class="hl-chip" data-hs="why" data-day="${m.day}" data-id="${E(m.id)}">Why: ${E(m.name)}</button>`).join('')}</div>` : ''}</div>
      ${!q.done ? `<button class="hl-btn" data-hs="start" style="margin-top:14px">Start your Halo survey</button>` : `
      <div class="hl-sec">Your routine</div><div class="hl-list"><button class="hl-li" data-hs="mode"><span><b>${q.mode === 'loop' || !q.mode ? '14-day Loop' : E(q.rname || 'My routine')}</b><small>${q.mode === 'normal' ? 'Normal routine' : q.mode === 'custom' ? 'Built for you' : 'Default plan'}. Tap to change</small></span><i>›</i></button></div>
      <div class="hl-sec">Add-ons</div><div class="hl-list"><div class="hl-li"><span><b>Skin care</b><small>${q.skin && q.skin.on ? 'On' : 'Off'}. <u data-hs="skin">Open page</u></small></span>${sw(q.skin && q.skin.on, 'tskin')}</div><div class="hl-li"><span><b>Exercise</b><small>${q.ex && q.ex.on ? 'On' : 'Off'}. <u data-hs="ex">Open page</u></small></span>${sw(q.ex && q.ex.on, 'tex')}</div></div>
      <div class="hl-sec">About you</div><div class="hl-list"><div class="hl-li" style="cursor:default"><span><b>${E(nameOf(q))}${ageOf(q.dob) != null ? ', ' + ageOf(q.dob) : ''}</b><small>${E([q.scalp && q.scalp + ' scalp', q.hair && q.hair + ' hair', ...(q.concerns || []).filter(x => x !== 'No problem')].filter(Boolean).join(', ') || 'No details yet')}</small></span></div>${W ? `<div class="hl-li" style="cursor:default"><span><b>Water guide</b><small>About ${W.L.toFixed(1)} L of fluids a day. General guide, not medical advice.</small></span></div>` : ''}</div>
      <div class="hl-sec">Tips for you</div><div class="hl-list">${tips(q).map(t => `<div class="hl-li" style="cursor:default"><span>${E(t)}</span></div>`).join('')}</div>
      <div class="hl-sec">Halo's style</div><div class="hl-chips">${[['gentle', 'Gentle'], ['balanced', 'Balanced'], ['strict', 'Strict']].map(x => `<button class="hl-chip ${(q.tone || 'balanced') === x[0] ? 'on' : ''}" data-hs="tone" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
      <button class="hl-btn ghost" data-hs="edit" style="margin-top:18px">Edit my answers</button>`}
      <p class="hl-note">Halo gives routine and lifestyle guidance, not medical advice. For any medical question, please see a doctor.</p>`; };
    draw2(); body.addEventListener('click', e => hubClick(e, draw2));
  }
  function area(kind) {
    const p = P(), on = p[kind] && p[kind].on, ttl = kind === 'skin' ? 'Skin care' : 'Exercise', w = window.HL.page('', { title: ttl }), body = w.querySelector('.hl-pg-body');
    const draw2 = () => { const q = P(), its = items(q).filter(i => i.tag === (kind === 'skin' ? 'Skin' : 'Exercise')); const on2 = q[kind] && q[kind].on;
      body.innerHTML = `<div class="hl-list"><div class="hl-li"><span><b>${ttl} plan</b><small>${on2 ? 'On, it is part of your daily plan' : 'Off'}</small></span>${sw(on2, 't' + kind)}</div></div>
        ${on2 && its.length ? `<div class="hl-sec">Your schedule</div><div class="hl-list">${its.map(i => `<div class="hs-li" style="padding:14px 16px"><span class="hs-tm">${t12(i.t)}</span><span><b>${E(i.name)}</b><small>${i.freq === 'daily' ? 'Every day' : (i.days || []).map(d => DAYS[d]).join(', ')}</small>${i.by ? Object.keys(i.by).map(d => `<small>${DAYS[d]}: ${E(i.by[d].name)}</small>`).join('') : `<small>${E(i.note)}</small>`}</span></div>`).join('')}</div>` : ''}
        ${on2 && kind === 'ex' && its[0] ? `<div class="hl-sec">How a session goes</div><div class="hl-list"><div class="hl-li" style="cursor:default"><span>${E(Object.values(its[0].by)[0].note)}</span></div></div>` : ''}
        ${!on2 ? `<p class="hl-note">Switch it on and Halo asks a few questions to build it.</p>` : ''}
        <button class="hl-btn ghost" data-hs="${kind === 'skin' ? 'skinset' : 'exset'}" style="margin-top:16px">${on2 ? 'Change my answers' : 'Set it up'}</button>
        <p class="hl-note">${kind === 'skin' ? 'General skin care guidance. For persistent acne, pain or scarring, please see a dermatologist.' : 'If you have an injury or health condition, check with your doctor first. Stop if you feel pain.'}</p>`; };
    draw2(); body.addEventListener('click', e => hubClick(e, draw2));
  }
  function toggle(kind, draw2) {
    const p = P(); const cur = p[kind] || {};
    if (!cur.on && !(kind === 'skin' ? cur.type : cur.level)) { window.HL.closePage(); const A = Object.assign({}, p); A[kind] = Object.assign({}, cur, { on: true }); saveP(A); start(kind === 'skin' ? 'skin1' : 'ex1'); return; }
    p[kind] = Object.assign({}, cur, { on: !cur.on }); saveP(p); draw2(); try { render(); } catch (e) {}
  }
  function hubClick(e, draw2) {
    const b = e.target.closest('[data-hs]'); if (!b) return; const a = b.dataset.hs, p = P();
    if (a === 'start' || a === 'edit') { window.HL.closePage(); start(); }
    if (a === 'why') { window.HL.closePage(); ask = { id: b.dataset.id, day: b.dataset.day }; try { render(); } catch (er) {} }
    if (a === 'tskin') toggle('skin', draw2);
    if (a === 'tex') toggle('ex', draw2);
    if (a === 'skin') area('skin'); if (a === 'ex') area('ex');
    if (a === 'skinset') { window.HL.closePage(); start('skin1'); } if (a === 'exset') { window.HL.closePage(); start('ex1'); }
    if (a === 'tone') { p.tone = b.dataset.v; saveP(p); draw2(); }
    if (a === 'mode') { window.HL.closePage(); start('mode'); }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('#hl_coach [data-hs]'); if (!b) return; const a = b.dataset.hs;
    if (a === 'start') start(); if (a === 'hub') hub();
    if (a === 'why') { ask = { id: b.dataset.id, day: b.dataset.day }; try { render(); } catch (er) {} }
  });

  window.HLCoach = { start, hub, area, items, P, ageOf, water, maybeStart: () => { if (!P().done) setTimeout(start, 400); } };
})();
