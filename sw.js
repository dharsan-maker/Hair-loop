const C='hair-loop-v24';
const ASSETS=[
  './','index.html','style.css','ui.css','yushi-noimg.css','hl-ui.js','content.js','app.js','extra.js',
  'pro.js','custom.js','coach.js','report.js','exercise-skin.js','yushi.js',
  'supabase.js','supabase-config.js','cloud.js','account.js','gate.js','manifest.json',
  'icon.png','icon-192.png','icon-512.png','icon-maskable-512.png','favicon.png'
];
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c=>Promise.all(ASSETS.map(a=>c.add(a).catch(()=>{})))));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.protocol!=='http:'&&u.protocol!=='https:')return;
  e.respondWith(caches.match(e.request).then(cached=>{
    const net=fetch(e.request).then(r=>{
      if(r&&r.ok&&u.origin===location.origin){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}
      return r;
    }).catch(()=>cached);
    return cached||net;
  }));
});
