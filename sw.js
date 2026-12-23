/* Oei, ik kook!: app-schil offline beschikbaar. Gegevens komen uit Supabase of uit de laatst bewaarde kopie in de app. */
const V='oeikook-v6',SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','logo.svg','empty-baby.svg','empty-recepten.svg','empty-boodschappen.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  const sb=u.hostname.endsWith('.supabase.co'),photo=sb&&u.pathname.includes('/storage/v1/object/public/');
  if(sb&&!photo)return;                                   /* data en inloggen: altijd rechtstreeks */
  if(r.mode==='navigate'||u.origin===location.origin){    /* app zelf: eerst netwerk (dus altijd de nieuwste), anders cache */
    e.respondWith(fetch(r).then(x=>{if(x.ok)caches.open(V).then(c=>c.put(r,x.clone()));return x}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));return}
  /* foto's, lettertype, supabase-bibliotheek: cache eerst */
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok||x.type==='opaque')caches.open(V).then(c=>c.put(r,x.clone()));return x})));
});
