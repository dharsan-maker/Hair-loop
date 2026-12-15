const $=s=>document.querySelector(s);
const get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return 1}catch(e){if(window.HL)HL.toast('Storage is full. Back up your data from Me first.','err');else alert('Storage is full. Export a backup in Me first.')}};
const OIL=[1,5,7,11,13],KETO=[3,9],ROLL=[7,13],REC=[8,14],SL=['Front','Top','Crown','Side'];
const NEED={oil:'oil',roll:'roller',sm:'serum',sn:'serum',tea:'tea',seed:'seeds',pow:'pow',fen:'fen'};
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse=s=>{const[y,m,d]=s.split('-');return new Date(y,m-1,d)};
const addD=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return iso(d)};
const diff=(a,b)=>Math.round((parse(a)-parse(b))/864e5);
const TODAY=()=>iso(new Date());
const fmt=(s,o)=>parse(s).toLocaleDateString(undefined,o);
const hm=s=>{const[h,m]=s.split(':');return new Date(2000,0,1,h,m).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};
const tm=t=>new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
const grp=h=>h<'12'?'Morning':h<'19'?'Daytime':'Evening';
let tab='plan',sel=TODAY(),page=null,cheer=0,party=0,cal=null,tipI=-1,AC,quiet=0,LEARN={},lastMin=-1,ask=null,mp=null,recent=[],fast=0,copied=0;
const mins=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const tmin=x=>{const[h,m]=x[0].split(':');return +h*60+ +m};
const LASTM={hyd:660,brsh:660,rest:660,scan:1140,fen:660,pow:660,oil:1140,bath:1260,sm:1260,bf:690,seed:840,lu:960,tea:1050,din:1290,roll:1260,mas:1350,sn:1350,soak:1410,mdt:1350,wk:840};
const WHYM={tea:'Green tea this late can keep you awake. Have it at 4 PM tomorrow.',fen:'Fenugreek works best on an empty stomach. Tomorrow, right after waking.',pow:'The leaf powder is a morning drink. Tomorrow, right after waking.',oil:'Oil needs 30 min on the scalp before a wash. Too late today.',bath:'It is too late for a proper wash today. Back on track tomorrow.',sm:'Serum goes on after the bath. Do the night serum instead.',bf:'Breakfast time has passed. Make lunch count for protein.',lu:'Lunch time has passed. Keep dinner light and high in protein.',din:'Dinner time has passed.',roll:'The roller needs a clean, calm evening. Too late today.',hyd:'The morning window has closed. Drink water through the day.',brsh:'Morning step. The window has closed.',rest:'Morning step. The window has closed.',seed:'Have the seeds with your next meal.',scan:'Progress photos need good light. Do them tomorrow morning.',wk:'Wake check closed. Tap I am awake tomorrow so the day shifts properly.'};
const tail=x=>LASTM[x[1]]?Math.max(LASTM[x[1]],tmin(x)+120):1439;
const hh=n=>pad(Math.floor(n/60)%24)+':'+pad(n%60);
const clk=()=>{const d=new Date();return[(d.getHours()%12||12)+':'+pad(d.getMinutes()),pad(d.getSeconds()),d.getHours()<12?'AM':'PM']};
const dur=w=>(w>=60?Math.floor(w/60)+' h ':'')+(w%60)+' min';
const BASE={fen:360,pow:362,seed:425,tea:960,mas:1260,sn:1270,soak:1290,bed:1320,roll:1200};
const NM={fen:'Fenugreek water',pow:'Leaf powder',seed:'Seeds',tea:'Green tea',mas:'Scalp massage',sn:'Bedtime serum',soak:'Soak fenugreek',bed:'Lights out',roll:'Dermaroller'};
function learnTimes(){
  const L={};if(!get('smart',1))return L;
  const t=TODAY(),B={};
  for(let i=0;i<=21;i++){const o=get('dt:'+addD(t,-i),null);if(o)Object.keys(o).forEach(id=>{if(BASE[id]!=null&&Math.abs(o[id]-BASE[id])<=180)(B[id]=B[id]||[]).push(o[id])})}
  Object.keys(B).forEach(id=>{const v=B[id].sort((x,y)=>x-y);if(v.length<4)return;const r=Math.round(v[v.length>>1]/5)*5;if(Math.abs(r-BASE[id])>=15)L[id]=hh(r)});
  return L;
}

function applyTheme(){
  const t=TH[get('theme',0)]||TH[0],r=document.documentElement.style;
  ['bg','s1','s2','line','ink','mut','lav','on','ok','amb'].forEach((k,i)=>r.setProperty('--'+k,t[i+2]));
  r.setProperty('--fh',`"${t[12]}"`);r.setProperty('color-scheme',t[1]?'dark':'light');
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t[8];
}
const haveMap=()=>{const h=get('have',null),o={};SHOP.forEach(s=>o[s[0]]=h?!!h[s[0]]:!!s[3]);return o};
function dayOf(s){const st=get('start',null);if(!st)return 0;const n=diff(s,st);return n<0?0:n%14+1}
function loopOf(s){const st=get('start',null);if(!st)return 0;return Math.max(0,Math.floor(diff(s,st)/14))+1}
function kind(d){return ROLL.includes(d)?'Shampoo, oil and dermaroller':REC.includes(d)?'No wash, roller recovery':KETO.includes(d)?'Ketoconazole wash':OIL.includes(d)?'Shampoo and oil':d%2?'Shampoo':'No wash'}
function wakeOffset(s){
  if(s!=TODAY())return 0;
  const wMin=get('wakeMin:'+s,null);
  if(wMin==null)return 0;
  const sp=Object.assign({wake:'05:30'},get('sp',{}));
  const [wh,wm]=sp.wake.split(':').map(Number);
  const planWake=wh*60+wm;
  const anchor=Math.max(planWake,360);
  return Math.max(0,wMin-anchor);
}
function tasks(d,s){
  s=s||TODAY();const f=get('adj:'+s,{}),pf=get('adj:'+addD(s,-1),{});
  const o=OIL.includes(d)||!!f.oil,k=KETO.includes(d)||!!f.keto,r=ROLL.includes(d)||!!f.roll,noAm=r||REC.includes(d)||!!pf.roll,w=d%2==1||!!f.wash,t=[];
  t.push(
    ['05:45','hyd','Drink water','1 to 2 glasses right after waking up','Morning',''],
    ['05:50','brsh','Brush teeth & rinse','Clean mouth before fenugreek & powder','Morning',''],
    ['05:55','rest','Freshen up / Restroom','Morning routine reset','Morning','']
  );
  if(d==1)t.push(['06:00','scan','Progress photos','4 angles, dry hair, same light','Scan','photos']);
  t.push(['06:02','fen','Fenugreek water','Drink it and chew the seeds','','fen'],['06:05','pow','Leaf powder drink','1 tsp in a glass of water','','powder']);
  if(o)t.push(['06:08','oil','Oil session','Massage 3 min, then wait 30 min',f.oil?'Oil catch-up':'Oil','oil']);
  if(k)t.push(['06:35','bath','Ketoconazole wash','Leave on the scalp 3 to 5 min',f.keto?'Keto catch-up':'Ketoconazole','keto']);
  else if(o)t.push(['06:40','bath','Bath and shampoo','Wash twice to remove the oil','','wash']);
  else if(w)t.push(['06:35','bath','Bath and shampoo',f.wash?'Catch-up wash. One mild wash, rinse for 2 min':'One mild wash, rinse for 2 min',f.wash?'Catch-up wash':'','wash']);
  else t.push(['06:35','bath','Bath, no shampoo','Keep the hair dry']);
  if(!noAm)t.push(['06:55','sm','Serum','After bath, on a towel-dried scalp','','serum']);
  t.push(['07:05','bf','Breakfast','Include protein'],['07:10','seed','Seeds with breakfast','1 handful, or 1 tbsp flax or chia','','seeds'],['13:25','lu','Lunch','Include protein'],['16:00','tea','Green tea','No sugar, an hour away from meals','','tea'],['19:30','din','Dinner','Include protein']);
  if(r)t.push(['20:00','roll','Dermaroller 0.5 mm','Clean roller, light pressure, 3 to 5 min',f.roll?'Roller catch-up':'Roller','roller']);
  else t.push(['21:00','mas','Scalp massage','5 minutes, fingertips only','','massage'],['21:10','sn','Serum','Before bed','','serum']);
  t.push(['21:30','soak','Soak fenugreek','For tomorrow morning','','fen'],['22:00','bed','Lights out','Aim for 7 to 8 hours of sleep']);
  t.forEach(x=>{if(LEARN[x[1]])x[0]=LEARN[x[1]]});
  const wMin=s==TODAY()?get('wakeMin:'+s,null):null;
  if(wMin!=null){
    const morningIds=['hyd','brsh','rest','scan','fen','pow','oil','bath','sm','bf','seed'];
    const shift=wMin-345;
    if(shift>0){
      t.forEach(x=>{
        if(morningIds.includes(x[1])){
          const nm=Math.min(780,tmin(x)+shift);
          x[0]=hh(nm);
        }
      });
    }
  }
  [['hyd','brsh',4],['brsh','rest',4],['rest','fen',5],['fen','pow',3],['mas','sn',10]].forEach(([p,q,g])=>{const A=t.find(x=>x[1]==p),B=t.find(x=>x[1]==q);if(A&&B&&B[0]<=A[0])B[0]=hh(tmin(A)+g)});
  return t.sort((x,y)=>x[0]<y[0]?-1:x[0]>y[0]?1:0);
}
function completion(s){const d=dayOf(s);if(!d)return 0;const T=tasks(d,s),D=get('done:'+s,[]);return T.filter(x=>D.includes(x[1])).length/T.length}
function streak(){
  const st=get('start',null);if(!st)return 0;
  let n=0,s=TODAY(),first=1;
  while(diff(s,st)>=0){if(isPaused(s)){s=addD(s,-1);first=0;continue}if(completion(s)>=.7)n++;else if(!first)break;first=0;s=addD(s,-1)}
  return n;
}
function xp(){let n=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('done:'))n+=get(k,[]).length*10}return n}
function ring(n,tot){const C=2*Math.PI*14;return `<svg width="34" height="34" viewBox="0 0 34 34"><circle cx="17" cy="17" r="14" fill="none" stroke="var(--line)" stroke-width="4"/><circle cx="17" cy="17" r="14" fill="none" stroke="var(--ok)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${n/tot*C} ${C}" transform="rotate(-90 17 17)"/></svg>`}
const MAS=(c,m)=>{
  const eyes=m=='sleepy'?'<path class="cl" d="M48 94q8 6 16 0M76 94q8 6 16 0"/><text class="zz" x="104" y="52">z</text><text class="zz" x="116" y="34">z</text>':'<g class="ey"><ellipse cx="56" cy="94" rx="6.5" ry="8.5"/><ellipse cx="84" cy="94" rx="6.5" ry="8.5"/><circle class="gl" cx="58.5" cy="91" r="2.4"/><circle class="gl" cx="86.5" cy="91" r="2.4"/></g>';
  const brow=m=='sad'?'<path class="br" d="M46 80l14-5M94 80l-14-5"/>':'';
  const mo={happy:'M61 108q9 10 18 0',sad:'M62 116q8-9 16 0',wow:'M62 106q8 16 16 0z',sleepy:'M64 110q6 4 12 0'}[m]||'M61 108q9 10 18 0';
  return `<svg class="mas ${c||''} ${m||''}" viewBox="0 0 140 150" aria-hidden="true"><ellipse class="shd" cx="70" cy="145" rx="30" ry="5"/><g class="bob"><ellipse class="ft" cx="52" cy="137" rx="13" ry="6"/><ellipse class="ft" cx="88" cy="137" rx="13" ry="6"/><g class="arl"><ellipse class="bd" cx="22" cy="104" rx="9" ry="14" transform="rotate(20 22 104)"/></g><g class="arr"><ellipse class="bd" cx="118" cy="104" rx="9" ry="14" transform="rotate(-20 118 104)"/></g><circle class="bd" cx="70" cy="90" r="46"/><ellipse class="fc" cx="70" cy="98" rx="36" ry="31"/><g class="hair"><path d="M26 82C14 42 46 12 76 20c28-8 52 16 38 62-4-22-20-34-42-34-24 0-38 12-46 34z"/><path class="hl" d="M50 30c9-5 19-6 28-3"/></g>${eyes}${brow}<path class="mo ${m=='wow'?'fill':''}" d="${mo}"/><ellipse class="ch" cx="44" cy="107" rx="7" ry="4.5"/><ellipse class="ch" cx="96" cy="107" rx="7" ry="4.5"/></g></svg>`};
