// National Mall outdoor sculpture and additional memorials. Coordinates
// follow the project's OSM transform. See MEMORIALS.md for the evidence log.
import {T, rng} from './kit.js'

const {cos,sin,PI,sqrt,atan2,hypot}=Math
const tau=2*PI, Q=PI/2
const stone=0xe6dfd2, white=0xf7f3e9, trim=0xcec4b5, foundation=0xb3aaa0,
      bronze=0x41443b, bronzeDark=0x31382f, tarnish=0x5c6256,
      granite=0x907266,slate=0x283136,black=0x202527,silver=0x909389
const both=cb=>{cb(-1);cb(1)}
const repeat=(n,cb)=>{for(let i=0;i<n;i++)cb(i)}
const locations=[]
export function memorials(W){
  for(const create of locations)create(W)
}

function site(W,x,z,build){
  const b=W.make(x,z,'Memorials')
  const level=(x,z)=>W.ground(b.x+x,b.z+z)-b.base
  build(b,level)
  b.finish()
}

// Local front is +Z. Use a right-handed transform for all sculpture details.
function frame(b,x,y,z,yaw=0,size=1){
  const c=cos(yaw),s=sin(yaw)
  const pt=(a,h,d)=>[x+size*(a*c+d*s),y+size*h,z+size*(-a*s+d*c)]
  return {
    box:(a,h,d,w,t,l,m,ry=0,rx=0,rz=0)=>b.box(...pt(a,h,d),w*size,t*size,l*size,m,yaw+ry,rx,rz),
    ball:(a,h,d,w,t,l,m,n=8,ry=0,rx=0,rz=0)=>b.ball(...pt(a,h,d),w*size,t*size,l*size,m,n,yaw+ry,rx,rz),
    cyl:(a,h,d,r,u,l,m,n=12,ry=0,rx=0,rz=0)=>b.cyl(...pt(a,h,d),r*size,u*size,l*size,m,n,yaw+ry,rx,rz),
    beam:(p,q,r,m,n=8)=>b.beam(...pt(...p),...pt(...q),r*size,m,n),
    label:(text,a,h,d,w,t,fg=stone,bg='transparent')=>b.label(text,...pt(a,h,d),w*size,t*size,yaw,fg,bg),
    wall:(a,d,w,t,lo=-.1,hi=9)=>{let [X,Y,Z]=pt(a,lo,d);b.wall(X,Z,w*size,t*size,Y,y+hi*size,yaw)},
    mesh:(g,m,a=0,h=0,d=0,ry=0,rx=0,rz=0)=>b.mesh(size===1?g:g.clone().scale(size,size,size),m,...pt(a,h,d),yaw+ry,rx,rz)
  }
}

function ring(b,y,r,w,h,mat,n=56,start=0,end=tau,solid=false,x=0,z=0){
  let step=(end-start)/n,width=2*r*Math.tan(step*.5)+.012
  repeat(n,i=>{
    const a=start+(i+.5)*step,X=x+sin(a)*r,Z=z+cos(a)*r
    b.box(X,y,Z,width,h,w,mat,a)
    if(solid)b.wall(X,Z,width,w,y-h/2,y+h/2,a)
  })
}

// Revolve a sectional profile about local Y. Ring nodes are deliberately
// duplicated at cornice breaks so bevels retain their shadow line.
function profile(b,y,p,mat,n=64){
  const geom=new T.LatheGeometry(p.map(([r,h])=>new T.Vector2(r,h)),n)
  b.mesh(geom,mat,0,y,0)
}
function arcFloor(b,x,y,z,r){
  // Narrow strips follow the round landing while keeping collision tests cheap.
  const n=20
  repeat(n,j=>{
    const a=(2*j+1-n)/n
    b.floor(x,z+r*a,2*r*sqrt(1-a*a),2*r/n,y)
  })
}
function disc(b,x,z,r,y,h,mat){
  b.cyl(x,y-h*.5,z,r,r,h,mat,64)
  arcFloor(b,x,y,z,r)
}
function slab(b,x,y,z,w,h,d,mat){b.box(x,y-h*.5,z,w,h,d,mat);b.floor(x,z,w,d,y)}

// Original modeled figures. Vary the pose, silhouette and accessories by work.
const drapeCache=new Map()
function cloth(key,rows,depth=14,bias=.055){
  if(drapeCache.has(key))return drapeCache.get(key)
  const coords=[],idx=[]
  rows.forEach(([h,w,d,off=0],j)=>repeat(depth,k=>{
    const a=tau*k/depth,m=1+bias*(sin(6*a+.54*j)+.49*cos(3*a-1.08*j))
    coords.push(sin(a)*w*m,h,off+cos(a)*d*m)
    let l=depth*j+k,r=depth*j+(k+1)%depth
    if(j)idx.push(l-depth,r-depth,l,l,r-depth,r)
  }))
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(coords,3));geom.setIndex(idx);geom.computeVertexNormals()
  drapeCache.set(key,geom)
  return geom
}

