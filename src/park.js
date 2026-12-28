import {T,rng,tau,clamp,lit} from './kit.js'
import {texture,bob,canvas} from './land.js'
const R=rng(29894),shade=canvas(64,64,c=>{
 let g=c.createRadialGradient(32,32,0,32,32,31)
 g.addColorStop(0,'rgba(5,14,4,.64)');g.addColorStop(.58,'rgba(13,22,12,.29)');g.addColorStop(1,'rgba(13,22,12,0)')
 c.fillStyle=g;c.fillRect(0,0,64,64)
})
export function orchard(W,cfg){
 let list=W.trees
 for(let s of [-1,1])for(let row of [43,54,66,76])for(let x=310+R()*10;x<1714;x+=11.4){
  let z=-.0168*x+s*row
  if((x>1005&&x<1137&&z>23&&z<80)||(x>740&&x<880&&z>50&&z<97))continue
  if(W.surface(x,z)>155||Math.hypot(x-928,z-38)<19||[457,625,807,984,1157,1336,1536].some(a=>Math.abs(x-a)<8))continue
  list.push([x,z,0,12+R()*8])
 }
 // Additional allée along the two long shaded lanes of West Potomac Park.
 for(let x=-1113;x<-542;x+=10.5)for(let s of [-1,1])for(let row of [42,53]){
  let z=-.0168*x+s*row
  if(!list.some(p=>Math.abs(p[0]-x)<6&&Math.abs(p[1]-z)<6))list.push([x,z,0,12+R()*6])
 }
 const leaf=[0,1,2].map(n=>texture('elm'+n+'.webp'))
 const group=new Map(),clock={value:0}
 for(let [x,z,k,size] of list){
  if(!size&&(Math.hypot(x-928,z-38)<19||(x>740&&x<880&&z>50&&z<97)||(x>1005&&x<1137&&z>23&&z<80)))continue
  if(Math.abs(x+110)<242&&z<-330&&z>-1200&&!size)continue
  if(Math.abs(x)<55&&Math.abs(z)<55||Math.abs(x+814)<311&&Math.abs(z+.0168*x)<32)continue
  if(z>190&&z<1000&&x>-820&&x<170)k=1
  let h=size||((k?5:8)+R()*(k?5:10)),y=W.ground(x,z)
  let cell=Math.floor(x/480)*100+Math.floor(z/480)
  if(!group.has(cell))group.set(cell,[])
  group.get(cell).push({x,z,y,h,k,r:R()*tau,t:R(),w:h*(.82+R()*.39)})
  W.wall(x,z,.25,.25,y-.35,y+h*.25,0)
 }
 const mats=[0,1].map(i=>{
  let m=new T.MeshBasicMaterial({map:leaf[i],side:T.DoubleSide,alphaTest:.42})
  m.onBeforeCompile=s=>{
   s.uniforms.breeze=clock
   s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    vec3 transformed=position;
    transformed.x+=.007*sin(breeze*1.9+instanceMatrix[3].x*.42+uv.y*2.)*uv.y*uv.y;
   `)
  };return m
 })
 const shadowMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
 let blocks=[],g=new T.PlaneGeometry(1,1,1,3),flat=new T.PlaneGeometry(1,1),tmp=new T.Object3D()
 for(let arr of group.values()){
  let count=arr.length,planes=new T.InstancedMesh(g,mats[blocks.length%2],count*2),ao=new T.InstancedMesh(flat,shadowMat,count)
  planes.castShadow=true
  for(let i=0;i<count;i++){
   let {x,y,z,r,h,w}=arr[i]
   tmp.position.set(x,y+h*.492,z);tmp.scale.set(w,h,1)
   for(let a=0;a<2;a++){tmp.rotation.set(0,r+a*tau/4,0);tmp.updateMatrix();planes.setMatrixAt(i*2+a,tmp.matrix)}
   tmp.rotation.set(-Math.PI/2,0,0);tmp.position.set(x,y+.078,z);tmp.scale.set(w*1.13,w*1.13,1);tmp.updateMatrix();ao.setMatrixAt(i,tmp.matrix)
  }
  W.scene.add(planes,ao);blocks.push({arr,planes,ao})
 }
 const sunColor=new T.Color()
 W.foliage=(light=1)=>{
  const winter=[12,1,2].includes(cfg.month),fall=[10,11].includes(cfg.month)
  for(let i=0;i<2;i++)mats[i].map=leaf[winter?2:i]
  for(let {arr,planes,ao} of blocks){
   planes.count=Math.max(2,Math.floor(arr.length*cfg.density)*2);ao.count=planes.count/2
   for(let i=0;i<arr.length;i++){
    let {t,k}=arr[i],bloom=k&&[3,4].includes(cfg.month)
    let c=winter?0xb6afa6:bloom?(t<.5?0xffdcdf:0xffeff4):fall?[0xf8b23e,0xae4220,0xe5833e,0xd49d31,0x7e8d42][Math.floor(t*5)]:[0x70994d,0x91a949,0x52773c,0x758e38,0x557937,0x88a459][Math.floor(t*6)]
    sunColor.setHex(c).multiplyScalar(light*(bloom?2.7:1.6)*(winter?1.1:1))
    planes.setColorAt(i*2,sunColor);planes.setColorAt(i*2+1,sunColor)
   }
   planes.instanceColor.needsUpdate=true
  }
 }
 W.foliage()
 W.anim.push(t=>{clock.value=t*(/rain|storm/.test(cfg.weather)?2:1)})
 // A second, small set of physical branches gives trunks depth at eye level.
 let trunks=new T.InstancedMesh(new T.CylinderGeometry(.46,1,1,7),new T.MeshStandardMaterial({color:0x5c4e3b}),1000)
 W.scene.add(trunks);trunks.frustumCulled=false
 let prev=new T.Vector3(10000,0,0)
 W.anim.push((time,dt,pos)=>{
  if(prev.distanceTo(pos)<16)return
  prev.copy(pos);let n=0
  for(let {arr,planes,ao}of blocks){
   let a=arr[0],d=Math.hypot(a.x-pos.x,a.z-pos.z)
   ao.visible=d<980;planes.visible=d<2350||pos.y>100
   if(d>825)continue
   for(let i=0;i<planes.count/2&&n<995;i++){
    let {x,z,y,h,r}=arr[i];if(Math.hypot(x-pos.x,z-pos.z)>75)continue
    tmp.scale.set(.018*h,.36*h,.018*h);tmp.position.set(x,y+.17*h,z);tmp.rotation.set(0,r,0);tmp.updateMatrix();trunks.setMatrixAt(n++,tmp.matrix)
    for(let k=0;k<3;k++){
     let theta=r+2.09*k
     tmp.rotation.set(.63,theta,0,'YXZ');tmp.scale.set(.009*h,.29*h,.009*h)
     tmp.position.set(x+Math.sin(theta)*.081*h,y+.37*h,z+Math.cos(theta)*.081*h);tmp.updateMatrix();trunks.setMatrixAt(n++,tmp.matrix)
    }
   }
  }
  trunks.count=n;trunks.instanceMatrix.needsUpdate=true
 })
}
export async function furniture(W){
 const light=await bob('lantern'),cells=new Map()
 for(let [kind,x,z]of W.D.props){
  let i=Math.floor(x/180),j=Math.floor(z/180),k=i*100+j
  if(!cells.has(k))cells.set(k,[i*180+90,j*180+90,[]])
  cells.get(k)[2].push([kind,x,z])
 }
 for(let x=-1115;x<-510;x+=39)for(let s of [-1,1]){
  let z=s*32-x*.0168,i=Math.floor(x/180),j=Math.floor(z/180),a=cells.get(i*100+j)
  if(a)a[2].push(['street_lamp',x,z],['bench',x+3,z])
 }
 for(let [cx,cz,pts]of cells.values()){
  let b=W.make(cx,cz,'Public realm')
  b.detail(d=>{
   for(let [kind,X,Z]of pts){
    let x=X-cx,z=Z-cz,y=W.ground(X,Z)-b.base,c=0x3a4140
    if(kind==='bench'){d.bench(x,z,X<0&&Math.abs(Z)<110?(Z+X*.0168>0?Math.PI:0):Math.round(R()*4)*Math.PI/2);continue}
    if(kind==='street_lamp'){
     for(let o of light.children)if(o.isMesh)d.mesh(o.geometry,o.name==='lamp'?lit:c,x,y,z)
    }else if(kind==='traffic_signals'){
     d.cyl(x,y+2,z,.05,.086,4,c,7);d.box(x,y+3.55,z,.4,1.16,.39,0x252928)
     for(let i=0;i<3;i++)d.ball(x,y+3.9-i*.35,z+.19,.124,.124,.04,[0xf14b30,0x584329,0x203c2e][i],6)
     d.box(x,y+1.2,z,.18,.29,.2,0xffb644)
    }else if(kind==='bicycle_parking'){
     for(let i=-1;i<=1;i++){for(let a of [-.34,.34])d.cyl(x+i*.57,y+.42,z+a,.028,.028,.84,c,6)
      d.beam(x+i*.57,y+.84,z-.34,x+i*.57,y+.84,z+.34,.028,c,6)}
    }else if(kind==='shelter'){
     d.box(x,y+2.46,z,4.4,.18,1.7,c);d.box(x,y+1.24,z-.68,4,2.4,.05,d.glass)
     for(let a of [-2,2])d.box(x+a,y+1.24,z,.09,2.48,1.46,c)
    }else{
     let bin=kind==='waste_basket',r=bin?.3:.123
     d.cyl(x,y+.44,z,r,r*.95,.9,kind==='fire_hydrant'?0xbf4435:c,10)
     d.cyl(x,y+.95,z,r*.71,r*1.15,.14,0x757977,10)
     if(bin)d.box(x,y+.82,z+.29,.32,.17,.03,0x171c1c)
    }
   }
  },275)
 }
}
