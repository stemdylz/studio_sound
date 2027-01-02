// Always use the newest version when online, and the saved copy when offline.
const C='studio-2',F=['./','index.html','samples-e0784ecb.js','lame.js','split.js','ort.wasm.min.js','ort-wasm-simd-threaded.mjs','ort-wasm-simd-threaded.wasm','icon-180.png','manifest.webmanifest'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&!/^studio-split/.test(x)).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||/\.onnx$/.test(u.pathname))return;
 e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok&&r.status===200){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:e.request.mode==='navigate'||/samples-/.test(u.pathname)}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))))});
