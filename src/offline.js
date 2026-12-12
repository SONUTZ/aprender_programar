export const RUNTIME_CACHE='aprender-runtimes-1.0.0-pyodide-0.27.7';
export async function getManifest(){const res=await fetch(new URL('./runtime-manifest.json',document.baseURI));if(!res.ok)throw Error('Falta el manifiesto de los motores locales.');return res.json();}
export async function offlineStatus(){
 if(!('caches' in window))return {core:false,python:false,count:0,total:0};
 const manifest=await getManifest();
 const flags=await Promise.all(manifest.assets.map(async a=>!!await caches.match(new URL(a.url,document.baseURI).href)));
 const shell=!!await caches.match(new URL('./index.html',document.baseURI).href);
 return {core:shell&&manifest.assets.every((a,i)=>a.pack==='python'||flags[i]),python:manifest.assets.every((a,i)=>a.pack!=='python'||flags[i]),count:flags.filter(Boolean).length,total:flags.length,bytes:manifest.assets.reduce((n,a)=>n+a.bytes,0)};
}
export async function prepareOffline(progress,signal){
 if(!window.isSecureContext||!navigator.serviceWorker)throw Error('Usa localhost o HTTPS para preparar el modo sin conexión.');
 const registration=await navigator.serviceWorker.ready;
 if(!registration.active)throw Error('El modo sin conexión todavía no está activo. Recarga la página.');
 const manifest=await getManifest();const cache=await caches.open(RUNTIME_CACHE);let done=0,bytes=0;
 for(const asset of manifest.assets){
  if(signal.aborted)throw new DOMException('Preparación pausada','AbortError');
  const url=new URL(asset.url,document.baseURI).href;
  let existing=await caches.match(url);
  if(!existing){
   const response=await fetch(url,{signal});if(!response.ok)throw Error(`No se pudo preparar ${asset.url}`);
   const buffer=await response.arrayBuffer();const digest=await crypto.subtle.digest('SHA-256',buffer);
   const hash=[...new Uint8Array(digest)].map(v=>v.toString(16).padStart(2,'0')).join('');
   if(hash!==asset.sha256)throw Error(`Verificación de integridad fallida: ${asset.url}`);
   await cache.put(url,new Response(buffer,{headers:response.headers}));
  }
  done++;bytes+=asset.bytes;progress({done,total:manifest.assets.length,bytes,totalBytes:manifest.assets.reduce((n,a)=>n+a.bytes,0)});
 }
 return offlineStatus();
}
export async function registerOffline(){
 if(!import.meta.env.PROD)return {development:true};
 if(!('serviceWorker'in navigator))throw Error('Este navegador no admite service workers.');
 return navigator.serviceWorker.register(new URL('./sw.js',document.baseURI),{scope:'./'});
}
