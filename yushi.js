/* Hair Loop: Yushi AI Voice Assistant (WebSocket + Piper TTS + Local Fallback) */
(()=>{
const YUSHI_WS_KEY = 'hl_yushi_ws_url';
const YUSHI_HIST_KEY = 'hl_yushi_history';
let ws = null, wsState = 'offline', listening = false, recog = null, audioCtx = null;

const getHist = () => get(YUSHI_HIST_KEY, [
  { role: 'ai', text: 'Vanakkam! I am Yushi, your Hair Loop assistant. Tell me what you ate (e.g. "3 idli 2 dates") or say "serum applied, mark it".' }
]);
const pushHist = (role, text) => {
  const h = getHist();
  h.push({ role, text, t: Date.now() });
  set(YUSHI_HIST_KEY, h.slice(-40));
};

// Local smart food protein/fiber estimator (instant offline fallback)
const FOOD_DB = [
  { k: ['idli'], name: 'Idli', p: 2.0, f: 0.7, cal: 58 },
  { k: ['dosa'], name: 'Dosa', p: 3.0, f: 1.0, cal: 133 },
  { k: ['egg', 'muttai'], name: 'Egg', p: 6.0, f: 0.0, cal: 72 },
  { k: ['date', 'dates', 'perichampazham', 'பேரிச்சம்பழம்'], name: 'Dates', p: 0.5, f: 1.6, cal: 66 },
  { k: ['banana', 'vazhaipazham'], name: 'Banana', p: 1.3, f: 3.1, cal: 105 },
  { k: ['roti', 'chapati'], name: 'Roti', p: 3.0, f: 1.9, cal: 104 },
  { k: ['oats'], name: 'Oats (serving)', p: 5.0, f: 4.0, cal: 150 },
  { k: ['milk', 'paal'], name: 'Milk (glass)', p: 8.0, f: 0.0, cal: 150 },
  { k: ['curd', 'thayir'], name: 'Curd (bowl)', p: 7.0, f: 0.0, cal: 110 },
  { k: ['soya'], name: 'Soya chunks', p: 16.0, f: 4.0, cal: 105 },
  { k: ['almond', 'badam'], name: 'Almonds (10)', p: 3.0, f: 1.5, cal: 70 },
  { k: ['chicken'], name: 'Chicken (100g)', p: 27.0, f: 0.0, cal: 165 }
];

// Hair Loop task keyword mapper for voice-controlled marking
const TASK_MAP = [
  { id: 'fen', words: ['fenugreek', 'venthayam', 'வெந்தயம்'] },
  { id: 'pow', words: ['powder', 'moringa', 'leaf', 'முருங்கை'] },
  { id: 'oil', words: ['oil', 'rosemary', 'எண்ணெய்'] },
  { id: 'bath', words: ['bath', 'shampoo', 'wash', 'keto', 'குளி', 'ஷாம்பூ'] },
  { id: 'sm', words: ['morning serum', 'am serum'] },
  { id: 'sn', words: ['night serum', 'bedtime serum'] },
  { id: 'serum', words: ['serum', 'cuticapil', 'சீரம்'] },
  { id: 'seed', words: ['seed', 'seeds', 'flax', 'chia', 'pumpkin', 'விதை'] },
  { id: 'tea', words: ['green tea', 'tea', 'டீ'] },
  { id: 'roll', words: ['roller', 'dermaroller', 'derma', 'ரோலர்'] },
  { id: 'mas', words: ['massage', 'மசாஜ்'] },
  { id: 'soak', words: ['soak', 'ஊற'] },
  { id: 'bed', words: ['sleep', 'bed', 'lights out', 'தூங்க'] }
];

function executeLocalTool(text) {
  const low = text.toLowerCase();
  const t = typeof TODAY === 'function' ? TODAY() : new Date().toISOString().slice(0,10);
  const actions = [];

  // 1. Check task completion commands
  if (/done|mark|finish|complete|applied|முடிச்சிட்டேன்|மார்க்|அப்ளை/.test(low)) {
    TASK_MAP.forEach(item => {
      if (item.words.some(w => low.includes(w))) {
        let tid = item.id;
        if (tid === 'serum') tid = (new Date().getHours() < 15) ? 'sm' : 'sn';
        if (typeof markDone === 'function') markDone(tid, t);
        actions.push(`Marked task "${tid}" complete`);
      }
    });
  }

  // 2. Check meal logging (e.g., "3 idli 2 dates")
  let totP = 0, totF = 0, logged = [];
  FOOD_DB.forEach(food => {
    const matched = food.k.find(k => low.includes(k));
    if (matched) {
      const re = new RegExp('(\d+)\s*' + matched, 'i');
      const m = low.match(re);
      const qty = m ? Math.min(20, parseInt(m[1], 10)) : 1;
      totP += food.p * qty;
      totF += food.f * qty;
      logged.push(`${qty}× ${food.name}`);
    }
  });
  if (logged.length > 0) {
    const mlKey = 'hl_meals:' + t;
    const prev = get(mlKey, []);
    prev.push({ items: logged, protein: +totP.toFixed(1), fiber: +totF.toFixed(1), at: Date.now() });
    set(mlKey, prev);
    actions.push(`Logged meal: ${logged.join(', ')} (~${totP.toFixed(1)}g protein, ~${totF.toFixed(1)}g fiber)`);
  }

  return actions;
}

function speakLocal(text) {
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-IN';
      u.rate = 1.05;
      window.speechSynthesis.speak(u);
    }
  } catch (e) {}
}

