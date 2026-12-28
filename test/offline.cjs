const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const {pathToFileURL} = require('node:url')
const {resolve} = require('node:path')
const {readFile} = require('node:fs/promises')

;(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || undefined,
    args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']})
  try {
    const page = await browser.newPage({viewport:{width:768,height:448}})
    const file = pathToFileURL(resolve(__dirname,'../dist/National-Mall-Offline.html')).href + '?test=1'
    const errors = []
    page.on('pageerror', err => errors.push(err.stack))
    page.on('console', m => {if(m.type()==='error') errors.push(m.text())})
    page.on('request', req => {
      if(req.url()!==file && !/^(data:|blob:)/.test(req.url())) errors.push(req.url().slice(0,160))
    })
    await page.context().setOffline(true)
    await page.goto(file+'#wBlue',{waitUntil:'commit'})
    await page.waitForFunction(()=>window.mall && document.querySelector('#loading').hidden,null,{timeout:60000})
    const summary=await page.evaluate(async ()=>{
      await document.fonts.ready
      mall.A.preset(0)
      mall.hud.act('info')
      return [mall.W.gpu, mall.W.stops.length, mall.W.D.buildings.length, !!document.querySelector('#panel .reference'), ...[...document.fonts].map(f=>f.status)]
    })
    assert.deepEqual(summary, [false,96,4749,true,'loaded','loaded'])
    await page.evaluate(()=>mall.hud.close())
    for(const id of ['l-chamber','carousel','cRotunda','wEntrance']){
      const old=await page.evaluate(id=>{mall.A.visit(id);return mall.W.renderer.info.render.frame},id)
      await page.waitForFunction(([id,n])=>mall.hud.current?.id===id && mall.W.renderer.info.render.frame>n,[id,old])
      console.log(id,await page.locator('#title').textContent())
    }
    const photo=page.waitForEvent('download',{timeout:60000})
    await page.evaluate(()=>{mall.cfg.resolution=0;mall.A.capture()})
    const saved=await photo
    const image=await readFile(await saved.path())
    assert.equal(image.toString('ascii',1,4),'PNG')
    assert.equal(image.readUInt32BE(16),1920)
    assert.equal(image.readUInt32BE(20),1120)
    console.log(saved.suggestedFilename(),image.length,'bytes')
    assert.deepEqual(errors,[])
    console.log('Offline checks passed')
  } finally { await browser.close() }
})().catch(e=>{console.error(e);process.exitCode=1})