function bust(f,h,mat,dark,style){
  // Face, brow, nose, jaw, chin, ears and hair. The head tilts are in
  // the individual figure transforms, not a frame-to-frame animation.
  f.cyl(0,h-.16,.006,.065,.076,.123,mat)
  f.ball(0,h,.023,.108,.148,.118,mat,12)
  f.ball(0,h-.068,.059,.089,.078,.082,mat,10)
  f.ball(0,h-.026,.138,.021,.042,.026,mat,8,0,.143)
  f.ball(0,h-.101,.11,.046,.029,.026,mat)
  both(s=>{
    f.ball(.106*s,h-.028,.018,.018,.036,.025,mat)
    f.ball(.045*s,h+.015,.116,.043,.013,.017,mat,7,0,0,s*.093)
    f.ball(.045*s,h-.003,.122,.023,.009,.009,dark,6)
  })
  f.ball(0,h+.065,-.012,.116,.109,.117,dark,10)
  if(style==='eleanor'||style==='nurse'||style==='kneel') {
    f.ball(0,h+.026,-.082,.123,.152,.089,dark,10)
    f.ball(0,h-.033,-.126,.097,.087,.072,dark,9)
  }
  if(style==='helmet'){
    f.ball(0,h+.084,.005,.157,.121,.156,dark,12)
    f.cyl(0,h+.057,.019,.134,.17,.044,mat,14)
  }
  if(style==='hat'){
    f.cyl(0,h+.119,0,.088,.121,.118,dark,12)
    f.cyl(0,h+.067,0,.178,.179,.018,dark)
  }
  if(style==='einstein'||style==='jefferson'){
    repeat(13,i=>{
      const a=i/12*4.62-2.31,r=style==='einstein'?.117:.089
      f.ball(sin(a)*r,h+.086+.014*cos(7*a),-cos(a)*r,.057,.052,.06,dark,8)
    })
    if(style==='einstein')f.ball(0,h-.058,.138,.074,.015,.019,dark)
    else f.ball(0,h-.018,-.102,.081,.108,.063,dark)
  }
  if(style==='einstein'){
    repeat(11,i=>{
      const a=tau*i/11
      f.ball(.145*sin(a),h+.102+.037*sin(7*a),-.109*cos(a),.048,.061,.048,dark,8)
    })
  }
  if(style==='grant'||style==='king'){
    f.ball(0,h-.052,.141,.051,.012,.013,dark)
    if(style==='grant')f.ball(0,h-.109,.087,.094,.072,.074,dark)
  }
}
function limb(f,p,q,r,s,mat){
  f.beam(p,q,r,mat)
  f.ball(...q,s,s*.96,s,mat)
}
function person(b,x,y,z,yaw,height,style='standing',mat=bronze,variation=0){
  const f=frame(b,x,y,z,yaw,height/1.83),s=variation%2===0?1:-1
  const dark=mat===bronze?bronzeDark:mat===silver?0x636c6d:mat===stone?0xbeb2a6:style==='king'?0xb29f88:mat
  const sitting=['seated','einstein','grant','wheel','nurse'].includes(style),kneel=style==='kneel',
        patrol=style==='patrol',soldier=style==='soldier',king=style==='king'
  const hip=sitting?.54:kneel?.58:.932
  both(k=>{
    const start=[k*.108,hip,0]
    const knee=sitting?[k*(style==='grant'?.327:.155),hip-.049,.415]:kneel?[k*.153,k<0?.093:.512,k<0?-.125:.34]:[k*.127,.493,k*s*(patrol?.194:soldier?.089:.024)]
    const foot=sitting?[k*(style==='grant'?.329:.141),.103,.448+k*.054]:kneel?[k*.163,.112,k<0?-.514:.336]:[k*.164,.11,k*s*(patrol?.282:soldier?.134:.048)]
    limb(f,start,knee,.099,.093,mat)
    limb(f,knee,foot,.081,.081,mat)
    f.ball(foot[0],foot[1]-.046,foot[2]+.073,.082,.064,.154,dark,9)
  })
  const body=cloth('coat',[[.00,.165,.119],[.116,.189,.13],[.257,.178,.119],[.423,.224,.139],[.498,.237,.122],[.562,.121,.083],[.573,.059,.045]],16)
  f.mesh(body,mat,0,hip)
  f.cyl(0,hip+.117,0,.165,.171,.033,dark,12)
  if(soldier){
    f.box(.106,hip+.097,.15,.151,.122,.071,dark)
    f.box(-.126,hip+.097,.15,.14,.131,.071,dark)
    f.beam([-.195,hip+.49,.112],[.109,hip+.165,.173],.035,dark)
    f.cyl(.24,hip+.021,.021,.073,.073,.14,dark)
  }
  if(patrol){
    f.mesh(cloth('poncho',[[-.426,.308,.237,-.041],[-.308,.315,.204,-.064],[.172,.253,.171,-.03],[.428,.281,.154],[.526,.231,.127],[.571,.102,.089]],22,.126),mat,0,hip)
    f.box(0,hip+.281,-.188,.345,.438,.201,dark)
    f.box(0,hip+.346,-.212,.349,.121,.222,mat)
    f.beam([-.17,hip+.495,.076],[.044,hip+.161,.18],.025,dark)
    f.beam([.11,hip+.541,.132],[.056,hip+.175,.214],.012,dark)
    f.box(.121,hip+.149,.171,.146,.108,.077,dark)
    if(variation%7===1)f.beam([0,hip+.384,-.225],[.017,hip+1.027,-.246],.007,dark,6)
    f.beam([-.342,hip-.066,.246],[.47,hip+.441,.252],.024,dark)
    f.beam([-.282,hip-.028,.246],[.115,hip+.205,.252],.046,mat)
  }else if(soldier){
    f.box(.173,hip+.31,-.15,.246,.39,.194,dark)
    f.beam([-.267,hip-.338,.251],[.327,hip+.582,.204],.023,dark)
    f.beam([-.26,hip-.307,.244],[.029,hip+.092,.229],.047,mat)
  }else if(style==='jefferson'||style==='hat'||style==='grant'||style==='eleanor'){
    f.mesh(cloth('longcoat',[[-.374,.217,.16,-.036],[-.105,.209,.154,-.019],[.226,.177,.134],[.36,.18,.114]],18,.065),mat,0,hip)
  }
  both(k=>{
    const p=[k*.211,hip+.456,-.005]
    let elbow=[k*.245,hip+.184,.05],hand=[k*.21,hip-.034,.095]
    if(sitting){elbow=[k*.258,hip+.183,.096];hand=[k*.154,hip+.113,.357]}
    if(style==='jefferson'&&k<0)hand=[-.174,hip+.232,.276]
    if(patrol||soldier){elbow=[k*.284,hip+.123,.029];hand=[k*.135,hip+.176+k*.073,.257]}
    if(king){elbow=[k*.255,hip+.162,.041];hand=[-k*.117,hip+.25+k*.051,.232+k*.037]}
    if(style==='nurse'||kneel)hand=[k*.12,hip+.078,.322]
    if(style==='grant')hand=[k*.096,hip+.224,.305]
    limb(f,p,elbow,.078,.072,mat);limb(f,elbow,hand,.061,.062,mat)
    if(['king','jefferson','grant','wheel','hat','seated','einstein'].includes(style)){
      f.beam([.092*k,hip+.531,.091],[0,hip+.279,.148],.023,mat)
      f.beam([.141*k,hip+.482,.09],[.046*k,hip+.291,.149],.019,dark)
      f.ball(k*.165,hip+.472,.01,.1,.093,.111,mat)
      if(style==='jefferson'||style==='grant'||style==='hat'){
        f.ball(k*.073,hip+.198,.139,.012,.011,.01,dark)
        f.ball(k*.073,hip+.256,.147,.012,.011,.01,dark)
        f.ball(k*.073,hip+.326,.151,.012,.011,.01,dark)
      }

    }
  })
  if(style==='einstein'){
    f.box(-.083,hip+.121,.458,.253,.017,.316,mat,.084,-.351)
    f.box(-.083,hip+.119,.479,.205,.009,.185,tarnish,.081,-.347)
    f.beam([-.183,hip+.174,.547],[-.176,hip+.25,.603],.018,dark)
  }
  if(style==='jefferson')f.cyl(-.171,hip+.194,.266,.042,.042,.345,mat,10,0,-.735)
  bust(f,hip+.737,mat,dark,patrol?'helmet':style)
  if(style==='wheel'){
    both(k=>{
      f.mesh(new T.TorusGeometry(.34,.022,5,24),dark,k*.296,.361,.084,Q)
      repeat(8,i=>f.beam([k*.296,.36,.084],[k*.296,.36+.33*sin(tau*i/8),.084+.33*cos(tau*i/8)],.009,dark,5))
    })
    f.box(0,.48,-.169,.55,.078,.6,dark)
    f.box(0,.694,-.173,.471,.496,.057,dark)
  }
  return f
}

