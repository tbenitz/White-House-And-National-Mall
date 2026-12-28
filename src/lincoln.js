import {T} from './kit.js'

// East-facing, measured in metres. The chamber and museum overlap in plan
// and have separate floors, so the visitor can walk straight into either.
const PI = Math.PI, F = 6.71, U = .16, stone = '#e3ded4', trim = '#f2eee4',
      shadow = '#c3baaa', pink = '#c9b2a5', rose = '#d9c6b8',
      wall = '#d7c7ae', bronze = '#6f5737', steel = '#33373c', gold = '#c49a57'
const seq = (n,cb) => {for(let i=0;i<n;i++)cb(i)}
const sides = cb => { cb(-1); cb(1) }
const panel = (b,mat,x,y,z,w,h,ry=0,rx=0) =>
  b.mesh(new T.PlaneGeometry(w,h),mat,x,y,z,ry,rx)
const colorMap = map => {
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness:.83})
}
const canvas = (w,h,draw) => {
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  draw(el.getContext('2d'),w,h)
  return colorMap(new T.CanvasTexture(el))
}

export function lincoln(b){
  b.stop('l-steps','Memorial steps',49,.12,0,270,15,'Follow the steps up to Lincoln. The museum entrance is to the right of the lower flight.')
  b.stop('l-chamber','Lincoln Memorial chamber',8,F,0,270,20,'Daniel Chester French designed the seated Lincoln. His figure looks east along the Reflecting Pool.')
  b.stop('l-address','Gettysburg Address',0,F,11,180,27,'Lincoln spoke at Gettysburg on November 19, 1863. Above the words, Jules Guérin painted Emancipation.')
  b.stop('l-inaugural','Second Inaugural Address',0,F,-11,0,27,'Lincoln spoke these words on March 4, 1865. The mural above the inscription is Unity.')
  b.stop('l-museum','Lincoln Memorial undercroft',24,U,-17,270,0,'Walk west through the glass gallery to view the foundations. This interpretation uses original exhibits.')
  b.stop('l-exhibits','Undercroft exhibits',11.9,U,5.3,90,4,'Study a reduced 1865 life cast of Lincoln, then walk along the wall to trace the history of the memorial.')
  b.stop('l-pool','View down the Reflecting Pool',17,F,0,90,-2,'The sightline runs east toward the Washington Monument and the Capitol.')
  b.door('Elevator to the undercroft',8.85,F,19.5,'l-museum',2.6)
  b.door('Elevator to the chamber',23,U,21,'l-chamber',2.6)
  b.door('Return to the steps',27,U,-17,'l-steps',1.8)
  b.stop('l-foundation','Foundations gallery',5.36,U,0,270,4,'A grid of board-formed concrete piers carries the chamber above. The glass separates the viewing gallery from the foundations.')
  b.door('Visit the foundations gallery',23,U,-21,'l-foundation',2.2)
  base(b)
  // Each long face has 12 shafts. Six more complete each end.
  const doric=flutes(20,1.13,.92,12.45)
  const col=(x,z)=>{
    b.mesh(doric,carvedStone,x,F,z)
    b.cyl(x,F+12.59,z,1.0,.89,.32,trim,20)
    b.cyl(x,F+12.91,z,1.26,.98,.34,trim,20)
    b.box(x,F+13.24,z,2.59,.36,2.59,stone)
    b.wall(x,z,1.94,1.94,F-.16,F+13)
  }
  sides(s=>{
    seq(12,i=>col(s*16.94,5.014*(i-5.5)))
    seq(6,i=>col(4.84*(i-2.5),s*27.577))
    col(12.1,s*2.75)
  })
  // Open portico, projecting antae and recessed side chambers.
  const body=(x,z,w,d)=>{
    b.box(x,F+8.95,z,w,17.9,d,wall)
    b.wall(x,z,w,d,F-.09,F+18)
  }
  body(-11.87,0,1.16,46.6)
  sides(s=>{
    body(0,22.81*s,23.52,1.1)
    body(11.08,s*16.26,2.86,14)
    body(11.98,s*8.79,2.2,1.15)
    body(-10.55,s*16.04,1.53,13.03)
    b.box(11.98,F+13.56,s*8.79,2.8,.28,1.7,trim)
  })
  b.box(12,F+15.72,0,1.5,4.5,19,wall)
  // Entablature with a hollow core above the chamber.
  function cornice(y,h,w,d,shade){
    sides(s=>{
      b.box((w/2-3.34)*s,y,0,6.69,h,d,shade)
      b.box(0,y,(d/2-3.2)*s,w-13.36,h,6.41,shade)
    })
  }
  cornice(20.74,1.22,36.6,57.9,stone)
  cornice(21.48,.24,36.94,58.16,trim)
  cornice(22.64,2.08,37,58.33,stone)
  cornice(23.8,.26,37.5,58.85,shadow)
  cornice(24.15,.44,38.82,60.1,trim)
  cornice(24.55,.36,38,59.36,stone)
  b.box(0,27.15,0,26.5,4.84,47.55,stone)
  b.box(0,29.68,0,27,.23,48.06,trim)
  b.box(0,29.96,0,27.28,.33,48.35,stone)
  b.box(0,30.16,0,25.6,.13,46.96,shadow)
  b.detail(d=>{
    ornament(d)
    chamber(d)
    museum(d)
  })
}

