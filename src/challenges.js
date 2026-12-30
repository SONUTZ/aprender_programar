import {rows} from './challenge-data.js';

// Las funciones auxiliares son ejemplos de referencia para los retos que las mencionan.
const pyHelpers = `def fib(n):
    a, b, out = 0, 1, []
    for _ in range(n):
        out.append(a)
        a, b = b, a+b
    return out
def factorial(n):
    import math
    return math.factorial(n)
def gcd(a,b):
    import math
    return math.gcd(a,b)
def prefix(a,b):
    i = 0
    while i < min(len(a),len(b)) and a[i] == b[i]: i += 1
    return a[:i]
def compress(s):
    import itertools
    return ''.join(k+str(len(list(g))) for k,g in itertools.groupby(s))
def binary(a,t):
    import bisect
    i = bisect.bisect_left(a,t)
    return i if i < len(a) and a[i] == t else -1
def median(a):
    import statistics
    return statistics.median(a)
def runs(a):
    best = current = 0
    for i,x in enumerate(a):
        current = current+1 if i and x>a[i-1] else 1
        best = max(best,current)
    return best
def product(a):
    import math
    return math.prod(a)
def interval(a,b):
    lo,hi = max(a[0],b[0]),min(a[1],b[1])
    return [lo,hi] if lo<=hi else None
def zeros(a):
    i=0
    while i<len(a) and a[i]==0: i+=1
    return i
def best(a):
    current = result = a[0]
    for x in a[1:]:
        current=max(x,current+x)
        result=max(result,current)
    return result
def unique(s):
    return max((len(set(s[i:j])) for i in range(len(s)) for j in range(i+1,len(s)+1) if len(set(s[i:j]))==j-i),default=0)
def merge(a):
    out=[]
    for lo,hi in sorted(a):
        if out and lo<=out[-1][1]: out[-1][1]=max(out[-1][1],hi)
        else: out.append([lo,hi])
    return out
def lis(a):
    import bisect
    tails=[]
    for x in a:
        i=bisect.bisect_left(tails,x)
        if i==len(tails): tails.append(x)
        else: tails[i]=x
    return len(tails)
`;
const jsHelpers = `function fib(n){let a=0,b=1,r=[];while(n--){r.push(a);[a,b]=[b,a+b]}return r}
function factorial(n){let r=1;while(n>1)r*=n--;return r}
function gcd(a,b){while(b)[a,b]=[b,a%b];return a}
function prefix(a,b){let i=0;while(i<Math.min(a.length,b.length)&&a[i]===b[i])i++;return a.slice(0,i)}
function compress(s){return s.replace(/(.)\\1*/g,m=>m[0]+m.length)}
function binary(a,t){let l=0,r=a.length-1;while(l<=r){let m=(l+r)>>1;if(a[m]===t)return m;if(a[m]<t)l=m+1;else r=m-1}return -1}
function median(a){a=a.slice().sort((x,y)=>x-y);let i=Math.floor(a.length/2);return a.length%2?a[i]:(a[i-1]+a[i])/2}
function runs(a){let n=0,b=0;return a.reduce((_,x,i)=>{n=i&&x>a[i-1]?n+1:1;b=Math.max(b,n);return b},0)}
function interval(a,b){let l=Math.max(a[0],b[0]),r=Math.min(a[1],b[1]);return l<=r?[l,r]:null}
function zeros(a){let i=0;while(a[i]===0)i++;return i}
function best(a){let c=a[0],b=c;for(let x of a.slice(1)){c=Math.max(x,c+x);b=Math.max(b,c)}return b}
function unique(s){let b=0;for(let i=0;i<s.length;i++){let seen=new Set();for(let j=i;j<s.length&&!seen.has(s[j]);j++){seen.add(s[j]);b=Math.max(b,seen.size)}}return b}
function merge(a){let r=[];for(let [l,h] of a.slice().sort((x,y)=>x[0]-y[0])){let p=r.at(-1);if(p&&l<=p[1])p[1]=Math.max(p[1],h);else r.push([l,h])}return r}
function lis(a){let t=[];for(let x of a){let i=0;while(i<t.length&&t[i]<x)i++;t[i]=x}return t.length}
`;
const selected=[...rows.slice(0,45),rows[52],rows[53],rows[54],rows[55],rows[57]];
function casesFor(row){
 return JSON.parse(row[5]).map(c=>c.length===3?[[c[0],c[1]],c[2]]:[c[0],c[1]]);
}
function pyLiteral(x){if(x===null)return 'None';if(x===true)return 'True';if(x===false)return 'False';if(Array.isArray(x))return '['+x.map(pyLiteral).join(',')+']';return JSON.stringify(x);}
export const algorithmChallenges=['python','javascript'].flatMap(track=>selected.map((r,i)=>{
 const [title,description,args,py,js]=r, cases=casesFor(r);
 const params=args.split(',');
 const checks=cases.map(([input,expected],j)=>{
  const inputs=params.length===1?[input]:input;
  return {label:'Caso '+(j+1),expr:'resolver('+inputs.map(pyLiteral).join(',')+') == '+pyLiteral(expected)};
 });
 const prefix=track==='python'?pyHelpers:jsHelpers;
 const solution=i===0?(track==='python'?`def resolver(nums, target):
    vistos = {}
    for i, x in enumerate(nums):
        if target-x in vistos:
            return [vistos[target-x], i]
        vistos[x] = i
`:`function resolver(nums, target) {
  const vistos = new Map();
  for (let i = 0; i < nums.length; i++) {
    if (vistos.has(target - nums[i])) return [vistos.get(target - nums[i]), i];
    vistos.set(nums[i], i);
  }
}
`):track==='python'?prefix+'\ndef resolver('+args+'):\n    return '+py:'function resolver('+args+'){\n  return '+js+';\n}\n'+prefix;
 return {id:'reto-'+track+'-'+(i+1),track,n:i+1,title,description,level:i<15?'Inicial':i<32?'Intermedio':'Avanzado',cases,params,checks,solution,
 starter:track==='python'?'def resolver('+args+'):\n    # Escribe tu solución\n    pass\n':'function resolver('+args+') {\n  // Escribe tu solución\n}\n',
 hint:i===0?'Guarda cada número y su índice en un diccionario o Map. Busca el complemento antes de guardar el actual. Así puedes lograr O(n).':'Prueba primero los ejemplos y considera también entradas vacías cuando estén permitidas.',
 };
}));

