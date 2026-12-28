// President's Park • commemorative landscape and public-room exhibition, pre-2025.
// Local metres east, up, south. See PRESIDENT.md for the interpretation and sources.
import {T} from './kit.js'

const P = Math.PI, sin = Math.sin, cos = Math.cos, sides = [-1,1]
const plaster=0xf5f1e7, ivory=0xfffbf1, ash=0xc2bab0, shadow=0x827b73, stone=0xd1ccc1,
  ink=0x222c31, bronze=0x365049, gold=0xc39850, oak=0x633b28, dark=0x392622,
  brass=0xe6be72, spruce=0x2c4827, rose=0xa52239, navy=0x244876, hearth=0x15120f
const repeat=(n,f)=>{for(let i=0;i<n;i++)f(i)}
// Work on a local façade, positive depth pointing outward.
function face(b,x,z,a=0){
  return (u,y,v,w,h,d,c,r=0)=>b.box(x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a),w,h,d,c,a,0,r)
}
function column(b,x,z,y,h,r,c=ivory,n=16){
  b.cyl(x,y+h*.49,z,.83*r,r,h*.89,c,n)
  for(const [at,rad,len] of [[.05,1.12,.035],[.94,1.14,.038],[.90,.98,.015]])
    b.cyl(x,y+at*h,z,r*rad,r*rad,h*len,c,n)
  for(const at of [.02,.98]) b.box(x,y+at*h,z,r*2.5,.04*h,r*2.5,c)
}
function pediment(b,x,y,z,w,h,c,sgn=1){
  const shape=new T.Shape()
  shape.moveTo(-w/2,0);shape.lineTo(0,h);shape.lineTo(w/2,0);shape.closePath()
  b.mesh(new T.ExtrudeGeometry(shape,{depth:.28,bevelEnabled:false}),c,x,y,z,sgn===1?0:P)
  for(const s of sides)b.box(x+s*w*.25,y+h*.5,z+sgn*.12,
    Math.hypot(w*.5,h)+.15,.055*w,.44,ivory,0,0,-s*Math.atan2(h,w*.5))
}
function arc(b,x,z,rx,rz,y,h,w,c,from=0,to=2*P,n=64){
  repeat(n,i=>{
    const a=from+i*(to-from)/n,d=a+(to-from)/n
    const dx=rx*(sin(d)-sin(a)),dz=rz*(cos(d)-cos(a))
    b.box(x+rx*sin(a)+dx*.5,y,z+rz*cos(a)+dz*.5,Math.hypot(dx,dz)+w*Math.tan((to-from)/(2*n)),h,w,c,-Math.atan2(dz,dx))
  })
}
function drapeFlag(b,x,y,z,scale){
  b.cyl(x,y+scale*4,z,.045,.08,scale*8,ash,10)
  b.ball(x,y+scale*8,z,.105,.105,.105,gold,8)
  const g=new T.PlaneGeometry(3.8*scale,2*scale,24,6),pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
    const u=pos.getX(i)/scale+1.9
    pos.setXYZ(i,u*scale,pos.getY(i)-scale*u*.15,(.27*sin(u*3)+.16*sin(u*6))*(.2+u*.15))
  }
  g.computeVertexNormals()
  const flag=draw(380,200,c=>{
    c.fillStyle='#fcf8eb';c.fillRect(0,0,380,200);c.fillStyle='#ae1838'
    repeat(7,i=>c.fillRect(0,200*i*2/13,380,200/13))
    c.fillStyle='#1c3560';c.fillRect(0,0,152,108);c.fillStyle='white'
    repeat(9,j=>repeat(6-j%2,i=>c.fillRect(10+25*i+(j%2)*12,7+11*j,5,5)))
  });flag.side=T.DoubleSide
  b.mesh(g,flag,x,y+scale*6.9,z)
}

export function president(b){
  residence(b)
  grounds(b)
  neighbors(b)
  // Visitors approach both porticoes. Interior rooms are entered via tour portals.
  b.stop('wNorth','North Portico',0,0,-53,180,12,'The porticoes were added after the original house was rebuilt. This commemorative model shows the pre-2025 wings.')
  b.stop('wPark','Lafayette Square',-3,0,-218,174,4,'Clark Mills depicted Andrew Jackson at the Battle of New Orleans. Four additional monuments honor European allies of the American Revolution.')
  b.stop('wEllipse','The Ellipse',0,0,350,0,0,'This open lawn anchors President’s Park South. The Zero Milestone stands along its northern edge.')
  b.stop('wEntrance','Entrance Hall',0,4.4,-10.4,180,6,'The Grand Foyer once displayed objects from the Lewis and Clark expedition. This tour interprets publicly photographed spaces.')
  b.stop('wCross','Cross Hall',-11,4.4,-1,90,4,'The central corridor links the East Room and State Dining Room. A Tiffany glass screen once divided these halls.')
  b.stop('wEast','East Room',17,4.4,-9.6,163,8,'James Hoban’s public audience room is still used for ceremonies. Three crystal chandeliers and gold curtains distinguish this setting.')
  b.stop('wRed','Red Room',-10,4.4,3,175,4,'The red silk parlor has served as a music room and an intimate setting for receptions.')
  b.stop('wBlue','Blue Room',-2.5,4.4,4.3,158,5,'An oval reception room with blue upholstery and gilt trim. James Monroe commissioned French furnishings after the War of 1812.')
  b.stop('wGreen','Green Room',10,4.4,3,184,3,'Originally planned as a dining room, it became a card room under James Monroe. Green silk and Federal furniture define this interpretation.')
  b.stop('wDining','State Dining Room',-15.2,4.4,-2.11,203,5,'The 1902 renovation enlarged the room for official dinners. See George P. A. Healy’s 1869 portrait of Lincoln.')
  b.stop('wGround','Ground Floor Corridor',7,0.1,-1,90,1,'A museum route leads to the Library, Vermeil Room and China Room. Use the marked end of the corridor to return to the State Floor.')
  b.stop('wLibrary','Library',18.8,.1,-3.8,0,1,'Bookcases, mahogany furniture and a reading table evoke the library installed in 1935.')
  b.stop('wVermeil','Vermeil Room',19,.1,3,180,2,'Vermeil is silver covered with gold. Gilt vessels are displayed against pale yellow walls.')
  b.stop('wChina','China Room',10,.1,3,180,2,'Edith Wilson established this display of presidential china in 1917. The portrait of Grace Coolidge is by Howard Chandler Christy.')
  b.stop('wOval','Oval Office exhibit',1.14,-50,-3.91,193,1,'A separate museum installation with the room’s documented proportions. The décor draws on several administrations. Return at the fireplace.')
  b.door('Enter the White House tour',0,4.4,-14,'wEntrance',3)
  b.door('Enter the Blue Room',0,4.4,18.5,'wBlue',4.4)
  b.door('Enter the White House tour',0,0,23.3,'wEntrance',4)
  b.door('Exit to the North Portico',0,4.4,-12,'wNorth',1.75)
  b.door('Exit to the South Lawn',0,4.4,15.7,'whitehouse',2.5)
  b.door('Visit the Ground Floor',8,4.4,-3.15,'wGround',2.7)
  b.door('Return to the Cross Hall',5.75,.1,-1,'wCross',2.4)
  b.door('Visit the Oval Office exhibit',24,.1,-1,'wOval',2.4)
  b.door('Visit the Oval Office exhibit',-8,4.4,-3.15,'wOval',2.7)
  b.door('Return to the public tour',0,-50,-4.2,'wCross',2.4)
  b.detail(d=>interiors(d))
}

