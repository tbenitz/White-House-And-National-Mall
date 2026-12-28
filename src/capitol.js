// U.S. Capitol. Local +X is east, +Z south. The interpretive rooms are
// deliberately separate from the silhouette above them. See CAPITOL.md.
import { T } from './kit.js'

const {PI,cos,sin}=Math, tau=2*PI, half=PI/2, sides=[-1,1]
const marble=0xeae6db, chalk=0xfff9e9, ledge=0xcac6ba, shadow=0x99968d, base=0xd7d2c8,
  slate=0x748888, ink=0x263544, bronze=0x494944, wood=0x643b29, mahogany=0x47281d,
  gilt=0xc59950, brass=0x9e753e, velvet=0x8a2930, flagBlue=0x20385a, sandstone=0xd3bfa5
function circle(n,f,offset=0) {
  for(let i=0;i<n;i++){
    const a=tau*(i+offset)/n
    f(a,sin(a),cos(a),i)
  }
}
function revolve(b,profile,color,n=72,x=0,y=0,z=0) {
  b.mesh(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),color,x,y,z)
}
function hoop(b,x,y,z,r,h,c,n=48) {
  const profile=[[r-.065,-h/2],[r,-h/2],[r,h/2],[r-.065,h/2],[r-.065,-h/2]]
  revolve(b,profile,c,n,x,y,z)
}
function column(b,x,y,z,h,r,color=marble,rich=false) {
  b.cyl(x,y+h*.486,z,r*.84,r,h*.92,color,10)
  b.box(x,y+r*.23,z,2.42*r,.46*r,2.42*r,ledge)
  b.box(x,y+h-.27*r,z,2.4*r,.54*r,2.4*r,chalk)
  if(rich){
    b.cyl(x,y+h-.92*r,z,r*1.15,r*.8,r*.84,chalk,10)
    b.cyl(x,y+r*.58,z,r*1.2,r*1.12,r*.35,chalk,10)
  }
}
function figure(b,x,y,z,h,c,a=0,pose=0) {
  const ox=cos(a),oz=-sin(a),fx=sin(a),fz=cos(a)
  function point(dx,dy,dz){return [x+h*(dx*ox+dz*fx),y+dy*h,z+h*(dx*oz+dz*fz)]}
  b.cyl(...point(0,.28,0),h*.088,h*.147,h*.56,c,7)
  b.cyl(...point(0,.67,0),h*.14,h*.081,h*.3,c,8)
  b.ball(...point(0,.899,.009),.069*h,.102*h,.08*h,c,7,a)
  b.beam(...point(-.12,.79,0),...point(-.168,.52,.06),h*.041,c,6)
  b.beam(...point(.12,.79,0),...point(.155,.62,.025),h*.043,c,6)
  b.beam(...point(.155,.62,.025),...point(pose%2?.07:.15,pose%2?.69:.51,.16),h*.034,c,6)
  if(pose===2){
    b.ball(...point(0,1,-.02),h*.07,h*.094,h*.11,c,8,a)
    b.cyl(...point(0,.944,0),h*.065,h*.096,h*.069,c,10)
    b.ball(...point(-.136,.39,.108),.105*h,.17*h,.04*h,c,8,a)
    b.beam(...point(.145,.54,.14),...point(.2,.03,.115),.017*h,c)
  }
}
function flag(b,x,y,z,h) {
  b.cyl(x,y+h*.5,z,.075,.11,h,bronze,8)
  b.ball(x,y+h,z,.15,.15,.15,gilt,8)
  for(let i=0;i<13;i++) b.box(x-1.86,y+h-.31-i*.154,z,3.72,.155,.048,i%2?chalk:velvet)
  b.box(x-.78,y+h-.77,z,1.56,1.08,.07,flagBlue)
}
function pediment(b,x,y,z,span,h,d,face) {
  const shape=new T.Shape()
  shape.moveTo(-span/2,0); shape.lineTo(span/2,0); shape.lineTo(0,h); shape.closePath()
  b.mesh(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),base,x-d*face,y,z,face*half)
  const angle=Math.atan2(h,span/2)
  for(const s of sides){
    b.box(x,y+h*.5+.22,z+s*span/4,1.25,.47,Math.hypot(h,span/2)+.96,chalk,0,angle*s)
    b.box(x+face*.21,y+h*.5-.23,z+s*(span/4-.34),.42,.16,span*.48,shadow,0,angle*s)
  }
}
function dome(b) {
  // Ninety-six feet across inside. The outer skirt extends to 135 feet.
  revolve(b,[[20.57,21],[20.57,22.1],[19.98,22.16],[19.98,24.7],[20.55,24.88],[20.55,25.47],[17.26,25.5],
    [17.26,35.84],[20.24,35.84],[20.24,36.22],[20.48,36.32],[20.48,36.85],[19.42,37.06],[19.42,38.57],
    [20.38,38.83],[20.38,39.27],[18.6,39.32],[18.1,40.14],[16.85,40.16],[16.85,46.2],[17.85,46.2],
    [17.85,46.82],[17.36,47.1],[17.36,48.04],[16.93,48.41],[16.52,48.45]],marble)
  for(const [r,y,h] of [[20,24.58,.12],[20.32,36.2,.17],[19.5,38.39,.26],[17.42,47.2,.13]])
    hoop(b,0,y,0,r,h,shadow,72)
  const shell=[]
  for(let i=0;i<=14;i++){
    const a=1.326*i/14
    shell.push([16.6*cos(a),48.4+17.6*sin(a)])
  }
  revolve(b,shell,base)
  const rib=new T.TubeGeometry(new T.CatmullRomCurve3(shell.map(([r,y])=>new T.Vector3(0,y,r))),13,.174,5)
  circle(36,(a,s,c)=>{
    column(b,19.06*s,25.43,19.06*c,10.48,.66,chalk)
    b.mesh(rib,chalk,0,0,0,a)
    b.box(17.03*s,43.24,17.03*c,.58,6.03,.63,chalk,a)
    b.box(17.06*s,46,17.06*c,.91,.47,.92,marble,a)
  })
  circle(36,(a,s,c)=>{
    b.box(s*17.28,30.77,c*17.28,1.35,5.16,.17,b.glass,a)
    b.box(s*16.88,42.91,c*16.88,1.02,3.68,.15,b.glass,a)
    b.box(s*16.48,51.46,c*16.48,.85,2.4,.18,b.glass,a,-.17)
  },.5)
  revolve(b,[[3.85,65.36],[4.56,65.44],[4.56,66.04],[3.92,66.12],[3.92,67.24],[3.4,67.56],[2.53,67.6],
    [2.53,73.54],[3.49,73.59],[3.49,74.34],[3.78,74.55],[3.78,74.98],[3.34,75.12],[3.12,76.05],
    [2.77,76.89],[2.08,77.65],[1.11,78.31],[1.25,78.85],[1.25,79.18]],chalk,36)
  circle(12,(a,s,c)=>{
    b.cyl(s*3.12,70.44,c*3.12,.214,.262,6.02,chalk,8)
    b.box(2.49*sin(a+.26),70.6,2.49*cos(a+.26),.94,4.74,.14,b.glass,a+.26)
  })
  b.cyl(0,79.56,0,1.12,1.2,.88,bronze)
  b.ball(0,80.63,0,1.17,1.08,1.17,bronze)
  b.cyl(0,81.5,0,1.13,1.08,.51,bronze)
  figure(b,0,81.7,0,5.58,0x394541,half,2)
}
function facade(b,x,z,w,angle,count,close) {
  const cosA=cos(angle),sinA=sin(angle),spacing=w/count
  for(let i=0;i<count;i++){
    const p=(i+.5)*spacing-w/2
    const box=(offset,y,dist,width,h,d,c,tilt=0)=>b.box(x+cosA*(p+offset)+sinA*dist,y,z-sinA*(p+offset)+cosA*dist,width,h,d,c,angle,0,tilt)
    for(const [y,h] of [[3.6,3.26],[11.2,4.24],[16.96,1.67]]){
      if(!close){
        box(0,y,.082,1.56,h,.166,b.glass)
      } else {
        for(const side of sides)box(side*.87,y,.132,.195,h+.16,.284,marble)
        box(0,y-h/2-.12,.188,2.1,.24,.55,chalk)
        box(0,y+h/2+.11,.146,1.98,.22,.36,ledge)
        box(0,y,.19,.077,h,.051,base)
        box(0,y,.19,1.58,.076,.049,base)
        if(y===11.2){
          box(0,y+2.48,.31,2.32,.21,.64,chalk)
          for(const side of sides)box(side*.54,y+2.78,.29,1.25,.17,.54,base,-side*.42)
        }
      }
    }
    if(close)box(0,19.91,.19,.33,.58,.32,shadow)
  }
}
function shell(b,close=false) {
  // Main block, lower links and twin extension wings.
  function block(x,z,w,d,nx,nz,h=21.6) {
    if(!close){
      b.box(x,h/2,z,w,h,d,base)
      b.wall(x,z,w,d,-1,h)
      for(const [y,t,lip,c] of [[.46,.92,.6,ledge],[6.25,.55,.62,ledge],[6.7,.38,.93,chalk],[18.82,.32,.41,shadow],[19.22,.58,.59,marble],[20.72,.46,1.02,chalk],[21.24,.66,.49,marble]]){
        if(y<=h)b.box(x,y,z,w+2*lip,t,d+2*lip,c)
      }
      b.box(x,h+.012,z,w-1.03,.22,d-1.03,slate)
    } else {
      for(let i=0;i<9;i++)b.box(x,.95+i*.57,z,w+.055,.024,d+.055,shadow)
      for(let i=0;i<nx;i++)for(const s of sides)b.box(x+w*((i+.5)/nx-.5),h+.48,z+s*(d/2-.38),.38,.88,.34,chalk)
      for(const s of sides)b.box(x,h+.98,z+s*(d/2-.38),w,.2,.51,marble)
    }
    for(const s of sides){
      facade(b,x+s*w/2,z,d,s*half,nz,close)
      if(nx>0)facade(b,x,z+s*d/2,w,s>0?0:PI,nx,close)
    }
  }
  block(2,0,53,96,0,22)
  for(const s of sides){
    block(0,51.5*s,37,8,0,2,19.7)
    block(0,84*s,69,61,15,13)
    if(!close){
      b.box(0,22.29,s*84,53,1.2,41,shadow)
      b.box(0,23.07,s*84,53.6,.52,41.6,chalk)
      b.box(0,23.46,s*84,52,.33,40,slate)
      b.box(0,24,s*84,38,.92,29,slate)
      b.box(0,24.6,s*84,35,.34,26,0x9baaa8)
      flag(b,0,24.72,84*s,14)
    }
  }
}
function staircase(b,side,start,end,z,width,h) {
  const count=Math.round(h/.16),t=(start-end)/count,center=side*(start+end)/2
  for(let i=0;i<count;i++){
    const rise=h*(i+1)/count
    b.box(side*(start-t*(i+.5)),rise/2,z,t+.008,rise,width,i%3===2?base:marble)
  }
  b.ramp(center,z,start-end,width,side===1?h:0,side===1?0:h)
  for(const s of sides){
    const p=z+s*(width*.5+.48)
    b.box(center,h/2+.61,p,Math.hypot(start-end,h)+.32,.43,1.23,chalk,0,0,-side*Math.atan2(h,start-end))
    for(let j=0;j<8;j++){
      const height=h*(j+.675)/8+.39
      b.box(side*(start-(j+.5)*(start-end)/8),height/2,p,(start-end)/8+.015,height,1.02,base)
    }
    b.wall(center,p,start-end,1.1,0,h+1)
  }
}
function portico(b,side,z,front,wall,width,n,h,stepsEnd,stepsStart) {
  const x=side*(front+wall)/2,span=front-wall
  b.box(x,3.51,z,span,7.02,width+1.8,base)
  b.box(x,6.87,z,span+1.92,.57,width+2.8,chalk)
  b.wall(x,z,span,width+1.8,-.7,6.68)
  b.floor(x,z,span+1.94,width+2.8,7.155)
  for(let i=0;i<n;i++){
    const p=z+width*(i/(n-1)-.5)
    column(b,side*front,7.13,p,h,.703)
    b.wall(side*front,p,1.28,1.28,6.7,19)
  }
  for(const s of sides){
    column(b,side*(front-3.19),7.13,z+s*width/2,h,.713)
    b.wall(side*(front-3.19),z+s*width/2,1.38,1.38,6.7,19)
  }
  for(const [y,t,margin,c] of [[h+7.33,.46,1.32,marble],[h+8.24,1.44,1.07,base],[h+8.85,.19,1.18,shadow],[h+9.2,.51,1.62,chalk]]){
    b.box(x,y,z,span+margin*2,t,width+margin*2,c)
  }
  pediment(b,side*(front+1.18),h+9.46,z,width+2.69,4.2,span+1.69,side)
  b.box(side*(wall+.2),9.66,z,.45,5.22,3.18,mahogany)
  b.box(side*(wall+.39),9.66,z,.18,5.22,.083,gilt)
  b.box(side*(wall+.27),12.28,z,.7,.43,3.99,chalk)
  for(const s of sides)b.box(side*(wall+.31),9.7,z+1.79*s,.47,5.14,.42,chalk)
  if(stepsStart){
    staircase(b,side,stepsStart,stepsEnd,z,width-2.6,7.155)
  }
}
function exterior(b) {
  shell(b)
  dome(b)
  // Statues in the three east pediments. Silhouette studies at street scale.
  for(const z of [-84,0,84]){
    const x=z===0?40.2:44.2
    for(let i=-6;i<=6;i++){
      if(z===0&&Math.abs(i)>2)continue
      const h=3.42-Math.abs(i)*.365
      figure(b,x,21.19,z+i*1.67,h,chalk,half-.12*i,Math.abs(i)%2)
    }
  }
  // Bowed West Front and its broad stair overlooking the Mall.
  b.cyl(-21,3.47,0,15.42,15.42,6.94,base,48)
  b.cyl(-21,7.02,0,15.77,15.77,.28,chalk,48)
  b.box(-37,3.52,0,24,7.04,31,base)
  b.box(-37,7.02,0,25,.28,31.54,chalk)
  b.floor(-37,0,25,31.54,7.16)
  b.wall(-36.75,0,24.44,31,-.5,6.68)
  b.cyl(-21,19.56,0,15.52,15.52,1.8,base,48)
  b.cyl(-21,20.63,0,15.88,15.88,.46,chalk,48)
  for(let i=0;i<10;i++){
    const a=(i-4.5)*.255,x=-21-14.45*cos(a),z=14.45*sin(a)
    column(b,x,7.16,z,11.5,.664)
    b.wall(x,z,1.32,1.32,6.85,19)
  }
  b.box(-24.78,9.69,0,.49,5.08,3.32,mahogany)
  for(const s of sides)b.box(-24.92,9.69,1.83*s,.45,5.08,.36,chalk)
  b.box(-24.9,12.4,0,.75,.38,4.12,chalk)
  b.box(-25.04,9.69,0,.12,5.08,.076,brass)
  staircase(b,-1,73,49.46,0,24,7.16)
  portico(b,1,0,39,28.5,32,12,11.57,39.94,58)
  for(const s of sides){
    portico(b,1,84*s,43,34.5,30,10,11.68,43.94,61.94)
    portico(b,-1,84*s,42,34.5,31,10,11.68,42.94,61.94)
    for(const f of sides){
      for(let i=0;i<6;i++){
        const z=s*(19+i*4.66)
        column(b,f*(f<0?28.5:32),7.07,z,11.64,.65)
      }
      b.box(f*(f<0?26.34:30.33),3.53,32*s,5.25,7.06,31.96,base)
      b.box(f*(f<0?26.34:30.33),19.9,32*s,5.74,2.26,31.96,marble)
      b.wall(f*(f<0?26.34:30.33),32*s,5.25,31.96,-.8,18)
    }
    for(let i=0;i<10;i++)column(b,(i-4.5)*4.56,7.12,117*s,11.7,.68)
    b.box(0,3.55,116*s,44.23,7.1,4.65,base)
    b.box(0,19.95,116*s,44.23,2.3,4.65,marble)
    b.wall(0,116*s,44.23,4.65,-.5,18)
  }
  // East plaza, flush skylights and interpretive entry at grade.
  b.box(59,.033,0,71,.09,151,0xd9d4c7)
  b.floor(73,0,41,151,.078)
  for(const s of sides) {
    b.box(78,.27,23*s,12,.42,21,ledge)
    b.box(78,.53,23*s,11.5,.17,20.5,b.glass)
    b.wall(78,23*s,12,21,-.4,.7)
    for(let i=0;i<=8;i++)b.box(78,.68,23*s+(i-4)*2.52,11.6,.14,.12,slate)
    b.box(78,.68,23*s,.17,.14,20.5,slate)
    b.box(82,1.66,4.2*s,5.6,3.3,.47,sandstone)
    b.wall(82,4.2*s,5.6,.47,-1,4)
  }
  b.box(82,3.53,0,5.95,.46,9.2,sandstone)
  b.box(80.21,1.66,0,.31,3.24,8,b.glass)
  b.wall(80.21,0,.31,8,-1,4)
}

