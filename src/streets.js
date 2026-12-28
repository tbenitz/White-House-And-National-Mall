// Road centerlines, signals and hydrants use the local OSM extract. Vendor,
// kiosk and utility offsets are illustrative, sampled on the rendered surface.
import {T} from './kit.js'

const steel=0x747d7c,iron=0x273232,dark=0x202424,ivory=0xf9f3de,gold=0xe8ad3c
const side=[-1,1],pi=Math.PI
const short=s=>s.replace('Street','St').replace('Drive','Dr').replace('Avenue','Ave')
  .replace('Northwest','NW').replace('Southwest','SW')
const roadNames=/^(Madison Drive|Jefferson Drive|Constitution Avenue|Independence Avenue) /
const streetNames=/^(3rd|4th|7th|12th|14th|15th|17th|23rd) Street /

export function streets(W){
  const roads=[],cross=[],cells=new Map(),placed=[]
  for(const [name,path] of W.D.streets){
    const list=roadNames.test(name)?roads:streetNames.test(name)?cross:null
    if(!list)continue
    for(let i=1;i<path.length;i++){
      let [x,z]=path[i-1],[u,v]=path[i]
      if(list===roads&&x>u){[x,u]=[u,x];[z,v]=[v,z]}
      if(Math.min(z,v)>315||Math.max(z,v)<-325||Math.min(x,u)>1810||Math.max(x,u)<-1390)continue
      if(list===roads?u-x<Math.abs(z-v)*1.55:Math.abs(v-z)<Math.abs(u-x)*1.55)continue
      list.push({x,z,u,v,name})
    }
  }
  const free=(x,z,r)=>!W.stops.some(a=>Math.hypot(a.x-x,a.z-z)<9)
    &&!placed.some(a=>(a[0]-x)**2+(a[1]-z)**2<r*r)
    &&!W.trees.some(a=>(a[0]-x)**2+(a[1]-z)**2<4)
    &&!W.blocked(x,W.ground(x,z),z)
  function add(x,z,model,data){
    const i=Math.floor(x/128),j=Math.floor(z/128),key=i*100+j
    if(!cells.has(key))cells.set(key,{cx:i*128+64,cz:j*128+64,points:[]})
    cells.get(key).points.push([x,z,model,data])
    if(model!==utilities)placed.push([x,z])
  }
  const along=(r,x)=>r.z+(r.v-r.z)*(x-r.x)/(r.u-r.x)
  function curb(x,z,s){
    if(W.surface(x,z)<216)return
    for(let i=1;i<20;i+=.55){
      if(W.surface(x,z+s*i)<215)return z+s*i
    }
  }
  // Use the actual crossing of two named segments, including diagonal roads.
  const intersections=[]
  for(const r of roads)for(const q of cross){
    if(r.name.split(' ').at(-1)!==q.name.split(' ').at(-1))continue
    const m=(r.v-r.z)/(r.u-r.x),n=(q.u-q.x)/(q.v-q.z)
    const center=(q.x+n*(r.z-m*r.x-q.z))/(1-m*n),zc=along(r,center)
    if(center<r.x-.5||center>r.u+.5||zc<Math.min(q.z,q.v)-.5||zc>Math.max(q.z,q.v)+.5)continue
    if(Math.abs(zc)<60||intersections.some(([x,z])=>(x-center)**2+(z-zc)**2<38**2))continue
    search:for(const s of [zc>0?-1:1,zc>0?1:-1])for(const offset of [9,-9,12,-12,16,-16]){
      const x=center+offset,edge=curb(x,along(r,x),s)
      if(edge==null||Math.abs(edge-zc)>13)continue
      const z=edge+.59*s
      if(W.surface(x,z)<39||W.surface(x,z)>211||!free(x,z,14))continue
      intersections.push([center,zc])
      add(x,z,post,[short(r.name),short(q.name),s,Math.sign(offset)])
      break search
    }
  }
  // Keep concessions and information boards solely on the grass verge.
  for(const s of [-1,1]){
    const target=s===1?'Madison':'Jefferson'
    const sites=s===1?[372,548,722,1040,1259,1428,1660]:[404,571,1007,1101,1288,1450,1624]
    sites.forEach((x0,i)=>{
      for(const shift of [0,6,-7,11,-14,16,-19]){
        const x=x0+shift,r=roads.find(p=>p.name.startsWith(target)&&p.x<x&&x<p.u)
        if(!r)continue
        const edge=curb(x,along(r,x),s)
        if(edge==null)continue
        for(let inset=2.4;inset<=8.4;inset+=1.2){
          const z=edge+s*inset,margin=Math.abs(z+.0168*x)
          if(margin<79||W.surface(x,z)>87||W.surface(x,z)<38)continue
          if(!side.every(a=>side.every(k=>{
            const l=W.surface(x+a,z+k*.65)
            return l>36&&l<89
          })))continue
          if(!free(x,z,19))continue
          add(x,z,i%2?cart:kiosk,[s,i===3,x])
          return
        }
      }
    })
  }
  // Mapped hydrants already have a barrel in park.js. Fit caps and ports
  // on those same coordinates, avoiding duplicate fixtures.
  for(const [kind,x,z] of W.D.props)if(kind==='fire_hydrant'&&Math.abs(z)<420&&x>-1380&&x<2100)add(x,z,hydrant)
  // Occasional covers and drains sampled on asphalt, just inside the edge.
  const drains=[]
  for(const r of roads){
    if(r.u-r.x<42)continue
    const count=Math.ceil((r.u-r.x)/138)
    for(let i=0;i<count;i++){
      const x=r.x+(i+.5)*(r.u-r.x)/count,z=along(r,x)
      if(x< -1370||x>1790||Math.abs(z)<69||drains.some(([a,b])=>(a-x)**2+(b-z)**2<79**2))continue
      const s=z<0?1:-1,edge=curb(x,z,s)
      if(edge==null||Math.abs(edge-z)<2.5)continue
      const gutter=edge-s*.91
      if(W.surface(x,gutter)<220||Math.abs(W.ground(x,z)-W.ground(x,gutter))>.19)continue
      drains.push([x,z])
      add(x,z,utilities,[gutter-z,W.ground(x,gutter)-W.ground(x,z),Math.atan2(r.z-r.v,r.u-r.x)])
    }
  }
  for(const {cx,cz,points} of cells.values()){
    const b=W.make(cx,cz,'Streets')
    b.detail(d=>{
      for(const [x,z,model,data] of points)model(d,x-cx,W.ground(x,z)-b.base,z-cz,data)
    },135)
    b.finish()
  }
}