function buddy(msg,mood){const c=cheer;cheer=0;const hr=new Date().getHours(),mm=mood=='happy'&&(hr>=22||hr<5)?'sleepy':mood;return `<div class="buddy"><button class="mb" data-a="tap" aria-label="Locky, tap me">${MAS(c?'cheer':'',mm)}</button><div class="bub">${tipI>=0?TIPS[tipI]:msg}</div></div>`}
function roadmap(){
  const t=TODAY(),r=[];
  for(let i=1;i<=14;i++){const s=addD(t,i),d=dayOf(s);if(!d)continue;
    if(ROLL.includes(d))r.push([s,'Dermaroller 0.5 mm','8:00 PM, clean roller first',1]);
    else if(KETO.includes(d))r.push([s,'Ketoconazole wash','Leave on the scalp 3 to 5 min']);
    if(d==1)r.push([s,'Progress photos','4 angles, dry hair']);}
  const dv=get('doc',null);if(dv&&diff(dv,t)>=0)r.push([dv,'Doctor visit','Ask about your hair loss stage',1]);
  return r.sort((a,b)=>a[0]<b[0]?-1:1).slice(0,5);
}
function say(t,nx,d,open,T,S){
  const lp=loopOf(t),st=get('start'),ak=Object.keys(get('adj:'+t,{}));
  if(sel!=t)return [`This is ${fmt(sel,{weekday:'long',day:'numeric',month:'short'})}. Tap a day to look back or ahead.`,'happy'];
  if(!nx&&S.miss.length)return [`You missed <b>${S.miss[0][2]}</b>${S.miss.length>1?' and '+(S.miss.length-1)+' more':''}. It is too late for today. Be consistent tomorrow.`,'sad'];
  if(!nx)return [`All done today! ${streak()} day streak. See you tomorrow.`,'wow'];
  const fresh=open.length==T.length&&!S.skip.length;
  if(ak.length&&fresh)return ['I adjusted today. A missed step was moved here. Check the Coach card for what changed.','happy'];
  if(d==1&&lp>1&&fresh)return [`Loop ${lp} begins today! Same routine, fresh start.`,'wow'];
  const y=addD(t,-1);
  if(fresh&&diff(y,st)>=0&&completion(y)<.7&&streak()==0)return ['Yesterday slipped away. No problem, start a new streak today.','sad'];
  if(S.miss.length&&!S.now.length&&!S.over.length)return [`You missed <b>${S.miss[0][2]}</b>${S.miss.length>1?' and '+(S.miss.length-1)+' more':''}. It is too late for today. Next is <b>${nx[2]}</b> at ${hm(nx[0])}.`,'happy'];
  if(S.over.length)return [`Quick check: did you do <b>${S.over[0][2]}</b>? Tap Yes or Skip below.`,'happy'];
  if(S.now.length)return [`Time for <b>${S.now[0][2]}</b>. ${HINT[S.now[0][1]]||S.now[0][3]+'.'}`,'happy'];
  return [`Next is <b>${nx[2]}</b> at ${hm(nx[0])}, in ${dur(Math.max(tmin(nx)-mins(),0))}. ${HINT[nx[1]]||nx[3]+'.'}`,'happy'];
}
const blocks=S=>S.map(([h,it,k])=>`<div class="sec" style="margin-top:0;margin-bottom:22px"><h2>${h}</h2>${k=='p'?it.map(p=>`<p class="txt">${p}</p>`).join(''):`<${k=='o'?'ol':'ul'} class="st">${it.map(i=>`<li>${i}</li>`).join('')}</${k=='o'?'ol':'ul'}>`}</div>`).join('');
const CK='<span class="ck"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>';