const galleryY=-65, cryptY=-75, visitorY=-50
const rooms=[
 ['cStatuary','National Statuary Hall'],['cCrypt','Capitol Crypt'],['cVisitor','Emancipation Hall'],
 ['cCourt','Old Supreme Court Chamber'],['cOldSenate','Old Senate Chamber'],['cSenate','Senate Chamber'],
 ['cWest','West Front terrace'],['cHouse','House Chamber']
]
function destinations(b) {
  b.stop('cWest','West Front terrace',-44,7.16,0,90,9,'Climb the west steps for a view of the Mall. The doors lead to a gallery of public and historic spaces, with interpretive connections.')
  b.stop('cEast','East Front plaza',68,.08,4,272,15,'The underground Visitor Center was integrated into the east grounds to preserve views of the Capitol. The glazed entry here is a tour marker.')
  b.stop('cRotunda','Capitol Rotunda',-6,galleryY,0,81,24,'The Rotunda rises about 55 metres to Constantino Brumidi’s 1865 fresco. Look up, then approach a marked door to explore the historic rooms. Photography by Architect of the Capitol.')
  b.stop('cStatuary','National Statuary Hall',0,galleryY,27.92,180,13,'The House met in this amphitheater until 1857. State contributions to the National Statuary Hall Collection began under an 1864 law. The figures here are studies of scale.')
  b.stop('cCrypt','Capitol Crypt',0,cryptY,3.6,0,3,'Forty sandstone columns support the Rotunda floor. A marble star marks the origin of Washington’s four quadrants. Nobody was buried in the Crypt.')
  b.stop('cOldSenate','Old Senate Chamber',0,galleryY,-29.7,0,6,'The Senate occupied this chamber from 1819 to 1859. The desk arcs, red canopy and two galleries interpret the mid-19th-century room.')
  b.stop('cCourt','Old Supreme Court Chamber',0,cryptY,-29.7,0,6,'The Court met here from 1810 until 1860. Benjamin Henry Latrobe designed a series of lobed vaults supported independently of the older building.')
  for(const [id,sz,name,description] of [
    ['cSenate',-84,'Senate','One hundred desks face a raised marble rostrum. Dark marble pilasters recall the chamber’s 1949–50 reconstruction.'],
    ['cHouse',84,'House','The House chamber has fan-shaped seating, walnut paneling, marble pilasters and an American flag behind the Speaker. Seating is representative.']
  ]){
    b.stop(id,name+' Chamber',0,galleryY,sz+10,0,4,description)
    b.stop(id+'Gallery',name+' visitors’ gallery',1.8,galleryY+5.15,sz+11.09,354,-16,'The gallery surrounds the chamber above the floor. Approach the rear door to descend.')
    b.door('Return to Rotunda',0,galleryY,sz+13,'cRotunda')
    b.door('Visitors’ gallery',6,galleryY,sz+13,id+'Gallery')
    b.door('Return to chamber',0,galleryY+5.15,sz+13,id,3.5)
  }
  b.stop('cVisitor','Emancipation Hall',81,visitorY,3,264,5,'The Visitor Center opened in 2008. This interpretation includes the plaster model of Freedom, public exhibits and a reduced visitor-services area.')
  b.stop('cExhibition','Exhibition Hall',53,visitorY,6,0,2,'Explore original displays on the history of Congress, a scale study of the dome and an interpretation of the Democracy Lab.')
  b.stop('cCafe','Capitol Café',59.1,visitorY,35.12,84,0,'A compact interpretation of the Visitor Center restaurant. The gift shop is across Emancipation Hall.')
  b.stop('cShop','Capitol Gift Shop',59.3,visitorY,-32.67,99,0,'One representative shop with display tables, bookshelves and souvenirs.')
  b.door('Capitol Rotunda',-25.6,7.16,0,'cRotunda',3.5)
  b.door('Capitol Rotunda',29.6,7.16,0,'cRotunda',3.5)
  for(const s of sides)for(const f of sides)b.door(s>0?'House Chamber':'Senate Chamber',f*35.6,7.16,s*84,s>0?'cHouse':'cSenate',3.5)
  b.door('Descend to Emancipation Hall',81.6,.08,0,'cVisitor',4)
  circle(8,(a,s,c,i)=>b.door(rooms[i][1],s*13.8,galleryY,c*13.8,rooms[i][0],3.6))
  b.door('Capitol Rotunda',0,galleryY,24.8,'cRotunda')
  for(const y of [galleryY,cryptY])b.door('Capitol Rotunda',0,y,-27.2,'cRotunda')
  b.door('Capitol Rotunda',0,cryptY,13.6,'cRotunda')
  b.door('Capitol Rotunda',60.2,visitorY,0,'cRotunda')
  b.door('Elevator to East Front',86,visitorY,0,'cEast')
  b.door('East Front plaza',85,visitorY+3.9,12,'cEast')
}
function portal(b,x,y,z,a,title,w=2.56,h=3.35) {
  const fx=sin(a),fz=cos(a)
  const box=(u,v,d,s,t,l,c)=>b.box(x+fz*u+fx*d,y+v,z-fx*u+fz*d,s,t,l,c,a)
  box(0,h/2,0,w,h,.21,mahogany)
  for(const s of sides){
    box(s*(w/2+.13),h/2,.08,.26,h,.42,marble)
    for(const fy of [.24,.72]){
      box(s*w*.25,h*fy,.116,w*.396,h*.38,.06,brass)
      box(s*w*.25,h*fy,.137,w*.375,h*.357,.052,wood)
    }
    box(s*.119,1.13,.19,.063,.36,.097,gilt)
  }
  box(0,h*.5,.147,.051,h,.07,brass)
  box(0,h+.18,.12,w+.83,.36,.54,chalk)
  box(0,h-.18,.193,w*.92,.32,.05,ink)
  b.label(title,x+fx*.232,y+h-.18,z+fz*.232,w*.85,.22,a,'#ffedc0')
}
function chandelier(b,x,y,z,h,r=1) {
  b.cyl(x,y+h/2,z,.036*r,.036*r,h,brass,7)
  b.ball(x,y,z,.36*r,.53*r,.36*r,gilt,10)
  b.ball(x,y-.44*r,z,.18*r,.39*r,.18*r,b.lit,8)
  circle(9,(a,s,c)=>{
    b.beam(x,y-.22*r,z,x+s*r,y,z+c*r,.04*r,gilt,6)
    b.cyl(x+s*r,y+.1*r,z+c*r,.127*r,.059*r,.18*r,gilt,8)
    b.ball(x+s*r,y+.37*r,z+c*r,.082*r,.206*r,.082*r,b.lit,7)
    b.beam(x,y+r*.89,z,x+s*r,y,z+c*r,.017*r,gilt,5)
  })
}
function pedestal(b,x,y,z,a,i,h=2.15){
  const r=h*.49
  b.box(x,y+r*.45,z,r,r*.9,r,ledge,a)
  b.box(x,y+r*.93,z,r*1.19,r*.13,r*1.19,marble,a)
  b.box(x,y+r*.08,z,r*1.26,r*.16,r*1.26,base,a)
  b.box(x+.506*r*sin(a),y+r*.56,z+.506*r*cos(a),r*.59,r*.19,.024,brass,a)
  figure(b,x,y+r,z,h,i%3===2?bronze:chalk,a,i%2)
  b.wall(x,z,r*1.14,r*1.14,y-.5,y+3,a)
}
function texture(file) {
  const map=new T.TextureLoader().load('assets/capitol-'+file+'.webp')
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return new T.MeshBasicMaterial({map,side:T.DoubleSide})
}
function painting(b,m,i,x,y,z,a) {
  const f=new T.PlaneGeometry(4.86,3.24)
  const uv=f.attributes.uv
  for(let j=0;j<4;j++)uv.setXY(j, .25*(i%4+.003+uv.getX(j)*.994), .5*((i<4?1:0)+.004+uv.getY(j)*.992))
  b.box(x,y,z,5.31,3.74,.24,brass,a)
  b.box(x+.1*sin(a),y,z+.1*cos(a),5.21,3.61,.15,gilt,a)
  b.box(x+.16*sin(a),y,z+.16*cos(a),4.99,3.38,.07,mahogany,a)
  b.mesh(f,m,x+.2*sin(a),y,z+.2*cos(a),a)
}
// Hexagonal medallions, gilt molding and recessed fields share one vertex buffer.
function coffers(b,x,y,z,r,rise,rows,count,extent=PI,offset=-half,end=1.5,inside=0xd2bc93) {
  const positions=[],colors=[]
  function band(p,q,color){
    const col=new T.Color(color)
    for(let k=0;k<p.length;k++){
      const j=(k+1)%p.length
      positions.push(...p[k],...q[k],...p[j],...q[k],...q[j],...p[j])
      for(let i=0;i<6;i++)colors.push(col.r,col.g,col.b)
    }
  }
  for(let i=0;i<count;i++)for(let j=0;j<rows;j++){
    const ring=(u,rim,steps=4)=>{
      const pts=[]
      for(let k=0;k<steps;k++){
        let dx=steps===4?(k===0||k===3?-1:1):sin(k*tau/steps)
        let dy=steps===4?(k>1?1:-1):cos(k*tau/steps)
        const theta=offset+(i+.5+dx*u)*extent/count
        const phi=(j+.5+dy*u)*end/rows
        pts.push([(r+rim)*cos(phi)*sin(theta),(rise+rim)*sin(phi),(r+rim)*cos(phi)*cos(theta)])
      }
      return pts
    }
    const edge=ring(.501,0),frame=ring(.412,0),recess=ring(.355,.144),panel=ring(.289,.14)
    band(edge,frame,marble); band(frame,recess,inside);band(recess,panel,0xf1e4c8);band(panel,ring(0,.125),0xd9cfb9)
    const trim=ring(.157,.12,6)
    band(trim,ring(0,-.067,6),gilt)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  b.mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),x,y,z)
}
function rotunda(b){
  const y=galleryY, images=texture('rotunda')
  b.mesh(new T.CylinderGeometry(14.64,14.64,4.46,96,1,true).scale(-1,1,1),texture('frieze'),0,y+20.2,0)
  b.cyl(0,y-.104,0,15.2,15.2,.208,0xc8b59e,64)
  b.floor(0,0,30.4,30.4,y)
  for(let i=0;i<13;i++){
    b.mesh(new T.RingGeometry(1.5+i,1.518+i,80),shadow,0,y+.009,0,0,-half)
  }
  b.cyl(0,y+.009,0,1.08,1.08,.018,chalk,48)
  circle(16,(a,s,c,i)=>{
    const box=(r,h,w,ht,d,m)=>b.box(r*s,y+h,r*c,w,ht,d,m,a)
    box(14.86,7.8,5.95,15.6,.52,0xe0d2bf)
    b.wall(14.77*s,14.77*c,6,.65,y-.3,y+15,a)
    if(i%2===1){
      painting(b,images,(i-1)/2,14.5*s,y+4.3,14.5*c,PI+a)
      box(14.5,8.98,4.86,2.74,.28,ledge)
      box(14.3,8.98,4.57,2.44,.18,marble)
      b.cyl(14.13*s,y+8.98,14.13*c,.88,.88,.22,0xd6c5ae,24,a,half)
      b.ball(13.96*s,y+8.98,13.96*c,.35,.59,.19,chalk,10,a)
    } else {
      portal(b,14.48*s,y,14.48*c,PI+a,rooms[i/2][1],3.35,4.9)
      for(const dir of sides){
        const t=a+dir*.15
        pedestal(b,13.59*sin(t),y,13.59*cos(t),PI+t,i/2+(dir>0?1:0),2.13)
      }
      box(14.42,8.68,4.2,2.13,.29,ledge)
      for(let j=0;j<9;j++) {
        const t=a+(j-4)*.028
        b.ball(14.25*sin(t),y+8.67+.54*cos(j*.76),14.25*cos(t),.17,.46,.15,marble,6)
      }
    }
    const f=a+PI/16
    b.box(14.36*sin(f),y+6.2,14.36*cos(f),.74,12.4,.74,sandstone,f)
    b.box(14.21*sin(f),y+12.58,14.21*cos(f),1.07,.48,.94,marble,f)
    b.box(14.21*sin(f),y+.62,14.21*cos(f),1.07,1.24,.94,marble,f)
  })
  revolve(b,[[15.3,36.5],[15.3,13.9],[13.91,13.9],[13.91,13.53],[14.36,13.22],[14.36,12.67]],marble,72,0,y)
  for(const [h,r,thick,col] of [[13.27,14.04,.22,brass],[15.12,14.31,.3,shadow],[15.68,14.39,.58,base],[18,14.49,.39,marble],[22.41,14.48,.54,marble],[23.36,14.19,.45,brass],[25.47,13.8,.8,marble],[26.96,13.91,.12,brass],[35.6,14.24,.63,chalk]])
    hoop(b,0,y+h,0,r,thick,col,72)
  circle(36,(a,s,c,i)=>{
    b.box(14.98*s,y+31.26,14.98*c,1.27,6.48,.17,b.lit,a)
    b.box(14.82*s,y+31.26,14.82*c,.067,6.55,.13,base,a)
    b.box(14.82*s,y+31.26,14.82*c,1.3,.08,.13,base,a)
    const t=a+tau/72
    column(b,14.58*sin(t),y+26.92,14.58*cos(t),8.73,.326,chalk)
    for(let j=0;j<5;j++){
      const f=a+j*tau/180
      b.cyl(13.97*sin(f),y+26.43,13.97*cos(f),.064,.078,.97,marble,5)
    }
  })
  coffers(b,0,y+35.75,0,14.9,16.23,6,36,tau,0,.955)
  // The painted canopy occupies a shallow cap visible through the oculus.
  const g=new T.CircleGeometry(9.07,64,0,tau)
  const uv=g.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setXY(j,.504+(uv.getX(j)-.5)*.641,.5+(uv.getY(j)-.5)*.854)
  g.attributes.position.setZ(0,-5.89)
  g.computeVertexNormals()
  b.mesh(g,texture('apotheosis'),0,y+49.07,0,0,half)
  hoop(b,0,y+49,0,8.58,.35,gilt,72)
}
function crypt(b) {
  const y=cryptY
  b.cyl(0,y-.11,0,14.85,14.85,.22,0xc1ad97,64)
  b.floor(0,0,30,30,y)
  b.cyl(0,y+6.27,0,14.85,14.85,.43,marble,64)
  b.cyl(0,y+.01,0,1.57,1.57,.022,0xae977e,48)
  const shape=new T.Shape()
  for(let i=0;i<=32;i++){
    const r=i%2?.83:i%8===0?1.4:1.16
    shape[i===0?'moveTo':'lineTo'](sin(i*PI/16)*r,cos(i*PI/16)*r)
  }
  b.mesh(new T.ShapeGeometry(shape),chalk,0,y+.03,0,0,-half)
  for(const [r,n] of [[5.93,16],[10.41,24]]){
    circle(n,(a,s,c,i)=>{
      column(b,r*s,y,r*c,3.41,.403,sandstone,true)
      b.wall(r*s,r*c,.81,.81,y-.25,y+3.45)
      b.box(r*s,y+3.5,r*c,1.24,.23,1.24,ledge,a)
      b.box(r*s,y+3.69,r*c,1.39,.16,1.39,sandstone,a)
      b.cyl(r*s,y+4.93,r*c,1.88,.655,2.39,marble,8,a)
      if(n===24&&i%3===0)chandelier(b,s*8,y+3.44,c*8,2.73,.57)
    },.5)
  }
  circle(32,(a,s,c,i)=>{
    b.box(14.62*s,y+3.05,14.62*c,2.98,6.12,.4,base,a)
    b.wall(14.62*s,14.62*c,3,.4,y-.3,y+6,a)
    if(i%2===1&&i!==1&&i!==31&&i!==17)pedestal(b,13.45*s,y,13.45*c,PI+a,i,1.85)
  })
  chandelier(b,0,y+3.74,0,2.35,1)
  portal(b,0,y,14.32,PI,'Rotunda')
}
// Historical amphitheaters use a straight proscenium and a semicircular rear wall.
function theater(b,y,z,r,depth,h,orientation,floorColor) {
  const center=z+orientation*depth*.5
  b.box(0,y-.106,center,2*r,.21,depth,floorColor)
  b.cyl(0,y-.118,z,r,r,.224,floorColor,48)
  b.floor(0,z,2*r,2*r,y)
  b.box(0,y+h/2,z,.001,.001,.001,marble)
  b.box(0,y+h/2,z+orientation*(depth+.14),2*r,h,.33,base)
  b.wall(0,z+orientation*(depth+.14),2*r,.33,y-.5,y+h)
  for(const s of sides){
    b.box(s*(r+.13),y+h/2,center,.3,h,depth,marble)
    b.wall(s*(r+.13),center,.3,depth,y-.5,y+h)
  }
  for(let i=0;i<22;i++){
    const a=((i+.5)/22-.5)*PI+(orientation>0?PI:0), x=r*sin(a),v=z+r*cos(a)
    b.box(x,y+h/2,v,r*.148,h,.42,marble,a)
    b.wall(x,v,r*.15,.42,y-.3,y+h,a)
    for(const [alt,ht,col] of [[.32,.64,ledge],[h-.53,.34,base],[h-.22,.24,chalk]])
      b.box(x-.32*sin(a),y+alt,v-.32*cos(a),r*.15,ht,.3,col,a)
  }
  b.box(0,y+h-.03,center,r*2,.16,depth,chalk)
}
function statuaryHall(b) {
  const y=galleryY,z=31.36,r=14.59
  theater(b,y,z,r,7.36,11.58,-1,marble)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=64
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#edebe2';ctx.fillRect(0,0,64,64)
  ctx.fillStyle='#3a3736';ctx.fillRect(0,0,32,32);ctx.fillRect(32,32,32,32)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.wrapT=map.wrapS=T.RepeatWrapping
  map.repeat.set(26,26)
  b.mesh(new T.CircleGeometry(r,64),new T.MeshStandardMaterial({map,roughness:.47}),0,y+.008,z,0,-half)
  const strip=new T.PlaneGeometry(2*r,7.36)
  const uv=strip.attributes.uv
  for(let j=0;j<4;j++)uv.setY(j,.5-(1-uv.getY(j))*7.36/(2*r))
  b.mesh(strip,new T.MeshStandardMaterial({map,roughness:.47}),0,y+.013,z-3.68,0,-half)
  coffers(b,0,y+11.51,z,r,6.42,6,22,PI,-half,half,brass)
  for(let i=0;i<16;i++){
    const a=((i+.5)/16-.5)*PI,s=sin(a),c=cos(a)
    column(b,13.09*s,y,z+13.09*c,10.64,.56,0x84695b,true)
    b.wall(13.09*s,z+13.09*c,1.09,1.09,y-.3,y+10)
    b.box(13.79*s,y+4.7,z+13.79*c,2.89,8.99,.36,velvet,a)
    b.ball(13.51*s,y+8.13,z+13.51*c,1.56,.68,.44,0xa73d3b,8,a)
    b.box(13.08*s,y+11.04,z+13.08*c,2.85,.85,1.31,base,a)
    pedestal(b,10.89*s,y,z+10.89*c,a+PI,i,1.94+i%3*.16)
  }
  for(const s of sides)for(let i=0;i<4;i++){
    const x=s*(4.32+2.77*i)
    column(b,x,y,25,10.34,.43,0x795947,true)
    b.wall(x,25,.91,.91,y-.2,y+10.3)
    pedestal(b,x,y,27.15,0,i,1.98)
  }
  chandelier(b,0,y+8.2,z+1.8,9.74,1.49)
  portal(b,0,y,24.18,0,'Rotunda')
}
function chair(b,x,y,z,a,c,desk=false) {
  const s=sin(a),t=cos(a)
  b.box(x,y+.33,z,.54,.48,.45,mahogany,a)
  b.box(x,y+.58,z,.59,.111,.55,c,a)
  b.box(x-.24*s,y+.82,z-.24*t,.54,.51,.112,c,a,-.08)
  if(desk){
    b.box(x+.55*s,y+.81,z+.55*t,.96,.13,.57,wood,a)
    b.box(x+.61*s,y+.39,z+.61*t,.87,.76,.21,mahogany,a)
  }
}
function oldChamber(b,court) {
  const y=court?cryptY:galleryY,z=-37.46,r=11.38,h=court?6.96:10.65
  theater(b,y,z,r,4.01,h,-1,court?0x783525:0x8f2434)
  for(let i=0;i<20;i++){
    const a=((i+.5)/20-.5)*PI,s=sin(a),c=cos(a)
    b.box(10.82*s,y+.81,z+10.82*c,1.78,1.62,.4,mahogany,a)
    if(!court){
      b.box(10.04*s,y+5.21,z+10.04*c,1.85,.39,2.79,base,a)
      b.box(8.84*s,y+5.92,z+8.84*c,1.43,1.15,.16,wood,a)
      b.box(8.84*s,y+6.54,z+8.84*c,1.55,.12,.22,brass,a)
      b.ball(10.81*s,y+9.37,z+10.81*c,1.02,.61,.34,velvet,8,a)
    }
  }
  // Rear gallery follows the curve. An interpretive portal returns to the Rotunda.
  portal(b,0,y,z+10.57,PI,'Rotunda')
  for(let i=0;i<(court?9:12);i++){
    const a=((i+.5)/(court?9:12)-.5)*PI,s=sin(a),c=cos(a)
    const x=9.18*s,v=z+9.18*c
    if(court) {
      b.beam(0,y+6.74,z,x,y+5.73,v,.23,ledge)
    }else{
      column(b,x,y,v,5.06,.126,bronze)
      b.wall(x,v,.27,.27,y-.14,y+5.16)
    }
  }
  for(let i=0;i<8;i++){
    const x=(i-3.5)*2.74
    column(b,x,y,z-2.52,5.03,court?.39:.31,court?sandstone:0x71564b,true)
    b.wall(x,z-2.52,.72,.72,y-.18,y+5)
  }
  b.box(0,y+5.24,z-3.12,22.5,.53,2.61,marble)
  if(court){
    b.cyl(0,y+6.84,z,11.52,11.52,.24,marble,48)
    for(const x of [-7,0,7]){
      b.box(x,y+2.23,z-3.88,4.56,4.35,.32,velvet)
      b.box(x,y+2.17,z-3.72,2.96,4.2,.16,b.lit)
      b.mesh(new T.TorusGeometry(2.41,.24,5,16,PI),sandstone,x,y+3.43,z-3.12)
    }
    for(const x of [-5.29,5.29]) {
      b.box(x,y+2.16,z-3.51,1.88,2.36,.29,base)
      b.box(x,y+3.3,z-3.32,1.92,.13,.28,brass)
    }
    b.box(0,y+.16,z-.84,17.24,.32,2.96,wood)
    b.box(0,y+.78,z+.58,16.06,1.21,.63,mahogany)
    b.box(0,y+1.46,z+.58,16.24,.17,.91,wood)
    b.wall(0,z+.12,16.4,2.87,y-.2,y+1.65)
    for(let i=0;i<9;i++)chair(b,(i-4)*1.73,y+.4,z-.39,0,0x401f18)
    for(const s of sides){
      b.box(3.04*s,y+.88,z+4.51,3.39,.16,1.65,flagBlue)
      for(const u of sides){
        chair(b,3.04*s+u*.78,y,z+5.65,PI,wood)
        b.box(3.04*s+u*1.39,y+.44,z+4.51,.19,.88,1.45,wood)
      }
      b.wall(3.04*s,z+4.95,3.39,2.36,y-.3,y+1.26)
    }
  } else {
    coffers(b,0,y+10.47,z,r,3.63,4,18)
    for(let i=-19;i<=19;i++){
      b.cyl(i*.55,y+5.92,z-2.01,.052,.093,.95,mahogany,6)
    }
    b.box(0,y+5.59,z-2.04,22.6,.22,.22,wood)
    b.box(0,y+6.52,z-2.04,22.6,.17,.33,brass)
    b.box(0,y+.28,z-1.05,5.8,.56,2.36,velvet)
    b.box(0,y+1.26,z-.53,3.04,1.44,.92,wood)
    b.wall(0,z-1.05,5.81,2.33,y-.12,y+2.19)
    for(const s of sides)for(let j=0;j<6;j++){
      b.ball(s*1.09,y+4.89-.133*j,z-.74,1.17,.43,.32,j%2?velvet:0x72242a,7)
      b.cyl(s*(2.03+j*.097),y+2.56,z-1.19,.21,.14,4.36,j%2?velvet:0x72242a,7)
    }
    b.ball(0,y+4.89,z-1.31,2.75,.48,1.18,velvet)
    for(const s of sides)b.cyl(2.17*s,y+2.7,z-1.31,.43,.31,4.48,velvet,10)
    for(let j=0;j<3;j++)for(let i=0;i<12+j*4;i++){
      const a=((i+.5)/(12+j*4)-.5)*2.79,dist=4.22+j*1.82
      if(Math.abs(a)<.118)continue
      const x=dist*sin(a),v=z+dist*cos(a)
      chair(b,x,y,v,a+PI,velvet,true)
      b.wall(x-.28*sin(a),v-.28*cos(a),.94,1.11,y-.19,y+1.16,a)
    }
  }
  chandelier(b,0,y+(court?4.09:6.73),z+2,court?2.59:7.35,court?.76:1.03)
}