// Thomas Jefferson Memorial
function shaft(r,h,channels){
  const points=[],indices=[],shades=[],n=channels*3
  repeat(3,j=>repeat(n,k=>{
    const a=tau*k/n,m=r*(1-j*.041)*(k%3?.963:1),lum=(k%3?.84:1)*(j===1?1:.875)
    points.push(m*sin(a),h*j*.5,m*cos(a))
    shades.push(lum,lum,lum)
    const l=j*n+k,t=j*n+(k+1)%n
    if(j)indices.push(l-n,t-n,l,t-n,t,l)
  }))
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(shades,3));g.setIndex(indices);g.computeVertexNormals()
  return g
}
const fluted=new T.MeshStandardMaterial({vertexColors:true,color:white})
function Jefferson(W){
  site(W,-110.5,898.9,b=>{
    const H=5.16
    b.stop('v-jefferson','Thomas Jefferson Memorial',.25,0,-64,180,14,'The portico faces the Tidal Basin. Walk up the marble staircase to the bronze figure beneath the shallow dome.')
    b.stop('v-dome','Jefferson dome',-58,W.ground(b.x-58,b.z-36)-b.base,-36,123,11,'John Russell Pope drew on the Pantheon in Rome. A shallow dome rises above a ring of Ionic columns.')
    b.stop('v-jh','Jefferson rotunda',0,H,-10.8,180,14,'The bronze likeness by Rudulph Evans is 19 feet tall. The figure faces the White House across the Tidal Basin.')
    disc(b,0,0,44.8,.13,.25,trim)
    repeat(8,i=>disc(b,0,0,37.6-.54*i,.38+i*.29,.34,i%2?foundation:trim))
    repeat(10,i=>disc(b,0,0,32.63-.53*i,2.7+.246*i,.29,stone))
    // The entry flights project forward of the circular terraces.
    repeat(16,i=>{
      const y=.145*(i+1)
      slab(b,0,y,-50.87+i*.618,52.4,.15+y,.633,i%2?trim:foundation)
    })
    slab(b,0,2.32,-39.69,52.4,2.43,3.27,foundation)
    repeat(19,i=>slab(b,0,2.32+(H-2.32)*(i+1)/19,-37.856+.376*i,43-.547*i,5.5,.387,i%2?stone:white))
    slab(b,0,H,-24.2,32,5.25,13.49,stone)
    both(s=>{
      b.box(27.9*s,1.38,-43.2,3.94,2.78,5.2,trim)
      b.box(27.9*s,2.862,-43.2,4.36,.24,5.64,stone)
      b.wall(27.9*s,-43.2,3.94,5.2,-1,2.82)
      b.box(27.9*s,1.46,-36.3,3.94,2.8,8.7,foundation)
      b.wall(27.9*s,-36.3,3.94,8.7,-1,2.87)
    })
    const shaftGeom=shaft(.8,11.98,24)
    const columns=[]
    function column(x,z,a){
      columns.push([x,z,a])
      b.cyl(x,H+.214,z,.892,1.05,.428,white,20)
      b.mesh(shaftGeom,fluted,x,H+.42,z,a)
      b.cyl(x,H+12.594,z,.958,.744,.512,stone,16)
      b.box(x,H+12.979,z,2.13,.268,1.88,white,a)
      b.wall(x,z,1.44,1.44,H-.14,H+12.72,a)
    }
    repeat(26,i=>{
      const a=(i-12.5)*tau/34
      column(23.41*sin(a),23.41*cos(a),a)
    })
    repeat(8,i=>column((i-3.5)*4.074,-29.05,PI))
    both(s=>{column(s*14.26,-24.96,PI);column(s*14.26,-20.91,PI)})
    const quotes=[
      ['WE HOLD THESE TRUTHS TO BE SELF-EVIDENT','THAT ALL MEN ARE CREATED EQUAL'],
      ['ALMIGHTY GOD HATH CREATED THE MIND FREE'],
      ['GOD WHO GAVE US LIFE GAVE US LIBERTY'],
      ['INSTITUTIONS MUST GO HAND IN HAND','WITH THE PROGRESS OF THE HUMAN MIND']
    ]
    repeat(4,i=>{
      const turn=i*Q
      repeat(4,j=>{
        const a=turn+(j-1.5)*.211
        column(17.92*sin(a),17.92*cos(a),a)
      })
      const angle=turn+PI/4
      ring(b,H+6.57,17.91,1.41,13.14,stone,12,angle-.373,angle+.373,true)
      const f=frame(b,sin(angle)*16.94,H,cos(angle)*16.94,angle+PI)
      f.box(0,6.48,.029,10.92,12.96,1.24,0xd4c7b4)
      f.box(0,1,.835,10.96,2,.68,trim)
      f.box(0,2.14,.848,11.33,.29,.72,white)
      f.wall(0,.084,10.9,1.41,-.04,13)
      both(s=>f.box(s*5.29,7.35,.662,.604,10.41,.58,stone))
      f.box(0,10.56,.696,10.39,.28,.27,white)
      quotes[i].forEach((line,j)=>f.label(line,0,7.31-j*.743,.702,8.58,.568,slate))
    })
    // Hollow courses and drum leave the chamber open up to the inner dome.
    profile(b,H,[[16.8,13.115],[23.97,13.115],[24.3,13.33],[24.3,14.88],[24.73,15.052],[24.73,15.35],[25,15.42],[25,15.71],[24.24,15.73],[24.24,16.27],[20.3,16.27],[20.3,18.22],[20.54,18.33],[20.54,18.58],[18.74,18.72],[18.74,19.65],[18.2,19.67],[18.2,20.21],[17.64,20.32],[17.64,20.8],[16.87,20.87],[16.87,21.47],[16.55,21.47],[16.55,13.42],[16.8,13.115]],stone,96)
    const dome=[[16.78,21.41]]
    repeat(22,i=>{const a=(i+1)/22*Q;dome.push([16.78*cos(a),21.41+5.75*sin(a)])})
    dome.push([0,26.48])
    repeat(23,i=>{const a=(22-i)/22*Q;dome.push([16.63*cos(a),21.12+5.36*sin(a)])})
    profile(b,H,dome,white,96)
    b.box(0,H+14.58,-24.12,30.92,2.94,13.13,stone)
    b.box(0,H+15.98,-24.12,31.48,.42,13.41,white)
    b.box(0,H+13.29,-24.12,30.96,.29,13.4,white)
    const shape=new T.Shape()
    shape.moveTo(-15.46,0);shape.lineTo(15.46,0);shape.lineTo(0,3.47);shape.closePath()
    b.mesh(new T.ExtrudeGeometry(shape,{depth:11.98,bevelEnabled:false}),trim,0,H+16.11,-30.54)
    both(s=>b.box(7.81*s,H+17.89,-24.89,16.17,.405,12.94,white,0,0,-s*.219))
    b.box(0,H+1.405,0,2.62,2.81,2.78,black)
    b.box(0,H+2.812,0,2.97,.227,3.16,slate)
    b.box(0,H+.134,0,3.34,.258,3.5,slate)
    b.wall(0,0,3.34,3.5,H-.2,H+9)
    b.label('THOMAS JEFFERSON',0,H+1.65,-1.403,2.224,.254,PI,stone)
    b.label('1743   –   1826',0,H+1.287,-1.403,1.475,.194,PI,stone)
    person(b,0,H+2.926,0,PI,5.8,'jefferson')
    b.detail(d=>{
      for(const [x,z,a]of columns){
        const f=frame(d,x,H,z,a)
        f.cyl(0,.492,0,.925,.91,.11,trim,20)
        both(s=>f.cyl(.724*s,12.708,0,.295,.295,1.73,trim,14,0,Q))
      }
      ring(d,H+14.91,16.48,.34,.33,white,76)
      ring(d,H+17.12,16.47,.31,.31,white,76)
      // Radial coffers of the lower dome.
      repeat(4,j=>repeat(40,i=>{
        const a=tau*(i+.5)/40
        d.box(16.427*sin(a),H+17.77+j*.926,16.427*cos(a),2.12,.746,.246,j===0&&i%4===0?d.lit:trim,a)
      }))
      repeat(62,i=>d.box((i-30.5)*.492,H+15.702,-30.82,.263,.212,.26,white))
      repeat(5,i=>{
        const h=i===2?2.35:1.89
        person(d,(i-2)*.968,H+16.24,-30.598,PI+(i-2)*.24,h,'standing',stone)
      })
      d.box(0,H+16.624,-30.897,2.02,.892,.334,stone)
      repeat(4,i=>{
        const a=i*Q+PI/4
        const f=frame(d,18.64*sin(a),H,18.64*cos(a),a)
        f.box(0,5.46,.069,10.51,.16,.28,trim)
        f.box(0,7.74,.08,10.53,.24,.29,trim)
        f.mesh(new T.TorusGeometry(4.91,.093,6,44,PI),trim,0,7.73,.157)
        both(k=>f.box(k*4.904,3.91,.153,.183,7.83,.19,trim))
      })
    })
  })
}

