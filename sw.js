const CACHE='karta-semji-v5';
const SHELL=['./index.html','./style.css','./core.js','./social.js','./atlas.js','./app.js','./family.json','./archive.json','./world.json','./fonts/ui-serif.woff2','./fonts/ui-serif-it.woff2','./fonts/ui-sans.woff2','./mir.html','./i18n.js','./world.js','./geo.js','./three.module.min.js','./manifest.webmanifest',
 './icon-192.png','./icon-512.png','./apple-touch-icon.png',
 ...['svadba','ilya','brak','metrika','feiga','vera','kartochka','prikaz','anketa',...Array.from({length:20},(x,k)=>'ph'+String(k+1).padStart(2,'0'))].map(n=>`./img/${n}.webp`)];
self.addEventListener('install',e=>{self.skipWaiting();
 e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(SHELL.map(u=>c.add(u)))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
/* Сначала сеть, копия из кэша — только когда связи нет: иначе новая версия сайта до людей не доходит. */
self.addEventListener('fetch',e=>{const r=e.request;
 if(r.method!=='GET'||new URL(r.url).origin!==location.origin||r.headers.has('range')||/\.mp4$/.test(new URL(r.url).pathname))return;
 e.respondWith(fetch(r).then(res=>{
  if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy)).catch(()=>{})}return res})
  .catch(()=>caches.match(r,{ignoreSearch:true}).then(hit=>hit||(r.mode==='navigate'?caches.match('./index.html'):Response.error()))))});
