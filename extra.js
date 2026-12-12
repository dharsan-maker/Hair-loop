/* Hair Loop extras: Sleep, Diet, Life tabs + smart notifications. */
(()=>{
const APP_VERSION='1.1.0';
const showErr=(w,e)=>{window.__xerr=(window.__xerr||'')+' ['+w+': '+(e&&e.message||e)+']';try{let d=document.getElementById('xerr');if(!d){d=document.createElement('div');d.id='xerr';d.style.cssText='position:fixed;top:0;left:0;right:0;z-index:99999;background:#7a1020;color:#fff;font:12px monospace;padding:8px;max-height:30vh;overflow:auto';document.body.appendChild(d)}d.textContent='Hair Loop error: '+window.__xerr}catch(x){}};
window.addEventListener('error',e=>showErr('js',e.error||e.message));
window.addEventListener('unhandledrejection',e=>showErr('promise',e.reason));
try{

const CP=window.Capacitor,nat=!!(CP&&CP.isNativePlatform&&CP.isNativePlatform());
const reg=n=>{if(CP&&typeof CP.registerPlugin=='function')return CP.registerPlugin(n);if(CP&&CP.Plugins&&CP.Plugins[n])return CP.Plugins[n];throw new Error(n+' plugin not found')};
let LN=null,SLG=null;try{if(nat){LN=reg('LocalNotifications');}}catch(e){window.__xerr=(window.__xerr||'')+' LN:'+e}try{if(nat){SLG=reg('ScreenLog');}}catch(e){window.__xerr=(window.__xerr||'')+' SL:'+e}
let lp='home',dp='today',ld=TODAY(),dsel=new Date().getDay(),mt=null,busy=0,S={n:'',e:'',u:'',b:'',err:'',pend:0,next:0},bk='',msg='',pr={f:'all',o:'bud'},nf={};window.__S=S;
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const dS=t=>iso(new Date(t)),m2=s=>{const[h,m]=s.split(':');return +h*60+ +m};
const pc=n=>Math.max(0,Math.min(100,Math.round(n*100)));
const SP=()=>Object.assign({bed:'22:00',wake:'05:30'},get('sp',{}));
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const bar=(l,v,t)=>`<div class="row" style="margin:9px 0"><span style="min-width:92px;font-size:.9rem">${l}</span><div class="bar2"><i style="width:${pc(v)}%"></i></div><small style="min-width:78px;text-align:right">${t}</small></div>`;
const chips=(arr,cur,x)=>`<div class="opts" style="margin:0 0 8px">${arr.map(([k,n])=>`<button class="op${cur==k?' on':''}" data-x="${x}" data-v="${k}">${n}</button>`).join('')}</div>`;
const card=h=>`<div class="card pad">${h}</div>`,sec=(t,h)=>`<div class="sec"><h2>${t}</h2>${h}</div>`,tx=t=>`<p class="txt">${t}</p>`;

/* ===== SLEEP DATA ===== */
function nights(n){const L=get('sleep',[]).filter(x=>x.w),A=get('auto',{}),o=[],t=TODAY();
 for(let i=0;i<n;i++){const d=addD(t,-i),m=L.filter(x=>dS(x.w)==d).pop(),a=A[d];if(!m&&!a)continue;if(m&&(m.w-m.b)/36e5>16&&!a)continue;let b,w,s;
  if(m&&a){const ok=Math.abs(m.b-a.b)<=45*6e4&&Math.abs(m.w-a.w)<=45*6e4;b=ok?(m.b+a.b)/2:m.b;w=ok?(m.w+a.w)/2:m.w;s=ok?'Phone and taps agree':'Phone and taps differ'}
  else{const z=m||a;b=z.b;w=z.w;s=m?'From your taps':'From phone screen'}
  o.push({d,b,w,h:(w-b)/36e5,s,m,a})}return o}
const bmin=t=>{const d=new Date(t);return(d.getHours()*60+d.getMinutes()+360)%1440};
function sleepInfo(){const N=nights(7);if(!N.length)return null;
 const avg=N.reduce((q,x)=>q+x.h,0)/N.length,bm=N.map(x=>bmin(x.b)),mu=bm.reduce((q,x)=>q+x,0)/bm.length,sd=Math.sqrt(bm.reduce((q,x)=>q+(x-mu)**2,0)/bm.length);
 const dur=Math.min(avg/7.5,1)*(avg>9.5?.85:1);
 const ph=N.filter(x=>x.a&&x.a.pre!=null),pre=ph.length?ph.reduce((q,x)=>q+x.a.pre,0)/ph.length:null,wk=ph.length?ph.reduce((q,x)=>q+(x.a.wk||0),0)/ph.length:null;
 return{N,avg,sd,score:Math.round(70*dur+30*Math.max(0,1-sd/90)),late:N.filter(x=>{const b=bmin(x.b);return b>=360&&b<=720}).length,short:N.filter(x=>x.h<6.5).length,pre,wk,debt:Math.max(0,7.5*N.length-N.reduce((q,x)=>q+x.h,0))}}
function advice(I){const a=[];
 if(!I)return['No sleep data yet. Allow phone screen data in Setup, and tap I am going to bed and I am awake for a few nights.'];
 if(I.avg<6.5)a.push(`You average ${I.avg.toFixed(1)} h. Below 7 h raises stress hormones and shedding. Move lights out 30 min earlier for 3 nights, then 15 more.`);
 else if(I.avg<7)a.push(`You average ${I.avg.toFixed(1)} h. Aim for 7.5 h. Try 20 min earlier.`);
 if(I.debt>=3)a.push(`Sleep debt this week is about ${I.debt.toFixed(1)} h. Add 30 min to tonight's sleep, not a long lie in. Long lie ins shift your body clock.`);
 if(I.sd>60)a.push(`Your bedtime moves by about ${Math.round(I.sd)} min. Keep one bedtime within 30 min, weekends too.`);
 if(I.late>=2)a.push(`${I.late} nights past midnight this week. Late sleep cuts deep sleep, when hair and skin repair.`);
 if(I.pre!=null&&I.pre>=20)a.push(`You used the phone about ${Math.round(I.pre)} min in the hour before sleep. Screens off 30 min before bed.`);
 if(I.wk!=null&&I.wk>=2)a.push(`You picked up the phone about ${I.wk.toFixed(1)} times a night. Put it across the room on Do Not Disturb.`);
 if(I.avg>9.5)a.push('You sleep over 9.5 h on average. Too much sleep can also feel heavy. Keep a fixed wake time.');
 if(I.N.some(x=>x.s.includes('differ')))a.push('On some nights phone and taps differ. I trust your taps on those nights.');
 if(!a.length)a.push('Sleep looks steady. Keep the same bedtime and wake time.');return a}
function infer(ev){ev.sort((a,b)=>a.t-b.t);const on=[];let st=null;
 ev.forEach(e=>{if(e.k==1){if(st==null)st=e.t}else if(st!=null){on.push([st,e.t]);st=null}});
 const G=[];for(let i=0;i<ev.length-1;i++)if(ev[i].k==0&&ev[i+1].k==1)G.push({b:ev[i].t,w:ev[i+1].t,n:1});
 const M=[];G.forEach(g=>{const l=M[M.length-1];if(l&&g.b-l.w<15*6e4){l.w=g.w;l.n++}else M.push({...g})});
 const A=get('auto',{});
 M.forEach(g=>{const hb=new Date(g.b).getHours(),hw=new Date(g.w).getHours(),d=dS(g.w);
  if(g.w-g.b>=2.5*36e5&&(hb>=19||hb<5)&&hw>=3&&hw<=14&&(!A[d]||g.w-g.b>A[d].w-A[d].b)){
   let pre=0;on.forEach(([s,e])=>{const a=Math.max(s,g.b-36e5),b=Math.min(e,g.b);if(b>a)pre+=(b-a)/6e4});
   A[d]={b:g.b,w:g.w,wk:g.n-1,pre:Math.round(pre)}}});
 set('auto',A)}
const _md=window.markDone||markDone,_tasks=window.tasks||tasks;
const doneQ=(id)=>{const t=TODAY(),D=get('done:'+t,[]);if(!D.includes(id))_md(id,t)};
function bedNow(){const L=get('sleep',[]);if(!(L.length&&!L[L.length-1].w)){L.push({b:Date.now()});set('sleep',L)}set('bedMin:'+TODAY(),mins());doneQ('bed');if(typeof sched=='function')sched()}
function wake(){const L=get('sleep',[]),now=Date.now(),l=L[L.length-1];if(l&&l.w&&now-l.w<6e5)return;if(!(l&&!l.w)&&new Date().getHours()>=14){msg='It is afternoon. Wake taps only count in the morning, or after you tapped I am going to bed.';return}
 if(l&&!l.w)l.w=now;else{const a=get('auto',{})[TODAY()],sp=SP(),[bh,bm]=sp.bed.split(':'),d=parse(+bh<5?TODAY():addD(TODAY(),-1));d.setHours(+bh,+bm,0,0);L.push({b:a?a.b:d.getTime(),w:now,est:1})}
 set('sleep',L);set('wakeMin:'+TODAY(),mins());doneQ('wk');if(typeof sched=='function')sched()}
function saveNight(d,b,w){if(!d||!b||!w)return'Fill date, bed time and wake time.';const wt=parse(d),[wh,wm]=w.split(':');wt.setHours(+wh,+wm,0,0);const bt=parse(d),[bh,bn]=b.split(':');bt.setHours(+bh,+bn,0,0);if(bt>=wt)bt.setDate(bt.getDate()-1);
 let L=get('sleep',[]).filter(x=>!(x.w&&dS(x.w)==d));L.push({b:bt.getTime(),w:wt.getTime()});L.sort((x,y)=>x.b-y.b);set('sleep',L);return'Saved '+((wt-bt)/36e5).toFixed(1)+' h for '+d}
/* ===== PLAN INTEGRATION: wake, meditation, bed become plan tasks ===== */
window.tasks=function(d,s){const t=_tasks(d,s),sp=SP();
 const b=t.find(x=>x[1]=='bed');if(b&&m2(sp.bed)>=1200)b[0]=sp.bed;
 const bm=m2(sp.bed)>=1200?m2(sp.bed):1320;
 const wMin=(s==TODAY())?get('wakeMin:'+s,null):null;
 const wkTime=wMin!=null?hh(wMin):sp.wake;
 t.unshift([wkTime,'wk','Wake up',wMin!=null?('Woke up at '+hm(wkTime)+' — schedule shifted to match'):'Tap when awake to shift today’s schedule','','']);
 t.push([hh(bm-40),'mdt','Meditation, 10 min','Sit, slow breathing, then lights out','','']);
 return t.sort((x,y)=>x[0]<y[0]?-1:x[0]>y[0]?1:0)};
window.markDone=function(id,day){_md(id,day);if(day!=TODAY())return;
 if(id=='wk')wake();if(id=='bed')bedNow();if(id=='mdt')medLog(10,1);const sl={bf:'bf',lu:'lu',din:'din'}[id];if(sl)ate(sl,day,1)};
/* ===== DIET DATA ===== */
const FOODS=[ // id,name,serving,protein g,approx Rs,veg,hair note
['sattu','Sattu flour, 30 g','2 tbsp',6,3,1,'Iron, cooling drink'],['soya','Soya chunks, 30 g dry','handful',16,5,1,'Iron, plant protein'],
['pnut','Peanuts, 30 g','handful',8,5,1,'Biotin, vitamin E'],['chana','Chickpeas, 50 g dry','1 cup cooked',10,5,1,'Iron, zinc'],
['masoor','Masoor dal, 50 g dry','1 cup cooked',12,5,1,'Iron, folate'],['moong','Moong dal, 50 g dry','1 cup cooked',12,7,1,'Iron, easy to digest'],
['toor','Toor dal, 50 g dry','1 cup cooked',11,8,1,'Folate'],['rajma','Rajma, 50 g dry','1 cup cooked',11,8,1,'Iron, zinc'],
['egg','Egg','1 large',6,7,0,'Biotin, B12, vitamin D'],['milk','Milk, 250 ml','1 glass',8,15,1,'B12, calcium'],
['curd','Curd, 200 g','1 bowl',7,14,1,'B12, gut health'],['paneer','Paneer, 100 g','1 portion',18,35,1,'Calcium'],
['chk','Chicken, 100 g cooked','1 portion',27,28,0,'Iron, B12'],['fish','Fish (rohu), 100 g','1 piece',18,30,0,'Omega 3, vitamin D'],
['tofu','Tofu, 100 g','1 slab',8,25,1,'Iron'],['oats','Oats, 40 g','1 bowl',5,8,1,'Fibre, iron'],
['roti','Roti','1',3,3,1,'Energy'],['rice','Rice, 1 cup cooked','1 cup',4,6,1,'Energy'],
['pump','Pumpkin seeds, 30 g','handful',9,25,1,'Zinc'],['alm','Almonds','10',3,12,1,'Vitamin E']];
const VEG=[['Spinach (palak)',3,'Iron, folate. Cook with lemon'],['Drumstick leaves (murungai keerai)',6,'Iron, calcium, vitamin A'],['Curry leaves (karuveppilai)',6,'Beta carotene. Chew 5 daily'],['Amla (nellikai)',1,'Vitamin C. Helps iron absorption'],['Beetroot',2,'Iron, folate'],['Carrot',1,'Vitamin A for scalp'],['Sweet potato',2,'Vitamin A, energy'],['Green peas',5,'Protein, zinc'],['Drumstick (murungai kai)',2,'Vitamin C'],['Capsicum',1,'Vitamin C'],['Fenugreek leaves (venthaya keerai)',4,'Iron, hair friendly'],['Beans',2,'Biotin, fibre']];
const COMBOS=[['Dal + rice','Grain and lentil together cover all amino acids','13 g'],['2 roti + dal + curd','A full vegetarian plate','22 g'],['Chickpeas + curd + cucumber','Good zinc and iron','21 g'],['Oats + milk + pumpkin seeds','Fast hair friendly breakfast','22 g'],['Soya chunks + rice','Best protein for the price','20 g'],['Sattu drink + banana','Cheapest protein, 5 min','8 g'],['Egg + guava or lemon','Vitamin C helps iron absorption','6 g + vit C']];
const NUTR=[['Protein','Hair is keratin. Low protein means thin, shedding hair.'],['Iron','Low ferritin is a common cause of shedding. Dal, chana, dates, greens with lemon.'],['Zinc','Pumpkin seeds, chickpeas, curd.'],['Biotin','Egg yolk, peanuts, almonds.'],['Omega 3','Fish, flax, walnuts.'],['Vitamin D and B12','Sunlight 15 min, eggs, milk, curd, fish.']];
const SLOTS=[['bf','Breakfast','07:00'],['mid','Mid morning','10:30'],['lu','Lunch','13:25'],['eve','Evening snack','17:00'],['din','Dinner','19:30']];
const SNK=[['Sprouts + peanuts',11,1,1],['Roasted chana 40 g',8,1,1],['Boiled eggs 2',12,0,1],['Sattu drink 2 tbsp',6,1,1],['Curd + 10 almonds',10,1,2],['Paneer 50 g',9,1,2],['Peanut chikki + milk',12,1,1]];
const MENU={bf:[['Idli 3 + sambar + chutney',11,1,1],['Egg bhurji 2 + 2 roti',18,0,1],['Oats + milk + pumpkin seeds',22,1,2],['Moong dal chilla 2 + curd',17,1,1],['Poha + peanuts + curd',14,1,1],['Dosa 2 + sambar + sprouts',12,1,1],['Boiled eggs 3 + banana',19,0,1],['Besan chilla 2 + curd',16,1,1]],
mid:SNK,eve:SNK,
lu:[['Rice + dal + curd + sabzi',20,1,1],['Rice + sambar + 2 eggs',22,0,1],['3 roti + rajma + curd',26,1,1],['Rice + chicken curry 100 g + salad',35,0,2],['Rice + chana curry + curd',26,1,1],['Soya chunk pulao + raita',25,1,1],['Rice + fish curry + greens',24,0,2]],
din:[['2 roti + dal + sabzi',16,1,1],['2 roti + soya curry',22,1,1],['2 roti + egg curry (2 eggs)',18,0,1],['2 roti + chicken 100 g + sabzi',37,0,2],['2 roti + paneer bhurji 100 g',24,1,2],['Fish fry 100 g + roti + dal',32,0,2],['Khichdi + curd',16,1,1]]};
const EMO={sattu:'🥣',soya:'🫘',pnut:'🥜',chana:'🫘',masoor:'🍲',moong:'🍲',toor:'🍲',rajma:'🫘',egg:'🥚',milk:'🥛',curd:'🥣',paneer:'🧀',chk:'🍗',fish:'🐟',tofu:'🧈',oats:'🥣',roti:'🫓',rice:'🍚',pump:'🌰',alm:'🌰'};
const ph=id=>`<span class="fth"><b>${EMO[id]||'🍽'}</b><img src="img/${id}.jpg" alt="" onerror="this.remove()"></span>`;
const tg=()=>Math.round(get('wtkg',60)*1.2),wGoal=()=>Math.round(get('wtkg',60)*35/250);
const wdOf=day=>parse(day).getDay();
function planOf(day){const dw=get('dw',null);if(!dw)return null;return dw[wdOf(day)]||null}
function meal(day,s){const p=planOf(day);if(!p||p[s]==null)return null;return MENU[s][p[s]]||null}
function ate(s,day,v){const k='ate:'+day,o=get(k,{});o[s]=v==null?!o[s]:v;set(k,o)}
function prot(day){const o=get('diet:'+day,{}),a=get('ate:'+day,{}),ML=get('mlog:'+day,[]),LS=ML.map(m=>m.slot);let q=FOODS.reduce((x,f)=>x+(o[f[0]]||0)*f[3],0);SLOTS.forEach(([s])=>{if(a[s]&&!LS.includes(s)){const m=meal(day,s);if(m)q+=m[1]}});q+=ML.reduce((x,m)=>x+(+m.p||0),0);return Math.round(q)}
function autofill(){const p=get('dpref',{v:'nv',b:2}),ok=m=>(p.v=='veg'?m[2]==1:p.v=='egg'?(m[2]==1||/egg/i.test(m[0])):true)&&m[3]<=p.b,dw={};
 for(let d=0;d<7;d++){dw[d]={};SLOTS.forEach(([s],k)=>{const L=MENU[s].filter(ok),A=L.length?L:MENU[s];dw[d][s]=MENU[s].indexOf(A[(d*2+k)%A.length])})}set('dw',dw)}
function dayTotal(d){const p=get('dw',{})[d];return p?SLOTS.reduce((q,[s])=>q+((p[s]!=null&&MENU[s][p[s]])?MENU[s][p[s]][1]:0),0):0}
/* ===== MEDITATION / HEALTH ===== */
const HAB=[['sun','Sunlight 15 min'],['walk','Walk 30 min'],['junk','No junk food or sugary drinks'],['scr','Screens off 30 min before bed'],['sup','Supplements, only as your doctor advised']];
function medLog(m,fromTask){const k='med:'+TODAY(),v=(get(k,0)||0);if(fromTask&&v>=m)return;set(k,v+m);if(v+m>=10)doneQ('mdt')}
function medStart(m){mt={end:Date.now()+m*6e4,m};if(LN)LN.schedule({notifications:[{id:999991,title:'Meditation complete',body:m+' minutes done. Well done.',schedule:{at:new Date(mt.end),allowWhileIdle:true},channelId:'hl'}]}).catch(()=>{})}
function medStop(){mt=null;if(LN)LN.cancel({notifications:[{id:999991}]}).catch(()=>{})}
function medDone(){if(!mt)return;const m=mt.m;mt=null;medLog(m);chime();render()}
setInterval(()=>{if(!mt)return;const l=Math.max(0,Math.round((mt.end-Date.now())/1000)),e=document.getElementById('mtl');if(e)e.textContent=pad(Math.floor(l/60))+':'+pad(l%60);if(l<=0)medDone()},500);
/* ===== SMART TIMING + REASONS ===== */
const SKIPN=['wk','mdt','bed'],MEALS=['bf','lu','din'];
function shifted(day){const o={};if(day!=TODAY())return o;const d=dayOf(day);if(!d)return o;
 const T=tasks(d,day),D=get('done:'+day,[]),K=get('skip:'+day,[]),dt=get('dt:'+day,{});
 const dn=T.filter(x=>D.includes(x[1])&&dt[x[1]]!=null&&!SKIPN.includes(x[1])).sort((a,b)=>dt[b[1]]-dt[a[1]])[0];if(!dn)return o;
 const c0=dt[dn[1]],late=c0-tmin(dn);if(late<=10)return o;const gap=late>45?20:10;let c=c0;
 T.filter(x=>!D.includes(x[1])&&!K.includes(x[1])&&!MEALS.includes(x[1])&&!SKIPN.includes(x[1])&&tmin(x)>=c0-30).forEach(x=>{const t0=tmin(x),nt=Math.max(t0,c+gap);if(nt>t0)o[x[1]]=nt;c=nt});return o}
function tl(){const t=TODAY(),d=dayOf(t);if(!d)return'<p class="note">Start your routine in the Plan tab first.</p>';
 const T=tasks(d,t),dt=get('dt:'+t,{}),D=get('done:'+t,[]),dn=T.filter(x=>D.includes(x[1])&&dt[x[1]]!=null).sort((a,b)=>dt[b[1]]-dt[a[1]])[0];
 const nxt=T.filter(x=>!D.includes(x[1])&&tmin(x)>=mins()).slice(0,3).map(x=>`${hm(x[0])} ${E(x[2])}`).join(', ');
 if(!dn)return`<p class="note">Finish your first task. I will log the exact time and adjust the next ones if you run late.</p>${nxt?`<p class="txt">Next: ${nxt}</p>`:''}`;
 const late=dt[dn[1]]-tmin(dn),sh=shifted(t),nx=T.find(y=>sh[y[1]]!=null);
 return`<b>${E(dn[2])} at ${hm(hh(dt[dn[1]]))}</b><p class="txt">${late>10?late+' min late.':late<-10?(-late)+' min early.':'On time.'}${nx?` ${E(nx[2])} moved from ${hm(nx[0])} to ${hm(hh(sh[nx[1]]))} to keep a gap.`:''}</p>${nxt?`<p class="txt">Next: ${nxt}</p>`:''}`}
const WHY={r1:['Forgot',10],r2:['No time',60],r3:['Too tired',30],r4:['Ran out',0]};
function recWhy(day,id,r){const k='why:'+day,o=get(k,{});o[id]={r,t:Date.now()};set(k,o)}
/* ===== NOTIFICATIONS ===== */
async function pend(){try{const p=(await LN.getPending()).notifications.filter(n=>n.id<900000||n.id==999990),ts=p.map(n=>n.schedule&&n.schedule.at?new Date(n.schedule.at).getTime():0).filter(Boolean).sort();S.pend=p.length;S.next=ts[0]||0}catch(e){}}
async function stat(){if(!LN)return;const a=await run('notif status',()=>LN.checkPermissions());if(a)S.n=a.display;const b=await run('exact status',()=>LN.checkExactNotificationSetting());if(b)S.e=b.exact_alarm;if(SLG){const c=await run('battery status',()=>SLG.batteryState());if(c)S.b=c.ok?'on':'off'}await pend()}
async function sched(){if(!LN||busy||S.n=='denied')return;busy=1;
 try{const p=await LN.getPending(),old=p.notifications.filter(n=>n.id<900000).map(n=>({id:n.id}));if(old.length)await LN.cancel({notifications:old});
  const now=Date.now(),t=TODAY(),sp=SP(),L=[];
  const add=(id,day,min,title,body,type,ex)=>{const at=parse(day).getTime()+min*6e4;if(at<=now+3e3)return;const n={id,title,body,schedule:{at:new Date(at),allowWhileIdle:true},channelId:'hl',extra:ex||{}};if(type)n.actionTypeId=type;L.push(n)};
  for(let o=0;o<3;o++){const day=addD(t,o),d=dayOf(day);
   if(d){const D=get('done:'+day,[]),K=get('skip:'+day,[]),sh=shifted(day);
    tasks(d,day).forEach((x,i)=>{if(SKIPN.includes(x[1])||D.includes(x[1])||K.includes(x[1]))return;
     const m=sh[x[1]]||tmin(x),ml=MEALS.includes(x[1]),pm=ml?meal(day,x[1]):null,ex={k:'task',id:x[1],day,nm:x[2]};
     add((o*100+i)*10+1,day,m,x[2]+(ml?'':' time'),pm?('Plan: '+pm[0]+' (~'+pm[1]+' g protein)'):(x[3]||'Tap Yes when finished'),'TASK',ex);
     if(!ml)add((o*100+i)*10+2,day,m+30,'Did you do '+x[2]+'?','Yes if done. No and I will ask why','TASK',ex)})}
   const b=5000+o*20;
   const recN=nights(7);
   let wakeMin=m2(sp.wake);
   if(recN.length>=2){const avgW=Math.round(recN.reduce((q,x)=>{const dd=new Date(x.w);return q+dd.getHours()*60+dd.getMinutes()},0)/recN.length);if(avgW>=240&&avgW<=660)wakeMin=avgW}
   let bm=m2(sp.bed);if(bm<300)bm+=1440;
   add(b+8,day,Math.max(240,wakeMin-30),'Morning wake check','Are you awake? Tap "I am awake" to start your schedule from right now','WAKE',{k:'wake',day});
   add(b,day,wakeMin,'Good morning! Are you awake?','Tap "I am awake" — your tasks will shift from your exact wake time','WAKE',{k:'wake',day});
   add(b+1,day,Math.min(bm-30,1230),'Evening sleep check (8:30 PM)','Ready to wind down? Tap "I am going to bed" when you sleep','BED',{k:'bed',day});
   add(b+2,day,bm,'Bedtime — Going to sleep?','Tap "I am going to bed" to log your exact sleep start','BED',{k:'bed',day});
   add(b+3,day,bm-40,'Meditation, 10 min','A calm 10 minutes before bed','MED',{k:'med',day});
   [['mid',630],['eve',1020]].forEach(([s,mn],j)=>{const pm=meal(day,s);add(b+4+j,day,mn,s=='mid'?'Mid morning snack':'Evening snack',pm?pm[0]+' (~'+pm[1]+' g protein)':'Have a protein snack','MEAL',{k:'meal',slot:s,day})});
   add(b+6,day,660,'Water','Have a glass of water',null,{k:'x'});
   add(b+7,day,900,'Water and a short walk','A glass of water and 10 min walk',null,{k:'x'})}
  S.err='';for(let i=0;i<L.length;i+=12){try{await LN.schedule({notifications:L.slice(i,i+12)})}catch(e){S.err=String(e&&e.message||e).slice(0,140)}}
  await pend()}catch(e){S.err=String(e&&e.message||e).slice(0,140)}
 busy=0}
const DG=[];function dg(a,v){DG.push(a+': '+v);if(DG.length>9)DG.shift();S.diag=DG.join('\n')}
async function run(a,f){try{const r=await f();dg(a,'ok '+(r===undefined?'':JSON.stringify(r).slice(0,70)));return r}catch(e){dg(a,'FAIL '+(e&&e.message||e));return null}}
function testNote(){if(!LN)return;LN.schedule({notifications:[{id:999990,title:'Test reminder',body:'Close the app now. If this shows with the app closed, reminders work.',schedule:{at:new Date(Date.now()+6e4),allowWhileIdle:true},actionTypeId:'TASK',channelId:'hl',extra:{k:'x'}}]}).then(pend).catch(e=>{S.err=String(e&&e.message||e).slice(0,140)})}
function later(n,m,body){if(!LN)return;LN.schedule({notifications:[{id:900000+Math.floor(Math.random()*90000),title:n.title||'Reminder',body:body||('Reminder: '+(n.body||'')),schedule:{at:new Date(Date.now()+m*6e4),allowWhileIdle:true},actionTypeId:n.actionTypeId,channelId:'hl',extra:n.extra||{}}]}).catch(()=>{})}
function askWhy(x){if(!LN)return;LN.schedule({notifications:[{id:900000+Math.floor(Math.random()*90000),title:'Why not '+(x.nm||'this task')+'?',body:'Pick one so I can reschedule it smartly',schedule:{at:new Date(Date.now()+2500),allowWhileIdle:true},actionTypeId:'WHY',channelId:'hl',extra:{k:'why',id:x.id,day:x.day,nm:x.nm}}]}).catch(()=>{})}
function onAct(a){const n=a.notification||{},x=n.extra||{},y=a.actionId=='yes',no=a.actionId=='no',day=x.day||TODAY();
 if(a.actionId=='tap'){if(x.k=='wake'){wake();tab='sleep'}else if(x.k=='bed'){bedNow();tab='sleep'}else if(x.k=='med'){tab='life';lp='med'}else if(x.k=='meal'){tab='diet';dp='today'}}
 else if(x.k=='task'){if(y&&dayOf(day))markDone(x.id,day);else if(no)askWhy(x)}
 else if(x.k=='why'&&WHY[a.actionId]){const w=WHY[a.actionId];recWhy(day,x.id,w[0]);if(w[1])later({title:x.nm+' still pending',body:'You said: '+w[0],actionTypeId:'TASK',extra:{k:'task',id:x.id,day,nm:x.nm}},w[1],'Reminder after "'+w[0]+'". Yes if done, No if not.')}
 else if(x.k=='wake'){if(y)wake();else if(no)later(n,10)}
 else if(x.k=='bed'){if(y)bedNow();else if(no)later(n,15)}
 else if(x.k=='med'){if(y){tab='life';lp='med'}else if(no)later(n,30)}
 else if(x.k=='meal'){if(y)ate(x.slot,day,1);else if(no)ate(x.slot,day,0)}
 render();sched()}
/* foreground:false on every action = tapping the button resolves it
   right there on the notification/lock-screen, like answering or
   declining a call — the app is never brought to the front. */
const AT=[{id:'TASK',actions:[{id:'yes',title:'Yes, done',foreground:false},{id:'no',title:'No',foreground:false}]},{id:'WAKE',actions:[{id:'yes',title:'I am awake',foreground:false},{id:'no',title:'Not yet',foreground:false}]},{id:'BED',actions:[{id:'yes',title:'I am going to bed',foreground:false},{id:'no',title:'Later',foreground:false}]},{id:'MED',actions:[{id:'yes',title:'Start now',foreground:false},{id:'no',title:'Later',foreground:false}]},{id:'MEAL',actions:[{id:'yes',title:'Ate it',foreground:false},{id:'no',title:'Skipped',foreground:false}]},{id:'WHY',actions:[{id:'r1',title:'Forgot',foreground:false},{id:'r2',title:'No time',foreground:false},{id:'r3',title:'Too tired',foreground:false}]}];
async function init(){dg('app','native='+nat+' LN='+(LN?'yes':'NO')+' SL='+(SLG?'yes':'NO'));if(!LN){render();return}
 await run('channel',()=>LN.createChannel({id:'hl',name:'Routine reminders',description:'Tasks, sleep and wake checks',importance:5,visibility:1,vibration:true}));
 await run('actions',()=>LN.registerActionTypes({types:AT}));
 await run('listener',()=>LN.addListener('localNotificationActionPerformed',onAct));
 const p=await run('perm check',()=>LN.checkPermissions());
 if(p&&(p.display=='prompt'||p.display=='prompt-with-rationale'))await run('perm ask',()=>LN.requestPermissions());
 await stat();
 if(nat && !get('perm_prompted_v2',0) && (S.n!='granted'||S.e!='granted'||S.b!='on')){
   set('perm_prompted_v2',1);
   setTimeout(()=>{if(typeof window.__openPermModal=='function')window.__openPermModal()},900);
 }
 sched();render()}
/* ===== BACKUP ===== */
function backupText(){const o={};for(let i=0;i<localStorage.length;i++){const n=localStorage.key(i);if(!n.startsWith('scan:'))o[n]=localStorage.getItem(n)}return JSON.stringify(o)}
function doImport(txt,mode){let o;try{o=JSON.parse(txt)}catch(e){return'That is not a valid backup. Copy the whole text.'}
 if(!o||typeof o!='object'||Array.isArray(o)||!Object.keys(o).length)return'That does not look like a Hair Loop backup.';
 if(mode=='replace'){if(!confirm('Replace all data on this phone with the backup?'))return'Cancelled.';Object.keys(localStorage).filter(k=>!k.startsWith('scan:')).forEach(k=>localStorage.removeItem(k))}
 Object.keys(o).forEach(k=>{try{localStorage.setItem(k,typeof o[k]=='string'?o[k]:JSON.stringify(o[k]))}catch(e){}});
 setTimeout(()=>location.reload(),900);return'Imported '+Object.keys(o).length+' items. Reloading...'}
/* ===== COACHES ===== */
function hairCoach(){const t=TODAY(),out=[],miss={},late={},why={};let done=0,tot=0;
 for(let i=1;i<=7;i++){const s=addD(t,-i),d=dayOf(s);if(!d)continue;const D=get('done:'+s,[]),dt=get('dt:'+s,{});
  tasks(d,s).forEach(x=>{if(SKIPN.includes(x[1]))return;tot++;if(D.includes(x[1])){done++;if(dt[x[1]]!=null)(late[x[2]]=late[x[2]]||[]).push(dt[x[1]]-tmin(x))}else miss[x[2]]=(miss[x[2]]||0)+1});
  const w=get('why:'+s,{});Object.values(w).forEach(v=>why[v.r]=(why[v.r]||0)+1)}
 for(let i=0;i<=7;i++){const w=get('why:'+addD(t,-i),{});if(i==0)Object.values(w).forEach(v=>why[v.r]=(why[v.r]||0)+1)}
 if(!tot)return['Start your routine and tick tasks for a few days. Then I can coach you with real data.'];
 const rate=done/tot;out.push(`You finished ${Math.round(rate*100)}% of tasks this week. ${rate>=.8?'Strong. Keep it.':rate>=.6?'Good. Push to 80%.':'Hair needs months of steady routine. Protect your core three: fenugreek, serum, scalp massage.'}`);
 const m=Object.entries(miss).sort((a,b)=>b[1]-a[1])[0];if(m&&m[1]>=2)out.push(`Most missed: ${m[0]}, ${m[1]} times. Do it first today.`);
 const l=Object.entries(late).map(([k,v])=>[k,v.reduce((q,z)=>q+z,0)/v.length]).sort((a,b)=>b[1]-a[1])[0];if(l&&l[1]>15)out.push(`${l[0]} runs about ${Math.round(l[1])} min late on average. Do it right after the task before it.`);
 const wr=Object.entries(why).sort((a,b)=>b[1]-a[1])[0];if(wr)out.push(wr[0]=='Forgot'?`You answered Forgot ${wr[1]} times. Keep your phone near the task area so you see the reminder.`:wr[0]=='No time'?`No time ${wr[1]} times. Prepare things the night before and drop the low value tasks on busy days.`:wr[0]=='Too tired'?`Too tired ${wr[1]} times. Check your sleep. Tiredness usually means too little sleep.`:`Reason noted ${wr[1]} times: ${wr[0]}. Check the Shop tab.`);
 const I=sleepInfo();if(I&&I.avg<7)out.push(`Sleep averages ${I.avg.toFixed(1)} h. Poor sleep raises cortisol which can increase shedding. Fix sleep alongside the routine.`);
 let ps=0,pn=0;for(let i=1;i<=7;i++){const p=prot(addD(t,-i));if(p){ps+=p;pn++}}if(pn&&ps/pn<tg()*.75)out.push(`Protein averages ${Math.round(ps/pn)} g against a ${tg()} g target. Add dal, curd, eggs or sattu.`);
 return out}
function sleepPlan(){const sp=SP(),w=m2(sp.wake),L=[],now=new Date(),nm=now.getHours()*60+now.getMinutes();
 const bed5=w-(5*90+15),bed6=w-(6*90+15);
 const tonight=[[bed5-480,'Last caffeine (tea, coffee, cola)'],[bed5-180,'Finish dinner'],[bed5-60,'Dim the lights, wash up'],[bed5-40,'Meditation, 10 min'],[bed5-30,'Phone away, Do Not Disturb on'],[bed5,'Lights out']];
 const asleep=nm+15,opt=[5,6].map(n=>[n,h24(asleep+n*90)]);
 return{bed5:h24(bed5),bed6:h24(bed6),tonight,opt}}
const h24=n=>{n=((n%1440)+1440)%1440;return pad(Math.floor(n/60))+':'+pad(n%60)};
/* ===== VIEWS ===== */
function lifeScore(){const t=TODAY(),d=dayOf(t),I=sleepInfo(),H=Object.values(get('hl:'+t,{})).filter(Boolean).length;
 const it=[['Hair routine',d?completion(t):null,d?pc(completion(t))+'%':''],['Protein',Math.min(prot(t)/tg(),1),prot(t)+' / '+tg()+' g'],['Sleep',I?I.score/100:null,I?I.score+' / 100':'no data'],['Meditation',Math.min(get('med:'+t,0)/10,1),get('med:'+t,0)+' / 10 min'],['Water',Math.min(get('wtr:'+t,0)/wGoal(),1),get('wtr:'+t,0)+' / '+wGoal()],['Habits',H/HAB.length,H+' / '+HAB.length]];
 const v=it.filter(x=>x[1]!=null);return{it,sc:v.length?Math.round(100*v.reduce((q,x)=>q+x[1],0)/v.length):0}}
function setup(){if(!nat)return sec('Setup','<div class="warn">Install the APK on your phone for real notifications and phone sleep tracking.</div>');
 const r=(l,ok,a,t)=>`<div class="row" style="margin:9px 0"><span>${l}</span>${ok?'<b style="color:var(--lav)">On</b>':`<button class="mini" data-x="${a}">${t||'Allow'}</button>`}</div>`;
 return sec('Setup',card(r('Notifications',S.n=='granted','perm')+r('Exact alarms',S.e=='granted','exact')+r('Run in background (battery)',S.b=='on','batt')
 +`<p class="txt"><small>Scheduled reminders: <b>${S.pend}</b>${S.next?'. Next at '+new Date(S.next).toLocaleString([],{weekday:'short',hour:'numeric',minute:'2-digit'}):''}${S.err?'<br>Error: '+E(S.err):''}</small></p>`
 +'<div class="row" style="gap:8px"><button class="ghost" data-x="resched">Reschedule now</button><button class="ghost" data-x="testn">Test in 1 min</button></div><button class="ghost" data-x="appset">Open app settings</button>'
 +'<pre class="note" style="white-space:pre-wrap;font-size:.7rem">'+E(S.diag||'')+'</pre><p class="note">Vivo needs all of these or it kills reminders when the app is closed: 1) Run in background above: Allow. 2) Settings, Apps, Autostart: Hair Loop on. 3) Settings, Battery, Background power consumption: Hair Loop, Allow. 4) Open recent apps, pull down or long press the Hair Loop card, tap Lock. 5) Never swipe Hair Loop away. 6) App notifications: allow all, show on lock screen.</p>'))}
function vHome(){const {it,sc}=lifeScore(),I=sleepInfo(),al=advice(I).slice(0,2),le=get('lastexp',0),dd=le?Math.floor((Date.now()-le)/864e5):null;
 if(dd==null||dd>=7)al.push(dd==null?'You have never exported a backup. Open Data and export one, so reinstalling never loses your history.':`Last backup was ${dd} days ago. Export a fresh one in Data.`);
 return card(`<small>Life score today</small><div style="font-size:2.6rem;font-weight:700;line-height:1.1">${sc}</div>${it.map(x=>bar(x[0],x[1]||0,x[2])).join('')}`)+sec('Smart timing',card(tl()))+sec('Heads up',card(al.map(tx).join('')))+setup()}
function vCoach(){return sec('Hair coach',card(hairCoach().map(tx).join('')))+sec('Sleep coach',card(advice(sleepInfo()).map(tx).join('')+'<button class="ghost" data-x="gosleep">Open Sleep tab</button>'))}
function vLog(){const t=TODAY(),c=[];
 for(let i=34;i>=0;i--){const d=addD(t,-i),v=dayOf(d)?completion(d):0;c.push(`<button data-x="lday" data-d="${d}" style="aspect-ratio:1;border:${d==ld?'2px solid var(--on)':'0'};border-radius:6px;background:var(--lav);opacity:${.15+v*.85}"></button>`)}
 const d=dayOf(ld);let rows='';
 if(d){const T=tasks(d,ld),D=get('done:'+ld,[]),K=get('skip:'+ld,[]),dt=get('dt:'+ld,{}),W=get('why:'+ld,{});
  rows=T.map(x=>{const dn=D.includes(x[1]),sk=K.includes(x[1]),l=dt[x[1]]!=null?dt[x[1]]-tmin(x):null,w=W[x[1]];
   return`<li class="pad row"><span>${E(x[2])}<br><small>Planned ${hm(x[0])}${w?'. Reason: '+w.r:''}</small></span><span style="text-align:right">${dn?(l!=null?hm(hh(dt[x[1]]))+'<br><small>'+(l>10?l+' min late':l<-10?(-l)+' min early':'on time')+'</small>':'Done'):sk?'Skipped':'Not done'}</span></li>`}).join('')}
 const A={};for(let i=0;i<14;i++){const s=addD(t,-i),dd=dayOf(s);if(!dd)continue;const dt=get('dt:'+s,{});tasks(dd,s).forEach(x=>{if(dt[x[1]]!=null)(A[x[1]]=A[x[1]]||{n:x[2],v:[]}).v.push(dt[x[1]]-tmin(x))})}
 const P=Object.values(A).map(a=>({n:a.n,a:Math.round(a.v.reduce((q,z)=>q+z,0)/a.v.length),c:a.v.length})).sort((x,y)=>y.a-x.a).slice(0,5),sn=nights(14).find(x=>x.d==ld);
 return sec('Last 5 weeks',card(`<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px">${c.join('')}</div><p class="note">Brighter means more tasks done. Tap a day.</p>`))
 +sec(fmt(ld,{weekday:'long',day:'numeric',month:'short'}),`<ul class="card">${rows||'<li class="pad">No plan on this day.</li>'}</ul>`+card(`<small>Protein ${prot(ld)} g. Meditation ${get('med:'+ld,0)} min. Water ${get('wtr:'+ld,0)} glasses. ${sn?'Slept '+sn.h.toFixed(1)+' h ('+tm(sn.b)+' to '+tm(sn.w)+').':'No sleep logged.'}</small>`))
 +sec('Where you run late',card(P.length?P.map(p=>`<div class="row" style="margin:6px 0"><span>${E(p.n)}</span><small>${p.a>10?p.a+' min late':p.a<-10?(-p.a)+' min early':'on time'} (${p.c} days)</small></div>`).join(''):'<p class="note">Appears after a few days of ticking tasks.</p>'))}
function vMed(){const t=TODAY(),td=get('med:'+t,0);let w=0,days=0;for(let i=0;i<7;i++){const m=get('med:'+addD(t,-i),0);w+=m;if(m)days++}
 const run=mt?`<div style="text-align:center;padding:12px 0"><div id="mtl" style="font-size:3.4rem;font-weight:700">--:--</div><p class="note">Breathe in 4, hold 4, out 4, hold 4. Keep the app open.</p><button class="ghost" data-x="mstop">Stop</button></div>`:`<div class="opts">${[5,10,15,20].map(m=>`<button class="op" data-x="md" data-m="${m}">${m} min</button>`).join('')}</div>`;
 return card(`<div class="row"><div><small>Today</small><div style="font-size:2rem;font-weight:700">${td} min</div></div><div style="text-align:right"><small>Last 7 days</small><div style="font-size:1.3rem;font-weight:700">${w} min, ${days} days</div></div></div>`)+sec('Start a session',card(run))
 +sec('How much',card(tx('10 to 20 minutes a day is enough. Start with 5 if new. Daily beats long.')+tx('Best times: 5 to 10 min after waking, and 10 min before bed. The evening one helps you fall asleep faster.')+tx('Methods: box breathing (4 4 4 4), a body scan from head to toe, or counting breaths to 10 and restarting.')))}
function vHealth(){const t=TODAY(),H=get('hl:'+t,{}),w=get('wtr:'+t,0),g=wGoal();
 return card(`<div class="row"><div><small>Water today (250 ml glasses)</small><div style="font-size:2rem;font-weight:700">${w}<span style="font-size:1rem"> / ${g}</span></div></div><span style="display:flex;gap:10px"><button class="mini quiet" data-x="wt" data-n="-1">-</button><button class="mini" data-x="wt" data-n="1">+</button></span></div>${bar('Water',w/g,pc(w/g)+'%')}`)
 +sec('Daily habits',`<ul class="card">${HAB.map(h=>`<li><button class="lr" data-x="hb" data-h="${h[0]}"><b>${h[1]}</b><i>${H[h[0]]?'Done':'Tap'}</i></button></li>`).join('')}</ul>`)
 +sec('Ask your doctor about',card(tx('A blood test for ferritin (iron stores), vitamin D, vitamin B12, thyroid (TSH) and zinc. These are the usual hidden causes of shedding. Do it once, then again after 3 months.')+tx('See a doctor if shedding is sudden and heavy, patches appear, or the scalp is painful.')))}
function vData(){const le=get('lastexp',0);
 return sec('Export backup',card(tx('Saves all your data except photos. Last export: '+(le?new Date(le).toLocaleDateString():'never'))+'<button class="cta" data-x="expshare">Share backup file</button><button class="ghost" data-x="expcopy">Show and copy backup text</button>'+(bk?`<textarea id="bkt" readonly rows="5" style="width:100%;margin-top:8px">${E(bk)}</textarea><p class="note">Select all, copy, and save it in Notes or WhatsApp to yourself.</p>`:'')))
 +sec('Import backup',card(tx('Choose a backup file, or paste the backup text below.')+'<input type="file" data-x="impf" accept=".json,application/json,text/plain" style="width:100%"><textarea id="impt" rows="4" placeholder="Paste backup text here" style="width:100%;margin-top:8px"></textarea><div class="row" style="margin-top:8px;gap:8px"><button class="cta" data-x="impm">Import and merge</button><button class="ghost red" data-x="impr">Replace all</button></div><p class="note">Merge keeps what is not in the backup. Replace erases first.</p>'+(msg?`<p class="txt"><b>${E(msg)}</b></p>`:'')))}
function vLife(){const B={home:vHome,coach:vCoach,med:vMed,health:vHealth,log:vLog,data:vData}[lp]();
 return`<div class="hd"><h1>Life</h1><p>Coach, meditation, health, history and backup</p></div><div class="sheet">${chips([['home','Today'],['coach','Coach'],['med','Meditate'],['health','Health'],['log','History'],['data','Data']],lp,'pg')}${B}</div>`}
function vSleep(){const sp=SP(),I=sleepInfo(),L=get('sleep',[]),open=L.length&&!L[L.length-1].w,P=sleepPlan(),N=nights(14),mx=Math.max(9,...N.map(x=>x.h)),ln=N[0],yd=addD(TODAY(),0);
 const bars=N.length?`<div style="display:flex;gap:4px;align-items:flex-end;height:90px;margin-top:8px">${N.slice().reverse().map(x=>`<div style="flex:1;text-align:center"><div style="height:${Math.max(4,x.h/mx*76)}px;background:var(--lav);border-radius:4px;opacity:${x.h>=7?1:.45}"></div><small style="font-size:.6rem">${parse(x.d).getDate()}</small></div>`).join('')}</div><p class="note">Faint bars are under 7 h.</p>`:'';
 const rows=N.length?N.map(x=>`<li class="pad"><div class="row"><b>${fmt(x.d,{weekday:'short',day:'numeric',month:'short'})}</b><span>${x.h.toFixed(1)} h</span></div><small>${tm(x.b)} to ${tm(x.w)}. ${x.s}.${x.m&&x.a?` Phone ${tm(x.a.b)} to ${tm(x.a.w)}. You ${tm(x.m.b)} to ${tm(x.m.w)}.`:''}${x.a&&x.a.pre!=null?` Phone use before sleep ${x.a.pre} min. Night pickups ${x.a.wk||0}.`:''}</small></li>`).join(''):'<li class="pad">No nights yet.</li>';
 return`<div class="hd"><h1>Sleep</h1><p>Phone screen data and your taps, compared</p></div><div class="sheet">`
 +card(`<div class="row"><div><small>${ln?'Last night':'Sleep'}</small><div style="font-size:2.2rem;font-weight:700">${ln?ln.h.toFixed(1)+' h':'--'}</div>${ln?`<small>${tm(ln.b)} to ${tm(ln.w)}</small>`:''}</div><div style="text-align:right"><small>Score, 7 nights</small><div style="font-size:1.6rem;font-weight:700">${I?I.score:'--'}</div><small>${I?'Avg '+I.avg.toFixed(1)+' h':''}</small></div></div>`)
 +sec('Right now',`<button class="cta" data-x="${open?'wakeb':'bedb'}">${open?'I am awake':'I am going to bed'}</button>`+(open?`<p class="note">Sleeping since ${tm(L[L.length-1].b)}.</p>`:''))
 +sec('Sleep coach',card(advice(I).map(tx).join('')))
 +sec('Tonight plan',card(`<p class="txt">Wake ${hm(sp.wake)}. For 5 cycles (7.5 h) sleep at <b>${hm(P.bed5)}</b>. For 6 cycles (9 h) sleep at <b>${hm(P.bed6)}</b>.</p>`+P.tonight.map(([m,t])=>`<div class="row" style="margin:6px 0"><span>${t}</span><b>${hm(h24(m))}</b></div>`).join('')+`<p class="txt">If you sleep right now: wake at ${hm(P.opt[0][1])} (7.5 h) or ${hm(P.opt[1][1])} (9 h).</p>`))
 +sec('Your plan',card(`<div class="row"><span>Bedtime</span><input type="time" data-x="spb" value="${sp.bed}"></div><div class="row" style="margin-top:10px"><span>Wake up</span><input type="time" data-x="spw" value="${sp.wake}"></div><p class="note">That is ${(((m2(sp.wake)-m2(sp.bed)+1440)%1440)/60).toFixed(1)} h. You get a wind down alert 30 min before, a bed check with I am going to bed, and a wake check with I am awake. Tapping the notification also logs it. Your routine starts at 06:00, so wake before that.</p>`))
 +sec('Last 14 nights',card(bars))+`<ul class="card" style="margin-top:10px">${rows}</ul><p class="note">Phone means the screen stayed off 2.5 h or more at night, the same signal Digital Wellbeing uses. When both agree I average them. When they differ I trust your taps.</p>`
 +sec('Add or fix a night',card(`<div class="row"><span>Woke on</span><input type="date" id="nd" value="${yd}"></div><div class="row" style="margin-top:8px"><span>Bed</span><input type="time" id="nb" value="${sp.bed}"></div><div class="row" style="margin-top:8px"><span>Wake</span><input type="time" id="nw" value="${sp.wake}"></div><button class="cta" style="margin-top:10px" data-x="svn">Save night</button>${nf.s?`<p class="txt"><b>${E(nf.s)}</b></p>`:''}`))+setup()+'</div>'}
function vDiet(){const t=TODAY(),o=get('diet:'+t,{}),p=prot(t),g=tg(),pf=get('dpref',{v:'nv',b:2});
 const head=`<div class="hd"><h1>Diet</h1><p>Indian foods, protein and a weekly chart you set</p></div><div class="sheet">`
 +card(`<div class="row"><div><small>Protein today</small><div style="font-size:2.2rem;font-weight:700">${p}<span style="font-size:1rem"> / ${g} g</span></div></div><div style="text-align:right"><small>Weight, kg</small><br><input type="number" data-x="wtkg" value="${get('wtkg',60)}" style="width:76px"></div></div>${bar('Protein',p/g,pc(p/g)+'%')}<p class="note">Target 1.2 g per kg for hair and an active 18 year old. Values are approximate.</p>`)
 +chips([['today','Today'],['week','Week chart'],['prot','Protein list'],['veg','Veg and greens'],['combo','Combos']],dp,'dpg');let B='';
 if(dp=='today'){const a=get('ate:'+t,{});
  B=sec('Today\'s plan',get('dw',null)?`<ul class="card">${SLOTS.map(([s,n,tt])=>{const m=meal(t,s);return`<li class="pad row"><span>${n} <small>${hm(tt)}</small><br>${m?E(m[0])+'<br><small>~'+m[1]+' g protein</small>':'<small>Not set</small>'}</span><button class="${a[s]?'mini':'mini quiet'}" data-x="ate" data-s="${s}">${a[s]?'Ate':'Mark'}</button></li>`}).join('')}</ul>`:card(tx('No weekly chart yet.')+'<button class="cta" data-x="auto">Create my week chart</button>'))
  +sec('Add anything else you ate',`<ul class="card">${FOODS.map(f=>`<li class="pad row"><span>${f[1]}<br><small>${f[3]} g protein</small></span><span style="display:flex;gap:10px;align-items:center"><button class="mini quiet" data-x="fd" data-f="${f[0]}" data-n="-1">-</button><b>${o[f[0]]||0}</b><button class="mini" data-x="fd" data-f="${f[0]}" data-n="1">+</button></span></li>`).join('')}</ul>`)}
 if(dp=='week'){const dw=get('dw',null),dy=dw?dw[dsel]||{}:{};
  B=chips([[0,'Sun'],[1,'Mon'],[2,'Tue'],[3,'Wed'],[4,'Thu'],[5,'Fri'],[6,'Sat']],dsel,'dsel')
  +(dw?`<ul class="card">${SLOTS.map(([s,n])=>`<li class="pad"><small>${n}</small><select data-x="ws" data-s="${s}" style="width:100%;margin-top:4px">${MENU[s].map((m,i)=>`<option value="${i}"${dy[s]==i?' selected':''}>${E(m[0])} (${m[1]} g)${m[2]?'':' non-veg'}</option>`).join('')}</select></li>`).join('')}</ul>${card(bar(DAYS[dsel],dayTotal(dsel)/g,dayTotal(dsel)+' / '+g+' g'))}`:'')
  +sec('Auto fill',card(`<small>Eating style</small>${chips([['veg','Veg'],['egg','Veg + egg'],['nv','Non-veg']],pf.v,'pv')}<small>Budget</small>${chips([[1,'Low'],[2,'Medium'],[3,'Any']],pf.b,'pb')}<button class="cta" data-x="auto">Fill the week for me</button><p class="note">Then change any meal above. Reminders show your planned meal.</p>`))}
 if(dp=='prot'){let F=FOODS.filter(f=>pr.f=='all'||(pr.f=='veg'?f[5]:!f[5])).map(f=>({f,c:f[4]/f[3]*10}));F.sort((a,b)=>pr.o=='bud'?a.c-b.c:b.f[3]-a.f[3]);
  B=chips([['all','All'],['veg','Veg'],['nv','Non-veg']],pr.f,'pf')+chips([['bud','Cheapest protein'],['pro','Most protein']],pr.o,'po')
  +`<ul class="card">${F.map((r,i)=>`<li class="pad"><div class="row"><span class="frow">${ph(r.f[0])}<b>${r.f[1]}${i<3&&pr.o=='bud'?' (best value)':''}</b></span><span>${r.f[3]} g</span></div><small>${r.f[2]}. About Rs ${r.f[4]}. Rs ${r.c.toFixed(1)} per 10 g protein. ${r.f[6]}</small></li>`).join('')}</ul><p class="note">Prices are rough Indian averages and vary by city.</p>`}
 if(dp=='veg')B=`<ul class="card">${VEG.map(v=>`<li class="pad"><div class="row"><b>${v[0]}</b><small>${v[1]} g protein / 100 g</small></div><small>${v[2]}</small></li>`).join('')}</ul>`+sec('Hair nutrients',`<ul class="card">${NUTR.map(c=>`<li class="pad"><b>${c[0]}</b><br><small>${c[1]}</small></li>`).join('')}</ul><p class="note">Take supplements only after a blood test and your doctor's advice.</p>`);
 if(dp=='combo')B=`<ul class="card">${COMBOS.map(c=>`<li class="pad"><div class="row"><b>${c[0]}</b><small>${c[2]}</small></div><small>${c[1]}</small></li>`).join('')}</ul>`;
 return head+B+'</div>'}
window.XV={life:vLife,sleep:vSleep,diet:vDiet};window.XD={prot,nights,hairCoach,sleepInfo};
/* ===== EVENTS ===== */
document.addEventListener('click',e=>{const a=e.target.closest('[data-x]');if(!a||a.tagName=='INPUT'||a.tagName=='SELECT'||a.tagName=='TEXTAREA')return;const x=a.dataset.x,t=TODAY(),v=a.dataset.v;
 if(x=='pg'){lp=v;msg=''}
 if(x=='dpg')dp=v; if(x=='dsel')dsel=+v; if(x=='pf')pr.f=v; if(x=='po')pr.o=v;
 if(x=='pv'||x=='pb'){const p=get('dpref',{v:'nv',b:2});p[x=='pv'?'v':'b']=x=='pv'?v:+v;set('dpref',p)}
 if(x=='auto'){autofill();sched()}
 if(x=='ate'){ate(a.dataset.s,t)}
 if(x=='lday')ld=a.dataset.d;
 if(x=='gosleep')tab='sleep';
 if(x=='fd'){const k='diet:'+t,o=get(k,{}),f=a.dataset.f;o[f]=Math.max(0,(o[f]||0)+ +a.dataset.n);set(k,o)}
 if(x=='md')medStart(+a.dataset.m); if(x=='mstop')medStop();
 if(x=='wt'){const k='wtr:'+t;set(k,Math.max(0,get(k,0)+ +a.dataset.n))}
 if(x=='hb'){const k='hl:'+t,o=get(k,{});o[a.dataset.h]=!o[a.dataset.h];set(k,o)}
 if(x=='bedb')bedNow(); if(x=='wakeb')wake();
 if(x=='svn'){nf.s=saveNight($('#nd').value,$('#nb').value,$('#nw').value)}
 if(x=='expcopy'){bk=backupText();set('lastexp',Date.now())}
 if(x=='expshare'){bk=backupText();set('lastexp',Date.now());try{const f=new File([bk],'hair-loop-backup.json',{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:'Hair Loop backup'}).catch(()=>{});else navigator.share?navigator.share({title:'Hair Loop backup',text:bk}).catch(()=>{}):0}catch(err){}}
 if(x=='impm')msg=doImport($('#impt').value,'merge'); if(x=='impr')msg=doImport($('#impt').value,'replace');
 if(x=='perm'){(LN?run('perm ask',()=>LN.requestPermissions()):Promise.resolve(dg('perm','LN missing'))).then(stat).then(()=>{sched();render();window.__refreshPerm&&window.__refreshPerm()})}
 if(x=='exact'){(LN?run('exact',()=>LN.changeExactNotificationSetting()):Promise.resolve(dg('exact','LN missing'))).then(stat).then(()=>{sched();render();window.__refreshPerm&&window.__refreshPerm()})}
 if(x=='batt'){SLG?run('battery',()=>SLG.allowBattery()).then(()=>setTimeout(()=>stat().then(render),1500)):dg('battery','ScreenLog plugin missing')}
 if(x=='appset'){SLG?run('appsettings',()=>SLG.appSettings()):dg('appsettings','ScreenLog plugin missing')}
 if(x=='testn')testNote();
 if(x=='resched'){S.err='';sched()}
 if(x=='cloudup'||x=='cloudin'){
  const msgEl=$('#cloudmsg'),email=($('#caemail')||{}).value||'',pass=($('#capass')||{}).value||'',name=($('#caname')||{}).value||'Friend';
  (async()=>{try{
    if(x=='cloudup')await window.Cloud.signUp(email,pass,name);else await window.Cloud.signIn(email,pass);
    if(msgEl)msgEl.textContent='Signed in.';
    if(!get('surveyDone',0)){set('surveyDone',1);surveyModal()}else accountModal();
  }catch(err){if(msgEl)msgEl.textContent=String(err&&err.message||err)}})();
 }
 if(x=='cloudout'){window.Cloud.signOut().then(accountModal)}
 if(x=='cloudsync'){
  const msgEl=$('#cloudmsg');
  (async()=>{try{await window.Cloud.pushBackup();if(msgEl)msgEl.textContent='Backed up just now.'}catch(err){if(msgEl)msgEl.textContent=String(err&&err.message||err)}})();
 }
 if(x=='svsave'){
  const ids=[...document.querySelectorAll('[data-sv]:checked')].map(c=>c.dataset.sv);
  (async()=>{try{await window.Cloud.saveSurvey(ids)}catch(err){}close();render()})();
 }
 render();if(x=='expcopy'||x=='expshare'){const b=$('#bkt');if(b){b.focus();b.select()}}});
document.addEventListener('change',e=>{const a=e.target.closest('[data-x]');if(!a)return;const x=a.dataset.x;
 if(x=='wtkg'&&+a.value>20)set('wtkg',+a.value);
 if(x=='spb'||x=='spw'){const s=SP();s[x=='spb'?'bed':'wake']=a.value;set('sp',s);sched()}
 if(x=='ws'){const dw=get('dw',{});dw[dsel]=dw[dsel]||{};dw[dsel][a.dataset.s]=+a.value;set('dw',dw);sched()}
 if(x=='impf'&&a.files&&a.files[0]){const r=new FileReader();r.onload=()=>{msg=doImport(String(r.result),'merge');render()};r.readAsText(a.files[0]);return}
 render()});
let st;document.addEventListener('click',()=>{clearTimeout(st);st=setTimeout(sched,1200)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)stat().then(()=>{sched();render();window.__refreshPerm&&window.__refreshPerm()})});
/* ===== NAV ===== */
const ic=p=>`<svg viewBox="0 0 24 24"><path d="${p}"/></svg>`,nb=(t,n,p,before)=>{const b=document.createElement('button');b.dataset.t=t;b.innerHTML=ic(p)+n;before?$('#tabs').insertBefore(b,before):$('#tabs').appendChild(b)};
const lb=document.querySelector('#tabs button[data-t=learn]');
nb('sleep','Sleep','M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',lb);
nb('diet','Diet','M12 7c-2-2-6-1-6 4 0 4 3 8 6 8s6-4 6-8c0-5-4-6-6-4zM12 7c0-2 1-3 3-4',lb);
nb('life','Life','M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z');
init();

}catch(e){showErr('start',e)}
})();

