const CACHE='karta-semji-v7';
const SHELL=['./index.html','./i18n.js','./world.js','./geo.js','./three.module.min.js','./manifest.webmanifest',
 './icon-192.png','./icon-512.png','./apple-touch-icon.png',
 './ph01.jpg','./ph02.jpg','./ph03.jpg','./ph04.jpg','./ph05.jpg','./ph06.jpg','./ph07.jpg','./ph08.jpg','./ph09.jpg','./ph10.jpg','./ph11.jpg','./ph12.jpg','./ph13.jpg','./ph14.jpg','./ph15.jpg','./ph16.jpg','./ph17.jpg','./ph18.jpg','./ph19.jpg','./ph20.jpg','./svadba.jpg','./feiga.jpg','./ilya.jpg','./vera.jpg','./anketa.jpg','./brak1900.jpg','./metrika1901.jpg','./metrika1899.jpg','./kartochka1941.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();
 e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(SHELL.map(u=>c.add(u)))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
/* Сначала сеть, копия из кэша — только когда связи нет: иначе новая версия сайта до людей не доходит. */
self.addEventListener('fetch',e=>{const r=e.request;
 if(r.method!=='GET'||new URL(r.url).origin!==location.origin||r.headers.has('range')||/\.mp4$/.test(new URL(r.url).pathname))return;
 e.respondWith(fetch(r).then(res=>{
  if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy)).catch(()=>{})}return res})
  .catch(()=>caches.match(r,{ignoreSearch:true}).then(hit=>hit||(r.mode==='navigate'?caches.match('./index.html'):Response.error()))))});
