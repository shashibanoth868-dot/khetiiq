const C='khetiiq-v3';const ASSETS=['./','index.html','style.css?v=3','script.js?v=3','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(u.pathname.startsWith('/api/')||u.hostname.includes('open-meteo')||u.hostname.includes('bigdatacloud')||u.hostname.includes('isric')||u.hostname.includes('data.gov.in'))return; // live data: network only, never stale
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const c=res.clone();caches.open(C).then(x=>x.put(e.request,c));return res}).catch(()=>caches.match('index.html'))))});
