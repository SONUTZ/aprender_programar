let enginePromise;
async function getEngine(){
 if(!enginePromise)enginePromise=(async()=>{
  importScripts(new URL('python/pyodide.js',self.location.href).href);
  const engine=await loadPyodide({indexURL:new URL('python/',self.location.href).href});
  const csv=await (await fetch(new URL('../data/ventas.csv',self.location.href))).text();
  engine.FS.mkdirTree('/data');engine.FS.writeFile('/data/ventas.csv',csv);
  return engine;
 })();return enginePromise;
}
self.onmessage=async({data})=>{
 const {id,code,checks=[],packages=[],validate}=data;
 try{
  self.postMessage({id,type:'status',message:'Preparando Python y bibliotecas locales…'});
  const py=await getEngine();
  if(packages.length)await py.loadPackage(packages);
  let stdout='',stderr='';
  py.setStdout({batched:t=>{if(stdout.length<20000)stdout+=t+'\n';}});
  py.setStderr({batched:t=>{if(stderr.length<10000)stderr+=t+'\n';}});
  const ns=py.runPython('dict(__name__="__main__")');
  try{
   if(packages.includes('matplotlib'))await py.runPythonAsync('import matplotlib\nmatplotlib.use("Agg")\nimport matplotlib.pyplot as plt\nplt.close("all")',{globals:ns});
   self.postMessage({id,type:'running'});
   await py.runPythonAsync(code,{globals:ns});
   const results=validate?checks.map(c=>{try{return {label:c.label,pass:!!py.runPython(`bool(${c.expr})`,{globals:ns})};}catch(e){return {label:c.label,pass:false,detail:String(e).split('\n').at(-2)};}}):[];
   let images=[];
   if(packages.includes('matplotlib')){
    const result=await py.runPythonAsync('import io, base64\n_imagenes = []\nfor _numero in plt.get_fignums()[:4]:\n    _buffer = io.BytesIO()\n    plt.figure(_numero).savefig(_buffer, format="png", dpi=110, bbox_inches="tight")\n    _imagenes.append(base64.b64encode(_buffer.getvalue()).decode())\n_imagenes',{globals:ns});
    images=result.toJs();result.destroy();
   }
   self.postMessage({id,type:'result',stdout,stderr,checks:results,images});
  }finally{ns.destroy();}
 }catch(error){self.postMessage({id,type:'error',error:String(error)});}
};
