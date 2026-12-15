/* Hair Loop Pro: AI meal log (photo + text), consistency reports, PDF export. */
(()=>{try{
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const q=s=>document.querySelector(s);
const SL=[['bf','Breakfast'],['mid','Mid-morning'],['lu','Lunch'],['eve','Evening snack'],['din','Dinner']];
const SLN=Object.fromEntries(SL);
const goalP=()=>Math.round(get('wtkg',60)*1.2);
const autoSlot=()=>{const m=new Date().getHours()*60+new Date().getMinutes();return m<630?'bf':m<720?'mid':m<930?'lu':m<1110?'eve':'din'};
const clock=t=>new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
const r1=n=>Math.round((+n||0)*10)/10;
let draft={t:'',img:null,th:null,slot:'auto'},busy=false,status='',rep={n:7,msg:''};

/* ---------- local Indian food estimator (used when no API key) ---------- */
const FD=[ // keyword regex, name, kcal, protein, carbs, fat  (per unit)
['chicken biryani|biryani','Biryani, 1 cup',290,15,38,9],['chicken 65','Chicken 65, 100 g',250,20,10,15],['chicken curry|chicken gravy|chicken','Chicken curry, 100 g',150,16,4,8],
['fish curry|fish fry|fish','Fish, 100 g',140,16,3,7],['omelette|omelet','Omelette, 2 egg',154,10,1,12],['egg|eggs|muttai','Egg, 1',78,6,.6,5],
['paneer','Paneer, 100 g',265,18,3,20],['idli|idly','Idli, 1',39,2,8,.2],['dosa|dosai','Dosa, 1',133,3,25,2.5],['vada|vadai','Vada, 1',130,4,12,8],
['pongal','Pongal, 1 bowl',200,5,30,6],['upma','Upma, 1 plate',220,5,35,7],['poha','Poha, 1 plate',250,5,45,6],['paratha|parotta|porotta','Paratha, 1',260,6,36,10],
['chapati|chapathi|roti|phulka','Roti, 1',100,3,18,2.5],['puri|poori','Puri, 1',100,2,12,5],['idiyappam|string hopper','Idiyappam, 1',60,1.5,13,.3],
['sambar|sambhar','Sambar, 1 bowl',80,4,11,2],['chutney','Chutney, 2 tbsp',40,1,3,3],['rajma','Rajma, 1 bowl',210,12,35,1],['chana|chickpea|kondakadalai','Chana, 1 bowl',210,11,35,3],
['sprouts','Sprouts, 1 bowl',120,9,20,1],['dal|dhal|paruppu','Dal, 1 bowl',150,9,22,3],['rice|sadam|saadam','Rice, 1 cup cooked',205,4,45,.4],
['curd|yogurt|yoghurt|thayir','Curd, 1 bowl',98,5,7,5],['milk','Milk, 1 glass',150,8,12,8],['oats','Oats, 1 bowl',150,5,27,3],['banana','Banana, 1',105,1.3,27,.4],
['peanuts|groundnut','Peanuts, handful',170,7,5,14],['almonds?','Almonds, 10',70,2.5,2.5,6],['sabzi|poriyal|curry|kootu','Vegetable side, 1 bowl',110,3,12,5],
['tea|chai','Tea, 1 cup',40,1,6,1.5],['coffee','Coffee, 1 cup',40,1,5,1.5],['sattu','Sattu drink, 1 glass',150,8,24,3]];
function localAnalyse(text){
 let t=' '+text.toLowerCase()+' ',items=[],tot={kcal:0,p:0,c:0,f:0};
 FD.forEach(([kw,name,k,p,c,f])=>{const re=new RegExp('(?:(\\d+(?:\\.\\d+)?)\\s*(?:x|pcs?|nos?|numbers?)?\\s*)?\\b('+kw+')\\b','i'),m=t.match(re);if(!m)return;
  const n=m[1]?Math.min(+m[1],20):1;t=t.replace(m[0],' ');
  items.push({n:name,qty:n,kcal:Math.round(k*n),p:r1(p*n),c:r1(c*n),f:r1(f*n)});tot.kcal+=k*n;tot.p+=p*n;tot.c+=c*n;tot.f+=f*n});
 if(!items.length)return null;
 return{items,kcal:Math.round(tot.kcal),p:r1(tot.p),c:r1(tot.c),f:r1(tot.f),fib:0,note:'Offline estimate from typed names. Add an API key in Me for photo analysis and better portions.'};
}

/* ---------- AI analysis (photo and/or text) via Anthropic API ---------- */
async function aiAnalyse(text,img){
 const key=get('akey','');
 const sys='You are a registered dietitian for Indian home food and South Indian meals. Estimate realistic household portions. Reply with ONLY one JSON object, no markdown: {"meal":"bf|mid|lu|eve|din","name":"short meal name","items":[{"n":"item","qty":"portion","kcal":0,"p":0,"c":0,"f":0}],"kcal":0,"p":0,"c":0,"f":0,"fib":0,"note":"one short sentence on how this meal helps or hurts hair growth"}. p,c,f,fib are grams.';
 const content=[];
 if(img)content.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:img}});
 content.push({type:'text',text:'Local time now: '+clock(Date.now())+'. '+(text?'The person says they ate: '+text:'Identify the food in the photo.')+' Give the totals for the whole meal.'});
 const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-sonnet-4-6',max_tokens:1000,system:sys,messages:[{role:'user',content}]})});
 const j=await r.json();
 if(!r.ok)throw new Error((j&&j.error&&j.error.message)||('HTTP '+r.status));
 const raw=(j.content||[]).map(x=>x.text||'').join('').replace(/```json|```/g,'').trim();
 const o=JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1));
 o.items=(o.items||[]).map(i=>({n:String(i.n||'Item'),qty:i.qty,kcal:Math.round(+i.kcal||0),p:r1(i.p),c:r1(i.c),f:r1(i.f)}));
 return{items:o.items,kcal:Math.round(+o.kcal||0),p:r1(o.p),c:r1(o.c),f:r1(o.f),fib:r1(o.fib),note:o.note||'',name:o.name||'',slot:o.meal};
}

