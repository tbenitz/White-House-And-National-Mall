import {T,clamp,rng,tau} from './kit.js'
import {GLTFLoader} from '../vendor/GLTFLoader.js'
export const texture=(s,space=T.SRGBColorSpace)=>{
 let m=new T.TextureLoader().load('assets/'+s);m.colorSpace=space
 m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4;return m
}
export async function bob(name){
 const bytes=await (await fetch('assets/'+name+'.glb.gz')).arrayBuffer()
 const raw=new Uint8Array(bytes)[0]===31?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():bytes
 return (await new GLTFLoader().parseAsync(raw,'')).scene
}
export function canvas(w,h,fn){
 let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h)
 let map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.wrapS=map.wrapT=T.RepeatWrapping;return map
}
const front=canvas(256,256,c=>{
 const fill=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 fill(0,0,256,256,'#fffdf7')
 for(let i=0;i<8;i++){fill(0,i*32,256,1,'#cec9c1');fill(i%2?25:213,i*32,1,32,'#e5e2d9')}
 fill(0,0,256,8,'#eee9db');fill(0,8,256,5,'#bcb7af');fill(49,36,158,180,'#c9c3b9');fill(54,43,148,174,'#f9faf6')
 fill(62,50,132,153,'#394750')
 let g=c.createLinearGradient(0,50,0,199);g.addColorStop(0,'#4b5d68');g.addColorStop(.4,'#7d929a');g.addColorStop(1,'#384955')
 fill(68,57,120,142,g);fill(125,57,6,144,'#cdc9be');fill(66,109,122,5,'#c2bfb6')
 fill(41,212,174,10,'#fff');fill(41,222,174,7,'#b2a99c')
})
export const facade=new T.MeshStandardMaterial({map:front,vertexColors:true,side:T.DoubleSide,roughness:.72})
export function addBlock(W,cell){
 let g=new T.BufferGeometry()
 for(let [key,p,n] of [['position','pos',3],['color','color',3],['uv','uv',2]])g.setAttribute(key,new T.BufferAttribute(cell[p],n))
 g.computeVertexNormals();g.computeBoundingSphere()
 let m=new T.Mesh(g,facade);m.castShadow=m.receiveShadow=true;W.scene.add(m);W.city.push(m)
 for(let wall of cell.walls)W.wall(...wall)
}
export async function landscape(W,cfg,gpu){
 const {scene,ground}=W
 let mask=await new T.TextureLoader().loadAsync('assets/surfaces.png')
 mask.anisotropy=4
 const cv=document.createElement('canvas');cv.width=4096;cv.height=2304
 let ct=cv.getContext('2d');ct.drawImage(mask.image,0,0,4096,2304)
 const rgba=ct.getImageData(0,0,4096,2304).data,surf=new Uint8Array(4096*2304)
 for(let i=0;i<surf.length;i++)surf[i]=rgba[i*4]
 cv.width=cv.height=1
 W.surface=(x,z)=>surf[Math.floor((x+2048)*.8)+4096*Math.floor((z+1536)*.8)]??45
 // Match cap and landmark floor interpolation to the sampled height grid.
 const g=new T.PlaneGeometry(5120,2880,640,360);g.rotateX(-Math.PI/2);g.translate(512,0,-96)
 let p=g.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,W.D.height[i]/20)
 g.computeVertexNormals()
 const grain=texture('grain.webp',T.NoColorSpace),mat=new T.MeshStandardMaterial({map:mask,roughness:.91})
 let season={value:new T.Color()},wet={value:0},snow={value:0}
 let palette=()=>[0x255761,season.value.getHex(),0xdac7a2,0xb8b4aa,0x494a48]
 // Terrain colour, detail and close-up aggregate. Avoid a full-resolution RGBA copy on WebGL.
 if(!gpu)mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{grain:{value:grain},grassTint:season,wet,snow})
   s.fragmentShader='uniform sampler2D grain; uniform vec3 grassTint; uniform float wet,snow;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    float l=texture2D(map,vMapUv).r;
    vec2 uvM=vMapUv*vec2(5120.,2880.);
    vec3 t=texture2D(grain,uvM*.22).rgb;
    vec3 t2=texture2D(grain,uvM*vec2(.016,.023)).rgb;
    vec3 t3=texture2D(grain,uvM*1.45).rgb;
    vec3 lawn=grassTint*(.38+.72*t.r+.5*t2.r+.32*(t3.g-.5)+.035*cos(uvM.x*.8));
    vec3 gravel=vec3(.715,.609,.426)*(.41+.60*t.g+.49*t3.g+.10*t2.b);
    vec3 stone=vec3(.49,.474,.431)*(.4+.86*t.b+.22*t2.g+.22*(t3.b-.5));
    vec3 asphalt=vec3(.081,.082,.087)*(.43+.72*t.g+.35*t3.g);
    vec3 land=mix(vec3(.036,.123,.14),lawn,smoothstep(.04,.14,l));
    land=mix(land,gravel,smoothstep(.24,.43,l));
    land=mix(land,stone,smoothstep(.52,.69,l));
    land=mix(land,asphalt,smoothstep(.83,.935,l));
    diffuseColor.rgb=mix(land*(1.-.32*wet),vec3(.92,.942,.96),snow*smoothstep(.3,.58,t2.r+.1)*(1.-smoothstep(.75,.92,l)*.68));
   `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=clamp(.88-wet*(.35+smoothstep(.48,.64,t2.r)*.44),.06,1.);')
 }
 if(gpu){
  const {MeshStandardNodeMaterial}=await import('three/webgpu'),{texture:tx,uv,mix,vec3,vec2,uniform,smoothstep}=await import('three/tsl')
  let m=new MeshStandardNodeMaterial(),grass=uniform(season.value),ice=uniform(0),damp=uniform(0),l=tx(mask,uv()).r,t=tx(grain,uv().mul(vec2(1126,634))),u=tx(grain,uv().mul(vec2(85,67)))
  let land=mix(vec3(.03,.12,.14),grass.mul(t.r.mul(.8).add(u.r.mul(.48)).add(.34)),smoothstep(.04,.14,l))
  land=mix(land,vec3(.715,.609,.426).mul(t.g.add(.46)),smoothstep(.24,.43,l))
  land=mix(land,vec3(.49,.474,.431).mul(t.b.add(.44)),smoothstep(.52,.69,l))
  land=mix(land,vec3(.081,.082,.087).mul(t.g.add(.48)),smoothstep(.83,.935,l))
  m.colorNode=mix(land,vec3(.92,.942,.96),ice.mul(smoothstep(.24,.49,u.r)))
  m.roughnessNode=damp.mul(-.64).add(.9);snow=ice;wet=damp
  W.groundMaterial=m
 }
 W.tint=()=>{
  season.value.setHex([0xb7ac82,0xb7ac82,0x91a263,0x80a151,0x7e9b49,0x7a934b,0x82934a,0x8e994f,0x939b54,0xa29c57,0xaaa16d,0xb0a17b][cfg.month-1])
  snow.value=cfg.weather.includes('snow')?(cfg.weather==='Heavy snow'?.98:.6):0
  wet.value=/rain|storm/.test(cfg.weather)?1:0
 }
 W.tint()
 // Keep a fine grid near the camera. Coarse patches share the same UVs.
 const tiles=[]
 for(let j=0;j<9;j++)for(let i=0;i<16;i++){
  const x=-2048+i*320,z=-1536+j*320
  function patch(n){
   let tile=new T.PlaneGeometry(320,320,n,n)
   tile.rotateX(-Math.PI/2);tile.translate(x+160,0,z+160)
   let pos=tile.attributes.position,uv=tile.attributes.uv
   for(let k=0;k<pos.count;k++){
    let u=pos.getX(k),v=pos.getZ(k)
    pos.setY(k,ground(u,v));uv.setXY(k,(u+2048)/5120,1-(v+1536)/2880)
   }
   tile.computeVertexNormals()
   return tile
  }
  let coarse=patch(10),mesh=new T.Mesh(coarse,W.groundMaterial||mat)
  mesh.receiveShadow=true;scene.add(mesh);tiles.push({x:x+160,z:z+160,mesh,coarse,patch})
 }
 W.anim.push((t,dt,p)=>{
  for(let a of tiles){
   let d=Math.hypot(a.x-p.x,a.z-p.z)
   a.mesh.geometry=d<635?(a.fine??=a.patch(40)):a.coarse
  }
 })
 const horizon=new T.Mesh(new T.CircleGeometry(14500,80),new T.MeshLambertMaterial({color:0x70855c}));horizon.rotation.x=-Math.PI/2;horizon.position.y=-1.3;scene.add(horizon)
}
