// Restored Smithsonian National Carousel, 2026 interpretation.
// See CAROUSEL.md for the reopening references and uncertainties.
import {T} from './kit.js'

const PI=Math.PI,turn=PI*2,cos=Math.cos,sin=Math.sin
const red=0x9d3120, cherry=0x771f17,teal=0x117977, yellow=0xf3bb22,gilt=0xd5a544,
      cream=0xf1e7bf,dark=0x242728,wood=0x8d5842,blue=0x1a568d, iron=0x344435
const sides=[-1,1]
function ring(n,fn){for(let i=0;i<n;i++){const a=i*turn/n;fn(a,sin(a),cos(a),i)}}

export function carousel(b,W,cfg){
  const hub=W.make(0,0,'Carousel mechanism',0,b.root,true)
  const mirror=new T.MeshStandardMaterial({color:0x93b4ba,metalness:.86,roughness:.095})
  // Stationary boardwalk with a gate toward the Mall.
  b.cyl(0,.049,0,9.34,9.38,.118,0x976f53,72)
  b.cyl(0,.136,0,9.24,9.32,.09,0xc19d75,72)
  b.floor(0,0,15.4,15.4,.175)
  ring(36,(a,u,v,i)=>{
    if(i===18||i===17||i===19||i===0||i===1||i===35)return
    b.cyl(8.53*u,.732,8.53*v,.053,.068,1.19,iron,7)
    for(let h of [.38,1.21])b.box(8.53*u,h,8.53*v,1.51,.061,.06,iron,a)
    for(let j=-2;j<=2;j++)b.box(8.53*u+j*.285*v,.782,8.53*v-j*.285*u,.024,.81,.024,iron,a)
    b.wall(8.53*u,8.53*v,1.48,.1,0,1.23,a)
  })
  ring(24,(a,u,v)=>b.wall(u*6.78,v*6.78,1.82,.19,0,3.7,a))
  // Ticket booth, roof and counter.
  const bx=9.45,bz=-6.11
  b.wall(bx,bz,2.91,2.49)
  b.box(bx,1.38,bz,2.89,2.8,2.46,0xacc2aa)
  b.box(bx,1.67,bz,2.93,1.21,2.53,b.glass)
  b.box(bx,2.73,bz,3.26,.22,2.96,iron)
  b.cyl(bx,3.35,bz,.06,2.42,1.13,iron,4,PI/4)
  b.box(bx,1,bz-1.26,3.08,.14,.77,cream)
  for(const k of sides)for(const s of sides)b.box(bx+s*1.395,1.41,bz+k*1.17,.17,2.79,.23,iron)
  b.label('T I C K E T S',bx,2.49,bz-1.259,2.65,.38,PI,'#e6d5a2','#315347')
  b.label('SMITHSONIAN  •  NATIONAL CAROUSEL',bx,.62,bz-1.248,2.51,.29,PI,'#2a403d','#d8d3ab')
  // Cantilevered canopy and perimeter panels. Alternate fabric wedges are real meshes.
  for(let i=0;i<16;i++){
    const g=new T.CylinderGeometry(.11,7.12,2.44,5,1,true,i*PI/8,PI/8)
    const cloth=new T.MeshStandardMaterial({color:i%2?yellow:teal,roughness:.77,side:T.DoubleSide})
    b.mesh(g,cloth,0,5.65,0)
  }
  b.cyl(0,6.89,0,.31,.45,.26,red,16)
  b.ball(0,7.13,0,.17,.21,.17,gilt)
  b.mesh(new T.TorusGeometry(7.11,.055,5,60),cream,0,4.44,0,0,PI/2)
  // Mechanical deck and shadow line at the rim.
  hub.cyl(0,.258,0,6.92,6.92,.157,0xaeb0a8,72)
  hub.cyl(0,.355,0,6.86,6.86,.087,wood,72)
  hub.cyl(0,2.34,0,1.66,1.66,4.15,teal,16)
  ring(16,(a,u,v,i)=>{
    hub.box(u*1.67,1.76,v*1.67,.581,2.61,.105,cream,a)
    hub.box(u*1.72,1.89,v*1.72,.47,1.73,.09,i%2?mirror:0xc27b36,a)
    hub.box(u*1.75,3.36,v*1.75,.69,.81,.15,gilt,a)
    hub.box(u*1.85,3.36,v*1.85,.58,.65,.094,cream,a)
    hub.box(u*1.94,3.36,v*1.94,.42,.39,.065,teal,a)
    hub.box(4.23*u,3.887,4.23*v,.117,.217,5.32,red,a)
    hub.beam(0,6.63,0,6.71*u,4.285,6.71*v,.045,red,6)
    hub.beam(6.67*u,4.33,6.67*v,6.67*u,3.77,6.67*v,.06,cherry,6)
    hub.beam(1.61*u,3.29,1.61*v,6.41*u,4.02,6.41*v,.051,cherry,6)
    hub.box(u*6.67,3.98,v*6.67,2.67,.792,.21,cherry,a)
    hub.box(u*6.8,3.98,v*6.8,2.58,.683,.092,cream,a)
    hub.box(u*6.861,3.98,v*6.861,2.41,.572,.056,i%2?teal:red,a)
    hub.box(u*6.913,3.98,v*6.913,1.86,.429,.057,i%2?mirror:cream,a)
    hub.ball(u*6.956,3.98,v*6.956,.27,.352,.078,gilt,11,a)
    hub.ball(u*7.01,3.98,v*7.01,.223,.309,.083,i%2?cherry:teal,12,a)
    hub.ball(u*7.075,3.98,v*7.075,.147,.209,.052,mirror,12,a)
    // Bulbs inset below the sign band.
    for(let j=-4;j<=4;j++)hub.ball(6.79*u+j*.282*v,3.56,6.79*v-j*.282*u,.037,.057,.037,b.lit,6)
  })
  hub.cyl(0,5.22,0,.12,.23,2.84,red)
  // A single crank angle drives all four rows. Horses on alternating phases
  // are batched as groups, avoiding per-animal draw calls or per-frame rebuilds.
  const rows=[6.05,5.17,4.29,3.41]
  ring(15,(a,u,v,i)=>{
    rows.forEach((r,j)=>{
      if(j<2 && (i===4||i===12))return
      hub.cyl(u*r,2.15,v*r,.023,.024,3.56,gilt,7)
      hub.cyl(u*r,.62,v*r,.061,.073,.45,red,8)
    })
    hub.box(3.58*u,.398,3.58*v,.026,.01,6.36,0x623828,a)
  })
  const carriages=[4,12]
  for (const i of carriages){
    const a=i*turn/15,u=sin(a),v=cos(a),r=5.6
    function panel(x,y,d,w,h,l,c){hub.box((r+d)*u+x*v,y,(r+d)*v-x*u,w,h,l,c,a)}
    panel(0,.466,0,1.88,.15,1.41,blue)
    panel(-.328,.723,0,.622,.433,1.36,red)
    panel(-.68,1.117,0,.18,1.166,1.45,blue)
    panel(-.587,1.22,0,.14,.598,1.28,cherry)
    for (const side of sides){
      panel(0,.956,.68*side,1.89,.842,.114,gilt)
      panel(0,.966,.75*side,1.736,.713,.06,teal)
      for(let j=-3;j<=3;j++)panel(j*.173,.932,.798*side,.096,.32,.04,cream)
      panel(0,1.143,.795*side,1.24,.071,.047,cream)
      hub.ball((r+.791*side)*u,1.166,(r+.791*side)*v,.27,.162,.04,cream,9,a)
      panel(-.18,1.392,.68*side,1.43,.09,.15,red)
    }
  }
  hub.finish()
  const moving=[]
  let mounts
  b.detail(d=>{
    mounts=new T.Group();d.root.add(mounts)
    for(let phase=0;phase<4;phase++)moving.push(W.make(0,0,'Carousel animals',0,mounts,true))
    ring(15,(a,u,v,i)=>{
      rows.forEach((r,j)=>{
        if(j<2&&carriages.includes(i))return
        const animal=i===9&&j===0?'dragon':i===7&&j===1?'pig':'horse'
        mount(moving[(i+2*j)%4],a,r,[1,.879,.783,.681][j],i*4+j,animal)
      })
    })
    for(const m of moving)m.finish()
    // Radial footboard boards and the head of each brass sliding pole.
    const deck=W.make(0,0,'Carousel deck',0,mounts,true)
    ring(90,(a,u,v)=>deck.box(4.22*u,.401,4.22*v,.011,.007,5.2,0x714433,a))
    deck.finish()
    ring(24,(a,u,v)=>d.box(u*8.96,.183,v*8.96,2.31,.018,.057,0x926449,a))
  },125)
  let theta=0,speed=0
  const wobble=p=>.171*sin(4*theta+p*PI/2)
  W.anim.push((time,dt)=>{
    const target=(cfg.rideSpeed??3.25)*turn/60
    speed+=(target-speed)*(1-Math.exp(-dt*2.38))
    if(Math.abs(speed)<.0001)speed=0
    theta=(theta+speed*dt)%turn
    hub.root.rotation.y=theta
    if(mounts)mounts.rotation.y=theta
    for(let i=0;i<moving.length;i++)moving[i].root.position.y=wobble(i)
  })
  W.ride=()=>{
    const seated=cfg.carriage===true, a=theta+(seated?4*turn/15:0),r=seated?5.58:6.19
    return {
      x:b.x+r*sin(a)-(seated?.27:.08)*cos(a),
      z:b.z+r*cos(a)+(seated?.27:.08)*sin(a),
      y:b.base+(seated?1.92:2.419+wobble(0)),
      yaw:90-a*180/PI+10
    }
  }
  b.door('Ride the carousel',0,0,0,'ride',11.2)
  b.stop('carousel','Smithsonian National Carousel',-6,.01,-17.2,161,5,
    'This 1947 ride came from Gwynn Oak, Maryland. Sharon Langley rode it with her father when the park desegregated in 1963. The restored carousel reopened here in April 2026.')
}

