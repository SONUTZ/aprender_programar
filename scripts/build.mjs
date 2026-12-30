import {build} from 'vite';
import {readFile,readdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
try{await readFile('public/runtime-manifest.json');}catch{throw Error('Ejecuta npm run runtimes antes de compilar.');}
await build();
async function files(dir){let out=[];for(const f of await readdir(dir,{withFileTypes:true})){const p=`${dir}/${f.name}`;if(f.isDirectory())out.push(...await files(p));else out.push(p);}return out;}
const paths=['./','./index.html','./icon.svg','./manifest.webmanifest','./runtime-manifest.json','./data/ventas.csv','./runtime/python-worker.js','./runtime/javascript-worker.js','./runtime/sql-worker.js','./runtime/seed.sql','./runtime/react-runtime.js','./runtime/sql/sql-wasm.js','./runtime/sql/sql-wasm.wasm',...(await files('dist/assets')).map(p=>'./'+p.slice(5))];
const hash=createHash('sha256');for(const p of paths){if(p==='./')continue;hash.update(await readFile('dist/'+p.slice(2)));}
const version=hash.digest('hex').slice(0,12);
await writeFile('dist/shell-manifest.json',JSON.stringify({version,assets:paths}));
const sw=await readFile('public/sw.js','utf8');await writeFile('dist/sw.js',sw.replace('__BUILD_VERSION__',version));
console.log(`Interfaz sin conexión: ${paths.length} recursos · versión ${version}`);
