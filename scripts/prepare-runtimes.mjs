import {mkdir,readFile,writeFile,copyFile,readdir,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
process.chdir(root);
const sha=b=>createHash('sha256').update(b).digest('hex');
await mkdir('public/runtime/python',{recursive:true});
await mkdir('public/runtime/sql',{recursive:true});
for(const f of ['pyodide.js','pyodide.asm.js','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json'])
 await copyFile(`node_modules/pyodide/${f}`,`public/runtime/python/${f}`);
const lock=JSON.parse(await readFile('node_modules/pyodide/pyodide-lock.json','utf8'));
const needed=new Set();
function add(name){if(needed.has(name))return;const p=lock.packages[name];if(!p)throw Error(`Paquete desconocido: ${name}`);needed.add(name);p.depends.forEach(add);}
['numpy','pandas','matplotlib'].forEach(add);
for(const name of needed){
 const p=lock.packages[name], dest=`public/runtime/python/${p.file_name}`;
 let current;try{current=await readFile(dest);}catch{}
 if(current&&sha(current)===p.sha256){console.log(`Verificado: ${name}`);continue;}
 console.log(`Descargando: ${name} ${p.version}`);
 let bytes;
 for(let attempt=0;attempt<3;attempt++){
  try{const res=await fetch(`https://cdn.jsdelivr.net/pyodide/v${lock.info.version}/full/${p.file_name}`,{signal:AbortSignal.timeout(120000)});if(!res.ok)throw Error(`HTTP ${res.status}`);bytes=Buffer.from(await res.arrayBuffer());if(sha(bytes)!==p.sha256)throw Error('SHA256 incorrecto');break;}catch(e){if(attempt===2)throw e;}
 }
 await writeFile(dest,bytes);
}
for(const f of ['sql-wasm.js','sql-wasm.wasm'])await copyFile(`node_modules/sql.js/dist/${f}`,`public/runtime/sql/${f}`);
await build({entryPoints:['scripts/react-entry.jsx'],bundle:true,minify:true,format:'iife',platform:'browser',define:{'process.env.NODE_ENV':'"production"'},outfile:'public/runtime/react-runtime.js'});
async function files(dir){let result=[];for(const item of await readdir(dir,{withFileTypes:true})){const file=`${dir}/${item.name}`;if(item.isDirectory())result.push(...await files(file));else result.push(file);}return result;}
const assets=[];
for(const file of [...await files('public/runtime'),'public/data/ventas.csv']){const data=await readFile(file);assets.push({url:`./${file.slice(7)}`,bytes:data.length,sha256:sha(data),pack:file.includes('/python/')?'python':file.includes('/sql/')||file.endsWith('seed.sql')||file.endsWith('sql-worker.js')?'sql':'core'});}
await writeFile('public/runtime-manifest.json',JSON.stringify({version:'1.0.0-pyodide-0.27.7',assets},null,2));
console.log(`Motores locales: ${assets.length} archivos · ${(assets.reduce((s,a)=>s+a.bytes,0)/1048576).toFixed(1)} MB`);