function playPCM(arrayBuf) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 22050 });
    const int16 = new Int16Array(arrayBuf);
    const f32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) f32[i] = int16[i] / 32768;
    const buf = audioCtx.createBuffer(1, f32.length, 22050);
    buf.getChannelData(0).set(f32);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.connect(audioCtx.destination);
    src.start();
  } catch (e) {}
}

function connectWS() {
  const url = get(YUSHI_WS_KEY, '').trim();
  if (!url) { wsState = 'local'; return; }
  try {
    if (ws) ws.close();
    wsState = 'connecting';
    ws = new WebSocket(url);
    ws.binaryType = 'arraybuffer';
    ws.onopen = () => { wsState = 'online'; if (tab === 'yushi') render(); };
    ws.onclose = () => { wsState = 'offline'; if (tab === 'yushi') render(); };
    ws.onerror = () => { wsState = 'offline'; if (tab === 'yushi') render(); };
    ws.onmessage = (ev) => {
      if (ev.data instanceof ArrayBuffer) {
        playPCM(ev.data);
      } else {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === 'tool_executed' && msg.command) {
            const res = executeLocalTool(msg.command);
            if (res.length) pushHist('tool', '✓ ' + res.join(' · '));
          }
          if (msg.type === 'assistant_text' && msg.text) {
            pushHist('ai', msg.text);
          }
          if (tab === 'yushi') render();
        } catch (e) {}
      }
    };
  } catch (e) { wsState = 'offline'; }
}

function handleUserInput(raw) {
  const text = String(raw || '').trim();
  if (!text) return;
  pushHist('user', text);

  // Execute instant local tool updates on Hair Loop state
  const localActions = executeLocalTool(text);
  if (localActions.length) {
    pushHist('tool', '✓ ' + localActions.join(' · '));
  }

  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify({ type: 'user_transcript', text }));
  } else {
    let reply = '';
    if (localActions.length) {
      reply = 'Got it! ' + localActions.join('. ') + '.';
    } else if (/status|summary|today|streak/i.test(text)) {
      const t = typeof TODAY === 'function' ? TODAY() : new Date().toISOString().slice(0,10);
      const dCount = (get('done:' + t, []) || []).length;
      reply = `Today you have completed ${dCount} routine tasks. Your current streak is ${typeof streak === 'function' ? streak() : 0} days.`;
    } else {
      reply = 'Saved locally. Connect your free Hugging Face Spaces WebSocket URL below for live Groq/Gemini + Piper TTS voice replies.';
    }
    pushHist('ai', reply);
    speakLocal(reply);
  }
  render();
}

