/* เก็บเกมไว้ใช้ตอนไม่มีเน็ต แตะเฉพาะแคชที่ขึ้นต้นด้วย lhong2- ของเว็บนี้ */
const V='lhong2-app-3',APP=['./','index.html','demo.html','shared.js?v=3','places.js?v=3','zoomap.js?v=3','i18n.js?v=3','walk.js?v=3','trip.js?v=3','manifest.webmanifest','icon-192.png','icon-512.png'];
const FONT='https://fonts.googleapis.com/css2?family=Mitr:wght@400;500;600&family=Noto+Sans+Thai+Looped:wght@400;600&display=swap';
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(APP.map(u=>new Request(u,{cache:'reload'})));
 try{const f=await caches.open('lhong2-font'),r=await fetch(FONT);await f.put(FONT,r.clone());const t=await r.text();await Promise.all([...new Set([...t.matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1]))].map(async u=>f.put(u,await fetch(u))))}catch{}
 await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('lhong2-app-')&&k!=V)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET')return;
 if(r.mode=='navigate'&&u.origin==location.origin){e.respondWith((async()=>{const hit=()=>caches.match(u.origin+u.pathname);
  try{const n=await Promise.race([fetch(r),new Promise((_,j)=>setTimeout(j,4000))]);if(n.ok)(await caches.open(V)).put(u.origin+u.pathname,n.clone());return n}catch{return await hit()||await caches.match('index.html')||Response.error()}})());return}
 const keepIt=u.origin==location.origin?0:/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)?'lhong2-font':0;
 if(u.origin!=location.origin&&!keepIt&&!/cdn\.jsdelivr\.net|storage\.googleapis\.com/.test(u.hostname))return;
 e.respondWith((async()=>{const h=await caches.match(r.url);if(h)return h;const n=await fetch(r);if(keepIt&&n.ok)(await caches.open(keepIt)).put(r.url,n.clone());return n})())});
