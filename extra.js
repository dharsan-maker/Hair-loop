/* Hair Loop extras. Adds a Life tab and real Android notifications. Does not change the hair routine. */
(()=>{
const CP=window.Capacitor,nat=!!(CP&&CP.isNativePlatform&&CP.isNativePlatform());
const LN=nat?CP.registerPlugin('LocalNotifications'):null,SLG=nat?CP.registerPlugin('ScreenLog'):null;
let lp='home',ld=TODAY(),mt=null,busy=0,S={n:'',e:'',u:''};
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const dS=t=>iso(new Date(t)),m2=s=>{const[h,m]=s.split(':');return +h*60+ +m};
const pc=n=>Math.max(0,Math.min(100,Math.round(n*100)));
const SP=()=>get('sp',{bed:'22:00',wake:'06:00'});
const MEAL=['bf','lu','din'];
const bar=(l,v,t)=>`<div class="row" style="margin:9px 0"><span style="min-width:92px;font-size:.9rem">${l}</span><div class="bar2"><i style="width:${pc(v)}%"></i></div><small style="min-width:78px;text-align:right">${t}</small></div>`;

/* ---------- SLEEP: phone screen data + your taps, compared ---------- */
function nights(n){const L=get('sleep',[]).filter(x=>x.w),A=get('auto',{}),o=[],t=TODAY();
 for(let i=0;i<n;i++){const d=addD(t,-i),m=L.filter(x=>dS(x.w)==d).pop(),a=A[d];if(!m&&!a)continue;
  let b,w,s;
  if(m&&a){const ok=Math.abs(m.b-a.b)<=45*6e4&&Math.abs(m.w-a.w)<=45*6e4;b=ok?(m.b+a.b)/2:m.b;w=ok?(m.w+a.w)/2:m.w;s=ok?'Phone and taps agree':'Phone and taps differ'}
  else{const z=m||a;b=z.b;w=z.w;s=m?'From your taps':'From phone screen'}
  o.push({d,b,w,h:(w-b)/36e5,s,m,a})}
 return o}
const bmin=t=>{const d=new Date(t);return(d.getHours()*60+d.getMinutes()+360)%1440};
function sleepInfo(){const N=nights(7);if(!N.length)return null;
 const avg=N.reduce((q,x)=>q+x.h,0)/N.length,bm=N.map(x=>bmin(x.b)),mu=bm.reduce((q,x)=>q+x,0)/bm.length,sd=Math.sqrt(bm.reduce((q,x)=>q+(x-mu)**2,0)/bm.length);
 const dur=Math.min(avg/7.5,1)*(avg>9.5?.85:1);
 return{N,avg,sd,score:Math.round(70*dur+30*Math.max(0,1-sd/90)),late:N.filter(x=>{const b=bmin(x.b);return b>=360&&b<=720}).length,short:N.filter(x=>x.h<6.5).length}}
function advice(I){const a=[];
 if(!I)return['No sleep data yet. Allow phone screen data in Setup and tap Going to bed and I woke up for a few nights.'];
 if(I.avg<6.5)a.push(`You average ${I.avg.toFixed(1)} h. Below 7 h raises stress and shedding. Move lights out 30 min earlier for 3 nights, then another 15.`);
 else if(I.avg<7)a.push(`You average ${I.avg.toFixed(1)} h. Aim for 7.5 h. Try 20 min earlier.`);
 if(I.short>=2)a.push(`${I.short} nights under 6.5 h this week. Do not try to repay it on one long sleep. Fix the bedtime instead.`);
 if(I.sd>60)a.push(`Your bedtime moves by about ${Math.round(I.sd)} min. Keep one bedtime within 30 min, weekends too.`);
 if(I.late>=2)a.push(`${I.late} nights past midnight. Keep the phone away 30 min before bed.`);
 if(I.N.some(x=>x.s.includes('differ')))a.push('On some nights the phone and your taps differ. You may have used the phone in bed, or forgot to tap. I trust your taps on those nights.');
 if(!a.length)a.push('Sleep looks steady. Keep the same bedtime and wake time.');
 return a}
function infer(ev){ev.sort((a,b)=>a.t-b.t);const G=[];
 for(let i=0;i<ev.length-1;i++)if(ev[i].k==0&&ev[i+1].k==1)G.push({b:ev[i].t,w:ev[i+1].t});
 const M=[];G.forEach(g=>{const l=M[M.length-1];if(l&&g.b-l.w<15*6e4)l.w=g.w;else M.push({...g})});
 const A=get('auto',{});
 M.forEach(g=>{const hb=new Date(g.b).getHours(),hw=new Date(g.w).getHours(),d=dS(g.w);
  if(g.w-g.b>=2.5*36e5&&(hb>=19||hb<5)&&hw>=3&&hw<=14&&(!A[d]||g.w-g.b>A[d].w-A[d].b))A[d]={b:g.b,w:g.w}});
 set('auto',A)}
async function syncAuto(){if(!SLG)return;try{const g=await SLG.hasAccess();S.u=g.granted?'on':'off';if(g.granted){const r=await SLG.getEvents({since:Date.now()-14*864e5});infer(r.events||[])}}catch(e){}}
function bedNow(){const L=get('sleep',[]);if(!(L.length&&!L[L.length-1].w)){L.push({b:Date.now()});set('sleep',L)}}
function wake(){const L=get('sleep',[]),now=Date.now();
 if(L.length&&!L[L.length-1].w)L[L.length-1].w=now;
 else{const a=get('auto',{})[TODAY()],sp=SP(),[bh,bm]=sp.bed.split(':'),d=parse(+bh<5?TODAY():addD(TODAY(),-1));d.setHours(+bh,+bm,0,0);L.push({b:a?a.b:d.getTime(),w:now,est:1})}
 set('sleep',L);cheer=1}

/* ---------- SMART TIMING ---------- */
function shifted(day){const o={};if(day!=TODAY())return o;const d=dayOf(day);if(!d)return o;
 const T=tasks(d,day),D=get('done:'+day,[]),K=get('skip:'+day,[]),dt=get('dt:'+day,{});
 const dn=T.filter(x=>D.includes(x[1])&&dt[x[1]]!=null).sort((a,b)=>dt[b[1]]-dt[a[1]])[0];if(!dn)return o;
 const c0=dt[dn[1]],late=c0-tmin(dn);if(late<=10)return o;const gap=late>45?20:10;let c=c0;
 T.filter(x=>!D.includes(x[1])&&!K.includes(x[1])&&!MEAL.includes(x[1])&&tmin(x)>=c0-30).forEach(x=>{const t0=tmin(x),nt=Math.max(t0,c+gap);if(nt>t0)o[x[1]]=nt;c=nt});
 return o}
function tl(){const t=TODAY(),d=dayOf(t);if(!d)return'<p class="note">Start your routine in the Plan tab first.</p>';
 const T=tasks(d,t),dt=get('dt:'+t,{}),D=get('done:'+t,[]),dn=T.filter(x=>D.includes(x[1])&&dt[x[1]]!=null).sort((a,b)=>dt[b[1]]-dt[a[1]])[0];
 if(!dn)return'<p class="note">Finish your first task. I will log the exact time and adjust the next ones if you run late.</p>';
 const late=dt[dn[1]]-tmin(dn),sh=shifted(t),nx=T.find(y=>sh[y[1]]!=null);
 return`<b>${E(dn[2])} at ${hm(hh(dt[dn[1]]))}</b><p class="txt">${late>10?late+' min late.':late<-10?(-late)+' min early.':'On time.'}${nx?` ${E(nx[2])} moved from ${hm(nx[0])} to ${hm(hh(sh[nx[1]]))} to keep a gap.`:''}</p>`}

/* ---------- NOTIFICATIONS ---------- */
async function stat(){if(!LN)return;
 try{S.n=(await LN.checkPermissions()).display}catch(e){}
 try{S.e=(await LN.checkExactNotificationSetting()).exact_alarm}catch(e){}
 await syncAuto()}
async function sched(){if(!LN||busy||S.n=='denied')return;busy=1;
 try{const p=await LN.getPending(),old=p.notifications.filter(n=>n.id<900000).map(n=>({id:n.id}));if(old.length)await LN.cancel({notifications:old});
  const now=Date.now(),t=TODAY(),sp=SP(),L=[];
  const add=(id,day,min,title,body,type,ex)=>{const at=parse(day).getTime()+min*6e4;if(at<=now+3e3)return;const n={id,title,body,schedule:{at:new Date(at),allowWhileIdle:true},channelId:'hl',extra:ex||{}};if(type)n.actionTypeId=type;L.push(n)};
  for(let o=0;o<3;o++){const day=addD(t,o),d=dayOf(day);
   if(d){const D=get('done:'+day,[]),K=get('skip:'+day,[]),sh=shifted(day);
    tasks(d,day).forEach((x,i)=>{if(D.includes(x[1])||K.includes(x[1]))return;
     const m=sh[x[1]]||tmin(x),meal=MEAL.includes(x[1]),ex={k:'task',id:x[1],day};
     add((o*100+i)*10+1,day,m,x[2]+(meal?'':' time'),x[3]||'Tap Done when finished','TASK',ex);
     if(!meal)add((o*100+i)*10+2,day,m+30,'Did you do '+x[2]+'?','Tap Done, or Not yet and I will ask again','TASK',ex)})}
   const b=5000+o*10;let bm=m2(sp.bed);if(bm<300)bm+=1440;
   add(b,day,m2(sp.wake),'Good morning. Are you awake?','Tap Yes to log your wake up time','WAKE',{k:'wake',day});
   add(b+1,day,bm-30,'Wind down time','Phone away soon. Bedtime in 30 min',null,{k:'x'});
   add(b+2,day,bm,'Bedtime. Going to sleep now?','Tap Going to bed so I log it','BED',{k:'bed',day});
   add(b+3,day,1280,'Meditation, 10 min','A calm 10 minutes before bed','MED',{k:'med',day});
   add(b+4,day,660,'Water','Have a glass of water',null,{k:'x'});
   add(b+5,day,900,'Water and a short walk','Have a glass of water and walk 10 min',null,{k:'x'})}
  if(L.length)await LN.schedule({notifications:L})}catch(e){}
 busy=0}
function snooze(n,m){if(!LN)return;LN.schedule({notifications:[{id:900000+Math.floor(Math.random()*90000),title:n.title||'Reminder',body:'Reminder: '+(n.body||''),schedule:{at:new Date(Date.now()+m*6e4),allowWhileIdle:true},actionTypeId:n.actionTypeId,channelId:'hl',extra:n.extra||{}}]}).catch(()=>{})}
function onAct(a){const n=a.notification||{},x=n.extra||{},y=a.actionId=='yes',no=a.actionId=='no',day=x.day||TODAY();
 if(a.actionId=='tap'){if(x.k=='wake'||x.k=='bed'){tab='life';lp='sleep'}else if(x.k=='med'){tab='life';lp='med'}}
 else if(x.k=='task'){if(y&&dayOf(day))markDone(x.id,day);else if(no){snooze(n,20);const k='snz:'+day,o=get(k,{});o[x.id]=(o[x.id]||0)+1;set(k,o)}}
 else if(x.k=='wake'){if(y)wake();else if(no)snooze(n,10)}
 else if(x.k=='bed'){if(y)bedNow();else if(no)snooze(n,15)}
 else if(x.k=='med'){if(y){tab='life';lp='med'}else if(no)snooze(n,30)}
 render();sched()}
async function init(){if(!LN)return;
 try{await LN.createChannel({id:'hl',name:'Routine reminders',description:'Tasks, sleep and wake checks',importance:5,visibility:1,vibration:true});
  await LN.registerActionTypes({types:[
   {id:'TASK',actions:[{id:'yes',title:'Done'},{id:'no',title:'Not yet'}]},
   {id:'WAKE',actions:[{id:'yes',title:'Yes, I am up'},{id:'no',title:'Not yet'}]},
   {id:'BED',actions:[{id:'yes',title:'Going to bed'},{id:'no',title:'Later'}]},
   {id:'MED',actions:[{id:'yes',title:'Start now'},{id:'no',title:'Later'}]}]});
  await LN.addListener('localNotificationActionPerformed',onAct);
  const p=await LN.checkPermissions();if(p.display=='prompt'||p.display=='prompt-with-rationale')await LN.requestPermissions()}catch(e){}
 await stat();sched();render()}

/* ---------- MEDITATION ---------- */
function medStart(m){mt={end:Date.now()+m*6e4,m};if(LN)LN.schedule({notifications:[{id:999991,title:'Meditation complete',body:m+' minutes done. Well done.',schedule:{at:new Date(mt.end),allowWhileIdle:true},channelId:'hl'}]}).catch(()=>{})}
function medStop(){mt=null;if(LN)LN.cancel({notifications:[{id:999991}]}).catch(()=>{})}
function medDone(){if(!mt)return;const k='med:'+TODAY();set(k,(get(k,0)||0)+mt.m);mt=null;chime();render()}
setInterval(()=>{if(!mt)return;const l=Math.max(0,Math.round((mt.end-Date.now())/1000)),e=document.getElementById('mtl');if(e)e.textContent=pad(Math.floor(l/60))+':'+pad(l%60);if(l<=0)medDone()},500);

/* ---------- DIET DATA ---------- */
const FOODS=[
['egg','Egg, 1 large',6,'Biotin, B12, vitamin D'],['chk','Chicken breast, 100 g cooked',31,'Iron, B12'],['fish','Fish, 100 g cooked',20,'Omega 3, vitamin D'],
['pan','Paneer, 100 g',18,'Calcium'],['curd','Curd, 1 cup',7,'B12, gut health'],['milk','Milk, 1 glass (250 ml)',8,'B12, calcium'],
['dal','Dal, 1 cup cooked',9,'Iron, folate'],['chana','Chickpeas, 1 cup cooked',14,'Iron, zinc'],['soya','Soya chunks, 30 g dry',16,'Iron, plant protein'],
['spr','Moong sprouts, 1 cup',3,'Vitamin C, folate'],['pnut','Peanuts, 30 g',8,'Biotin'],['alm','Almonds, 10',3,'Vitamin E'],
['pump','Pumpkin seeds, 30 g',9,'Zinc'],['oats','Oats, 40 g',5,'Fibre, iron'],['rice','Rice, 1 cup cooked',4,'Energy'],['roti','Roti, 1',3,'Energy']];
const CHART=[['Breakfast','2 eggs + 2 roti, or oats + milk + pumpkin seeds','18 to 22 g'],['Mid morning','Moong sprouts + a handful of peanuts','11 g'],['Lunch','Rice + dal + curd, add chicken or paneer 100 g','20 g, 50 g with chicken'],['Evening','Green tea (1 h from meals) + roasted chana + seeds','8 g'],['Dinner','2 roti + soya chunk curry + dal, or fish + roti','31 g']];
const COMBOS=[['Dal + rice','Grain and lentil together cover all amino acids','13 g'],['2 roti + dal + curd','A full vegetarian plate','22 g'],['Chickpeas + curd + cucumber','Good zinc and iron','21 g'],['Oats + milk + pumpkin seeds','Fast hair friendly breakfast','22 g'],['Soya chunks + rice','Highest protein for the price','20 g'],['Egg + guava or orange','Vitamin C helps your body absorb iron','6 g + vitamin C']];
const NUTR=[['Protein','Hair is keratin. Low protein means thin, shedding hair.'],['Iron','Low ferritin is a common cause of shedding. Dal, chana, dates, greens with lemon.'],['Zinc','Pumpkin seeds, chickpeas, curd.'],['Biotin','Egg yolk, peanuts, almonds. Real deficiency is rare.'],['Omega 3','Fish, flax, walnuts.'],['Vitamin D and B12','Sunlight 15 min, eggs, milk, curd, fish.']];
const tg=()=>Math.round(get('wtkg',60)*1.2);
const prot=day=>{const o=get('diet:'+day,{});return FOODS.reduce((q,f)=>q+(o[f[0]]||0)*f[2],0)};
const HAB=[['sun','Sunlight 15 min'],['walk','Walk 30 min'],['junk','No junk food or sugary drinks'],['scr','Screens off 30 min before bed'],['sup','Supplements, only as your doctor advised']];
const wGoal=()=>Math.round(get('wtkg',60)*35/250);

/* ---------- VIEWS ---------- */
const PG=[['home','Today'],['log','History'],['sleep','Sleep'],['diet','Diet'],['med','Meditate'],['health','Health']];
function lifeScore(){const t=TODAY(),d=dayOf(t),I=sleepInfo();
 const it=[['Hair routine',d?completion(t):null,d?pc(completion(t))+'%':''],['Protein',Math.min(prot(t)/tg(),1),prot(t)+' / '+tg()+' g'],['Sleep',I?I.score/100:null,I?I.score+' / 100':'no data'],['Meditation',Math.min(get('med:'+t,0)/10,1),get('med:'+t,0)+' / 10 min'],['Water',Math.min(get('wtr:'+t,0)/wGoal(),1),get('wtr:'+t,0)+' / '+wGoal()],['Habits',Object.values(get('hl:'+t,{})).filter(Boolean).length/HAB.length,Object.values(get('hl:'+t,{})).filter(Boolean).length+' / '+HAB.length]];
 const v=it.filter(x=>x[1]!=null);return{it,sc:v.length?Math.round(100*v.reduce((q,x)=>q+x[1],0)/v.length):0}}
function setup(){
 if(!nat)return'<div class="sec"><h2>Setup</h2><div class="warn">Install the APK on your phone for real notifications and phone sleep tracking.</div></div>';
 const r=(l,ok,a)=>`<div class="row" style="margin:9px 0"><span>${l}</span>${ok?'<b style="color:var(--lav)">On</b>':`<button class="mini" data-x="${a}">Allow</button>`}</div>`;
 return`<div class="sec"><h2>Setup</h2><div class="card pad">${r('Notifications',S.n=='granted','perm')}${r('Exact alarms',S.e=='granted','exact')}${r('Phone screen data for sleep',S.u=='on','usage')}<p class="note">Vivo T4X: Settings, Battery, Background power consumption, Hair Loop, Allow. Also turn on Autostart for Hair Loop. Otherwise Vivo can silence reminders.</p></div></div>`}
function vHome(){const {it,sc}=lifeScore(),I=sleepInfo(),al=advice(I).slice(0,2);
 const pr=prot(TODAY()),g=tg();if(pr<g*.5&&new Date().getHours()>=17)al.push(`Protein is ${pr} of ${g} g. Add dal, curd or eggs tonight.`);
 return`<div class="card pad"><small>Life score today</small><div style="font-size:2.6rem;font-weight:700;line-height:1.1">${sc}</div>${it.map(x=>bar(x[0],x[1]||0,x[2])).join('')}</div>
<div class="sec"><h2>Smart timing</h2><div class="card pad">${tl()}</div></div>
<div class="sec"><h2>Heads up</h2><div class="card pad">${al.map(a=>`<p class="txt">${E(a)}</p>`).join('')}</div></div>${setup()}`}
function vLog(){const t=TODAY(),c=[];
 for(let i=34;i>=0;i--){const d=addD(t,-i),v=dayOf(d)?completion(d):0;c.push(`<button data-x="lday" data-d="${d}" style="aspect-ratio:1;border:${d==ld?'2px solid var(--on)':'0'};border-radius:6px;background:var(--lav);opacity:${.15+v*.85}"></button>`)}
 const d=dayOf(ld);let rows='';
 if(d){const T=tasks(d,ld),D=get('done:'+ld,[]),K=get('skip:'+ld,[]),dt=get('dt:'+ld,{});
  rows=T.map(x=>{const dn=D.includes(x[1]),sk=K.includes(x[1]),l=dt[x[1]]!=null?dt[x[1]]-tmin(x):null;
   return`<li class="pad row"><span>${E(x[2])}<br><small>Planned ${hm(x[0])}</small></span><span style="text-align:right">${dn?(l!=null?hm(hh(dt[x[1]]))+'<br><small>'+(l>10?l+' min late':l<-10?(-l)+' min early':'on time')+'</small>':'Done'):sk?'Skipped':'Not done'}</span></li>`}).join('')}
 const A={};for(let i=0;i<14;i++){const s=addD(t,-i),dd=dayOf(s);if(!dd)continue;const dt=get('dt:'+s,{});tasks(dd,s).forEach(x=>{if(dt[x[1]]!=null)(A[x[1]]=A[x[1]]||{n:x[2],v:[]}).v.push(dt[x[1]]-tmin(x))})}
 const P=Object.values(A).map(a=>({n:a.n,a:Math.round(a.v.reduce((q,z)=>q+z,0)/a.v.length),c:a.v.length})).sort((x,y)=>y.a-x.a).slice(0,5);
 const sn=nights(14).find(x=>x.d==ld);
 return`<div class="sec"><h2>Last 5 weeks</h2><div class="card pad"><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px">${c.join('')}</div><p class="note">Brighter means more tasks done. Tap a day.</p></div></div>
<div class="sec"><h2>${fmt(ld,{weekday:'long',day:'numeric',month:'short'})}</h2><ul class="card">${rows||'<li class="pad">No plan on this day.</li>'}</ul>
<div class="card pad" style="margin-top:10px"><small>Protein ${prot(ld)} g. Meditation ${get('med:'+ld,0)} min. Water ${get('wtr:'+ld,0)} glasses. ${sn?'Slept '+sn.h.toFixed(1)+' h ('+tm(sn.b)+' to '+tm(sn.w)+').':'No sleep logged.'}</small></div></div>
<div class="sec"><h2>Where you run late</h2><div class="card pad">${P.length?P.map(p=>`<div class="row" style="margin:6px 0"><span>${E(p.n)}</span><small>${p.a>10?p.a+' min late':p.a<-10?(-p.a)+' min early':'on time'} (${p.c} days)</small></div>`).join(''):'<p class="note">Appears after a few days of ticking tasks.</p>'}</div></div>`}
function vSleep(){const sp=SP(),I=sleepInfo(),L=get('sleep',[]),open=L.length&&!L[L.length-1].w,bm=m2(sp.bed),c5=hh(bm+15+450),c6=hh(bm+15+540);
 const rows=I?I.N.map(x=>`<li class="pad"><div class="row"><b>${fmt(x.d,{weekday:'short',day:'numeric'})}</b><span>${x.h.toFixed(1)} h</span></div><small>${tm(x.b)} to ${tm(x.w)}. ${x.s}.${x.m&&x.a?` Phone ${tm(x.a.b)} to ${tm(x.a.w)}. You ${tm(x.m.b)} to ${tm(x.m.w)}.`:''}</small></li>`).join(''):'<li class="pad">No nights yet.</li>';
 return`<div class="card pad"><div class="row"><div><small>Sleep score, 7 nights</small><div style="font-size:2.2rem;font-weight:700">${I?I.score:'--'}</div></div><div style="text-align:right"><small>Average</small><div style="font-size:1.4rem;font-weight:700">${I?I.avg.toFixed(1)+' h':'--'}</div></div></div></div>
<div class="sec"><h2>Right now</h2><button class="cta" data-x="${open?'wakeb':'bedb'}">${open?'I woke up':'Going to bed'}</button></div>
<div class="sec"><h2>Advice</h2><div class="card pad">${advice(I).map(a=>`<p class="txt">${E(a)}</p>`).join('')}</div></div>
<div class="sec"><h2>Your plan</h2><div class="card pad"><div class="row"><span>Bedtime</span><input type="time" data-x="spb" value="${sp.bed}"></div><div class="row" style="margin-top:10px"><span>Wake up</span><input type="time" data-x="spw" value="${sp.wake}"></div><p class="note">That is ${(((m2(sp.wake)-m2(sp.bed)+1440)%1440)/60).toFixed(1)} h. You get a wind down alert 30 min before, a bed check, and a wake check where you answer Yes or Not yet.</p></div></div>
<div class="sec"><h2>Sleep cycles</h2><div class="card pad"><p class="txt">Asleep at ${hm(sp.bed)} plus about 15 min to drop off. Wake at ${hm(c5)} for 5 cycles (7.5 h) or ${hm(c6)} for 6 cycles (9 h). Waking at the end of a 90 min cycle feels easier.</p></div></div>
<div class="sec"><h2>Phone vs your taps</h2><ul class="card">${rows}</ul><p class="note">Phone means the screen stayed off for 2.5 h or more at night. It is the same signal Digital Wellbeing uses. When both agree I average them. When they differ I trust your taps.</p></div>`}
function vDiet(){const t=TODAY(),o=get('diet:'+t,{}),p=prot(t),g=tg();
 return`<div class="card pad"><div class="row"><div><small>Protein today</small><div style="font-size:2.2rem;font-weight:700">${p}<span style="font-size:1rem"> / ${g} g</span></div></div><div style="text-align:right"><small>Weight, kg</small><br><input type="number" data-x="wtkg" value="${get('wtkg',60)}" style="width:76px"></div></div>${bar('Protein',p/g,pc(p/g)+'%')}<p class="note">Target is 1.2 g per kg. Values are approximate.</p></div>
<div class="sec"><h2>Tap what you ate</h2><ul class="card">${FOODS.map(f=>`<li class="pad row"><span>${f[1]}<br><small>${f[2]} g protein. ${f[3]}</small></span><span style="display:flex;gap:10px;align-items:center"><button class="mini quiet" data-x="fd" data-f="${f[0]}" data-n="-1">-</button><b>${o[f[0]]||0}</b><button class="mini" data-x="fd" data-f="${f[0]}" data-n="1">+</button></span></li>`).join('')}</ul></div>
<div class="sec"><h2>Diet chart</h2><ul class="card">${CHART.map(c=>`<li class="pad"><div class="row"><b>${c[0]}</b><small>${c[2]}</small></div><small>${c[1]}</small></li>`).join('')}</ul><p class="note">Pick one option per meal. An example day lands near 80 g.</p></div>
<div class="sec"><h2>Good combos</h2><ul class="card">${COMBOS.map(c=>`<li class="pad"><div class="row"><b>${c[0]}</b><small>${c[2]}</small></div><small>${c[1]}</small></li>`).join('')}</ul></div>
<div class="sec"><h2>Hair nutrients</h2><ul class="card">${NUTR.map(c=>`<li class="pad"><b>${c[0]}</b><br><small>${c[1]}</small></li>`).join('')}</ul><p class="note">Take supplements only after a blood test and your doctor's advice.</p></div>`}
function vMed(){const t=TODAY(),td=get('med:'+t,0);let w=0,days=0;for(let i=0;i<7;i++){const m=get('med:'+addD(t,-i),0);w+=m;if(m)days++}
 const run=mt?`<div style="text-align:center;padding:12px 0"><div id="mtl" style="font-size:3.4rem;font-weight:700">--:--</div><p class="note">Breathe in for 4, hold 4, out for 4, hold 4. Keep the app open.</p><button class="ghost" data-x="mstop">Stop</button></div>`
 :`<div class="opts">${[5,10,15,20].map(m=>`<button class="op" data-x="md" data-m="${m}">${m} min</button>`).join('')}</div>`;
 return`<div class="card pad"><div class="row"><div><small>Today</small><div style="font-size:2rem;font-weight:700">${td} min</div></div><div style="text-align:right"><small>Last 7 days</small><div style="font-size:1.3rem;font-weight:700">${w} min, ${days} days</div></div></div></div>
<div class="sec"><h2>Start a session</h2><div class="card pad">${run}</div></div>
<div class="sec"><h2>How much</h2><div class="card pad"><p class="txt">10 to 20 minutes a day is enough. Start with 5 if new. Daily beats long.</p><p class="txt">Best times: 5 to 10 min after waking, and 10 min before bed. The evening one helps you fall asleep faster.</p><p class="txt">Simple methods: box breathing (4 4 4 4), a body scan from head to toe, or counting breaths to 10 and restarting.</p></div></div>`}
function vHealth(){const t=TODAY(),H=get('hl:'+t,{}),w=get('wtr:'+t,0),g=wGoal();
 return`<div class="card pad"><div class="row"><div><small>Water today (250 ml glasses)</small><div style="font-size:2rem;font-weight:700">${w}<span style="font-size:1rem"> / ${g}</span></div></div><span style="display:flex;gap:10px"><button class="mini quiet" data-x="wt" data-n="-1">-</button><button class="mini" data-x="wt" data-n="1">+</button></span></div>${bar('Water',w/g,pc(w/g)+'%')}</div>
<div class="sec"><h2>Daily habits</h2><ul class="card">${HAB.map(h=>`<li><button class="lr" data-x="hb" data-h="${h[0]}"><b>${h[1]}</b><i>${H[h[0]]?'Done':'Tap'}</i></button></li>`).join('')}</ul></div>
<div class="sec"><h2>Ask your doctor about</h2><div class="card pad"><p class="txt">A blood test for ferritin (iron stores), vitamin D, vitamin B12, thyroid (TSH) and zinc. These are the usual hidden causes of shedding. Do it once, then again after 3 months.</p><p class="txt">Also see a doctor if shedding is sudden and heavy, patches appear, or the scalp is painful.</p></div></div>
<div class="sec"><h2>Weekly</h2><div class="card pad"><p class="txt">Weigh once a week, same morning, and update your weight in Diet so the protein and water targets stay right.</p></div></div>`}
function vLife(){const B={home:vHome,log:vLog,sleep:vSleep,diet:vDiet,med:vMed,health:vHealth}[lp]();
 return`<div class="hd"><h1>Life</h1><p>Sleep, food, mind and health in one place</p></div><div class="sheet"><div class="opts" style="margin:0 0 6px">${PG.map(([k,n])=>`<button class="op${lp==k?' on':''}" data-x="pg" data-v="${k}">${n}</button>`).join('')}</div>${B}</div>`}
window.XV={life:vLife};

/* ---------- EVENTS ---------- */
document.addEventListener('click',e=>{const a=e.target.closest('[data-x]');if(!a||a.tagName=='INPUT')return;const x=a.dataset.x,t=TODAY();
 if(x=='pg')lp=a.dataset.v;
 if(x=='lday')ld=a.dataset.d;
 if(x=='fd'){const k='diet:'+t,o=get(k,{}),f=a.dataset.f;o[f]=Math.max(0,(o[f]||0)+ +a.dataset.n);set(k,o)}
 if(x=='md')medStart(+a.dataset.m);
 if(x=='mstop')medStop();
 if(x=='wt'){const k='wtr:'+t;set(k,Math.max(0,get(k,0)+ +a.dataset.n))}
 if(x=='hb'){const k='hl:'+t,o=get(k,{});o[a.dataset.h]=!o[a.dataset.h];set(k,o)}
 if(x=='bedb')bedNow();
 if(x=='wakeb')wake();
 if(x=='perm'&&LN)LN.requestPermissions().then(stat).then(()=>{sched();render()});
 if(x=='exact'&&LN)LN.changeExactNotificationSetting().then(stat).then(()=>{sched();render()});
 if(x=='usage'&&SLG)SLG.openSettings();
 render()});
document.addEventListener('change',e=>{const a=e.target.closest('[data-x]');if(!a)return;const x=a.dataset.x;
 if(x=='wtkg'&&+a.value>20)set('wtkg',+a.value);
 if(x=='spb'||x=='spw'){const s=SP();s[x=='spb'?'bed':'wake']=a.value;set('sp',s);sched()}
 render()});
let st;document.addEventListener('click',()=>{clearTimeout(st);st=setTimeout(sched,1200)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)stat().then(()=>{sched();render()})});

/* nav button */
const nb=document.createElement('button');nb.dataset.t='life';
nb.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>Life';
$('#tabs').appendChild(nb);
init();
})();
