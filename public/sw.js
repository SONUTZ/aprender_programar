const VERSION='__BUILD_VERSION__';
const SHELL=`aprender-shell-${VERSION}`;
const RUNTIME='aprender-runtimes-1.0.0-pyodide-0.27.7';
const scope=new URL('./',self.location.href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const response=await fetch(new URL('shell-manifest.json',scope),{cache:'no-store'});
 if(!response.ok)throw Error('No existe el manifiesto de producción');
 const manifest=await response.json();const cache=await caches.open(SHELL);
 await cache.addAll(manifest.assets.map(p=>new URL(p,scope).href));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('aprender-shell-')&&name!==SHELL)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
 event.respondWith((async()=>{
  const cached=await caches.match(event.request);if(cached)return cached;
  try{return await fetch(event.request);}catch(error){if(event.request.mode==='navigate'){const shell=await caches.open(SHELL);const fallback=await shell.match(new URL('index.html',scope));if(fallback)return fallback;}throw error;}
 })());
});