/* ===================== PRO GLASS UI LAYER: centered transparent modal, permission prompt, pro animations ===================== */
(()=>{try{
const S=window.__S||{};
const CSS=`
body{background:radial-gradient(900px 560px at 88% -6%,color-mix(in srgb,var(--lav) 34%,transparent),transparent 62%),radial-gradient(680px 560px at -10% 42%,color-mix(in srgb,var(--ok) 16%,transparent),transparent 62%),var(--bg) fixed;padding-bottom:96px!important}
#tabs{display:none!important}
.card,.stats>div{background:color-mix(in srgb,var(--s1) 62%,transparent)!important;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid color-mix(in srgb,var(--ink) 12%,transparent);box-shadow:0 10px 32px rgba(0,0,0,.22),inset 0 1px 0 rgba(255,255,255,.07)}
.sheet{background:transparent!important}
.hd{padding-right:108px!important;position:relative;overflow:hidden;border-bottom-left-radius:28px;border-bottom-right-radius:28px;box-shadow:0 12px 32px rgba(0,0,0,.24)}
.hd::after{content:"";position:absolute;width:200px;height:200px;right:-60px;top:-90px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.26),transparent 66%);pointer-events:none}
@media (prefers-reduced-motion:no-preference){.hd::after{animation:xfloat 8s ease-in-out 3}}
@keyframes xfloat{50%{transform:translate(-18px,14px) scale(1.08)}}
@keyframes xup{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}
#app:not(.qt) .sheet>*{animation:xup .48s cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i,0)*45ms)}
button,.lr,.mini,.cta,.op,.sw{transition:transform .18s cubic-bezier(.22,1,.36,1),filter .18s,box-shadow .22s,background .2s}
button:active,.lr:active{transform:scale(.96)}
.cta{box-shadow:0 8px 24px color-mix(in srgb,var(--lav) 42%,transparent)}
.xgl{position:fixed;z-index:70;width:42px;height:42px;border-radius:14px;display:grid;place-items:center;background:color-mix(in srgb,var(--s1) 94%,transparent);color:var(--lav);border:1px solid color-mix(in srgb,var(--ink) 18%,transparent);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);top:calc(env(safe-area-inset-top) + 14px);box-shadow:0 6px 18px rgba(0,0,0,.2)}
#xmenu{right:14px}
#xmenu svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round}
#xov{position:fixed;inset:0;z-index:80;background:rgba(4,3,12,.58);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;pointer-events:none;transition:opacity .28s ease}
#xov.on{opacity:1;pointer-events:auto}
#xdr{position:fixed;top:0;right:0;bottom:0;width:min(82vw,320px);z-index:85;padding:calc(env(safe-area-inset-top) + 18px) 16px 18px;background:color-mix(in srgb,var(--s1) 76%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-left:1px solid color-mix(in srgb,var(--ink) 14%,transparent);transform:translateX(105%);transition:transform .36s cubic-bezier(.22,1,.36,1);overflow:auto}
#xdr.on{transform:none}
#xdr h3{font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;color:var(--mut);margin:18px 4px 8px}
.xi{display:flex;align-items:center;gap:12px;width:100%;padding:12px;border:0;border-radius:14px;background:transparent;color:var(--ink);font-weight:600;text-align:left;opacity:0;transform:translateX(20px)}
#xdr.on .xi{animation:xin .35s cubic-bezier(.22,1,.36,1) forwards;animation-delay:calc(var(--k)*35ms + 80ms)}
@keyframes xin{to{opacity:1;transform:none}}
.xi svg{width:20px;height:20px;stroke:var(--lav);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.xi.on{background:color-mix(in srgb,var(--lav) 22%,transparent);border:1px solid color-mix(in srgb,var(--lav) 35%,transparent)}
.xth{display:flex;flex-wrap:wrap;gap:10px;padding:4px}
.xth button{width:36px;height:36px;border-radius:50%;border:2px solid transparent;padding:0}
.xth button.on{border-color:var(--lav);transform:scale(1.12)}
#xfab{position:fixed;right:16px;bottom:calc(18px + env(safe-area-inset-bottom));z-index:70;width:58px;height:58px;border-radius:20px;border:1px solid rgba(255,255,255,.28);padding:0;display:grid;place-items:center;background:linear-gradient(135deg,color-mix(in srgb,var(--lav) 78%,#fff),var(--lav));box-shadow:0 12px 28px color-mix(in srgb,var(--lav) 50%,transparent),inset 0 1px 0 rgba(255,255,255,.5);animation:xbob 3.4s ease-in-out infinite}
@keyframes xbob{50%{transform:translateY(-6px)}}
#xsh{position:fixed;left:50%;top:50%;z-index:95;width:min(92vw,440px);max-height:82vh;overflow:auto;padding:22px 20px;border-radius:28px;background:color-mix(in srgb,var(--s1) 46%,transparent);backdrop-filter:blur(15px);-webkit-backdrop-filter:blur(15px);border:1px solid rgba(255,255,255,.18);box-shadow:0 24px 60px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.2);transform:translate(-50%,-46%) scale(.92);opacity:0;pointer-events:none;transition:transform .34s cubic-bezier(.22,1,.36,1),opacity .28s ease}
#xsh.on{transform:translate(-50%,-50%) scale(1);opacity:1;pointer-events:auto}
#xsh h2{font-size:1.25rem;margin-bottom:4px}
#xsh .st{display:flex;gap:12px;align-items:flex-start;margin:10px 0;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);animation:xup .4s both}
#xsh .st i{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--lav);color:var(--on);font-style:normal;font-weight:800;font-size:.82rem}
.xfw{width:100%}.xfw .wl{transform-origin:50% 60%;animation:xwing .4s ease-in-out infinite alternate}.xfw .wr{transform-origin:50% 60%;animation:xwing .4s ease-in-out infinite alternate-reverse}
@keyframes xwing{to{transform:rotate(12deg) scaleX(.88)}}
.xfw .bl{animation:xblink 4.2s infinite}@keyframes xblink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
.mb .xfw{animation:xbob 3.2s ease-in-out infinite}
.gclk{display:flex;align-items:center;gap:16px;padding:16px 18px;margin-bottom:16px;border-radius:24px!important;background:linear-gradient(135deg,color-mix(in srgb,var(--lav) 18%,transparent),color-mix(in srgb,var(--s1) 52%,transparent))!important;border:1px solid color-mix(in srgb,var(--lav) 36%,transparent)!important;box-shadow:0 14px 34px rgba(0,0,0,.26),inset 0 1px 0 rgba(255,255,255,.18)!important}
.gclk .dg b{font-size:1.85rem;font-weight:800;letter-spacing:-.02em;display:block;line-height:1.1}.gclk .dg small{display:block;color:var(--mut);margin-top:3px;font-weight:600}
.gclk svg{width:96px;height:96px;flex:none;filter:drop-shadow(0 4px 12px rgba(0,0,0,.25))}
.xp{position:fixed;z-index:99;width:8px;height:8px;border-radius:50%;pointer-events:none;animation:xpart .85s cubic-bezier(.16,1,.3,1) forwards}
@keyframes xpart{to{transform:translate(var(--dx),var(--dy)) scale(.4);opacity:0}}
.xpop{position:fixed;z-index:99;left:50%;top:36%;transform:translate(-50%,-50%);font-weight:800;font-size:1.45rem;padding:8px 18px;border-radius:999px;background:color-mix(in srgb,var(--s1) 75%,transparent);backdrop-filter:blur(8px);border:1px solid var(--lav);color:var(--lav);box-shadow:0 10px 28px rgba(0,0,0,.35);pointer-events:none;animation:xpopa 1.2s cubic-bezier(.22,1,.36,1) forwards}
@keyframes xpopa{0%{transform:translate(-50%,-20%) scale(.7);opacity:0}25%{transform:translate(-50%,-50%) scale(1.05);opacity:1}100%{transform:translate(-50%,-110%) scale(.95);opacity:0}}
.flame.xhit{animation:xhit .5s ease}@keyframes xhit{30%{transform:scale(1.22)}60%{transform:scale(.96)}}
.fth{position:relative;display:inline-grid;place-items:center;width:64px;height:64px;border-radius:16px;background:color-mix(in srgb,var(--lav) 18%,transparent);overflow:hidden;font-size:1.7rem;flex:none;box-shadow:0 4px 14px rgba(0,0,0,.18)}
.fth img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.fth img:not([src])~b,.fth:has(img:not([src]))b{display:block}
.frow{display:flex;align-items:center;gap:10px}
.perm-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);margin:8px 0}
`;
const st=document.createElement('style');st.id='xcss';st.textContent=CSS;document.head.appendChild(st);

const NT=[['Aurora glass',1,'#0a1124','#131d3a','#1b2850','#2a3b6e','#e8f1ff','#93a6d3','#7cc4ff','#06122a','#6ee7b7','#fbbf77','Manrope'],
['Rose quartz',1,'#1a0c18','#2a1426','#371b33','#4d2845','#ffeaf6','#c79bb9','#ff8fcf','#2a0b22','#7fe3b0','#ffc27a','Manrope'],
['Mint frost',0,'#eaf7f2','#ffffff','#dff1ea','#c9e4da','#0e2a22','#5d7f73','#2fb98a','#ffffff','#1f9d6e','#d98a1f','Manrope'],
['Sunset',1,'#1c0f0a','#2c1710','#3a2016','#563022','#fff1e6','#d1a58b','#ff9a5c','#2a1006','#8be0a4','#ffd166','Manrope'],
['Midnight gold',1,'#08080c','#14141c','#1d1d28','#2e2e3e','#f6f1e4','#a79f8c','#e6c36a','#171204','#7ad9a8','#f0b35b','Manrope']];
if(typeof TH!='undefined')NT.forEach(t=>{if(!TH.some(x=>x[0]==t[0]))TH.push(t)});

const NAV=[['plan','Plan','M4 5h16v15H4zM4 10h16M9 3v4M15 3v4M9 15l2 2 4-4'],['sleep','Sleep','M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z'],['diet','Diet','M12 7c-2-2-6-1-6 4 0 4 3 8 6 8s6-4 6-8c0-5-4-6-6-4zM12 7c0-2 1-3 3-4'],['learn','Learn','M12 7c-2-2-5-2-8-2v13c3 0 6 0 8 2 2-2 5-2 8-2V5c-3 0-6 0-8 2zM12 7v13'],['shop','Shop','M5 7h14l-1.5 11a2 2 0 0 1-2 1.7h-7a2 2 0 0 1-2-1.7zM9 7a3 3 0 0 1 6 0'],['meds','Meds','M5 15l10-10a3.5 3.5 0 0 1 5 5L10 20a3.5 3.5 0 0 1-5-5zM9.5 9.5l5 5'],['me','Me','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1-4 4-6 8-6s7 2 8 6'],['life','Life','M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z']];
const GUIDE={
plan:['Hair Loop — Smart Plan','Your 14-day hair & daily routine, dynamically timed from when you wake up.',['Tap "Wake up" as soon as you wake up — your entire morning schedule shifts automatically from that exact minute.','Morning basics (Water, Brush, Freshen up) run first, followed by your hair & nutrition steps.','Tap ? on any task to view photorealistic product guides and exact instructions.','Tap the flame badge to inspect your streak.']],
sleep:['Smart Sleep & Auto-Tracking','Combines your Wake/Bed taps with Android Screen Usage signals.',['Morning & night notifications ask "Are you awake?" and "Going to sleep?" even when the app is closed.','Tapping "I am awake" logs your wake time and shifts today’s plan automatically.','Allow Screen Usage & Background Battery in Permissions for automatic sleep detection.']],
diet:['Diet & Protein Tracker','Indian high-protein foods & weekly meal planner tailored for hair growth.',['Open Week chart and tap Fill the week for a balanced plan.','Tap Mark when you finish a meal to log daily protein.','Protein list ranks foods by cost-per-10g protein.']],
learn:['Learn & Visual Guides','Evidence-based hair care guides with studio product photography.',['Pick any guide or tap ? on a Plan task.','Follow Before, Steps, and After instructions carefully.']],
shop:['Shopping Checklist','Track every oil, shampoo, tool, and kitchen ingredient.',['Tick items you already own.','Tasks requiring unowned items show a "Buy first" tag in Plan.']],
meds:['Medicines & Doctor Info','Reference guide for clinical options — consult a dermatologist first.',['Review how minoxidil and finasteride work.','Use Doctor summary in Me before visiting a specialist.']],
me:['Me — Score, Scans & Settings','Your consistency score, progress photos, themes, and backup.',['Track your 14-day routine score and best streak.','Upload 4-angle progress photos every Loop Day 1.','Switch between 20 dark & light glass themes.']],
life:['Life — Coach, Permissions & Backup','Smart timing coach, meditation timer, hydration, and Android permissions.',['Check Setup to grant Notifications, Exact Alarms, Battery, and Screen Usage access.','Export backups regularly so your history is always safe.']]};
const ic=p=>`<svg viewBox="0 0 24 24"><path d="${p}"/></svg>`;
const ORB=(w)=>`<svg class="xfw" viewBox="0 0 64 64" width="${w||34}" height="${w||34}"><defs><linearGradient id="og" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#1b1233"/></linearGradient></defs><circle cx="32" cy="32" r="24" fill="none" stroke="url(#og)" stroke-width="4"/><path d="M22 32c0-6 5-10 10-10s10 4 10 10-5 10-10 10" fill="none" stroke="#1b1233" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="32" r="4" fill="#1b1233"/></svg>`;
const $$=(s)=>document.querySelector(s);
const mk=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const menu=mk(`<button class="xgl" id="xmenu" aria-label="Menu"><svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button>`),
 ov=mk('<div id="xov"></div>'),dr=mk('<aside id="xdr"></aside>'),fab=mk(`<button id="xfab" aria-label="App Guide & Smart Status">${ORB(32)}</button>`),sh=mk('<div id="xsh"></div>');
[menu,ov,dr,fab,sh].forEach(e=>document.body.appendChild(e));
const cur=()=>(typeof tab!='undefined'?tab:'plan');
function drawer(){const c=cur(),T=(typeof TH!='undefined')?TH:[],ct=get('theme',0);
 dr.innerHTML=`<h3>Navigation</h3>`+NAV.map((n,i)=>`<button class="xi${n[0]==c?' on':''}" data-t="${n[0]}" style="--k:${i}">${ic(n[2])}${n[1]}</button>`).join('')+`<h3>App</h3><button class="xi" data-xf="account" style="--k:7">${ic('M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM4 22c0-4.4 3.6-8 8-8s8 3.6 8 8')}Account & Backup</button><button class="xi" data-xf="about" style="--k:8">${ic('M12 2l7 4v6c0 5-3.5 9-7 10-3.5-1-7-5-7-10V6l7-4z')}About this app</button><button class="xi" data-xf="terms" style="--k:9">${ic('M6 2h9l5 5v15H6z')}Terms & Privacy</button><h3>Permissions</h3><button class="xi" data-xf="perms" style="--k:9">${ic('M12 2l7 4v6c0 5-3.5 9-7 10-3.5-1-7-5-7-10V6l7-4z')}App Permissions</button><h3>Glass Themes</h3><div class="xth">${T.map((t,i)=>`<button class="${i==ct?'on':''}" data-a="theme" data-i="${i}" style="background:${t[2]};box-shadow:inset 0 0 0 4px ${t[8]}" aria-label="${t[0]}"></button>`).join('')}</div>`}
const open=(f)=>{if(f=='dr')drawer();(f=='dr'?dr:sh).classList.add('on');ov.classList.add('on')},close=()=>{dr.classList.remove('on');sh.classList.remove('on');ov.classList.remove('on')};

function openPermModal(){
 const row=(label,desc,ok,act)=>`<div class="perm-row"><div><b>${label}</b><br><small style="color:var(--mut)">${desc}</small></div>${ok?'<span class="chip">Allowed</span>':`<button class="mini" data-x="${act}">Allow</button>`}</div>`;
 sh.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><div><h2>App Permissions</h2><small style="color:var(--mut)">Enable these so notifications & sleep tracking work reliably</small></div><button class="mini quiet" data-xf="close">×</button></div>`
 +row('Notifications','Lock-screen wake, sleep & task alerts',S.n=='granted','perm')
 +row('Exact Alarms','Deliver reminders at the exact minute',S.e=='granted','exact')
 +row('Background Battery','Keep reminders alive when app is closed',S.b=='on','batt')
 +`<button class="cta" style="margin-top:14px" data-xf="close">Done</button>`;
 sh.dataset.m='perm';open('sh');
}
function aboutModal(){
 sh.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><div><h2>About Hair Loop</h2><small style="color:var(--mut)">Version ${APP_VERSION||'1.0'}</small></div><button class="mini quiet" data-xf="close">×</button></div>`
 +`<p class="txt">A free, offline-first 14-day hair & habit tracker. Everything you enter stays on your phone unless you sign in to back it up.</p>`
 +`<div class="row" style="gap:8px;margin-top:12px"><button class="ghost" style="margin:0" data-xf="terms">Terms &amp; Privacy</button><button class="cta" style="margin:0" data-xf="close">Close</button></div>`;
 sh.dataset.m='about';open('sh');
}
async function accountModal(){
 const C=window.Cloud;
 if(!C||!C.ready){
  sh.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h2>Account</h2><button class="mini quiet" data-xf="close">×</button></div><p class="txt">Cloud backup is not set up yet. The app stays fully free and works offline on this phone without it. See the setup guide to turn it on in a few minutes.</p><button class="cta" style="margin-top:12px" data-xf="close">Close</button>`;
  sh.dataset.m='account';open('sh');return;
 }
 const u=await C.currentUser();
 if(u){
  const prof=await C.myProfile().catch(()=>null);
  const adminLine=prof&&prof.is_admin?`<p class="note">You are marked as an admin on this account.</p>`:'';
  sh.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h2>Account</h2><button class="mini quiet" data-xf="close">×</button></div><p class="txt">Signed in as <b>${E((prof&&prof.username)||u.email||'')}</b>. Your data backs up to your own private account — only you can see it.</p>${adminLine}<button class="cta" style="margin-top:10px" data-x="cloudsync">Sync now</button><button class="ghost" style="margin-top:8px" data-x="cloudout">Sign out</button><p class="note" id="cloudmsg"></p>`;
 }else{
  sh.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h2>Account</h2><button class="mini quiet" data-xf="close">×</button></div><p class="txt">Sign in to back up your routine so deleting and reinstalling the app never loses your progress.</p><input id="caname" placeholder="Your name" style="width:100%;margin-top:10px"><input id="caemail" type="email" placeholder="Email" style="width:100%;margin-top:8px"><input id="capass" type="password" placeholder="Password (6+ characters)" style="width:100%;margin-top:8px"><div class="row" style="gap:8px;margin-top:12px"><button class="cta" style="margin:0" data-x="cloudup">Sign up</button><button class="ghost" style="margin:0" data-x="cloudin">Sign in</button></div><p class="note" id="cloudmsg"></p>`;
 }
 sh.dataset.m='account';open('sh');
}
function surveyModal(){
 sh.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h2>Quick check</h2><button class="mini quiet" data-xf="close">×</button></div><p class="txt">What do you already have? Tick everything you own — only a doctor-prescribed medicine is left out, this is just what's on your shelf.</p><ul class="card" style="margin-top:10px">${SHOP.map(s=>`<li class="pad row"><label style="display:flex;align-items:center;gap:10px;width:100%"><input type="checkbox" data-sv="${s[0]}" ${s[3]?'checked':''}><span>${s[2]}</span></label></li>`).join('')}</ul><button class="cta" style="margin-top:12px" data-x="svsave">Save my plan</button>`;
 sh.dataset.m='survey';open('sh');
}
function termsModal(){
 sh.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><div><h2>Terms &amp; Privacy</h2><small style="color:var(--mut)">Please read before using the medicines page</small></div><button class="mini quiet" data-xf="close">×</button></div>`
 +`<div class="st-list"><p class="txt"><b>This app gives general information only.</b> It is not medical advice and does not replace a dermatologist or doctor. Always consult a doctor before starting any medicine, including minoxidil or finasteride — this app never prescribes or recommends prescription treatment.</p>`
 +`<p class="txt">Routines, diet suggestions and products shown are general wellness information. Results vary between people. By using this app you agree you are using these suggestions at your own discretion and risk.</p>`
 +`<p class="txt">If you create an account, your profile and routine data are stored securely and only you can access your own data. You can delete your account and data at any time from Me &rarr; Account.</p>`
 +`<p class="txt">We do not sell your data. We do not request access to your app-usage history or any other app on your phone.</p></div>`
 +`<button class="cta" style="margin-top:14px" data-xf="close">Done</button>`;
 sh.dataset.m='terms';open('sh');
}
window.__openPermModal=openPermModal;
window.__refreshPerm=()=>{if(sh.classList.contains('on')&&sh.dataset.m=='perm')openPermModal()};

function guide(){sh.dataset.m='guide';const c=cur(),g=GUIDE[c]||GUIDE.plan;
 sh.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:8px"><div><h2>${g[0]}</h2><small style="color:var(--mut)">${g[1]}</small></div><button class="mini quiet" data-xf="close">×</button></div>${g[2].map((t,i)=>`<div class="st" style="animation-delay:${i*60}ms"><i>${i+1}</i><span>${t}</span></div>`).join('')}<div class="row" style="gap:8px;margin-top:12px"><button class="ghost" style="margin:0" data-xf="perms">Permissions</button><button class="cta" style="margin:0" data-xf="close">Got it</button></div>`;open('sh')}

function fairyNow(){sh.dataset.m='fairy';const t=TODAY(),d=dayOf(t),T=d?tasks(d,t):[],D=get('done:'+t,[]),m=mins(),n=T.filter(x=>!D.includes(x[1])&&tmin(x)>=m-20).slice(0,3),g=GUIDE[cur()]||GUIDE.plan,wMin=get('wakeMin:'+t,null);
 sh.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:6px"><div><h2>Hair Loop — Live Assistant</h2><small style="color:var(--mut)">${wMin!=null?'Woke up at '+hm(hh(wMin))+' · Schedule synced':'Smart 14-day hair & habit tracker'}</small></div><button class="mini quiet" data-xf="close">×</button></div>`
 +(n.length?n.map((x,i)=>`<div class="st" style="animation-delay:${i*60}ms"><i>${i+1}</i><span><b>${x[2]}</b> · ${hm(x[0])}<br><small style="color:var(--mut)">${x[3]||''}</small></span><button class="mini" data-xf="done" data-id="${x[1]}" style="margin-left:auto">Done</button></div>`).join(''):`<div class="st"><i>✓</i><span>All scheduled tasks for right now are complete!</span></div>`)
 +`<div class="st"><i>i</i><span><b>About ${g[0]}</b><br><small style="color:var(--mut)">${g[1]}</small></span></div>`
 +`<div class="opts" style="margin-top:12px"><button class="op" data-xf="go" data-t="sleep">Sleep</button><button class="op" data-xf="go" data-t="diet">Diet</button><button class="op" data-xf="perms">Permissions</button><button class="op" data-xf="info">App Guide</button></div>`;
 open('sh');}

function burst(x,y,n){const C=['#ffd166','#7cc4ff','#ff8fcf','#6ee7b7','#b79cf8'];for(let i=0;i<(n||20);i++){const p=document.createElement('i');p.className='xp';p.style.cssText=`left:${x}px;top:${y}px;background:${C[i%5]};--dx:${(Math.random()-.5)*240}px;--dy:${-60-Math.random()*200}px`;document.body.appendChild(p);setTimeout(()=>p.remove(),900)}}
function pop(t){const p=document.createElement('div');p.className='xpop';p.textContent=t;document.body.appendChild(p);setTimeout(()=>p.remove(),1200)}
function streakPop(el){const r=el.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,28);el.classList.add('xhit');setTimeout(()=>el.classList.remove('xhit'),550);pop('🔥 '+(typeof streak=='function'?streak():0)+' day streak!')}

document.addEventListener('click',e=>{const t=e.target;
 if(t.closest('#xmenu')){open('dr');return}
 if(t.closest('#xfab')){fairyNow();return}
 if(t.closest('#xov')){close();return}
 const f=t.closest('[data-xf]');if(f){const a=f.dataset.xf;if(a=='close')close();if(a=='info')guide();if(a=='perms')openPermModal();if(a=='about')aboutModal();if(a=='terms')termsModal();if(a=='account')accountModal();if(a=='done'){close();markDone(f.dataset.id,TODAY());render()}if(a=='go'){tab=f.dataset.t;close();render()}return}
 if(t.closest('#xdr [data-t]')){setTimeout(close,100);return}
 if(t.closest('#xdr [data-a=theme]')){setTimeout(drawer,50);return}
 const fl=t.closest('.flame');if(fl){streakPop(fl)}});
const _md=window.markDone;window.markDone=function(i,d){_md(i,d);if(d==TODAY()&&!window.__xq){burst(innerWidth/2,innerHeight/2,16)}};

function clockHtml(){return`<div class="card gclk" id="xclk"><svg viewBox="0 0 100 100"><defs><linearGradient id="cg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--lav)" stop-opacity=".9"/><stop offset="1" stop-color="var(--ok)" stop-opacity=".6"/></linearGradient></defs><circle cx="50" cy="50" r="46" fill="rgba(255,255,255,.04)" stroke="url(#cg1)" stroke-width="2.4"/><circle cx="50" cy="50" r="39" fill="none" stroke="var(--ink)" stroke-width=".6" opacity=".18"/>${Array.from({length:12},(_,i)=>`<line x1="50" y1="${i%3?7:5.5}" x2="50" y2="${i%3?10.5:13}" stroke="var(--ink)" stroke-width="${i%3?1.2:2.4}" stroke-linecap="round" transform="rotate(${i*30} 50 50)" opacity="${i%3?.45:.9}"/>`).join('')}<line id="xh" x1="50" y1="52" x2="50" y2="27" stroke="var(--ink)" stroke-width="3.6" stroke-linecap="round"/><line id="xm" x1="50" y1="53" x2="50" y2="16" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round"/><line id="xs" x1="50" y1="58" x2="50" y2="13" stroke="var(--lav)" stroke-width="1.4" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="var(--lav)"/><circle cx="50" cy="50" r="1.6" fill="var(--bg)"/></svg><div class="dg"><b id="xdt">--:--</b><small id="xdd"></small><small id="xgr" style="color:var(--lav)"></small></div></div>`}
function tickClk(){const e=$$('#xdt');if(!e)return;const d=new Date(),h=d.getHours(),m=d.getMinutes(),s=d.getSeconds(),h12=h%12||12;
 e.textContent=`${h12}:${pad(m)}:${pad(s)} ${h<12?'AM':'PM'}`;$$('#xdd').textContent=d.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 $$('#xgr').textContent=h<5?'Good night':h<12?'Good morning':h<16?'Good afternoon':h<20?'Good evening':'Good night';
 $$('#xh').setAttribute('transform',`rotate(${(h%12)*30+m/2} 50 50)`);$$('#xm').setAttribute('transform',`rotate(${m*6+s/10} 50 50)`);$$('#xs').setAttribute('transform',`rotate(${s*6} 50 50)`)}
setInterval(tickClk,1000);

function post(){const c=cur();document.querySelectorAll('#app .sheet').forEach(sh2=>{[...sh2.children].forEach((e,i)=>e.style.setProperty('--i',i))});
 if(c=='plan'&&!$$('#xclk')){const s=$$('#app .sheet');if(s)s.insertAdjacentHTML('afterbegin',clockHtml())}
 document.querySelectorAll('.mb').forEach(b=>{if(!b.querySelector('.xfw'))b.innerHTML=ORB(46)});tickClk()}
let lastTab=null;const R=window.render;window.render=function(){const same=lastTab===cur();lastTab=cur();if(same)quiet=1;const y=window.scrollY;R.apply(this,arguments);if(same)window.scrollTo(0,y);try{post()}catch(e){console.error(e)}};
render();
}catch(e){window.__xerr=(window.__xerr||'')+' [ui: '+(e&&e.message||e)+']';}})();