function DistrictWar(W){
  site(W,-712.95,209.2,b=>{
    b.stop('v-dc','D.C. War Memorial',0,0,-23,180,13,'This 1931 memorial to Washington residents who served in World War I was designed to double as a bandstand.')
    disc(b,0,0,9.46,.139,.25,foundation)
    repeat(6,i=>disc(b,0,0,8.68-.286*i,.314+i*.18,.196,stone))
    const g=shaft(.58,6.1,20)
    repeat(12,i=>{
      const a=(i+.5)*tau/12,x=6*sin(a),z=6*cos(a)
      b.mesh(g,fluted,x,1.24,z,a)
      b.cyl(x,1.285,z,.619,.686,.25,stone)
      b.cyl(x,7.52,z,.712,.56,.427,white)
      b.box(x,7.822,z,1.42,.212,1.42,stone,a)
      b.wall(x,z,1.04,1.04,1.16,7.74,a)
    })
    profile(b,0,[[0,7.942],[6.78,7.942],[6.79,8.61],[7.16,8.75],[7.16,8.97],[6.66,9.004],[6.62,9.43],[6.2,9.43],[5.7,9.96],[4.66,10.66],[3.62,11.22],[2.3,11.68],[1.02,11.88],[0,11.93]],stone)
    b.label('M C M X V I I    •    M C M X V I I I',0,8.356,-6.809,3.15,.256,PI,0x837668)
  })
}
locations.push(Jefferson,DistrictWar)

const signers=[
 ['New Hampshire','Josiah Bartlett','William Whipple','Matthew Thornton'],
 ['Massachusetts','John Hancock','Samuel Adams','John Adams','Robert Treat Paine','Elbridge Gerry'],
 ['Rhode Island','Stephen Hopkins','William Ellery'],
 ['Connecticut','Roger Sherman','Samuel Huntington','William Williams','Oliver Wolcott'],
 ['New York','William Floyd','Philip Livingston','Francis Lewis','Lewis Morris'],
 ['New Jersey','Richard Stockton','John Witherspoon','Francis Hopkinson','John Hart','Abraham Clark'],
 ['Pennsylvania','Robert Morris','Benjamin Rush','Benjamin Franklin','John Morton','George Clymer','James Smith','George Taylor','James Wilson','George Ross'],
 ['Delaware','Caesar Rodney','George Read','Thomas McKean'],
 ['Maryland','Samuel Chase','William Paca','Thomas Stone','Charles Carroll of Carrollton'],
 ['Virginia','George Wythe','Richard Henry Lee','Thomas Jefferson','Benjamin Harrison','Thomas Nelson Jr.','Francis Lightfoot Lee','Carter Braxton'],
 ['North Carolina','William Hooper','Joseph Hewes','John Penn'],
 ['South Carolina','Edward Rutledge','Thomas Heyward Jr.','Thomas Lynch Jr.','Arthur Middleton'],
 ['Georgia','Button Gwinnett','Lyman Hall','George Walton']
]

function Signers(W){
  site(W,-658.5,-178.1,b=>{
    b.stop('v-island','Signers Memorial',0,.135,1.1,0,-7,'On this island, 56 granite stones honor the signers of the Declaration of Independence. The blocks are grouped by state.')
    disc(b,0,0,6.88,.127,.19,trim)
    slab(b,0,.158,-16.74,3.77,.284,18.6,foundation)
    both(s=>{
      b.box(1.88*s,.373,-16.74,.17,.35,18.6,trim)
      b.wall(1.88*s,-16.74,.168,18.6,0,.57)
      b.box(1.88*s,.52,-16.74,.224,.093,18.6,stone)
    })
    const list=[]
    let index=0
    const order=[0,1,2,3,4,5,8,6,7,9,10,11,12]
    for(const group of order){
      if(list.length===27)index=0
      const [state,...names]=signers[group]
      for(const name of names){
        const a=list.length<27 ? -1.75+(index+.5)*1.607/(27+6*.352) : .143+(index+.5)*1.607/(29+5*.352)
        const x=6.33*sin(a),z=-6.33*cos(a)
        b.box(x,.47,z,.301,.899,.883,0x786d65,-a)
        b.box(x,.876,z,.303,.123,.896,0x9a8777,-a,.081)
        b.wall(x,z,.299,.855,0,1,-a)
        list.push({a,x,z,name,state})
        index+=1
      }
      index+=.352
    }
    // One shared glyph atlas stores all 56 names and their states.
    b.detail(d=>{
      const cv=document.createElement('canvas')
      cv.width=1536;cv.height=1024
      const c=cv.getContext('2d'),p=[],uv=[],idx=[]
      c.textAlign='center'
      list.forEach(({a,x,z,name,state},i)=>{
        const row=Math.floor(i/6),col=i%6,X=col*256,Y=row*102
        c.fillStyle='#776d64';c.fillRect(X,Y,256,102)
        c.fillStyle='#f8d392';c.font='italic 28px Georgia,serif';c.fillText(name,X+128,Y+48,239)
        c.fillStyle='#e9dece';c.font='17px Georgia,serif';c.fillText(state.toUpperCase(),X+128,Y+83,238)
        for(const [u,v]of [[0,0],[1,0],[0,1],[1,1]]){
          p.push(x+(u-.5)*.293*cos(a)-.445*sin(a),.616+.173*v,z+(u-.5)*.293*sin(a)+.445*cos(a))
          uv.push((X+256*u)/1536,1-(Y+102*(1-v))/1024)
        }
        idx.push(4*i,4*i+1,4*i+2,4*i+1,4*i+3,4*i+2)
      })
      const g=new T.BufferGeometry(),map=new T.CanvasTexture(cv)
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
      map.colorSpace=T.SRGBColorSpace
      d.mesh(g,new T.MeshBasicMaterial({map}))
    },100)
  })
}

function Einstein(W){
  site(W,-1142.1,-323.4,(b,h)=>{
    b.stop('v-einstein','Albert Einstein Memorial',1.3,h(1.3,8.5),8.5,351,9,'Einstein sits with a page of equations. The paving interprets the star map in front of the statue.')
    disc(b,0,3.4,4.39,.143,.75,0x475660)
    repeat(3,i=>ring(b,.168+.24*i,4.19+.55*i,.563,.396,stone,25,PI-.97,PI+.97,false,0,3.38))
    b.box(0,.572,-.24,2.89,1.18,2.09,trim)
    b.wall(0,0,2.88,2.39,-.22,3.6)
    person(b,0,.076,0,.23,5.03,'einstein')
    b.detail(d=>{
      const random=rng(1979),p=[]
      repeat(1930,()=>{
        const a=random()*tau,r=sqrt(random())*4.075
        p.push(sin(a)*r,.148,3.4+cos(a)*r)
      })
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      d.root.add(new T.Points(g,new T.PointsMaterial({size:.022,color:0xcddeec})))
    },80)
  })
}

// Engraving density only. Never substitute invented names for the records.
function engraving(dark,light,count=88){
  const cv=document.createElement('canvas');cv.width=512;cv.height=768
  const c=cv.getContext('2d'),R=rng(6728)
  c.fillStyle=dark;c.fillRect(0,0,512,768)
  c.fillStyle=light
  repeat(count,j=>{
    let x=15
    while(x<495){
      const w=10+Math.floor(R()*40)
      c.fillRect(x,21+j*716/count,Math.min(496-x,w),j%3===1?1.26:1.62)
      x+=w+4+R()*6
    }
  })
  const map=new T.CanvasTexture(cv)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshStandardMaterial({map,metalness:.13,roughness:.245})
}