function startVoice() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    pushHist('ai', 'Speech recognition is unavailable in this WebView — type your message below.');
    render();
    return;
  }
  if (listening && recog) { recog.stop(); return; }
  recog = new SR();
  recog.lang = 'en-IN';
  recog.interimResults = false;
  listening = true;
  render();
  recog.onresult = e => {
    const t = e.results[0][0].transcript;
    listening = false;
    handleUserInput(t);
  };
  recog.onerror = () => { listening = false; render(); };
  recog.onend = () => { listening = false; render(); };
  recog.start();
}

function vYushi() {
  const hist = getHist();
  const wsUrl = get(YUSHI_WS_KEY, '');
  const badge = wsState === 'online' ? 'Cloud Live' : (wsUrl ? 'Offline (Local Mode)' : 'Local Mode');
  return `
  <div class="hd"><h1>Yushi AI</h1><p>Voice assistant · ${badge}</p></div>
  <div class="sheet">
    <div class="card pad" style="text-align:center">
      <button class="yushi-orb${listening?' listening':''}" data-ya="mic" aria-label="Speak to Yushi">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1b1233" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"/></svg>
      </button>
      <p class="note" style="margin-top:4px">${listening ? 'Listening... tap to stop' : 'Tap the orb to speak, or type below'}</p>
    </div>

    <div class="sec">
      <h2>Conversation</h2>
      <div class="card pad" style="max-height:46vh;overflow-y:auto">
        ${hist.map(m => `<div class="yushi-bubble ${m.role}">${String(m.text).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}</div>`).join('')}
      </div>
      <div class="row" style="margin-top:10px;gap:8px">
        <input id="yushi-in" type="text" placeholder="e.g. 3 idli 2 dates / serum applied mark it" style="flex:1;padding:12px;border-radius:14px;background:var(--s1);color:var(--ink);border:1px solid var(--line);font:inherit">
        <button class="mark" data-ya="send">Send</button>
      </div>
    </div>

    <div class="sec">
      <h2>Cloud Voice Server (Free Hugging Face)</h2>
      <div class="card pad">
        <input id="yushi-ws" type="text" value="${wsUrl}" placeholder="wss://YOUR-USER-yushi.hf.space/ws/yushi/default" style="width:100%;padding:10px;border-radius:10px;background:var(--s2);color:var(--ink);border:1px solid var(--line);font:inherit">
        <div class="row" style="margin-top:10px;gap:8px">
          <button class="cta" data-ya="savews">Connect</button>
          <button class="ghost" style="margin:0" data-ya="clear">Clear Chat</button>
        </div>
      </div>
    </div>
  </div>`;
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-ya]');
  if (!b) return;
  const a = b.dataset.ya;
  if (a === 'mic') startVoice();
  if (a === 'send') {
    const inp = document.getElementById('yushi-in');
    if (inp) { handleUserInput(inp.value); inp.value = ''; }
  }
  if (a === 'savews') {
    const inp = document.getElementById('yushi-ws');
    if (inp) { set(YUSHI_WS_KEY, inp.value.trim()); connectWS(); render(); }
  }
  if (a === 'clear') {
    localStorage.removeItem(YUSHI_HIST_KEY);
    render();
  }
});

window.XV = window.XV || {};
window.XV.yushi = vYushi;

const tabs = document.getElementById('tabs');
if (tabs && !tabs.querySelector('[data-t="yushi"]')) {
  const btn = document.createElement('button');
  btn.dataset.t = 'yushi';
  btn.innerHTML = '<svg viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/></svg>Yushi';
  tabs.appendChild(btn);
}

connectWS();
})();
