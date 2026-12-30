self.onmessage=({data:{id,code,cases,validate}})=>{
 try{
  const logs=[];
  const log=(...args)=>logs.push(args.map(String).join(' '));
  const resolver=new Function('console',code+'\n;return resolver;')({log, error:log});
  const checks=validate?cases.map(([input,expected],i)=>{
   try{const args=input;
    return {label:'Caso '+(i+1),pass:JSON.stringify(resolver(...args))===JSON.stringify(expected)};
   }catch(e){return {label:'Caso '+(i+1),pass:false,detail:String(e)};}
  }):[];
  self.postMessage({id,type:'result',checks,stdout:logs.join('\n')});
 }catch(e){self.postMessage({id,type:'error',error:String(e)});}
};