function Vietnam(W){
  site(W,-1077.3,-199.9,(b,h)=>{
    b.stop('v-wall','Vietnam Veterans Memorial',3.6,h(3.6,7.3),7.3,334,-3,'Maya Lin angled the two arms toward the Lincoln Memorial and Washington Monument. Engraving marks suggest the density of names. They do not transcribe the roll.')
    const texture=engraving('#14191c','#979fa1')
    for(const [x,z]of [[-53.8,53.2],[73.7,13.3]]){
      const l=hypot(x,z)/70,rot=x<0?atan2(z,-x):atan2(-z,x)
      repeat(70,i=>{
        const a=(i+.5)/70,X=a*x,Z=a*z,Y=h(X,Z),height=3.12*(1-a)+.056
        b.box(X,Y+height*.5-.09,Z,l-.014,height+.18,.291,texture,rot)
        b.box(X,Y+height,Z,l-.014,.04,.352,slate,rot)
        b.wall(X,Z,l,.33,Y-.19,Y+height,rot)
        // A narrow stone strip set into the existing path.
        const xc=X+.39*sin(rot),zc=Z+.39*cos(rot)
        b.box(xc,h(xc,zc)-.054,zc,l,.168,.43,0x8f908b,rot)
      })
    }
    b.detail(d=>{
      // Modest bouquets of remembrance at the base of the wall.
      const R=rng(1982)
      repeat(14,i=>{
        const x=i<7?i*3.22:-2.46*(i-6),z=(i<7?.181*x:-.989*x)+.427,y=h(x,z)
        repeat(4,j=>{
          const dx=R()*.24-.12,top=.217+.115*R()
          d.beam(x,y+.05,z+.16,x+dx,y+top,z,.011,0x526047,6)
          d.ball(x+dx,y+top,z,.055,.051,.049,[0x9b3642,0xfef0dc,0xd6907e][j%3],7)
        })
      })
    },95)
  })
  site(W,-1118.15,-117.2,(b,h)=>{
    b.stop('v-soldiers','The Three Servicemen',3.44,h(3.44,-4.66),-4.66,216,4,'Three bronze figures face the Wall. The model represents their grouping and stance in simplified form.')
    disc(b,0,0,2.49,.32,.56,0x7c766b)
    b.wall(0,0,2.71,1.13,0,2.7)
    const yaw=PI-.456
    repeat(3,i=>person(b,(i-1)*.778,.327,(i-1)*.37-[0,.252,.018][i],yaw+.2*(i-1),[2.13,2.21,2.08][i],'soldier',bronze,i))
  })
  site(W,-1015.6,-118,(b,h)=>{
    b.stop('v-women','Vietnam Women’s Memorial',.3,h(.3,5.08),5.08,357,-5,'Glenna Goodacre’s bronze portrays three women caring for a wounded service member.')
    disc(b,0,0,2.09,.268,.399,0x956d5e)
    b.wall(0,0,2.35,2.1,0,2.6)
    b.box(-.35,.458,-.362,.777,.449,.793,tarnish)
    repeat(6,i=>b.ball(-.368+(i%2)*.31,.375+Math.floor(i/2)*.122,-.25,.339,.116,.373,bronze,8))
    person(b,.48,.271,-.38,1.079,2.014,'eleanor')
    person(b,-.324,.271,-.173,.096,1.94,'nurse')
    person(b,-.79,.271,-.818,PI+.62,.973*1.94,'kneel')
    const f=frame(b,-.102,.971,.355,.29)
    f.ball(0,0,0,.646,.172,.192,bronze,14,0,0,-.179)
    f.ball(-.65,.095,0,.158,.115,.134,bronze,12)
    f.beam([.47,-.102,.08],[.83,-.351,.084],.099,bronze)
    f.beam([.45,-.111,-.072],[.87,-.24,-.142],.115,bronze)
    f.beam([-.386,.011,.13],[-.115,-.415,.22],.07,bronze)
    f.ball(.61,-.12,-.344,.162,.115,.148,tarnish)
  })
}

function Korean(W){
  site(W,-1040.5,194.7,(b,h)=>{
    b.stop('v-korea','Korean War Veterans Memorial',-13,h(-13,-2),-2,282,2,'Nineteen stainless-steel figures advance toward the Pool of Remembrance. Their positions follow mapped sculpture points.')
    b.stop('v-korea-pool','Pool of Remembrance',11.644,h(11.644,-1.344),-1.344,271,-4,'A low granite wall circles the water. Its engraved texture is an interpretation of the names on the Wall of Remembrance.')
    const names=engraving('#474948','#929693',48)
    repeat(56,i=>{
      const a=-1.31+i*(tau-1.037)/55,x=13.71*sin(a),z=13.71*cos(a),y=h(x,z)
      b.box(x,y+.376,z,1.302,1.031,.23,names,a,-.197)
      b.wall(x,z,1.295,.391,y-.1,y+.93,a)
    })
    ring(b,.13,9.67,.443,.289,slate,64,-1.05,4.195)
    const patrol=[[-31.2,-1.6],[-25.9,-2],[-40.5,-2.1],[-18.6,-2.8],[-36.2,-2.5],[-45.7,-3.3],[-23.6,-4.6],[-56.1,-5.4],[-50.4,-6.5],[-28.5,-6.9],[-33.3,-7.8],[-56.4,-11.7],[-38.7,-11.3],[-43.5,-11.7],[-47.6,-14.3],[-60,-8],[-50.6,-17],[-55.6,-18.7],[-57.5,-22.9]]
    for(const [x,z]of patrol)b.wall(x,z,.64,.54,h(x,z),h(x,z)+2.2)
    b.detail(d=>{
      const R=rng(1950)
      patrol.forEach(([x,z],i)=>{
        const y=h(x,z)
        d.box(x,y+.037,z,1.57,.139,.874,foundation,.038)
        person(d,x,y+.082,z,1.37+.48*(R()-.5),2.12+.089*R(),'patrol',silver,i)
        repeat(8,()=>{
          const dx=x+4*R()-2,dz=z+3*R()-1.5
          d.ball(dx,h(dx,dz)+.109,dz,.315,.204,.302,0x485439,7)
        })
      })
    },170)
    const mural=new T.MeshStandardMaterial({color:0x303537,metalness:.35,roughness:.219})
    repeat(41,i=>{
      const x=-14.015-i*1.221,z=4.31+.01463*i,y=h(x,z)
      b.box(x,y+1.043,z,1.208,2.395,.214,mural,.012)
      b.wall(x,z,1.221,.214,y-.25,y+2.27,.012)
      b.box(x,y+.053,z-.321,1.222,.129,.412,slate,.012)
    })
    const a=-.619
    repeat(37,i=>{
      const x=-18.354-i*1.254,z=-11.66-i*.895,y=h(x,z)
      b.box(x,y+.155,z,1.536,.528,.554,slate,a)
    })
    b.cyl(-12.93,5.428,2.42,.042,.131,11.1,slate)
    b.ball(-12.93,11.044,2.42,.132,.132,.132,0xd6b35d)
    repeat(13,i=>b.box(-14.49,10.759-i*.126,2.394,3.11,.127,.029,i%2?white:0xa43133))
    b.box(-13.606,10.381,2.394,1.337,.884,.05,0x203553)
    repeat(9,j=>repeat(j%2?5:6,i=>b.box(-13.04-.222*i-(j%2)*.111,10.741-.092*j,2.394,.045,.043,.057,white)))
  })
}
locations.push(Signers,Einstein,Vietnam,Korean)