function flatFlag(b,x,y,z,w,h) {
  const cv=document.createElement('canvas')
  cv.width=380;cv.height=200
  const c=cv.getContext('2d')
  c.fillStyle='#f6f4ee';c.fillRect(0,0,380,200)
  c.fillStyle='#9c1a30'
  for(let i=0;i<7;i++)c.fillRect(0,i*400/13,380,200/13)
  c.fillStyle='#24345b';c.fillRect(0,0,152,108)
  c.fillStyle='#f6f4ee'
  for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
    const cx=13+i*25+(j%2)*12, cy=6+j*12
    c.beginPath()
    for(let k=0;k<10;k++){
      const r=k%2?1.9:4.5
      c.lineTo(cx+sin(k*PI/5)*r,cy-cos(k*PI/5)*r)
    }
    c.fill()
  }
  const map=new T.CanvasTexture(cv)
  map.colorSpace=T.SRGBColorSpace
  const flagPlane=new T.PlaneGeometry(h,w),uv=flagPlane.attributes.uv
  for(let i=0;i<4;i++)uv.setY(i,1-uv.getY(i))
  b.mesh(flagPlane,new T.MeshBasicMaterial({map}),x,y,z,0,0,-half)
}
function legislature(b,senate) {
  const z=senate?-84:84,y=galleryY,panel=senate?0x4c6882:wood,accent=senate?0x6a403f:0xc5baaa
  b.floor(0,z,36,28,y)
  b.box(0,y-.14,z,36,.28,28,senate?0x244875:0x435064)
  b.box(0,y+11.73,z,36.2,.4,28.27,marble)
  for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++){
    b.box(i*3.87,y+11.45,z+j*3.89,3.55,.27,3.55,ledge)
    b.box(i*3.87,y+11.29,z+j*3.89,3.21,.1,3.21,chalk)
    if(i%2===0&&j%2===0)b.cyl(i*3.87,y+11.18,z+j*3.89,.72,.72,.2,b.lit,12)
  }
  for(const s of sides)for(const u of [0,1]){
    const a=u?half:0, r=u?18:14, count=u?8:10, w=u?28:36
    function box(p,t,d,l,h,m,c){b.box((u?1:0)*d*s+(u?0:p),y+t,z+(u?-p:d*s),l,h,m,c,a)}
    box(0,5.72,r+.1,w+.43,11.68,.26,senate?0xd9bf8f:base)
    box(0,2.49,r-.08,w,4.94,.18,panel)
    box(0,4.92,r-1.64,w,.46,3.34,mahogany)
    box(0,5.57,r-3.27,w,1.12,.16,panel)
    box(0,6.12,r-3.3,w,.15,.24,brass)
    box(0,10.53,r-.2,w,.26,.57,marble)
    box(0,11.1,r-.24,w,.24,.79,chalk)
    b.wall(u?s*(r+.09):0,z+(u?0:s*(r+.09)),w+.42,.31,y-.4,y+11.5,a)
    b.floor(u?s*(r-1.67):0,z+(u?0:s*(r-1.67)),u?3.34:w,u?w:3.34,y+5.15)
    b.wall(u?s*(r-3.25):0,z+(u?0:s*(r-3.25)),w-6.2,.23,y+5,y+6.23,a)
    for(let i=0;i<count;i++){
      const p=w*((i+.5)/count-.5)
      box(p,2.2,r-.27,.43,4.43,.37,accent)
      box(p,4.43,r-.28,.7,.24,.52,chalk)
      box(p,.27,r-.28,.7,.54,.58,base)
      box(p,7.31,r-.27,1.53,3.97,.12,mahogany)
      box(p,7.19,r-.42,1.31,3.68,.12,wood)
      if(!senate)b.cyl(u?s*(r-.45):p,y+9.69,z+(u?-p:s*(r-.45)),.48,.48,.31,marble,16,a,half)
    }
  }
  for(const s of sides) {
    const x=s*(senate?2.7:4.2)
    column(b,x,y,z-12.55,5.31,.32,senate?0x8b5542:0x302e31,true)
    b.box(x*.67,y+3.18,z-12.92,.28,2.96,.22,gilt)
    for(let i=0;i<2;i++)b.box(x*.67,y+2.2+1.72*i,z-12.83,.51,.12,.28,bronze)
    for(let i=0;i<3;i++){
      b.box(s*(6.61+1.7*i),y+.33,z-11.4,.42,.66,3.22,wood)
      b.box(s*(6.61+1.7*i),y+.69,z-11.4,1.64,.12,3.31,mahogany)
    }
  }
  b.box(0,y+2.73,z-13.32,10.21,5.46,.68,senate?0x203960:sandstone)
  b.box(0,y+5.48,z-12.82,10.56,.43,1.38,marble)
  b.label('IN GOD WE TRUST',0,y+5.48,z-12.113,5.86,.35,0)
  flatFlag(b,0,y+3.45,z-12.91,2.71,3.13)
  b.box(0,y+.32,z-10.4,8.88,.64,3.94,senate?base:wood)
  b.box(0,y+1.22,z-10.93,4,1.51,1.1,senate?marble:mahogany)
  b.box(0,y+2.01,z-10.93,4.28,.14,1.31,gilt)
  b.box(0,y+.86,z-8.68,7.05,.69,1.12,wood)
  b.box(0,y+1.24,z-8.68,7.47,.13,1.19,mahogany)
  b.wall(0,z-10.41,17.58,4.81,y-.2,y+2.33)
  for(let i=0;i<22;i++){
    b.box((i-10.5)*.311,y+.96,z-8.084,.177,.54,.09,bronze)
  }
  for(const s of sides){
    const x=s*7.4
    b.box(x,y+2.7,z-13.26,2.18,2.6,.37,brass)
    b.box(x,y+2.7,z-13.02,1.97,2.42,.24,ink)
    b.ball(x,y+3.08,z-12.9,.39,.55,.065,sandstone,9)
    b.ball(x,y+2.13,z-12.9,.79,.58,.056,slate,8)
  }
  // Two fan-shaped seating plans with central, side and radial aisles.
  const sizes=senate?[12,16,20,24,28]:[16,20,24,26,30,32,34,38]
  sizes.forEach((total,j)=>{
    const r=(senate?6.63:5.04)+j*(senate?1.83:1.27)
    for(const s of sides)for(let i=0;i<total/2;i++){
      const a=s*(.88/r+(.5+i)/(total*.5)*1.26+(i>=total/4?.072:0))
      const x=1.07*r*sin(a),v=z-6.47+r*cos(a)
      chair(b,x,y,v,PI+a,senate?0x181b21:0x2f3034,senate)
      b.wall(x-(senate?.28:0)*sin(a),v-(senate?.28:0)*cos(a),senate?.94:.58,senate?1.07:.59,y-.2,y+1.22,a)
    }
  })
  portal(b,0,y,z+13.46,PI,'Rotunda')
  portal(b,6,y,z+13.46,PI,'Gallery')
  portal(b,0,y+5.15,z+13.46,PI,'Chamber')
}

