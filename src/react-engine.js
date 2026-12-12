let runtime;
const escapeScript=s=>s.replace(/<\/script/gi,'<\\/script');
export async function makePreview(code,checks,nonce,validate){
 const Babel=await import('@babel/standalone');
 const compiled=Babel.transform(code,{presets:['react'],plugins:['transform-modules-commonjs'],filename:'ejercicio.jsx'}).code;
 runtime??=await fetch(new URL('./runtime/react-runtime.js',document.baseURI)).then(r=>{if(!r.ok)throw Error('No se encontró el motor local de React.');return r.text();});
 const script=`
 const nonce=${JSON.stringify(nonce)};
 const send=(type,data)=>parent.postMessage({source:'aprender-preview',nonce,type,...data},'*');
 window.addEventListener('error',e=>send('error',{error:e.message}));
 window.addEventListener('unhandledrejection',e=>send('error',{error:String(e.reason)}));
 console.log=(...args)=>send('log',{message:args.map(String).join(' ')});
 console.error=(...args)=>send('log',{message:args.map(String).join(' ')});
 const module={exports:{}};const exports=module.exports;
 const require=name=>{if(name==='react')return React;if(name==='react-dom/client')return ReactDOM;throw Error('Este laboratorio admite react y react-dom/client.');};
 try{
 ${compiled}
 const Component=module.exports.default;
 if(typeof Component!=='function'&&typeof Component!=='object')throw Error('Exporta un componente con export default.');
 ReactDOM.createRoot(document.getElementById('app')).render(React.createElement(Component));
 const wait=()=>new Promise(r=>setTimeout(r,100));
 (async()=>{
  await wait();const checks=${JSON.stringify(validate?checks:[])};const results=[];
  for(const check of checks){
   let detail='';let pass=true;
   try{
    for(const action of check.actions||[]){
     const el=document.querySelector(action.selector);if(!el)throw Error('Falta '+action.selector);
     if(action.type==='click')el.click();
     if(action.type==='input'){
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,action.value);
      el.dispatchEvent(new Event('input',{bubbles:true}));
     }
     await wait();
    }
    if(check.title!==undefined)pass=document.title===check.title;
    else{
     const els=[...document.querySelectorAll(check.selector)];
     if(check.count!==undefined)pass=pass&&els.length===check.count;
     if(check.text!==undefined)pass=pass&&els.length>0&&els.every(el=>el.textContent.trim()===check.text);
     if(check.texts)pass=pass&&JSON.stringify(els.map(el=>el.textContent.trim()))===JSON.stringify(check.texts);
    }
   }catch(e){pass=false;detail=e.message;}
   results.push({label:check.label,pass,detail});
  }
  send('result',{checks:results,stdout:'Vista previa actualizada. Las interacciones se ejecutan en un documento aislado.'});
 })().catch(e=>send('error',{error:String(e)}));
 }catch(e){send('error',{error:String(e)});}
 `;
 return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'"><title>Ejercicio React</title><style>body{font:15px system-ui;margin:24px;color:#16373d;background:#fff}h1{font-size:26px}button{background:#176e61;color:white;border:0;border-radius:8px;padding:10px 16px;margin:8px;cursor:pointer}input{border:1px solid #b7c9c5;border-radius:6px;padding:10px;margin:8px}label,output{display:block;margin:8px 0}article{padding:16px;border:1px solid #d5e2df;border-radius:10px;margin:12px 0}li{padding:6px}</style></head><body><div id="app"></div><script>${escapeScript(runtime)}</script><script>${escapeScript(script)}</script></body></html>`;
}