function vPlan(){
  const st=get('start',null),t=TODAY();
  if(!st)return `<div class="hd"><h1>Hair loop</h1><p>A 14-day routine that repeats.</p></div><div class="sheet">${buddy('Hi, I am Locky! I will guide you through your routine, one task at a time. Tap me any time for a tip.','happy')}<div class="card pad" style="margin-top:20px"><button class="cta" data-a="startnow">Start Day 1 today</button><button class="ghost" data-a="calopen" data-mode="start">Pick another start date</button></div></div>`;
  const d=dayOf(sel),wk=addD(sel,-parse(sel).getDay()),fut=sel>t,H=haveMap(),isT=sel==t,m=mins();
  const pills=[...Array(7)].map((_,i)=>{const s=addD(wk,i),c=completion(s);return `<button class="day ${s==sel?'sel':''}" data-a="sel" data-d="${s}"><small>${fmt(s,{weekday:'short'})}</small><span>${parse(s).getDate()}</span><i class="${c>=.7?'on':c>0?'half':''}"></i></button>`}).join('');
  let body;
  if(!d)body=`${buddy('Your plan starts later. Tap the date at the top to look around.','happy')}<p class="empty">Your plan starts on ${fmt(st,{day:'numeric',month:'long'})}.</p>`;
  else{
    const T=tasks(d,sel),D=get('done:'+sel,[]),K=get('skip:'+sel,[]),open=T.filter(x=>!D.includes(x[1])&&!K.includes(x[1]));
    const S={now:[],over:[],later:[],done:[],skip:[],miss:[]};
    T.forEach(x=>{const k=D.includes(x[1])?'done':K.includes(x[1])?'skip':!isT?'later':m>tail(x)?'miss':m>=tmin(x)+(x[1]=='bed'?150:60)?'over':m>=tmin(x)-15?'now':'later';S[k].push(x)});
    const nx=isT?(S.now[0]||S.over[0]||S.later[0]):open[0],[msg,mood]=say(t,nx,d,open,T,S),pr=party;party=0;
    const TASK_IMG={tea:'01',roll:'02',oil:'03',bath:'04',sm:'07',sn:'07',fen:'08',pow:'09',seed:'11',mas:'06',scan:'02'};
    const row=(x,mode)=>{const c=D.includes(x[1]),k=K.includes(x[1]),lk=!isT||(x[1]!='wk'&&x[1]!='bed'&&m<tmin(x)-30),nd=x[1]=='bath'&&x[4]&&x[4].indexOf('Keto')==0?'keto':NEED[x[1]],miss=nd&&H[nd]===false,ti=(x[4]&&x[4].indexOf('Keto')==0)?'05':TASK_IMG[x[1]];return `<li><label class="t ${c?'ok':''} ${k?'sk':''}"><input type="checkbox" data-a="chk" data-id="${x[1]}" ${c?'checked':''} ${lk&&!c?'disabled':''}>${CK}${ti?`<img class="th" src="img/${ti}.jpg" alt="" onerror="this.remove()">`:''}<span class="tx"><b>${x[2]}${x[4]?`<span class="tag">${x[4]}</span>`:''}${k?'<span class="tag">Skipped</span>':''}${miss?'<span class="tag buy">Buy first</span>':''}</b><small>${x[3]}${lk&&isT&&!c?' (opens at '+hm(hh(tmin(x)-30))+')':''}</small></span><span class="tm">${hm(x[0])}</span>${x[5]?`<button class="q" data-a="guide" data-g="${x[5]}" aria-label="How to do it">?</button>`:''}</label>${mode=='miss'?`<div class="ask" style="flex-wrap:wrap"><span style="flex-basis:100%">${WHYM[x[1]]||'Too late to do this properly today.'}</span><button class="mini" data-a="mark" data-id="${x[1]}">I did it</button><button class="mini quiet" data-a="skip" data-id="${x[1]}">Skip</button></div>`:''}${mode=='over'?`<div class="ask"><span>Did you do this?</span><button class="mini" data-a="mark" data-id="${x[1]}">Yes</button><button class="mini quiet" data-a="skip" data-id="${x[1]}">Skip</button></div>`:''}</li>`};
    const sec=(h,sub,arr,mode)=>arr.length?`<div class="sec" style="margin-top:16px"><h2>${h}</h2>${sub?`<p class="note" style="margin:-4px 2px 8px">${sub}</p>`:''}<ul class="card">${arr.map(x=>row(x,mode)).join('')}</ul></div>`:'';
    let lists;
    if(isT)lists=sec('Now','Due now, or within 15 minutes',S.now,'now')+sec('Check in','These are past their time. Did you do them?',S.over,'over')+sec('Missed today','Too late to do these properly. Skip them and be consistent tomorrow.',S.miss,'miss')+sec('Coming up','',S.later,'later')+sec('Done','',[...S.done,...S.skip],'done');
    else{const g={};T.forEach(x=>(g[grp(x[0])]=g[grp(x[0])]||[]).push(x));lists=Object.keys(g).map(k=>sec(k,'',g[k],'x')).join('')}
    const cl=clk(),rm=roadmap();
    const glass=isT?`<div class="glass"><div class="clk"><b id="ck1">${cl[0]}</b><i id="ck2">${cl[1]}</i><span id="ck3">${cl[2]}</span></div><div class="g2"><small>${S.now.length?'Now':S.over.length?'Check in':'Up next'}</small><b>${nx?nx[2]:'All done'}</b>${nx?`<small>${S.now.length||S.over.length?hm(nx[0]):hm(nx[0])+', in '+dur(Math.max(tmin(nx)-m,0))}</small>`:''}</div>${nx&&!fut&&m>=tmin(nx)-30?`<button class="mark" data-a="mark" data-id="${nx[1]}">Done</button>`:''}</div>`:'';
    body=`${pr?`<div class="conf">${Array.from({length:20},(_,i)=>`<i style="--x:${(i*47)%100}%;--d:${(i%7)*.09}s;--c:${i%3}"></i>`).join('')}</div>`:''}${pauseBanner()}${glass}${buddy(msg,mood)}${isT?coachCard():''}
    <div class="row" style="margin-top:20px"><div><b>${kind(d)}</b><p class="note" style="margin:0">Loop ${loopOf(sel)}, Day ${d} of 14</p></div><span class="cnt">${ring(S.done.length,T.length)}${S.done.length}/${T.length}</span></div>
    ${lists}
    ${rm.length?`<div class="sec"><h2>Roadmap</h2><ul class="card">${rm.map(x=>`<li class="rm"><div class="dt ${x[3]?'hot':''}"><b>${parse(x[0]).getDate()}</b><small>${fmt(x[0],{month:'short'})}</small></div><div><b>${x[1]}</b><span>${x[2]}</span></div></li>`).join('')}</ul></div>`:''}`;
  }
  return `<div class="hd"><div class="row" style="flex-wrap:wrap;gap:8px"><button class="ttl" data-a="calopen" data-mode="sel"><h1 style="font-size:1.45rem;white-space:nowrap">${sel==t?'Today, ':''}${fmt(sel,{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</h1><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button><span class="flame"><svg viewBox="0 0 24 24"><path d="M12 2c1 3.5 6 5.5 6 11a6 6 0 0 1-12 0c0-2.5 1.2-4 2.5-5 0 2 1 3 2 3 0-3-1-5 1.5-9z"/></svg>${streak()}</span></div>
  <div class="wkw"><button class="arr" data-a="shift" data-n="-7" aria-label="Previous week">‹</button><div class="wk">${pills}</div><button class="arr" data-a="shift" data-n="7" aria-label="Next week">›</button></div></div><div class="sheet">${body}</div>`;
}
const LH=()=>[['Start here',[['how','How this app works','Use it every day in 5 steps']]],
['Understand it',[['a:why','Why male pattern hair loss happens','Genes, DHT and shrinking follicles'],['a:cycle','The hair growth cycle','Why results take months'],['a:slow','How to slow it down','What works, honestly']]],
['Your products',[['prod','What each product does','And how to use it'],['final','My final routine','What is in, what is left out']]],
['Step-by-step guides',Object.keys(GD).map(k=>['g:'+k,GD[k][0],GD[k][1]])]];
function vLearn(){
  if(!page)return `<div class="hd"><h1>Learn</h1><p>Understand it, then do it right.</p></div><div class="sheet">${buddy('Pick a guide. You can also tap the ? on any task to jump straight to its steps.','happy')}<div style="margin-top:22px">${LH().map(([h,r])=>`<div class="sec" style="margin-top:0;margin-bottom:22px"><h2>${h}</h2><ul class="card">${r.map(x=>`<li><button class="lr" data-a="open" data-p="${x[0]}"><span><b>${x[1]}</b><small>${x[2]}</small></span><i>›</i></button></li>`).join('')}</ul></div>`).join('')}</div></div>`;
  let t,b;
  if(page=='how'){t='How this app works';b=blocks(HOW)}
  else if(page=='final'){t='My final routine';b=blocks(FINAL)}
  else if(page=='prod'){t='What each product does';b=`<ul class="card">${PROD.map(p=>`<li class="pc"><div class="row"><b>${p[0]}</b><span class="chip">${p[1]}</span></div><p><b>Gives:</b> ${p[2]}</p><p><b>How:</b> ${p[3]}</p></li>`).join('')}</ul>`}
  else if(page[0]=='a'){const a=ART[page.slice(2)];t=a[0];b=blocks(a[1])}
  else{const id=page.slice(2),g=GD[id];t=g[0];b=ill(id)+blocks(g[2])}
  return `<div class="hd"><button class="back" data-a="back">‹ Learn</button><h1>${t}</h1></div><div class="sheet">${b}</div>`;
}
function vShop(){
  const H=haveMap(),need=SHOP.filter(s=>!H[s[0]]),got=SHOP.filter(s=>H[s[0]]);
  const row=s=>`<li><label class="t ${H[s[0]]?'ok':''}"><input type="checkbox" data-a="have" data-id="${s[0]}" ${H[s[0]]?'checked':''}>${CK}<span class="tx"><b>${s[2]}</b><small>${s[1]}: ${s[4]}</small></span>${NUMS[s[0]]?`<img class="th" src="img/${NUMS[s[0]]}.jpg" alt="" onerror="this.remove()">`:''}</label></li>`;
  return `<div class="hd"><h1>Shopping</h1><div class="big">${got.length}/${SHOP.length}<span>things ready</span></div></div><div class="sheet">${buddy(need.length?`You still need ${need.length} thing${need.length>1?'s':''}. Tick each one when you have it. I will mark tasks that need something you do not have.`:'You have everything! Time to build the habit.',need.length?'happy':'wow')}
  <div class="sec"><h2>Still to buy (${need.length})</h2><ul class="card">${need.map(row).join('')||'<li class="empty">Nothing left to buy.</li>'}</ul></div>
  <div class="sec"><h2>You have (${got.length})</h2><ul class="card">${got.map(row).join('')||'<li class="empty">Nothing ticked yet.</li>'}</ul></div></div>`;
}
function vMeds(){
  return `<div class="hd"><h1>Medicines</h1><p>For information. See a doctor first.</p></div><div class="sheet">${buddy('Medicines are strong. Please ask a doctor before you start any of them.','sad')}<div class="warn" style="margin-top:18px">Do not start any medicine on your own. At 18, a dermatologist must check your scalp and health first. This page explains how they are used. It is not a prescription.</div>
  ${MED.map(m=>`<div class="mh"><h2>${m[0]}</h2><span>${m[1]}</span></div>${blocks(m[2])}`).join('')}</div>`;
}
const AL=[[6,0,'Fenugreek water and leaf powder'],[16,0,'Green tea'],[20,0,'Dermaroller (Day 7 and 13)'],[21,0,'Scalp massage, then serum'],[22,0,'Lights out']];
const intent=(h,m,msg)=>`intent:#Intent;action=android.intent.action.SET_ALARM;i.android.intent.extra.alarm.HOUR=${h};i.android.intent.extra.alarm.MINUTES=${m};S.android.intent.extra.alarm.MESSAGE=${encodeURIComponent('Hair loop: '+msg)};end`;
function vMeHome(){
  const t=TODAY(),st=get('start',null),X=xp(),lv=Math.floor(X/200)+1,cur=get('theme',0);
  const days=[...Array(14)].map((_,i)=>addD(t,i-13)).filter(s=>!st||diff(s,st)>=0);
  const cs=days.map(completion),avg=cs.length?cs.reduce((a,b)=>a+b,0)/cs.length:0;
  const scan=get('scan:'+t,{}),keys=Object.keys(localStorage).filter(k=>k.startsWith('scan:')&&k!='scan:'+t).sort().reverse();
  const L=get('sleep',[]),open=L.length&&!L[L.length-1].w,hrs=x=>(x.w-x.b)/36e5,H=L.filter(x=>x.w).slice(-7),last=H[H.length-1];
  const sl=open?'In bed since '+tm(L[L.length-1].b):last?hrs(last).toFixed(1)+' h last night':'Target: 7 to 8 hours';
  const sch=H.length?`<div class="chart" style="margin-top:14px"><i class="tl" style="bottom:${42+7/9*128}px"><em>7 h</em></i>${H.map(x=>{const h=hrs(x);return `<div><u class="${h<7?'low':''}" style="height:${Math.min(h/9*100,100)}%"></u><span><b>${h.toFixed(1)}</b>${new Date(x.b).toLocaleDateString(undefined,{weekday:'short'})}</span></div>`}).join('')}</div>`:'';
  const S=(h,b)=>`<div class="sec"><h2>${h}</h2>${b}</div>`;
  return `<div class="hd"><h1>Me</h1><div class="big">Level ${lv}<span>${X%200} of 200 XP</span></div><div class="xp"><i style="width:${X%200/2}%"></i></div></div><div class="sheet">
  ${buddy(streak()?`${streak()} day streak and ${Math.round(avg*100)}% of your routine done lately. Keep going!`:'Finish most of today\'s tasks to start a streak.',streak()?'wow':'happy')}
  <div class="stats"><div><b>${st?loopOf(t):0}</b><small>Loop</small></div><div><b>${streak()}</b><small>Day streak</small></div><div><b>${Math.round(avg*100)}%</b><small>Routine</small></div></div>
  ${S('Insights',insRows())}
  ${S('Analysis',vAnalysis())}
  ${S('Sleep',`<div class="card pad"><div class="row"><b>${sl}</b><button class="mini" data-a="${open?'wake':'bed'}">${open?'I woke up':'Going to bed'}</button></div>${sch}</div>`)}
  ${S('Daily routine',`<div class="card pad">${days.length?`<div class="chart sm">${days.map((s,i)=>`<div><u style="height:${Math.max(cs[i]*100,3)}%"></u><span>${parse(s).getDate()}</span></div>`).join('')}</div>`:'<p class="empty">Start the plan to see this chart.</p>'}</div>`)}
  ${S('Photos for '+fmt(t,{day:'numeric',month:'short'}),`<div class="card pad"><div class="slots">${SL.map(n=>`<label class="slot">${scan[n]?`<img src="${scan[n]}" alt="${n}">`:''}<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg><small>${n}</small><input type="file" accept="image/*" data-a="pic" data-s="${n}" hidden></label>`).join('')}</div><p class="note">Take them on Day 1 of each loop, dry hair, same light.</p></div>`)}
  ${keys.length?S('Earlier scans',`<ul class="card">${keys.map(k=>{const sc=get(k,{});return `<li class="pad"><b>${fmt(k.slice(5),{day:'numeric',month:'long',year:'numeric'})}</b><div class="thumbs">${SL.map(n=>sc[n]?`<img src="${sc[n]}" alt="${n}">`:'<span></span>').join('')}</div></li>`}).join('')}</ul>`):''}
  ${S('Theme',`<div class="card pad"><div class="themes">${TH.map((x,i)=>`<button class="sw ${i==cur?'on':''}" data-a="theme" data-i="${i}" aria-label="${x[0]}"><span style="background:${x[2]}"><i style="background:${x[8]}"></i></span><small>${x[0]}</small></button>`).join('')}</div></div>`)}
  ${S('Dates',`<ul class="card"><li><button class="lr" data-a="calopen" data-mode="start"><span><b>Day 1 of your plan</b><small>${st?fmt(st,{day:'numeric',month:'long',year:'numeric'}):'Not set'}</small></span><i>›</i></button></li><li><button class="lr" data-a="calopen" data-mode="doc"><span><b>Doctor visit</b><small>${get('doc',null)?fmt(get('doc'),{day:'numeric',month:'long',year:'numeric'}):'Not set'}</small></span><i>›</i></button></li></ul>`)}
  ${S('Smart timings',`<ul class="card"><li><label class="t"><input type="checkbox" data-a="smart" ${get('smart',1)?'checked':''}>${CK}<span class="tx"><b>Learn my timings</b><small>Moves a reminder to the time you usually do it</small></span></label></li>${Object.keys(LEARN).map(id=>`<li class="pad"><b>${NM[id]}</b><p class="note" style="margin:2px 0 0">Was ${hm(hh(BASE[id]))}, now ${hm(LEARN[id])}</p></li>`).join('')}</ul><p class="note">After 4 days of ticking a task at a steady time, the reminder moves to match. Nothing moves if you keep to the plan.</p>${Object.keys(LEARN).length?'<button class="ghost" data-a="resetlearn">Forget learned times</button>':''}`)}
  ${S('Reminders',`<ul class="card"><li><label class="t ${get('chime',1)?'':'off'}"><input type="checkbox" data-a="chime" ${get('chime',1)?'checked':''}>${CK}<span class="tx"><b>In-app chime and pop-up</b><small>Plays a tune while the app is open</small></span></label></li>${'Notification' in window?'<li><button class="lr" data-a="notif"><span><b>Allow notifications</b><small>Shows a banner when a task is due</small></span><i>›</i></button></li>':''}${AL.map(a=>`<li class="lr"><span><b>${hm(pad(a[0])+':'+pad(a[1]))}</b><small>${a[2]}</small></span><a class="mini" href="${intent(a[0],a[1],a[2])}">Set alarm</a></li>`).join('')}</ul><p class="note">Set alarm opens your phone clock with the name filled in. It works on Android in Chrome. A web app cannot ring when it is closed.</p>`)}
  ${S('Your data',`<p class="note" style="margin:0">Your routine is stored on this phone. Sign in from Account to keep a private cloud backup.</p><button class="ghost" data-a="export">Export backup (without photos)</button><button class="ghost red" data-a="reset">Erase all data</button>`)}</div>`;
}