function base(b){
  b.box(0,.02,0,57,.28,78,shadow)
  b.floor(0,0,57,78,U)
  function border(w,d,y,h,c){
    sides(s=>{
      b.box(s*(w+34)/4,y,0,(w-34)/2,h,d,c)
      b.box(0,y,s*(d+47)/4,34,h,(d-47)/2,c)
    })
  }
  border(57,78.3,4.06,.42,rose)
  b.box(0,6.53,0,34,.36,47,stone)
  b.floor(0,0,57,78.3,4.27)
  function retaining(x,z,w,d){
    b.box(x,2,z,w,4,d,pink)
    b.wall(x,z,w,d,-.2,4)
  }
  retaining(-28.15,0,.7,78.3)
  sides(s=>{
    retaining(0,s*38.8,56,.7)
    retaining(28.15,s*29.39,.7,19.52)
    retaining(28.15,s*6.99,.7,13.98)
    b.box(28.12,3.54,s*16.79,.76,.84,5.65,rose)
    b.box(28.1,.08,16.79*s,4.8,.16,6,pink)
    b.floor(28.1,s*16.79,4.8,6,U)
    b.box(28.53,3.54,s*16.79,.06,.63,5.53,steel)
    b.label(s===1?'E L E V A T O R    •    C H A M B E R':'U N D E R C R O F T    •    M U S E U M',28.58,3.55,16.79*s,4.9,.35,PI/2,trim)
  })
  // Three projecting platform courses carry the colonnade.
  ;[ [40.23,61.54],[38.8,60.2],[37.36,59.02] ].forEach(([w,d],i)=>{
    border(w,d,4.27+.813*(i+.5),.814,i===1?stone:trim)
    b.floor(0,0,w,d,4.27+.813*(i+1))
    sides(s=>b.wall(0,s*(d/2-.1),w,.2,4.27+.813*i,4.87+.813*i))
  })
  b.wall(-20,0,.3,61,4.27,6.35)
  sides(s=>{ b.wall(28.24,26*s,.44,26,4.2,5.4); b.wall(0,s*38.7,57,.45,4.2,5.4) })
  b.wall(-28.2,0,.4,78,4.2,5.4)
  sides(s=>b.wall(19,s*21.3,2,18.4,4.27,6.35))
  const flight=(x1,x2,h1,h2,n,w,material)=>{
    const depth=(x2-x1)/n
    seq(n,i=>{
      const h=h1-(h1-h2)*i/n
      b.box(x1+(i+.5)*depth,h/2,0,depth+.002,h,w,material)
      b.box(x1+(i+1)*depth+.008,h-.013,0,.029,.026,w,material===trim?stone:rose)
      b.box(x1+(i+1)*depth+.003,h-.04,0,.013,.024,w,material===trim?shadow:'#b59c8c')
      b.floor(x1+(i+.5)*depth,0,depth+.002,w,h)
    })
  }
  // The solid stair flights are outside the undercroft visitor area.
  flight(18.62,24.65,F,4.27,16,24,trim)
  b.box(27.15,4.13,0,5,.28,24,rose)
  b.floor(27.15,0,5,24,4.27)
  flight(29.65,40.6,4.27,.12,27,24,pink)
  sides(s=>{
    b.box(28.94,2,12.72*s,1.1,4,1.48,pink)
    b.box(34.53,2.23,12.72*s,11.6,4.46,1.48,pink)
    b.box(34.53,4.59,12.72*s,11.9,.27,1.78,rose)
    b.box(21.92,5.6,12.72*s,6.67,2.66,1.48,stone)
    b.wall(29.47,s*12.72,21.6,1.5,-.2,7)
    const x=39.15,z=s*12.72
    b.box(x,4.75,z,2.07,.38,2.06,rose)
    b.cyl(x,5.78,z,.31,.51,1.75,rose)
    b.cyl(x,6.93,z,.98,.39,.66,rose,24)
    b.cyl(x,7.48,z,1,.99,.54,pink,24)
    b.cyl(x,7.81,z,1.12,1,.19,rose,24)
    seq(3,i=>b.beam(x+.78*Math.sin(2*PI*i/3),4.91,z+.78*Math.cos(2*PI*i/3),x+.58*Math.sin(2*PI*i/3),6.91,z+.58*Math.cos(2*PI*i/3),.13,rose))
  })
  b.box(61.2,.035,0,41.2,.17,39.8,'#ccbba9')
  b.floor(61.2,0,41.2,39.8,.12)
  b.box(34.57,.03,0,12.06,.18,39.8,'#ccbba9')
  b.floor(34.57,0,12.06,39.8,.12)
  sides(s=>seq(4,i=>b.box(46.1+10*i,.14,s*10.1,8.71,.04,9.2,'#96a064')))
}

// Concave channels with a slightly convex overall taper (entasis).
const carvedStone=new T.MeshStandardMaterial({color:stone,vertexColors:true,roughness:.83})
function flutes(n,r0,r1,h) {
  const p=[],idx=[],N=n*3,channels=[]
  seq(4,j=>seq(N,i=>{
    const a=i/N*2*PI
    const r=(r0+(r1-r0)*j/3+.041*Math.sin(PI*j/3))*(i%3?.961:1)
    p.push(r*Math.sin(a),h*j/3,r*Math.cos(a))
    const value=(i%3?.775:1)*(j===0?.87:j===3?.73:1)
    channels.push(value,value,value)
    const k=j*N+i,l=j*N+(i+1)%N
    if(j) idx.push(k-N,l-N,k,l-N,l,k)
  }))
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(channels,3))
  g.setIndex(idx);g.computeVertexNormals()
  return g
}

function ornament(b){
  // Group the state names on a single canvas per side of each frieze.
  const states='Delaware|Pennsylvania|New Jersey|Georgia|Connecticut|Massachusetts|Maryland|South Carolina|New Hampshire|Virginia|New York|North Carolina|Rhode Island|Vermont|Kentucky|Tennessee|Ohio|Louisiana|Indiana|Mississippi|Illinois|Alabama|Maine|Missouri|Arkansas|Michigan|Florida|Texas|Iowa|Wisconsin|California|Minnesota|Oregon|Kansas|West Virginia|Nevada|Nebraska|Colorado|North Dakota|South Dakota|Montana|Washington|Idaho|Wyoming|Utah|Oklahoma|New Mexico|Arizona'.split('|')
  let frieze=0,attic=24
  function facade(cx,cz,yaw,width,depth,n,m){
    const u=Math.cos(yaw),v=Math.sin(yaw)
    function point(i,h,j){return [cx+u*i+v*j,h,cz-v*i+u*j]}
    function nameband(count,h,offset,y,thick){
      const w=width-2*offset
      const mat=canvas(2048,96,(c,W,H)=>{
        c.fillStyle='#ded7c8'; c.fillRect(0,0,W,H)
        c.textAlign='center'; c.textBaseline='middle';c.font='28px Georgia,serif'
        seq(count,i=>{
          const name=states[y<24?frieze++:attic++%48].toUpperCase(),step=W/count
          c.fillStyle='#fff6df'; c.fillText(name,(i+.5)*step,H/2+2,step*.7)
          c.fillStyle='#796f62'; c.fillText(name,(i+.5)*step,H/2,step*.7)
        })
      })
      panel(b,mat,...point(0,y,thick),w,h,yaw)
    }
    nameband(n,1.42,.26,22.66,.03)
    nameband(m,1.25,(width-depth)/2+.04,26.56,-(width>50?5.36:5.24))
    const torus=new T.TorusGeometry(.56,.106,5,16)
    seq(n+1,i=>{
      let p=(i/n-.5)*(width-.96)
      b.mesh(torus,shadow,...point(p,22.65,.13),yaw)
      for(const dir of [-1,1])b.box(...point(p+dir*.16,22.02,.14),.12,.38,.15,trim,yaw,0,dir*.38)
    })
    seq(2*m+1,i=>b.box(...point((i/(m*2)-.5)*(width-.24),23.75,.26),.36,.45,.37,stone,yaw))
    seq(m,i=>{
      const p=((i+.5)/m-.5)*depth, dist=width>50?-5.29:-5.17
      b.ball(...point(p,28.51,dist),.3,.45,.24,trim,8,yaw)
      for(const dir of [-1,1])b.box(...point(p+dir*.62,28.58,dist),1.15,.24,.29,stone,yaw,0,dir*.18)
    })
  }
  sides(s=>{
    facade(-18.5*s,0,-s*PI/2,58.33,47.55,11,15)
    facade(0,29.165*s,s<0?PI:0,37,26.5,7,9)
    // Classroom-size stone courses, and the two landing handrails.
    seq(5,i=>{
      b.box(28.52,(i+1)*.72,s*29.47,.032,.017,19.23,'#9f8e81')
      b.box(0,(i+1)*.72,s*39.163,56.3,.017,.022,'#9f8e81')
    })
    seq(14,i=>{
      const x=19.54+i*1.43,y=x<24.65?F-(x-18.62)*2.44/6.03:x<29.65?4.27:4.27-(x-29.65)*4.15/10.95
      b.cyl(x,y+.43,s*11.62,.036,.036,1.09,bronze,8)
    })
    const rail=[[18.54,F],[24.65,4.27],[29.65,4.27],[40.61,.12]]
    seq(3,i=>b.beam(rail[i][0],rail[i][1]+1,s*11.62,rail[i+1][0],rail[i+1][1]+1,s*11.62,.046,bronze))
    seq(15,i=>b.box(12.523,F+1.1*i+1,s*16.26,.05,.017,13.98,shadow))
  })
  const rings=new T.TorusGeometry(1,.009,3,28)
  // Use one shared ring per height for every shaft.
  const drums=Array.from({length:10},(_,i)=>{
    const t=(i+1)/11,r=1.13-.21*t+.041*Math.sin(PI*t)
    return rings.clone().scale(r,r,1)
  })
  sides(s=>{
    seq(12,i=>drums.forEach((g,j)=>b.mesh(g,shadow,s*16.94,F+12.45*(j+1)/11,(i-5.5)*5.014,0,PI/2)))
    seq(6,i=>drums.forEach((g,j)=>b.mesh(g,shadow,(i-2.5)*4.84,F+12.45*(j+1)/11,s*27.577,0,PI/2)))
  })
  const king=canvas(640,140,(c,w,h)=>{
    c.fillStyle='#d6bfb2';c.fillRect(0,0,w,h)
    c.textAlign='center';c.font='28px Georgia,serif';c.fillStyle='#675f54'
    ;['I HAVE A DREAM','MARTIN LUTHER KING, JR.','AUGUST 28, 1963'].forEach((s,i)=>c.fillText(s,w/2,40+40*i))
  })
  panel(b,king,27.2,4.279,0,2.1,.55,PI/2,-PI/2)
}

