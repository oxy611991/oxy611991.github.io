/* oxyhub service worker · © 2026 OXY_YOUR BREATH */
const C='oxyhub-1.3.1-3db29648';
const F=["./", "app.css", "core.js", "fonts/bvp-400.woff2", "fonts/bvp-600.woff2", "fonts/bvp-700.woff2", "img/apple-touch-icon.png", "img/favicon-32.png", "img/icon-192.png", "img/icon-512.png", "img/icon-maskable.png", "img/logo.png", "img/og-image.jpg", "index.html", "m/cal.js", "m/cong.js", "m/imp.js", "m/kid.js", "m/mine.js", "m/read.js", "m/report.js", "m/settings.js", "m/study.js", "manifest.webmanifest", "stories/stories.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k.startsWith('oxyhub-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 if(r.mode==='navigate'){const app=u.pathname===new URL('./',self.registration.scope).pathname||u.pathname.endsWith('/index.html');
  if(app){e.respondWith(caches.match('index.html').then(x=>x||fetch(r)).catch(()=>caches.match('index.html')))}return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(x=>x||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})))});