function King(W){
  site(W,-771.5,368.5,(b,h)=>{
    b.stop('v-king','Martin Luther King, Jr. Memorial',12.7,h(12.7,5.27),5.27,292,11,'The central Stone of Hope advances toward the Tidal Basin, leaving an opening between the two halves of the Mountain of Despair.')
    // The two curves trace the mapped wall polylines, from the opening out.
    const walls=[
      [[-792,344.3],[-785.5,342.6],[-779.1,337.4],[-766.4,330.3],[-753.5,325.6],[-745.9,323.7],[-731.1,322.2],[-714.2,323.8]],
      [[-798.6,351.6],[-799.9,357.5],[-809.2,374.2],[-813.8,386.5],[-816.8,405.9],[-816.5,416.2]]
    ]
    for(const line of walls){
      for(let k=1;k<line.length;k++){
        const [x0,z0]=line[k-1],dx=line[k][0]-x0,dz=line[k][1]-z0,l=hypot(dx,dz)
        const count=Math.ceil(l/2.66),ry=atan2(-dz,dx)
        repeat(count,i=>{
          const t=(i+.5)/count,x=x0+dx*t-b.x,z=z0+dz*t-b.z,y=h(x,z)
          const high=2.96*(1-(k+t-1)/line.length)+.51
          b.box(x,y+high/2-.22,z,l/count-.014,high+.48,.51,0x59605d,ry)
          b.box(x,y+high+.075,z,l/count+.024,.164,.624,0x6c7070,ry)
          b.wall(x,z,l/count,.55,y-.67,y+high,ry)
        })
      }
    }
    const angle=.813
    // Irregular granite profiles with a straight saw-cut edge at the portal.
    function rock(x,z,s){
      const f=frame(b,x,h(x,z),z,angle)
      const R=rng(381+(s+1)*9)
      const face=[[-4.82,-.55],[4.8,-.55],[2.98,5.63],[2.36,8.65],[1.71,9.2],[-1.25,9.155],[-2.36,8.68],[-3.26,5.76]]
      const side=[[0,-.52],[12.1,-.52],[9.63,2.77],[7.35,6.44],[5.47,8.37],[2.73,9.14],[.14,9.24],[0,9.18]]
      const outline=new T.Shape()
      const profile=s===0?face:side
      profile.forEach(([X,Y],i)=>outline[i?'lineTo':'moveTo'](X*(s||1),Y))
      outline.closePath()
      const g=new T.ExtrudeGeometry(outline,{depth:s===0?4.75:5.65,bevelEnabled:true,bevelSegments:2,bevelSize:.194,bevelThickness:.18})
      f.mesh(g,0xc5b3a0,0,0,-3.206)
      repeat(11,i=>{
        const w=s===0?9.61-i*.515:12.73-.92*i
        f.box(s*w*.52,.364+i*.792,s===0?1.73:2.62,w*.915,.028,.048,0xa39280)
      })
      repeat(18,i=>{
        const h0=R()*6.1,x0=s===0?(R()-.5)*6.21:s*(.91+R()*(9.43-h0*.59))
        f.box(x0,h0+.592,s===0?1.53:2.39,.39+R()*.72,1.04+R(),.426,0xc3af9c,R()*.32,0,(s||Math.sign(x0))*.219)
      })
      if(s)f.wall(s*5.44,0,10.68,5.6,-.3,8.36)
      else f.wall(0,0,8.51,6.37,-.5,9.22)
      return f
    }
    both(s=>rock(-24.2+cos(angle)*s*3.62,-20.71-sin(angle)*s*3.62,s))
    const f=rock(0,0,0)
    f.box(0,.165,0,9.94,.46,6.48,0xc8b9aa)
    const figure=person(b,sin(angle)*1.764,-.134,cos(angle)*1.764,angle,9.46,'king',0xdacbb7)
    figure.mesh(cloth('stoneJacket',[[.563,.289,.187],[.913,.235,.162],[1.247,.218,.128],[1.413,.225,.117]],18,.041),0xd3c3b0)
    figure.beam([.068,1.448,.118],[-.063,1.21,.221],.021,0xb3a698)
    both(k=>{
      figure.beam([.1*k,1.45,.089],[.176*k,1.329,.116],.023,0xd0c1ae)
      figure.beam([.176*k,1.329,.116],[.142*k,1.223,.147],.021,0xd0c1ae)
    })
    figure.cyl(.199,1.121,.178,.028,.03,.177,0xd3c6b4,12,0,-.256,-.311)
    figure.box(0,1.389,.153,.036,.176,.015,0xb29983)
    figure.ball(0,1.482,.134,.037,.032,.017,0xb29983)
    
    f.mesh(cloth('emergingStone',[[0,3.34,1.26,1.721],[1.65,2.989,.824,1.67],[2.84,2.371,.664,1.56],[3.287,1.942,.487,1.45]],19,.065),0xc7b6a2)
    f.box(0,.344,0,9.414,.32,7.025,0xc9b8a3)
    // Broad striations along the two split flanks.
    both(s=>repeat(5,i=>f.box(s*(3.92-i*.196),1.658+i*.723,-.57,.155,.125,4.473,0xaa967e,0,0,s*.225)))
  })
}

function waterfall(W,b,x,y,z,angle,width,kind){
  const f=frame(b,x,y,z,angle)
  const R=rng(357+kind*31)
  f.box(0,.096,.53,width+1.82,.63,4.2,0x63534d)
  f.box(0,.431,.67,width+1.526,.117,3.72,0x506665)
  const texture=document.createElement('canvas');texture.width=256;texture.height=256
  const c=texture.getContext('2d')
  c.fillStyle='#5597b967';c.fillRect(0,0,256,256)
  repeat(95,i=>{
    const x=R()*256,y=R()*256
    c.fillStyle=i%3?'#d2e8f056':'#eef4ff88'
    c.fillRect(x,y,1+R()*3,4+R()*83)
  })
  const map=new T.CanvasTexture(texture)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.repeat.set(2,1.6)
  const mat=new T.MeshStandardMaterial({map,transparent:true,opacity:.83,roughness:.23,metalness:.075,depthWrite:false,side:T.DoubleSide})
  W.anim.push((t,dt,p)=>{
    if(Math.abs(p.x-b.x-x)+Math.abs(p.z-b.z-z)<150)map.offset.y=t*.92
  })
  W.fountains.push([b.x+x,b.base+y+.33,b.z+z,1.08])
  const n=kind===1?4:kind===2?8:kind===3?11:7
  repeat(n,i=>{
    const w=width/n,u=w*(i-(n-1)*.5),high=kind===1?2.64:kind===2?1.53+i*.183:kind===3?.99+R()*2.12:1.96+.91*Math.sin(PI*i/(n-1))
    f.box(u,high*.5,-.232,w-.025,high,1.762,granite,0,0,kind===3?(R()-.5)*.23:0)
    f.box(u,high+.097,-.228,w+.034,.183,2.007,0xaa8a7c)
    f.box(u,(high+.61)/2,.835,w*.983,high-.22,.031,mat,0,-.114)
    f.box(u,high+.211,.351,w*.985,.045,1.066,0xa0c1cc)
    f.box(u,.51,.841,w,.048,.506,mat)
    if(kind===3)f.box(u,.559,1.66,w*.61,.535,.724,0x926c5e,R()*.88,.15,R()*.48)
  })
  f.wall(0,.57,width+1.773,4.21,-.4,3.41)
}