function inscribed(lines,body,limit){
  if(body){
    let str=''
    for(const word of body.toUpperCase().split(' ')){
      if(str.length+word.length>limit){lines.push(str);str=''}
      str+=(str?' ':'')+word
    }
    if(str)lines.push(str)
  }
  const short=lines.length<10
  return canvas(short?1280:2048,short?690:1280,(c,w,h)=>{
    c.fillStyle='#d7c7ae'; c.fillRect(0,0,w,h)
    c.textAlign='center'; c.textBaseline='middle'
    const step=(h-68)/lines.length
    c.font=Math.floor(Math.min(step*.8, w/(short?20:limit*.63)))+'px Georgia,serif'
    lines.forEach((line,i)=>{
      c.fillStyle='#f8ebd8';c.fillText(line,w/2,35+step*(i+.5)+1,w-42)
      c.fillStyle='#453a2a';c.fillText(line,w/2,34+step*(i+.5),w-42)
    })
  })
}

function chamber(b){
  const marble='#dfd1c0'
  b.box(0,F+.011,0,37.3,.022,58.98,marble)
  // Soft pool of contact shading around the plinth.
  const shade=canvas(160,160,(c,W,H)=>{
    const g=c.createRadialGradient(80,80,0,80,80,80)
    g.addColorStop(0,'#3f3024e0');g.addColorStop(.62,'#3f302465');g.addColorStop(1,'#3f302400')
    c.fillStyle=g;c.fillRect(0,0,W,H)
  })
  shade.transparent=true;shade.depthWrite=false
  const square=new T.PlaneGeometry(1,1)
  b.mesh(square.clone().scale(12,14,1),shade,-5.75,F+.03,0,0,-PI/2)
  // Joint lines on the Tennessee stone floor and west wall.
  seq(33,i=>b.box(0,F+.023,(i-16)*1.8,37.3,.002,.018,shadow))
  seq(21,i=>b.box((i-10)*1.8,F+.023,0,.018,.002,58.9,shadow))
  seq(17,i=>b.box(-11.276,F+1.01*(i+1),0,.028,.014,18.8,shadow))
  // Coffered roof, translucent panels held in a grid of bronze beams.
  const light=new T.MeshStandardMaterial({color:'#eee3ce',emissive:'#ffddb0',emissiveIntensity:.48})
  b.box(0,F+18.1,0,23,.2,44.52,light)
  seq(9,i=>b.box((i-4)*2.58,F+17.8,0,.25,.43,44.51,bronze))
  seq(17,i=>b.box(0,F+17.8,(i-8)*2.66,22.8,.43,.3,bronze))
  const shaft=flutes(24,.84,.66,13.87)
  sides(s=>{
    seq(4,i=>{
      const x=(i-1.5)*4.18,z=10*s
      b.box(x,F+.22,z,2,.44,2,marble)
      b.cyl(x,F+.54,z,.84,1,.27,trim,32)
      b.mesh(shaft,carvedStone,x,F+.66,z)
      b.cyl(x,F+14.58,z,.96,.7,.34,marble,24)
      sides(k=>b.cyl(x+k*.73,F+14.83,z,.34,.34,1.51,marble,16,0,PI/2))
      b.box(x,F+15.19,z,2.26,.26,1.85,trim)
      b.wall(x,z,1.66,1.66,F,F+15)
    })
    b.box(0,F+16.43,s*10,22.86,2.3,2,wall)
    b.box(0,F+15.61,s*10,22.86,.18,2.14,trim)
    b.box(0,F+17.51,s*10,22.86,.26,2.25,trim)
    b.box(0,F+1.2,21.99*s,19.7,2.4,.53,marble)
    b.box(0,F+2.4,21.97*s,19.7,.17,.67,trim)
    b.wall(0,22*s,19.7,.56,F,F+3)
    seq(14,i=>b.box(0,F+1.15*(i+1),22.249*s,19.5,.016,.045,shadow))
    ;[-1,1].forEach(k=>{
      b.box(k*8.4,F+7.6,s*22,1,10.35,.6,marble)
      b.box(k*8.4,F+12.62,s*22,1.56,.44,1,trim)
      seq(5,j=>b.cyl(k*8.4+.135*(j-2),F+6.66,s*21.66,.068,.068,7,stone,8))
      b.mesh(new T.TorusGeometry(.43,.11,5,20),shadow,k*8.4,F+11.2,s*21.68)
      b.box(-11,F+11.5,k*6.19,.75,13,1.1,marble)
      b.box(-10.86,F+5,k*6.19,1.06,.47,1.56,trim)
    })
    b.box(0,F+13.13,s*22,19.53,.47,.55,marble)
    const yaw=s<0?0:PI
    const img=colorMap(new T.TextureLoader().load('./assets/lincoln-'+(s<0?'unity':'emancipation')+'.webp'))
    panel(b,img,0,F+15.39,s*22.16,18.29,3.66,yaw)
    panel(b,inscribed([],s<0?inaugural:gettysburg,s<0?93:64),0,F+7.56,s*22.13,15.42,9.8,yaw)
  })
  const epitaph=inscribed(['IN THIS TEMPLE','AS IN THE HEARTS OF THE PEOPLE','FOR WHOM HE SAVED THE UNION','THE MEMORY OF ABRAHAM LINCOLN','IS ENSHRINED FOREVER'])
  panel(b,epitaph,-11.234,F+12.29,0,10.55,4.04,PI/2)
  // Pedestal, plinth, statuary group.
  b.box(-5.75,F+.18,0,8.1,.36,9,rose)
  b.box(-5.75,F+.47,0,6.62,.24,6.54,pink)
  b.box(-5.75,F+1.71,0,5.18,2.33,4.88,'#c69f8b')
  b.box(-5.75,F+2.95,0,5.43,.19,5.24,pink)
  b.box(-5.75,F+3.29,0,5.5,.49,5.96,stone)
  b.wall(-5.75,0,8.1,9,F,F+9)
  statue(b,-5.75,F+3.535,0)
  lift(b,9.56,F,19.5,-PI/2,'UNDERCROFT')
}

