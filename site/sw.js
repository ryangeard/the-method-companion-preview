// App files only. Never put account data, scores, scanned pages or PDFs into Cache Storage.
const name='method-companion-20261227-3';
const files=['./','./index.html','./preview.html','./app.js','./classes.js','./common.js','./sheets.js','./tools.js','./fitness.js','./hhd.js','./qr.js','./brand.svg','./anton.ttf','./geist.ttf','./geist-bold.ttf','./pe.webp','./hhd.webp','./method-m-icon.svg','./companion.webmanifest','./apple-touch-icon.png'];
const urls=new Set(files.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(name);
 await store.addAll(files.map(path=>new Request(path,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const old of await caches.keys())if(old.startsWith('method-companion-')&&old!==name)await caches.delete(old);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const r=event.request;
 if(r.method!=='GET'||!urls.has(r.url)||r.headers.has('Authorization'))return;
 event.respondWith((async()=>{
   if(r.mode==='navigate'){try{const live=await fetch(r);if(live.ok)return live}catch{}}
   try{const response=await (await caches.open(name)).match(r);if(response)return response}catch{}
   return fetch(r)
 })());
});
