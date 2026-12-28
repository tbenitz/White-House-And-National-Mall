import {streets} from './streets.js'
import {optics} from './optics.js'
import {museums} from './museums.js'
import {memorials} from './memorials.js'
import {carousel} from './carousel.js'
import {T,foundation,clamp,rad} from './kit.js'
import {landscape,addBlock} from './land.js'
import {createRenderer,illumination} from './light.js'
import {furniture,orchard} from './park.js'
import {district} from './district.js'
import {hydrology} from './water.js'
export const cfg={time:15.55,month:5,day:12,weather:'Partly cloudy',quality:1,shadow:1024,reflection:640,density:.86,fov:56,height:1.68,exposure:1,mode:'walk',cycle:false,sound:false,riding:false,rideSpeed:3.4,carriage:false}
export async function start(){
 const {renderer,canvas,gpu}=await createRenderer()
 const blocks=[],worker=new Worker(new URL('./worker.js',import.meta.url),{type:'module'})
 const D=await new Promise((resolve,reject)=>{
  worker.onmessage=({data})=>{
   if(data.type==='data')resolve(data.D)
   if(data.type==='error')reject(Error(data.message))
   if(data.type==='block')blocks.push(data.cell)
   if(data.type==='done')worker.terminate()
  }
  worker.onerror=e=>reject(Error(e.message))
 })
 let W=foundation(D);W.city=[]
 Object.assign(W,{renderer,gpu,canvas,cfg})
 const camera=W.camera=new T.PerspectiveCamera(cfg.fov,innerWidth/innerHeight,.075,8300)
 W.resize=(scale=1)=>{
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5)*scale)
  renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 }
 W.resize()
 document.querySelector('#phase').textContent='Building the landmarks…'
 await Promise.all([landscape(W,cfg,gpu),district(W),hydrology(W,cfg,gpu),furniture(W)])
 // Additional landmark groups
 memorials(W)
 museums(W)
 let carouselSite=W.make(928.1,37.65,'The Mall');carousel(carouselSite,W,cfg);carouselSite.finish()
 streets(W)
 orchard(W,cfg)
 illumination(W,cfg,renderer,gpu);optics(W,cfg)
 const general=sceneGroups(W)
 const dest=new T.Vector3(0,0,0)
 let buried=false
 W.render=(t,dt,inside,force=false)=>{
  let p=camera.position
  for(let i=0;i<(force?80:5)&&blocks.length;i++)addBlock(W,blocks.shift())
  W.stream(p,force)
  let under=p.y<W.ground(p.x,p.z)-5
  if(force||under!==buried||dest.distanceTo(p)>16){
   dest.copy(p);buried=under
   for(let obj of general){
    let d=Math.hypot(p.x-obj.origin.x,p.z-obj.origin.z)
    obj.root.visible=under?d<160:d<obj.range
   }
  }
  if(under){
   for(let g of W.city)g.visible=false
  }else if(W.city.length){
   for(let g of W.city)g.visible=g.geometry.boundingSphere.center.distanceToSquared(p)<(cfg.quality===0?1200:cfg.quality===1?2250:5000)**2
  }
  W.lighting(t,dt,camera,inside,force)
  for(let f of W.anim)f(t,dt,p)
  if(!inside)W.reflect(renderer,camera,t,W.day,force)
  W.draw()

 }
 return W
}

function sceneGroups(W){
 return W.scene.children.filter(o=>o.isGroup&&o.name&&o.name!=='Pool edge').map(root=>({
  root,origin:root.position,range:({'Public realm':410,'Federal architecture':1950,Memorials:3300,'The Mall':580,'Museums & gardens':3000})[root.name]||5200
 }))
}
