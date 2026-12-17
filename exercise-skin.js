/* Hair Loop: Exercise & Natural Skincare Module (Non-destructive) */
(()=>{
const ES_KEY = 'hl_exskin_profile';
const ES_LOG_KEY = () => 'hl_exskin_log:' + (typeof TODAY === 'function' ? TODAY() : new Date().toISOString().slice(0,10));
const getP = () => Object.assign({ weight: 58, pushups: 10, hr: 72, bp: 'normal', aga: 'yes', goal: 'endurance' }, get(ES_KEY, {}));
const getL = () => get(ES_LOG_KEY(), { workout: false, skincare_am: false, skincare_pm: false, sunscreen: false, cold_water: false });

function calcPlan(p) {
  const w = Number(p.weight) || 58;
  const maxPu = Number(p.pushups) || 10;
  const hr = Number(p.hr) || 72;
  const highHR = hr >= 90;
  const highBP = p.bp === 'high';
  const lowBP = p.bp === 'low';
  const aga = p.aga === 'yes';

  // Safe, smart rest & set calibration
  const restSec = (highHR || highBP) ? 120 : (aga ? 90 : 60);
  const puSets = Math.max(2, (highBP || highHR) ? 2 : 3);
  const puReps = Math.max(4, Math.round(maxPu * 0.6));
  const cardioMin = (highHR || highBP) ? 15 : 20;
  const intensity = (highHR || highBP) ? 'Gentle Zone-2 (paced)' : (aga ? 'Moderate (low-spike)' : 'Balanced');

  const tips = [];
  if (highHR) tips.push('Elevated resting heart rate noted — keep longer rest gaps (' + restSec + 's) and nasal breathing between sets.');
  if (highBP) tips.push('Elevated BP noted — avoid breath-holding (Valsalva) on push-ups and stick to controlled incline reps.');
  if (lowBP) tips.push('Lower BP noted — rise slowly after floor exercises and drink water before starting.');
  if (aga) tips.push('Focus on steady moderate sessions & short brisk walks rather than extreme daily exhaustion.');

  return { w, restSec, puSets, puReps, cardioMin, intensity, tips };
}

function vExSkin() {
  const p = getP();
  const l = getL();
  const plan = calcPlan(p);
  return `
  <div class="hd"><h1>Exercise & Skin</h1><p>Smart fitness survey & natural daily skincare</p></div>
  <div class="sheet">
    <div class="sec">
      <h2>Your Fitness Survey</h2>
      <div class="card pad">
        <div class="ex-grid">
          <div class="ex-field"><label>Weight (kg)</label><input type="number" data-es="weight" value="${p.weight}"></div>
          <div class="ex-field"><label>Max Push-ups</label><input type="number" data-es="pushups" value="${p.pushups}"></div>
          <div class="ex-field"><label>Resting Heart Rate</label><input type="number" data-es="hr" value="${p.hr}"></div>
          <div class="ex-field"><label>Blood Pressure</label>
            <select data-es="bp">
              <option value="normal"${p.bp==='normal'?' selected':''}>Normal</option>
              <option value="high"${p.bp==='high'?' selected':''}>High / Watch</option>
              <option value="low"${p.bp==='low'?' selected':''}>Low</option>
            </select>
          </div>
          <div class="ex-field" style="grid-column:1/-1"><label>Pattern hair sensitivity (AGA / DHT care)?</label>
            <select data-es="aga">
              <option value="yes"${p.aga==='yes'?' selected':''}>Yes — keep stress low & steady</option>
              <option value="no"${p.aga==='no'?' selected':''}>No / Standard fitness</option>
            </select>
          </div>
        </div>
        <button class="cta" style="margin-top:14px" data-esa="save_survey">Update My Plan</button>
      </div>
    </div>

    <div class="sec">
      <h2>Today's Calibrated Workout (${plan.intensity})</h2>
      <div class="card pad">
        <p class="txt" style="margin-bottom:8px"><b>Push-ups Progression:</b> ${plan.puSets} sets × ${plan.puReps} controlled reps (Rest: <b>${plan.restSec}s</b>)</p>
        <p class="txt" style="margin-bottom:8px"><b>Squats & Jumping Jacks:</b> 3 sets × 12 squats + 20 light jacks (Rest: <b>${plan.restSec}s</b>)</p>
        <p class="txt" style="margin-bottom:8px"><b>Brisk Walk / Light Cardio:</b> ${plan.cardioMin} mins (keeps circulation steady)</p>
        ${plan.tips.map(t => `<p class="note" style="margin-top:6px;color:var(--amb)">• ${t}</p>`).join('')}
        <button class="mini" style="margin-top:12px" data-esa="toggle" data-k="workout">${l.workout ? '✓ Workout Logged' : 'Mark Workout Done'}</button>
      </div>
    </div>

    <div class="sec">
      <h2>Natural Skincare Checklist</h2>
      <ul class="card">
        <li class="pad row"><span><b>Morning Cold Water Rinse</b><br><small>Refreshes skin & calms puffiness naturally</small></span><button class="mini${l.cold_water?'':' quiet'}" data-esa="toggle" data-k="cold_water">${l.cold_water?'Done':'Mark'}</button></li>
        <li class="pad row"><span><b>Gentle Cleanse (AM)</b><br><small>Lukewarm/cool water, pat dry gently</small></span><button class="mini${l.skincare_am?'':' quiet'}" data-esa="toggle" data-k="skincare_am">${l.skincare_am?'Done':'Mark'}</button></li>
        <li class="pad row"><span><b>Sunscreen SPF 30+</b><br><small>Apply before stepping out (reapply if sunny)</small></span><button class="mini${l.sunscreen?'':' quiet'}" data-esa="toggle" data-k="sunscreen">${l.sunscreen?'Done':'Mark'}</button></li>
        <li class="pad row"><span><b>Evening Cleanse & Moisturise</b><br><small>Remove sweat/dust before sleep; clean pillowcase</small></span><button class="mini${l.skincare_pm?'':' quiet'}" data-esa="toggle" data-k="skincare_pm">${l.skincare_pm?'Done':'Mark'}</button></li>
      </ul>
    </div>
  </div>`;
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-esa]');
  if (!b) return;
  const act = b.dataset.esa;
  if (act === 'save_survey') {
    const p = getP();
    document.querySelectorAll('[data-es]').forEach(el => { p[el.dataset.es] = el.value; });
    set(ES_KEY, p);
    render();
  }
  if (act === 'toggle') {
    const l = getL();
    l[b.dataset.k] = !l[b.dataset.k];
    set(ES_LOG_KEY(), l);
    render();
  }
});

// Register tab cleanly into existing XV registry
window.XV = window.XV || {};
window.XV.exskin = vExSkin;
window.ExerciseSkin = { getProfile: getP, getLog: getL, calcPlan };

// Add button to #tabs nav if present
const tabs = document.getElementById('tabs');
if (tabs && !tabs.querySelector('[data-t="exskin"]')) {
  const btn = document.createElement('button');
  btn.dataset.t = 'exskin';
  btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M4 10l6-6M14 20l6-6M3 14l7-7M14 17l7-7"/></svg>Fit';
  tabs.appendChild(btn);
}
})();
