const CACHE='dealsfinder-v0.09';
const FILES=['./','index.html','manifest.json','favicon.ico','icons/apple-touch-icon.png','icons/android-192.png','icons/android-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return; // fremde Seiten (Bilder, Schriften) nicht anfassen
  // Immer zuerst frisch vom Server holen (am Browser-Zwischenspeicher vorbei), nur offline aus dem Speicher
  e.respondWith(fetch(new Request(r.url,{cache:'no-store',credentials:'same-origin'})).then(res=>{
    if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r.url.split('#')[0],c))}
    return res;
  }).catch(()=>caches.match(r.url.split('#')[0]).then(m=>m||caches.match('index.html'))));
});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('./'))});
