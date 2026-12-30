import React,{useEffect,useRef,useState} from 'react';
import CodeMirror from '@uiw/react-codemirror';
import {python} from '@codemirror/lang-python';
import {javascript} from '@codemirror/lang-javascript';
import {sql} from '@codemirror/lang-sql';
import {challenges,getChallenge} from './challenges.js';
import {fullstackProjects} from './fullstack-projects.js';
import {makePreview} from './react-engine.js';

const names={python:'Python',sql:'SQL',javascript:'JavaScript',react:'React'};
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export function Training({progress,go,initialTrack='python'}){
 const [track,setTrack]=useState(Object.hasOwn(names,initialTrack)?initialTrack:'python'),[level,setLevel]=useState('Todos'),[month,setMonth]=useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1)),[selected,setSelected]=useState('');
 const today=dateKey(new Date()), year=month.getFullYear(), m=month.getMonth();
 const count=new Date(year,m+1,0).getDate(), offset=(month.getDay()+6)%7;
 const list=challenges.filter(c=>(track==='todos'||c.track===track)&&(level==='Todos'||c.level===level));
 const schedule=day=>{const pool=challenges.filter(c=>track==='todos'||c.track===track);return pool[(year*12*31+m*31+day-1)%pool.length];};
 const completions=Object.entries(progress.completed).filter(([id])=>getChallenge(id));
 const doneDates=new Set(completions.map(([,d])=>dateKey(new Date(d))));
 return <><div className="page-heading"><div><p className="eyebrow">PRÁCTICA DIARIA</p><h1>Desafíos de programación</h1><p>Resuelve retos, ejecuta ejemplos y comprueba tu solución.</p></div></div>
 <div className="training-tabs">{Object.entries(names).map(([k,v])=><button key={k} className={'btn '+(track===k?'primary':'secondary')} onClick={()=>setTrack(k)}>{v} · {challenges.filter(c=>c.track===k).length}</button>)}<button className={'btn '+(track==='todos'?'primary':'secondary')} onClick={()=>setTrack('todos')}>Todos</button></div>
 <div className="filters training-filters"><label>Nivel <select value={level} onChange={e=>setLevel(e.target.value)}>{['Todos','Inicial','Intermedio','Avanzado'].map(x=><option key={x}>{x}</option>)}</select></label></div>
 <details className="panel training-calendar"><summary>Calendario de entrenamiento</summary><div className="section-heading"><h2>Entrenamiento mensual</h2><div className="button-row"><button className="btn secondary" onClick={()=>setMonth(new Date(year,m-1,1))}>Anterior</button><button className="btn secondary" onClick={()=>setMonth(new Date())}>Hoy</button><button className="btn secondary" onClick={()=>setMonth(new Date(year,m+1,1))}>Siguiente</button></div></div>
 <p className="eyebrow">{month.toLocaleDateString('es',{month:'long',year:'numeric'})}</p>
 <div className="calendar-grid">{['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(d=><strong key={d}>{d}</strong>)}
 {Array.from({length:offset},(_,i)=><span key={'empty'+i}/>)}{Array.from({length:count},(_,i)=>{const day=i+1,key=dateKey(new Date(year,m,day)),c=schedule(day);return <button key={key} className={'calendar-day '+(key===today?'today':'')} onClick={()=>setSelected(key)}><b>{day}</b><small>{names[c.track]}</small>{doneDates.has(key)&&<span>✓</span>}</button>;})}</div>
 {selected&&<div className="tip"><p>{selected} · {schedule(Number(selected.slice(-2))).title}</p><button className="btn primary" onClick={()=>go('desafio/'+schedule(Number(selected.slice(-2))).id)}>Abrir reto del día</button></div>}
 <p className="fine-print">Cada día propone un reto. La marca indica que completaste algún desafío ese día. Puedes practicar cualquier reto del banco.</p></details>
 <div className="section-heading"><h2>Banco de desafíos · {list.length}</h2><span>{completions.length} completados</span></div>
 <div className="lesson-list">{list.map(c=><button className="lesson-row challenge-row" key={c.id} onClick={()=>go('desafio/'+c.id)}><span className="tiny-label">{String(c.n).padStart(2,'0')}</span><div><strong>{c.title}</strong><small>{names[c.track]} · {c.level}</small></div><span>{progress.completed[c.id]?'✓ Completado':'Abrir →'}</span></button>)}</div></>;
}
export function ChallengeLab({id,progress,onDraft,onComplete,go}){
 const c=getChallenge(id);
 if(!c)return <section className="panel">Desafío no encontrado. <button onClick={()=>go('desafios')}>Volver</button></section>;
 return <Lab key={id} {...{c,progress,onDraft,onComplete,go}}/>;
}
function Lab({c,progress,onDraft,onComplete,go}){
 const code=progress.drafts[c.id]??c.starter;
 const codeRef=useRef(code);codeRef.current=code;
 const worker=useRef(null),timer=useRef(null),frame=useRef(null),active=useRef(null);
 const [result,setResult]=useState(null),[busy,setBusy]=useState(false),[preview,setPreview]=useState(''),[hint,setHint]=useState(false);
 function stop(){worker.current?.terminate();worker.current=null;clearTimeout(timer.current);active.current=null;setBusy(false);}
 useEffect(()=>()=>{worker.current?.terminate();clearTimeout(timer.current);active.current=null;},[]);
 function receive(data){
  if(!active.current||(data.id&&data.id!==active.current.id))return;
  if(data.type==='status')return;
  if(data.type==='running'){clearTimeout(timer.current);timer.current=setTimeout(()=>{stop();setResult({error:'Tiempo de ejecución agotado.'});},15000);return;}
  const run=active.current;clearTimeout(timer.current);active.current=null;setBusy(false);setResult(data);
  if(run.validate&&run.code===codeRef.current&&data.checks?.length&&data.checks.every(x=>x.pass))onComplete(c.id);
 }
 useEffect(()=>{const cb=e=>{if(e.source===frame.current?.contentWindow&&e.data?.source==='aprender-preview'&&e.data.nonce===active.current?.id)receive(e.data);};window.addEventListener('message',cb);return()=>window.removeEventListener('message',cb);});
 async function run(validate){
  stop();setResult(null);setPreview('');setBusy(true);
  const nonce=crypto.randomUUID();active.current={id:nonce,code,validate};
  timer.current=setTimeout(()=>{stop();setResult({error:'El motor no respondió a tiempo.'});},90000);
  try{
   if(c.track==='react'){
    const html=await makePreview(code,c.checks,nonce,validate);if(active.current?.id===nonce)setPreview(html);return;
   }
   const w=new Worker(new URL('./runtime/'+c.track+'-worker.js',document.baseURI));worker.current=w;
   w.onmessage=e=>receive(e.data);w.onerror=e=>{stop();setResult({error:e.message});};
   const cases=c.cases?.map(([input,expected])=>[c.params.length===1?[input]:input,expected]);
   w.postMessage({id:nonce,code,validate,checks:Array.isArray(c.checks)?c.checks:[],expected:typeof c.checks==='string'?c.checks:null,cases,packages:[]});
  }catch(e){stop();setResult({error:e.message});}
 }
 const extension=c.track==='python'?python():c.track==='sql'?sql():javascript({jsx:c.track==='react'});
 return <><button className="text-btn" onClick={()=>go('desafios')}>← Banco de desafíos</button>
 <div className="page-heading"><div><p className="eyebrow">{names[c.track]} · {c.level} · Reto {c.n}</p><h1>{c.title}</h1></div></div>
 <div className="lesson-layout"><section className="theory panel"><h2>Enunciado</h2><p>{c.description}</p>
 {c.cases&&<><h3>Ejemplos</h3>{c.cases.map(([input,expected],i)=><pre key={i}>Entrada {JSON.stringify(input)}{'\n'}Salida {JSON.stringify(expected)}</pre>)}</>}
 {c.track==='sql'&&<p>Usa las tablas productos, clientes y ventas del laboratorio.</p>}
 {c.track==='react'&&<p>Entrega un componente exportado por defecto. La vista previa comprueba el resultado y las interacciones indicadas.</p>}
 <button className="text-btn" onClick={()=>setHint(v=>!v)}>{hint?'Ocultar pista':'Ver pista'}</button>{hint&&<p className="hint">{c.hint}</p>}
 <details className="solution"><summary>Solución de referencia</summary><pre>{c.solution}</pre></details></section>
 <section className="laboratory"><div className="code-panel"><div className="code-toolbar"><strong>Editor · {names[c.track]}</strong></div>
 <CodeMirror value={code} height="340px" theme="dark" extensions={[extension]} onChange={v=>{stop();setResult(null);setPreview('');onDraft(c.id,v);}}/>
 <div className="run-bar"><span>Motor local</span><div>{busy?<button className="btn secondary" onClick={stop}>Detener</button>:<><button className="btn secondary" onClick={()=>run(false)}>Ejecutar</button><button className="btn primary" onClick={()=>run(true)}>Comprobar</button></>}</div></div></div>
 <div className="output-panel"><div className="output-title">Resultado</div>{c.track==='react'&&preview&&<iframe ref={frame} title="Vista previa" sandbox="allow-scripts" srcDoc={preview}/>}
 {result?.error&&<pre className="error-output">{result.error}</pre>}{result?.stdout&&<pre>{result.stdout}</pre>}
 {result?.tables?.map((t,i)=><pre key={i}>{JSON.stringify(t,null,2)}</pre>)}
 <ul className="checks">{result?.checks?.map((x,i)=><li key={i} className={x.pass?'passed':'failed'}>{x.pass?'✓':'✗'} {x.label} {x.detail}</li>)}</ul>
 {result?.checks?.length>0&&result.checks.every(x=>x.pass)&&<p>✓ Desafío completado</p>}</div></section></div></>;
}
export function Fullstack({go}){
 const [chosen,setChosen]=useState(null),[marks,setMarks]=useState(()=>{try{return JSON.parse(localStorage.getItem('fullstack-milestones')||'{}')}catch{return {}}});
 const toggle=k=>setMarks(p=>{const n={...p,[k]:!p[k]};localStorage.setItem('fullstack-milestones',JSON.stringify(n));return n;});
 return <><div className="page-heading"><div><p className="eyebrow">PORTAFOLIO FULL STACK</p><h1>10 proyectos para construir</h1><p>Trabaja por entregas y verifica los criterios de cada proyecto.</p></div></div>
 <div className="project-grid">{fullstackProjects.map((p,i)=><article className="project-card" key={p.id}><div className="project-body"><p className="eyebrow">PROYECTO {i+1} · {p.level}</p><h2>{p.title}</h2><p>{p.scope}</p><small>{p.stack}</small><button className="btn primary" onClick={()=>setChosen(p.id)}>Ver plan</button></div></article>)}</div>
 {chosen&&(()=>{const p=fullstackProjects.find(x=>x.id===chosen);return <section className="panel"><button className="text-btn" onClick={()=>setChosen(null)}>Cerrar plan</button><h2>{p.title}</h2><p>{p.stack}</p><h3>Entregas</h3>{p.milestones.map((s,i)=><label className="milestone" key={s}><input type="checkbox" checked={!!marks[p.id+'-'+i]} onChange={()=>toggle(p.id+'-'+i)}/> {s}</label>)}<h3>Criterio de aceptación</h3><p>{p.acceptance}</p><button className="btn secondary" onClick={()=>go('desafios')}>Practicar fundamentos</button><p className="fine-print">Las entregas se marcan manualmente en este dispositivo.</p></section>;})()}</>;
}
