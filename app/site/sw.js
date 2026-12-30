// Doc Style Lens service worker for the online version. It caches the app's own files so that the installed app opens
// without a network connection. It never caches or sends document text: the app makes no network requests.
'use strict';
const CACHE='docstylelens-39f9e277ec9e',FILES=["./", "MARKED-LICENSE.md", "SAX-LICENSE.md", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "icon.svg", "index.html", "manifest.webmanifest"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('docstylelens-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Pages: try the network first so a new release appears when online, and fall back to the cached copy offline.
// Only the app's own page is kept. Another page on the site, such as a license file, must not replace it.
// Other files: use the cached copy of this release.
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
 if(req.mode==='navigate'){
  e.respondWith(fetch(req).then(res=>{if(res.ok&&new URL(req.url).pathname===new URL('./',location).pathname){const copy=res.clone();caches.open(CACHE).then(c=>c.put('./',copy))}return res}).catch(()=>caches.match('./')));
  return;
 }
 e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>hit||fetch(req)));
});