function visitorCenter(b) {
  const y=visitorY
  // Shared interior floor, paired clerestories and sandstone piers.
  function block(x,z,w,d,h,c,base=0,solid=true) {
    b.box(x,y+base+h/2,z,w,h,d,c)
    if(solid)b.wall(x,z,w,d,y+base-.16,y+base+h)
  }
  function words(text,x,h,z,w,size,a=0,fg='#372c25'){b.label(text,x,y+h,z,w,size,a,fg)}
  block(66,0,44,84,.29,0xcbbca7,-.29,false)
  b.floor(66,0,44,84,y)
  block(66,0,44,84,.47,chalk,10.97,false)
  for(let i=-10;i<=10;i++)block(66,i*4,44,.022,.01,shadow,0,false)
  for(let i=-5;i<=5;i++)block(66+i*4,0,.022,84,.01,shadow,0,false)
  for(const s of sides){
    block(66+22*s,0,.45,84,11,sandstone)
    block(66,42*s,44,.46,11,sandstone)
    block(59,19*s,.52,22,11,base)
    block(59,2.39*s,.52,4.78,11,base)
    block(66,30*s,28,.46,11,base)
    block(47.9,30*s,8.1,.46,11,base)
    block(77.1,19.5*s,8,13,.23,b.lit,10.73,false)
    for(let i=-3;i<=3;i++)block(77.1,19.5*s+2*i,8,.12,.44,slate,10.53,false)
    block(77.1,19.5*s,.12,13,.44,slate,10.53,false)
    for(let i=0;i<6;i++){
      const x=i%2===0?65:79,v=s*(6+Math.floor(i/2)*10)
      block(x,v,1.31,1.31,10.97,0xc6af90)
      block(x,v,1.53,1.53,.47,ledge,0,false)
      for(let j=1;j<=7;j++)block(x,v,1.324,1.324,.028,0x998a78,1.42*j,false)
      block(x,v,1.79,1.79,.34,marble,10.56,false)
    }
    for(let i=0;i<4;i++)pedestal(b,62,y,s*(10.68+5.09*i),half,i,2.41)
    for(let j=0;j<3;j++){
      const z=s*(10.49+7*j)
      block(74,z,1.4,3.21,.48,wood)
      block(74,z,.35,3.21,.48,mahogany,.48,false)
    }
    // A lower ceiling over the public amenities, with individual pendant lamps.
    block(66,36*s,44,12,.41,chalk,4.64,false)
    for(let j=0;j<8;j++) {
      const x=58.66+3.73*j
      block(x,36*s,.19,12,.24,base,4.46,false)
      for(const z of [33.5,38.4]){
        b.cyl(x,y+3.96,z*s,.025,.025,1.21,bronze,6)
        b.cyl(x,y+3.32,z*s,.27,.62,.44,slate,8)
        b.cyl(x,y+3.09,z*s,.57,.53,.074,b.lit,8)
      }
    }
    block(72.5,41.62*s,30,.28,.32,mahogany,3.87,false)
    block(72.5,41.63*s,30,.28,.72,wood,0,false)
    if(s>0)for(const x of [61.1,69.4,77.31,85.13]){
      block(x,41.63,5.28,.27,2.21,slate,1.09,false)
      block(x,41.45,4.89,.14,1.89,marble,1.28,false)
    }
    // End portals into the retail and dining areas.
    block(83.9,30*s,8.16,.42,7.72,sandstone,3.28,false)
    words(s>0?'CAPITOL CAFÉ':'GIFT SHOP',83.9,3.86,29.76*s,6.25,.56,s>0?PI:0)
    block(59,6.45*s,.52,3.43,7.41,sandstone,3.59,false)
    words('EXHIBITION HALL',59.31,4.13,6.45*s,3.36,.39,half)
    for(const z of [0,10,20]) {
      block(72,s*z,11.2,.52,.35,sandstone,10.51,false)
      if(z===0&&s<0)continue
      for(const x of [66.7,72,77.3]){
        b.cyl(x,y+9.19,s*z,.044,.044,2.49,brass,7)
        b.cyl(x,y+7.99,s*z,.62,.23,.33,b.lit,10)
        b.cyl(x,y+8.19,s*z,.68,.68,.086,bronze,10)
      }
    }
  }
  // Freedom study and an accessible entrance under the east skylights.
  block(64.98,0,2.65,2.65,1.63,base)
  block(64.98,0,2.99,2.99,.21,chalk,1.63,false)
  figure(b,64.98,y+1.81,0,5.61,chalk,half,2)
  words('FREEDOM',66.32,1.04,0,2.22,.31,half)
  words('EMANCIPATION HALL',59.34,8.15,0,13.45,.66,half)
  portal(b,59.53,y,0,half,'Capitol Rotunda')
  portal(b,87.53,y,0,-half,'Elevator   •   East Front')
  for(let i=0;i<24;i++)block(85,4.23+i*.324,3.9,.325,.1625*(i+1),marble,0,false)
  b.ramp(85,7.96,3.9,7.78,y,y+3.9,'z')
  b.floor(85,12.95,3.9,2.35,y+3.9)
  block(85,12.95,3.9,2.35,3.9,marble,0,false)
  for(const x of [83.04,86.96]){
    b.beam(x,y+.92,4.19,x,y+4.83,11.82,.054,bronze)
    for(let i=0;i<6;i++)block(x,4.23+i*1.43,.11,.11,.94,brass,i*.734,false)
    b.wall(x,9.1,.11,9.66,y-.3,y+4.9)
  }
  block(85,14.11,4.02,.28,7.64,base)
  portal(b,85,y+3.9,13.91,PI,'East Front')
  // Six original exhibit panels with a scale study of the cast-iron dome.
  const exhibit=[
    ['1787','The Constitution','Delegates met in Philadelphia','and proposed two houses of Congress.'],
    ['1793','A cornerstone','George Washington helped lay','the cornerstone of the Capitol.'],
    ['1800','The new capital','Congress convened here for','the first time in November.'],
    ['1814','Fire and rebuilding','Fire damaged both wings.','Reconstruction began the next year.'],
    ['1863','Freedom','Workers lifted the final section','of the statue atop the dome.'],
    ['2008','A public entrance','The new Visitor Center opened','beneath the East Front plaza.']
  ]
  words('THE STORY OF CONGRESS',44.3,5.32,0,14,.94,half)
  for(let i=0;i<6;i++){
    const z=(i-2.5)*7.84,item=exhibit[i]
    block(45,z,1.21,5.74,3.67,ink)
    block(45.62,z,.035,4.94,.06,gilt,2.6,false)
    item.forEach((t,j)=>words(t,45.65,[3.03,2.18,1.52,1.19][j],z,5.12,[.56,.44,.31,.31][j],half,j===0?'#f5cd75':'#f4ebd7'))
    block(48.36,z,1.54,4.32,.93,bronze)
    block(48.36,z,1.61,4.41,.11,b.lit,.93,false)
    block(48.36,z,.86,1.31,.03,base,1.04,false)
  }
  block(54,0,3.16,3.16,.95,slate)
  b.cyl(54,y+1.59,0,1.12,1.12,1.28,marble,24)
  circle(24,(a,s,c)=>b.cyl(54+1.29*s,y+1.61,1.29*c,.052,.062,1.3,chalk,5))
  b.cyl(54,y+2.32,0,1.32,1.36,.18,ledge,36)
  b.ball(54,y+2.45,0,1.14,1.31,1.14,chalk,20)
  b.cyl(54,y+3.87,0,.18,.21,.63,marble,12)
  b.cyl(54,y+4.29,0,.028,.067,.22,bronze,6)
  words('DEMOCRACY LAB',58.68,3.65,-20.51,6,.52,-half)
  for(let j=0;j<3;j++){
    block(56,-16-j*4,2,2.72,.98,wood)
    block(56,-16-j*4,1.65,2.15,.05,b.glass,.98,false)
  }
  // Public amenities, scaled restaurant, bookstore and washrooms.
  for(const s of sides){
    block(57,38.21*s,.33,7.61,5.1,ledge)
    block(57,32.84*s,.33,.94,5.1,ledge)
    block(57,33.94*s,.33,2.36,2.01,ledge,3.1,false)
    words('RESTROOMS',57.21,3.62,33.97*s,3.88,.39,half)
    block(47,36*s,6.1,12,4.56,base)
    block(50.6,36*s,1.06,7,.89,marble)
    for(let j=0;j<3;j++){
      const z=(33.8+2.35*j)*s
      block(50.13,z,.09,1.58,1.22,b.glass,1.14,false)
      b.ball(50.65,y+.88,z,.36,.047,.48,slate,8)
      block(55.42,z,2.72,.11,2.17,ledge)
      b.cyl(55.34,y+.24,z+.86*s,.34,.26,.46,marble,8)
    }
  }
  for(let i=0;i<5;i++)for(const t of sides){
    const x=61.1+i*4.52,z=36+t*2.42
    b.cyl(x,y+.41,z,.098,.18,.82,bronze,7)
    b.cyl(x,y+.87,z,.84,.84,.096,wood,14)
    b.wall(x,z,3.14,1.75,y-.3,y+1.13)
    for(const s of sides)chair(b,x+s*1.12,y,z,-s*half,wood)
  }
  for(let i=0;i<4;i++){
    const x=61.1+[0,8.3,16.21,24.03][i]
    words(['CAPITOL CAFÉ','COFFEE  •  TEA','SALADS','SANDWICHES'][i],x,2.35,41.36,4.25,.43,PI)
  }
  block(85.83,37,1.54,8.84,1.11,wood)
  block(87.58,37,.3,8.13,2.04,ink,1.6,false)
  words('CAPITOL CAFÉ',87.38,2.69,37,5.22,.56,-half,'#ffedbf')
  for(let i=0;i<8;i++)b.cyl(85.64,y+1.34,34+i*.84,.12,.09,.27,marble,8)
  block(85.83,37,1.77,9.08,.12,marble,1.11,false)
  for(let j=0;j<6;j++){
    const x=60.5+4.66*j
    block(x,-41.04,4.29,1.1,3.28,mahogany)
    for(let k=0;k<5;k++)for(let t=0;t<8;t++)block(x+(t-3.5)*.445,-40.44,.39,.39,.41,[sandstone,velvet,slate,ink][(t+j+k)%4],.23+k*.59,false)
  }
  for(const x of [62.1,69.4,76.7,84]){
    block(x,-36.11,3.36,2.1,.97,wood)
    for(let j=0;j<5;j++)b.cyl(x+(j-2)*.52,y+1.16,-36.11,.14,.12,.38,j%2?marble:flagBlue,8)
  }
}
function ornament(b) {
  shell(b,true)
  for(const s of sides){
    for(const f of sides){
      const front=f>0?43:42
      for(let i=0;i<10;i++){
        const z=s*84+(f<0?31:30)*(i/9-.5)
        b.cyl(f*front,18.01,z,.862,.54,.87,marble,10)
        b.cyl(f*front,7.59,z,.83,.87,.31,chalk,10)
      }
      for(let i=0;i<6;i++){
        const z=s*(19+4.66*i)
        b.box(f*(f<0?29.02:33.02),3.28,z,.12,3.46,2.17,b.glass)
        b.box(f*(f<0?29.14:33.14),5.26,z,.37,.42,2.67,marble)
        b.box(f*(f<0?29.12:33.12),3.28,z,.14,3.46,.12,marble)
        b.box(f*(f<0?29.12:33.12),3.28,z,.14,.14,2.17,marble)
      }
    }
  }
  for(let i=0;i<10;i++){
    const a=(i-4.5)*.255,x=-21-14.45*cos(a),z=14.45*sin(a)
    b.cyl(x,17.94,z,.85,.48,.88,chalk,12)
    b.cyl(x,7.6,z,.83,.88,.27,chalk,12)
  }
  for(const f of sides){
    b.box(-42.05,8.27,f*15.08,14.39,.23,.48,marble)
    b.box(-42.05,7.32,f*15.08,14.39,.25,.48,ledge)
    b.wall(-42.05,f*15.08,14.39,.48,7,8.38)
    for(let i=0;i<24;i++)b.cyl(-48.8+i*.59,7.78,f*15.08,.083,.137,.85,marble,6)
    for(let i=0;i<5;i++){
      const x=-49-i*5.64,h=7.16-(i*5.64/23.54)*7.16,z=f*12.47
      b.box(x,h+.69,z,1.63,1.54,1.63,marble)
      b.box(x,h+1.45,z,1.84,.157,1.84,chalk)
      b.cyl(x,h+2.22,z,.082,.17,1.48,bronze,8)
      b.ball(x,h+3.19,z,.276,.36,.276,b.lit,8)
    }
  }
  for(const [face,x] of [[-1,-25.16],[1,29]]){
    for(const s of sides)for(let j=0;j<4;j++){
      b.box(x,7.9+j*1.16,s*.81,.127,.96,1.34,bronze)
      b.box(x+.064*face,7.9+j*1.16,s*.81,.079,.82,1.21,wood)
    }
    b.box(x,11.74,0,.28,.51,3.29,ink)
    b.label('ROTUNDA',x+.163*face,11.75,0,2.69,.34,face*half,'#f8e1ac')
  }
  b.label('U.S. CAPITOL VISITOR CENTER',85.01,3.55,0,8.74,.421,half)
}
export function capitol(b){
  exterior(b)
  destinations(b)
  b.detail(ornament,240)
  b.detail(d=>{
    d.root.userData.interior=true
    rotunda(d)
    crypt(d)
    statuaryHall(d)
    for(const option of [true,false]){
      oldChamber(d,option)
      legislature(d,option)
    }
    visitorCenter(d)
  },150)
}
