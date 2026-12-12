const origin=process.env.CHECK_URL||'http://127.0.0.1:8550/';
const shell=await(await fetch(new URL('shell-manifest.json',origin))).json();
const runtime=await(await fetch(new URL('runtime-manifest.json',origin))).json();
const files=[...new Set([...shell.assets,...runtime.assets.map(a=>a.url),'sw.js'])];
for(const f of files){const r=await fetch(new URL(f,origin),{method:'HEAD'});if(!r.ok)throw Error(`${f}: HTTP ${r.status}`);if(f.endsWith('.wasm')&&!r.headers.get('content-type')?.includes('application/wasm'))throw Error(`MIME de WebAssembly inválido: ${f}`);}
const health=await(await fetch(new URL('health',origin))).json();if(health.app!=='aprender_programar')throw Error('No es el servidor esperado');
console.log(`${files.length} recursos HTTP verificados; WebAssembly con MIME correcto; servidor aprender_programar disponible.`);