const NAMES={roll:'Dermaroller',keto:'Ketoconazole wash',oil:'Oil session',wash:'Shampoo'};
function coach(){
  const st=get('start',null),t=TODAY();if(!st)return;
  const adj=s=>get('adj:'+s,{}),skips=get('skips',[]);
  const has=(k,from)=>{for(let i=0;i<=10;i++){const c=addD(from,i);if(adj(c)[k])return 1}return 0};
  const skipped=(k,src)=>skips.some(x=>x.k==k&&x.src==src);
  const near=c=>{for(let k=-2;k<=2;k++){const e=addD(c,k);if(ROLL.includes(dayOf(e))||adj(e).roll)return 1}return 0};
  const put=(k,c,src)=>{const a=adj(c);a[k]=src;set('adj:'+c,a)};
  const skip=(k,src,why)=>{skips.push({k,src,why});set('skips',skips)};
  const find=ok=>{for(let j=0;j<=3;j++){const e=addD(t,j),d=dayOf(e);if(d&&d%2==1&&ok(e,d,j))return e}return 0};
  const oilMiss=[];
  for(let i=1;i<=6;i++){
    const s=addD(t,-i);if(diff(s,st)<0)break;if(isPaused(s))continue;
    const d=dayOf(s),T=tasks(d,s),D=get('done:'+s,[]),b=T.find(x=>x[1]=='bath');
    if(i<=3&&T.some(x=>x[1]=='roll')&&!D.includes('roll')&&!has('roll',s)&&!skipped('roll',s)){
      const c=find((e,d)=>!KETO.includes(d)&&!ROLL.includes(d)&&!adj(e).keto&&!near(e));
      c?put('roll',c,s):skip('roll',s,'The next roller session is too close, so I skipped it. Never double up. Carry on with the plan.');
    }
    if(i<=3&&b&&b[4]&&b[4].indexOf('Keto')==0&&!D.includes('bath')&&!has('keto',s)&&!skipped('keto',s)){
      const c=find((e,d,j)=>!ROLL.includes(d)&&!KETO.includes(d)&&!adj(e).keto&&!(j==0&&get('done:'+e,[]).includes('bath')));
      c?put('keto',c,s):skip('keto',s,'No clean shampoo day nearby, so I skipped it this loop. It returns on its next scheduled day.');
    }
    if(T.some(x=>x[1]=='oil')&&!D.includes('oil'))oilMiss.push(s);
  }
  if(oilMiss.length>=2&&!has('oil',oilMiss[oilMiss.length-1])){
    const c=find((e,d)=>!KETO.includes(d)&&!OIL.includes(d)&&!adj(e).oil&&!adj(e).keto);
    if(c)put('oil',c,oilMiss[0]);
  }
  const y=addD(t,-1);
  if(diff(y,st)>=0&&dayOf(t)%2==0&&!adj(t).wash&&!REC.includes(dayOf(t))){
    const b=tasks(dayOf(y),y).find(x=>x[1]=='bath'),Dy=get('done:'+y,[]);
    if(b&&b[2]=='Bath and shampoo'&&!Dy.includes('bath')&&!Dy.includes('roll')&&!get('done:'+t,[]).includes('bath'))put('wash',t,y);
  }
}
const HOWC={roll:'Do it on a clean-scalp evening. Nothing on the scalp for 24 hours after.',keto:'It replaces your mild shampoo that day. Leave it 3 to 5 minutes.',oil:'Two oil sessions were missed, so one extra is added. Never sleep with oil on.',wash:'A mild wash on back-to-back days is fine.'};
function coachLog(){
  const t=TODAY(),L=[];
  for(let i=-3;i<=3;i++){const c=addD(t,i),a=get('adj:'+c,{});
    Object.keys(a).forEach(k=>L.push({t:`${NAMES[k]} missed on ${fmt(a[k],{day:'numeric',month:'short'})}`,h:`Moved to ${i==0?'today':fmt(c,{weekday:'short',day:'numeric',month:'short'})}. ${HOWC[k]}`}))}
  get('skips',[]).filter(x=>diff(t,x.src)<=7).forEach(x=>L.push({t:`${NAMES[x.k]} missed on ${fmt(x.src,{day:'numeric',month:'short'})}`,h:x.why}));
  return L;
}
function coachCard(){
  const L=coachLog(),t=TODAY(),st=get('start',null),y=addD(t,-1);
  if(st&&diff(y,st)>=0){const T=tasks(dayOf(y),y),D=get('done:'+y,[]),m=T.filter(x=>!D.includes(x[1]));
    if(m.length)L.unshift({t:m.length==T.length?'Yesterday was skipped':`Yesterday: ${T.length-m.length} of ${T.length} done`,h:'Habits are never doubled. Carry on from today. Missed: '+m.slice(0,3).map(x=>x[2]).join(', ')+(m.length>3?' and more':'')+'.'})}
  if(!L.length)return '';
  return `<div class="sec"><h2>Coach</h2><ul class="card">${L.slice(0,4).map(x=>`<li class="pad"><b>${x.t}</b><p class="note" style="margin:4px 0 0">${x.h}</p></li>`).join('')}</ul></div>`;
}
const GR=[['fen',['fen'],'Fenugreek water'],['pow',['pow'],'Leaf powder'],['seed',['seed'],'Seeds'],['tea',['tea'],'Green tea'],['bath',['bath'],'Bath and wash'],['oil',['oil'],'Oil session'],['roll',['roll'],'Dermaroller'],['sm',['sm','sn'],'Serum'],['mas',['mas'],'Scalp massage'],['soak',['soak'],'Soak fenugreek'],['bed',['bed'],'Lights out']];
const MANAGE={fen:'Keep the glass next to your toothbrush. Soak it right after dinner so it is ready.',pow:'Keep the jar next to the fenugreek glass and take both together.',seed:'Put the seed jar beside the breakfast things. Add 1 tbsp to curd if you are in a rush.',tea:'Keep the 4 PM alarm on. If you are out, carry a tea bag.',bath:'Keep shampoo days fixed: odd days. Put a reminder the night before.',oil:'Set the oil cup out the night before. Wake 5 minutes earlier on oil days.',roll:'Pick the evening you are free. Soak the roller at 7:30 PM so it is ready at 8.',sm:'Keep the bottle by your bed. Spray right after the bath and again before lights out.',mas:'Do it at 9 PM while watching a video, right before the serum. Five minutes only.',soak:'Soak the seeds right after dinner. It takes 10 seconds.',bed:'Phone away at 9:45 PM. Same bedtime every day, even on weekends.'};
function analyse(){
  const st=get('start',null),t=TODAY(),days=[];
  for(let i=1;i<=14;i++){const s=addD(t,-i);if(!st||diff(s,st)<0)break;if(!isPaused(s))days.push(s)}
  if(!days.length)return null;
  const acc={},tod={Morning:[0,0],Daytime:[0,0],Evening:[0,0]};
  GR.forEach(g=>acc[g[0]]=[0,0]);
  days.forEach(s=>{const T=tasks(dayOf(s),s),D=get('done:'+s,[]);T.forEach(x=>{const ok=D.includes(x[1]),g=GR.find(g=>g[1].includes(x[1])),b=tod[grp(x[0])];if(g){acc[g[0]][1]++;if(ok)acc[g[0]][0]++}b[1]++;if(ok)b[0]++})});
  const rows=GR.map(g=>({id:g[0],name:g[2],n:acc[g[0]][1],pct:acc[g[0]][1]?Math.round(acc[g[0]][0]/acc[g[0]][1]*100):0})).filter(r=>r.n>0);
  const av=a=>a.reduce((x,y)=>x+y,0)/a.length,a7=days.slice(0,7).map(completion),b7=days.slice(7,14).map(completion);
  return{rows,weak:rows.filter(r=>r.n>=3&&r.pct<70).sort((a,b)=>a.pct-b.pct).slice(0,2),trend:a7.length>=3&&b7.length>=3?Math.round((av(a7)-av(b7))*100):null,tod:Object.entries(tod).map(([k,v])=>[k,v[1]?Math.round(v[0]/v[1]*100):null])};
}
function vAnalysis(){
  const A=analyse();if(!A)return '<p class="empty">Complete a day or two and your analysis appears here.</p>';
  return `<div class="card pad">${A.trend!=null?`<div class="row"><b>This week vs last week</b><span class="cnt" style="color:${A.trend>=0?'var(--ok)':'var(--amb)'}">${A.trend>=0?'+':''}${A.trend} pts</span></div>`:'<p class="note" style="margin:0">The weekly trend shows after a few more days.</p>'}<div class="stats" style="margin-top:14px">${A.tod.map(([k,v])=>`<div><b>${v==null?'-':v+'%'}</b><small>${k}</small></div>`).join('')}</div></div>
  <div class="card pad" style="margin-top:12px">${A.rows.map(r=>`<div class="ar"><span>${r.name}</span><span class="bar2"><i style="width:${r.pct}%" class="${r.pct<70?'low':''}"></i></span><em>${r.pct}%</em></div>`).join('')}</div>
  ${A.weak.length?`<h2 style="margin:18px 2px 10px">How to fix your weak spots</h2>${A.weak.map(r=>`<div class="card pad" style="margin-bottom:10px"><b>${r.name}: ${r.pct}% done</b><p class="note">${MANAGE[r.id]}</p></div>`).join('')}`:'<p class="note">No weak spots. Everything is above 70%.</p>'}`;
}