// Painted mounts use a tangential local frame. Positive X follows the ride.
function mount(g,a,r,s,index,kind){
  const u=sin(a),v=cos(a),pig=kind==='pig',dragon=kind==='dragon'
  const coats=[0xefe0c5,0x763e2b,0xad704a,0x382b29,0xe6d8b4,0xd8964d,0x764a38,0xf1e9dc,0xb7b4ae]
  const cloth=[0xab2521,teal,0x357642,blue,0xb97c24,0x67234f,0x128588][index%7]
  const coat=pig?0xe99183:dragon?0x1d9497:coats[(index*37)%coats.length]
  const mane=dragon?0xd66332:index%3===1?0xe5bd80:0x492b24
  // Ball joint axes follow the slope of the neck, brow and muzzle.
  function p(x,y,z){return [(r+z*s)*u+x*v*s,1.445+y*s,(r+z*s)*v-x*u*s]}
  function part(x,y,z,w,h,d,c,k=0,n=8){g.ball(...p(x,y,z),w*s,h*s,d*s,c,n,a,0,k)}
  function link(x,y,z,X,Y,Z,w,c){g.beam(...p(x,y,z),...p(X,Y,Z),s*w,c,6)}
  part(-.065,0,0,.535,.245,.223,coat,.04,10)
  part(-.336,.032,0,.261,.258,.251,coat,.08)
  part(.249,.048,0,.211,.256,.213,coat,.07)
  if(pig){
    part(.445,.103,0,.253,.201,.199,coat)
    part(.672,.092,0,.077,.102,.137,0xa74f5b)
    for(const k of sides){
      part(.482,.285,k*.126,.085,.127,.051,coat,.49)
      part(.571,.17,k*.157,.031,.036,.02,dark)
      part(.74,.092,k*.057,.012,.039,.019,dark)
    }
  }else{
    part(.319,.313,0,.181,.352,.148,coat,-.477,10)
    part(.443,.574,0,.152,.152,.145,coat)
    part(.577,.524,0,.198,.115,.121,coat,-.46)
    part(.708,.454,0,.091,.088,.104,dragon?yellow:coat)
    part(.203,.406,0,.104,.298,.159,mane,-.586)
    for(const k of sides){
      part(.391,.708,k*.082,.054,.113,.034,mane,-.11,6)
      part(.521,.597,k*.125,.029,.031,.018,dark,0,6)
      link(.388,.59,k*.134,.652,.412,k*.094,.016,cloth)
      link(.676,.528,k*.125,.63,.395,k*.115,.013,gilt)
      link(.667,.431,k*.11,.178,.244,k*.165,.009,red)
    }
  }
  part(-.076,.136,0,.272,.155,.249,cloth,.03)
  part(-.07,.243,0,.217,.065,.188,mane,-.08)
  for (const k of sides){
    part(-.082,.054,k*.218,.159,.174,.04,cloth,0,7)
    part(-.082,.05,k*.254,.069,.097,.017,gilt,0,7)
    link(.26,.16,k*.194,.096,-.156,k*.191,.037,gilt)
    if(dragon){
      part(.022,.227,k*.242,.29,.125,.047,mane,-.51)
      part(.054,.208,k*.284,.246,.075,.029,yellow,-.51)
      link(.301,.085,k*.157,.47,-.105,k*.198,.069,coat)
      link(.47,-.105,k*.198,.35,-.247,k*.198,.054,coat)
    }else{
      // Opposing pairs show different strides.
      const knee=k===1?.507:.323,foot=k===1?.399:.548
      link(.232,-.034,.137*k,knee,-.235,.142*k,.077,coat)
      link(knee,-.235,.142*k,foot,-.432,.142*k,.055,coat)
      part(foot,-.46,k*.142,.08,.048,.057,dark,-.19,6)
      link(-.324,-.049,k*.133,-.481,-.289,k*.131,.077,coat)
      link(-.481,-.289,k*.131,-.562+.146*k,-.521,k*.133,.054,coat)
      part(-.55+.146*k,-.54,k*.139,.082,.053,.06,dark,.17,6)
    }
  }
  if(dragon){
    part(-.602,-.119,0,.308,.125,.13,coat,.61)
    part(-.844,-.2,0,.174,.07,.142,mane,-.45)
    for(let i=0;i<4;i++)part(.053+i*.066,.35+i*.092,0,.065,.133,.053,yellow,.44,6)
  }else if(!pig){
    part(-.585,-.076,0,.074,.239,.075,mane,.49)
    part(-.736,-.258,0,.152,.064,.063,mane,.45)
  }
}
