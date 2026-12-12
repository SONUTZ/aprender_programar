import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {loadPyodide} from 'pyodide';
import initSqlJs from 'sql.js';
import {JSDOM,VirtualConsole} from 'jsdom';
import {lessons} from '../src/curriculum.js';
import {makePreview} from '../src/react-engine.js';
test('Python: las doce soluciones se ejecutan y satisfacen su evidencia',async t=>{
 const py=await loadPyodide({indexURL:path.resolve('node_modules/pyodide')+path.sep,packageCacheDir:path.resolve('public/runtime/python')+path.sep});
 py.setStdout({batched:()=>{}});py.setStderr({batched:()=>{}});
 await py.loadPackage(['numpy','pandas','matplotlib']);
 py.FS.mkdirTree('/data');py.FS.writeFile('/data/ventas.csv',await readFile('public/data/ventas.csv','utf8'));
 for(const l of lessons.filter(l=>l.track==='python'))await t.test(l.title,async()=>{
  const ns=py.runPython('dict(__name__="__main__")');
  try{
   if(l.packages?.includes('matplotlib'))await py.runPythonAsync('import matplotlib\nmatplotlib.use("Agg")\nimport matplotlib.pyplot as plt\nplt.close("all")',{globals:ns});
   await py.runPythonAsync(l.solution,{globals:ns});
   for(const c of l.checks)assert.equal(py.runPython(`bool(${c.expr})`,{globals:ns}),true,c.label);
   if(l.id==='python-12')assert.ok(py.runPython('len(ax.patches)',{globals:ns})===3);
  }finally{ns.destroy();}
 });
 const ns=py.runPython('dict(saludo="Incorrecto")');assert.equal(py.runPython('saludo == "Hola, mundo"',{globals:ns}),false);ns.destroy();
});
test('SQL: doce soluciones iguales a las referencias con reinicio de base',async t=>{
 const SQL=await initSqlJs({locateFile:f=>path.resolve('public/runtime/sql',f)});const seed=await readFile('public/runtime/seed.sql','utf8');
 for(const l of lessons.filter(l=>l.track==='sql'))await t.test(l.title,()=>{const db=new SQL.Database(),reference=new SQL.Database();try{db.run(seed);reference.run(seed);const actual=db.exec(l.solution).at(-1),wanted=reference.exec(l.checks).at(-1);assert.deepEqual(actual,wanted);assert.ok(actual.values.length>0);}finally{db.close();reference.close();}});
 const d=new SQL.Database();d.run(seed);assert.equal(d.exec('SELECT stock FROM productos WHERE id=1')[0].values[0][0],20);d.close();
});
test('React: doce soluciones verificadas con DOM e interacciones',async t=>{
 const realFetch=globalThis.fetch;
 globalThis.document={baseURI:'http://localhost/'};
 globalThis.fetch=async()=>new Response(await readFile('public/runtime/react-runtime.js','utf8'));
 try{
  for(const l of lessons.filter(l=>l.track==='react'))await t.test(l.title,async()=>{
   const html=await makePreview(l.solution,l.checks,l.id,true);
   const outcome=await new Promise((resolve,reject)=>{
    let dom;const timer=setTimeout(()=>{dom?.window.close();reject(Error('Sin respuesta de '+l.id));},7000);
    dom=new JSDOM(html,{url:'http://localhost/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),beforeParse(window){window.addEventListener('message',e=>{if(e.data?.type==='error'){clearTimeout(timer);window.close();reject(Error(e.data.error));}if(e.data?.type==='result'){clearTimeout(timer);const data=e.data;window.close();resolve(data);}});}});
   });
   assert.equal(outcome.checks.length,l.checks.length);
   for(const c of outcome.checks)assert.equal(c.pass,true,`${l.id}: ${c.label} ${c.detail||''}`);
  });
 }finally{globalThis.fetch=realFetch;delete globalThis.document;}
});