function utilities(d,x,y,z,[dz,dy,a]){
  d.cyl(x,y+.021,z,.354,.354,.045,dark,16)
  d.cyl(x,y+.047,z,.306,.306,.012,0x484c47,16)
  for(let i=-2;i<=2;i++)d.box(x,y+.055,z+i*.085,.51-.051*Math.abs(i),.009,.021,iron)
  d.box(x,y+dy+.018,z+dz,.77,.055,.42,dark,a)
  for(let j=-4;j<=4;j++)d.box(x+.077*j*Math.cos(a),y+dy+.047,z+dz-.077*j*Math.sin(a),.031,.02,.419,steel,a)
}

function hydrant(d,x,y,z){
  for(const h of [.13,.76,.87])d.cyl(x,y+h,z,.156,.156,.039,iron,10)
  d.cyl(x,y+1.051,z,.045,.045,.07,steel,5)
  for(const s of side){
    d.cyl(x+s*.154,y+.63,z,.065,.075,.14,0xb13227,9,0,0,pi/2)
    d.cyl(x+s*.235,y+.63,z,.075,.075,.04,steel,8,0,0,pi/2)
  }
  d.cyl(x,y+.48,z+.14,.115,.115,.107,steel,10,0,pi/2)
  d.cyl(x,y+.48,z+.205,.049,.049,.057,iron,5,0,pi/2)
}

// Reuse one small two-sided name plate texture per street.
const blades=new Map()
function streetBlade(text,w){
  if(blades.has(text))return blades.get(text)
  const canvas=document.createElement('canvas')
  canvas.width=384;canvas.height=64
  const c=canvas.getContext('2d')
  c.fillStyle='#14503b';c.fillRect(0,0,384,64)
  c.fillStyle='#f8f6f1';c.font='bold 42px Arial, sans-serif';c.textAlign='center'
  c.fillText(text,192,47,363)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const blade=[new T.PlaneGeometry(w-.06,.261),new T.MeshBasicMaterial({map})]
  blades.set(text,blade)
  return blade
}
function post(d,x,y,z,[eastWest,northSouth,s,k]){
  d.cyl(x,y+1.78,z,.039,.054,3.61,steel,7)
  d.cyl(x,y+.092,z,.123,.16,.21,iron,8)
  for(const [txt,a,h] of [[eastWest,s<0?pi:0,3.36],[northSouth,k*pi/2,3.035]]){
    const width=txt.length>12?1.94:1.42
    d.box(x,y+h,z,width,.295,.06,0x14503b,a)
    const [g,m]=streetBlade(txt,width)
    for(const v of side)d.mesh(g,m,x+Math.sin(a)*.036*v,y+h,z+Math.cos(a)*.036*v,a+(v<0?pi:0))
  }
  d.box(x,y+2.4,z+.135*s,.386,.46,.228,dark)
  d.box(x,y+2.636,z+.21*s,.419,.04,.374,iron)
  // Amber raised-hand crosswalk display and a push button on the post.
  d.box(x,y+2.371,z+.254*s,.14,.111,.017,0xef9427)
  for(let i=0;i<4;i++)d.box(x+(i-1.5)*.034,y+2.48,z+.254*s,.024,.111-.012*Math.abs(i-1),.015,0xef9427)
  d.box(x-.087*s,y+2.39,z+.255*s,.037,.115,.017,0xef9427,0,0,.62*s)
  d.box(x,y+1.09,z+.065*s,.16,.36,.145,gold)
  d.box(x,y+1.199,z+.144*s,.133,.099,.021,ivory)
  d.cyl(x,y+1.047,z+.16*s,.055,.055,.067,iron,10,0,pi/2)
  d.cyl(x,y+1.047,z+.196*s,.041,.041,.019,steel,10,0,pi/2)
}