const queries=[
 ['Nombres de productos','Lista nombre de productos por id.','SELECT nombre FROM productos ORDER BY id'],
 ['Precios','Lista nombre y precio por id.','SELECT nombre,precio FROM productos ORDER BY id'],
 ['Flores','Lista nombres de flores por id.','SELECT nombre FROM productos WHERE categoria=\'Flores\' ORDER BY id'],
 ['Accesorios','Lista nombres de accesorios por id.','SELECT nombre FROM productos WHERE categoria=\'Accesorios\' ORDER BY id'],
 ['Precio alto','Lista nombres con precio mayor a 30 por id.','SELECT nombre FROM productos WHERE precio>30 ORDER BY id'],
 ['Stock bajo','Lista nombres con stock menor a 12 por id.','SELECT nombre FROM productos WHERE stock<12 ORDER BY id'],
 ['Más caros','Devuelve nombre y precio de los dos más caros, por precio descendente.','SELECT nombre,precio FROM productos ORDER BY precio DESC,id LIMIT 2'],
 ['Más baratos','Devuelve nombre y precio de los tres más baratos.','SELECT nombre,precio FROM productos ORDER BY precio,id LIMIT 3'],
 ['Valor inventario','Muestra nombre y precio por stock como valor, por id.','SELECT nombre,precio*stock AS valor FROM productos ORDER BY id'],
 ['Precio medio','Calcula el precio promedio como promedio.','SELECT AVG(precio) AS promedio FROM productos'],
 ['Total stock','Suma el stock como unidades.','SELECT SUM(stock) AS unidades FROM productos'],
 ['Cantidad productos','Cuenta productos como total.','SELECT COUNT(*) AS total FROM productos'],
 ['Precio máximo','Calcula precio máximo como maximo.','SELECT MAX(precio) AS maximo FROM productos'],
 ['Precio mínimo','Calcula precio mínimo como minimo.','SELECT MIN(precio) AS minimo FROM productos'],
 ['Categorías','Lista categorías distintas en orden alfabético.','SELECT DISTINCT categoria FROM productos ORDER BY categoria'],
 ['Stock por categoría','Suma stock por categoría como unidades, ordena por categoría.','SELECT categoria,SUM(stock) AS unidades FROM productos GROUP BY categoria ORDER BY categoria'],
 ['Productos por categoría','Cuenta productos por categoría como total, ordena por categoría.','SELECT categoria,COUNT(*) AS total FROM productos GROUP BY categoria ORDER BY categoria'],
 ['Promedio por categoría','Promedia precio por categoría como promedio, ordena por categoría.','SELECT categoria,AVG(precio) AS promedio FROM productos GROUP BY categoria ORDER BY categoria'],
 ['Categoría numerosa','Lista categorías con más de dos productos.','SELECT categoria FROM productos GROUP BY categoria HAVING COUNT(*)>2 ORDER BY categoria'],
 ['Teléfono pendiente','Lista nombres de clientes sin teléfono por id.','SELECT nombre FROM clientes WHERE telefono IS NULL ORDER BY id'],
 ['Teléfonos disponibles','Lista nombre y teléfono de clientes con teléfono.','SELECT nombre,telefono FROM clientes WHERE telefono IS NOT NULL ORDER BY id'],
 ['Ventas por fecha','Lista id y fecha de ventas en orden cronológico.','SELECT id,fecha FROM ventas ORDER BY fecha,id'],
 ['Ventas recientes','Lista id de las últimas tres ventas.','SELECT id FROM ventas ORDER BY fecha DESC,id DESC LIMIT 3'],
 ['Unidades vendidas','Suma cantidades como unidades.','SELECT SUM(cantidad) AS unidades FROM ventas'],
 ['Cantidad por cliente','Suma unidades por cliente_id como unidades, ordena por id de cliente.','SELECT cliente_id,SUM(cantidad) AS unidades FROM ventas GROUP BY cliente_id ORDER BY cliente_id'],
 ['Cantidad por producto','Suma unidades por producto_id como unidades.','SELECT producto_id,SUM(cantidad) AS unidades FROM ventas GROUP BY producto_id ORDER BY producto_id'],
 ['Ventas con cliente','Lista id de venta y nombre del cliente por venta.','SELECT v.id,c.nombre FROM ventas v JOIN clientes c ON c.id=v.cliente_id ORDER BY v.id'],
 ['Ventas con producto','Lista id de venta y nombre del producto por venta.','SELECT v.id,p.nombre FROM ventas v JOIN productos p ON p.id=v.producto_id ORDER BY v.id'],
 ['Ingresos por venta','Lista id y cantidad por precio como ingreso.','SELECT v.id,v.cantidad*p.precio AS ingreso FROM ventas v JOIN productos p ON p.id=v.producto_id ORDER BY v.id'],
 ['Ingresos totales','Suma ingresos como total.','SELECT SUM(v.cantidad*p.precio) AS total FROM ventas v JOIN productos p ON p.id=v.producto_id'],
 ['Ingresos por cliente','Lista nombre e ingreso total como ingreso para clientes con ventas, por id.','SELECT c.nombre,SUM(v.cantidad*p.precio) AS ingreso FROM clientes c JOIN ventas v ON v.cliente_id=c.id JOIN productos p ON p.id=v.producto_id GROUP BY c.id,c.nombre ORDER BY c.id'],
 ['Clientes sin ventas','Lista nombres de clientes sin ventas.','SELECT c.nombre FROM clientes c LEFT JOIN ventas v ON v.cliente_id=c.id WHERE v.id IS NULL ORDER BY c.id'],
 ['Productos sin ventas','Lista nombres de productos sin ventas.','SELECT p.nombre FROM productos p LEFT JOIN ventas v ON v.producto_id=p.id WHERE v.id IS NULL ORDER BY p.id'],
 ['Ventas de Ana','Lista id de ventas de Ana.','SELECT v.id FROM ventas v JOIN clientes c ON c.id=v.cliente_id WHERE c.nombre=\'Ana\' ORDER BY v.id'],
 ['Ventas de flores','Lista id de ventas de flores.','SELECT v.id FROM ventas v JOIN productos p ON p.id=v.producto_id WHERE p.categoria=\'Flores\' ORDER BY v.id'],
 ['Ingreso por categoría','Lista categoría e ingreso total por categoría.','SELECT p.categoria,SUM(v.cantidad*p.precio) AS ingreso FROM ventas v JOIN productos p ON p.id=v.producto_id GROUP BY p.categoria ORDER BY p.categoria'],
 ['Venta mayor','Lista id e ingreso de la venta de mayor importe.','SELECT v.id,v.cantidad*p.precio AS ingreso FROM ventas v JOIN productos p ON p.id=v.producto_id ORDER BY ingreso DESC,v.id LIMIT 1'],
 ['Stock valorizado por categoría','Suma precio por stock por categoría como valor.','SELECT categoria,SUM(precio*stock) AS valor FROM productos GROUP BY categoria ORDER BY categoria'],
 ['Clientes con varias ventas','Lista cliente_id y total de ventas para clientes con más de una venta.','SELECT cliente_id,COUNT(*) AS total FROM ventas GROUP BY cliente_id HAVING COUNT(*)>1 ORDER BY cliente_id'],
 ['Ventas de enero','Lista id de ventas de enero de 2026.','SELECT id FROM ventas WHERE fecha>=\'2026-01-01\' AND fecha<\'2026-02-01\' ORDER BY id'],
 ['Precios sobre media','Lista nombre de productos con precio superior al promedio.','SELECT nombre FROM productos WHERE precio>(SELECT AVG(precio) FROM productos) ORDER BY id'],
 ['Stock máximo','Lista nombre de productos con stock máximo.','SELECT nombre FROM productos WHERE stock=(SELECT MAX(stock) FROM productos) ORDER BY id'],
 ['Ventas sobre promedio','Lista id de ventas con cantidad superior al promedio.','SELECT id FROM ventas WHERE cantidad>(SELECT AVG(cantidad) FROM ventas) ORDER BY id'],
 ['Conteo incluyendo ceros','Lista nombre y cantidad de ventas de cada cliente como total.','SELECT c.nombre,COUNT(v.id) AS total FROM clientes c LEFT JOIN ventas v ON v.cliente_id=c.id GROUP BY c.id,c.nombre ORDER BY c.id'],
 ['Ingreso acumulado','Lista id e ingreso acumulado por fecha como acumulado.','SELECT v.id,SUM(v.cantidad*p.precio) OVER (ORDER BY v.fecha,v.id) AS acumulado FROM ventas v JOIN productos p ON p.id=v.producto_id ORDER BY v.fecha,v.id'],
 ['Ranking de precios','Lista nombre y rango de precio descendente como rango, ordena por rango e id.','SELECT nombre,DENSE_RANK() OVER (ORDER BY precio DESC) AS rango FROM productos ORDER BY rango,id'],
 ['Venta anterior','Lista id y cantidad anterior como anterior por fecha.','SELECT id,LAG(cantidad) OVER (ORDER BY fecha,id) AS anterior FROM ventas ORDER BY fecha,id'],
 ['Resumen de ingresos','Usa una CTE de ingresos por cliente y lista cliente_id e ingreso ordenados por id.','WITH ingresos AS (SELECT v.cliente_id,SUM(v.cantidad*p.precio) AS ingreso FROM ventas v JOIN productos p ON p.id=v.producto_id GROUP BY v.cliente_id) SELECT cliente_id,ingreso FROM ingresos ORDER BY cliente_id'],
 ['Porcentaje de stock','Lista nombre y porcentaje del stock total como porcentaje por id.','SELECT nombre,100.0*stock/(SELECT SUM(stock) FROM productos) AS porcentaje FROM productos ORDER BY id'],
 ['Última venta por cliente','Lista cliente_id y última fecha como ultima.','SELECT cliente_id,MAX(fecha) AS ultima FROM ventas GROUP BY cliente_id ORDER BY cliente_id'],
 ['Productos vendidos distintos','Lista nombre y número de productos distintos comprados como distintos para cada cliente.','SELECT c.nombre,COUNT(DISTINCT v.producto_id) AS distintos FROM clientes c LEFT JOIN ventas v ON v.cliente_id=c.id GROUP BY c.id,c.nombre ORDER BY c.id']
];
export const sqlChallenges=queries.slice(0,50).map(([title,description,solution],i)=>({
 id:'reto-sql-'+(i+1),track:'sql',n:i+1,title,description,solution,
 level:i<15?'Inicial':i<32?'Intermedio':'Avanzado',
 starter:'-- Escribe tu consulta aquí\n',checks:solution,
 hint:'Revisa las tablas disponibles y el orden solicitado.'
}));

