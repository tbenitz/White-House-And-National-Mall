import * as T from 'three'
export {T}
export const tau=Math.PI*2,rad=Math.PI/180,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
export function rng(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
export const glass=new T.MeshStandardMaterial({color:0x466170,roughness:.22,metalness:.38})
export const lit=new T.MeshBasicMaterial({color:0xffeab7})
export const stone=new T.MeshStandardMaterial({roughness:.82})
const cache=new Map(), vec=new T.Vector3(), up=new T.Vector3(0,1,0), temp=new T.Object3D()
const geom=(id,fn)=>{if(!cache.has(id))cache.set(id,fn());return cache.get(id)}
const cube=new T.BoxGeometry(),panel=new T.PlaneGeometry()
export function foundation(D){
 const field=D.height
 function ground(x,z){
  let u=clamp((x+2048)/8,0,639.999),v=clamp((z+1536)/8,0,359.999),i=(u|0)+641*(v|0)
  u%=1;v%=1
  return ((field[i]*(1-u)+field[i+1]*u)*(1-v)+(field[i+641]*(1-u)+field[i+642]*u)*v)/20
 }
 const lod=[]
 const scene=new T.Scene(),stops=[],doors=[],trees=D.trees,details=[],wallMap=new Map(),interact=[],fountains=[],seats=[],floors=[],anim=[]
 function wall(x,z,w,d,y0,y1,rot){
  const a={x,z,w:w/2,d:d/2,y0,y1,c:Math.cos(rot),s:Math.sin(rot)}, r=Math.hypot(w,d)*.51+1
  for(let i=Math.floor((x-r)/32);i<=Math.floor((x+r)/32);i++)for(let j=Math.floor((z-r)/32);j<=Math.floor((z+r)/32);j++){
   let key=i*1000+j;if(!wallMap.has(key))wallMap.set(key,[]);wallMap.get(key).push(a)
  }
 }
 function blocked(x,y,z){
  for(const a of wallMap.get(Math.floor(x/32)*1000+Math.floor(z/32))||[]){
   if(y+.33>=a.y1||y+1.48<=a.y0)continue
   let u=x-a.x,v=z-a.z
   if(Math.abs(u*a.c-v*a.s)<a.w+.21&&Math.abs(u*a.s+v*a.c)<a.d+.21)return true
  }
  return false
 }
 function floor(x,z,y){
  let h=ground(x,z),under=y<h-8
  if(under)h=-Infinity
  for(const a of floors)if(Math.abs(x-a.x)<=a.w/2+.01&&Math.abs(z-a.z)<=a.d/2+.01){
   const f=a.y1+(a.y2-a.y1)*(.5+(a.axis==='x'?(x-a.x)/a.w:(z-a.z)/a.d))
   if(f>h&&f<=y+.49)h=f
  }
  return h
 }
 function make(x,z,group,base=ground(x,z),parent=scene,local=false){
  const root=new T.Group(),batch=new Map()
  root.name=group;if(!local)root.position.set(x,base,z)
  parent.add(root)
  function put(g,c,X,Y,Z,w,h,d,ry=0,rx=0,rz=0,quat=null){
   let mat=c?.isMaterial?c:stone, key=g.id+'/'+mat.id
   if(!batch.has(key))batch.set(key,{g,mat,entries:[]})
   temp.position.set(X,Y,Z);temp.scale.set(w,h,d)
   if(quat)temp.quaternion.copy(quat);else temp.rotation.set(rx,ry,rz,'YXZ')
   temp.updateMatrix()
   batch.get(key).entries.push([temp.matrix.clone(),mat===stone?new T.Color(c):null])
  }
  const b={root,glass,lit,x,z,base,group,
   box:(X,Y,Z,w,h,d,c,...r)=>put(cube,c,X,Y,Z,w,h,d,...r),
   cyl(X,Y,Z,rt,rb,h,c,n=16,...r){
    let s=Math.max(rt,rb,.00001),a=+(rt/s).toFixed(4),k=+(rb/s).toFixed(4)
    put(geom('c'+n+'/'+a+'/'+k,()=>new T.CylinderGeometry(a,k,1,n)),c,X,Y,Z,s,h,s,...r)
   },
   ball:(X,Y,Z,w,h,d,c,n=12,...r)=>put(geom('s'+n,()=>new T.SphereGeometry(1,n,Math.max(4,n>>1))),c,X,Y,Z,w,h,d,...r),
   mesh:(g,c,X=0,Y=0,Z=0,...r)=>put(g,c,X,Y,Z,1,1,1,...r),
   beam(X,Y,Z,A,B,C,r,c,n=8){
    vec.set(A-X,B-Y,C-Z);let len=vec.length()
    put(geom('beam'+n,()=>new T.CylinderGeometry(1,1,1,n)),c,(X+A)/2,(Y+B)/2,(Z+C)/2,r,len,r,0,0,0,new T.Quaternion().setFromUnitVectors(up,vec.normalize()))
   },
   label(text,X,Y,Z,w,h,ry=0,fg='#302819',bg='transparent'){
    const cv=document.createElement('canvas');cv.width=clamp(Math.ceil(w/h*80),128,1536);cv.height=96
    const ctx=cv.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,cv.width,96)
    ctx.fillStyle=typeof fg==='number'?'#'+new T.Color(fg).getHexString():fg;ctx.font='62px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,cv.width/2,52,cv.width*.94)
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
    put(panel,new T.MeshBasicMaterial({map,alphaTest:.32,polygonOffset:true,polygonOffsetFactor:-1}),X,Y,Z,w,h,1,ry)
   },
   wall:(X,Z,w,d,lo=-1,hi=99,r=0)=>wall(x+X,z+Z,w,d,base+lo,base+hi,r),
   floor:(X,Z,w,d,Y)=>b.ramp(X,Z,w,d,Y,Y),
   ramp:(X,Z,w,d,Y,V,axis='x')=>floors.push({x:x+X,z:z+Z,w,d,y1:base+Y,y2:base+V,axis}),
   stop:(id,title,X,Y,Z,yaw=0,pitch=0,note='')=>stops.push({id,title,group,x:x+X,y:base+Y,z:z+Z,yaw,pitch,note}),
   door:(name,X,Y,Z,target,r=3)=>doors.push({name,x:x+X,y:base+Y,z:z+Z,target,r}),
   tree:(X,Z,h,kind)=>trees.push([x+X,z+Z,kind==='cherry'?1:0,h]),
   bench:(X,Z,r=0)=>bench(b,X,Z,r),
   fountain:(X,Z,r)=>fountain(b,X,Z,r),
   detail(fn,range=270){details.push({x,z,range,build(){let d=make(x,z,group,base,root,true);fn(d);d.finish();return d.root}})},
   finish(){
    for(let {g,mat,entries}of batch.values()){
     let ob=new T.InstancedMesh(g,mat,entries.length)
     entries.forEach(([m,c],i)=>{ob.setMatrixAt(i,m);if(c)ob.setColorAt(i,c)})
     ob.castShadow=ob.receiveShadow=!mat.isMeshBasicMaterial
     root.add(ob)
     if(!local&&group!=='Pool edge'&&group!=='Visitor elevator'){
      if(!g.boundingSphere)g.computeBoundingSphere()
      // Retire sub-pixel trim and labels while preserving silhouette components.
      let max=0
      for(let [m]of entries)max=Math.max(max,g.boundingSphere.radius*m.getMaxScaleOnAxis())
      if(max<5||mat.isMeshBasicMaterial)lod.push({x,z,ob,range:mat.isMeshBasicMaterial?385:Math.max(233,max*460)})
     }
    }
    batch.clear()
    return root
   }}
  return b
 }
 function stream(pos,force=false){
  let n=0
  for(let o of lod)o.ob.visible=(pos.x-o.x)**2+(pos.z-o.z)**2<o.range**2
  for(let a of details){
   let near=Math.hypot(a.x-pos.x,a.z-pos.z)<a.range
   if(near&&!a.ob&&(force||n<1)){a.ob=a.build();n++}
   if(a.ob)a.ob.visible=near&&(!a.ob.userData.interior||pos.y<ground(pos.x,pos.z)-5)
  }
 }
 function bench(b,X,Z,r){
  let x=b.x+X,z=b.z+Z,y=ground(x,z),c=Math.cos(r),s=Math.sin(r),h=y-b.base
  for(let side of [-.77,.77]){
   let u=X+side*c,v=Z-side*s
   b.box(u,h+.25,v,.07,.5,.39,0x313834,r)
   b.box(u-.21*s,h+.65,v-.21*c,.06,.55,.07,0x313834,r)
  }
  for(let a of [-.16,0,.16]){b.box(X+s*a,h+.48,Z+c*a,1.92,.055,.146,0x8c6846,r);b.box(X-s*.23,h+.74+a*.8,Z-c*.23,1.92,.115,.05,0x765636,r)}
  seats.push({x,z,y,r});b.wall(X,Z,1.9,.49,h,h+.78,r)
 }
 function fountain(b,X,Z,r){
  let y=ground(b.x+X,b.z+Z)-b.base
  b.cyl(X,y+.18,Z,r,r+.08,.42,0xccc2af,48)
  b.cyl(X,y+.399,Z,r-.24,r-.24,.03,0x50979d,48)
  fountains.push([b.x+X,b.base+y+.425,b.z+Z,r])
 }
 return {D,scene,ground,stops,doors,trees,details,wall,blocked,floor,make,stream,interact,fountains,seats,floors,anim}
}
