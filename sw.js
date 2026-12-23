/* Our Family History service worker 2026-12-23 */
const CACHE='family-history-v1-20261223';
const CORE=['./','./index.html','./military.html','./immigration.html','./manifest.webmanifest',
 './icons/icon.svg','./icons/icon-maskable.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const req=e.request; if(req.method!=='GET')return;
 const url=new URL(req.url); if(url.origin!==location.origin)return;
 const isPage=req.mode==='navigate'||/\.html$/.test(url.pathname)||url.pathname.endsWith('/');
 if(isPage){ /* network-first so family always gets freshest, cache = offline */
   e.respondWith(fetch(req).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));return r})
     .catch(()=>caches.match(req).then(m=>m||caches.match('./index.html'))));
 } else { /* cache-first static, refresh in background */
   e.respondWith(caches.match(req).then(m=>{const net=fetch(req).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));return r}).catch(()=>m);return m||net}));
 }
});
