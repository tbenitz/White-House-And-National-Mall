import {T,clamp,rng,glass,lit,stone,rad} from './kit.js'
import {texture,facade} from './land.js'
import {HDRLoader} from '../vendor/HDRLoader.js'
export async function createRenderer(){
 let canvas=document.querySelector('#scene'),renderer,gpu=false
 let type=new URLSearchParams(location.search).get('renderer')
 if(navigator.gpu&&type==='gpu'){
  try{
   const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'})
   if(adapter&&(!adapter.info?.isFallbackAdapter||type==='gpu')){
    const mod=await import('three/webgpu')
    renderer=new mod.WebGPURenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false})
    await renderer.init();gpu=!!renderer.backend.isWebGPUBackend
    if(!gpu)throw new Error('WebGPU adapter unavailable')
   }
  }catch(e){console.warn(e);let fresh=canvas.cloneNode();canvas.replaceWith(fresh);canvas=fresh;renderer=null}
 }
 renderer??=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false,preserveDrawingBuffer:false})
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=gpu?T.PCFShadowMap:T.PCFSoftShadowMap
 renderer.setSize(innerWidth,innerHeight,false)
 return {canvas,renderer,gpu}
}
export function illumination(W,cfg,renderer,gpu){
 const {scene}=W,sun=new T.DirectionalLight(),sky=new T.HemisphereLight(),fill=new T.AmbientLight(),eye=new T.PointLight(0xffebcc,0,15,1.4)
 const dayMap=texture('sky.webp'),skyM=new T.MeshBasicMaterial({map:dayMap,side:T.BackSide,depthWrite:false,fog:false})
 let globe=new T.Mesh(new T.SphereGeometry(5500,64,32),skyM)
 globe.scale.x=-1;globe.renderOrder=-100
 scene.add(globe,sun,sun.target,sky,fill,eye)
 new HDRLoader().load('assets/day.hdr',t=>{t.mapping=T.EquirectangularReflectionMapping;scene.environment=t})
 scene.fog=new T.FogExp2(0xc4d5df,.00054)
 const sh=sun.shadow
 sun.castShadow=true;sh.mapSize.setScalar(cfg.shadow||512)
 sh.camera.near=.5;sh.camera.far=760;sh.normalBias=.055;sh.bias=-.00028;sh.radius=2
 sh.autoUpdate=false;sh.needsUpdate=true
 const weather=new T.BufferGeometry(),R=rng(9263),points=new Float32Array(3*7400)
 for(let i=0;i<points.length;i++)points[i]=R()*38-19
 let attr=new T.BufferAttribute(points,3);weather.setAttribute('position',attr)
 let pm=new T.PointsMaterial({color:0xd9ebfa,size:.055,transparent:true,opacity:.68,depthWrite:false}),precip=new T.Points(weather,pm)
 precip.frustumCulled=false;scene.add(precip)
 const skyDay=new T.Color(),haze=new T.Color(),warm=new T.Color(),shade=new T.Color(),white=new T.Color(0xffffff)
 let lastLight='',lastPos=new T.Vector3(1e4,0,0),fol=-1,span=0,flash=0
 W.lighting=(t,dt,cam,inside,force=false)=>{
  let {time,weather:wx,month}=cfg,pos=cam.position
  const cloudy=({'Clear':0,'Partly cloudy':.2,'Overcast':.83,'Fog':.89,'Light rain':.77,'Heavy rain':.91,'Thunderstorms':.99,'Light snow':.75,'Heavy snow':.9})[wx]
  const storm=wx==='Thunderstorms',snow=wx.includes('snow'),rain=wx.includes('rain')||storm,wet=snow||rain
  if(storm&&Math.sin(t*.86)> .993&&Math.cos(t*23)>.7)flash=.8
  flash*=Math.exp(-12*dt)
  let lat=38.89*rad,dec=23.44*rad*Math.sin((month-3.63+cfg.day/30.44)*Math.PI/6),H=(time-12.16)*Math.PI/12
  let alt=Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(H)
  let sunX=-Math.cos(dec)*Math.sin(H),sunZ=Math.sin(lat)*Math.cos(dec)*Math.cos(H)-Math.cos(lat)*Math.sin(dec)
  let day=clamp((alt+.15)*3.3),dusk=clamp(1-Math.abs(alt-.035)*3.6)*(1-cloudy)
  W.day=day
  let key=[time.toFixed(2),month,cfg.day,wx,cfg.shadow,inside].join('-')
  let ground=W.ground(pos.x,pos.z),s=inside?33:clamp(83+(pos.y-ground)*1.04,83,345)
  let changed=key!==lastLight||Math.abs(s-span)>6||lastPos.distanceTo(pos)>s*.16
  if(changed||force){
   span=s;lastLight=key;lastPos.copy(pos)
   const dir=cam.getWorldDirection(new T.Vector3())
   sun.target.position.set(pos.x+s*.34*dir.x,inside?pos.y:ground+8,pos.z+s*.34*dir.z)
   sun.position.set(sunX,Math.max(.1,alt),sunZ).normalize().multiplyScalar(364).add(sun.target.position)
   if(sh.mapSize.x!==(cfg.shadow||512)){sh.mapSize.setScalar(cfg.shadow||512);sh.map?.dispose();sh.map=null}
   Object.assign(sh.camera,{left:-s,right:s,bottom:-s,top:s});sh.camera.updateProjectionMatrix()
   sh.needsUpdate=true;sun.castShadow=cfg.shadow>0&&day>.03&&cloudy<.96
  }
  sun.intensity=day*(1-cloudy)*2.64
  sun.color.setHex(0xfff2dc).lerp(warm.setHex(0xff9b54),dusk*.89)
  sky.color.setHex(0xaaccf5).lerp(white,cloudy*.5)
  sky.groundColor.setHex(0xffdfb4)
  sky.intensity=(.29+day*1.01)*(1-cloudy*.36)
  fill.intensity=.13+.12*day+flash+(inside?.53:0)
  eye.position.copy(pos);eye.intensity=inside?4.5:0
  scene.environmentIntensity=.042+.36*day*(1-cloudy*.6)
  scene.fog.density=inside?.0004:wx==='Fog'?.0063:.0004+cloudy**3*.0015+(1-day)*.00029
  haze.setHex(0x111e37).lerp(skyDay.setHex(0xc6d9e8),day).lerp(shade.setHex(0xffb783),dusk*.73).lerp(shade.setHex(0xa4aeb4),cloudy*.8*day)
  scene.fog.color.copy(haze);scene.background=haze
  skyM.color.setHex(0x1a2951).lerp(skyDay.setHex(0xfffaf0),day).lerp(shade.setHex(0xffb681),dusk*.8)
  skyM.color.multiplyScalar((.82+day*.36)*(1-cloudy*.43)+flash)
  globe.position.copy(pos);globe.rotation.y=Math.atan2(sunX,sunZ)+1.03
  glass.emissive.setRGB(.51,.314,.126).multiplyScalar(1-day)
  facade.emissive.setRGB(.07,.057,.042).multiplyScalar(1-day)
  stone.emissive.setRGB(.082,.068,.049).multiplyScalar((1-day)*(inside?.5:1))
  lit.color.setRGB(1+(1-day)*2,.85+(1-day)*1.17,.52)
  const targetExposure=cfg.exposure*(inside?1.16:1)*(1+cloudy*.08+(1-day)*.12)
  renderer.toneMappingExposure+=(targetExposure-renderer.toneMappingExposure)*(1-Math.exp(-dt*4.2))
  let f=.095+.91*day-cloudy*day*.28
  if(Math.abs(f-fol)>.025){W.foliage?.(f);fol=f}
  precip.visible=wet&&!inside
  if(precip.visible){
   precip.position.copy(pos);let count=wx.startsWith('Light')?2300:7400
   weather.setDrawRange(0,count);pm.size=snow?.073:.025
   for(let k=0;k<count*3;k+=3){
    points[k+1]-=dt*(snow?2:17)
    if(points[k+1]<-19)points[k+1]+=38
    points[k]+=dt*(snow?.68:2.7);if(points[k]>19)points[k]-=38
   }
   attr.needsUpdate=true
  }
 }
}