/* ---------- image helpers ---------- */
function readImage(file){return new Promise((res,rej)=>{const fr=new FileReader();fr.onerror=()=>rej(new Error('Could not read photo'));fr.onload=()=>{const im=new Image();im.onerror=()=>rej(new Error('Not an image'));im.onload=()=>{
 const sc=(w)=>{const k=Math.min(1,w/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',w>200?.8:.55)};
 res({full:sc(1024).split(',')[1],th:sc(120)})};im.src=fr.result};fr.readAsDataURL(file)})}

/* ---------- meal log UI (updates only its own card) ---------- */
function mealCard(){
 const t=TODAY(),L=get('mlog:'+t,[]),key=!!get('akey',''),g=goalP();
 const T=L.reduce((a,m)=>({p:a.p+(+m.p||0),c:a.c+(+m.c||0),f:a.f+(+m.f||0),k:a.k+(+m.kcal||0)}),{p:0,c:0,f:0,k:0});
 const list=L.slice().sort((a,b)=>a.t-b.t).map(m=>`<details class="mrow" style="padding:10px 0;border-top:1px solid var(--line)"><summary style="list-style:none;display:flex;gap:10px;align-items:center;cursor:pointer">${m.th?`<img src="${m.th}" alt="" style="width:40px;height:40px;border-radius:10px;object-fit:cover">`:''}<span style="flex:1"><b>${esc(SLN[m.slot]||'Meal')}</b> <small>${clock(m.t)}</small><br><small>${esc(m.name||'')}</small></span><span style="text-align:right"><b>${r1(m.p)} g</b><br><small>protein</small></span></summary><div style="margin-top:8px;padding-top:8px"><small>${(m.items||[]).map(i=>esc(i.n)+(i.qty?' ('+esc(i.qty)+')':'')+': '+i.kcal+' kcal, P '+i.p+' C '+i.c+' F '+i.f).join('<br>')}</small><p class="note">Total: ${m.kcal} kcal, protein ${r1(m.p)} g, carbs ${r1(m.c)} g, fat ${r1(m.f)} g${m.fib?', fibre '+r1(m.fib)+' g':''}.<br>${esc(m.note||'')}</p><button class="mini quiet" data-p="rm" data-id="${m.id}">Remove</button></div></details>`).join('');
 return `<div class="card pad" id="mlog"><div class="row"><b>Log a meal</b><small>${key?'AI photo analysis on':'Offline mode'}</small></div>
 <textarea id="mtx" rows="2" placeholder="What did you eat? e.g. 3 idli, sambar, 1 egg" style="width:100%;margin-top:8px">${esc(draft.t)}</textarea>
 <div class="row" style="gap:8px;margin-top:8px"><label class="mini" style="cursor:pointer">Photo<input id="mph" type="file" accept="image/*" capture="environment" hidden></label>
 <select id="msl"><option value="auto">Auto meal</option>${SL.map(([k,n])=>`<option value="${k}"${draft.slot==k?' selected':''}>${n}</option>`).join('')}</select></div>
 <div id="mpv" style="margin-top:8px">${draft.th?`<img src="${draft.th}" alt="" style="width:72px;height:72px;border-radius:14px;object-fit:cover"> <button class="mini quiet" data-p="clr">Remove photo</button>`:''}</div>
 <button class="cta" data-p="an" style="margin-top:10px">Analyse and save</button><small id="mst" class="note">${esc(status)}</small>
 ${L.length?`<div style="margin-top:12px"><div class="row"><span>Protein</span><b>${r1(T.p)} / ${g} g</b></div><div class="bar2" style="margin:6px 0"><i style="width:${Math.min(100,Math.round(T.p/g*100))}%"></i></div><small>Carbs ${r1(T.c)} g, fat ${r1(T.f)} g, ${Math.round(T.k)} kcal from logged meals</small>${list}</div>`:''}</div>`;
}
function setStatus(s){status=s;const e=q('#mst');if(e)e.textContent=s}
function refreshMeal(){const c=q('#mlog');if(c)c.outerHTML=mealCard();if(window.render&&q('#app')){/* protein ring is in the card above */const ring=q('#app .sheet .card.pad');}}
async function doAnalyse(){
 if(busy)return;const text=draft.t.trim();if(!text&&!draft.img){setStatus('Type what you ate or add a photo.');return}
 busy=true;setStatus('Analysing...');const b=q('[data-p="an"]');if(b)b.disabled=true;
 try{
  let r=null,src='local';
  if(get('akey','')){try{r=await aiAnalyse(text,draft.img);src='ai'}catch(e){setStatus('AI failed: '+String(e.message||e).slice(0,90)+(text?'. Using offline estimate.':''));if(!text)throw e}}
  if(!r){r=localAnalyse(text);if(!r){setStatus('I could not recognise that. Try simple names like idli, dosa, dal, rice, or add an API key for photos.');return}}
  const slot=draft.slot!='auto'?draft.slot:(SLN[r.slot]?r.slot:autoSlot());
  const k='mlog:'+TODAY(),L=get(k,[]);
  L.push({id:Date.now().toString(36),t:Date.now(),slot,name:r.name||(r.items||[]).map(i=>i.n.split(',')[0]).slice(0,3).join(', '),items:r.items,kcal:r.kcal,p:r.p,c:r.c,f:r.f,fib:r.fib,note:r.note,th:draft.th||null,src});
  set(k,L);draft={t:'',img:null,th:null,slot:'auto'};status='Saved to '+SLN[slot]+'.';
  if(window.render)window.render();else refreshMeal();
 }catch(e){setStatus('Could not analyse: '+String(e.message||e).slice(0,100))}
 finally{busy=false;const b2=q('[data-p="an"]');if(b2)b2.disabled=false}
}

/* ---------- consistency report ---------- */
function stats(n){
 const t=TODAY(),st=get('start',null),days=[];if(!st)return null;
 const N=window.XD?XD.nights(60):[],sm={};N.forEach(x=>{sm[x.d]=x.h});
 for(let i=n;i>=1;i--){const s=addD(t,-i);if(diff(s,st)<0)continue;const d=dayOf(s);if(!d)continue;
  const T=tasks(d,s),D=get('done:'+s,[]),K=get('skip:'+s,[]),dn=T.filter(x=>D.includes(x[1])),ms=T.filter(x=>!D.includes(x[1]));
  days.push({s,total:T.length,done:dn.length,c:T.length?dn.length/T.length:0,missed:ms,skipped:K.length,prot:XD.prot(s),sl:sm[s]||null})}
 if(!days.length)return null;
 const cons=days.filter(x=>x.c>=.7).length,avg=days.reduce((a,x)=>a+x.c,0)/days.length;
 const mc={};days.forEach(x=>x.missed.forEach(m=>{mc[m[2]]=(mc[m[2]]||0)+1}));
 const top=Object.entries(mc).sort((a,b)=>b[1]-a[1]).slice(0,5);
 let best=0,run=0;days.forEach(x=>{if(x.c>=.7){run++;best=Math.max(best,run)}else run=0});
 const pd=days.filter(x=>x.prot>0),sd=days.filter(x=>x.sl);
 return{days,cons,inc:days.length-cons,avg,top,best,streak:streak(),
  prot:pd.length?pd.reduce((a,x)=>a+x.prot,0)/pd.length:null,sleep:sd.length?sd.reduce((a,x)=>a+x.sl,0)/sd.length:null,sleepN:sd.length,protN:pd.length};
}
function insight(S){const a=[];
 if(S.avg>=.85)a.push('Excellent consistency. Hair needs months of steady routine, and you are giving it that.');
 else if(S.avg>=.7)a.push('Good consistency. A few misses are normal. Protect the evening routine to push this higher.');
 else a.push('Consistency is below 70%. Pick the 3 tasks that matter most (oil or keto wash, serum, protein) and do only those on busy days.');
 if(S.top.length)a.push('Most missed: '+S.top.slice(0,3).map(x=>x[0]+' ('+x[1]+'x)').join(', ')+'. Set a fixed time for these.');
 if(S.sleep!=null&&S.sleep<7)a.push('Average sleep is '+S.sleep.toFixed(1)+' h. Aim for 7.5 h, shedding rises with short sleep.');
 if(S.prot!=null&&S.prot<goalP()*.8)a.push('Protein averages '+Math.round(S.prot)+' g against a goal of '+goalP()+' g. Add dal, eggs, curd or soya.');
 return a}
function reportCard(){
 const S=stats(rep.n),bt=(k,n)=>`<button class="op${rep.n==k?' on':''}" data-p="rn" data-n="${k}">${n}</button>`;
 let h=`<div class="sec" id="mrep"><h2>Reports</h2><div class="card pad"><div class="opts" style="margin:0 0 8px">${bt(7,'Last 7 days')}${bt(30,'Last 30 days')}</div>`;
 if(!S)h+=`<p class="note">Start your plan and finish a day to see a report.</p>`;
 else h+=`<div class="row"><div><small>Consistent days</small><div style="font-size:1.8rem;font-weight:700">${S.cons}<span style="font-size:1rem"> / ${S.days.length}</span></div></div><div style="text-align:right"><small>Not consistent</small><div style="font-size:1.8rem;font-weight:700">${S.inc}</div></div></div>
 <div style="display:flex;gap:3px;align-items:flex-end;height:54px;margin:10px 0">${S.days.map(x=>`<i title="${x.s}" style="flex:1;height:${Math.max(6,Math.round(x.c*100))}%;border-radius:4px;background:${x.c>=.7?'var(--ok)':'var(--line)'}"></i>`).join('')}</div>
 <small>Average completion ${Math.round(S.avg*100)}%. Best run ${S.best} days. Current streak ${S.streak}.${S.prot!=null?' Protein avg '+Math.round(S.prot)+' g.':''}${S.sleep!=null?' Sleep avg '+S.sleep.toFixed(1)+' h.':''}</small>
 ${insight(S).map(x=>`<p class="note">${esc(x)}</p>`).join('')}
 <button class="cta" data-p="pdf" style="margin-top:8px">Download full report (PDF)</button><small class="note" style="display:block;margin-top:8px">Score, comparison, habit analysis, coach advice, routine, products and a day by day log.</small>`;
 return h+`<small id="mrm" class="note">${esc(rep.msg)}</small></div></div>`;
}
function keyCard(){const k=get('akey','');
 return `<div class="sec" id="mkey"><details class="card pad"><summary style="font-weight:700;cursor:pointer">Advanced: meal photo analysis</summary><p class="note" style="margin-top:10px">Photo meal scanning uses your own Anthropic API key. It is stored only on this phone and sent only to Anthropic.</p><input id="mkin" type="password" placeholder="${k?'Key saved (tap to replace)':'sk-ant-...'}" style="width:100%" autocomplete="off"><div class="row" style="gap:8px;margin-top:8px"><button class="cta" data-p="ksave">Save key</button>${k?'<button class="mini quiet" data-p="kdel">Remove</button>':''}</div><small id="mks" class="note"></small></details></div>`}

/* ---------- PDF writer (text, bars, no libraries) ---------- */
function mkPdf(items){
 const W=595,H=842,M=48,pages=[];let cur=[],y=H-M;
 const E=s=>String(s).replace(/[^\x20-\x7E]/g,'?').replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)');
 const np=()=>{pages.push(cur.join('\n'));cur=[];y=H-M};
 const need=h=>{if(y-h<M)np()};
 const txt=(s,x,size,bold,col)=>cur.push(`BT /${bold?'F2':'F1'} ${size} Tf ${col||'0.1 0.1 0.15'} rg ${x} ${y} Td (${E(s)}) Tj ET`);
 items.forEach(it=>{
  if(it.k=='sp'){y-=it.v||8;return}
  if(it.k=='bar'){need(20);txt(it.t,M,9,0);cur.push(`0.9 0.9 0.93 rg ${M+150} ${y-2} 300 9 re f`);cur.push(`${it.c||'0.35 0.55 0.9'} rg ${M+150} ${y-2} ${Math.max(1,300*Math.max(0,Math.min(1,it.v)))} 9 re f`);txt(it.r||'',M+458,9,0);y-=16;return}
  const size=it.k=='h1'?20:it.k=='h2'?13:10.5,bold=it.k!='p',lh=size*1.45,mx=Math.floor((W-2*M)/(size*.52));
  const words=String(it.t).split(' ');let line='';const out=[];words.forEach(w=>{if((line+' '+w).trim().length>mx){out.push(line);line=w}else line=(line+' '+w).trim()});out.push(line);
  if(it.k=='h2')y-=6;
  out.forEach(l=>{need(lh);y-=lh;txt(l,M,size,bold,it.k=='h1'?'0.3 0.2 0.6':null)})});
 pages.push(cur.join('\n'));
 const objs=[];const add=s=>{objs.push(s);return objs.length};
 add('<< /Type /Catalog /Pages 2 0 R >>');add('PLACEHOLDER');add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
 const kids=[];pages.forEach(c=>{const ci=objs.length+2,pi=add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${ci} 0 R >>`);kids.push(pi+' 0 R');add(`<< /Length ${c.length} >>\nstream\n${c}\nendstream`)});
 objs[1]=`<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${kids.length} >>`;
 let out='%PDF-1.4\n';const off=[];objs.forEach((o,i)=>{off.push(out.length);out+=`${i+1} 0 obj\n${o}\nendobj\n`});
 const xr=out.length;out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+off.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${objs.length+1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`;
 const u=new Uint8Array(out.length);for(let i=0;i<out.length;i++)u[i]=out.charCodeAt(i)&255;return u}
async function makeReport(){
 const S=stats(rep.n);if(!S){rep.msg='Nothing to report yet.';return}
 const goal=goalP(),it=[];
 it.push({k:'h1',t:'Hair Loop report'},{k:'p',t:(rep.n==7?'Weekly':'Monthly')+' report, '+S.days[0].s+' to '+S.days[S.days.length-1].s+'. Generated '+TODAY()+'.'},{k:'sp',v:6});
 it.push({k:'h2',t:'Summary'},{k:'p',t:`Consistent days (70% or more of tasks done): ${S.cons} of ${S.days.length}. Not consistent: ${S.inc}.`},{k:'p',t:`Average completion ${Math.round(S.avg*100)}%. Best run ${S.best} days. Current streak ${S.streak} days.`});
 if(S.prot!=null)it.push({k:'p',t:`Average protein ${Math.round(S.prot)} g per day against a goal of ${goal} g (${S.protN} days logged).`});
 if(S.sleep!=null)it.push({k:'p',t:`Average sleep ${S.sleep.toFixed(1)} h (${S.sleepN} nights tracked).`});
 it.push({k:'h2',t:'What to focus on'});insight(S).forEach(x=>it.push({k:'p',t:'- '+x}));
 if(S.top.length){it.push({k:'h2',t:'Most missed tasks'});S.top.forEach(x=>it.push({k:'p',t:`- ${x[0]}: missed ${x[1]} time${x[1]>1?'s':''}`}))}
 it.push({k:'h2',t:'Day by day (task completion)'});
 S.days.forEach(x=>it.push({k:'bar',t:fmt(x.s,{weekday:'short',day:'numeric',month:'short'}),v:x.c,r:`${x.done}/${x.total}`,c:x.c>=.7?'0.2 0.7 0.5':'0.85 0.45 0.4'}));
 it.push({k:'h2',t:'Protein and sleep by day'});
 S.days.forEach(x=>it.push({k:'p',t:`${fmt(x.s,{weekday:'short',day:'numeric',month:'short'})}: protein ${x.prot||'-'} g, sleep ${x.sl?x.sl.toFixed(1)+' h':'-'}${x.missed.length?', missed: '+x.missed.slice(0,4).map(m=>m[2]).join(', '):''}`}));
 it.push({k:'sp',v:10},{k:'p',t:'This report is a habit summary, not medical advice. See a dermatologist for diagnosis and treatment.'});
 const bytes=mkPdf(it),name='hair-loop-'+(rep.n==7?'weekly':'monthly')+'-'+TODAY()+'.pdf',blob=new Blob([bytes],{type:'application/pdf'});
 try{const f=new File([blob],name,{type:'application/pdf'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});rep.msg='Report ready.';return}}catch(e){if(e&&e.name=='AbortError'){rep.msg='';return}}
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);rep.msg='Download started. If nothing happens, open Hair Loop in Chrome to download the PDF.'}

/* ---------- inject cards after each render ---------- */
function inject(){
 const sh=q('#app .sheet');if(!sh)return;const tb=typeof tab!='undefined'?tab:'';
 if(tb=='diet'&&!q('#mlog')&&sh.children[0])sh.children[0].insertAdjacentHTML('afterend',mealCard());
 if(tb=='me'&&typeof mp!='undefined'&&!mp&&!q('#mrep')){sh.insertAdjacentHTML('beforeend',reportCard()+keyCard())}
}
const R0=window.render;window.render=function(){R0.apply(this,arguments);try{inject()}catch(e){console.error(e)}};
document.addEventListener('input',e=>{if(e.target.id=='mtx')draft.t=e.target.value});
document.addEventListener('change',async e=>{
 if(e.target.id=='msl'){draft.slot=e.target.value;return}
 if(e.target.id=='mph'&&e.target.files&&e.target.files[0]){setStatus('Preparing photo...');try{const r=await readImage(e.target.files[0]);draft.img=r.full;draft.th=r.th;setStatus('Photo added. Tap Analyse and save.');const c=q('#mlog');if(c){const tx=q('#mtx');if(tx)draft.t=tx.value;c.outerHTML=mealCard()}}catch(er){setStatus(String(er.message||er))}}
});
document.addEventListener('click',async e=>{const a=e.target.closest('[data-p]');if(!a)return;const p=a.dataset.p;
 if(p=='an')doAnalyse();
 if(p=='clr'){draft.img=null;draft.th=null;refreshMeal()}
 if(p=='rm'){const k='mlog:'+TODAY();set(k,get(k,[]).filter(m=>m.id!=a.dataset.id));if(window.render)window.render()}
 if(p=='rn'){rep.n=+a.dataset.n;rep.msg='';const c=q('#mrep');if(c)c.outerHTML=reportCard()}
 if(p=='pdf'){const m=q('#mrm');if(m)m.textContent='Building your report...';let r;try{r=await HLReport.download(rep.n)}catch(er){console.error(er);r={ok:false,msg:'Could not build the report. Please try again.'}}rep.msg=r.msg||'';if(window.HL&&r.msg)HL.toast(r.msg,r.ok?'ok':'err');const m2=q('#mrm');if(m2)m2.textContent=rep.msg}
 if(p=='ksave'){const v=(q('#mkin')||{}).value||'';const s=q('#mks');if(v.trim().length<20){if(s)s.textContent='That does not look like a valid key.';return}set('akey',v.trim());const c=q('#mkey');if(c)c.outerHTML=keyCard();const s2=q('#mks');if(s2)s2.textContent='Saved. Meal photos will use AI now.'}
 if(p=='kdel'){set('akey','');const c=q('#mkey');if(c)c.outerHTML=keyCard()}
});
if(window.render)inject();
}catch(e){console.error('pro.js',e);try{window.__xerr=(window.__xerr||'')+' [pro: '+(e&&e.message||e)+']'}catch(x){}}})();
