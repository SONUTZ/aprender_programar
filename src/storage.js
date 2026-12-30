export const emptyProgress=()=>({version:1,completed:{},drafts:{},lastLesson:null,activity:[]});
export function validateBackup(value){
 if(!value||value.version!==1||typeof value.completed!=='object'||!value.completed||typeof value.drafts!=='object'||!value.drafts||!Array.isArray(value.activity))throw Error('El archivo no es una copia de progreso válida.');
 const validId=/^(?:(?:python|react|sql)-(?:[1-9]|1[0-2])|reto-(?:python|sql|react|javascript)-(?:[1-9]|[1-4][0-9]|50))$/;
 if(Object.entries(value.drafts).some(([id,v])=>!validId.test(id)||typeof v!=='string'||v.length>100000))throw Error('La copia contiene ejercicios o código no válidos.');
 if(Object.entries(value.completed).some(([id,v])=>!validId.test(id)||typeof v!=='string'||!Number.isFinite(Date.parse(v))))throw Error('Las fechas de avance no son válidas.');
 if(value.lastLesson!==null&&!validId.test(value.lastLesson))throw Error('La última lección no es válida.');
 if(value.activity.length>10000||value.activity.some(v=>typeof v!=='string'||!Number.isFinite(Date.parse(v))))throw Error('El historial de actividad no es válido.');
 return {version:1,completed:{...value.completed},drafts:{...value.drafts},lastLesson:value.lastLesson,activity:[...value.activity]};
}
let database;
function db(){return database??=(new Promise((resolve,reject)=>{const request=indexedDB.open('aprender-programar',1);request.onupgradeneeded=()=>request.result.createObjectStore('state');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);}));}
export async function loadProgress(){const d=await db();return new Promise((resolve,reject)=>{const req=d.transaction('state').objectStore('state').get('progress');req.onsuccess=()=>{try{resolve(req.result?validateBackup(req.result):emptyProgress());}catch(e){reject(e);}};req.onerror=()=>reject(req.error);});}
export async function saveProgress(value){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('state','readwrite');tx.objectStore('state').put(value,'progress');tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}
export function complete(progress,id,now=new Date().toISOString()){
 return {...progress,lastLesson:id,completed:{...progress.completed,[id]:now},activity:[...progress.activity,now].slice(-10000)};
}
export function downloadFile(name,text,type='text/plain'){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);}