function residence(b){
  // The south façade is about 60 feet high to the parapet.
  const W=51.2,D=26.1
  b.box(0,14.32,0,W,7.56,D,plaster)
  b.box(0,5.3,-12.92,W,10.6,.26,plaster)
  for(const s of sides){
    b.box(s*25.47,5.3,0,.26,10.6,D,plaster)
    b.box(s*15.65,5.3,12.92,19.9,10.6,.26,plaster)
  }
  b.wall(0,-12.79,51,.52);for(const s of sides)b.wall(s*15.65,12.81,19.89,.55)
  for(const s of sides)b.wall(s*25.4,0,.55,26)
  // Interior rooms occupy the same footprint.
  for(const [y,h,out,c] of [[.35,.7,.2,stone],[4,.26,.22,ash],[4.22,.21,.42,ivory],[15.54,.2,.17,ash],[15.87,.55,.52,ivory],[16.45,.4,.88,plaster],[18,.29,.35,ivory]]){
    for(const s of sides){
      b.box(0,y,s*(D*.5+out*.5),W+2*out,h,out,c)
      b.box(s*(W*.5+out*.5),y,0,out,h,D,c)
    }
  }
  b.box(0,18.35,0,35,1.85,17,plaster)
  b.box(0,19.34,0,35.5,.22,17.5,shadow)
  b.box(0,19.5,0,22,.32,7.8,ink)
  repeat(12,i=>b.box(-15.4+2.8*i,18.65,8.54,1.4,.7,.11,b.glass))
  for(const x of [-16,-9,9,16])for(const s of sides){
    b.box(x,19.9,s*5,1.52,2.9,1.32,plaster)
    b.box(x,21.25,s*5,1.85,.28,1.64,stone)
    for(const k of sides)b.cyl(x+.4*k,21.62,s*5,.17,.17,.62,ink,10)
  }
  drapeFlag(b,0,19.7,0,1.25)
  function sash(f,u,y,h,ornate=false){
    f(u,y,.07,1.98,h+.48,.17,stone)
    f(u,y,.185,1.82,h+.34,.14,ivory)
    f(u,y,.27,1.54,h,.09,b.glass)
    f(u,y-h/2-.07,.31,2.12,.18,.46,plaster)
    if(ornate)f(u,y+h*.5+.27,.28,2.3,.2,.49,ivory)
  }
  // Eleven window axes on each broad elevation.
  for(const s of sides){
    const f=face(b,0,13.05*s,s===1?0:P)
    for(let i=-5;i<=5;i++){
      const u=4.35*i
      if(s>0&&Math.abs(i)<=1)continue
      sash(f,u,12.99,3)
      if(s<0&&i===0)continue
      sash(f,u,7.16,3.95,true)
      sash(f,u,1.95,2.05)
      if(i%2===0)pediment(b,u,9.56,13.19*s,2.68,.57,plaster,s)
      else f(u,9.58,.28,2,.25,.28,stone)
    }
    for(let i=-5.5;i<=5.5;i++){
      if(s===1&&Math.abs(i)<1)continue
      f(i*4.32,9.9,.11,.82,11,.29,plaster)
      f(i*4.32,15.25,.22,1.15,.42,.42,ivory)
      f(i*4.32,4.76,.18,1.15,.58,.45,stone)
    }
    const end=face(b,s*25.6,0,s*P/2)
    for(let i=-2;i<=2;i++){sash(end,i*4.7,7.16,3.95,true);sash(end,i*4.7,12.99,3)}
  }
  // North portico, classical triangular pediment.
  b.box(0,2.2,-16.63,17.4,4.4,7.3,stone)
  b.wall(0,-16.4,17.33,6.95,-.1,4)
  b.floor(0,-16.6,17.35,7.7,4.4)
  b.ramp(0,-24.65,10,8.8,0,4.4,'z')
  repeat(25,i=>b.box(0,(i+1)*.088,-28.87+i*.35,10,(i+1)*.176,.37,stone))
  for(const s of sides){
    for(const x of [2.45,7.35]){column(b,s*x,-19.28,4.4,11.35,.61);b.wall(s*x,-19.28,1,1,4,16)}
    column(b,s*7.35,-15.75,4.4,11.35,.61)
    b.box(5.45*s,2.25,-24.6,.82,.75,9.8,plaster,0,-Math.atan(.5))
    b.box(7*s,4.86,-20.12,3.7,.93,.38,plaster)
  }
  b.box(0,16.42,-16.86,17.65,1.52,7.7,plaster)
  b.box(0,17.13,-17,18.2,.33,8,ivory)
  pediment(b,0,17.2,-20.82,18,3.49,plaster,-1)
  b.box(0,6.42,-13.36,3.17,4.15,.38,ivory)
  b.box(0,6.36,-13.6,2.64,3.91,.16,ink)
  b.box(0,6.1,-13.72,.08,3.45,.12,gold)
  b.cyl(0,13,-17,.045,.045,5.4,ink,8)
  b.cyl(0,10.03,-17,.44,.35,1.1,b.lit,8)
  // Semicircular balcony, six Ionic columns and fan of stairs.
  for(const [r,y,h,c] of [[9.1,2.2,4.35,stone],[9.43,4.27,.26,ivory],[8.38,10.16,.38,ivory],[9.22,15.99,.93,plaster],[9.65,16.62,.35,ivory],[9,17.22,1.05,plaster],[9.15,17.9,.31,ivory]]){
    const g=new T.CylinderGeometry(r,r,h,40,1,false,-P/2,P)
    b.mesh(g,c,0,y,13.05)
  }
  // Curved rear wall formed by segments, with a real hollow chamber inside.
  arc(b,0,12.8,5.92,4.19,10.08,11.5,.34,plaster,-P/2,P/2,26)
  for(const a of [-.83,0,.83]){
    const f=face(b,5.5*sin(a),12.8+4.19*cos(a),a*.82)
    sash(f,0,6.83,4.3,true);sash(f,0,12.87,4.1)
  }
  for(const s of sides){
    for(const a of [.255,.773,1.287]){const x=s*8.55*sin(a),z=13.05+8.55*cos(a)
      column(b,x,z,4.4,11.31,.56);b.wall(x,z,1,1,4,16)}
    repeat(23,i=>b.box(s*(6.6+.32*i),2.2-.094*i,18.85,.34,4.4-.188*i,3.35,stone))
    b.ramp(10.1*s,18.85,7.4,3.4,s>0?4.4:0,s>0?0:4.4)
    for(const z of [17.25,20.45])b.beam(6.5*s,5.35,z,13.9*s,.95,z,.105,ash)
  }
  b.wall(0,15.33,16.92,4.31,-.1,4);b.wall(0,19.45,12.69,3.77,-.1,4);b.wall(0,21,7.98,2,-.1,4)
  b.floor(0,16.5,14,7.1,4.4);b.floor(0,20.85,9,2.7,4.4)
  repeat(7,i=>{
    const a=(i-3)*.417,x=9.13*sin(a),z=13.05+9.13*cos(a)
    b.box(x,1.32,z,1.63,2.64,.07,ink,a)
    b.cyl(x,2.63,z,.817,.817,.08,ink,20,a,P/2)
  })
  arc(b,0,13,8.05,8.05,11.25,.14,.18,ash,-P/2,P/2,30)
  arc(b,0,13,8.49,8.49,5.24,.088,.09,shadow,-.78,.78,20)
  b.detail(d=>{
    for(const a of [-.83,0,.83]){
      const f=face(d,5.5*sin(a),12.8+4.19*cos(a),a*.82)
      for (const y of [6.83,12.87]){
        for(const k of sides)f(k*.25,y,.352,.047,4.16,.052,ivory)
        repeat(5,i=>f(0,y+(i-2)*.69,.35,1.54,.054,.064,ivory))
      }
    }
    // Cast scrolls on the portico capitals and a repeating dentil band.
    for (const s of sides){
      for(const [x,z] of [[2.45,-19.28],[7.35,-19.28],[7.35,-15.75],...[.255,.773,1.287].map(a=>[8.55*sin(a),13.05+8.55*cos(a)])]){
        for(const k of sides){
          d.cyl(s*x+k*.49,15.05,z+(z>0?.54:-.54),.185,.185,.28,stone,10,0,P/2)
          d.cyl(s*x+k*.49,15.05,z+(z>0?.71:-.71),.108,.108,.065,plaster,10,0,P/2)
        }
      }
      repeat(88,i=>d.box(i*.578-25.12,16.135,s*13.64,.27,.19,.33,ivory))
      repeat(32,i=>d.box(i*.55-8.5,16.88,-20.72,.2,.21,.29,ivory))
      repeat(17,i=>d.box(s*(8.7-i*.49),17.43+i*.19,-21.22,.29,.15,.21,ivory,0,0,-s*.36))
      const f=face(d,0,s*13.05,s===1?0:P)
      repeat(80,i=>f(-24.75+i*.625,17.22,.04,.3,.94,.22,ivory))
      for(let i=-5;i<=5;i++){
        if(s===1&&Math.abs(i)<=1) continue
        const u=i*4.35
        for(const [y,h] of [[1.95,2.05],[7.16,3.95],[12.99,3]]){
          if(s<0&&!i&&y<10)continue
          for(const k of sides)f(u+k*.26,y,.34,.045,h,.04,ivory)
          repeat(5,j=>f(u,y+(j-2)*h/6,.34,1.55,j===2?.08:.035,.04,ivory))
        }
      }
      repeat(20,i=>{const a=s*i*.077;d.box(8.05*sin(a),10.78,13+8.05*cos(a),.085,1,.085,ash)})
      repeat(18,i=>{const a=s*i*.042;d.box(8.49*sin(a),4.81,13+8.49*cos(a),.04,.87,.04,ink)})
      repeat(14,i=>d.box(s*(6.5+i*.53),4.87-i*.315,20.45,.057,.91,.057,ink))
    }
  })
  // East and West colonnades, before changes to the East Wing.
  for(const s of sides){
    b.box(s*47,2.1,5,43,4.2,6.5,plaster)
    b.wall(s*47,5,43,6.5)
    b.box(s*47,4.32,6.6,44,.51,10.8,ivory)
    b.box(s*47,4.89,11.78,44,.69,.25,plaster)
    repeat(16,i=>{
      const x=(26.7+i*2.72)*s
      b.cyl(x,2.05,11.33,.23,.28,4.1,plaster,10)
      b.box(x,2.31,8.28,1.56,2.73,.16,b.glass)
    })
    const w=s>0?18:39,l=s>0?37:32,x=s*(68.4+w*.5),z=14.5
    b.box(x,5.5,z,w,11,l,plaster);b.wall(x,z,w,l)
    b.box(x,11,z,w+1,.59,l+1,ivory)
    b.box(x,11.43,z,w-3,.46,l-4,shadow)
    for(const k of sides)for(const a of [0,P/2]){
      const f=face(b,x+k*w*.5*sin(a),z+k*l*.5*cos(a),a+(k<0?P:0))
      const span=a?l:w,n=Math.round(span/3.5)
      repeat(n,i=>{for(const y of [3,7.9])f((i+.5)*span/n-span/2,y,.05,1.6,2.8,.18,b.glass)})
    }
  }
}