const gettysburg = "Four score and seven years ago our fathers brought forth on this continent, a new nation conceived in liberty, and dedicated to the proposition that all men are created equal. Now we are engaged in a great civil war, testing whether that nation or any nation so conceived and so dedicated, can long endure. We are met on a great battlefield of that war. We have come to dedicate a portion of that field as a final resting place for those who here gave their lives, that that nation might live. It is altogether fitting and proper that we should do this. But, in a larger sense, we can not dedicate \u00b7 we can not consecrate \u00b7 we can not hallow, this ground. The brave men living and dead who struggled here, have consecrated it far above our poor power to add or detract. The world will little note, nor long remember what we say here but it can never forget what they did here. It is for us the living rather to be dedicated here to the unfinished work which they who fought here have thus far so nobly advanced. It is rather for us to be here dedicated to the great task remaining before us \u00b7 that from these honored dead we take increased devotion to that cause for which they gave the last full measure of devotion \u00b7 that we here highly resolve that these dead shall not have died in vain \u00b7 that this nation under God shall have a new birth of freedom \u00b7 and that government of the people by the people for the people shall not perish from the earth."

const inaugural = "Fellow countrymen: at this second appearing to take the oath of the presidential office there is less occasion for an extended address than there was at the first. Then a statement somewhat in detail of a course to be pursued seemed fitting and proper. Now, at the expiration of four years during which public declarations have been constantly called forth on every point and phase of the great contest which still absorbs the attention and engrosses the energies of the nation little that is new could be presented. The progress of our arms, upon which all else chiefly depends is as well known to the public as to myself and it is I trust reasonably satisfactory and encouraging to all. With high hope for the future no prediction in regard to it is ventured. On the occasion corresponding to this four years ago all thoughts were anxiously directed to an impending civil war. All dreaded it \u00b7 all sought to avert it. While the inaugural address was being delivered from this place devoted altogether to saving the Union without war insurgent agents were in the city seeking to destroy it without war \u00b7 seeking to dissolve the Union and divide effects by negotiation. Both parties deprecated war but one of them would make war rather than let the nation survive, and the other would accept war rather than let it perish. And the war came. One eighth of the whole population were colored slaves not distributed generally over the union but localized in the southern part of it. These slaves constituted a peculiar and powerful interest. All knew that this interest was somehow the cause of the war. To strengthen perpetuate and extend this interest was the object for which the insurgents would rend the Union even by war while the government claimed no right to do more than to restrict the territorial enlargement of it. Neither party expected for the war the magnitude or the duration which it has already attained. Neither anticipated that the cause of the conflict might cease with or even before the conflict itself should cease. Each looked for an easier triumph and a result less fundamental and astounding. Both read the same Bible and pray to the same God and each invokes His aid against the other. It may seem strange that any men should dare to ask a just God's assistance in wringing their bread from the sweat of other men's faces but let us judge not that we be not judged. The prayers of both could not be answered \u00b7 that of neither has been answered fully. The Almighty has His own purposes. 'Woe unto the world because of offenses for it must needs be that offenses come but woe to that man by whom the offense cometh.' If we shall suppose that American slavery is one of those offenses which in the providence of God must needs come but which having continued through His appointed time He now wills to remove and that He gives to both North and South this terrible war as the woe due to those by whom the offense came shall we discern therein any departure from those divine attributes which the believers in a living God always ascribe to Him. Fondly do we hope \u00b7 fervently do we pray \u00b7 that this mighty scourge of war may speedily pass away. Yet, if God wills that it continue until all the wealth piled by the bondsman's two hundred and fifty years of unrequited toil shall be sunk and until every drop of blood drawn with the lash shall be paid by another drawn with the sword as was said three thousand years ago so still it must be said 'the judgments of the Lord are true and righteous altogether.' With malice toward none with charity for all with firmness in the right as God gives us to see the right let us strive on to finish the work we are in to bind up the nation's wounds, to care for him who shall have borne the battle and for his widow and his orphan \u00b7 to do all which may achieve and cherish a just and lasting peace among ourselves and with all nations."

// A reduced, reoriented Smithsonian life cast (NPG.71.26) supplies the
// features. The binary contains one count, quantized positions and indices.
let faceData
function face(b,x,y,z,size=1,ry=0){
  faceData??=fetch('./assets/lincoln-mask.bin').then(r=>{
    if(!r.ok)throw Error('Missing Lincoln cast')
    return r.arrayBuffer()
  })
  const portrait=new T.Mesh(new T.BufferGeometry(),litMarble())
  portrait.castShadow=true;portrait.receiveShadow=true
  portrait.position.set(x,y,z); portrait.scale.setScalar(size*.00371); portrait.rotation.y=ry
  portrait.visible=false
  b.root.add(portrait)
  faceData.then(data=>{
    const count=new Uint16Array(data,0,1)[0]
    const p=new Int16Array(data,2,count*3)
    const g=portrait.geometry
    g.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from(p,i=>i/160),3))
    g.setIndex(new T.BufferAttribute(new Uint16Array(data,2+count*6),1))
    g.computeVertexNormals();carvedLight(g);g.computeBoundingSphere()
    portrait.visible=true
  }).catch(err=>console.warn('Unable to load Lincoln cast',err))
}