function kiosk(d,x,y,z,[s,,X]){
  const a=s>0?0:pi
  for(const k of side){
    d.box(x+k*.69,y+1.11,z,.076,2.24,.147,iron)
    d.box(x+k*.69,y+.069,z,.24,.155,.32,steel)
  }
  d.box(x,y+1.36,z,1.35,1.7,.115,iron)
  d.box(x,y+2.235,z,1.62,.07,.36,0x344340)
  d.box(x,y+.459,z,1.39,.11,.23,steel)
  const cvs=document.createElement('canvas');cvs.width=384;cvs.height=480
  const c=cvs.getContext('2d')
  const rect=(u,v,w,h,color)=>{c.fillStyle=color;c.fillRect(u,v,w,h)}
  const text=(msg,u,v,style,color='#20382a')=>{
    c.font=style;c.fillStyle=color;c.fillText(msg,u,v,345)
  }
  rect(0,0,384,480,'#eeeadb');rect(0,0,384,87,'#182d26')
  text('National Mall',18,46,'bold 34px sans-serif','#ffffff')
  text(s>0?'MADISON DRIVE   NW':'JEFFERSON DRIVE   SW',18,71,'15px sans-serif','#ddd399')
  rect(8,99,368,175,'#c4cea8')
  const u=x0=>192+s*(x0-896)*.171
  for(let i=0;i<9;i++)rect(u(303+i*177),148,3,85,'#f5f2e0')
  for(let v of [140,163,209,230])rect(16,v,352,6,'#f5f2e0')
  for(let i=0;i<8;i++)for(let v of [112,242])rect(18+i*44,v,34,17,'#a39b83')
  for(const x0 of [288,1159,1537])rect(u(x0)-3,99,7,175,'#ffffff')
  c.fillStyle='#aa3c22';c.beginPath();c.arc(u(X),222,7,0,pi*2);c.fill()
  text('●  You are here',18,303,'bold 17px sans-serif','#a43b23')
  const west=s>0?'←':'→',east=s>0?'→':'←'
  for(const [i,label] of [[0,west+'   Washington Monument'],[1,east+'   U.S. Capitol'],[2,(X<928?east:west)+'   Smithsonian Carousel']]){
    rect(17,319+i*49,349,1,'#afa98d')
    text(label,18,352+i*49,'bold 23px sans-serif')
  }
  const map=new T.CanvasTexture(cvs);map.colorSpace=T.SRGBColorSpace
  d.mesh(new T.PlaneGeometry(1.29,1.61),new T.MeshBasicMaterial({map}),x,y+1.36,z+s*.062,a)
  d.wall(x,z,1.44,.19,y,y+2.27)
}

function cart(d,x,y,z,[s,souvenir]){
  const paint=souvenir?0x196264:0x9d372c
  d.box(x,y+.62,z,1.74,.71,.865,paint)
  d.box(x,y+1.02,z,1.96,.093,1.035,steel)
  d.box(x,y+.312,z,1.86,.062,.945,dark)
  for(const k of side)for(const h of side){
    d.cyl(x+k*.683,y+.212,z+h*.416,.202,.202,.114,dark,10,0,pi/2)
    d.cyl(x+k*.683,y+.212,z+h*.476,.103,.103,.033,steel,9,0,pi/2)
    d.box(x+k*.842,y+1.59,z+h*.374,.041,1.18,.041,steel)
  }
  for(let i=-5;i<=5;i++){
    const col=i%2?ivory:paint
    for(const h of side){
      d.box(x+i*.196,y+2.226,z+.325*h,.197,.055,.69,col,0,.303*h)
      d.box(x+i*.196,y+2.061,z+.645*h,.196,.154,.047,col)
    }
  }
  d.label(souvenir?'PRINTS  &  POSTCARDS':'COLD  DRINKS',x,y+.739,z+s*.44,1.33,.306,s>0?0:pi,'#2e3628','#faf1cf')
  if(souvenir){
    for(let j=0;j<3;j++){
      d.box(x,y+1.18+j*.228,z,.99,.218,.074,iron)
      for(let i=-2;i<=2;i++)d.box(x+i*.187,y+1.2+j*.225,z+.057*s,.161,.151,.024,
        [0x88a1ad,0xe2c597,0xc6836c,0x5b8479][(i+6+j)%4])
    }
  }else{
    d.box(x-.454,y+1.259,z,.651,.386,.54,0x327196)
    d.box(x-.454,y+1.477,z,.682,.065,.565,ivory)
    for(let i=0;i<5;i++){
      d.cyl(x+.137*i+.038,y+1.169,z,.052,.054,.212,[0xd3ab5d,0x7bafb4,0xd15842][i%3],7)
      d.cyl(x+.137*i+.038,y+1.298,z,.026,.039,.05,ivory,7)
    }
  }
  d.wall(x,z,1.79,.87,y,y+2.41)
}