function Roosevelt(W){
  site(W,-680,685,(b,h)=>{
    const R=rng(1933)
    const room=(id,name,x,z,yaw,text)=>b.stop(id,name,x-b.x,h(x-b.x,z-b.z),z-b.z,yaw,1,text)
    room('v-fdr','Franklin Delano Roosevelt Memorial',-776,630,239,'A wheelchair portrait opens a sequence of four outdoor rooms. Each room reflects a term of Roosevelt’s presidency.')
    room('v-bread','The Depression Breadline',-712,644,219,'George Segal’s group evokes the struggle to find food during the Great Depression.')
    room('v-fala','Roosevelt and Fala',-617,720,221,'The seated president looks out across the third room, accompanied by Fala, his Scottish terrier.')
    room('v-eleanor','Eleanor Roosevelt',-589,734,226,'Eleanor Roosevelt later represented the United States at the United Nations and helped draft the Universal Declaration of Human Rights.')
    // Low plinths and paved aprons meet the existing mapped visitor path.
    for(const [X,Z,r] of [[-786,636,5.6],[-718,650,7.45],[-620,727,6.34],[-594,740,5.8],[-763,615,6.59],[-659,688,6.71]]){
      const x=X-b.x,z=Z-b.z
      const geom=new T.CircleGeometry(r,32).rotateX(-Q)
      const p=geom.attributes.position
      for(let i=0;i<p.count;i++)p.setY(i,h(x+p.getX(i),z+p.getZ(i))+.071)
      geom.computeVertexNormals()
      b.mesh(geom,0xb69984,x,0,z)
    }
    const a=2.3
    function course(X,Z,len,high,rot,words){
      const x=X-b.x,z=Z-b.z,dx=cos(rot),dz=-sin(rot)
      const cols=Math.ceil(len/2.6),rows=Math.ceil(high/.99)
      repeat(cols,i=>{
        const w=len/cols,t=w*(i-(cols-1)*.5),u=x+t*dx,v=z+t*dz,y=h(u,v)
        repeat(rows,j=>{
          const H=high/rows
          b.box(u,y+(j+.5)*H-.124,v,w-.018,H+.094,1.156,[0x977367,0xa07d6f,0x967365,0x937369][Math.floor(R()*4)],rot)
        })
        b.wall(u,v,w,1.119,y-.17,y+high,rot)
      })
      if(words){
        const f=frame(b,x,h(x,z),z,rot)
        f.box(0,high-.795,.609,Math.min(len-.83,11.05),1.174,.119,0xa17d6e)
        f.label(words,0,high-.831,.692,Math.min(len-1.1,10.88),.397,0x473329)
      }
    }
    const fig=(x,z,ang,H,style)=>person(b,x-b.x,h(x-b.x,z-b.z)+.072,z-b.z,ang,H,style)
    const fall=(x,z,w,kind)=>waterfall(W,b,x-b.x,h(x-b.x,z-b.z),z-b.z,a,w,kind)
    course(-790.2,639.1,17,3.63,a,'FRANKLIN DELANO ROOSEVELT')
    fig(-786.1,636,2.18,2.49,'wheel')
    b.wall(-106.1,-49,1.21,1.12,h(-106.1,-49),3.45)
    // Room one. A single drop and the first inaugural words.
    course(-770.3,622.8,16.41,3.25,a+Q)
    course(-756,631.5,24,3.83,a+Q,'THE ONLY THING WE HAVE TO FEAR IS FEAR ITSELF')
    fall(-763.6,615.3,8.62,1)
    // Second term. Breadline, fireside radio and graduated falls.
    course(-722,652,17.2,3.73,a)
    course(-696.5,673.9,11,3.58,a+Q)
    const bread=frame(b,-42,h(-42,-34),-34,a)
    bread.box(0,1.717,1.021,8.582,3.524,.333,0x59473d)
    bread.box(-3.34,1.318,1.223,1.18,2.672,.182,bronzeDark)
    bread.wall(0,1.021,8.583,.348)
    bread.beam([-4.22,.149,1.478],[4.22,.149,1.478],.124,bronze)
    repeat(5,i=>{
      const dx=(i-2)*.909,x=-722+cos(a)*dx+sin(a)*1.73,z=652-sin(a)*dx+cos(a)*1.73
      fig(x,z,a-Q+.163*Math.sin(i),1.954+.098*sin(i*3.81),'hat')
      b.wall(x-b.x,z-b.z,.49,.59,h(x-b.x,z-b.z),3.42)
    })
    fig(-713.5,660,a,2.51,'seated')
    const listener=frame(b,-33.5,h(-33.5,-25),-25,a)
    listener.box(0,.353,-.083,.782,.786,.702,bronze)
    listener.box(0,.962,-.423,.744,1.227,.107,bronze)
    listener.wall(0,0,.74,.83)
    const radio=frame(b,-31.43,h(-31.43,-27.51),-27.51,a)
    radio.box(0,.467,0,.811,1.04,.454,bronze)
    repeat(7,i=>radio.box((i-3)*.078,.478,.23,.024,.683,.02,tarnish))
    fall(-701,659,10.11,2)
    // Third term. Broken stone, turbulent cascades and Roosevelt with Fala.
    course(-663,701,24.7,3.24,a,'I HATE WAR')
    course(-642.7,720.7,15.75,2.22,a)
    course(-626,730.7,14.7,3.77,a)
    fall(-660.2,689,11.23,3)
    fig(-623.5,728.1,a,4.14,'seated')
    const seat=frame(b,56.5,h(56.5,43.1),43.1,a)
    seat.box(0,.534,-.228,1.87,1.151,1.232,bronze)
    seat.box(0,1.604,-.67,1.716,1.653,.325,bronze)
    seat.mesh(cloth('cape',[[.099,.893,.38,-.489],[.85,.723,.477,-.33],[1.82,.699,.477,-.124],[2.27,.49,.259,-.023]],20,.133),bronze)
    seat.wall(0,0,2.02,1.983)
    const dog=frame(b,57.89,h(57.89,44.74),44.74,a)
    dog.ball(0,.434,0,.265,.457,.33,bronzeDark,10)
    dog.ball(0,.837,.114,.233,.224,.254,bronze,12)
    dog.ball(0,.811,.314,.126,.099,.217,bronze)
    both(s=>{
      dog.cyl(.141*s,1.034,.094,.012,.091,.262,bronze)
      dog.ball(.124*s,.167,.19,.083,.199,.112,bronze)
    })
    dog.wall(0,.13,.47,.655)
    // Fourth term and the United Nations.
    course(-597.4,743.6,13.77,3.452,a,'THE UNITED NATIONS')
    course(-575.3,757.2,11.81,2.94,a-Q)
    fig(-596.7,741,a,2.394,'eleanor')
    b.wall(83.3,56,.55,.66,h(83.3,56),3.4)
    fall(-571.1,739.7,10.4,4)
    for(const [x,z]of [[-749,612],[-714,637],[-685,670],[-645,693],[-613,712],[-562,730]])b.bench(x-b.x,z-b.z,a+PI)
  })
}
locations.push(King,Roosevelt)

