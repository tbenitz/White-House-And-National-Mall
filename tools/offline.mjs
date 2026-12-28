#!/usr/bin/env node
// Build a self-contained WebGL 2 edition. All transforms happen in memory.
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { basename, dirname, extname, join, resolve } from 'node:path'

const root=fileURLToPath(new URL('../',import.meta.url))
const destination=resolve(process.argv[2]||join(root,'dist/National-Mall-Offline.html'))
if(extname(destination)!=='.html'||destination===join(root,'index.html')){
  throw Error('Choose a separate output file ending in .html')
}
const text=name=>readFile(join(root,name),'utf8')
const mime={'.webp':'image/webp','.png':'image/png','.woff2':'font/woff2',
  '.bin':'application/octet-stream','.gz':'application/gzip','.hdr':'application/octet-stream'}
const assets={}
for(const file of (await readdir(join(root,'assets'))).sort()){
  if(!mime[extname(file)])continue
  assets['assets/'+file]=(await readFile(join(root,'assets',file))).toString('base64')
}
function required(name){
  if(!assets[name])throw Error('Missing offline asset '+name)
  return assets[name]
}
function replace(source,pattern,replacement,what){
  if(!pattern.test(source))throw Error('Cannot find '+what+'. Check the offline build rules against the current source.')
  return source.replace(pattern,()=>replacement)
}

const options={
  absWorkingDir:root,bundle:true,write:false,platform:'browser',target:'chrome113',
  charset:'utf8',minify:true,legalComments:'inline',format:'esm'
}
async function compile(name,contents,extra={}){
  const result=await build({...options,...extra,stdin:{
    contents,resolveDir:join(root,'src'),loader:'js',sourcefile:name
  }})
  return result.outputFiles[0].text
}

// Keep triangulation in its original worker. The packaged district is already
// local. Reading it directly avoids a stale cache and file-origin storage policy.
const data=required('assets/district.gz')
delete assets['assets/district.gz']
const workerSource=replace(await text('src/worker.js'),
  /const url\s*=\s*new URL\(['"]\.\.\/assets\/district\.gz['"][\s\S]+?(?=async function load\()/,
  `async function bytes(){
    const binary=atob("${data}"), raw=new Uint8Array(binary.length)
    for(let i=0;i<raw.length;i++)raw[i]=binary.charCodeAt(i)
    return raw.buffer
  }\n`,'district worker input')
// A classic self-contained worker also works when a browser refuses module
// worker loads from an opaque file origin. No imports remain in this script.
const worker=await compile('worker.js',workerSource,{format:'iife'})

// Embed fonts and any background images in CSS, preserving the original
// font-family declarations. Also handle a relative ./assets/ prefix.
const css=(await text('style.css')).replace(
  /url\(\s*['"]?(?:\.\/)?(assets\/[\w.-]+)['"]?\s*\)/g,
  (_,key)=>`url("data:${mime[extname(key)]};base64,${required(key)}")`)
for(const key of Object.keys(assets))if(key.endsWith('.woff2'))delete assets[key]

// The temporary module owns all local URLs for the lifetime of this document.
// The Three.js manager handles textures and HDR. App-level binary reads use
// an imported wrapper, leaving the browser's native fetch and Image untouched.
const runtime=`
import { DefaultLoadingManager } from 'three'
const payload=${JSON.stringify(assets)}
const mime=${JSON.stringify(mime)}
const urls=new Map()
export function localURL(path){
  const key=String(path).replace(/^\\.\\//,'')
  if(!key.startsWith('assets/'))return path
  if(!urls.has(key)){
    const encoded=payload[key]
    if(!encoded)throw Error('Missing bundled asset '+key)
    const bin=atob(encoded),raw=new Uint8Array(bin.length)
    for(let i=0;i<raw.length;i++)raw[i]=bin.charCodeAt(i)
    const type=mime[key.slice(key.lastIndexOf('.'))]
    urls.set(key,URL.createObjectURL(new Blob([raw],{type})))
    delete payload[key]
  }
  return urls.get(key)
}
DefaultLoadingManager.setURLModifier(localURL)
export function localFetch(path,options){return globalThis.fetch(localURL(path),options)}
export function districtWorker(){
  const url=URL.createObjectURL(new Blob([${JSON.stringify(worker)}],{type:'text/javascript'}))
  const w=new Worker(url)
  const release=()=>URL.revokeObjectURL(url)
  w.addEventListener('message',release,{once:true})
  w.addEventListener('error',release,{once:true})
  return w
}
`
const offline={
  name:'national-mall-offline',
  setup(builder){
    builder.onResolve({filter:/^three$/},()=>({path:join(root,'vendor/three.module.min.js')}))
    builder.onResolve({filter:/^offline-runtime$/},()=>({path:'runtime',namespace:'offline'}))
    builder.onLoad({filter:/^runtime$/,namespace:'offline'},()=>({contents:runtime,resolveDir:root}))
    builder.onLoad({filter:/[\\/]src[\\/][^\\/]+\.js$/},async ({path})=>{
      let contents=await readFile(path,'utf8')
      const file=basename(path)
      if(file==='world.js'){
        contents=replace(contents,/new Worker\(new URL\(['"]\.\/worker\.js['"],\s*import\.meta\.url\),\s*\{type:\s*['"]module['"]\}\)/,
          'districtWorker()','worker constructor')
      }
      // Only the local build removes the WebGPU branch and renderer switch.
      // Do not load an alternative renderer in a file-origin document.
      contents=contents.replace(/import\(['"]three\/(webgpu|tsl)['"]\)/g,'Promise.reject(Error("Offline build uses WebGL 2"))')
      if(file==='main.js')contents=contents.replace(
        'Use a static web server or GitHub Pages with WebGL 2 enabled.',
        'Open this file directly in Chrome with WebGL 2 enabled.')
      if(file==='ui.js')contents=contents.replace(/ · <a href="\?renderer=[^>]+>[^<]+<\/a>/g,' · Offline')
      contents=contents.replace(/(\.src\s*=\s*)(['"](?:\.\/)?assets\/[^'"]+['"])/g,'$1localURL($2)')
      return {contents:"import { localURL, localFetch as fetch, districtWorker } from 'offline-runtime'\n"+contents}
    })
  }
}
const app=await compile('entry.js',"import 'offline-runtime'; import './main.js'",{
  plugins:[offline],define:{'navigator.gpu':'undefined'}
})
const notices=await Promise.all((await readdir(join(root,'vendor'))).filter(n=>n.endsWith('LICENSE')).sort()
  .map(async file=>file+'\n'+await text('vendor/'+file)))
let html=await text('index.html')
html=replace(html,/<link\b[^>]*href=["'](?:\.\/)?style\.css["'][^>]*>/i,
  '<style>'+css+'</style>','stylesheet link')
html=html.replace(/<script\s+type=["']importmap["']>[\s\S]*?<\/script>/i,'')
html=replace(html,/<script\b[^>]*src=["'](?:\.\/)?src\/main\.js["'][^>]*><\/script>/i,
  '<script type="application/json" id="license-notices">'+JSON.stringify(notices).replaceAll('<','\\u003c')+'</script>\n'+
  '<script type="module">'+app.replace(/<\/script/gi,'<\\/script')+'</script>','main script')
await mkdir(dirname(destination),{recursive:true})
await writeFile(destination,html)
console.log('Wrote '+destination+' ('+(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB)')