const NUM={tea:'01',roller:'02',oil:'03',wash:'04',keto:'05',massage:'06',serum:'07',fen:'08',powder:'09',rwater:'10',seeds:'11'};
const NUMS={tea:'01',roller:'02',oil:'03',pso:'03',vite:'03',mild:'04',keto:'05',mass:'06',cup:'06',serum:'07',fen:'08',pow:'09',rose:'10',seeds:'11',prot:'11',alc:'12',test:'13'};
const REASONS=['No time','Forgot','Do not have it','Not feeling well','Travelling','Did not want to'];
const WT={roll:3,bath:2,oil:2,bed:2,sm:1,sn:1,fen:1,pow:1,seed:1,tea:1,mas:1,soak:1,scan:1};
const wt=x=>x[1]=='bath'&&x[4]&&x[4].indexOf('Keto')==0?3:(WT[x[1]]!=null?WT[x[1]]:0);
const isPaused=s=>{const p=get('pause',null);return !!p&&s>=p.a&&s<=p.b};
const grade=s=>s==null?'No data yet':s<40?'Getting started':s<70?'Building the habit':s<90?'Strong':'Elite';
function pauseBanner(){const p=get('pause',null),t=TODAY();if(!p||t<p.a||t>p.b)return '';return `<div class="warn" style="margin-bottom:16px">Paused until ${fmt(p.b,{day:'numeric',month:'short'})}. Your streak is safe. <button class="mini" data-a="resume" style="margin-left:8px">Resume now</button></div>`}
function canTick(id,day){if(day!=TODAY())return false;if(id=='wk'||id=='bed')return true;const x=tasks(dayOf(day),day).find(t=>t[1]==id);return !!x&&mins()>=tmin(x)-30}
function vAsk(){
  if(!ask)return '';
  const x=tasks(dayOf(ask.day),ask.day).find(t=>t[1]==ask.id);
  return `<div class="ovl"><div class="bk" data-a="askx"></div><div class="cal"><b>Why skip ${x?x[2]:'this'}?</b><p class="note" style="margin:4px 0 12px">Pick one. It helps me fix your plan.</p><div class="reasons">${REASONS.map((r,i)=>`<button class="rs" data-a="why" data-r="${i}">${r}</button>`).join('')}</div><button class="ghost" data-a="askx">Cancel</button></div></div>`;
}
function toastFast(){$('#toast').innerHTML=`<div class="tt">${MAS('cheer','happy')}<div><small>Quick check</small><b>That was fast. Did you really do all of those?</b></div><button class="mark" data-a="yes">Yes</button><button class="mini" data-a="undo">Undo</button></div>`}
function scoreData(n,off){
  off=off||0;const st=get('start',null),t=TODAY(),W=get('why',[]);let tw=0,dw=0,on=0,tot=0,sk=0,un=0,ans=0,days=0;
  for(let i=1+off;i<=n+off;i++){
    const s=addD(t,-i);if(!st||diff(s,st)<0)break;if(isPaused(s))continue;days++;
    const T=tasks(dayOf(s),s),D=get('done:'+s,[]),K=get('skip:'+s,[]),dt=get('dt:'+s,{});
    T.forEach(x=>{const w=wt(x);if(!w)return;tw+=w;
      if(D.includes(x[1])){dw+=w;if(dt[x[1]]!=null){tot++;if(Math.abs(dt[x[1]]-tmin(x))<=30)on++}}
      else{if(K.includes(x[1]))sk++;else un++;if(W.some(y=>y.d==s&&y.id==x[1]))ans++}})}
  const L=get('sleep',[]).filter(x=>x.w).slice(-7),sl=L.length?L.filter(x=>(x.w-x.b)/36e5>=7).length/L.length:null;
  const P=[[tw?dw/tw:null,60],[tot?on/tot:null,20],[sl,10],[(sk+un)?ans/(sk+un):null,10]].filter(p=>p[0]!=null);
  const score=days&&P.length?Math.round(P.reduce((q,p)=>q+p[0]*p[1],0)/P.reduce((q,p)=>q+p[1],0)*100):null;
  return{score,days,cons:tw?dw/tw:null,time:tot?on/tot:null,sl,eng:(sk+un)?ans/(sk+un):null,sk,un};
}
function bestStreak(){const st=get('start',null);if(!st)return 0;let b=0,c=0;for(let s=st;diff(TODAY(),s)>0;s=addD(s,1)){if(isPaused(s))continue;if(completion(s)>=.7){c++;b=Math.max(b,c)}else c=0}return Math.max(b,streak())}
function missedList(n){
  const m={},st=get('start',null),t=TODAY(),W=get('why',[]);
  for(let i=1;i<=n;i++){const s=addD(t,-i);if(!st||diff(s,st)<0)break;if(isPaused(s))continue;
    const T=tasks(dayOf(s),s),D=get('done:'+s,[]),K=get('skip:'+s,[]);
    T.forEach(x=>{if(!wt(x)||D.includes(x[1]))return;const k=x[1]=='bath'&&x[4]&&x[4].indexOf('Keto')==0?'keto':x[1]=='sn'?'sm':x[1],e=m[k]=m[k]||{id:k,name:x[2],n:0,r:{}},w=W.find(y=>y.d==s&&y.id==x[1]),r=w?REASONS[w.r]:K.includes(x[1])?'Skipped':'No answer';e.n++;e.r[r]=(e.r[r]||0)+1})}
  return Object.values(m).sort((a,b)=>b.n-a.n);
}
const FOOD=['Food habits work on the weekly average, not on one day. One miss does not matter. Three in a week does.','No catch-up needed','Never double up. Link it to something you already do every day.'];
const IMP={
roll:['Microneedling helps your oil and serum reach the follicles. One miss slows that boost a little.','Fixable','The coach moves it to a clean-scalp evening if the next session is far enough away. Never do two close together.'],
keto:['It keeps scalp yeast and oil under control. One miss is small. Three in a month lets flakes and itch come back.','Fixable','It moves to the next shampoo day. Keep the bottle in the bathroom with a sticker.'],
oil:['Oil sessions feed the scalp with rosemary and pumpkin seed oil. One miss is minor.','Partly fixable','Two misses in a week add one extra session. Never oil twice in one day.'],
bath:['A skipped wash lets oil and flakes build up, which can itch and block the scalp.','Fixable','Wash the next day with a mild shampoo.'],
sm:['Serum is a cosmetic boost. One miss has almost no effect.','No catch-up needed','Just continue. Never double the amount.'],
fen:FOOD,pow:FOOD,seed:FOOD,tea:FOOD,soak:FOOD,
mas:['Massage helps comfort and the habit. One miss does not matter.','No catch-up needed','Do it at 9 PM with a video, right before the serum.'],
bed:['Sleep affects shedding and stress. Short nights add up.','Partly fixable','Sleep 20 minutes earlier for two nights. Lost sleep cannot be fully repaid.'],
scan:['Photos show whether the routine works. A missed scan only delays the comparison.','Fixable','Take the photos today or tomorrow in the same light.']};
const RSFIX={'No time':'On busy days do only the core three: fenugreek water, serum, lights out. Skip the rest honestly.','Forgot':'Keep the in-app reminders and phone alarms on. Tie each habit to something you already do.','Do not have it':'Open Shop and buy the missing item. I tag those tasks with Buy first.','Not feeling well':'Rest and skip. If your scalp itches, burns or looks red, see a doctor before using any product.','Travelling':'Use Pause mode so your streak is safe, then restart on the first day back.','Did not want to':'Be honest about which habit you dislike. Move it to a better time instead of dropping it.','No answer':'Answer the check-in questions. Without a reason I cannot find the cause.'};
function mpage(t,b){return `<div class="hd"><button class="back" data-a="mback">‹ Me</button><h1>${t}</h1></div><div class="sheet">${b}</div>`}
function vWhy(){
  const M=missedList(14),tot=M.reduce((q,m)=>q+m.n,0),R={};
  M.forEach(m=>Object.keys(m.r).forEach(k=>R[k]=(R[k]||0)+m.r[k]));
  const top=Object.entries(R).sort((x,y)=>y[1]-x[1]);
  if(!tot)return mpage('Missed steps and why',buddy('No missed steps in the last 14 days. Nice and steady!','wow')+'<p class="note" style="margin-top:16px">When you skip or miss something, this page shows why it happened, what it costs, and how to fix it.</p>');
  return mpage('Missed steps and why',`${buddy(`You missed ${tot} step${tot>1?'s':''} in 14 days. The most common reason: <b>${top[0][0]}</b>.`,'happy')}
  <div class="sec"><h2>Reasons</h2><div class="card pad">${top.map(([k,v])=>`<div class="ar"><span>${k}</span><span class="bar2"><i style="width:${v/tot*100}%" class="low"></i></span><em>${v}</em></div>`).join('')}</div></div>
  <div class="sec"><h2>What each miss costs</h2>${M.slice(0,8).map(m=>{const I=IMP[m.id]||FOOD;return `<div class="card pad" style="margin-bottom:10px"><div class="row"><b>${m.name}</b><span class="chip">${I[1]}</span></div><p class="note" style="margin:6px 0 0">Missed ${m.n} time${m.n>1?'s':''}: ${Object.entries(m.r).map(([k,v])=>k+' '+v).join(', ')}.</p><p class="txt" style="margin:8px 0 4px">${I[0]}</p><p class="note" style="margin:0"><b style="color:var(--ink)">Fix:</b> ${I[2]}</p></div>`}).join('')}</div>
  <div class="sec"><h2>From tomorrow</h2><ul class="st">${top.slice(0,2).map(([k])=>RSFIX[k]?`<li>${RSFIX[k]}</li>`:'').join('')}<li>Follow the list in order. Never catch up by doing a step twice.</li><li>No single miss ruins your progress. The weekly pattern is what counts.</li></ul></div>`);
}
function vScore(){
  const A=scoreData(14),B=scoreData(7),C=scoreData(7,7),An=analyse();
  const bar=(n,v)=>v==null?'':`<div class="ar"><span>${n}</span><span class="bar2"><i style="width:${Math.round(v*100)}%" class="${v<.7?'low':''}"></i></span><em>${Math.round(v*100)}%</em></div>`;
  const wk=B.score!=null&&C.score!=null?B.score-C.score:null,wins=An?An.rows.filter(r=>r.n>=3&&r.pct>=90).map(r=>r.name):[];
  return mpage('Score board',`<div class="scorecard"><div class="sc">${A.score==null?'-':A.score}</div><div><b>${grade(A.score)}</b><p class="note" style="margin:2px 0 0">Last 14 days. Best streak ${bestStreak()} days.</p></div></div>
  ${buddy(A.score==null?'Finish a day and your score appears here.':A.score>=70?'Strong work! Keep your timing steady.':'Every honest day moves this number. Check the missed steps page for what to fix.',A.score>=70?'wow':'happy')}
  <div class="sec"><h2>What makes your score</h2><div class="card pad">${bar('Doing the steps',A.cons)}${bar('On time',A.time)}${bar('Sleep 7 h or more',A.sl)}${bar('Reasons given',A.eng)}<p class="note">Steps are weighted: dermaroller and ketoconazole count 3, oil, washing and sleep count 2, daily habits count 1.</p></div></div>
  <div class="sec"><h2>This week vs last week</h2><div class="card pad"><div class="row"><b>${B.score==null?'-':B.score} now, ${C.score==null?'-':C.score} before</b><span class="cnt" style="color:${wk==null||wk>=0?'var(--ok)':'var(--amb)'}">${wk==null?'':(wk>=0?'+':'')+wk+' pts'}</span></div><p class="note">${B.sk} skipped and ${B.un} unanswered misses this week.</p></div></div>
  <div class="sec"><h2>Wins</h2>${wins.length?`<ul class="st">${wins.map(w=>`<li>${w}: 90% or better</li>`).join('')}</ul>`:'<p class="note">No habit is at 90% yet. Aim for one this week.</p>'}</div>`);
}
const OPT={stress:['1','2','3','4','5'],shed:['Less','Same','More'],itch:['None','Mild','Bad'],oil:['Dry','Normal','Oily']};
function vCheck(){
  const t=TODAY(),L=get('log:'+t,{}),p=get('pause',null);
  const ch=(k,lab)=>`<div style="margin-bottom:14px"><b>${lab}</b><div class="opts">${OPT[k].map(v=>`<button class="op ${L[k]==v?'on':''}" data-a="lg" data-k="${k}" data-v="${v}">${v}</button>`).join('')}</div></div>`;
  const rows=[...Array(7)].map((_,i)=>{const s=addD(t,-i),l=get('log:'+s,null);return l?`<li class="pad"><b>${fmt(s,{day:'numeric',month:'short'})}</b><p class="note" style="margin:2px 0 0">${['stress','shed','itch','oil'].filter(k=>l[k]).map(k=>k+' '+l[k]).join(', ')}${l.water!=null?', water '+l.water:''}</p></li>`:''}).join('');
  const E=[...Array(21)].map((_,i)=>get('log:'+addD(t,-i),null)).filter(l=>l&&l.shed&&l.stress),hi=E.filter(l=>l.shed=='More'),lo=E.filter(l=>l.shed!='More'),av=q=>q.reduce((x,l)=>x+ +l.stress,0)/q.length;
  return mpage('Daily check-in',`${buddy('Two minutes a day. Over weeks this shows what really changes your shedding.','happy')}
  <div class="sec"><h2>Today</h2><div class="card pad">${ch('stress','Stress (1 calm, 5 high)')}<div class="row" style="margin-bottom:14px"><b>Water glasses</b><span class="row" style="gap:12px"><button class="op" data-a="lg" data-k="water" data-v="-1">-</button><b>${L.water||0}</b><button class="op" data-a="lg" data-k="water" data-v="1">+</button></span></div>${ch('shed','Hair shedding today')}${ch('itch','Scalp itch')}${ch('oil','Scalp oiliness')}</div></div>
  <div class="sec"><h2>Pattern</h2><div class="card pad"><p class="txt" style="margin:0">${E.length>=4&&hi.length&&lo.length?`On days with more shedding your stress averaged ${av(hi).toFixed(1)}, against ${av(lo).toFixed(1)} on other days.`:'Log stress and shedding for a few days to see patterns.'}</p></div></div>
  ${rows?`<div class="sec"><h2>Recent</h2><ul class="card">${rows}</ul></div>`:''}
  <div class="sec"><h2>Pause mode</h2><div class="card pad"><p class="note" style="margin:0 0 12px">Travelling or unwell? Pause keeps your streak and score safe. Missed days in a pause are not counted.</p>${p&&TODAY()<=p.b?`<button class="cta" data-a="resume">Resume now (paused until ${fmt(p.b,{day:'numeric',month:'short'})})</button>`:`<div class="opts">${[1,3,7].map(n=>`<button class="op" data-a="pause" data-n="${n}">Pause ${n} day${n>1?'s':''}</button>`).join('')}</div>`}</div></div>`);
}
function docText(){
  const A=scoreData(14),st=get('start',null),L=get('sleep',[]).filter(x=>x.w).slice(-7),av=L.length?(L.reduce((q,x)=>q+(x.w-x.b)/36e5,0)/L.length).toFixed(1)+' h':'no data';
  return ['Hair care routine summary','Plan started: '+(st||'not set')+', loop '+(st?loopOf(TODAY()):0),'Routine score (14 days): '+(A.score==null?'n/a':A.score+' of 100')+'. Steps done: '+(A.cons==null?'n/a':Math.round(A.cons*100)+'%'),'Average sleep (last 7 nights): '+av,'Routine: rosemary and pumpkin seed oil with vitamin E, ketoconazole 2% shampoo twice per 14 days, dermaroller 0.5 mm twice per 14 days, scalp massage, Cuticapil serum, fenugreek, leaf powder, seeds, green tea, protein, 7 to 8 h sleep.','Medicines: none recorded in this app.','Questions: What stage is my hair loss? Are minoxidil or finasteride right for me now? Is my routine, including the dermaroller, safe with them? Which blood tests do I need?'].join('\n');
}
function vDoctor(){
  const ks=Object.keys(localStorage).filter(k=>k.startsWith('scan:')).sort(),f=ks.length?get(ks[0],{}):{},l=ks.length>1?get(ks[ks.length-1],{}):null;
  const im=(k,d)=>d&&d.Front?`<div><img src="${d.Front}" alt="" style="width:100%;border-radius:12px"><small class="note">${fmt(k.slice(5),{day:'numeric',month:'short',year:'numeric'})}</small></div>`:'';
  return mpage('Doctor summary',`${buddy('Show this page to your dermatologist. It saves explaining everything from memory.','happy')}
  <div class="sec"><div class="card pad"><p class="txt" style="white-space:pre-wrap;margin:0;font-size:.92rem">${docText()}</p></div><button class="cta" style="margin-top:12px" data-a="copysum">${copied?'Copied':'Copy summary'}</button></div>
  ${ks.length?`<div class="sec"><h2>Photos</h2><div class="slots" style="grid-template-columns:1fr 1fr">${im(ks[0],f)}${l?im(ks[ks.length-1],l):''}</div></div>`:''}`);
}
function insRows(){
  const A=scoreData(14),M=missedList(14).reduce((q,m)=>q+m.n,0);
  const R=[['score','Score board',A.score==null?'Appears after your first day':`${A.score} of 100, ${grade(A.score)}`],['why','Missed steps and why',M?`${M} missed in 14 days`:'Nothing missed lately'],['check','Daily check-in and pause','Stress, water, scalp, pause mode'],['doctor','Doctor summary','One page to show your dermatologist']];
  return `<ul class="card">${R.map(x=>`<li><button class="lr" data-a="mopen" data-p="${x[0]}"><span><b>${x[1]}</b><small>${x[2]}</small></span><i>›</i></button></li>`).join('')}</ul>`;
}
function vMe(){return mp?{score:vScore,why:vWhy,check:vCheck,doctor:vDoctor}[mp]():vMeHome()}
function vCal(){
  if(!cal)return '';
  const[y,mo]=cal.m.split('-').map(Number),first=new Date(y,mo-1,1),n=new Date(y,mo,0).getDate(),t=TODAY();
  const cur=cal.mode=='start'?get('start',null):cal.mode=='doc'?get('doc',null):sel;
  const cells=[...Array(first.getDay()).fill('<span></span>'),...Array.from({length:n},(_,i)=>{const s=`${y}-${pad(mo)}-${pad(i+1)}`,c=cal.mode=='sel'?completion(s):0;return `<button class="cd ${s==cur?'cur':''} ${s==t?'td':''}" data-a="calpick" data-d="${s}">${i+1}${c>=.7?'<i></i>':''}</button>`})];
  return `<div class="ovl"><div class="bk" data-a="calx"></div><div class="cal"><div class="row"><button class="arr2" data-a="calnav" data-n="-1" aria-label="Previous month">‹</button><b>${first.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</b><button class="arr2" data-a="calnav" data-n="1" aria-label="Next month">›</button></div><div class="cg">${'SMTWTFS'.split('').map(l=>`<small>${l}</small>`).join('')}${cells.join('')}</div><div class="row" style="margin-top:14px"><b>${cal.mode=='start'?'Pick Day 1':cal.mode=='doc'?'Doctor visit date':'Jump to a date'}</b><button class="mini" data-a="calx">Close</button></div></div></div>`;
}
function render(){
  LEARN=learnTimes();
  coach();
  const q=quiet;quiet=0;$('#app').className=q?'qt':'';
  document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t==tab));
  $('#app').innerHTML=({plan:vPlan,learn:vLearn,shop:vShop,meds:vMeds,me:vMe,...(window.XV||{})})[tab]()+vCal()+vAsk();
}
function chime(){
  try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();
    [[659,0],[659,.2],[523,.4],[784,.65]].forEach(([f,d])=>{const o=AC.createOscillator(),g=AC.createGain(),s=AC.currentTime+d;o.type='triangle';o.frequency.value=f;o.connect(g);g.connect(AC.destination);g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.3,s+.03);g.gain.exponentialRampToValueAtTime(.0001,s+.35);o.start(s);o.stop(s+.4)})}catch(e){}
}
function toast(x,type){
  const c=type=='chk';
  $('#toast').innerHTML=`<div class="tt">${MAS('cheer','happy')}<div><small>${c?'Quick check':'Time for'}</small><b>${c?'Did you do '+x[2]+'?':x[2]}</b></div><button class="mark" data-a="tmark" data-id="${x[1]}">${c?'Yes':'Done'}</button>${c?`<button class="mini" data-a="tskip" data-id="${x[1]}">Skip</button>`:''}<button class="x" data-a="tclose" aria-label="Close">×</button></div>`;
}
function tick(){
  const c=clk(),e=$('#ck1');if(e){e.textContent=c[0];$('#ck2').textContent=c[1];$('#ck3').textContent=c[2]}
  const m=mins();
  if(m!=lastMin){lastMin=m;if(tab=='plan'&&!cal&&sel==TODAY()){quiet=1;render()}}
  if(new Date().getSeconds()%10)return;
  const st=get('start',null);if(!st||!get('chime',1))return;
  const t=TODAY(),d=dayOf(t);if(!d)return;
  const D=get('done:'+t,[]),K=get('skip:'+t,[]),F=get('fired:'+t,[]);
  for(const x of tasks(d,t)){
    if(['bf','lu','din'].includes(x[1])||D.includes(x[1])||K.includes(x[1]))continue;
    const tt=tmin(x);let type=0,key;
    if(m>=tt&&m<tt+2&&!F.includes(x[1])){type='due';key=x[1]}
    else if(m>=tt+30&&m<tt+240&&!F.includes('c:'+x[1])){type='chk';key='c:'+x[1]}
    if(type){F.push(key);set('fired:'+t,F);chime();toast(x,type);
      try{if(window.Notification&&Notification.permission=='granted')new Notification('Hair loop',{body:type=='chk'?'Did you do '+x[2]+'?':x[2]+': '+x[3]})}catch(err){}
      break}
  }
}
function shrink(file,max,cb){
  const img=new Image();
  img.onload=()=>{const w=Math.min(max,img.width),c=document.createElement('canvas');c.width=w;c.height=img.height*w/img.width;c.getContext('2d').drawImage(img,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.72));URL.revokeObjectURL(img.src)};
  img.src=URL.createObjectURL(file);
}
function pic(file,slot){shrink(file,480,u=>{const k='scan:'+TODAY(),o=get(k,{});o[slot]=u;if(set(k,o))render()})}
const FIND={tea:'green tea leaves',roller:'derma roller',oil:'hair oil',wash:'shampoo',keto:'shampoo bottle',massage:'scalp massage',serum:'serum dropper',fen:'fenugreek seeds',powder:'curry leaves',rwater:'rosemary',photos:'phone selfie',seeds:'pumpkin seeds'};
function ill(id){
  const p=get('photo:'+id,null),q=FIND[id]||id;
  return `<div class="ill">${p?`<img src="${p}" alt="">`:`<img src="img/${id}.jpg" alt="" onerror="this.onerror=function(){this.outerHTML=ILL('${IC[id]||'drop'}')};this.src='img/${NUM[id]||'00'}.jpg'">`}</div><div class="phb"><label class="mini">${p?'Change photo':'Add photo'}<input type="file" accept="image/*" data-a="gphoto" data-g="${id}" hidden></label><a class="mini" href="https://unsplash.com/s/photos/${q.replace(/ /g,'-')}" target="_blank" rel="noopener">Unsplash</a><a class="mini" href="https://www.pexels.com/search/${encodeURIComponent(q)}/" target="_blank" rel="noopener">Pexels</a></div>`;
}
function markDone(id,day){const k='done:'+day,D=get(k,[]);if(!D.includes(id))D.push(id);set(k,D);cheer=1;
  const K=get('skip:'+day,[]);if(K.includes(id))set('skip:'+day,K.filter(i=>i!=id));
  recent=recent.filter(r=>Date.now()-r.t<60000);recent.push({id,day,t:Date.now()});if(recent.length>=3&&day==TODAY())fast=1;
  if(day==TODAY()){const o=get('dt:'+day,{});o[id]=mins();set('dt:'+day,o)}
 if(day==TODAY()&&tasks(dayOf(day),day).every(x=>D.includes(x[1])))party=1}
