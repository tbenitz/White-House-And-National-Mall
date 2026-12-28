import {ShapeUtils,Vector2} from '../vendor/three.module.min.js'
const url=new URL('../assets/district.gz',import.meta.url)
async function bytes(){
 // Save a versioned, compressed district locally. All storage paths are optional.
 let db,dir,key='district-20261227-v4'
 try{
  dir=await navigator.storage.getDirectory()
  const file=await (await dir.getFileHandle(key)).getFile()
  if(file.size>400000)return await file.arrayBuffer()
 }catch{}
 try{
  db=await new Promise((ok,no)=>{let r=indexedDB.open('MallFieldGuide',1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>ok(r.result);r.onerror=no})
  const v=await new Promise((ok,no)=>{let r=db.transaction('data').objectStore('data').get(key);r.onsuccess=()=>ok(r.result);r.onerror=no})
  if(v)return v
 }catch{}
 let r=await fetch(url);if(!r.ok)throw Error('District download failed')
 let a=await r.arrayBuffer()
 try{if(!dir)throw Error();let h=await (await dir.getFileHandle(key,{create:true})).createWritable();await h.write(a);await h.close()}
 catch{try{db.transaction('data','readwrite').objectStore('data').put(a,key)}catch{}}
 return a
}
async function load(){
 const raw=await bytes(), blob=new Blob([raw])
 const D=await (new Response(new Uint8Array(raw)[0]===31?blob.stream().pipeThrough(new DecompressionStream('gzip')):blob)).json()
 const {buildings,height}=D
 postMessage({type:'data',D})
 let cells=new Map()
 for(let [id,name,h,source,outer,holes]of buildings){
  if([26765041,26765042,1029355,66418612,905917535,66418924].includes(id))continue
  let [X,Z]=outer[0],key=Math.floor(X/255)*100+Math.floor(Z/255)
  if(!cells.has(key))cells.set(key,{pos:[],uv:[],color:[],walls:[]})
  let {pos,uv,color,walls}=cells.get(key)
  let y=height[Math.max(0,Math.min(640,Math.round((X+2048)/8)))+641*Math.max(0,Math.min(360,Math.round((Z+1536)/8)))]/20
  let top=y+h,col=h<12?[[.72,.42,.30],[.48,.30,.25],[.79,.68,.54],[.84,.8,.69]][id%4]:[[.86,.79,.67],[.92,.91,.83],[.78,.74,.67],[.9,.84,.74],[.83,.8,.76]][id%5]
  const v=(x,y,z,u,t,c)=>{pos.push(x,y,z);uv.push(u,t);color.push(...c)}
  const poly=[outer,...holes].map(a=>a.slice(0,-1).map(([x,z])=>new Vector2(x,z)))
  try{
   let f=ShapeUtils.triangulateShape(poly[0],poly.slice(1)),p=poly.flat()
   for(let tri of f)for(let k of [2,1,0]){let a=p[tri[k]];v(a.x,top,a.y,.008,.03,[.42,.42,.39])}
  }catch{}
  for(let path of [outer,...holes])for(let i=1;i<path.length;i++){
   let [x,z]=path[i-1],[a,b]=path[i],w=Math.hypot(x-a,z-b)
   if(w<.05)continue
   let u=w<2?.04:Math.round(w/(h<15?2.6:3.75)),n=Math.max(1,Math.round(h/3.9)),low=y-5
   for(let k of [0,1,2,0,2,3]){
    let right=k===1||k===2,hi=k>=2
    v(right?a:x,hi?top:low,right?b:z,right?u:0,hi?n:-5*n/h,col)
   }
   walls.push([(x+a)/2,(z+b)/2,w,.35,low,top,Math.atan2(z-b,a-x)])
  }
 }
 for(let cell of cells.values()){
  let buffers=[]
  for(let k of ['pos','uv','color']){cell[k]=new Float32Array(cell[k]);buffers.push(cell[k].buffer)}
  postMessage({type:'block',cell},buffers)
 }
 postMessage({type:'done'})
}
load().catch(e=>postMessage({type:'error',message:String(e)}))