// Equine sculpture. Local +Z is the direction of the horse's gait.
function charger(b,x,y,z,angle,size,pose=0){
  const f=frame(b,x,y,z,angle,size),step=pose?1:0
  f.ball(0,1.292,-.062,.371,.446,.943,bronze,16)
  f.ball(0,1.332,-.68,.415,.419,.48,bronze,14)
  f.ball(0,1.247,.56,.394,.47,.4,bronze,12)
  f.ball(0,1.657,.744,.231,.576,.316,bronze,14,0,.44)
  f.ball(0,1.857,.857,.187,.399,.235,bronze,12,0,.284)
  f.ball(0,1.689,.547,.113,.556,.129,bronzeDark,10,0,.586)
  f.ball(0,2.031,1.019,.178,.228,.217,bronze,12,0,-.296)
  f.ball(0,1.915,1.198,.132,.315,.154,bronze,14,0,-.734)
  f.ball(0,1.719,1.338,.146,.122,.137,bronzeDark,10)
  f.ball(0,1.655,1.353,.131,.049,.101,bronze,10)
  f.ball(0,1.182,-1.136,.098,.491,.096,bronzeDark,12,0,.265)
  f.ball(0,.604,-1.194,.134,.416,.138,bronzeDark,10,0,-.165)
  f.ball(0,1.622,-.047,.416,.119,.538,bronzeDark,12)
  f.box(0,1.521,-.107,.754,.232,.928,bronzeDark)
  both(k=>{
    f.ball(.098*k,2.232,.983,.055,.161,.055,bronze,8,0,.293,-k*.2)
    f.ball(.154*k,2.026,1.103,.038,.037,.042,tarnish)
    f.ball(.092*k,1.753,1.453,.032,.022,.01,black)
    f.beam([.156*k,1.716,1.305],[.161*k,2.121,.991],.019,bronzeDark)
    f.beam([.156*k,1.716,1.305],[.256*k,1.658,.77],.016,bronzeDark)
    f.beam([.256*k,1.658,.77],[.143*k,1.99,.333],.016,bronzeDark)
    f.ball(.301*k,1.111,-.631,.162,.345,.223,bronze,10,0,-.282)
    f.ball(.264*k,1.168,.49,.155,.33,.218,bronze,10,0,.463)
    const lift=k>0?step:0
    for(const sec of [-1,1]){
      const forward=sec>0
      const hoof=forward?.578+.114*k+.211*step:.114*k-.816-step*.21
      const top=[k*.24,1.113,forward?.6:-.673],knee=[k*.232,.807,forward?.564:-.597]
      const shin=[k*.225,.555+lift*.239,forward?.597+step*.234:-.877]
      const foot=[k*.221,.161+lift*.386,hoof]
      limb(f,top,knee,.108,.105,bronze);limb(f,knee,shin,.081,.087,bronze)
      limb(f,shin,foot,.056,.072,bronze)
      f.cyl(foot[0],foot[1]-.089,foot[2]+.04,.063,.094,.146,bronzeDark,9,0,-.253)
    }
  })
  if(pose!==2){
    person(b,x,y+1.095*size,z,angle,1.89*size,'grant')
    f.mesh(cloth('cape-grant',[[.927,.384,.15,-.363],[1.316,.434,.28,-.27],[1.719,.375,.289,-.131],[2.164,.28,.179,-.01],[2.201,.113,.132,0]],20,.123),bronzeDark)
    f.cyl(0,2.494,.008,.207,.213,.023,bronzeDark,15)
    f.cyl(0,2.578,.005,.119,.134,.149,bronze,12)
  }
}
function lion(b,x,y,z,angle){
  const f=frame(b,x,y,z,angle)
  f.ball(0,.592,-.303,.624,.537,1.212,bronze,14)
  f.ball(0,.779,.471,.651,.746,.703,bronze,14)
  f.ball(0,1.456,.751,.657,.827,.693,bronzeDark,16)
  f.ball(0,1.476,1.072,.476,.53,.547,bronze,12)
  f.ball(0,1.302,1.506,.307,.231,.235,bronze,10)
  f.ball(0,1.407,1.711,.167,.084,.087,bronzeDark,8)
  both(k=>{
    f.ball(.379*k,1.933,.973,.133,.199,.141,bronze)
    f.ball(.354*k,.191,.924,.202,.203,.742,bronze,12)
    f.ball(.351*k,.152,1.56,.222,.138,.248,bronze)
    f.ball(.384*k,.352,-.889,.342,.35,.537,bronze)
    f.ball(.239*k,1.615,1.509,.064,.038,.054,bronzeDark)
    repeat(5,i=>f.ball((.433+.091*cos(i*1.17))*k,1.832-.224*i,1.08,.176,.353,.223,bronze,8,0,0,k*.16))
  })
}
function Grant(W){
  site(W,1941.1,-31.55,(b,h)=>{
    b.stop('v-grant','Ulysses S. Grant Memorial',-16.5,h(-16.5,16.5),16.5,45,14,'Grant faces west, framed by four lions. The northern group depicts cavalry, and the southern group depicts artillery.')
    repeat(3,i=>slab(b,0,.162+i*.157,0,21.62-.764*i,.751,76.86-.795*i,stone))
    const pier=(y,w,t,d,c)=>b.box(0,y,0,w,t,d,c)
    pier(.736,10.3,.575,10.27,foundation)
    pier(1.157,9.1,.345,9.04,white)
    pier(1.619,7.23,.658,7.26,stone)
    pier(2.13,6.599,.559,6.63,white)
    pier(4.153,6.14,3.873,5.934,stone)
    pier(6.061,6.561,.294,6.219,trim)
    pier(6.346,6.822,.312,6.419,white)
    pier(6.61,6.11,.261,5.762,stone)
    b.wall(0,0,10.3,10.27,.47,7)
    charger(b,0,6.752,0,-Q,2.449)
    both(s=>{
      b.label('G R A N T',s*3.083,4.294,0,3.62,.713,s*Q,0x9d9281)
      b.box(0,4.169,s*2.999,4.705,2.799,.14,bronzeDark)
      both(k=>{
        b.box(5.277*s,1.072,k*5.64,3.97,1.186,2.982,stone)
        b.box(5.277*s,1.746,k*5.64,4.05,.212,3.121,trim)
        b.wall(5.277*s,5.64*k,4,3.104,.306,3.77)
        lion(b,5.277*s,1.852,5.64*k,Q*s)
      })
      b.box(0,.813,s*33.91,6.47,.685,8.76,trim)
      b.box(0,1.37,s*33.91,5.63,.571,8.133,white)
      b.box(0,1.776,s*33.91,5.96,.248,8.483,stone)
      b.wall(0,s*33.91,6.262,8.661,.439,5)
    })
    b.detail(d=>{
      // Secondary figures, wheels and the bronze bas-reliefs.
      both(s=>{
        repeat(5,i=>person(d,(i-2)*.828,2.864,3.088*s,s>0?0:PI,1.937,'soldier',bronze,i))
        repeat(3,i=>{
          const x=(i-1)*1.428,z=s*(33.56+.25*(i%2))
          charger(d,x,1.898,z,s<0?PI+.084*i:.112*i,1.188,s<0?1:2)
        })
      })
      const caisson=frame(d,0,2.013,31.473,0)
      caisson.box(0,.8,0,2.47,.826,1.441,bronze)
      both(k=>{
        caisson.mesh(new T.TorusGeometry(.724,.074,6,27),bronzeDark,k*1.298,.735,0,Q)
        repeat(12,i=>caisson.beam([1.298*k,.735,0],[1.298*k,.735+.72*sin(i*tau/12),.72*cos(i*tau/12)],.033,bronzeDark))
      })
      person(d,0,2.821,31.882,0,1.99,'seated')
    },255)
  })
}
locations.push(Grant)
