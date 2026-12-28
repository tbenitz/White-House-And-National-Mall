import {T,tau,clamp,rng} from './kit.js'
import {texture,canvas} from './land.js'
const shape=r=>r.map(([x,z])=>new T.Vector2(x,-z))
export async function hydrology(W,cfg,gpu){
 const water=new T.Group();W.scene.add(water)
 const rt=gpu?new T.RenderTarget():new T.WebGLRenderTarget()
 rt.texture.type=T.HalfFloatType
 const mirror=new T.PerspectiveCamera()
 const surfaces=[],edges=[]
 const noise=texture('grain.webp',T.NoColorSpace)
 const clk={value:0},wind={value:1},teal={value:new T.Color()},size={value:new T.Vector2()},useMirror={value:0}
 const m=new T.MeshBasicMaterial({color:0xffffff})
 let shader=m
 if(gpu){
  const {MeshBasicNodeMaterial}=await import('three/webgpu')
  const {texture:tx,screenUV,uniform,vec2,positionWorld,mix}=await import('three/tsl')
  let t=uniform(0),strength=uniform(1),base=uniform(teal.value),use=uniform(0)
  W.anim.push(()=>{t.value=clk.value;strength.value=wind.value;use.value=useMirror.value})
  shader=new MeshBasicNodeMaterial()
  let n=tx(noise,positionWorld.xz.mul(.074).add(vec2(t.mul(.048),t.mul(.013)))).rg.sub(.5)
  shader.colorNode=mix(base,tx(rt.texture,vec2(screenUV.x,screenUV.y.oneMinus()).add(n.mul(.046).mul(strength))).rgb,use.mul(.66))
 }else m.onBeforeCompile=s=>{
   s.uniforms={...s.uniforms,reflection:{value:rt.texture},nmap:{value:noise},teal,clk,wind,size,useMirror}
   s.vertexShader='varying vec3 lakePos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlakePos=(modelMatrix*vec4(position,1.)).xyz;')
   s.fragmentShader='varying vec3 lakePos;uniform vec3 teal;uniform float wind,clk,useMirror;uniform vec2 size;uniform sampler2D reflection,nmap;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    vec2 co=gl_FragCoord.xy/size;
    vec2 n=texture2D(nmap,lakePos.xz*.074+vec2(.048,.013)*clk).rg-.51;
    n+=texture2D(nmap,lakePos.zx*.19-vec2(.006,.027)*clk).gr*.42-.215;
    float f=1.-abs(normalize(cameraPosition-lakePos).y);
    vec2 st=vec2(co.x,1.-co.y)+wind*n*vec2(.019,.061);
    vec3 refl=texture2D(reflection,clamp(st,.002,.998)).rgb;
    diffuseColor.rgb=mix(teal*(1.+n.y*.98),refl,useMirror*(.34+.46*f));
    diffuseColor.rgb+=vec3(max(0.,n.x-.166)*max(0.,n.y)*1.9);
   `)
 }
 const rock=0xbcb3a3
 for(let [id,ring,holes]of W.D.lakes){
  if([990976601,990977037,348428680,574712094].includes(id))continue
  let p=new T.Shape(shape(ring));for(let hole of id===12360820?[]:holes)p.holes.push(new T.Path(shape(hole)))
  let geo=new T.ShapeGeometry(p);geo.rotateX(-Math.PI/2);geo.computeBoundingBox()
  const box=geo.boundingBox,center=box.getCenter(new T.Vector3())
  let y=[1858408,26755238,5991610,9370920].includes(id)?.44:W.ground(center.x,center.z)+.078
  const ob=new T.Mesh(geo,shader);ob.position.y=y;water.add(ob)
  if(box.max.x-box.min.x>50)surfaces.push({box,y})
  if(id===990979896||id===24238580){
   let b=W.make(0,0,'Pool edge',y)
   for(let i=1;i<ring.length;i++){
    let [x,z]=ring[i-1],[a,k]=ring[i],d=Math.hypot(a-x,k-z),r=Math.atan2(z-k,a-x)
    b.box((x+a)/2,.033,(z+k)/2,d+.09,.175,.66,rock,r)
    if(d>3)for(let j=1;j<d;j+=2.5)b.box(x+(a-x)*j/d,.121,z+(k-z)*j/d,.018,.005,.65,0x7d786d,r)
   }
   if(id===990979896){
    for(let s of [-1,1])b.box(-814.1,-.045,13.7+s*28.5,618,.11,6.4,0xd3ccbe,.0168)
    b.wall(-814,13.7,616,48,-1,.93,.0168)
   }
   edges.push(b.finish())
  }
 }
 let frame=0,prev='',old=new T.Vector3()
 W.reflect=(renderer,camera,t,day,force=false)=>{
  let sz=renderer.getDrawingBufferSize(size.value),ar=sz.y/sz.x
  wind.value=cfg.weather.includes('rain')?2.3:cfg.weather==='Thunderstorms'?3:.95
  clk.value=t;teal.value.setRGB(.055*day+.009,.153*day+.022,.197*day+.027)
  const pos=camera.position
  let closest=Infinity,y=0
  for(let a of surfaces){
   const dx=Math.max(0,a.box.min.x-pos.x,pos.x-a.box.max.x),dz=Math.max(0,a.box.min.z-pos.z,pos.z-a.box.max.z)
   const d=dx*dx+dz*dz+(a.y<1?60000:0)
   if(d<closest){closest=d;y=a.y}
  }
  useMirror.value=cfg.reflection&&pos.y>y+.08&&closest<650*650?1:0
  if(!useMirror.value)return
  let w=force?Math.min(2048,sz.x):cfg.reflection
  let key=[camera.rotation.x,camera.rotation.y,camera.fov,w,ar,cfg.time,cfg.weather,cfg.month].join('/')
  if(!force&&key===prev&&old.distanceTo(pos)<.012&&frame++%30!==0)return
  prev=key;old.copy(pos)
  rt.setSize(w,Math.max(1,Math.round(w*ar)))
  mirror.copy(camera);mirror.position.y=2*y-pos.y
  mirror.rotation.set(-camera.rotation.x,camera.rotation.y,0,'YXZ')
  mirror.near=.12;mirror.updateProjectionMatrix()
  for(let ob of edges)ob.visible=false;water.visible=false
  // Oblique near plane keeps the underside of coping stones out of the mirror.
  let clip=new T.Plane(new T.Vector3(0,1,0),-y-.01)
  mirror.updateMatrixWorld();clip.applyMatrix4(mirror.matrixWorldInverse)
  let c=new T.Vector4(...clip.normal.toArray(),clip.constant),e=mirror.projectionMatrix.elements
  let q=new T.Vector4((Math.sign(c.x)+e[8])/e[0],(Math.sign(c.y)+e[9])/e[5],-1,(1+e[10])/e[14])
  c.multiplyScalar((gpu?1:2)/c.dot(q))
  e[2]=c.x;e[6]=c.y;e[10]=c.z+(gpu?0:1);e[14]=c.w
  renderer.setRenderTarget(rt);renderer.render(W.scene,mirror)
  renderer.setRenderTarget(null);for(let ob of edges)ob.visible=true;water.visible=true
 }
 // Individual fountain particles trace ballistic arcs from the rim toward the jet basin.
 const R=rng(785),mist=canvas(32,32,c=>{
  let g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,32,32)
 })
 const spray=new T.PointsMaterial({size:.128,map:mist,transparent:true,depthWrite:false,opacity:.76,color:0xceefff})
 let count=0
 W.anim.push((t,dt,pos)=>{
  while(count<W.fountains.length){
   const [x,y,z,r,rz=r]=W.fountains[count++],n=Math.max(230,Math.floor(120*r)),pts=new Float32Array(3*n),a=new T.BufferGeometry(),pars=[]
   for(let i=0;i<n;i++){
    let q=tau*(i%32)/32,b=i%7===0
    pars.push([Math.cos(q),Math.sin(q),R(),b?.08:.89,b?Math.min(4.5,r*.77):Math.min(2.4,r*.54),R()*.025])
   }
   let attr=new T.BufferAttribute(pts,3).setUsage(T.DynamicDrawUsage);a.setAttribute('position',attr)
   let ob=new T.Points(a,spray);ob.position.set(x,y,z);ob.frustumCulled=false;W.scene.add(ob)
   W.anim.push((time,dt,p)=>{
    ob.visible=Math.hypot(x-p.x,z-p.z)<270;if(!ob.visible)return
    for(let j=0;j<n;j++){
     let [c,s,d,dist,h,u]=pars[j],f=(d+time*1.08)%1,l=dist*(1-.6*f)+u
     attr.setXYZ(j,r*l*c,h*4*f*(1-f)+u*2,rz*l*s)
    }
    attr.needsUpdate=true
   })
  }
 })
}
