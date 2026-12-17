// Bewaart alleen de app zelf. Boeken en notities staan in de opslag van het apparaat.
const V='kniebord-26',CDN='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const LIB=['pdf.min.js','pdf.worker.min.js'],APP=['./','manifest.webmanifest','icon.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(V);await c.addAll(APP.map(u=>new Request(u,{cache:'reload'})));
  for(const f of LIB){const r=await fetch(CDN+f);if(!r.ok)throw Error(f);await c.put('lib/'+f,new Response(await r.blob(),{headers:{'Content-Type':'text/javascript'}}))}
  await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('kniebord-')&&k!==V)await caches.delete(k);
  await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const key=e.request.mode==='navigate'?'./':e.request;
  e.respondWith((async()=>{
    const c=await caches.open(V),hit=await c.match(key);
    const net=()=>fetch(key==='./'?new Request('./',{cache:'no-cache'}):e.request).then(r=>{if(r.ok)c.put(key,r.clone());return r});
    if(!hit)return net();
    if(key==='./')e.waitUntil(net().catch(()=>{}));
    return hit})())});
