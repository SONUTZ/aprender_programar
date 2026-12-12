import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {lessons,tracks} from '../src/curriculum.js';
import {emptyProgress,validateBackup,complete,saveProgress,loadProgress} from '../src/storage.js';
import 'fake-indexeddb/auto';
test('36 lecciones únicas, progresivas y tres proyectos',()=>{
 assert.equal(lessons.length,36);assert.equal(new Set(lessons.map(l=>l.id)).size,36);
 for(const t of tracks){const list=lessons.filter(l=>l.track===t.id);assert.equal(list.length,12);assert.deepEqual(list.map(l=>l.n),Array.from({length:12},(_,i)=>i+1));assert.equal(list.at(-1).project,true);for(const l of list){assert.ok(l.concept&&l.objective&&l.hint&&l.solution&&l.starter);assert.ok(l.steps.length>=3);}}
});
test('El avance empieza vacío y completar no duplica lecciones',async()=>{
 const p=emptyProgress();assert.equal(Object.keys(p.completed).length,0);
 const next=complete(complete(p,'python-1'),'python-1');assert.equal(Object.keys(next.completed).length,1);
 await saveProgress({...next,drafts:{'python-1':'print("hola")'}});const loaded=await loadProgress();assert.equal(loaded.drafts['python-1'],'print("hola")');assert.ok(loaded.completed['python-1']);
});
test('Copia importada rechaza campos corruptos, fechas y código excesivo',()=>{
 const p=emptyProgress();assert.deepEqual(validateBackup(p),p);
 assert.throws(()=>validateBackup({...p,drafts:{'otro-1':'a'}}));
 assert.throws(()=>validateBackup({...p,completed:{'python-1':'ayer'}}));
 assert.throws(()=>validateBackup({...p,drafts:{'react-1':'a'.repeat(100001)}}));
});
test('Todos los recursos offline existen y sus hashes coinciden',async()=>{
 const m=JSON.parse(await readFile('public/runtime-manifest.json','utf8'));
 for(const a of m.assets){const b=await readFile('public/'+a.url.slice(2));assert.equal(b.length,a.bytes,a.url);assert.equal(createHash('sha256').update(b).digest('hex'),a.sha256,a.url);}
});