function grounds(b){
  let seed=1758
  function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  function path(x1,z1,x2,z2,w,c=stone){
    const u=x2-x1,v=z2-z1
    b.box(x1+u*.5,.018,z1+v*.5,Math.hypot(u,v)+.08,.058,w,c,-Math.atan2(v,u))
  }
  // Lawn rondels and planted edges.
  b.fountain(0,-73.1,6.35)
  b.fountain(0,170.6,11.7)
  for(const [z,r] of [[-73.1,7.45],[170.6,13]]){
    arc(b,0,z,r,r,.21,.38,1.5,spruce)
    arc(b,0,z,r,r,.42,.14,1.16,z<0?rose:0xe8d9ad)
  }
  arc(b,0,-111,91,88,.015,.06,7.1,0x75736c,-1.49,1.49,50)
  arc(b,0,108,68,72,.018,.055,5.7,0x77766e,P*.5,P*1.5,45)
  path(-68,108,-58,130,5.7,0x77766e)
  path(68,108,58,130,5.7,0x77766e)
  path(-58,130,58,130,4.4,0x77766e)
  // The two terraced gardens flank the reception rooms.
  for(const s of sides){
    path(18*s,14,65*s,14,2)
    path(65*s,14,65*s,32,2)
    path(65*s,32,18*s,32,2)
    path(18*s,32,18*s,14,2)
    for(const z of [16.1,30.1]){
      b.box(42*s,.39,z,42,.8,1.3,spruce)
      repeat(8,i=>{
        b.box((23+i*5.3)*s,.46,z+(z<20?1.3:-1.3),4.8,.75,1.12,[0xc85460,0xe9dbbf,0xf1b9bc][i%3])
      })
      repeat(4,i=>b.tree((26+i*10.7)*s,z,4.5+i%2,'cherry'))
    }
    b.box(s*17.65,1.24,-15,16.4,2.48,2.85,spruce)
    for(let i=0;i<9;i++)b.tree(s*(30+rand()*10+i*9.5),-48-rand()*47,8+rand()*11)
    for(let i=0;i<18;i++)b.tree(s*(78+rand()*34),47+rand()*128,10+rand()*12)
    for(let i=0;i<16;i++){
      const a=(i+1)/17*1.33
      b.tree(s*(14+rand()*17+87*sin(a)),124+107*cos(a)-rand()*21,9+rand()*11,i%4?'elm':'cherry')
    }
    for(let i=0;i<14;i++)b.tree(s*(146+rand()*75),96+rand()*125,10+rand()*9)
    // The Ellipse has an open core. Keep trees behind its oval drive.
    repeat(37,i=>{
      const a=(i+.5)*P/38,r=13+rand()*49
      b.tree(s*(167+r)*sin(a),411+(144+r*.75)*cos(a),9+rand()*13,i%8?'elm':'cherry')
    })
    for(const z of [326,375,425,471])b.bench(s*(169-(z-410)**2*.004),z,-s*P/2)
  }
  // Ellipse, Zero Milestone, First Division Monument and Sherman memorial.
  arc(b,-.1,411,165.5,139.9,.01,.036,6.4,0x696964,0,2*P,100)
  b.box(0,.7,280.65,.54,1.36,.54,0xb49783)
  b.cyl(0,1.4,280.65,.2,.24,.1,bronze)
  b.box(-186.65,.46,165.2,15,.91,8,stone)
  b.box(-186.65,2.6,165.2,3.9,3.6,3.9,0xb18b78)
  column(b,-186.65,165.2,4.35,18,1.1,0xb49886)
  b.cyl(-186.65,24.25,165.2,.52,1.1,3.9,gold)
  b.ball(-186.65,26.52,165.2,.45,.52,.46,gold)
  for(const s of sides)b.ball(-186.65+s*.95,25.6,165,.46,2.2,.25,gold,7,0,0,-s*.54)
  rider(b,196.5,182.3)
  // Lafayette Square, centered on the Andrew Jackson monument.
  b.cyl(0,.07,-208,20,20,.15,stone,48)
  path(-110,-208,110,-208,4)
  path(0,-274,0,-142,5)
  for(const s of sides){
    path(-110,-208+s*65,110,-208+s*65,5)
    path(110*s,-273,110*s,-143,5)
    for(const j of sides){
      path(0,-208,s*103,-208+j*55,4)
      b.cyl(s*102,.1,-208+j*55,8,8,.22,stone,24)
      b.box(s*102,1.85,-208+j*55,2.96,3.7,2.96,ash)
      b.box(s*102,3.8,-208+j*55,3.5,.38,3.5,stone)
      b.cyl(s*102,5.1,-208+j*55,.5,.76,2.3,bronze,8)
      b.ball(s*102,6.47,-208+j*55,.34,.41,.36,bronze,8)
      b.beam(s*102,5.82,-208+j*55,s*103.3,5.3,-208+j*54.6,.13,bronze)
      repeat(4,i=>b.bench(s*(28+i*18),-208+j*2.8,j===1?P:0))
      repeat(14,i=>b.tree(s*(21+rand()*73),-208+j*(6+rand()*50),9+rand()*9))
    }
  }
  rider(b,0,-208)
  // A porous perimeter for the virtual visit. Openings are interpretive.
  b.detail(d=>{
    const fence=draw(512,256,c=>{
      c.clearRect(0,0,512,256); c.fillStyle='#202829'
      repeat(24,i=>{
        const x=(i+.5)*512/24
        c.fillRect(x-2.5,14,5,235)
        c.beginPath();c.moveTo(x-5,16);c.lineTo(x,1);c.lineTo(x+5,16);c.fill()
      })
      for(const y of [28,39,198,223])c.fillRect(0,y,512,5)
    })
    fence.alphaTest=.36;fence.side=T.DoubleSide
    const fencePane=new T.PlaneGeometry(5.6,2.8)
    function rail(x,z,a){
      d.mesh(fencePane,fence,x,1.52,z,a)
      d.box(x+2.8*cos(a),1.48,z-2.8*sin(a),.13,2.87,.13,ink,a)
      d.box(x,.09,z,5.62,.18,.4,stone,a)
    }
    for(const s of sides){
      repeat(20,i=>rail(s*(6+i*5.6),-103,0))
      repeat(39,i=>rail(s*115.2,-100+i*5.6,P*.5))
      repeat(32,i=>{const a=(i+1.5)*.048;rail(s*115.2*sin(a),112+117*cos(a),s*a)})
      repeat(9,i=>d.ball(s*(10+i*1.96),2.22,-15.27,1.12,1.02,1.37,0x425531,7))
    }
    d.label('ZERO  MILESTONE',0,.89,280.94,.46,.12)
  })
}