// Sculpt bespoke folded fabric and the asymmetric pose as swept oval profiles.
// All profiles share one indexed geometry, with varying radii and longitudinal folds.
function litMarble(){
  return new T.MeshStandardMaterial({roughness:.84,vertexColors:true,color:'#fffaef',emissive:'#291e15'})
}
// Low-cost baked relief in the shadowed chamber. Estimate concavity from
// adjacent face normals, then model the east portal and filtered skylight.
function carvedLight(g){
  const p=g.attributes.position,n=g.attributes.normal,j=g.index.array
  const na=n.array,v=p.array,brightness=new Float32Array(p.count*3)
  const bent=new Float32Array(p.count),nn=new Float32Array(p.count)
  for(let k=0;k<j.length;k+=3){
    for(let h=0;h<3;h++){
      const a=j[k+h],i=a*3,l=j[k+(h+1)%3]*3
      let dx=v[l]-v[i],dy=v[l+1]-v[i+1],dz=v[l+2]-v[i+2]
      const d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1
      bent[a]+=Math.max(0,(dx*na[i]+dy*na[i+1]+dz*na[i+2])/d)
      nn[a]++
    }
  }
  for(let a=0;a<p.count;a++){
    const k=a*3,x=na[k],y=na[k+1],z=na[k+2]
    const incidence=.44*x+.79*y-.43*z
    const ao=1-Math.min(.6,bent[a]/Math.max(1,nn[a])*2.8)
    const shade=ao*(.42+.14*x+.16*y+.81*Math.max(0,incidence))
    brightness[k]=shade;brightness[k+1]=shade;brightness[k+2]=shade*1.026
  }
  g.setAttribute('color',new T.BufferAttribute(brightness,3))
}
function carving(b,x,y,z){
  const xyz=[],idx=[]
  function sweep(path,fold=0,axis=[0,0,1],n=14,steps=path.length*3){
    const center=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)),false,'catmullrom',.42)
    const radius=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(p[3],p[4]??p[3],0)),false,'catmullrom',.4)
    const ref=new T.Vector3(...axis)
    seq(steps+1,j=>{
      const t=j/steps,a=center.getTangent(t),p=center.getPoint(t),r=radius.getPoint(t)
      const u=new T.Vector3().crossVectors(ref,a).normalize()
      const v=new T.Vector3().crossVectors(a,u)
      const start=xyz.length/3
      seq(n,i=>{
        const theta=i*PI*2/n
        const drape=1+fold*(Math.sin(6*theta+t*2.4)+.48*Math.sin(theta*4-t*2.1)+.24*Math.sin(13*t+theta))
        const q=p.clone().addScaledVector(u,Math.cos(theta)*r.x*drape).addScaledVector(v,Math.sin(theta)*r.y*drape)
        xyz.push(q.x,q.y,q.z)
        const k=start+i,l=start+(i+1)%n
        if(j)idx.push(k-n,l-n,k,k,l-n,l)
      })
    })
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(idx);g.computeVertexNormals()
    carvedLight(g)
    b.mesh(g,litMarble(),x,y,z)
  }
  return {sweep,finish}
}

