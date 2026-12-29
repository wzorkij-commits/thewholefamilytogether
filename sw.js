const CACHE='karta-semji-v3';
const SHELL=['./index.html','./i18n.js','./world.js','./geo.js','./three.module.min.js','./manifest.webmanifest',
 './icon-192.png','./icon-512.png','./apple-touch-icon.png',
 './ph01.jpg','./ph02.jpg','./ph03.jpg','./ph04.jpg','./ph05.jpg','./ph06.jpg','./ph07.jpg','./ph08.jpg','./ph09.jpg','./ph10.jpg','./ph11.jpg','./ph12.jpg','./ph13.jpg','./ph14.jpg','./ph15.jpg','./ph16.jpg','./ph17.jpg','./ph18.jpg','./ph19.jpg','./ph20.jpg','./svadba.jpg','./feiga.jpg','./ilya.jpg','./vera.jpg','./anketa.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();
 e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(SHELL.map(u=>c.add(u)))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;
 if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{
  const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy).catch(()=>{}));return res})
  .catch(()=>caches.match('./index.html'))))});