function rider(b,x,z){
  b.box(x,.35,z,6,.7,6,stone)
  b.box(x,2.1,z,3.3,3,3.8,ash)
  b.box(x,3.67,z,3.8,.26,4.3,stone)
  b.ball(x,5.45,z,.56,.73,1.61,bronze,10,0,-.53)
  b.ball(x,6.52,z+1.14,.42,1,.52,bronze,9,0,-.06)
  b.ball(x,7.05,z+1.51,.34,.39,.62,bronze,9,0,.47)
  b.ball(x,6.83,z-.42,.42,.77,.36,bronze,9,0,-.21)
  b.ball(x,7.74,z-.52,.26,.34,.29,bronze,8)
  b.beam(x-.25,7.21,z-.48,x-1.31,7.88,z+.08,.12,bronze)
  b.beam(x+.25,7.21,z-.48,x+.49,6.61,z+.84,.12,bronze)
  for(const s of sides){
    b.beam(x+s*.32,5.27,z-.74,x+s*.42,3.85,z-1.01,.16,bronze)
    b.beam(x+s*.32,5.7,z+.79,x+s*.46,5.71,z+1.84,.14,bronze)
    b.beam(x+s*.46,5.71,z+1.84,x+s*.45,5.13+s*.18,z+1.48,.11,bronze)
    b.beam(x+s*.48,6.4,z-.4,x+s*.57,5.24,z-.18,.17,bronze)
  }
}

function neighbors(b){
  // Open courts, cornices, dormer-lit mansards and the Treasury's east colonnade.
  const slate=0x414b52, granite=0xaba99f
  for(const ee of [true,false]){
    const x=ee?-187.1:192.65,z=ee?8.85:6.35,c=ee?granite:0xd9cdb9
    for(const [dx,dz,w,d] of [[-33,0,17,148],[33,0,17,148],[0,-64,51,20],[0,64,51,20],[0,0,51,20]]){
      b.box(x+dx,11.5,z+dz,w,23,d,c)
      b.box(x+dx,23.25,z+dz,w+.65,.8,d+.66,ash)
      b.box(x+dx,24.25,z+dz,w-.45,1.35,d-.45,ee?slate:stone)
      if(ee){
        b.box(x+dx,26.45,z+dz,w-2.2,3.8,d-2.2,slate)
        b.box(x+dx,28.72,z+dz,w-4.4,1.12,d-4.4,shadow)
        b.box(x+dx,29.45,z+dz,w-6.1,.83,d-6.1,slate)
      }
    }
    b.wall(x,z,83,148)
    for(let k=0;k<4;k++){
      const a=k*P/2,span=k%2?148:83,rx=x+sin(a)*(k%2?41.5:74),rz=z+cos(a)*(k%2?41.5:74)
      const f=face(b,rx,rz,a)
      for(const y of [4,16.48,21.93])f(0,y,.19,span+.5,.61,.6,stone)
      const n=k%2?30:17
      repeat(n,i=>{
        const u=span*((i+.5)/n-.5)
        for(const y of [2,7.2,13.15,19.1])f(u,y,.075,2.42,y===2?2.21:3.43,.22,b.glass)
        if(ee){
          f(u,25.84,.13,2.45,3.3,.65,stone);f(u,25.81,.5,1.86,2.71,.19,b.glass)
        }
      })
      if(ee){
        for(const u of [-span*.414,0,span*.414]){
          f(u,12,.57,13,23.94,3.21,granite)
          f(u,26.89,.79,13.4,6,3.5,slate)
          f(u,30.76,.6,10.7,2.8,3.07,slate)
          f(u,32.38,.53,9.93,.6,3.52,stone)
          for(const v of [-4,0,4])for(const y of [2,7.2,13.1,19.07,26.6])f(u+v,y,2.35,2.12,3.3,.24,b.glass)
        }
      }
      const count=ee?8:k===1?30:k===3?10:8,len=ee?29:k===1?127:34
      f(0,2,2.25,len,4,4.6,ash)
      f(0,16,2.25,len,1.22,4.6,plaster)
      repeat(count,i=>{
        const pos=(i/(count-1)-.5)*(len-3)
        b.cyl(rx+cos(a)*pos+sin(a)*3.67,9.74,rz-sin(a)*pos+cos(a)*3.67,.66,.84,11.43,c,10)
        f(pos,15,3.67,1.92,.67,1.91,stone)
      })
      if(ee){
        f(0,11,2.45,len,.71,4.22,ash)
        f(0,22.3,2.4,len,.87,4.35,stone)
      }
    }
  }
  // Four linked houses on Pennsylvania Avenue.
  for(let j=0;j<4;j++){
    const x=-146-16*j,h=[13,14,12.6,13.4][j]
    b.box(x,h*.5,-158,15.95,h,25,[0xd9d3c4,0xc6a685,0x935347,0x854737][j])
    b.wall(x,-158,16,25)
    b.box(x,h,-158,16.12,.42,25.2,ivory)
    b.box(x,h+1.1,-158,15.5,2,24.5,ink)
    for(const u of [-5.3,-1.77,1.77,5.3]) for(const y of [2.15,6,9.8]){
      b.box(x+u,y,-145.43,1.8,2.61,.18,plaster)
      b.box(x+u,y,-145.31,1.47,2.26,.11,ink)
    }
    b.box(x+5.3,1.81,-145,2.1,3.6,.3,bronze)
    b.box(x+5.3,3.77,-144.43,3.4,.31,2.7,plaster)
  }
}