document.addEventListener('click',e=>{
  if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(err){}
  const t=e.target.closest('[data-t]');if(t){tab=t.dataset.t;page=null;mp=null;tipI=-1;render();return window.scrollTo(0,0)}
  const a=e.target.closest('[data-a]');if(!a||a.tagName=='INPUT')return;
  const x=a.dataset.a,L=get('sleep',[]);
  if(x!='tap')tipI=-1;
  if(x=='tap'){tipI=(tipI+1)%TIPS.length;cheer=1}
  if(x=='startnow'){set('start',TODAY());sel=TODAY();cheer=1}
  if(x=='sel')sel=a.dataset.d;
  if(x=='shift')sel=addD(sel,+a.dataset.n);
  if(x=='mark'&&canTick(a.dataset.id,sel))markDone(a.dataset.id,sel);
  if(x=='tmark'){markDone(a.dataset.id,TODAY());$('#toast').innerHTML=''}
  if(x=='tclose')$('#toast').innerHTML='';
  if(x=='skip'||x=='tskip'){ask={id:a.dataset.id,day:x=='skip'?sel:TODAY()};$('#toast').innerHTML=''}
  if(x=='why'&&ask){const k='skip:'+ask.day,K=get(k,[]);if(!K.includes(ask.id))K.push(ask.id);set(k,K);const W=get('why',[]);W.push({d:ask.day,id:ask.id,r:+a.dataset.r});set('why',W);ask=null}
  if(x=='askx')ask=null;
  if(x=='mopen')mp=a.dataset.p;
  if(x=='mback')mp=null;
  if(x=='lg'){const k=a.dataset.k,v=a.dataset.v,d=TODAY(),L=get('log:'+d,{});if(k=='water')L.water=Math.max(0,(L.water||0)+ +v);else L[k]=L[k]==v?undefined:v;set('log:'+d,L)}
  if(x=='pause'){const d=TODAY();set('pause',{a:d,b:addD(d,+a.dataset.n-1)})}
  if(x=='resume')localStorage.removeItem('pause');
  if(x=='yes'){recent=[];$('#toast').innerHTML=''}
  if(x=='undo'){recent.forEach(r=>{const k='done:'+r.day,D=get(k,[]).filter(i=>i!=r.id);set(k,D);const o=get('dt:'+r.day,{});delete o[r.id];set('dt:'+r.day,o)});recent=[];$('#toast').innerHTML=''}
  if(x=='copysum'){try{navigator.clipboard.writeText(docText())}catch(e){}copied=1;setTimeout(()=>{copied=0;render()},2000)}
  if(x=='resetlearn'){Object.keys(localStorage).filter(k=>k.startsWith('dt:')).forEach(k=>localStorage.removeItem(k))}
  if(x=='open')page=a.dataset.p;
  if(x=='back')page=null;
  if(x=='guide'){tab='learn';page='g:'+a.dataset.g}
  if(x=='theme'){set('theme',+a.dataset.i);applyTheme()}
  if(x=='calopen'){const m=a.dataset.mode,v=m=='start'?get('start',null):m=='doc'?get('doc',null):sel;cal={mode:m,m:(v||TODAY()).slice(0,7)}}
  if(x=='calx')cal=null;
  if(x=='calnav'){const[y,mo]=cal.m.split('-').map(Number),d=new Date(y,mo-1+ +a.dataset.n,1);cal.m=`${d.getFullYear()}-${pad(d.getMonth()+1)}`}
  if(x=='calpick'){const d=a.dataset.d;if(cal.mode=='start'){set('start',d);sel=TODAY();tab='plan'}else if(cal.mode=='doc')set('doc',d);else{sel=d;tab='plan'}cal=null}
  if(x=='notif'&&window.Notification)Notification.requestPermission();
  if(x=='bed'){L.push({b:Date.now()});set('sleep',L)}
  if(x=='wake'&&L.length){L[L.length-1].w=Date.now();set('sleep',L)}
  if(x=='export'){const o={};for(let i=0;i<localStorage.length;i++){const n=localStorage.key(i);if(!n.startsWith('scan:'))o[n]=localStorage.getItem(n)}
    HLReport.saveText('hair-loop-backup.json',JSON.stringify(o),'Hair Loop backup').then(r=>{if(window.HL&&r&&r.msg)HL.toast(r.msg,r.ok?'ok':'err')});return}
  if(x=='reset'){if(!confirm('Erase all data on this phone?'))return;localStorage.clear();sel=TODAY();applyTheme()}
  render();
  if(fast){fast=0;toastFast()}
  if(['open','back','guide','calpick','mopen','mback'].includes(x))window.scrollTo(0,0);
});
document.addEventListener('change',e=>{
  const c=e.target,x=c.dataset.a;if(!x)return;
  if(x=='chk'){const k='done:'+sel,D=get(k,[]),i=D.indexOf(c.dataset.id);if(i<0){if(canTick(c.dataset.id,sel))markDone(c.dataset.id,sel)}else if(sel==TODAY()){D.splice(i,1);set(k,D)}}
  if(x=='chk'&&fast){fast=0;render();toastFast();return}
  if(x=='have'){const H=haveMap();H[c.dataset.id]=c.checked;set('have',H)}
  if(x=='chime')set('chime',c.checked?1:0);
  if(x=='smart')set('smart',c.checked?1:0);
  if(x=='pic'&&c.files[0])return pic(c.files[0],c.dataset.s);
  if(x=='gphoto'&&c.files[0])return shrink(c.files[0],900,u=>{if(set('photo:'+c.dataset.g,u))render()});
  render();
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
setInterval(tick,1000);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
try{const sp=$('#splash');if(sp){sp.innerHTML=MAS('cheer','happy')+'<h1>Hair Loop</h1><p>Your routine, on time</p>';setTimeout(()=>sp.classList.add('out'),1500);setTimeout(()=>sp.remove(),2100)}}catch(e){}
lastMin=mins();applyTheme();render();
