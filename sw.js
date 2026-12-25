/* 새 파일을 올릴 때마다 이 번호를 바꾸면, 휴대폰·PC에 저장된 옛 화면이 자동으로 지워져요 */
const C='sa-v12';
const F=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','earth.jpg','globe-data.json'];
/* 파일 하나가 빠져 있어도 나머지는 저장되도록 하나씩 담음 */
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.allSettled(F.map(f=>c.add(new Request(f,{cache:'reload'}))))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const keep=(req,r)=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp)).catch(()=>{})}return r};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||!q.url.startsWith('http'))return;
  /* 3D 엔진은 버전이 주소에 적혀 있어 바뀌지 않으므로 저장본을 먼저 씀 → 두 번째부터 빨리 열림 */
  if(new URL(q.url).host==='cdn.jsdelivr.net'){e.respondWith(caches.match(q).then(m=>m||fetch(q).then(r=>keep(q,r))));return}
  /* 나머지는 인터넷에서 새것을 먼저 받고, 안 되면 저장본 */
  const net=q.mode==='navigate'?fetch(q.url,{cache:'no-cache',credentials:'same-origin'}):fetch(q);
  e.respondWith(net.then(r=>keep(q,r)).catch(()=>caches.match(q).then(m=>m||(q.mode==='navigate'?caches.match('index.html'):Response.error()))))});