// Original textile, wood and plaster motifs are rasterized on first approach.
function draw(w,h,fn){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h;fn(canvas.getContext('2d'))
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness:.79})
}
function woodFloor(){
  const m=draw(512,512,c=>{
    let t=812,rand=()=>((t=t*16807%2147483647)/2147483647)
    repeat(4,i=>repeat(4,j=>{
      c.save();c.translate(64+128*i,64+128*j);if((i+j)%2)c.rotate(P/2)
      c.fillStyle='#543626';c.fillRect(-64,-64,128,128)
      repeat(8,k=>{
        const y=-64+k*16
        c.fillStyle='hsl('+Math.floor(20+rand()*11)+', 38%, '+Math.floor(35+rand()*14)+'%)'
        c.fillRect(-64,y,127,15.4)
        repeat(9,()=>{
          c.fillStyle=rand()>.4?'#471c131c':'#f3af6d26'
          c.fillRect(-64+rand()*30,y+rand()*14,70+rand()*20,.5+rand()*1.6)
        })
      })
      c.restore()
    }))
  })
  m.map.wrapS=m.map.wrapT=T.RepeatWrapping
  m.map.repeat.set(6,4);m.roughness=.42
  return m
}
function carpet(base,trim,oval=false,seal=false){
  return draw(512,768,c=>{
    const petal=(x,y,size,color,n)=>{
      c.save();c.translate(x,y);c.fillStyle=color
      repeat(n,()=>{c.rotate(P*2/n);c.beginPath();c.ellipse(0,size*.58,size*.18,size*.43,0,0,P*2);c.fill()})
      c.restore()
    }
    if(oval){c.beginPath();c.ellipse(256,384,255,382,0,0,2*P);c.clip()}
    c.fillStyle=base;c.fillRect(0,0,512,768)
    c.globalAlpha=.53
    repeat(24,j=>repeat(16,i=>petal(16+32*i,16+32*j,5.6,trim,5)))
    c.globalAlpha=1
    const border=(n,w,col)=>{
      c.strokeStyle=col;c.lineWidth=w;c.beginPath()
      if(oval)c.ellipse(256,384,256-n,384-n,0,0,2*P)
      else c.rect(n,n,512-2*n,768-2*n)
      c.stroke()
    }
    border(3,6,'#30251f');border(9,5,trim);border(29,26,trim);border(29,23,base);border(48,4,trim)
    if(!oval){
      for(const s of sides){
        repeat(21,i=>petal(26+i*23,384+s*355,9,trim,8))
        repeat(30,i=>petal(256+s*227,38+i*24,9,trim,8))
      }
    }else repeat(64,i=>petal(256+227*sin(i*P/32),384+355*cos(i*P/32),9,trim,6))
    c.translate(256,384)
    c.strokeStyle=trim;c.lineWidth=6;c.beginPath();c.arc(0,0,107,0,P*2);c.stroke()
    repeat(26,i=>petal(122*cos(i*P/13),122*sin(i*P/13),13,trim,8))
    if(seal){
      c.fillStyle='#233e63';c.beginPath();c.arc(0,0,101,0,P*2);c.fill()
      repeat(50,i=>petal(88*cos(i*P/25),88*sin(i*P/25),4,'#fbf5cf',5))
      for(const s of sides){
        c.fillStyle='#b19056';c.beginPath();c.moveTo(0,8);c.lineTo(75*s,-50);c.lineTo(58*s,19);c.lineTo(32*s,7);c.lineTo(37*s,52);c.lineTo(0,30);c.fill()
      }
      c.fillStyle='#ede1bb';c.beginPath();c.ellipse(0,-27,17,12,0,0,2*P);c.fill()
      c.fillStyle='#fff';c.fillRect(-25,-8,50,43);c.fillStyle='#aa293e'
      repeat(6,i=>c.fillRect(-24+8*i,-8,4,43))
      c.fillStyle=navyCSS;c.fillRect(-25,-12,50,15)
    }else{
      petal(0,0,97,trim,15);petal(0,0,73,base,15);petal(0,0,39,trim,11)
    }
  })
}
const navyCSS='#25395a'
function interiors(b){
  const A=4.4,H=6.01,G=.1,L=4,star=0xffedbc
  const atlas=new T.TextureLoader().load('./assets/president-art.webp')
  atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4
  const oils=new T.MeshBasicMaterial({map:atlas,color:0xeee3d9})
  // Atlas tiles retain the archive's letterboxing. Sample only painted portions.
  function frame(x,y,z,a,id,h){
    const uvW=[.49,.409,.526,.548,.54,.533,.302,.975,.98,.986][id],uvH=id===9?.736:.98
    const w=h*1.5*uvW/uvH
    const f=face(b,x,z,a)
    f(0,y,.08,w+.27,h+.27,.14,oak)
    f(0,y,.152,w+.23,h+.23,.08,gold)
    f(0,y,.21,w+.114,h+.115,.07,dark)
    f(0,y,.255,w+.075,h+.075,.047,brass)
    const plane=new T.PlaneGeometry(w,h),uv=plane.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,((id%2)+.5+(uv.getX(i)-.5)*uvW)/2,
      (4-Math.floor(id/2)+.5+(uv.getY(i)-.5)*uvH)/5)
    b.mesh(plane,oils,x+.283*sin(a),y,z+.283*cos(a),a)
  }
  const floor=woodFloor()
  const marble=draw(512,512,c=>{
    repeat(8,i=>repeat(8,j=>{
      c.fillStyle=(i+j)%2?'#c7a897':'#f2e6d0'
      c.fillRect(64*i,64*j,64,64)
      c.strokeStyle='#6a574c';c.lineWidth=.67;c.strokeRect(64*i,64*j,64,64)
    }))
  })
  const glow=new T.MeshBasicMaterial({color:0xffeed0})
  // Soft projected contact beneath the furniture, also visible below the overhangs.
  const occlusion=draw(72,72,c=>{
    const grad=c.createRadialGradient(36,36,0,36,36,36)
    grad.addColorStop(0,'rgba(25,13,5,.64)');grad.addColorStop(.5,'rgba(30,19,8,.36)');grad.addColorStop(1,'rgba(30,19,8,0)')
    c.fillStyle=grad;c.fillRect(0,0,72,72)
  })
  const ao=new T.MeshBasicMaterial({map:occlusion.map,transparent:true,depthWrite:false})
  const contact=(x,y,z,w,d,a=0)=>b.box(x,y+.032,z,w,.001,d,ao,a)
  // Wallpaper includes a repeating woven rosette and darkening near the coving.
  const silk=new Map()
  function lining(color){
    if(silk.has(color))return silk.get(color)
    const m=draw(512,512,c=>{
      c.fillStyle='#'+color.toString(16).padStart(6,'0');c.fillRect(0,0,512,512)
      const tint=c.createLinearGradient(0,0,0,512)
      tint.addColorStop(0,'rgba(43,33,10,.38)');tint.addColorStop(.32,'rgba(255,251,243,.012)')
      tint.addColorStop(.56,'rgba(241,209,144,.028)');tint.addColorStop(1,'rgba(60,38,23,.25)')
      c.fillStyle=tint;c.fillRect(0,0,512,512)
      repeat(16,j=>repeat(24,i=>{
        const x=(i+j%2*.5)*512/24,y=j*32
        c.fillStyle='rgba(234,219,171,.12)';c.fillRect(x,y,1,32)
        for(const k of sides){
          c.beginPath();c.ellipse(x+k*2.9,y+7,2.1,5,k*.47,0,2*P);c.fill()
          c.beginPath();c.ellipse(x+k*2.2,y+17,1.7,3.4,-k*.38,0,2*P);c.fill()
        }
      }))
    })
    silk.set(color,m);return m
  }
  const vitrage=draw(128,256,c=>{
    const g=c.createLinearGradient(0,0,0,256)
    g.addColorStop(0,'#c6dced');g.addColorStop(.42,'#f4f3dd');g.addColorStop(1,'#cbd592')
    c.fillStyle=g;c.fillRect(0,0,128,256)
    c.fillStyle='#79844e5a'
    repeat(18,i=>{c.beginPath();c.arc(i*8,190+36*sin(i*.53),20,0,2*P);c.fill()})
    c.fillStyle='#fffaf0'; repeat(4,i=>c.fillRect(42*i,0,3,256));repeat(7,i=>c.fillRect(0,42*i,128,3))
  })
  vitrage.emissiveMap=vitrage.map;vitrage.emissive.setHex(0xe3d9c9)
  const ruby=carpet('#7e2531','#deb673'),blue=carpet('#1b426c','#cfac68',true),sage=carpet('#4d6648','#e4d6bb'),
    sand=carpet('#c6ad83','#7e674d'),runner=carpet('#9a1826','#edd188'),round=carpet('#224869','#cea66a',true,true)
  for(const m of [blue,round])m.alphaTest=.33
  const plasterWall=0xe5d8bf
  function boxFloor(x,z,w,d,y,h,flooring=floor){
    b.floor(x,z,w,d,y)
    b.box(x,y-.075,z,w,.15,d,flooring)
    b.box(x,y+h+.025,z,w,.08,d,ivory)
  }
  function rug(x,y,z,w,d,m){
    b.mesh(new T.PlaneGeometry(w,d),m,x,y+.022,z,0,-P/2)
  }
  function wall(x,z,w,y,h,c=plasterWall,a=0){
    const f=face(b,x,z,a)
    f(0,y+h*.5,0,w,h,.16,lining(c))
    b.wall(x,z,w,.16,y-.015,y+h,a)
    f(0,y+.47,.087,w,.94,.06,plaster)
    for (const [at,d,len,color] of [[.11,.22,.24,ash],[.96,.24,.09,ivory],[1.04,.21,.035,brass],[h-.34,.22,.12,ivory],[h-.19,.3,.19,stone],[h-.063,.42,.1,ivory]]){
      f(0,y+at,.05,w,len,d,color)
    }
    for(const k of sides){
      f(k*(w*.5-.057),y+h*.5,.095,.057,h,.08,plaster)
    }
    const n=Math.max(1,Math.round(w/1.42))
    repeat(n,i=>f((i+.5)*w/n-w*.5,y+.53,.128,w/n-.1,.56,.038,0xded3bf))
  }
  function portal(x,z,y,h,a,label=''){
    const f=face(b,x,z,a)
    for(const s of sides){
      f(1.27*s,y+1.51,0,.22,3.02,.42,ivory)
      f(1.37*s,y+1.5,0,.06,3,.54,ash)
      f(1.31*s,y+2.88,0,.39,.27,.55,stone)
    }
    f(0,y+3+(h-3)*.5,0,2.57,h-3,.23,plasterWall)
    f(0,y+3.05,0,2.87,.27,.52,ivory)
    f(0,y+3.21,0,3.01,.12,.59,ash)
    if(label){
      b.label(label,x+.278*sin(a),y+3.03,z+.278*cos(a),1.86,.21,a,'#483621', '#f6ecd7')
    }
  }
  function fixedDoor(x,y,z,a,label){
    const f=face(b,x,z,a)
    f(0,y+1.5,.21,2.33,3,.22,oak)
    for(const s of sides){
      for(const y0 of [.81,2.12])f(s*.56,y+y0,.33,.9,1.17,.1,dark)
      f(s*.127,y+1.14,.419,.09,.21,.11,brass)
    }
    f(0,y+3.04,.29,2.71,.22,.38,ivory)
    if(label)b.label(label,x+.5*sin(a),y+3.04,z+.5*cos(a),2.15,.19,a,'#51371f','#f6ecd7')
  }
  function window(x,y,z,a,curtain,h=4.2){
    const f=face(b,x,z,a)
    f(0,y+h/2+.34,.14,1.95,h+.19,.15,ivory)
    f(0,y+h/2+.34,.23,1.62,h,.055,vitrage)
    f(0,y+h+.6,.37,2.64,.18,.21,brass)
    f(0,y+h+.36,.31,2.29,.34,.15,curtain)
    for(const s of sides){
      // Splayed pleats and cords frame the translucent panes.
      repeat(4,i=>f(s*(.87+i*.091),y+h*.47+.24,.39+.055*(i%2),.154,h*.96,.125,curtain,s*.067))
      f(s*1.04,y+h*.36,.53,.55,.13,.18,gold,-s*.21)
      f(s*.48,y+h+.19,.48,1.16,.24,.18,curtain,s*.28)
      f(s*.48,y+h+.05,.47,1.15,.042,.16,brass,s*.28)
    }
  }
  function fire(x,y,z,a,id){
    contact(x,y,z,4,2.6,a)
    const f=face(b,x,z,a)
    f(0,y+.7,.24,2.59,1.39,.4,stone)
    f(0,y+.59,.47,1.71,1.18,.12,hearth)
    f(0,y+1.43,.36,2.85,.14,.74,ivory)
    f(0,y+.06,.67,3,.11,1.34,ash)
    for(const s of sides){
      f(1.03*s,y+.76,.52,.33,1.24,.26,ivory)
      f(.57*s,y+.38,.64,.058,.69,.064,brass)
      f(.85*s,y+1.69,.28,.12,.4,.15,brass)
      f(.85*s,y+1.92,.28,.06,.15,.11,glow)
    }
    f(0,y+.28,.59,1.3,.1,.21,bronze)
    frame(x,y+2.92,z,a,id,id===9?1.07:2.26)
  }
  function chandelier(x,y,z,h,s=1){
    const top=y+h-.12,u=y+h*.67
    b.cyl(x,top,z,.89*s,.8*s,.12,stone,28)
    b.cyl(x,(top+u)*.5,z,.032,.032,top-u,gold,8)
    b.cyl(x,u+.36*s,z,.15*s,.31*s,1.15*s,brass,16)
    b.cyl(x,u+.91*s,z,.246*s,.244*s,.087*s,brass,16)
    repeat(18,i=>{
      const dx=sin(i*P/9)*s,dz=cos(i*P/9)*s
      b.beam(x+.23*dx,u+.928*s,z+.23*dz,x+.46*dx,u+.32*s,z+.46*dz,.026*s,glow,5)
      b.beam(x+.46*dx,u+.32*s,z+.46*dz,x+.78*dx,u-.19*s,z+.78*dz,.025*s,glow,5)
      b.beam(x+.7*dx,u-.21*s,z+.7*dz,x+.25*dx,u-.68*s,z+.25*dz,.022*s,glow,5)
    })
    b.cyl(x,u-.19*s,z,.81*s,.81*s,.14*s,gold,24)
    b.cyl(x,u-.47*s,z,.57*s,.17*s,.48*s,brass,16)
    b.ball(x,u-.8*s,z,.1*s,.15*s,.1*s,glow,7)
    repeat(12,i=>{
      const a=i*P/6,dx=sin(a)*s,dz=cos(a)*s
      b.beam(x+.17*dx,u+.98*s,z+.17*dz,x+.79*dx,u-.18*s,z+.79*dz,.036*s,ivory,5)
      b.beam(x+.62*dx,u-.22*s,z+.62*dz,x+.95*dx,u-.07*s,z+.95*dz,.035*s,gold,5)
      b.cyl(x+.95*dx,u+.09*s,z+.95*dz,.034*s,.045*s,.36*s,glow,6)
      b.ball(x+.95*dx,u+.32*s,z+.95*dz,.057*s,.11*s,.057*s,glow,6)
      b.cyl(x+.75*dx,u-.42*s,z+.75*dz,.054*s,.01,.32*s,glow,5)
    })
  }
  function chair(x,y,z,a,c,w=.61,wood=oak){
    contact(x,y,z,w*1.9,1.42,a)
    const f=face(b,x,z,a)
    f(0,y+.47,0,w,.15,.62,c)
    f(0,y+.8,-.265,w,.59,.12,c)
    f(0,y+1.11,-.255,w+.04,.064,.126,wood)
    for(const s of sides){
      f(s*(w*.5-.045),y+.55,-.26,.065,1.1,.084,wood)
      f(s*(w*.5-.045),y+.235,.26,.063,.47,.06,wood)
    }
    if(w>1){
      for(const s of sides)f(s*(w*.5-.06),y+.65,0,.126,.48,.63,c)
    }
    b.wall(x,z,w,.61,y-.01,y+1,a)
  }
  function bouquet(x,y,z){
    b.cyl(x,y+.17,z,.17,.08,.35,brass,8)
    repeat(10,i=>{
      const a=i*2.4,dx=sin(a),dz=cos(a),h=y+.57+.17*cos(i*3.56)
      b.beam(x,y+.25,z,x+.27*dx,h,z+.27*dz,.009,spruce,5)
      b.ball(x+.22*dx,h-.035,z+.22*dz,.105,.044,.05,0x536730,6,a,.25)
      b.ball(x+.272*dx,h,z+.272*dz,.077,.084,.057,[0xcd4353,0xeee4b0,0xe7b5a2][i%3],6)
    })
    repeat(7,i=>b.ball(x+.18*sin(i*2.37),y+.455+.11*sin(4*i),z+.18*cos(i*2.37),.135,.13,.12,[rose,ivory,0x5e7a3a][i%3],6))
  }
  function table(x,y,z,r=.74){
    contact(x,y,z,r*3.44,r*3.44)
    b.cyl(x,y+.78,z,r,r,.085,oak,22)
    b.cyl(x,y+.36,z,r*.15,r*.25,.72,dark,10)
    b.cyl(x,y+.07,z,r*.64,r*.68,.14,oak,12)
    b.wall(x,z,r*1.6,r*1.6,y-.01,y+.84)
  }
  function lamp(x,y,z){
    table(x,y,z,.49)
    b.cyl(x,y+1.075,z,.034,.08,.53,gold,8)
    b.cyl(x,y+1.42,z,.177,.33,.37,glow,15)
  }
  // The State Floor. Open doorways let the viewer walk through all seven public spaces.
  boxFloor(0,0,50.5,25.6,A,H)
  b.box(0,A+.002,-1.07,28,.01,5.08,marble)
  b.box(0,A+.002,-8,11.14,.01,9.05,marble)
  rug(0,A,-1,27.88,2.76,runner)
  rug(0,A,-8,6.7,6.51,ruby)
  wall(0,-12.55,11.2,A,H)
  fixedDoor(0,A,-12.55,0,'North Portico')
  for (const s of sides){
    wall(s*5.55,-8.05,9,A,H,plasterWall,-s*P/2)
    wall(s*9.75,-3.52,8.38,A,H)
    fixedDoor(s*8,A,-3.52,0,s>0?'Ground Floor':'Oval Office exhibit')
    frame(s*11.65,A+2.86,-3.4,0,s>0?3:4,2.78)
    for(const x of [2.24,4.78]){
      column(b,x*s,-3.54,A,H,.25)
      b.wall(x*s,-3.54,.5,.5,A,A+H)
    }
    frame(5.43*s,A+2.87,-8.64,-s*P/2,s>0?2:1,3.3)
    table(s*4.48,A,-10.92,.61);bouquet(s*4.48,A+.82,-10.92)
    for(const i of [4.35,11.48])chair(i*s,A,-2.93,0,rose,1.75,gold)
    chandelier(s*7.22,A,-1,H,.89)
    portal(s*14,-1,A,H,-s*P/2,s>0?'East Room':'State Dining Room')
  }
  chandelier(0,A,-8,H,1.07);chandelier(0,A,-1,H,.79)
  // Cross-hall wall and three entrances.
  for(const [x,w] of [[-12.62,2.74],[-5,7.53],[5,7.53],[12.62,2.74]])wall(x,1.55,w,A,H,plasterWall,P)
  for(const [x,title] of [[-10,'Red Room'],[0,'Blue Room'],[10,'Green Room']])portal(x,1.55,A,H,P,title)
  for(const s of sides){
    chair(s*4.43,A,1,P,rose,1.77,gold)
    frame(s*4.43,A+2.73,1.42,P,s>0?8:7,1.87)
  }
  // East Room.
  wall(19.53,-12.55,11.1,A,H);wall(19.53,12.53,11.1,A,H,plasterWall,P)
  wall(25.1,0,25.08,A,H,plasterWall,-P/2)
  wall(14,-7.38,10.27,A,H,plasterWall,P/2)
  wall(14,6.4,12.26,A,H,plasterWall,P/2)
  rug(19.6,A,0,8.7,20.8,sand)
  for(const z of [-7,0,7]){
    chandelier(19.6,A,z,H,1.25)
    for(const k of [0,1]){
      const d=8.71-.63*k,w=9.92-.65*k
      for(const s of sides){
        b.box(19.6+w*.5*s,A+H-.09,z,.14,.14,d,stone)
        b.box(19.6,A+H-.09,z+d*s*.5,w,.14,.14,stone)
      }
    }
  }
  for(const s of sides){
    for(const x of [16.52,19.59,22.68])window(x,A,12.44*s,s>0?P:0,gold)
    window(25.02,A,9.7*s,-P/2,gold);window(25.02,A,3.4*s,-P/2,gold)
    fire(25.03,A,s*6.57,-P/2,s===1?4:3)
    frame(14.13,A+2.84,s*7.24,P/2,s===1?1:2,3.62)
    chair(14.65,A,7.27*s,P/2,0xbaa27e,2.41,gold)
  }
  window(25.02,A,0,-P/2,gold)
  // State Dining Room. The north mantel carries Healy's portrait.
  wall(-19.53,-3.85,11.1,A,H)
  wall(-19.53,12.53,11.1,A,H,plasterWall,P)
  wall(-25.1,4.35,16.39,A,H,plasterWall,P/2)
  wall(-14,-3.08,1.65,A,H,plasterWall,-P/2)
  wall(-14,6.4,12.26,A,H,plasterWall,-P/2)
  fire(-19.54,A,-3.76,0,0)
  for(const x of [-22.8,-16.2])lamp(x,A,-2.66)
  for(const x of [-22.8,-19.55,-16.3])window(x,A,12.4,P,0x417486)
  for(const z of [-.63,4.32,9.4])window(-25,A,z,P/2,0x417486)
  rug(-19.5,A,4.5,9,14.1,sand)
  chandelier(-19.5,A,4.45,H,1.25)
  for(const s of sides){
    const x=-19.54+s*2.38
    for(const z of [1.27,7.46]){
      contact(x,A,z,3.75,3.75)
      b.cyl(x,A+.392,z,1.15,1.28,.78,plaster,24)
      b.cyl(x,A+.79,z,1.18,1.18,.075,ivory,24)
      b.wall(x,z,2.32,2.32,A,A+.85)
      bouquet(x,A+.84,z)
      repeat(7,i=>{
        const a=i*P*2/7,u=sin(a),v=cos(a)
        chair(x+u*1.54,A,z+v*1.54,a+P,0xe4cb96,.53,gold)
        b.cyl(x+u*.936,A+.84,z+v*.936,.164,.164,.031,gold,12)
        b.cyl(x+u*.936,A+.863,z+v*.936,.136,.14,.02,ivory,12)
        b.cyl(x+u*.733,A+.89,z+v*.733,.021,.032,.14,gold,6)
        b.cyl(x+u*.733,A+.992,z+v*.733,.054,.016,.089,ivory,6)
        for(const k of sides)b.box(x+u*.936+k*v*.219,A+.841,z+v*.936-k*u*.219,.036,.012,.23,brass,a)
      })
    }
  }
  // The two small parlors. A lighter upholstered tone contrasts with the red silk walls.
  for(const s of sides){
    const x=9.8*s,paint=s>0?0x527043:0x912334,cloth=s>0?0xa63133:0xe4c9a0
    for(const [dx,angle] of [[13.76,-s*P/2],[5.72,s*P/2]])wall(dx*s,7.16,10.73,A,H,paint,angle)
    wall(x,12.53,8.21,A,H,paint,P)
    for(const offset of [-1.32,1.32])wall(x+offset,1.744,.16,A,H,paint)
    for(const k of sides){
      window(x+k*1.83,A,12.41,P,paint)
      frame(s*13.68,A+2.53,7.66+3.02*k,-s*P/2,k>0?3:5,1.75)
    }
    fire(13.68*s,A,7.55,-s*P/2,s>0?5:3)
    frame(5.84*s,A+2.57,7.25,s*P/2,s===1?9:8,1.75)
    rug(x,A,7.25,6.61,8.95,s>0?sage:ruby)
    chandelier(x,A,7.15,H,.97)
    chair(s*6.69,A,7.28,s*P/2,cloth,2.25)
    table(x,A,7.36,.66);bouquet(x,A+.82,7.36)
    for(const k of sides){
      lamp(6.76*s,A,7.26+k*2.07)
      chair(11.25*s,A,7.36+k*2.35,-s*P/2-k*.77*s,cloth,.79)
    }
  }
  // Oval Blue Room, including a real walkable bow behind the portico.
  function ovalWalls(x,y,z,rx,rz,h,c,entrance){
    const arcStart=entrance?-P+.262:-P,end=-arcStart,count=40
    repeat(count,i=>{
      const a=arcStart+i*(end-arcStart)/count,d=a+(end-arcStart)/count
      const p=rx*(sin(d)-sin(a)),q=rz*(cos(d)-cos(a))
      b.wall(x+rx*sin(a)+p*.5,z+rz*cos(a)+q*.5,Math.hypot(p,q)+.026,.18,y,y+h,-Math.atan2(q,p))
    })
    for(const [at,H,w,color] of [[h/2,h,.17,c],[.5,1,.24,plaster],[.96,.11,.32,brass],[h-.22,.45,.35,ivory],[h-.51,.14,.3,gold]]){
      arc(b,x,z,rx,rz,y+at,H,w,color,arcStart,end,count)
    }
  }
  ovalWalls(0,A,8.9,5.28,7.32,H,0xeddcb2,true)
  boxFloor(0,14.2,9.4,4.3,A,H)
  // Short reveal above and around the open doorway.
  for(const s of sides)b.box(s*1.39,A+1.45,1.79,.28,2.91,.67,ivory)
  b.box(0,A+4.49,1.77,3.1,3.04,.69,plasterWall)
  rug(0,A,8.96,9.71,13.74,blue)
  chandelier(0,A,8.9,H,1.09)
  table(0,A,9.09,.85);bouquet(0,A+.82,9.09)
  for(const a of [-.61,0,.61])window(5.02*sin(a),A,8.9+7.05*cos(a),P+Math.atan2(7.32*sin(a),5.28*cos(a)),navy)
  for(const s of sides){
    frame(s*4.93,A+2.94,8.95,-s*P/2,s>0?4:2,2.27)
    for(const z of [6,9,12])chair(s*(z===9?4.21:3.72),A,z,-s*(P/2+(z-9)*-.148),navy,.69,gold)
    table(s*3.42,A,4.78,.46);bouquet(3.42*s,A+.82,4.78)
  }
  // Ground-floor gallery.
  boxFloor(15.1,0,19.76,25.05,G,L)
  wall(5.31,-1,5,G,L,plasterWall,P/2);wall(24.89,-1,5,G,L,plasterWall,-P/2)
  fixedDoor(5.46,G,-1,P/2,'State Floor');fixedDoor(24.77,G,-1,-P/2,'Oval Office exhibit')
  for(const [x,w] of [[11.44,12.26],[22.54,4.7]])wall(x,-3.43,w,G,L)
  for(const [x,w] of [[7.03,3.43],[14.49,6.46],[22.52,4.52]])wall(x,1.53,w,G,L,plasterWall,P)
  portal(18.84,-3.43,G,L,0,'Library');portal(19,1.53,G,L,P,'Vermeil Room');portal(10,1.53,G,L,P,'China Room')
  rug(15,G,-1,18.46,2.6,runner)
  for(const x of [10,15,20])chandelier(x,G,-1,L,.54)
  frame(11.5,G+2.27,-3.32,0,7,1.48)
  wall(14.5,-7.93,8.97,G,L,plasterWall,P/2)
  wall(24.89,-7.93,8.97,G,L,plasterWall,-P/2);wall(19.7,-12.38,10.5,G,L)
  rug(19.7,G,-7.93,8.42,7.35,ruby);chandelier(19.65,G,-8,L,.75)
  for(const s of sides){
    window(19.65+2.79*s,G,-12.27,0,rose,2.79)
    chair(19.65+s*2.02,G,-8.72,-s*P/2,0x8d392e)
    lamp(19.65+s*2.04,G,-9.91)
  }
  frame(19.65,G+2.15,-12.29,0,3,1.97)
  table(19.65,G,-8.72,.85)
  for(let i=0;i<4;i++)b.box(19.36+.04*i,G+.883+i*.084,-8.7,.37,.08,.56,i%2?oak:navy,.29*i)
  // Shelved volumes with a deterministic variation in height and binding.
  for(const x of [14.86,24.49]){
    const f=face(b,x,-7.93,x<20?P/2:-P/2)
    f(0,G+1.7,0,7.7,3.4,.38,oak)
    for(let j=0;j<7;j++){
      f(0,G+.63+.39*j,.25,7.76,.085,.36,dark)
      repeat(41,i=>{
        const h=.21+.076*sin(i*3.47+j)
        f((i-20)*.18,G+.68+.39*j+h*.5,.21,.166,h,.244,[0x603021,0xc29c64,0x554331,0x6a1e27,0x353527][(i+j*3)%5])
      })
    }
    for(let k=-2;k<=2;k++)f(k*1.92,G+1.87,.27,.09,2.57,.47,oak)
    b.wall(x,-7.93,.84,7.7,G,G+3.4)
  }
  for(const isChina of [true,false]){
    const x=isChina?9.93:19.67,w=isChina?9.2:10.09,c=isChina?plasterWall:0xe8ca87
    for(const s of sides)wall(x+s*w/2,7,10.78,G,L,c,-s*P/2)
    wall(x,12.35,w,G,L,c,P)
    rug(x,G,7,w-.98,9.21,isChina?ruby:sand)
    chandelier(x,G,7,L,.75)
    fire(x,G,12.22,P,isChina?6:9)
    if(isChina){
      b.cyl(x,G+.29,7,1.09,1.18,.58,rose,24)
      b.cyl(x,G+.86,7,.38,.68,.62,rose,24)
      b.wall(x,7,1.92,1.92,G,G+1.2)
    }else{
      for(const s of sides){chair(x+2.69*s,G,9.42,-s*.78,ivory,.87);lamp(x+3.62*s,G,10.76)}
      table(x,G,7,.73);bouquet(x,G+.86,7)
    }
    for(const s of sides){
      const u=x+s*(w/2-.32),a=-s*P/2,f=face(b,u,7,a)
      f(0,G+1.81,0,6.7,2.93,.38,isChina?0x8c1425:0x5b3421)
      for(const y of [.53,1.42,2.29,3.2])f(0,G+y,.26,6.77,.1,.42,plaster)
      for(let i=-2;i<=2;i++)f(i*1.65,G+1.86,.29,.13,2.78,.38,ivory)
      for(let j=0;j<3;j++)repeat(8,i=>{
        const z=7+(i-3.5)*.83,y=G+.95+.88*j
        if(isChina){
          b.cyl(u-.25*s,y,z,.289,.288,.066,gold,16,0,0,P/2)
          b.cyl(u-.295*s,y,z,.256,.25,.039,i%3?ivory:navy,16,0,0,P/2)
          b.cyl(u-.32*s,y,z,.174,.17,.039,plaster,16,0,0,P/2)
          b.cyl(u-.345*s,y,z,.051,.05,.023,brass,8,0,0,P/2)
        }else{
          b.cyl(u-.23*s,y-.21,z,.06,.124,.29,gold,9)
          b.cyl(u-.23*s,y+.07,z,.221,.073,.39,brass,12)
        }
      })
      b.wall(u,7,.78,6.7,G,G+3.43)
    }
  }
  // The Oval Office is a freestanding exhibit, physically isolated from the house.
  const Y=-50
  boxFloor(0,0,9.12,11.2,Y,5.6)
  ovalWalls(0,Y,0,4.4,5.45,5.6,0xe6dabe,false)
  rug(0,Y,0,8.27,9.87,round)
  for(let i=0;i<4;i++)arc(b,0,0,4.1-.29*i,5.1-.29*i,Y+5.15+.116*i,.15,.61,plaster,0,P*2,34)
  b.cyl(0,Y+5.54,0,.88,.88,.08,brass,30)
  b.cyl(0,Y+5.48,0,.78,.78,.056,glow,30)
  for(const a of [-.53,0,.53])window(4.12*sin(a),Y,5.2*cos(a),P+Math.atan2(5.45*sin(a),4.4*cos(a)),gold,3.86)
  fire(0,Y,-5.04,0,2)
  for(const s of sides){
    chair(s*1.87,Y,-.67,-s*P/2,0xbcb599,2.34)
    frame(s*4.04,Y+2.41,.23,-s*P/2,s===1?0:5,2.02)
    lamp(s*2.04,Y,-2.27)
    b.cyl(s*2.59,Y+1.67,3.09,.034,.042,3.34,bronze,8)
    b.ball(s*2.59,Y+3.44,3.09,.102,.14,.095,gold,8)
    for(let i=0;i<9;i++)b.box(s*(2.44+i*.064),Y+2.08,3.04+.065*sin(i*2),.078,2.24,.11,s===1?navy:i%2?ivory:rose)
  }
  // Carved paneling and recessed knee space of the desk.
  for(const s of sides){
    b.box(s*.77,Y+.37,2.56,.57,.72,1.12,oak)
    for(const h of [.17,.37,.58])b.box(s*.77,Y+h,1.994,.45,.15,.034,dark)
  }
  b.box(0,Y+.4,2.09,1.12,.66,.15,oak)
  b.box(0,Y+.793,2.56,2.29,.14,1.26,oak)
  b.box(0,Y+.869,2.66,1.11,.026,.74,0x424830)
  b.cyl(0,Y+.4,1.98,.224,.22,.11,dark,20,0,P/2)
  b.box(.75,Y+.928,2.25,.28,.12,.21,ink)
  b.box(-.77,Y+1.04,2.37,.42,.36,.084,gold,.24)
  b.wall(0,2.56,2.25,1.23,Y,Y+.88)
  chair(0,Y,3.71,P,dark,.76)
  b.box(0,Y+.43,-.72,1.28,.078,1.83,oak)
  for(const s of sides)for(const j of sides)b.box(.53*s,Y+.21,-.72+.73*j,.072,.42,.072,oak)
  b.wall(0,-.72,1.27,1.78,Y,Y+.53)
  bouquet(0,Y+.47,-.6)
}
