let enginePromise;
async function getEngine(){
 if(!enginePromise)enginePromise=(async()=>{
  importScripts(new URL('sql/sql-wasm.js',self.location.href).href);
  return initSqlJs({locateFile:f=>new URL('sql/'+f,self.location.href).href});
 })();return enginePromise;
}
self.onmessage=async({data})=>{
 const {id,code,expected,validate}=data;
 let db,reference;
 try{
  self.postMessage({id,type:'status',message:'Preparando SQLite local…'});
  const SQL=await getEngine();
  const seed=await(await fetch(new URL('seed.sql',self.location.href))).text();
  db=new SQL.Database();db.run(seed);
  self.postMessage({id,type:'running'});
  const output=db.exec(code);const last=output.at(-1);
  let checks=[];
  if(validate){
   reference=new SQL.Database();reference.run(seed);
   const wanted=reference.exec(expected).at(-1);
   checks=[{label:'Columnas con los nombres solicitados',pass:!!last&&JSON.stringify(last.columns)===JSON.stringify(wanted.columns)},
    {label:'Filas, valores y orden correctos',pass:!!last&&JSON.stringify(last.values)===JSON.stringify(wanted.values)}];
  }
  self.postMessage({id,type:'result',tables:output.slice(-3).map(t=>({...t,values:t.values.slice(0,100),total:t.values.length})),checks,stdout:output.length?'':'Consulta ejecutada. No devolvió una tabla.'});
 }catch(error){self.postMessage({id,type:'error',error:String(error)});}finally{db?.close();reference?.close();}
};