const themes=['Cursos','Productos','Pedidos','Tareas','Eventos'];
const patterns=[
 ['Tarjeta','Crea una tarjeta article con un h2 y una descripción p.','return <article><h2>{nombre}</h2><p>Disponible</p></article>;',[{label:'Título de tarjeta',selector:'article h2',text:null}]],
 ['Contador','Crea un contador que empiece en cero y aumente al pulsar el botón.','const [n,setN]=useState(0); return <section><output>{n}</output><button onClick={()=>setN(v=>v+1)}>Sumar</button></section>;',[{label:'Incrementa',selector:'output',text:'1',actions:[{type:'click',selector:'button'}]}]],
 ['Lista','Representa tres elementos en una lista ul.','return <ul>{[nombre,"Segundo","Tercero"].map(x=><li key={x}>{x}</li>)}</ul>;',[{label:'Tres elementos',selector:'ul li',count:3}]],
 ['Formulario','Crea un input controlado y refleja su valor en output.','const [v,setV]=useState(""); return <section><input value={v} onChange={e=>setV(e.target.value)}/><output>{v}</output></section>;',[{label:'Entrada reflejada',selector:'output',text:'Ana',actions:[{type:'input',selector:'input',value:'Ana'}]}]],
 ['Alternar','Crea un botón que alterne el texto Activo e Inactivo en output.','const [on,setOn]=useState(false); return <section><output>{on?"Activo":"Inactivo"}</output><button onClick={()=>setOn(v=>!v)}>Cambiar</button></section>;',[{label:'Estado activo',selector:'output',text:'Activo',actions:[{type:'click',selector:'button'}]}]],
 ['Eliminar','Muestra dos elementos y un botón que elimine el último.','const [items,setItems]=useState([nombre,"Segundo"]); return <section><ul>{items.map(x=><li key={x}>{x}</li>)}</ul><button onClick={()=>setItems(a=>a.slice(0,-1))}>Eliminar</button></section>;',[{label:'Queda un elemento',selector:'li',count:1,actions:[{type:'click',selector:'button'}]}]],
 ['Filtro','Filtra una lista según el texto del input.','const [q,setQ]=useState(""); return <section><input value={q} onChange={e=>setQ(e.target.value)}/><ul>{[nombre,"Segundo"].filter(x=>x.toLowerCase().includes(q.toLowerCase())).map(x=><li key={x}>{x}</li>)}</ul></section>;',[{label:'Filtra Segundo',selector:'li',text:'Segundo',count:1,actions:[{type:'input',selector:'input',value:'segundo'}]}]],
 ['Agregar','Agrega el texto de input a una lista al pulsar el botón.','const [v,setV]=useState(""); const [a,setA]=useState([nombre]); return <section><input value={v} onChange={e=>setV(e.target.value)}/><button onClick={()=>{if(v.trim()){setA(x=>[...x,v.trim()]);setV("")}}}>Agregar</button><ul>{a.map((x,i)=><li key={i}>{x}</li>)}</ul></section>;',[{label:'Agrega un elemento',selector:'li',count:2,actions:[{type:'input',selector:'input',value:'Nuevo'},{type:'click',selector:'button'}]}]],
 ['Cantidad','Muestra en output la cantidad de elementos de la lista inicial.','const a=[nombre,"Segundo","Tercero"]; return <section><output>{a.length}</output></section>;',[{label:'Cantidad inicial',selector:'output',text:'3'}]],
 ['Selección','Crea dos botones que seleccionen un elemento y lo muestren en output.','const [v,setV]=useState(""); return <section><button onClick={()=>setV(nombre)}>Primero</button><button onClick={()=>setV("Segundo")}>Segundo</button><output>{v}</output></section>;',[{label:'Selecciona primero',selector:'output',actions:[{type:'click',selector:'button'}]}]]
];
const advancedPatterns=[
 ['Agregar y validar','Agrega texto no vacío a una lista. El input debe limpiarse al agregar.',
  'const [v,setV]=useState(""); const [a,setA]=useState([nombre]); return <section><input value={v} onChange={e=>setV(e.target.value)}/><button onClick={()=>{if(v.trim()){setA(old=>[...old,v.trim()]);setV("")}}}>Agregar</button><ul>{a.map((x,i)=><li key={i}>{x}</li>)}</ul></section>','li',2,null,[{type:'input',selector:'input',value:'Nuevo'},{type:'click',selector:'button'}]],
 ['Evitar vacíos','Evita agregar un elemento si el input está vacío.',
  'const [v,setV]=useState(""); const [a,setA]=useState([nombre]); return <section><input value={v} onChange={e=>setV(e.target.value)}/><button onClick={()=>{if(v.trim())setA(old=>[...old,v.trim()])}}>Agregar</button><ul>{a.map((x,i)=><li key={i}>{x}</li>)}</ul></section>','li',1,null,[{type:'click',selector:'button'}]],
 ['Filtro sin mayúsculas','Filtra nombre y Segundo sin distinguir mayúsculas.',
  'const [v,setV]=useState(""); return <section><input value={v} onChange={e=>setV(e.target.value)}/><ul>{[nombre,"Segundo"].filter(x=>x.toLowerCase().includes(v.toLowerCase())).map(x=><li key={x}>{x}</li>)}</ul></section>','li',1,'Segundo',[{type:'input',selector:'input',value:'SEGUNDO'}]],
 ['Contador limitado','Incrementa un contador hasta un máximo de 2.',
  'const [n,setN]=useState(0);return <section><output>{n}</output><button onClick={()=>setN(v=>Math.min(2,v+1))}>Sumar</button></section>','output',1,'2',Array.from({length:3},()=>({type:'click',selector:'button'}))],
 ['Restablecer','Incrementa y permite volver a cero con el segundo botón.',
  'const [n,setN]=useState(0);return <section><output>{n}</output><button onClick={()=>setN(v=>v+1)}>Sumar</button><button onClick={()=>setN(0)}>Reiniciar</button></section>','output',1,'0',[{type:'click',selector:'button:first-of-type'},{type:'click',selector:'button:last-of-type'}]],
 ['Seleccionar elemento','Selecciona el segundo elemento y muestra su nombre.',
  'const [v,setV]=useState("");return <section><button onClick={()=>setV(nombre)}>Primero</button><button onClick={()=>setV("Segundo")}>Segundo</button><output>{v}</output></section>','output',1,'Segundo',[{type:'click',selector:'button:last-of-type'}]],
 ['Marcar y desmarcar','Alterna una selección dos veces y vuelve a Inactivo.',
  'const [v,setV]=useState(false);return <section><output>{v?"Activo":"Inactivo"}</output><button onClick={()=>setV(x=>!x)}>Cambiar</button></section>','output',1,'Inactivo',[{type:'click',selector:'button'},{type:'click',selector:'button'}]],
 ['Eliminar del listado','Elimina el primer elemento y conserva el segundo.',
  'const [a,setA]=useState([nombre,"Segundo"]);return <section><button onClick={()=>setA(x=>x.slice(1))}>Eliminar</button><ul>{a.map(x=><li key={x}>{x}</li>)}</ul></section>','li',1,'Segundo',[{type:'click',selector:'button'}]],
 ['Formulario acumulado','Suma al contador el número de caracteres ingresados.',
  'const [v,setV]=useState("");const [n,setN]=useState(0);return <section><input value={v} onChange={e=>setV(e.target.value)}/><button onClick={()=>setN(x=>x+v.length)}>Sumar</button><output>{n}</output></section>','output',1,'3',[{type:'input',selector:'input',value:'abc'},{type:'click',selector:'button'}]],
 ['Lista y total','Muestra el total de elementos tras añadir uno.',
  'const [a,setA]=useState([nombre]);return <section><button onClick={()=>setA(x=>[...x,"Nuevo"])}>Agregar</button><output>{a.length}</output><ul>{a.map((x,i)=><li key={i}>{x}</li>)}</ul></section>','output',1,'2',[{type:'click',selector:'button'}]]
].map(([name,description,body,selector,count,text,actions])=>[name,description,body,[{label:name,selector,count,...(text===null?{}:{text}),actions}]]);
export const reactChallenges=themes.flatMap((theme,t)=>(t<2?patterns:advancedPatterns).map(([name,description,body,checks],p)=>{
 const nombre=theme;
 const actual=checks.map(c=>({...c}));
 if(t<2&&p===0)actual[0].text=nombre;
 if(t<2&&p===9)actual[0].text=nombre;
 return {id:'reto-react-'+(t*10+p+1),track:'react',n:t*10+p+1,title:name+' de '+theme.toLowerCase(),description,
 level:t<2?'Inicial':t<4?'Intermedio':'Avanzado',checks:actual,
 starter:'import React, {useState} from "react";\nconst nombre='+JSON.stringify(nombre)+';\nexport default function App(){\n  return <main></main>;\n}\n',
 solution:'import React, {useState} from "react";\nconst nombre='+JSON.stringify(nombre)+';\nexport default function App(){\n  '+body+'\n}\n',
 hint:'Usa el componente funcional y, cuando corresponda, useState para actualizar la interfaz.'};
}));
export const challenges=[...algorithmChallenges,...sqlChallenges,...reactChallenges];
export const getChallenge=id=>challenges.find(c=>c.id===id);