function statue(b,x,y,z){
  const white='#f1ece1', light='#e9e3d7', dark='#d8d1c4'
  const box=(X,Y,Z,...args)=>b.box(X+x,Y+y,Z+z,...args)
  const ball=(X,Y,Z,...args)=>b.ball(X+x,Y+y,Z+z,...args)
  const cyl=(X,Y,Z,...args)=>b.cyl(X+x,Y+y,Z+z,...args)
  const cloth=carving(b,x,y,z)
  const {sweep}=cloth
  // Back, feet, and cushion. Left and right bundles of bound fasces.
  box(-1.97,1.89,0,.77,3.78,4.54,light)
  box(-.72,1.04,0,2.79,2.08,4.48,dark)

  box(-.71,2.14,0,2.84,.22,4.4,light)
  box(1.27,.102,0,2.54,.204,3.41,white)
  box(1.27,.216,0,2.48,.07,3.34,light)
  sides(s=>{
    box(-.13,1.85,s*2.14,3.99,3.7,.69,light)
    box(-.13,3.76,s*2.14,4.05,.15,.72,trim)
    seq(11,i=>{
      const a=(i/10-.5)*PI
      cyl(1.83+Math.cos(a)*.301,1.89,s*2.14+Math.sin(a)*.301,.055,.055,3.78,white,8)
    })
    for(const h of [.34,1.91,3.48]){
      cyl(1.83,h,s*2.14,.364,.364,.31,light,18)
      sides(k=>cyl(1.83,h+k*.138,s*2.14,.375,.375,.024,dark,18))
    }
    seq(2,j=>{
      const thread=[]
      seq(12,i=>thread.push([1.83+.36*Math.sin(PI*i/11),.49+j*1.56+i*.114,s*2.14+.36*Math.cos(PI*i/11),.022]))
      sweep(thread,0,[1,0,0],6,19)
    })
    sweep([[-2.05,.01,2.55*s,.11,.31],[-1.89,.63,2.54*s,.33,.41],[-1.8,1.48,2.32*s,.43,.41],[-1.47,2.76,2.32*s,.45,.34],[-1.32,3.63,1.96*s,.38,.46],[-1.28,3.84,1.35*s,.47,.51],[-1.21,3.89,.71*s,.25,.53]],.21,[1,0,0],28)
  })
  // Waist, coat, cravat and lapels.
  sweep([[-.71,2.16,0,.19,.62],[-.72,2.45,0,.83,1.19],[-.86,2.84,0,.78,1.07],[-.94,3.28,0,.76,1.02],[-.99,3.87,0,.77,1.21],[-1.02,4.13,0,.62,1.14],[-1.04,4.29,0,.43,.48],[-.99,4.51,0,.28,.36],[-1.035,4.67,0,.191,.21],[-1.068,4.968,0,.082,.11]],.045,[0,0,1],36)
  sweep([[.005,2.73,0,.09,.37],[-.06,2.99,0,.098,.43],[-.133,3.53,0,.14,.37],[-.28,4.05,0,.15,.44],[-.57,4.39,0,.07,.3]],.1)
  seq(4,i=>ball(.09-.042*i,2.95+.18*i,0,.044,.054,.052,dark,9))
  seq(3,i=>sweep([[-.012,2.812+i*.105,-.39,.012],[.124-i*.031,2.767+i*.114,-.097,.039],[.141-i*.048,2.798+i*.114,.188,.023],[.064-i*.031,2.86+i*.123,.348,.008]],.05,[0,1,0],10))

  ball(-.56,4.38,0,.152,.109,.117,white)
  sides(s=>{
    sweep([[-.05,3.02,.33*s,.024,.02],[-.063,3.4,.32*s,.059,.11],[-.098,3.69,.45*s,.078,.21],[-.24,3.98,.57*s,.086,.244],[-.36,4.06,.56*s,.074,.11],[-.46,4.23,.46*s,.074,.12],[-.68,4.38,.33*s,.083,.05]],.072)
    ball(-.59,4.395,.2*s,.121,.107,.18,white,10,0,-s*.2)
    ball(-.37,3.22,.72*s,.061,.076,.059,light,8)
    sweep([[.056,2.817,.358*s,.014],[.063,3.28,.31*s,.041],[.086,3.48,.218*s,.037],[-.037,3.81,.334*s,.051],[-.171,4.07,.32*s,.042],[-.413,4.36,.236*s,.037]],.022)
    sweep([[-.569,4.385,.03*s,.051],[-.445,4.335,.107*s,.109,.087],[-.359,4.389,.28*s,.092,.118],[-.379,4.442,.312*s,.019]],.137,[0,1,0],14)

    // Coat-tails spreading over the edge of the chair.
    sweep([[-.54,2.76,.87*s,.3,.21],[.23,2.56,1.17*s,.38,.16],[.72,2.34,1.31*s,.28,.19],[1,1.97,1.32*s,.19,.29],[1.13,1.64,1.46*s,.13,.3],[1.13,1.53,1.49*s,.035,.23]],.15,[0,0,1],22)
    // The legs are deliberately staggered as in the seated sculpture.
    const foot=s>0?1.51:1.01,knee=s>0?1.23:1.12
    sweep([[-.85,2.47,.45*s,.4,.53],[-.02,2.54,.59*s,.46,.57],[.57,2.59,.75*s,.41,.51],[knee,2.55,.85*s,.365,.38],[knee+.16,2.4,.85*s,.16,.21],[knee+.19,2.36,.86*s,.005,.008]],.073,[0,0,1],24)
    sweep([[foot,.445,.61*s,.13,.17],[foot,.639,.61*s,.24,.29],[foot+.01,.73,.61*s,.296,.307],[foot,1,.634*s,.249,.306],[(foot+knee)/2,1.72,.745*s,.329,.357],[knee,2.39,.852*s,.36,.39],[knee-.04,2.67,.823*s,.287,.31],[knee-.075,2.84,.81*s,.003,.003]],.089,[0,0,1],30)
    sweep([[foot-.24,.489,.61*s,.01,.024],[foot-.19,.495,.61*s,.219,.24],[foot+.01,.554,.613*s,.24,.244],[foot+.324,.459,.62*s,.166,.267],[foot+.61,.422,.64*s,.152,.237],[foot+.74,.411,.66*s,.087,.178],[foot+.756,.394,.66*s,.002,.007]],.018)
    ball(foot+.247,.302,.617*s,.52,.072,.262,light)
    // Jacket sleeves. The right hand opens, the left curls over the chair.
    sweep([[-1,3.71,.55*s,.33,.42],[-.88,3.844,.99*s,.42,.386],[-.66,3.73,1.29*s,.344,.358],[-.31,3.57,1.63*s,.32,.351],[.07,3.61,1.84*s,.29,.319],[.37,3.69,1.94*s,.27,.276],[.63,3.79,1.97*s,.236,.25],[.87,3.865,1.993*s,.262,.277],[.91,3.88,2*s,.01,.02]],.108,[0,1,0],28)
    sweep([[.858,3.878,2*s,.2],[.982,3.91,2*s,.255],[1.046,3.928,2*s,.223],[1.065,3.932,2*s,.03]],.035)
    sweep([[.971,3.916,2*s,.143,.151],[1.257,3.95,2.032*s,.144,.179],[1.57,4,2.057*s,.143,.226],[1.836,3.99,2.069*s,.138,.238],[1.976,3.928,2.074*s,.048,.13]],.034)
    seq(4,i=>{
      const hz=(1.89+.12*i)*s,a=1.951-.023*i,finger=s>0?.273:.41
      sweep([[a-.21,4.006,hz,.081],[a+.015,3.99,hz,.095],[a+.165,3.9,hz+.017*s,.085],[a+.23,3.755,hz+.035*s,.072],[a+(s>0?.16:.28),3.736-finger*.49+Math.abs(i-1.4)*.053,hz+.039*s,.059],[a+(s>0?.055:.294),3.677-finger*.43+Math.abs(i-1.4)*.049,hz+.049*s,.001]],0,[0,0,1],10,14)
    })
    sweep([[1.508,3.945,1.907*s,.107],[1.726,3.899,1.794*s,.097],[1.883,3.842,1.684*s,.084],[2,3.806,1.66*s,.048],[2.052,3.79,1.661*s,.001]],0,[0,0,1],10,10)
  })
  // The 1865 cast preserves the contours of Lincoln's face. Additional
  // sculpture supplies swept hair, the neck and opened eyes.
  const hx=-.883,hy=5.18
  face(b,x+hx,y+hy,z)
  ball(hx-.27,hy+.054,0,.314,.387,.303,white,20)
  ball(hx-.222,hy+.255,0,.325,.235,.31,white,16)
  sides(s=>{
    ball(hx+.176,hy-.102,.127*s,.037,.023,.056,light,12)
    ball(hx+.212,hy-.104,.127*s,.004,.008,.009,shadow,8)
    sweep([[hx+.197,hy-.106,.063*s,.013],[hx+.209,hy-.084,.1*s,.013],[hx+.211,hy-.082,.136*s,.012],[hx+.196,hy-.092,.167*s,.012],[hx+.182,hy-.106,.195*s,.009]],.01,[0,1,0],8)
    sweep([[hx+.195,hy-.102,.065*s,.006],[hx+.207,hy-.119,.118*s,.009],[hx+.195,hy-.116,.164*s,.012],[hx+.174,hy-.111,.193*s,.006]],0,[0,1,0],8)

    seq(5,i=>{
      const a=i/4
      sweep([[hx-.38+.49*a,hy+.35,.076*s,.055],[hx-.447+.583*a,hy+.313+.066*a,.214*s,.106],[hx-.403+.522*a,hy+.165+.085*a,.305*s,.084],[hx-.443+.436*a,hy+.039+.082*a,.327*s,.056],[hx-.406+.361*a,hy-.073+.056*a,.316*s,.006]],.11,[0,0,1],10,12)
    })
  })
  seq(6,i=>{
    const h=.032*i
    sweep([[hx+.199-h,hy+.214,-.17,.011],[hx+.207-h,hy+.331,-.13,.079],[hx+.178-h,hy+.408,.019,.088],[hx+.058-h,hy+.453,.107,.066],[hx-.14-h,hy+.449,.23,.003]],.177,[1,0,0],10,11)
  })
  seq(4,i=>sweep([[hx+.231,hy+.227+.019*i,-.16,.007],[hx+.268,hy+.273+.025*i,-.083,.035],[hx+.218,hy+.338+.016*i,.021,.037],[hx+.197,hy+.337+.013*i,.11,.025],[hx+.094,hy+.328+.012*i,.148,.013]],.18,[0,1,0],8))
  cloth.finish()
}

function lift(b,x,y,z,ry,title){
  function face(w,h,d,u,v,t,c){b.box(x+Math.cos(ry)*u+Math.sin(ry)*t,y+v,z-Math.sin(ry)*u+Math.cos(ry)*t,w,h,d,c,ry)}
  face(2.2,2.81,.15,0,1.41,0,steel)
  sides(s=>face(.85,2.35,.13,.431*s,1.18,.085,'#91856c'))
  face(.11,.28,.08,1,1,.143,bronze)
  face(.05,.05,.04,1,1,.21,b.lit)
  b.label(title,x+Math.sin(ry)*.151,y+2.59,z+Math.cos(ry)*.151,1.81,.21,ry,trim)
}

