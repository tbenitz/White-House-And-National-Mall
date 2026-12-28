import {T,tau,rad,rng} from './kit.js'
import {bob,canvas,texture} from './land.js'
import {lincoln} from './lincoln.js'
import {president} from './president.js'
import {capitol} from './capitol.js'
const limestone=0xe1d8c4,cream=0xf3efe3,slate=0x555c59,bronze=0x5c594a
function sign(b,x,z,direction,title){
 let y=0
 for(let k of [-1,1])b.box(x+k*Math.cos(direction),.7,z-k*Math.sin(direction),.06,1.4,.06,slate)
 b.box(x,1.14,z,2.16,.52,.08,0x3b463c,direction)
 b.label(title,x+.045*Math.sin(direction),1.14,z+.045*Math.cos(direction),2,.27,direction,'#ffffff')
}
async function monument(W){
 const b=W.make(3.1,1,'Washington Monument'),model=await bob('monument')
 b.stop('monument','Washington Monument',-184.1,0,4,89,21,'The change in marble near the 150-foot mark records a long pause in construction. Walk around the plaza to the east entrance for the elevator.')
 W.stops.at(-1).y=W.ground(-181,5)
 b.stop('wamoLift','Monument elevator',10,.13,0,270,4,'Use the elevator control here to visit the 500-foot observation level.')
 b.stop('wamoTop','Observation level',-3.84,152.39,1.55,270,-8,'Eight openings look out over Washington from 500 feet up. Move along the perimeter for different views. Return using the central elevator.')
 b.door('Take elevator to 500 ft',9,.13,0,'wamoTop',3.9)
 b.door('Descend to the plaza',-1.4,152.39,0,'wamoLift',2.1)
 b.cyl(0,0,0,51,51,.17,limestone,96)
 b.floor(0,0,77,77,.095)
 let stone=texture('ashlar.webp')
 model.traverse(o=>{
  if(!o.isMesh)return
  let g=o.geometry,p=g.attributes.position,n=g.attributes.normal,uv=[]
  for(let i=0;i<p.count;i++)uv.push((Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i))/10,p.getY(i)/5)
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  o.material.map=stone;o.material.color.multiplyScalar(1.68);o.material.bumpMap=stone;o.material.bumpScale=.14
  o.castShadow=o.receiveShadow=true
 })
 b.root.add(model);b.wall(0,0,16.6,16.6,-1,150)
 b.detail(d=>{
  d.box(0,152.34,0,8.89,.1,8.89,0x887964);d.floor(0,0,8.9,8.9,152.39)
  d.box(0,153.83,0,2.3,3.04,2.3,0xa8a399);d.wall(0,0,2.3,2.3,151,158)
  d.box(-1.17,153.48,0,.07,2.22,1.61,slate);d.label('ELEVATOR',-1.23,154.82,0,1.42,.26,-Math.PI/2,'#ffffff')
  d.box(6.1,2.7,0,.3,5.4,3,0x343737);d.box(6.3,1.5,0,.11,2.98,2.27,0x907550)
  d.label('OBSERVATION LEVEL',6.32,3.9,0,2.8,.33,Math.PI/2,'#f6e8c9')
  for(let i=0;i<4;i++){
   let t=i*Math.PI/2,s=Math.sin(t),c=Math.cos(t)
   d.wall(4.53*s,4.53*c,9,.17,151,158,t)
   for(let k of [-1.55,1.55]){
    d.box(s*4.16+c*k,152.915,c*4.16-s*k,1.42,.066,.58,bronze,t)
    d.box(s*3.51+c*k,155.13,c*3.51-s*k,1.5,.055,.2,d.lit,t)
   }
   d.label(['SOUTH','EAST','NORTH','WEST'][i],4.39*s,154.49,4.39*c,1.24,.28,t+Math.PI)
  }
  sign(d,24,6,.9,'Washington Monument')
 })
 const map=canvas(380,200,(c,w,h)=>{
  for(let j=0;j<13;j++){c.fillStyle=j%2?'#f5efea':'#a63445';c.fillRect(0,j*h/13,w,h/13+1)}
  c.fillStyle='#283e62';c.fillRect(0,0,152,108)
  c.fillStyle='white';for(let i=0;i<9;i++)for(let j=0;j<6-(i%2);j++)c.fillRect(10+25*j+(i%2)*12,6+i*11.8,4,4)
 })
 let flag=new T.PlaneGeometry(3,1.58,14,3);flag.translate(1.5,0,0)
 let m=new T.MeshLambertMaterial({map,side:T.DoubleSide}),flags=new T.InstancedMesh(flag,m,50),tmp=new T.Object3D()
 for(let i=0;i<50;i++){
  let a=i*tau/50,x=Math.sin(a)*39,z=Math.cos(a)*39
  b.cyl(x,3.84,z,.039,.075,7.7,0x726e60,7)
  b.ball(x,7.74,z,.083,.083,.083,0xb89144,6)
  tmp.position.set(x,6.8,z);tmp.rotation.y=.16+Math.sin(a*7)*.19;tmp.updateMatrix();flags.setMatrixAt(i,tmp.matrix)
 }
 b.root.add(flags)
 W.anim.push((t,dt,pos)=>{
  if(Math.hypot(pos.x,pos.z)>380)return
  let p=flag.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(3.7*p.getX(i)+p.getY(i)*.34-t*4.6)*.14*p.getX(i))
  p.needsUpdate=true;flag.computeVertexNormals()
 })
 b.finish()
}
function worldWar(W){
 let b=W.make(-454,9,'Memorials')
 b.stop('wwii','World War II Memorial',52,0,0,270,3,'Two arches and 56 pillars encircle the Rainbow Pool. The bronze wreaths represent American agriculture and industry.')
 b.stop('rainbow','Rainbow Pool',23,.1,0,270,2,'Walk the oval plaza between the Atlantic and Pacific pavilions.')
 const oval=(x,y,z,w,d,h,c)=>{
  const g=new T.CylinderGeometry(1,1,h,96);g.scale(w,1,d);b.mesh(g,c,x,y,z)
 }
 oval(0,-.06,0,47,78,.24,limestone);oval(0,.095,0,22,36,.13,0xbfb6a3);oval(0,.17,0,21,35,.058,0x49878f)
 W.fountains.push([b.x,b.base+.2,b.z,21,35])
 for(let i=0;i<56;i++){
  let a=(Math.floor(i/14)*Math.PI/2)+.205+(i%14)*1.159/13,x=Math.cos(a)*38,z=Math.sin(a)*62,r=Math.atan2(-x,-z),s=Math.sin(r),c=Math.cos(r)
  b.box(x,.22,z,2.9,.4,1.7,0xccc2b1,r);b.box(x,2.77,z,2.16,5.12,.88,limestone,r)
  b.box(x+s*.46,2.8,z+c*.46,.34,4.69,.06,0x938d7e,r)
  b.wall(x,z,2,.95,-1,5.5,r)
  b.mesh(new T.TorusGeometry(.59,.14,5,18),bronze,x+s*.54,4.04,z+c*.54,r)
  b.detail(d=>{
   for(let k=0;k<20;k++){let q=k*tau/20;d.ball(x+s*.63+c*Math.cos(q)*.59,4.04+Math.sin(q)*.59,z+c*.63-s*Math.cos(q)*.59,.072,.152,.064,0x746e54,6,r,0,q+.5)}
  },145)
 }
 for(let s of [-1,1]){
  for(let k of [-1,1])for(let j of [-1,1]){
   b.box(4.5*k,5.5,s*64+3.5*j,2.24,11,2,limestone)
   b.wall(4.5*k,s*64+3.5*j,2.24,2)
  }
  b.box(0,11.53,64*s,11.3,2.3,9.1,limestone);b.box(0,12.89,64*s,11.88,.44,9.6,cream)
  b.label(s===-1?'ATLANTIC':'PACIFIC',0,11.53,59.4*s,8,1.04,s===-1?0:Math.PI)
  b.mesh(new T.TorusGeometry(2.52,.21,7,36),bronze,0,8.96,64*s,0,1.57)
 }
 b.box(-36,1.83,0,1,3.63,23,0x696257);b.wall(-36,0,1,23,-1,4)
 b.detail(d=>{
  for(let i=0;i<4048;i++)d.box(-35.475,.37+Math.floor(i/176)*.128,(i%176-87.5)*.125,.05,.066,.071,0xd7b259,0,.75)
  d.label('HERE WE MARK THE PRICE OF FREEDOM',-35.37,3.41,0,14,.32,Math.PI/2,'#f6f3dc')
 },115)
 b.finish()
}
function federal(W){
 const entries=[
  ['archives','National Archives',1072,-326,0,74,24,8,11,'The monumental south entrance faces Constitution Avenue.'],
  ['supreme','Supreme Court',2616,-127,-90,40,21,8,12,'The marble west portico faces the Capitol across First Street.'],
  ['library','Library of Congress',2591,88,-90,42,18,8,6,'The Thomas Jefferson Building combines a symmetrical façade and copper dome.'],
  ['agriculture','Department of Agriculture',458,130,180,42,15,8,7,'A columned portico faces the south edge of the Mall.'],
  ['commerce','Commerce Building',218,-321,0,78,22,14,6,'This long limestone block forms the western end of Federal Triangle.'],
  ['justice','Department of Justice',893,-320,0,64,21,12,5,'The main block surrounds a series of interior courts.'],
  ['triangle','Federal Triangle',375,-323,0,91,23,16,4,'Federal buildings follow the angles of Pennsylvania Avenue and the Mall.']
 ]
 for(let [id,title,x,z,yaw,w,h,num,d,note]of entries){
  let rot=yaw*rad,c=Math.cos(rot),s=Math.sin(rot),b=W.make(x,z,'Federal architecture')
  b.stop(id,title,s*53,W.ground(x+s*53,z+c*53)-b.base,c*53,(yaw+180)%360,11,note)
  const p=(u,v)=>[u*c+v*s,v*c-u*s]
  const box=(u,y,v,dx,dy,dz,color)=>{let [a,k]=p(u,v);b.box(a,y,k,dx,dy,dz,color,rot)}
  for(let i=0;i<17;i++)box(0,i*.147,d+3-i*.34,w+4,.18,7,limestone)
  for(let j=0;j<num;j++){
   let [a,k]=p((j/(num-1)-.5)*(w-3),d),r=h*.046
   b.cyl(a,h/2+1.2,k,r*.87,r,h-2.4,cream,12)
   b.cyl(a,h-.61,k,1.4*r,r*.8,1.2,cream,12);b.cyl(a,2.53,k,1.2*r,1.4*r,.48,limestone,12)
  }
  box(0,h+.92,d*.4,w,2.12,d*1.2+4,limestone);box(0,h+2.2,d*.4,w+1,.7,d*1.2+4.5,cream)
  let [tx,tz]=p(0,d*1.0+2.04)
  b.label(id==='supreme'?'EQUAL JUSTICE UNDER LAW':title.toUpperCase(),tx,h+.84,tz,w*.71,.92,rot)
  if(!['library','triangle','justice','commerce'].includes(id)){
   let f=new T.Shape();f.moveTo(-w/2,0);f.lineTo(w/2,0);f.lineTo(0,h*.254);f.closePath()
   let g=new T.ExtrudeGeometry(f,{depth:d+3,bevelEnabled:false})
   b.mesh(g,cream,-s,h+2.44,-c,rot)
  }
  if(id==='library'){
   b.cyl(65,27,0,18,19,7,limestone,16);b.ball(65,30,0,18,12,18,0x638278,28)
   b.cyl(65,42,0,2,3.4,3.3,0x5a746e);b.ball(65,44,0,1,2,1,0xc7a947)
  }
  b.finish()
 }
}
export async function district(W){
 for(let [id,title,group,x,z,dx,dz,yaw,pitch,fn,note] of [
  ['lincoln','Lincoln Memorial','Lincoln Memorial',-1292,23.5,101,0,270,8,lincoln,'Thirty-six Doric columns surround the chamber. Follow the steps to the statue or approach the museum entrance beside them.'],
  ['whitehouse','The White House','White House',-110.45,-906,0,84,0,5,president,'A historical view of the South Portico and the earlier East Wing, before the 2025 changes. Explore public rooms and a separate Oval Office exhibit.'],
  ['capitol','United States Capitol','U.S. Capitol',2284,-36.5,-172,0,90,14,capitol,'Look for the Statue of Freedom on the dome. Continue up the central western staircase to visit the Rotunda. The interior connections are interpretive.']
 ]){
  let b=W.make(x,z,group)
  b.stop(id,title,dx,W.ground(x+dx,z+dz)-b.base,dz,yaw,pitch,note)
  fn(b);b.finish()
 }
 await monument(W);worldWar(W);federal(W)
 const positions=[
  ['pool','Lincoln Reflecting Pool',-1126,20.4,89.02,2.0,'A long reflecting surface connects the east-facing Lincoln Memorial to the World War II Memorial. Look along the water toward the Washington Monument.'],
  ['poolWest','Lincoln Memorial vista',-965,-12.8,264,3,'Look west across the water to the memorial chamber.'],
  ['lawn','National Mall',819,-46,89,2,'Eight central lawns, bordered by broad gravel walks and elm groves, preserve the uninterrupted view east.'],
  ['capitolPool','Capitol Reflecting Pool',1816,-35,90,5,'The Grant Memorial frames the base of Capitol Hill beyond this pool.'],
  ['tidal','Tidal Basin',-309,297,162,0,'Set the month to March or April to explore the cherry blossom landscape.'],
  ['shore','Potomac River',-1466,34,250,0,'Beyond the memorial circle, the river curves around West Potomac Park.']
 ]
 for(let [id,title,x,z,a,p,note]of positions)W.make(x,z,'The Mall').stop(id,title,0,0,0,a,p,note)
}
