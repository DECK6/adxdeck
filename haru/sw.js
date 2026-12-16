const scope=new URL(self.registration.scope).pathname;
const offline=scope+'offline.html';
const CACHE='haru-offline-v3';
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(c=>c.add(offline)));self.skipWaiting();});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();await Promise.all(keys.filter(key=>key.startsWith('haru-offline-')&&key!==CACHE).map(key=>caches.delete(key)));await self.clients.claim();
})()));
// Only a public connection guide is cached. Never intercept API requests or writes.
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||request.mode!=='navigate'||url.origin!==self.location.origin||!url.pathname.startsWith(scope)||url.pathname.startsWith(scope+'api/'))return;
 event.respondWith((async()=>{
  try{const response=await fetch(request);if(response.status<500)return response;}catch{}
  return await caches.match(offline)||new Response('연결을 확인한 뒤 다시 열어 주세요.',{status:503,headers:{'content-type':'text/plain; charset=utf-8'}});
 })());
});