const panels=[
  ['1861','A divided nation','As the Civil War began, President Lincoln sought to keep the United States together. His Emancipation Proclamation took effect on January 1, 1863.',1],
  ['1914','Building on new land','Workers drove supports down through reclaimed land near the Potomac. A grid of concrete piers carried the marble structure above.',4],
  ['1916','A temple for a republic','Henry Bacon chose the form of a Greek temple. Each of the 36 outer columns recalls a state in the Union when Lincoln died.',3],
  ['1922','Carving Lincoln','Daniel Chester French modeled a seated figure. The Piccirilli brothers carved it in Georgia marble. The cast here records Lincoln’s face in 1865.',2],
  ['1939','A concert on the steps','After the Daughters of the American Revolution barred Black contralto Marian Anderson from Constitution Hall, she sang on these steps on Easter Sunday.',null],
  ['1963','The March on Washington','On August 28, marchers gathered here to demand jobs and freedom. From these steps, Martin Luther King Jr. delivered his “I Have a Dream” speech.',0]
]
function museum(b){
  const concrete='#9b8b7a',ink='#232426',wood='#936338'
  const floorMat=canvas(512,768,(c,w,h)=>{
    c.fillStyle='#8d7b6b';c.fillRect(0,0,w,h)
    for(let i=0;i<4;i++)for(let j=0;j<7;j++){
      const x=i*128+80,y=j*112+64
      const sun=c.createRadialGradient(x,y,1,x,y,80)
      sun.addColorStop(0,'#fddda982');sun.addColorStop(1,'#fddda900')
      c.fillStyle=sun;c.fillRect(x-80,y-80,160,160)
    }
  })
  floorMat.roughness=.47
  const glass=new T.MeshStandardMaterial({color:'#a9d2ed',transparent:true,opacity:.128,depthWrite:false,roughness:.12,metalness:.06,side:T.DoubleSide})
  const screens=[]
  const atlas=new Image()
  atlas.src='./assets/lincoln-gallery.webp'
  function image(c,i,x,y,w,h){
    if(!atlas.naturalWidth||i==null)return
    c.drawImage(atlas,i*640,0,640,640,x,y,w,h)
  }
  function exhibit(i){
    const [year,title,body,photo]=panels[i]
    const mat=canvas(640,768,(c,w,h)=>{
      function draw(){
        const grad=c.createLinearGradient(0,0,0,h)
        grad.addColorStop(0,'#276287');grad.addColorStop(1,'#14202e')
        c.fillStyle=grad;c.fillRect(0,0,w,h)
        c.fillStyle='#f2d199';c.font='bold 35px Georgia,serif';c.fillText(year,42,67)
        c.fillStyle='#fff9e7';c.font='44px Georgia,serif';c.fillText(title,42,133,558)
        c.fillStyle='#c2e8ff';c.font='26px Arial,sans-serif'
        let line='',n=0
        for(const word of body.split(' ')){
          if(c.measureText(line+word).width>555){c.fillText(line,42,195+35*n++);line=''}
          line+=word+' '
        }
        c.fillText(line,42,195+35*n)
        c.fillStyle='#141f2a';c.fillRect(0,384,640,384)
        if(photo!=null)image(c,photo,128,384,384,384)
        else{
          c.fillStyle='#99b8ce';c.lineWidth=2;c.strokeStyle='#bb9a72'
          seq(5,j=>{c.beginPath();c.moveTo(0,510+j*27);c.lineTo(640,510+j*27);c.stroke()})
          for(const [x,y] of [[80,617],[150,591],[226,577],[363,575],[440,532],[510,512]]){
            c.beginPath();c.ellipse(x,y,19,13,-.5,0,PI*2);c.fill();c.fillRect(x+16,y-75,4,75)
          }
          c.font='italic 33px Georgia,serif';c.fillText('Marian Anderson    ·    April 9',88,710)
        }
      }
      draw();screens.push(draw)
    })
    return new T.MeshBasicMaterial({map:mat.map})
  }
  // The projection cycles only while in view, without an idle animation timer.
  const video=canvas(896,480,()=>{})
  const movie=new T.Mesh(new T.PlaneGeometry(5.75,3.08),new T.MeshBasicMaterial({map:video.map}))
  movie.position.set(17.637,2.31,0);movie.rotation.y=-PI/2
  let frame=-1
  movie.onBeforeRender=()=>{
    const tick=Math.floor(performance.now()/5000)%6
    if(frame===tick)return
    frame=tick
    const c=video.map.image.getContext('2d')
    c.fillStyle='#101d2b';c.fillRect(0,0,896,480)
    c.fillStyle='#f4ce87';c.font='78px Georgia,serif';c.fillText(panels[tick][0],39,164)
    c.fillStyle='#faf5e9';c.font='37px Georgia,serif';c.fillText(panels[tick][1],39,225,375)
    c.fillStyle='#afccdb';c.font='17px Arial';c.fillText('LINCOLN MEMORIAL    /    ARCHIVE',40,323)
    image(c,panels[tick][3]??2,424,4,470,470)
    seq(6,i=>{c.fillStyle=i===tick?'#f1cc8c':'#57718a';c.fillRect(39+51*i,365,43,4)})
    video.map.needsUpdate=true
  }
  b.root.add(movie)
  const photoMats=[]
  function divider(x,z,w,d,h=3.8,c=concrete){
    b.box(x,U+h/2,z,w,h,d,c)
    b.wall(x,z,w,d,U-.1,U+h)
  }
  b.box(12,.165,0,32,.018,49,floorMat)
  sides(s=>{
    divider(13,s*24.5,30,.31)
    divider(23.13,s*12.5,9.96,.58)
    divider(22.58,s*20.96,10.65,.26)
    divider(27.46,s*22.8,.53,3.35)
    // Ceiling slats in the entrance passages.
    seq(56,i=>b.box(12.52+.277*i,3.66,s*16.81,.136,.22,6.93,wood))
    seq(4,i=>b.box(14.35+i*3.69,3.545,s*16.82,.15,.059,1.26,b.lit))
    b.box(22.62,3.21,s*12.85,9.33,.09,.055,b.lit)
    seq(2,i=>divider(19+i*6,s*13.41,1.66,1.7,3.67))
  })
  divider(18.17,0,.53,25)
  b.box(17.82,2.32,0,.29,3.33,5.97,ink)
  b.label('THE MEMORIAL IN TIME',17.70,4.03,0,4.62,.28,-PI/2,trim)
  b.box(12.46,4.16,0,10,.32,25,ink)
  seq(77,i=>b.box(12.03,3.925,-12.2+i*.32,10.02,.22,.122,wood))
  for(const x of [7.22,16.75])b.box(x,3.83,0,.1,.052,24.7,b.lit)
  seq(6,i=>{
    const z=(i<3?-1:1)*(5.3+3.02*(i%3))
    const mat=exhibit(i)
    photoMats.push(mat)
    b.box(17.795,2.05,z,.23,3.15,2.71,ink)
    panel(b,mat,17.653,2.14,z,2.49,2.87,-PI/2)
    b.box(17.38,.882,z,.69,.14,2.84,ink,0,0,.084)
    b.wall(17.38,z,.69,2.84,U,1.08)
    if(i===3){
      b.box(17.24,1.02,z+.736,.39,.136,.52,shadow)
      face(b,17.22,1.34,z+.736,.515,PI)
      b.label('1865   /   LIFE CAST',17.024,1.02,z+.736,.47,.067,-PI/2,ink)
    }
    if(i===2){
      const X=17.31
      b.box(X,1.044,z,.64,.127,1.1,stone)
      b.box(X,1.238,z,.33,.26,.69,shadow)
      seq(12,j=>sides(s=>b.cyl(X+s*.277,1.237,z+(j-5.5)*.089,.02,.022,.24,stone,8)))
      b.box(X,1.401,z,.606,.1,1.06,trim)
      b.box(X,1.489,z,.437,.099,.876,stone)
    }
  })
  atlas.onload=()=>{
    screens.forEach((draw,i)=>{draw();photoMats[i].map.needsUpdate=true})
    frame=-1
  }
  // Recessed entry lobby with historical title wall and translucent gates.
  sides(s=>{
    const z=16.86*s
    for(const t of [-1,1]){
      b.box(28.1,1.63,z+t*1.884,.08,2.91,1.64,glass)
      b.box(28.07,1.63,z+t*1.06,.114,2.91,.12,steel)
      b.box(28.15,.318,z+t*1.884,.15,.298,1.74,steel)
      b.box(28.13,3.04,z+t*1.884,.17,.177,1.74,steel)
      b.wall(28.08,z+t*1.884,.125,1.72,U,3.15)
    }
    b.wall(15.58,s*13.012,4.347,.34,U,3.71)
    b.box(15.58,1.966,s*13.012,4.347,3.497,.34,'#324865')
    b.label('LINCOLN MEMORIAL',15.58,2.45,s*13.226,3.86,.364,s>0?0:PI,trim)
    b.label(s>0?'CHAMBER ELEVATOR':'THE UNDERCROFT',15.58,1.943,s*13.226,3.15,.293,s>0?0:PI,gold)
  })
  // Floor to ceiling glass overlooks the preserved foundation grid.
  b.wall(1.3,0,.13,49,U,6.3)
  b.box(1.28,3.21,0,.024,6.05,47,glass)
  seq(16,i=>b.box(1.32,3.19,(i-7.5)*3.13,.103,6.07,.047,steel))
  for(const h of [.29,1.21,3.31,6])b.box(1.31,h,0,.122,.092,47,steel)
  b.box(1.59,1.25,0,.075,.075,47,bronze)
  const form=canvas(256,768,(c,w,h)=>{
    const paint=c.createLinearGradient(0,0,0,h)
    paint.addColorStop(0,'#3c3530');paint.addColorStop(.6,'#85796a');paint.addColorStop(.925,'#d6c7a8');paint.addColorStop(1,'#a5957d')
    c.fillStyle=paint;c.fillRect(0,0,w,h)
    seq(40,i=>{
      c.fillStyle='rgba(34,30,24,'+(.08+.025*(i%4))+')';c.fillRect(0,i*19,w,i%3+1)
      c.fillStyle='#f9e4b52a';c.fillRect(0,i*19+3,w,1)
    })
    seq(2000,i=>{
      c.fillStyle=(i%2)?'#ebdbc81b':'#33261a1c'
      c.fillRect((Math.sin(i*231)*.5+.5)*w,(Math.cos(i*11)*.5+.5)*h,3+i%14,1+i%3)
    })
  })
  form.emissiveMap=form.map;form.emissive.set(0xb8ab99)
  const bed=canvas(512,1024,(c,w,h)=>{
    c.fillStyle='#37322e';c.fillRect(0,0,w,h)
    for(let i=0;i<4;i++)for(let j=0;j<10;j++){
      const x=(i+.34)*130,y=(j+.5)*103
      const sun=c.createRadialGradient(x,y,3,x,y,54)
      sun.addColorStop(0,'#fffbe7');sun.addColorStop(1,'#faebc700')
      c.fillStyle=sun;c.fillRect(x-54,y-54,108,108)
    }
  })
  b.box(-7.5,.18,0,18,.033,48,bed)
  b.box(-8,6.17,0,18,.36,47,'#665d51')
  b.box(-16.8,3.2,0,.25,6.18,47,'#2e2b29')
  const extrude=new T.Shape()
  extrude.moveTo(-2.42,0);extrude.quadraticCurveTo(0,2.09,2.42,0)
  extrude.lineTo(2.42,1.36);extrude.lineTo(-2.42,1.36)
  const arch=new T.ExtrudeGeometry(extrude,{bevelEnabled:false,depth:1.19,curveSegments:10})
  seq(4,i=>{
    let x=-.91-4.79*i
    seq(10,j=>{
      let z=(j-4.5)*4.78
      b.box(x,3.09,z,1.34,5.85,1.24,form)
      b.box(x,.38,z,1.75,.37,1.66,concrete)
      b.box(x,.589,z,1.51,.046,1.38,b.lit)
      if(j<9)b.mesh(arch,'#978977',x-.58,4.66,z+2.39,PI/2)
      if(i<3)b.mesh(arch,'#8a7f70',x-2.395,4.66,z-.59)
    })
  })
  // Seating, secondary gallery and paired banks of model amenities.
  sides(s=>{
    for(let i=0;i<3;i++)b.bench(9.61,s*(4.92+4.48*i),-PI/2)
    b.bench(11.25,s*1.75,PI/2)
    b.box(7.9,5.32,s*16.08,12.54,.19,1.52,wood)
    b.box(7.9,5.17,s*16.08,12.54,.11,.11,b.lit)
    divider(8.51,10.57*s,1.41,1.33,6.01)
    divider(8.51,5.69*s,1.41,1.33,6.01)
    for(const Z of [10.57*s,5.69*s]){
      b.box(9.218,2.3,Z,.08,4.22,.86,ink)
      b.box(9.27,2.3,Z,.022,3.88,.1,b.lit)
    }
    seq(6,i=>b.box(2.5+2.4*i,.18,11.4*s,.016,.01,22.8,'#897d70'))
    seq(9,i=>b.box(13.5,.18,s*2.45*i,26.9,.009,.017,'#897d70'))
    b.box(8.18,3.74,18.53*s,14.16,.22,.197,b.lit)
    b.box(10.57,3.25,20.5*s,6.06,.74,.26,ink)
    b.label('RESTROOMS   •   FAMILY   •   WATER',10.57,3.26,20.34*s,5.6,.33,s<0?0:PI,trim)
    divider(4.64,21*s,6.7,.24)
    divider(14.67,21*s,5.63,.24)
    for(let k=0;k<3;k++){
      const x=4.3+k*2.1
      divider(x-.95,22.77*s,.083,2.45,2.35,'#837769')
      b.box(x,.47,23.76*s,.59,.65,.68,stone)
      b.ball(x,.58,23.26*s,.353,.163,.427,trim)
      b.wall(x,23.53*s,.75,1.35,U,1.31)
    }
    divider(9.49,22.77*s,.09,2.45,2.35,'#837769')
    b.box(13.86,1.05,23.92*s,4.37,.16,.82,trim)
    b.box(13.86,1.91,24.3*s,4.13,1.27,.14,b.glass)
    sides(k=>b.ball(13.86+1.05*k,1.124,s*23.88,.49,.12,.33,shadow))
    b.wall(13.86,s*23.92,4.37,.82,U,2)
    b.box(14.69,1.05,s*20.71,.89,1.77,.55,steel)
    b.box(14.69,1.12,s*20.31,.76,.24,.59,shadow)
    b.box(14.69,1.57,s*20.38,.39,.55,.14,b.glass)
  })
  lift(b,23,U,20.77,PI,'MEMORIAL CHAMBER')
  b.box(23,1.57,-20.73,5.7,2.87,.15,'#1c3451')
  b.label('THE UNDERCROFT',23,2.13,-20.61,4.45,.56,0,trim)
  b.label('←    Foundations gallery      /      Exhibitions',23,1.24,-20.61,4.44,.26,0,trim)
  b.label('EXIT     ›',27.79,3.47,-16.92,2.18,.31,-PI/2,trim)
}
