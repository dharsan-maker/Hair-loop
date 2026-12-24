/* Hair Loop: Yushi voice agent. Uses app.js globals: get,set,TODAY,tasks,dayOf,markDone,render,tab */
(()=>{
const HK='hl_yushi_history', LK='hl_yushi_lang';
const P=()=>(window.Capacitor&&window.Capacitor.Plugins)||{};
let live=false, busy=false, pending=null, lastMark=null, timer=null, recog=null, state='Tap the orb or type';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hist=()=>get(HK,[{role:'ai',text:'வணக்கம் Dharsan சார். என்ன செய்யணும்?'}]);
const push=(role,text)=>set(HK,[...hist(),{role,text}].slice(-40));
const paint=s=>{if(s)state=s;if(tab==='yushi')render()};

async function speak(text){
  try{
    if(P().TextToSpeech){await P().TextToSpeech.speak({text,lang:'ta-IN',rate:1,pitch:.85});return}
    if(!window.speechSynthesis)return;
    await new Promise(done=>{const u=new SpeechSynthesisUtterance(text);u.lang='ta-IN';u.pitch=.85;u.onend=u.onerror=done;speechSynthesis.cancel();speechSynthesis.speak(u);setTimeout(done,12000)});
  }catch(e){}
}

async function listen(){
  const language=get(LK,'en-IN'), N=P().SpeechRecognition;
  if(N){
    const perm=await N.requestPermissions();
    if(perm.speechRecognition!=='granted')throw new Error('Microphone permission கொடுங்க சார்');
    const r=await N.start({language,maxResults:1,popup:false,partialResults:false});
    return (r&&r.matches&&r.matches[0])||'';
  }
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR)throw new Error('இந்த phone-ல voice கிடைக்கல சார். Type பண்ணுங்க');
  return new Promise(res=>{let out='';recog=new SR();recog.lang=language;recog.onresult=e=>out=e.results[0][0].transcript;recog.onend=()=>res(out);recog.onerror=()=>{};recog.start()});
}

const list=()=>tasks(dayOf(TODAY()),TODAY());
const doneIds=()=>get('done:'+TODAY(),[]);
const ALIAS={fen:['fenugreek','venthayam','வெந்தய'],pow:['powder','moringa','பவுடர்','முருங்க'],oil:['oil','ஆயில்','எண்ணெய்'],bath:['bath','wash','shampoo','குளி','ஷாம்பூ'],hyd:['water','தண்ணி','தண்ணீர்'],brsh:['brush','பிரஷ்','பல்']};
function findTask(s){
  const all=list();
  for(const id in ALIAS)if(ALIAS[id].some(w=>s.includes(w))){const t=all.find(x=>x[1]===id);if(t)return t}
  if(/serum|சீரம்/.test(s)){const m=all.filter(x=>/serum/i.test(x[2]));return /night|ராத்திரி|இரவு/.test(s)?m[m.length-1]:/morning|காலை/.test(s)?m[0]:m[new Date().getHours()<15?0:m.length-1]}
  return all.find(x=>s.includes(x[2].toLowerCase()));
}

const FOOD=[['Idli',/idli|இட்லி/,2,.7],['Dosa',/dosa|தோசை/,3,1],['Egg',/\beggs?\b|muttai|முட்டை/,6,0],['Dates',/\bdates?\b|பேரீச்ச|பேரிச்ச/,.5,1.6],['Banana',/banana|வாழைப்பழ/,1.3,3.1],['Roti',/roti|chapati|சப்பாத்தி/,3,1.9],['Milk',/\bmilk\b|\bpaal\b|பால்/,8,0],['Curd',/\bcurd\b|thayir|தயிர்/,7,0],['Soya',/soya|சோயா/,16,4],['Chicken (100g)',/chicken|சிக்கன்/,27,0]];
function meal(s){
  const items=[];let p=0,f=0;
  for(const [name,re,pr,fi] of FOOD){
    const m=s.match(re);if(!m)continue;
    const n=s.slice(0,m.index).match(/(\d+)\s*$/);const q=n?Math.min(20,+n[1]):1;
    items.push(q+'× '+name);p+=pr*q;f+=fi*q;
  }
  if(!items.length)return null;
  const k='hl_meals:'+TODAY();set(k,[...get(k,[]),{items,protein:+p.toFixed(1),fiber:+f.toFixed(1),at:Date.now()}]);
  return `${items.join(', ')} log பண்ணிட்டேன் சார். Protein சுமார் ${p.toFixed(0)} grams.`;
}

const stopTimer=()=>{clearInterval(timer);timer=null};
function countdown(sec){
  stopTimer();const end=Date.now()+sec*1000;let last=sec;
  timer=setInterval(()=>{
    const left=Math.ceil((end-Date.now())/1000);if(left>=last)return;last=left;
    if(left<=0){stopTimer();paint('Time முடிஞ்சது');speak('Time முடிஞ்சது சார்')}
    else{paint(left+' s');if(left<=10)speak(String(left))}
  },250);
}

const unmark=id=>set('done:'+TODAY(),doneIds().filter(x=>x!==id));
const ask=(q,run)=>{pending=run;return q};

function one(s){
  if(/stop|cancel|நிறுத்து|ஸ்டாப்/.test(s)){stopTimer();live=false;return 'நிறுத்திட்டேன் சார்.'}
  const num=s.match(/\d+/);
  if(/count ?down|timer|கவுண்ட்|டைமர்/.test(s)){
    const n=num?+num[0]:10, sec=/min|நிமிட|மினிட்/.test(s)?n*60:n;countdown(Math.min(sec,7200));return `${n} ${sec===n?'seconds':'minutes'} ஆரம்பிச்சுட்டேன் சார்.`}
  if(/undo|திரும்ப/.test(s)&&lastMark){unmark(lastMark);lastMark=null;return 'Undo பண்ணிட்டேன் சார்.'}
  const nav=[['plan',/plan|home|பிளான்/],['learn',/learn/],['shop',/shop|ஷாப்/],['meds',/meds|medicine|மருந்து/],['me',/profile|\bme page/]].find(x=>x[1].test(s));
  if(nav&&/open|go|show|ஓபன்|போ|காட்டு/.test(s)){tab=nav[0];render();return nav[0]+' page திறந்துட்டேன் சார்.'}
  if(/exercise|workout|எக்ஸசைஸ்/.test(s)&&/open|ஓபன்|காட்டு/.test(s)&&window.HLCoach){window.HLCoach.area('ex');return 'Exercise page திறந்துட்டேன் சார்.'}
  if(/clear (chat|history)/.test(s))return ask('Chat-ஐ அழிச்சிடலாமா சார்?',()=>{set(HK,[]);return 'அழிச்சிட்டேன் சார்.'});
  const un=/unmark|not done|remove mark|பண்ணல|எடுத்துடு/.test(s);
  const mark=un||/done|mark|finish|complete|applied|முடிச்ச|முடிஞ்ச|மார்க்|போட்டுட்ட|குடிச்ச/.test(s);
  if(mark){
    if(/\ball\b|everything|எல்லா/.test(s)&&!un)return ask('இன்னைக்கு எல்லா task-ஐயும் mark பண்ணிடலாமா சார்?',()=>{list().forEach(t=>markDone(t[1],TODAY()));return 'எல்லாம் mark பண்ணிட்டேன் சார்.'});
    const t=findTask(s);if(!t)return 'எந்த task-ன்னு தெரியல சார். பேரைச் சொல்லுங்க.';
    if(un)return ask(`${t[2]} mark-ஐ எடுத்துடலாமா சார்?`,()=>{unmark(t[1]);return 'எடுத்துட்டேன் சார்.'});
    markDone(t[1],TODAY());lastMark=t[1];return `${t[2]} mark பண்ணிட்டேன் சார்.`;
  }
  if(/next|அடுத்த/.test(s)){const t=list().find(x=>!doneIds().includes(x[1]));return t?`அடுத்தது ${t[2]}, நேரம் ${t[0]} சார்.`:'இன்னைக்கு எல்லாம் முடிஞ்சது சார்.'}
  if(/status|progress|streak|எவ்வளவு/.test(s)){const a=list();return `${a.length}-ல ${a.filter(x=>doneIds().includes(x[1])).length} முடிஞ்சது சார். Streak ${streak()} நாள்.`}
  return meal(s);
}

async function handle(raw){
  const text=String(raw||'').trim();if(!text)return;
  push('user',text);const s=text.toLowerCase();let out;
  if(pending){
    const yes=/^(yes|ok|okay|ஆமா|ஆம்|சரி|ஓகே|பண்ணு)/.test(s);const run=pending;pending=null;
    out=yes?run():'சரி சார், மாத்தல.';
  }else{
    const got=[];
    for(const part of s.split(/,| and | then |அப்புறம்/)){if(!part.trim())continue;const r=one(part);if(r)got.push(r);if(pending)break}
    out=got.join(' ')||'புரியல சார். "serum mark பண்ணு", "timer 30", "next task" மாதிரி சொல்லுங்க.';
  }
  push('ai',out);paint('பேசுகிறேன்');await speak(out);paint('Tap the orb or type');
}

async function talk(){
  if(busy){live=false;try{P().SpeechRecognition?await P().SpeechRecognition.stop():recog&&recog.stop()}catch(e){}return}
  busy=true;let empty=0;
  try{
    do{paint('கேட்கிறேன்...');const t=await listen();if(t){empty=0;await handle(t)}else empty++}while(live&&empty<3&&tab==='yushi');
  }catch(e){live=false;push('ai',e.message||'Voice error சார்')}
  busy=false;live=false;paint('Tap the orb or type');
}

function view(){
  return `<div class="hd"><h1>Yushi</h1><p>${esc(state)}</p></div><div class="sheet">
  <div class="card pad" style="text-align:center">
    <button class="yushi-orb${busy?' listening':''}" data-ya="mic" aria-label="Speak to Yushi" style="width:96px;height:96px;border-radius:50%;border:0;background:var(--lav);font-size:2rem">🎙</button>
    <div class="row" style="gap:8px;margin-top:12px;justify-content:center"><button class="mark" data-ya="live">${live?'Stop Live':'Live Mode'}</button><button class="mark" data-ya="lang">${get(LK,'en-IN')==='ta-IN'?'தமிழ்':'English'}</button></div>
  </div>
  <div class="sec"><div class="card pad">${hist().map(m=>`<div class="yushi-bubble ${esc(m.role)}">${esc(m.text)}</div>`).join('')}</div>
  <div class="row" style="margin-top:10px;gap:8px"><input id="yushi-in" placeholder="serum mark / timer 30" style="flex:1;padding:12px;border-radius:14px;background:var(--s1);color:var(--ink);border:1px solid var(--line);font:inherit"><button class="mark" data-ya="send">Send</button></div></div></div>`;
}

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-ya]');if(!b)return;const a=b.dataset.ya;
  if(a==='mic')talk();
  if(a==='live'){if(busy)talk();else{live=true;talk()}}
  if(a==='lang'){set(LK,get(LK,'en-IN')==='ta-IN'?'en-IN':'ta-IN');render()}
  if(a==='send')handle(document.getElementById('yushi-in').value);
});

window.XV=window.XV||{};window.XV.yushi=view;
const tabs=document.getElementById('tabs');
if(tabs&&!tabs.querySelector('[data-t="yushi"]')){const b=document.createElement('button');b.dataset.t='yushi';b.innerHTML='<svg viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/></svg>Yushi';tabs.appendChild(b)}
window.HLYushi={handle};
})();
