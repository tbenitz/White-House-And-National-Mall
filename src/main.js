import {start,cfg} from './world.js'
import {T,clamp,rad} from './kit.js'
import {ui} from './ui.js'
import {soundscape} from './audio.js'
Object.assign(cfg,{adaptive:true,aperture:0,focus:20,resolution:1,time:16.5,volumes:{nature:.7,city:.4,steps:.7,weather:.6,water:.6,ride:.45}})
const $=q=>document.querySelector(q)
const getParams=()=>new URLSearchParams(location.search)
function failed(e){
 console.error(e)
 if(getParams().get('renderer')==='gpu'){location.replace('?renderer=gl'+location.hash);return}
 $('#loading').hidden=false;$('#phase').textContent='Could not open the scene. '+(e.message||e)+' · Use a static web server or GitHub Pages with WebGL 2 enabled.'
}
start().then(boot).catch(failed)
function boot(W){
 const {renderer,canvas,camera:C,ground,stops}=W,by=id=>stops.find(a=>a.id===id),keys=new Set()
 if(W.gpu)renderer.onDeviceLost=()=>failed(Error('Graphics device lost'))
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('#loading').hidden=false;$('#phase').textContent='Restoring the graphics context…'})
 canvas.addEventListener('webglcontextrestored',()=>location.reload())
 const audio=soundscape(W,cfg),P=new T.Vector3(),vel=new T.Vector3(),dir=new T.Vector3()
 let yaw=0,pitch=0,active,action,sitting=null,rideOffset=0,trip=null,cabin,step=0,inside=false,force=true,scale=1,presetScale=1
 let joyX=0,joyZ=0,up=0,t=0,last=performance.now(),frames=0,elapsed=0,uiTime=0,hud
 let glide=null
 const A={visit,tour,mapTo,mode,ride,use,capture,fullscreen,preset,sound}
 function sound(v){cfg.sound=v;audio.enable(v)}
 function preset(i){
  cfg.quality=i
  cfg.reflection=[0,640,1024,1536,1536][i];cfg.shadow=[0,1024,2048,2048,4096][i];cfg.density=[.48,.86,1,1,1][i]
  scale=presetScale=[.68,1,1.1,1.22,1.4][i]
  W.resize(scale);force=true
 }
 function reset(){glide=null;keys.clear();vel.set(0,0,0);sitting=null;cfg.riding=false;rideOffset=0;trip=null;if(cabin)cabin.visible=false;up=joyX=joyZ=0;force=true}
 function visit(id){
  const a=by(id)||by('pool');reset();active=a
  P.set(a.x,a.y,a.z);yaw=a.yaw;pitch=a.pitch
  W.stream(P,true)
  cfg.mode='walk';cfg.fov=a.id==='pool'?32:a.id==='monument'?62:insideScene(P)?67:56
  try{history.replaceState(null,'','#'+a.id)}catch{}
  canvas.focus({preventScroll:true})
 }
 function mapTo(x,z){
  reset();P.set(clamp(x,-1930,2950),ground(x,z)+90,clamp(z,-1450,1270))
  cfg.mode='fly';cfg.fov=59;yaw=0;pitch=-48;active=nearest(P)
 }
 function mode(next){
  glide=null
  if(next===cfg.mode&&!cfg.riding&&!sitting)return
  if(cfg.riding)visit('carousel')
  if(sitting)stand()
  if(next==='fly'){
   P.y=Math.max(P.y+9,ground(P.x,P.z)+14)
   pitch=-15;cfg.fov=60
  }else{
   let y=ground(P.x,P.z)
   if(W.surface(P.x,P.z)<25||W.blocked(P.x,y,P.z)){visit(active.id);return}
   P.y=y;pitch=0;cfg.fov=56
  }
  cfg.mode=next;vel.set(0,0,0);force=true
 }
 function nearest(p){
  let score=Infinity,best=by('pool')
  for(let a of stops){
   let d=(a.x-p.x)**2+(a.z-p.z)**2+((a.y-p.y)*2)**2
   if(d<score){best=a;score=d}
  }
  return best
 }
 function insideScene(p){
  let X=Math.abs(p.x+110.45),Z=p.z+906
  return p.y<ground(p.x,p.z)-5||X<25.4&&(Math.abs(Z)<12.8||X<5.4&&Z>12.8&&Z<16.3)&&p.y<25.8||
    Math.abs(p.x+1292)<18.5&&Math.abs(p.z-23.5)<28.5&&p.y<26||
    Math.abs(p.x-3)<6&&Math.abs(p.z-1)<6&&p.y>159&&p.y<170||!!trip
 }
 function ride(){
  if(cfg.riding){visit('carousel');return}
  cfg.riding=true;rideOffset=0;pitch=-7;cfg.fov=73;vel.set(0,0,0);active=by('carousel');hud.close()
 }
 function elevator(target){
  if(!cabin){
   let b=W.make(3.1,1,'Visitor elevator',0),c=0x91795b
   for(let s of [-1,1]){
    b.box(1.18*s,1.32,0,.09,2.64,2.43,c)
    b.box(0,1.32,1.18*s,2.42,2.62,.09,0x927354)
    b.box(s*.48,1.08,-1.122,.93,2.16,.05,0x5f7076)
    b.box(1.11*s,1,0,.05,.073,2.2,0xdec69a)
   }
   b.label('WASHINGTON   •   500 FT',0,2.36,-1.11,1.76,.22,0,'#ffeec9','#16252c')
   b.box(0,0,0,2.4,.08,2.4,0x424648);b.box(0,2.67,0,2.4,.085,2.4,b.lit)
   cabin=b.finish()
  }
  cabin.visible=true;trip={target,start:performance.now(),from:P.y,to:by(target).y}
  yaw=0;pitch=0;cfg.fov=65;vel.set(0,0,0)
 }
 // Pairs of camera and aim points, running along the public monument axis.
 const curve=a=>new T.CatmullRomCurve3(a.map(v=>new T.Vector3(...v)),false,'catmullrom',.39)
 const route=curve([[-1510,85,108],[-1330,66,29],[-1080,41,20],[-685,62,5],[-347,118,67],[-124,133,179],[118,114,124],[388,100,12],[711,87,-38],[1030,78,-57],[1360,68,-9],[1660,78,-26],[1925,80,-40],[2070,77,-25],[2154,100,70]])
 const aim=curve([[-1292,17,23],[-955,4,15],[-440,3,8],[3,32,1],[3,68,1],[3,97,1],[66,40,-95],[786,10,-84],[810,20,72],[1100,12,136],[1565,20,87],[2140,23,-52],[2284,46,-36],[2284,55,-36],[2284,58,-36]])
 function tour(){
  reset();cfg.mode='fly';cfg.fov=58;glide=0;hud.close()
 }
 function stand(){if(sitting)P.copy(sitting);sitting=null}
 function use(){
  if(glide!==null){glide=null;return}
  if(trip)return
  if(cfg.riding){hud.open('ride');return}
  if(sitting){stand();return}
  if(action?.seat){
   let {x,y,z,r}=action.seat
   sitting=P.clone();P.set(x,y-.35,z);yaw=180-r/rad;pitch=-3
  }else if(action?.target==='ride')hud.open('ride')
  else if(action?.target==='wamoTop'||action?.target==='wamoLift')elevator(action.target)
  else if(action?.target)visit(action.target)
 }
 function near(){
  if(glide!==null)return {name:"End aerial tour"}
  if(trip||cfg.mode==='fly')return
  if(cfg.riding)return {name:'Ride controls'}
  if(sitting)return {name:'Stand up'}
  let best=null,dmin=Infinity
  for(let a of W.doors){
   let d=Math.hypot(a.x-P.x,a.z-P.z,(a.y-P.y)*1.45)
   if(d<a.r&&d<dmin){best=a;dmin=d}
  }
  if(!best&&Math.hypot(P.x-928.1,P.z-37.65)<19)return {name:'Ride the carousel',target:'ride'}
  if(!best)for(let a of W.seats){if(Math.hypot(a.x-P.x,a.z-P.z,a.y-P.y)<1.9){best={name:'Sit on bench',seat:a};break}}
  return best
 }
 function move(dt){
  if(glide!==null){
   if(keys.size||joyX||joyZ||up){glide=null}
   else{
    glide=clamp(glide+dt/87)
    route.getPoint(glide,P)
    const eye=aim.getPoint(glide).sub(P)
    yaw=Math.atan2(eye.x,-eye.z)/rad
    pitch=Math.atan2(eye.y,Math.hypot(eye.x,eye.z))/rad
    active=nearest(P)
    if(glide===1)glide=null
    return
   }
  }
  let f=cfg.mode==='fly'
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
  yaw+=axis('ArrowRight','ArrowLeft')*dt*82
  pitch=clamp(pitch+axis('ArrowUp','ArrowDown')*dt*64,-89,89)
  if(trip){
   let u=clamp((performance.now()-trip.start)/4650),e=u*u*(3-2*u)
   P.set(3.1,trip.from+(trip.to-trip.from)*e,1)
   cabin.position.y=P.y
   $('#toast').hidden=false;$('#toast').textContent='Observation elevator  ·  '+Math.round((P.y-12.4)/.3048)+' ft'
   if(u>=1){let id=trip.target;$('#toast').hidden=true;visit(id)}
   return
  }
  if(cfg.riding){
   let a=W.ride()
   rideOffset+=axis('ArrowRight','ArrowLeft')*dt*77
   P.set(a.x,a.y-cfg.height,a.z);yaw=a.yaw+rideOffset;return
  }
  let x=axis('KeyD','KeyA')+joyX,z=axis('KeyW','KeyS')+joyZ
  if(sitting){if(x||z)stand();return}
  let speed=keys.has('ShiftLeft')||keys.has('ShiftRight')?(f?154:9.5):(f?36:3.5)
  const a=yaw*rad,c=Math.cos(a),s=Math.sin(a)
  dir.set(x*c+z*s,f?axis('KeyE','KeyQ')+up:0,x*s-z*c)
  dir.multiplyScalar(speed/Math.max(dir.length(),1))
  vel.lerp(dir,1-Math.exp(-(f?5:14)*dt))
  let dist=vel.length()*dt
  if(dist<.0001)return
  if(f){P.addScaledVector(vel,dt);P.y=clamp(P.y,ground(P.x,P.z)+.6,788)}
  else{
   const n=Math.max(1,Math.ceil(dist/.17)),old=P.clone()
   for(let i=0;i<n;i++)for(let k of ['x','z']){
    let q=P[k];P[k]+=vel[k]*dt/n
    let h=W.floor(P.x,P.z,P.y)
    if(!Number.isFinite(h)||h<P.y-.81||W.blocked(P.x,h,P.z)||W.surface(P.x,P.z)<21&&Math.abs(h-ground(P.x,P.z))<.18)P[k]=q
    else P.y=h
   }
   step+=P.distanceTo(old)
   if(step>1.18){step=0;let surface=W.surface(P.x,P.z);audio.step(inside?'marble':surface<80?'grass':surface<154?'gravel':'pavement')}
  }
  P.x=clamp(P.x,-1930,2950);P.z=clamp(P.z,-1450,1270)
  if(P.distanceTo(active)>8)active=nearest(P)
 }
 async function fullscreen(){
  if(document.fullscreenElement){await document.exitFullscreen();return}
  try{await document.documentElement.requestFullscreen();document.body.classList.add('clean')}
  catch{document.body.classList.toggle('clean')}
 }
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.body.classList.remove('clean')})
 async function capture(){
  let w=[1920,2560,3840][cfg.resolution],h=Math.min(4096,Math.round(w/C.aspect))
  if(w/C.aspect>4096)w=Math.round(4096*C.aspect)
  const snap=document.createElement('canvas')
  try{
   renderer.setPixelRatio(1);renderer.setSize(w,h,false);W.render(t,0,inside,true)
   snap.width=w;snap.height=h;snap.getContext('2d').drawImage(canvas,0,0)
   snap.toBlob(file=>{
    if(!file){hud.notify('Photo could not be saved');return}
    let a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='National-Mall-'+active.id+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000);hud.notify('Photo saved · '+w+' × '+h)
   })
  }catch(e){hud.notify('Try a smaller photograph')}
  finally{W.resize(scale);force=true}
 }
 hud=ui(W,A);visit(location.hash.slice(1))
 function clearKeys(){keys.clear();joyX=joyZ=up=0}
 window.addEventListener('blur',clearKeys)
 window.addEventListener('resize',()=>{W.resize(scale);force=true})
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   if(hud.shown)hud.close()
   else if(document.body.classList.contains('clean'))document.body.classList.remove('clean')
   else if(glide!==null)glide=null
   else if(cfg.riding)visit('carousel')
   else if(sitting)stand()
   else if(inside&&!trip)visit(active.id.startsWith('wamo')?'wamoLift':active.id.startsWith('c')?'capitol':active.id.startsWith('w')?'whitehouse':'lincoln')
   return
  }
  if(e.target.matches('input,select,textarea')||e.altKey||e.metaKey||e.ctrlKey||trip)return
  if(e.code==='Space'&&e.target.matches('button')&&e.target.matches(':focus-visible'))return
  if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
  keys.add(e.code);if(e.repeat)return
  if(e.code==='KeyF')mode(cfg.mode==='walk'?'fly':'walk')
  if(e.code==='Space')use()
  let key={KeyM:'map',KeyL:'places',KeyH:'hide',KeyP:'photo',Slash:'help'}[e.code]
  if(key)hud.act(key)
 })
 document.addEventListener('keyup',e=>keys.delete(e.code))
 let drag=null
 canvas.addEventListener('pointerdown',e=>{
  if(hud.shown==='map')return
  if(hud.shown&&hud.shown!=='photo'&&hud.shown!=='sky'&&hud.shown!=='info')hud.close()
  glide=null;canvas.focus();canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY}
 })
 canvas.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId||trip)return
  let k=cfg.fov*.0037,d=(e.clientX-drag.x)*k
  if(cfg.riding)rideOffset+=d;else yaw+=d
  pitch=clamp(pitch-(e.clientY-drag.y)*k,-89,89)
  drag.x=e.clientX;drag.y=e.clientY
 })
 canvas.addEventListener('lostpointercapture',()=>drag=null)
 canvas.addEventListener('wheel',e=>{
  e.preventDefault();cfg.fov=clamp(cfg.fov+Math.sign(e.deltaY)*3,16,92)
  if(hud.shown==='photo'){hud.close();hud.open('photo')}
 },{passive:false})
 const joy=$('#joy')
 function steer(e){let r=joy.getBoundingClientRect();joyX=clamp((e.clientX-r.left-r.width/2)/29,-1,1);joyZ=clamp((r.height/2-e.clientY+r.top)/29,-1,1);joy.firstChild.style.translate=(joyX*26)+'px '+(-joyZ*26)+'px'}
 joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);steer(e)}
 joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))steer(e)}
 joy.onlostpointercapture=()=>{joyX=joyZ=0;joy.firstChild.style.translate='0 0'}
 for(let b of document.querySelectorAll('#vertical button')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);up=b.dataset.act==='up'?1:-1}
  b.onlostpointercapture=()=>up=0
 }
 function frame(now){
  let real=Math.max(0,(now-last)/1000);last=now
  let dt=Math.min(real,.08);t+=dt
  if(!cfg.adaptive&&scale!==presetScale){scale=presetScale;W.resize(scale)}
  if(cfg.cycle)cfg.time=(cfg.time+dt*.11)%24
  move(dt)
  inside=insideScene(P)
  let h=P.y+cfg.height
  C.position.set(P.x,force||cfg.riding||trip?h:T.MathUtils.lerp(C.position.y,h,1-Math.exp(-dt*24)),P.z)
  C.rotation.set(pitch*rad,-yaw*rad,0,'YXZ')
  C.far=inside?(P.y<ground(P.x,P.z)-5?140:400):8300;C.fov=cfg.fov;C.near=inside?.045:cfg.mode==='fly'||P.y>155?.55:.12;C.updateProjectionMatrix()
  action=near()
  hud.tick(P,yaw,active,action?.name)
  audio.update(t,dt,C.position,inside)
  W.render(t,dt,inside,force)
  if(force){$('#loading').hidden=true;force=false}
  frames++;elapsed+=real
  if(elapsed>2){
   if(cfg.adaptive&&frames>=5){
    let fps=frames/elapsed,newScale=clamp(scale+(fps<22?-.1:fps>49?.035:0),.56,presetScale)
    if(Math.abs(scale-newScale)>.01){scale=newScale;W.resize(scale)}
   }
   frames=elapsed=0
  }
  requestAnimationFrame(run)
 }
 function run(now){try{frame(now)}catch(e){failed(e)}}
 if(getParams().has('test'))window.mall={W,A,P,cfg,hud,get action(){return action}}
 requestAnimationFrame(run)
}
