// Run against a static server. The simulation is stepped manually after the first rendered frame.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']})
 try{
  const page=await browser.newPage({viewport:{width:768,height:448}})
  const faults=[]
  page.on('pageerror',e=>faults.push(e.message))
  page.on('console',m=>{if(m.type()==='error')faults.push(m.text())})
  await page.addInitScript(()=>{
   const raf=window.requestAnimationFrame
   window.requestAnimationFrame=fn=>{
    if(fn.name==='run'){window.frame=fn;return 1}
    return raf(fn)
   }
  })
  await page.goto((process.env.URL||'http://127.0.0.1:8417/')+'?test=1')
  await page.waitForFunction(()=>window.mall&&window.frame,null,{timeout:60000})
  let data=await page.evaluate(async()=>{
   const {W,A,P,cfg,hud}=mall
   const key=(code,on=true)=>W.canvas.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true}))
   let n=performance.now(),advance=(m=1)=>{for(let j=0;j<m;j++)frame(n+=40)}
   advance()
   const first={...W.renderer.info.render}
   W.renderer.render=()=>{}
   for(let i=0;i<3;i++){A.visit('pool');advance(2)}
   A.tour();advance(2);let flyStart=P.clone();advance(6)
   if(flyStart.distanceTo(P)<1)throw Error('Aerial tour did not start')
   A.use()
   let flags=[],ids=[]
   for(let a of W.stops){
    A.visit(a.id);advance()
    const p=P.clone(),h=W.floor(p.x,p.z,p.y)
    let ok=Number.isFinite(h)&&!W.blocked(p.x,p.y,p.z)&&Math.abs(p.y-h)<.8
    if(!ok)flags.push([a.id,p.toArray(),h,W.blocked(p.x,p.y,p.z)])
    ids.push(a.id)
   }
   const fails=W.doors.filter(a=>a.target!=='ride'&&!ids.includes(a.target))
   for(let k of ['places','map','settings','audio','help','photo','sky','info','ride']){hud.open(k);if(!document.querySelector(k==='map'?'#map canvas':'#panel h2'))throw Error(k);hud.close()}
   A.visit('lawn');let s=P.clone();key('KeyW');advance(20);key('KeyW',false)
   let walk=s.distanceTo(P)
   A.mode('fly');s=P.clone();key('KeyE');advance(15);key('KeyE',false)
   let flight=P.y-s.y
   A.visit('carousel');advance();A.ride();advance();s=P.clone();advance(30);let ride=s.distanceTo(P);A.ride()
   A.visit('wamoLift');advance();let lift=mall.action?.target;A.use();advance();let moving=!!W.scene.getObjectByName('Visitor elevator')?.visible
   A.visit('pool');advance()
   let bad=[]
   W.scene.traverse(o=>{if(o.isInstancedMesh&&o.instanceMatrix.array.some(x=>!Number.isFinite(x)))bad.push(o.parent.name)})
   return {first,flags,fails,bad,ids,walk,flight,ride,lift,moving,doors:W.doors.length,stops:W.stops,trees:W.trees.length,buildings:W.D.buildings.length,props:W.D.props.length,benches:W.seats.length,fountains:W.fountains.length}
  })
  let {stops,...result}=data;console.log(JSON.stringify(result,null,1))
  if(process.env.INVENTORY)fs.writeFileSync(process.env.INVENTORY,JSON.stringify(stops,null,1))
  assert.deepEqual(faults,[]);assert.deepEqual(data.fails,[]);assert.deepEqual(data.bad,[]);assert.deepEqual(data.flags,[])
  assert.equal(data.ids.length,new Set(data.ids).size);assert(data.ids.length>=96)
  assert(data.first.calls>0&&data.walk>1&&data.flight>3&&data.ride>0.5)
  assert(data.moving&&data.lift==='wamoTop')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
