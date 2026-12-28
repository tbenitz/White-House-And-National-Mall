// Exterior museum studies on the Mall. Metre coordinates and outlines follow
// © OpenStreetMap contributors. See MUSEUMS.md for evidence and limits.
import {T,tau,rng} from './kit.js'
const {sin,cos,PI}=Math, quarter=PI/2, both=[-1,1]
const ivory=0xe7dfcb, pale=0xf4eddd, ash=0xbdb6a7, clay=0xd8c2af, coping=0xc1afa0,
  bronze=0x584e40, graphite=0x323637, teal=0x689087, still=0x68a5ae, iron=0x545657,
  rose=0x97533e, rust=0x7b4235, brick=0xb35d42, seam=0x6a382f, slate=0x4c555e
const arched=new Map()
function molding(r,hood){
  const id=(hood?'rim':'pane')+r
  if(!arched.has(id))arched.set(id,hood?new T.TorusGeometry(r,r*.112,5,10,PI):new T.CircleGeometry(r,10,0,PI))
  return arched.get(id)
}
function around(n,f,start=0) {
  for(let i=0;i<n;i++){
    const a=tau*i/n+start
    f(a,sin(a),cos(a),i)
  }
}
function stop(W,b,id,title,x,z,yaw,pitch,note) {
  b.stop('m'+id,title,x,W.ground(b.x+x,b.z+z)-b.base,z,yaw,pitch,note)
}
// Establish a tangent plane on any façade, with positive local z facing out.
function facade(b,x,z,a=0){
  const s=sin(a),c=cos(a)
  const coord=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
  function box(u,y,v,w,h,d,color,tilt=0) {
    const [ox,oz]=coord(u,v)
    b.box(ox,y,oz,w,h,d,color,a,0,tilt)
  }
  function arch(u,y,w,h,color,glazing=b.glass) {
    const r=w*.5,top=y+h-r
    const [ox,oz]=coord(u,.094)
    box(u,(y+top)*.5,.1,w,h-r,.14,glazing)
    // Arched transom with raised archivolt.
    b.mesh(molding(r,false),glazing,ox+s*.091,top,oz+c*.091,a)
    if(w>2)b.mesh(molding(r,true),color,ox+s*.091,top,oz+c*.091,a)
    for(const side of both)box(u+side*r,(top+y)/2,.14,w*.062,h-r,.33,color)
    box(u,y-.08,.19,w+.42,.19,.51,color)
    box(u,top,.2,w,.117,.12,color)
    box(u,y+h*.49,.19,.089,h,.102,color)
  }
  function text(t,u,y,w,h,fg='#3c3229',v=.52){
    const [ox,oz]=coord(u,v)
    b.label(t,ox,y,oz,w,h,a,fg)
  }
  return {box,arch,text,coord}
}
function mass(b,x,z,w,d,h,c) {
  b.box(x,(h-5.1)/2,z,w,h+5.1,d,c)
  b.wall(x,z,w,d,-6,h)
}
function ledges(b,x,z,w,d,h,c=ivory,edge=ash){
  for(const [y,ht,lip,col] of [[.28,1.9,.49,edge],[h-2.58,.28,.27,edge],[h-1.98,.65,.31,c],[h-1.53,.19,.44,edge],[h-1.18,.46,.84,c],[h-.42,.85,.17,edge],[h+.036,.127,.29,c]]){
    b.box(x,y,z,w+lip*2,ht,d+lip*2,col)
  }
}
function column(b,x,z,r,y,h,c=ivory){
  b.cyl(x,y+h*.486,z,r*.861,r,h*.91,c,12)
  b.box(x,y+r*.27,z,2.42*r,.54*r,2.42*r,c)
  b.cyl(x,y+r*.64,z,1.14*r,1.21*r,.31*r,c,10)
  b.cyl(x,y+h-r*1.01,z,1.19*r,.77*r,1.41*r,c,12)
  b.box(x,y+h-r*.28,z,2.44*r,.56*r,2.44*r,c)
  b.wall(x,z,r*2,r*2,y-.15,y+h)
}
function stairs(b,x,z,w,depth,h,face=1,c=ivory) {
  let n=Math.max(3,Math.round(h/.164))
  for(let i=0;i<n;i++){
    const r=h*(i+1)/n
    b.box(x,r*.5-1,z+face*(depth/2-depth*(i+.5)/n),w,r+2,depth/n+.001,c)
  }
  b.ramp(x,z,w,depth,face===1?h:0,face===1?0:h,'z')
  for(const s of both){
    const ox=x+s*(w*.5+.47)
    b.box(ox,h/2+.49,z,1.22,.37,Math.hypot(h,depth)+.31,pale,0,face*Math.atan2(h,depth))
    b.wall(ox,z,.97,depth,-4,h+1)
    for(let j=0;j<6;j++){
      const t=h*(j+.56)/6+.3
      b.box(ox,t/2-.76,z+face*depth*(.5-(j+.5)/6),.96,t+1.52,depth/6+.01,ash)
    }
  }
}
function pediment(b,x,y,z,w,h,d,face,color) {
  const p=new T.Shape()
  p.moveTo(-w/2,0);p.lineTo(w/2,0);p.lineTo(0,h);p.closePath()
  b.mesh(new T.ExtrudeGeometry(p,{depth:d,bevelEnabled:false}),color,x,y,z-face*d,face<0?PI:0)
  for(const s of both)b.box(x+w*s*.25,y+h*.5+.17,z+.02*face,Math.hypot(w/2,h)+.8,.42,1.03,pale,0,0,-s*Math.atan2(2*h,w))
}
function shell(b,x,z,r,y,h,c) {
  const profile=[]
  for(let i=0;i<=12;i++)profile.push(new T.Vector2(Math.max(.009,r*cos(i*PI/24)),h*sin(i*PI/24)))
  b.mesh(new T.LatheGeometry(profile,48),c,x,y,z)
}
function porch(b,f,back,w,d,h,count,title,dormer=false) {
  const top=3.6,out=back+f*d,mid=back+f*d*.5
  b.box(0,.12,mid,w+3.42,6.96,d+2,ash)
  b.box(0,3.44,mid,w+3.88,.32,d+2.12,ivory)
  b.wall(0,mid,w+3.42,d+2,-4,3.08)
  b.floor(0,mid,w+3.88,d+2.16,top)
  stairs(b,0,out+f*6.5,w,11,top,f)
  for(let i=0;i<count;i++)column(b,w*((i+.5)/count-.5),out,.853,top,h,pale)
  const y=h+top
  for(const [offset,ht,lip,c] of [[.25,.5,3.2,ivory],[1.4,2.01,2.78,clay],[2.53,.28,2.97,ash],[2.96,.59,3.65,pale]])
    b.box(0,y+offset,mid,w+lip,ht,d+lip,c)
  const a=f===1?0:PI
  const front=facade(b,0,out,a)
  front.text(title,0,y+1.47,w-.7,.79,'#4b443d',1.43)
  if(dormer){
    b.box(0,y+6.79,out-f*6.5,w+3,7.04,14.8,ivory)
    pediment(b,0,y+10.24,out+f*.93,w+3.9,5.23,16,f,ivory)
    const p=new T.Mesh(new T.CircleGeometry(6.44,24,0,PI),b.glass)
    p.rotation.y=a;p.position.set(0,y+3.41,out+f*.98)
    b.root.add(p)
    b.mesh(new T.TorusGeometry(6.64,.45,8,24,PI),pale,0,y+3.46,out+f*.96,a)
    for(const s of both)front.box(2*s,y+6.57,1.19,.59,6.21,.51,pale)
  } else pediment(b,0,y+3.26,out+f*1.46,w+3.66,5.1,d+3.11,f,ivory)
  for(const s of [-1,0,1]){
    front.box(4.47*s,6.42,-d+.32,2.98,5.61,.53,bronze)
    front.box(4.47*s,6.81,-d+.61,2.49,4.24,.09,b.glass)
    front.box(4.47*s,6.42,-d+.73,.08,5.58,.17,ivory)
  }
}
function naturalHistory(W,b) {
  stop(W,b,'Natural','Natural History Museum',6,115,355,14,'An arched window above a classical portico announces the rotunda. The low wings added in the 1960s extend far beyond the original block.')
  mass(b,0,0,154,91,24.6,ivory)
  mass(b,0,-47.4,39,14,25.6,ash)
  for(const s of both){
    mass(b,113.7*s,-9,46.57,56,23.69,ash)
    ledges(b,113.7*s,-9,46.57,56,23.69)
    mass(b,s*81.92,-9,13.43,53,18.91,ivory)
    mass(b,s*52,31,66,35.27,23.1,ivory)
    ledges(b,s*52,31,66,35.27,23.1)
    for(let i=0;i<12;i++){
      const x=s*(21.1+i*5.31)
      b.box(x,10.61,48.74,3.4,12.85,.23,b.glass)
      b.box(x,18.94,48.75,2.92,2.53,.21,b.glass)
      b.box(x,17.44,48.94,5.47,.42,.71,pale)
    }
    for(const f of both)for(let j=0;j<9;j++)b.box(s*(93+j*5.14),11.97,-9.0+f*28.12,2.55,15.68,.42,b.glass)
  }
  mass(b,0,30.5,38,29.7,32.31,ivory)
  b.cyl(0,29.62,12,20.68,20.68,12.47,ivory,48)
  for(let i=0;i<3;i++)b.cyl(0,35.8+i*.54,12,21.73-i*.68,21.73-i*.68,.55,i%2?ash:pale,48)
  shell(b,0,12,20.26,36.9,10.3,0xb4b099)
  b.cyl(0,47.11,12,3.01,3.64,.62,ivory,24)
  porch(b,1,45.53,26,8,16.37,6,'NATIONAL MUSEUM OF NATURAL HISTORY',true)
  b.detail(d=>{
    around(24,(a,s,c)=>{
      d.box(s*20.69,30.15,12+20.69*c,2.13,5.51,.31,d.glass,a)
      d.box(s*20.92,27.36,12+20.92*c,2.61,.24,.6,pale,a)
    })
    for(const s of both){
      for(let i=0;i<12;i++){
        const x=s*(21.1+i*5.31)
        for(const k of [-1,0,1])d.box(x+k*1.84,10.61,48.97,k===0?.085:.4,13.34,.32,pale)
        for(let j=0;j<5;j++)d.box(x,5.2+j*2.55,48.92,3.64,.09,.11,ivory)
      }
      for(let i=0;i<14;i++)for(let j=0;j<4;j++){
        d.box(s*(7.51+4.94*i),4.02+j*5.48,-45.65,2.23,3.21,.37,d.glass)
        d.box(s*(7.51+4.94*i),2.33+j*5.48,-45.83,2.67,.22,.61,pale)
      }
      for(let i=0;i<11;i++){
        d.box(137.04*s,11.61,-34.25+5.01*i,.16,15.4,2.81,d.glass)
        for(let j=0;j<4;j++)d.box(137.17*s,5.72+j*3.89,-34.25+5.01*i,.36,.32,3.24,ivory)
      }
    }
  })
}
function americanHistory(W,b){
  stop(W,b,'American','American History Museum',18,92,344,9,'Repetitive marble bays and a strong cornice give this postwar building the rhythm of the classical facades around it.')
  mass(b,0,0,148,64,18.31,0x655f52)
  ledges(b,0,0,151,66,20.59)
  b.box(0,20.22,0,145,3.45,60,ivory)
  b.box(0,22.32,0,95,1.08,26,ash)
  for(const s of both){
    for(const k of [0,1]){
      const f=facade(b,k?74*s:0,k?0:32*s,k?s*quarter:s>0?0:PI)
      const n=k?5:11
      for(let j=0;j<n;j++){
        const p=(j-(n-1)/2)*13.37
        if(j===(n-1)/2&&!k){
          f.box(0,10.02,.41,12.88,15.91,.49,b.glass)
          f.box(0,5.14,3,18,.56,6.12,pale)
          f.text('NATIONAL MUSEUM OF AMERICAN HISTORY',0,5.18,16,.52,'#302f2e',6.09)
        } else f.box(p,9.76,.31,11.31,15.95,2.48,ivory)
        f.box(p-6.63,9.27,.23,1.93,16.74,.56,b.glass)
        for(let i=-2;i<=2;i++)f.box(p+i*2.64,19.66,.81,1.45,.96,.27,graphite)
      }
    }
  }
  stairs(b,0,38.1,29.32,8.17,1.39)
  b.detail(d=>{
    for(const s of both)for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
      if(i!==0)d.box(i*13.37+j*.94,9.82,33.59*s,.022,15.65,.047,ash)
    }
  })
}
function corona(W,b) {
  stop(W,b,'Corona','African American History and Culture',-21,92,19,10,'The three flaring tiers recall a carved Yoruban column capital. The bronze-colored screen filters daylight. Its filigree here is an original pattern.')
  mass(b,0,0,58.3,58.3,23.6,b.glass)
  const cv=document.createElement('canvas')
  cv.width=256;cv.height=256
  const c=cv.getContext('2d')
  c.fillStyle='#b5794e';c.fillRect(0,0,256,256)
  c.globalCompositeOperation='destination-out'
  for(let i=0;i<7;i++)for(let j=0;j<8;j++){
    const x=21+35*i,y=16+32*j
    c.beginPath();c.ellipse(x,y,5.7,14, (i%2===j%2?1:-1)*.59,0,tau);c.fill()
    c.beginPath();c.arc(x+15,y,4.7,0,tau);c.fill()
  }
  c.globalCompositeOperation='source-over'
  c.strokeStyle='#663f2d';c.lineWidth=3;c.strokeRect(0,0,256,256)
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(17,2);map.anisotropy=4
  const screen=new T.MeshStandardMaterial({map,roughness:.52,metalness:.24,alphaTest:.2,side:T.DoubleSide})
  const tier=new T.PlaneGeometry(1,1),pos=tier.attributes.position
  for(let i=0;i<4;i++){
    const top=pos.getY(i)>0
    pos.setXYZ(i,pos.getX(i)*(top?69.34:60.41),pos.getY(i)*6.28,top?4.49:0)
  }
  tier.computeVertexNormals()
  around(4,(a,s,c)=>{
    const f=facade(b,30.24*s,30.24*c,a)
    for(let i=0;i<3;i++){
      const h=7.47+i*6.48
      b.mesh(tier,screen,30.24*s,h,30.24*c,a)
      f.box(0,h+3.19,4.52,69.6,.18,.26,0x704327)
      f.box(0,h+3.21,2.1,60.54,.16,4.37,0x61412d)
      for(let j=-8;j<=8;j++)f.box(j*3.46,h,-.79,.083,6.63,.08,bronze)
    }
    for(let j=-9;j<=9;j++)f.box(j*3,2.05,-.94,.124,4.14,.23,bronze)
  })
  b.box(0,23.65,0,69.1,.23,69.1,0x674937)
  b.box(0,24,0,51,.6,51,iron)
  b.box(0,5.45,38,62,.66,17.8,bronze)
  b.box(0,5.86,38,62.28,.28,18.19,0x9d6742)
  for(const s of both){
    b.box(s*27,2.32,39,1.09,5.9,7.68,bronze,0,0,-s*.3)
    b.wall(s*27,39,1.89,7.64,-1,6)
  }
  b.label('NATIONAL MUSEUM OF AFRICAN AMERICAN HISTORY AND CULTURE',0,5.48,46.93,38,.63,0,'#fff3d3')
}
function westGallery(W,b) {
  stop(W,b,'West','National Gallery of Art · West',-7,94,6,14,'John Russell Pope designed a long neoclassical building with a domed rotunda, paired courtyards and Tennessee marble facades.')
  mass(b,0,0,239.6,52.75,18.04,clay)
  ledges(b,0,0,239.6,52.75,18.04,ivory,coping)
  for(const s of both){
    mass(b,s*77.2,0,44.23,93.22,19.28,clay)
    ledges(b,s*77.2,0,44.23,93.22,19.28,ivory,coping)
    b.box(s*77.2,19.53,0,37.5,.46,85.32,ash)
    for(const t of both){
      b.box(s*77.2,20.22,t*26.23,29.31,1.28,23.46,b.glass)
      b.box(s*39.23,18.64,t*11.23,26.61,1.06,15.81,slate)
      for(let j=0;j<6;j++)b.box(s*77.2+(j-2.5)*4.96,20.91,t*26.23,.17,.19,23.73,ash)
      for(let i=0;i<6;i++){
        const x=s*77.2+(i-2.5)*6.71
        b.box(x,3.47,t*46.78,3.66,3.24,.26,ash)
        b.box(x,3.51,t*46.94,3.25,2.86,.17,graphite)
        b.box(x,11.81,t*46.71,4.11,8.34,.15,coping)
        b.box(x,11.81,t*46.84,3.59,7.89,.14,clay)
      }
    }
    porch(b,s,26.42*s,30.43,11.92,14.11,8,'NATIONAL GALLERY OF ART')
    b.box(0,23.54,s*21.12,32.45,.66,16.79,teal)
    for(let i=0;i<5;i++){
      b.box(120*s,2.53,(i-2)*7.63,.57,4.82,4.26,b.glass)
      b.box(120*s,5.2,(i-2)*7.63,.91,.38,5.02,ivory)
    }
  }
  b.cyl(0,21.86,0,19.23,19.23,8.36,clay,48)
  around(24,(a,s,c)=>{
    b.box(19.19*s,22.98,19.19*c,2.57,4.21,.46,b.glass,a)
    b.box(19.38*s,25.28,19.38*c,3.11,.36,.61,ivory,a)
  })
  for(const [r,y,col] of [[20.02,26.14,coping],[20.4,26.73,pale],[19.58,27.35,ash],[19.8,27.98,ivory]])
    b.cyl(0,y,0,r,r,.64,col,48)
  shell(b,0,0,19.4,28.13,9.99,teal)
  b.cyl(0,38.05,0,4.37,4.8,.84,bronze,24)
  shell(b,0,0,4.07,38.41,2.23,b.glass)
  b.detail(d=>{
    for(const s of both)for(let i=0;i<23;i++){
      const x=s*(16.92+i*4.31)
      for(const f of both){
        const z=f*(x*s>55&&x*s<99.4?46.8:26.47)
        for(let j=0;j<12;j++)d.box(x,5.51+.85*j,z,4.32,.013,.067,coping)
      }
    }
  })
}
function polygon(b,pts,y,h,c,wall=false) {
  const path=new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z)))
  const g=new T.ExtrudeGeometry(path,{depth:h,bevelEnabled:false})
  b.mesh(g,c,0,y,0,0,-quarter)
  if(wall)for(let i=0;i<pts.length;i++){
    const [x,z]=pts[i],[u,v]=pts[(i+1)%pts.length]
    b.wall((x+u)/2,(z+v)/2,Math.hypot(x-u,z-v),.35,y,y+h,Math.atan2(z-v,u-x))
  }
}
function eastGallery(W,b) {
  stop(W,b,'East','National Gallery of Art · East',-98,54,43,12,'I. M. Pei drew two triangles within a trapezoidal site. Angled marble towers rise above the skylit atrium.')
  // Derived from the East Building footprint. Stepped south and acute northwest corners.
  const outline=[[-58.9,-41.7],[-58.1,31.7],[-32.5,22.6],[-32.5,32],[-58.3,41.4],[37.4,40.8],[37.3,32.5],[59.1,40.4],[58.3,-2.3],[33.7,7.1],[20.9,2.8],[46.3,-6.6]]
  polygon(b,outline,-3.12,12.24,clay,true)
  const masses=[
    [[-58.9,-41.7],[-58.2,-12.42],[-15.55,-27.18]],
    [[-58.15,9.14],[-58.1,31.7],[-20.72,18.59],[-32.7,10.53]],
    [[-58.3,41.4],[37.4,40.8],[37.3,32.5],[-3.74,17.4]],
    [[-5.67,-24.13],[46.3,-6.6],[19.83,3.78],[-6.22,-5.35]],
    [[58.3,-2.3],[59.1,40.4],[.29,18.03]]
  ]
  for(const [i,p] of masses.entries()){
    const top=[33,31,21,30.2,26][i]
    polygon(b,p,8.95,top-8.95,clay)
    polygon(b,p,top,.33,coping)
    if(i===4)polygon(b,[[55.79,2.2],[56.43,34.74],[12,18.15]],top+.32,1.1,ash)
  }
  polygon(b,[[-49.5,-36.7],[-48.3,28],[36.1,-4.85]],8.94,12.56,b.glass)
  polygon(b,[[-57.3,-21.7],[-57,21.04],[-4,.27]],14.9,6.33,clay)
  b.box(-58.81,8.72,-.72,1.42,14.32,23.1,b.glass)
  b.box(-61.3,8.45,-.64,13.76,.64,27.14,coping)
  b.label('NATIONAL GALLERY OF ART',-57.53,17.56,0,23,.91,-quarter)
  for(const z of [-26.98,19.67]){
    for(let j=0;j<17;j++)b.box(z<0?-58.94:-58.27,1.73+j*1.81,z,.063,.026,z<0?26.36:18.45,coping)
  }
  for(let i=-5;i<=5;i++)b.box(-59.56,7.34,i*1.84,.23,14.47,.17,bronze)
  // Triangular glass lanterns over the atrium and the underground concourse.
  for(let i=0;i<7;i++)for(let j=0;j<7-i;j++){
    const x=-45+7*i,z=-22.6+3.79*i+7.58*j
    b.cyl(x,23.03,z,.084,5.13,3.06,0x66848e,3,quarter)
  }
  for(const [dx,dz,r] of [[-129,5,6.8],[-119,13,5.5],[-111,8,4.2],[-119,2,3.9],[-130,14,4.8],[-136,9,2.8]]){
    const y=W.ground(b.x+dx,b.z+dz)-b.base
    b.cyl(dx,y+r*.323,dz,.015,r,r*.81,b.glass,3,.31)
    around(3,(a,s,c)=>b.beam(dx,y+r*.744,dz,dx+s*r,y-.26,dz+c*r,.094,iron,6),.31)
  }
  W.fountains.push([1506,W.ground(1506,-212)+.1,-212,7,2.41])
}
function aviation(W,b) {
  stop(W,b,'Air','Air and Space Museum',-17,-89,165,11,'Tall glass halls between the massive stone exhibition blocks are a defining feature of Gyo Obata’s design.')
  mass(b,0,0,202.3,55.93,22.76,b.glass)
  for(const x of [-91.93,-30.64,30.64,91.93]){
    mass(b,x,0,25.73,68.21,25.34,clay)
    b.box(x,25.53,0,25.99,.42,68.55,ivory)
    b.box(x,25.82,0,23.77,.29,65.72,ash)
    for(const s of both){
      b.box(x,20.44,34.21*s,23.93,2.7,.27,b.glass)
      b.box(x,19.48,34.72*s,24.52,.39,1.21,coping)
      b.box(x,.31,34.21*s,25.94,1.97,.74,ash)
    }
  }
  for(const x of [-61.27,0,61.27]){
    b.box(x,23.05,0,33.47,.63,53.27,slate)
    for(let i=-6;i<=6;i++)b.box(x+i*2.57,23.59,0,.16,.54,54.54,ash)
    for(const s of both){
      if(s>0)mass(b,x,30.14,22.49,8.05,19.41,clay)
      for(let i=-7;i<=7;i++)b.box(x+i*2.33,11.51,s*28.22,.15,23.28,.62,graphite)
      for(let j=1;j<=8;j++)b.box(x,j*2.75,s*28.21,35.83,.14,.53,iron)
    }
  }
  b.box(0,4.74,-33.1,34.56,.69,10.441,bronze)
  b.label('NATIONAL AIR AND SPACE MUSEUM',0,4.76,-38.372,24.2,.62,PI,'#f4efe2')
  for(let i=-4;i<=4;i++)b.box(i*3.61,2.16,-29.13,.39,4.32,.36,bronze)
  b.detail(d=>{
    for(const x of [-91.93,-30.64,30.64,91.93])for(const s of both){
      for(let i=1;i<=14;i++)d.box(x,1.3*i,34.13*s,25.67,.025,.097,coping)
      for(let i=-3;i<=3;i++)d.box(x+i*3.21,10,34.13*s,.021,17.47,.097,coping)
    }
  })
}
function nativeMuseum(W,b) {
  stop(W,b,'Native','National Museum of the American Indian',60,-76,215,12,'Bands of golden Kasota limestone evoke a wind-eroded landscape. The walls curve above the water features and planted grounds.')
  const controls=[[-57,32],[-52,35],[-13,21],[0,16],[6,11.8],[19,10],[27,4],[39,2.8],[55,-3.2],[57,-8],[49,-26],[38,-32],[28,-31],[11,-34],[-4,-30],[-20,-32],[-36,-29],[-51,-35],[-56,-22]]
  const spline=new T.CatmullRomCurve3(controls.map(([x,z])=>new T.Vector3(x,0,z)),true)
  const ring=spline.getPoints(74).slice(0,-1)
  for(const [j,[y,h,k,color]] of [
    [-3.2,8.3,.922,0xcbac75],[5.1,1.4,.918,b.glass],[6.5,4.3,.961,0xdcb980],
    [10.8,.36,.963,0xac845e],[11.16,4.11,.982,0xe3c18d],[15.27,1.84,.968,b.glass],
    [17.11,6.39,.997,0xe0bc82],[23.5,.63,.993,0xb38959],[24.13,4.41,1,0xe9c993],[28.54,.91,1.009,0xd7ac72]
  ].entries()){
    const curve=ring.map((p,i)=>[p.x*k,p.z*k+sin(i*.57+j*.417)*.64])
    polygon(b,curve,y,h,color,j===0)
  }
  b.cyl(22,30.16,-14,13.44,14.11,2.54,0xc4a56f,36)
  b.cyl(22,31.69,-14,12.22,12.22,.61,b.glass,36)
  b.box(-25.61,29.92,-8,32,1.1,20,ash)
  b.box(53,5.11,-8,14,11,11,b.glass,.72)
  const panel=facade(b,62.34,-18.13,2.21)
  panel.box(0,1.53,0,7.88,3.56,.34,0xc3a364)
  panel.text('NATIONAL MUSEUM OF THE',0,2.14,6.74,.49,'#584733',.196)
  panel.text('AMERICAN INDIAN',0,1.42,6.74,.62,'#584733',.196)
  b.wall(62.34,-18.13,7.88,.4,-1,3.2,2.21)
  b.box(58,10.81,-13,17,.67,16,bronze,.61)
  for(let i=0;i<6;i++)b.cyl(61-i*1.76,4.89,-10-i*2.01,.19,.23,11.51,bronze,9)
  b.detail(d=>{
    const rand=rng(4232)
    for(let j=0;j<6;j++){
      const z=[7.8,9.3,12.8,18.8,21.3,25.8][j],k=[.961,.961,.982,.997,.997,1][j]
      const i0=[2,2,4,6,6,8][j]
      const pts=ring.map((p,i)=>[p.x*k,p.z*k+sin(i*.57+i0*.417)*.64])
      polygon(d,pts.map(([x,z])=>[x*1.003,z*1.004]),z,.064,0xb99468)
    }
    for(let i=0;i<36;i++){
      const x=-57+rand()*94,z=-44+rand()*4
      d.ball(x,W.ground(b.x+x,b.z+z)-b.base,z,.41+rand()*1.36,.31+rand()*.71,.76+rand(),i%2?0x967959:0x7c715e,7,rand()*3)
    }
  })
}
function spire(b,x,z,y,r,h,n=4) {
  if(n===4)r*=Math.SQRT2
  b.cyl(x,y+h*.17,z,r*.51,r,h*.34,slate,n,PI/n)
  b.cyl(x,y+h*.67,z,.061,r*.51,h*.66,0x444c54,n,PI/n)
  b.cyl(x,y+h+.62,z,.043,.07,1.45,bronze,5)
  b.ball(x,y+h+.61,z,.16,.16,.16,0xc6a455,6)
}
function gableRoof(b,x,z,w,d,y,rise,col=slate) {
  const shape=new T.Shape()
  shape.moveTo(-d/2,0);shape.lineTo(0,rise);shape.lineTo(d/2,0);shape.closePath()
  b.mesh(new T.ExtrudeGeometry(shape,{depth:w,bevelEnabled:false}),col,x-w*.5,y,z,quarter)
  b.box(x,y+rise,z,w,.21,.32,iron)
}
function castle(W,b) {
  stop(W,b,'Castle','Smithsonian Castle',-11,-95,174,11,'James Renwick Jr. gave the original Smithsonian building its irregular towers and red sandstone walls. This view omits renovation barriers.')
  const house=(x,z,w,d,h)=>{
    mass(b,x,z,w,d,h,rose)
    b.box(x,h-.13,z,w+.64,.51,d+.61,rust)
    b.box(x,h-.79,z,w+.42,.21,d+.46,0xb87151)
    b.box(x,1.17,z,w+.22,.66,d+.31,rust)
  }
  house(-1.22,2.13,66.41,16.84,16.73)
  gableRoof(b,-1.22,2.13,67.4,17.64,16.72,5.78)
  for(const side of both){
    const x=side===1?40.21:-43.16,wide=side===1?16.1:20.21
    house(x,2.42,wide,15.04,8.45)
    gableRoof(b,x,2.42,wide,15.83,8.41,3.45)
    house(side===1?54.96:-58.41,2.45,side===1?15.98:13.63,side===1?24.91:22.97,13.58)
    const dx=side===1?54.96:-58.41
    pediment(b,dx,13.58,-9.09,14.31,6.73,22.79,-1,rust)
    const outer=facade(b,dx,side===1?-10.06:-9.09,PI)
    for(const i of [-1,0,1])outer.arch(i*3.01,3.06,2.12,7.88,0xb37353)
  }
  house(-2.5,-6.61,20.16,13.69,22.71)
  house(-4.23,15.92,10.83,11.22,14.26)
  const towers=[
    [-2.95,-20.54,6.64,39.51,0,8],
    [-9.15,-11.74,6.27,29.56,6.91,4],
    [3.91,-13.92,6.86,33.17,8.25,4],
    [-31.76,-5.17,7.92,29.62,8.09,4],
    [30.78,-6.18,5.18,24.63,7.85,8],
    [-65.06,-6.09,4.42,22.89,5.75,8],
    [64.74,1.71,6.23,17.63,5.21,8],
    [-30.48,10.92,4.14,21.83,0,8],
    [-5.61,20.63,8.58,28.16,0,8]
  ]
  for(const [x,z,w,h,peak,n] of towers){
    if(n===4)house(x,z,w,w,h)
    else {
      b.cyl(x,h*.5-1.95,z,w*.5,w*.5,h+3.9,rust,n,PI/n)
      b.wall(x,z,w*.92,w*.92,-4,h)
    }
    for(const alt of [h*.48,h*.69,h-.87,h-.31]){
      const c=alt===h-.87?seam:0xb96f53
      if(n===4)b.box(x,alt,z,w+.51,.33,w+.51,c)
      else b.cyl(x,alt,z,w*.54,w*.54,.32,c,n,PI/n)
    }
    if(peak>0)spire(b,x,z,h,w*.56,peak,n)
    else {
      b.cyl(x,h+.35,z,w*.54,w*.56,.63,seam,n,PI/n)
      around(16,(a,s,c)=>b.box(x+s*w*.45,h+1.1,z+c*w*.45,.65,1.06,.53,rust,a))
    }
    const faces=n===4?[0,1,2,3]:[0,2,4,6]
    for(const side of faces){
      const a=side*tau/n,g=facade(b,x+w*(n===4?.501:.466)*sin(a),z+w*(n===4?.501:.466)*cos(a),a)
      const nwin=n===4?2:1
      for(let i=0;i<nwin;i++)g.arch((i-(nwin-1)/2)*2.12,h*.73,w*.19,h*.2,0xb97454)
    }
  }
  b.cyl(-2.95,43.87,-20.54,.041,.086,7.01,graphite,6)
  const entrance=facade(b,-2.95,-23.63,PI)
  entrance.arch(0,.18,3.57,5.43,0xb57754,mahoganyColor)
  entrance.arch(0,9.2,1.66,5.21,rust)
  entrance.arch(0,16.1,1.66,5.21,rust)
  const rear=facade(b,-5.61,24.66)
  rear.arch(0,0,2.39,4.81,rose,mahoganyColor)
  for(const v of [7.48,14.53])rear.arch(0,v,1.9,4.87,0xab6b4e)
  for(const side of both){
    const p=facade(b,-5.61+side*2.86,23.49,side*PI/4)
    for(const v of [3.09,9.61,16.01])p.arch(0,v,1.09,3.74,0xad6547)
  }
  entrance.box(0,5.86,.49,6.32,.45,1.41,rose)
  entrance.text('SMITHSONIAN',0,6.71,5.09,.57,'#f5d7ac',.39)
  for(const f of both)for(let j=0;j<12;j++){
    const x=-29.84+5.17*j
    if(Math.abs(x)<10.3)continue
    const face=facade(b,x,f>0?10.57:-6.34,f>0?0:PI)
    face.arch(0,8.16,2.07,6.17,rust)
    face.arch(0,2.07,1.86,3.89,rust)
    face.box(0,7.51,.19,5.18,.31,.58,0xb77657)
    face.box(2.44,8.08,.23,.58,15.85,.49,rust)
  }
  b.detail(d=>{
    for(const f of both){
      for(let i=0;i<80;i++)d.box(-33.07+i*.83,16.02,2.13+f*8.61,.35,.42,.39,seam)
      for(let j=0;j<23;j++)d.box(-1.22,1.36+j*.613,2.13+8.43*f,66.38,.017,.054,rust)
      for(const x of [40.44,-43.16]){
        const p=facade(d,x,2.42+7.53*f,f===1?0:PI)
        for(let j=0;j<5;j++)p.arch((j-2)*2.8,1.62,1.62,4.92,rust)
      }
    }
  })
}
const mahoganyColor=0x503021
function industries(W,b){
  stop(W,b,'Industries','Arts and Industries Building',-11,-89,167,14,'The Victorian exhibition building uses contrasting brick courses, tall arched openings and steep towers. The exterior follows the historic structure.')
  mass(b,0,0,92.74,92.73,10.41,brick)
  mass(b,0,0,100.69,21.14,15.29,rose)
  mass(b,0,0,21.14,100.69,15.29,rose)
  gableRoof(b,0,0,100.75,21.28,15.22,4.49)
  for(const f of both){
    pediment(b,0,15.24,50.48*f,21.47,4.68,49.91,f,slate)
    for(const s of both){
      mass(b,43.61*s,43.6*f,13.37,13.44,12.22,brick)
      b.cyl(43.61*s,13.57,43.6*f,4.94,9.76,2.98,slate,4,PI/4)
    }
  }
  around(4,(a,s,c)=>{
    const p=facade(b,50.5*s,50.5*c,a)
    p.arch(0,0,5.33,6.83,ivory)
    p.box(0,9.16,.11,11.91,.54,.41,coping)
    for(const j of [-1,0,1])p.arch(j*3.46,9.75,2.33,5.21,0xdaa177)
    p.text('ARTS AND INDUSTRIES',0,8.1,11,.69,'#fff1d2')
    for(const f of both){
      const [x,z]=p.coord(f*9.01,-2.56)
      mass(b,x,z,5.99,5.98,18.14,brick)
      spire(b,x,z,18.02,3.21,6.13)
      for(const h of [2.43,8.66,16.78,17.65])b.box(x,h,z,6.23,.27,6.23,h===16.78?seam:clay)
      const q=facade(b,x+s*3.04,z+c*3.04,a)
      for(const j of [-1,0,1])q.arch(j*1.62,11,1.19,4.19,0xe6b989)
      for(let i=0;i<5;i++){
        const v=p.coord(f*(14.53+4.94*i),-4.11)
        const g=facade(b,...v,a)
        g.arch(0,1.38,3.33,6.76,0xe2ad78)
        g.box(0,9.36,.17,4.97,.39,.51,ivory)
        g.box(0,.77,.16,4.97,.24,.44,clay)
      }
      const [u,v]=p.coord(f*43.61,-.14)
      const end=facade(b,u,v,a)
      for(const j of [-1,0,1])end.arch(j*3.78,2.01,2.55,7.66,0xe1b18a)
    }
  })
  b.cyl(0,18.4,0,14.69,14.69,8.65,brick,16,PI/16)
  around(16,(a,s,c)=>facade(b,14.48*s,14.48*c,a).arch(0,18.51,2.97,3.4,clay))
  b.cyl(0,22.68,0,15.21,15.21,.54,ivory,16)
  b.cyl(0,24.48,0,4.57,15.12,3.33,slate,16)
  b.cyl(0,27.39,0,4.48,4.88,2.92,b.glass,12)
  b.cyl(0,29.52,0,1,4.7,1.71,slate,12)
  b.cyl(0,31.44,0,.071,.12,2.64,bronze,6)
}
function freer(W,b) {
  stop(W,b,'Freer','Freer Gallery of Art',-10,-60,164,11,'The Renaissance Revival gallery has an open court and a pink granite exterior. A separate pavilion in the Haupt Garden marks the Sackler Gallery.')
  for(const s of both){
    mass(b,23.05*s,0,23.62,58.92,12.37,clay)
    mass(b,0,s*20.61,22.71,17.86,12.35,clay)
    ledges(b,23.09*s,0,23.62,58.92,12.37,ivory,coping)
    ledges(b,0,s*20.61,22.71,17.86,12.35,ivory,coping)
    mass(b,0,s*28,40.78,6.12,12.58,clay)
    for(let j=-7;j<=7;j++){
      const x=j*4.53,z=s*(Math.abs(j)>4?29.56:31.1)
      const p=facade(b,x,z,s===1?0:PI)
      if(Math.abs(j)<2)p.arch(0,.51,3.42,8.67,ivory)
      else p.arch(0,3.28,2.36,5.39,coping)
      p.box(0,10.18,.17,4.56,.69,.69,ivory)
      p.box(2.23,5.32,.32,.44,9.12,.62,ivory)
      p.box(0,12.37,.1,4.59,.23,.74,ivory)
    }
    for(let j=-6;j<=6;j++)facade(b,s*34.98,j*4.36,s*quarter).arch(0,3.28,2.23,5.33,coping)
  }
  b.label('FREER GALLERY OF ART',0,10.22,-31.52,14.76,.51,PI)
  b.fountain(0,0,2.76)
}
function pavilion(W,b,african){
  stop(W,b,african?'African':'Sackler',african?'National Museum of African Art':'Sackler Gallery',4,29.4,349,10,african?'The entrance pavilion and its vaulted roof stand above galleries under the Haupt Garden.':'A cluster of pyramidal roofs identifies the granite entrance pavilion. The galleries extend beneath the garden.')
  const color=african?0xb5887c:0x8b9291
  mass(b,0,0,27.82,19.72,6.31,color)
  for(const f of both){
    for(let j=-1;j<=1;j++){
      const x=j*9.2,z=4.85*f
      if(african)shell(b,x,z,4.16,6.44,3.11,0x806956)
      else b.cyl(x,8.36,z,.42,6.11,4.21,0x8d735e,4,PI/4)
      const p=facade(b,x,9.91*f,f<0?PI:0)
      p.arch(0,.41,2.49,4.47,ash)
      p.box(0,5.67,.13,9.22,.31,.46,ivory)
      p.box(4.4,3.21,.17,.45,6.52,.56,ash)
    }
    for(const s of both){
      const p=facade(b,13.97*f,s*4.85,f*quarter)
      p.arch(0,.64,2.73,4.21,ash)
      p.box(0,5.67,.13,9.87,.31,.46,ivory)
    }
  }
  b.label(african?'NATIONAL MUSEUM OF AFRICAN ART':'ARTHUR M. SACKLER GALLERY',0,5.69,10.16,13.21,.37)
}
function ringWall(b,x,y,z,r1,r2,h,color,segments=72) {
  const path=[[r1,y],[r2,y],[r2,y+h],[r1,y+h],[r1,y]]
  b.mesh(new T.LatheGeometry(path.map(([r,v])=>new T.Vector2(r,v)),segments),color,x,0,z)
}
function terrain(W,b,x,z) {
  return W.ground(x+b.x,z+b.z)-b.base
}
function pool(W,b,x,z,r,trim) {
  const y=terrain(W,b,x,z)
  ringWall(b,x,y-.16,z,r-.16,r+.49,.64,trim)
  W.fountains.push([b.x+x,b.base+y+.1,b.z+z,r-.3])
  around(28,(a,s,c)=>b.wall(x+r*s,z+r*c,tau*r/27,.53,y-1,y+.88,a))
}
function hirshhorn(W,b) {
  stop(W,b,'Hirshhorn','Hirshhorn Museum',-11,-66,166,16,'Gordon Bunshaft’s concrete drum stands on four piers. Walk beneath the ring into the open court and follow the line of the window facing the Mall.')
  stop(W,b,'HirshhornCourt','Hirshhorn courtyard',0,-16.1,180,6,'The curved inner windows look out on the bronze fountain. The drum measures about 70 metres across.')
  const concrete=0xc6c0b4
  ringWall(b,0,4.26,0,19,35.2,20.72,concrete)
  ringWall(b,0,4.22,0,18.87,35.21,.33,0x98958f)
  ringWall(b,0,24.97,0,18.95,35.29,.27,ash)
  for(const h of [6.62,12.41,18.1])ringWall(b,0,h,0,18.74,19.12,3.18,b.glass)
  around(4,(a,s,c)=>{
    b.box(s*27.61,1.08,c*27.61,6.41,6.48,10.78,concrete,a)
    b.wall(s*27.61,c*27.61,6.41,10.78,-3.1,4.33,a)
    b.box(s*26.95,25.63,c*26.95,17.29,1.1,7.83,ash,a)
  },PI/4)
  for(let i=-5;i<=5;i++){
    const t=PI+i*.056,s=sin(t),c=cos(t)
    b.box(s*35.28,14.75,c*35.28,2.05,3.19,.23,b.glass,t)
    b.box(s*35.66,13.06,c*35.66,2.04,.32,1.31,ivory,t)
    b.box(s*35.4,14.75,c*35.4,.09,3.19,.14,iron,t)
  }
  b.detail(d=>{
    around(72,(a,s,c)=>{
      d.box(s*35.19,14.71,c*35.19,.035,20.17,.061,ash,a)
      d.box(s*18.66,14.04,c*18.66,.16,19.06,.21,concrete,a)
    })
    for(let i=1;i<6;i++)ringWall(d,0,4.32+i*3.42,0,35.17,35.23,.022,ash)
  },182)
  pool(W,b,.99,-5.32,8.93,bronze)
  b.box(-17,.11,-41,17,4.88,.43,concrete)
  b.label('HIRSHHORN',-17,1.74,-41.24,12.55,1.07,PI)
  b.wall(-17,-41,17,.51,-2.4,2.66)
}
function beds(W,b,x,z,w,d,color){
  const h=terrain(W,b,x,z)
  b.box(x,h-.19,z,w,.92,d,0x445e35)
  b.box(x,h+.32,z,w-.36,.14,d-.36,color)
  b.detail(k=>{
    const random=rng(Math.round(x*61+z*13))
    for(let i=0;i<Math.min(46,w*d*2.1);i++){
      k.ball(x+(w-.41)*(random()-.5),h+.42,z+(d-.41)*(random()-.5),.172,.151,.137,i%3===0?0xf8d6ac:color,5)
    }
  },124)
}
function haupt(W,b){
  stop(W,b,'Haupt','Enid A. Haupt Garden',-.55,34.2,0,7,'The parterre, Fountain Garden and Moongate Garden sit above underground galleries. This is an interpretation of the planted garden before construction barriers.')
  for(const s of both){
    for(const t of both){
      const x=10.8*s,z=10.81*t
      for(const edge of both){
        beds(W,b,x+edge*6.47,z,1.34,13.71,0xc77188)
        beds(W,b,x,z+edge*6.58,12.01,1.35,0xe6ae58)
      }
      const y=terrain(W,b,x,z)
      b.cyl(x,y+.14,z,4.82,5.09,.56,0x597c40,26)
      ringWall(b,x,y+.41,z,2.75,4.58,.11,0xd88d7a,30)
      b.ball(x,y+.67,z,1.13,1.02,1.12,0x415630,10)
      b.bench(s*23.6,t*9.31,-s*quarter)
    }
    for(let j=0;j<6;j++)b.tree(28.21*s,-22.41+8.63*j,6.8+j%2*1.5,'cherry')
  }
  const archY=terrain(W,b,-47.1,1.8)
  b.mesh(new T.TorusGeometry(2.53,.39,8,40),ash,-47.1,archY+2.03,1.8)
  for(const s of both)b.box(-47.1+s*4.85,archY+1.56,1.8,4.35,3.77,.71,0xa7a08d)
  b.fountain(44.09,-1.27,4.73)
  for(const s of both)beds(W,b,44.09,-1.27+s*8.87,22.3,1.26,0xd4887a)
  const x=-77.41,z=-33.7,y=terrain(W,b,x,z)
  b.cyl(x,y+2.76,z,7.08,7.09,7.31,clay,8,PI/8)
  b.wall(x,z,12.95,12.96,y-1,y+7)
  around(8,(a,s,c)=>facade(b,x+6.64*s,z+6.64*c,a).arch(0,y+.49,2.77,4.57,ivory))
  shell(b,x,z,6.96,y+6.39,4.85,0x90735a)
  b.cyl(x,y+11.61,z,.29,.47,.86,bronze,8)
}
function sculpture(W,b){
  stop(W,b,'Sculpture','National Gallery Sculpture Garden',-.24,27.72,0,2,'A ring of trees frames the central fountain. Look for studies of a stepped pyramid, a spider, a typewriter eraser and an Art Nouveau Métro entrance.')
  pool(W,b,0,0,21.48,ash)
  around(14,(a,s,c,i)=>{
    if(i%7!==0)b.bench(s*26.41,c*26.41,a+PI)
    if(i%3===1)b.tree(s*34.72,c*34.72,9,'cherry')
  })
  // Small-scale studies at mapped sculpture locations.
  const site=(X,Z)=>[X-b.x,W.ground(X,Z)-b.base,Z-b.z]
  {
    const [x,y,z]=site(1120.1,-157.1)
    for(let j=0;j<24;j++){
      const edge=(24-j)*.289
      b.box(x,y+j*.192,z,edge,.195,edge,pale,PI/4)
    }
    b.wall(x,z,6.93,6.93,y-.3,y+4.69,PI/4)
  }
  {
    const [x,y,z]=site(1045.4,-237.6)
    b.ball(x,y+2.11,z,.44,.48,.61,graphite,9)
    around(8,(a,s,c,i)=>{
      let p=new T.Vector3(x+.26*s,y+2.01,z+.26*c)
      for(const [r,h] of [[1.22,2.81],[1.86+i%2*.17,1.37],[2.39+i%3*.21,.12]]){
        const v=new T.Vector3(x+(r*s*.92),y+h,z+r*c)
        b.beam(...p.toArray(),...v.toArray(),h<1?.048:.079,graphite,7)
        p=v
      }
    },.24)
  }
  {
    const [x,y,z]=site(1012.91,-247.63)
    b.cyl(x,y+1.11,z,1.14,1.14,.41,0xa42f33,38,0,quarter)
    b.cyl(x,y+1.11,z,.39,.39,.47,pale,28,0,quarter)
    b.cyl(x,y+1.11,z,.126,.126,.54,iron,12,0,quarter)
    b.box(x+.93,y+2.01,z,.45,2.27,.23,ivory,0,0,-.65)
    for(let j=0;j<14;j++)b.beam(x+1.28,y+2.46,z,x+1.03+j*.113,y+3.49-j*.042,z+.11*sin(j),.071,0x3a6080)
    b.wall(x,z,2.28,.63,y-.3,y+2.31)
  }
  {
    const [x,y,z]=site(1022.6,-173.9)
    for(const s of both){
      b.beam(x+s*1.53,y,z,x+s*1.73,y+3.08,z,.099,0x42735e)
      b.beam(x+s*1.7,y+3,z,x+s*1.31,y+3.34,z,.065,0x42735e)
      b.ball(x+s*1.29,y+3.4,z,.158,.253,.16,0xab4436,9)
      b.box(x+s*1.51,y+.61,z-1.79,.1,1.16,3.61,0x41604f)
    }
    b.box(x,y+2.87,z,3.13,.61,.15,0x375b4b)
    b.label('MÉTROPOLITAIN',x,y+2.89,z+.083,2.89,.47,0,'#f6dfa1')
  }
}
function hirshGarden(W,b){
  stop(W,b,'HirshGarden','Hirshhorn Sculpture Garden',.73,-17.8,180,5,'A shallow reflecting pool, stone walls and tree-lined courts interpret the renovated garden. The current installation and underground passage are not fully reproduced.')
  const k=terrain(W,b,0,0)
  b.box(0,k-.57,0,24.6,1.52,8.37,0xa89e90)
  b.box(0,k+.198,0,24.08,.051,7.83,still)
  b.wall(0,0,24.6,8.37,k-.9,k+1.18)
  for(const s of both){
    for(let i=0;i<9;i++){
      const x=s*(7.48+i*6.19),z=15.66
      const y=terrain(W,b,x,z)
      b.box(x,y+.36,z,6.28,2.17,.56,ash)
      for(let j=0;j<5;j++)b.box(x,y+.07+j*.31,z,6.27,.027,.59,bronze)
    }
    beds(W,b,s*19.12,-6.83,1.45,14.78,0xe4bb86)
    b.bench(s*12.54,8.83,PI)
    for(const t of both){
      b.tree(s*28.3,9.74*t,7,'cherry')
      b.tree(s*37.42,9.74*t,8.1,'cherry')
    }
  }
  // A bronze ensemble interprets the volume and grouping of Rodin's Burghers.
  for(let j=0;j<6;j++){
    const x=33+(j%3)*1.12,z=-1.2+Math.floor(j/3)*1.2,y=terrain(W,b,x,z)
    b.cyl(x,y+.76,z,.23,.4,1.53,0x415146,8)
    b.ball(x+.08,y+1.69,z+.09,.14,.21,.17,0x415146,8)
    for(const s of both)b.beam(x+s*.16,y+1.41,z,x+s*.36,y+1.2+.32*sin(j+s),z+.21,.086,0x415146)
  }
}
function botanic(W,b){
  stop(W,b,'Conservatory','U.S. Botanic Garden',-6,-80,173,11,'Eleven arches face the Mall. Behind the limestone orangery, the glasshouse rises about 28 metres above the tropical canopy.')
  const glass=new T.MeshStandardMaterial({color:0x92b6b6,transparent:true,opacity:.32,roughness:.13,metalness:.17,depthWrite:false,side:T.DoubleSide})
  const mullion=0xcacac0
  for(const s of both){
    mass(b,s*37.49,-25.31,13.1,23.87,10.32,ivory)
    ledges(b,s*37.49,-25.31,13.1,23.87,10.32)
    b.box(s*37.49,5.72,-37.3,7.74,4,.32,b.glass)
    for(let i=-2;i<=2;i++)b.box(s*37.49+i*1.45,5.72,-37.51,.17,4.07,.19,ivory)
    b.box(s*37.49,5.72,-37.51,7.82,.18,.19,ivory)
  }
  mass(b,0,-33.55,61.95,7.6,10.31,ivory)
  ledges(b,0,-33.55,61.95,7.6,10.31)
  const front=facade(b,0,-37.41,PI)
  for(let i=-5;i<=5;i++){
    front.arch(i*5.51,.61,4.24,7.41,coping)
    front.box(i*5.51,3.02,.29,4.17,.13,.16,mullion)
    if(Math.abs(i)<=1)front.box(i*5.51,1.77,.34,2.45,2.79,.11,bronze)
  }
  front.box(0,9.38,.46,38.5,1.01,.63,ivory)
  front.text('UNITED STATES BOTANIC GARDEN',0,9.38,24.47,.67,'#483c32',.79)
  b.wall(0,0,56.1,58.8,-2,26)
  b.wall(0,3.1,80,32,-2,12)
  function glasshouse(x,z,w,d,h,rise,top){
    b.box(x,-.69,z,w,3.78,d,ivory)
    b.box(x,h*.5,z,w,h,d,glass)
    const roof=new T.CylinderGeometry(top,1,rise,4,1,false,PI/4)
    roof.scale(w/Math.SQRT2,1,d/Math.SQRT2)
    b.mesh(roof,glass,x,h+rise*.5,z)
    for(const s of both){
      for(const o of [0,1]){
        const a=o?s*quarter:s===1?0:PI,span=o?d:w,deep=o?w:d,n=Math.ceil(span/2.27)
        const f=facade(b,x,z,a)
        for(let j=0;j<=n;j++){
          const p=(j/n-.5)*span
          const [u,v]=f.coord(p,deep/2),[ox,oz]=f.coord(p*top,deep/2*top)
          f.box(p,h*.5,deep*.5,.109,h,.14,mullion)
          b.beam(u,h,v,ox,h+rise,oz,.072,mullion,5)
        }
        for(let j=1;j<=3;j++)f.box(0,h*j/3,deep*.5,span,.19,.19,mullion)
        f.box(0,h+rise,deep*top/2,span*top,.27,.22,mullion)
      }
    }
  }
  glasshouse(0,3.13,29.43,32.21,16.88,11.43,.36)
  glasshouse(0,-20.68,59.94,17.56,9.51,4.1,.17)
  for(const side of both)glasshouse(27.38*side,3.14,25.41,32.28,7.93,4.84,.31)
  glasshouse(0,24.14,55.9,10.38,6.41,3.15,.21)
  const rand=rng(1723)
  for(let j=0;j<55;j++){
    const x=(rand()-.5)*74,z=(rand()-.5)*27+3.6
    const h=Math.abs(x)<10?10+rand()*8:3+rand()*4
    b.cyl(x,h*.49,z,.13,.31,h,0x766344,6)
    b.ball(x,h,z,1.4+rand()*1.5,1.38+rand()*1.6,1.83+rand(),j%2?0x456238:0x536c3b,7)
    if(j%3===0)around(6,(a,s,c)=>b.ball(x+s*1.47,h+1.89,z+c*1.47,.45,.28,1.87,0x64944e,6,a,.36))
  }
  for(const s of both){
    beds(W,b,s*19.74,-41.77,23.08,1.43,0xbc5168)
    b.bench(s*35.1,-43.44,PI)
  }
}
function bartholdi(W,b){
  stop(W,b,'Bartholdi','Bartholdi Fountain',17,16.4,314,10,'Frédéric Auguste Bartholdi’s cast-iron fountain pairs allegorical figures and water with lamps. The monument rises about nine metres.')
  const dark=0x425449
  b.fountain(0,0,14.67)
  b.cyl(0,.7,0,3.79,4.19,.76,dark,24)
  b.cyl(0,1.4,0,1.87,2.92,.81,dark,16)
  b.cyl(0,3.73,0,.86,1.22,4.11,dark,16)
  b.cyl(0,5.4,0,3.39,1.5,.71,dark,32)
  b.cyl(0,5.81,0,3.45,3.51,.23,dark,32)
  b.cyl(0,5.95,0,3.36,3.36,.06,still,32)
  around(3,(a,s,c)=>{
    b.cyl(s*1.45,2.81,c*1.45,.37,.74,2.39,dark,9)
    b.ball(s*1.49,4.13,c*1.49,.29,.39,.31,dark,9)
    for(const dir of both){
      b.beam(s*1.42+c*dir*.32,3.42,c*1.42-s*dir*.32,s*1.55+c*dir*.72,4.83,c*1.55-s*dir*.72,.13,dark)
    }
    b.ball(s*2.92,1.11,c*2.92,.61,.39,.97,dark,9,a)
    b.ball(s*3.94,1.19,c*3.94,.25,.28,.41,dark,8,a)
  })
  around(12,(a,s,c)=>{
    b.beam(2.86*s,5.48,2.86*c,3.75*s,5.23,3.75*c,.058,dark,6)
    b.cyl(s*3.75,5.68,c*3.75,.083,.12,1.11,dark,7)
    b.ball(s*3.75,6.43,c*3.75,.205,.255,.205,b.lit,8)
    b.cyl(s*3.75,6.73,c*3.75,.031,.266,.29,dark,8)
  })
  b.cyl(0,6.94,0,.38,.77,2.1,dark,10)
  b.cyl(0,8.06,0,1.27,.53,.49,dark,28)
  b.cyl(0,8.35,0,1.31,1.32,.16,dark,28)
  b.cyl(0,8.78,0,.12,.33,.75,dark,12)
  W.fountains.push([b.x,b.base+5.98,b.z,3.21])
  for(const f of both)for(const s of both){
    b.bench(s*13.74,f*13.79,Math.atan2(-s,-f))
    beds(W,b,s*16.44,f*7.64,1.31,6.88,0xe07e55)
  }
}
export function museums(W) {
  for(const [x,z,build,variant] of [
    [223.4,-175.2,corona],[456.5,-193.5,americanHistory],[807.4,-196.2,naturalHistory],
    [1070.65,-201.4,sculpture],[1333.6,-203.5,westGallery],[1625.5,-202,eastGallery],
    [688.2,152.8,freer],[767.1,168.8,pavilion,false],[848,168.6,pavilion,true],
    [809.6,76.9,castle],[806.7,135.6,haupt],[937,144.4,industries],[1071.2,51,hirshGarden],
    [1069.2,145.1,hirshhorn],[1339.8,149.1,aviation],[1623.9,144.3,nativeMuseum],
    [1940.4,168.9,botanic],[1961.7,260.9,bartholdi]
  ]){
    const b=W.make(x,z,'Museums & gardens')
    build(W,b,variant)
    b.finish()
  }
}
