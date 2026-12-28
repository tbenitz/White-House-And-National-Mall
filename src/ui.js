import {clamp,rad} from './kit.js'
const comparisons={"wBlue": "Samantha Appleton, 2009", "wEast": "Chuck Kennedy, 2010", "wGreen": "Joyce Boghosian, 2009", "wEntrance": "Samantha Appleton, 2009", "wLibrary": "Chuck Kennedy, 2010", "wVermeil": "Lawrence Jackson, 2010", "wChina": "Chuck Kennedy, 2010", "l-chamber": "Carol M. Highsmith · Library of Congress", "capitol": "Architect of the Capitol", "cOldSenate": "Architect of the Capitol", "cRotunda": "Architect of the Capitol", "cStatuary": "Architect of the Capitol"}
const paths={
 temple:'M2 9h20L12 3 2 9Zm1 11h18M1 22h22M5 11v7m4.7-7v7m4.6-7v7m4.7-7v7',
 map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2ZM9 3v15m6-12v15',
 walk:'M13 5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 1 1 0 3ZM5 13l1.7-4.2L11 7l3 1 2.5 4.2L20 13M11.5 7.6 10 14l4.2 2.5 1.6 5.4M10 14l-2 5-4 2',
 fly:'M2 10.8 22 2 13 22l-2.2-8.8L2 10.8ZM10.8 13.2 22 2',
 photo:'M4 6h4l2-3h4l2 3h4a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Zm12 7a4 4 0 1 0-8 0 4 4 0 1 0 8 0Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6m12.8 12.8L20 20M4 20l1.6-1.6M18.4 5.6 20 4',
 moon:'M20 15A9 9 0 0 1 9 4 9.2 9.2 0 1 0 20 15Z',
 cloud:'M7 19a5 5 0 1 1 0-10 6.6 6.6 0 0 1 13 2A4.1 4.1 0 0 1 18 19Z',
 down:'M6 9l6 6 6-6',left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',
 close:'M6 6l12 12M6 18 18 6',
 full:'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
 settings:'M3 6h4m4 0h10M3 18h10m4 0h4M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm6 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0ZM3 12h11m4 0h3m-7 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z',
 mute:'M11 4 6 9H2v6h4l5 5ZM16 10l5 5m-5 0 5-5',
 sound:'M11 4 6 9H2v6h4l5 5ZM15 9q3 3 0 6m3-9q6 6 0 12',
 pin:'M12 22S4.5 15 4.5 9a7.5 7.5 0 0 1 15 0C19.5 15 12 22 12 22ZM15 9a3 3 0 1 0-6 0 3 3 0 1 0 6 0Z',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6m0-10v.55',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2.3c-1.6 1.2-2 1.8-2 2.7m0 3v.2',
 keyboard:'M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM6 9h.2M10 9h.2M14 9h.2M18 9h.2M6 12h.2M10 12h.2M14 12h.2M18 12h.2M8 15.4h8',
 room:'M4 21h16M6 21V3h12v18m-4-9h.1',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 tour:'M6 4v16l14-8Z',pause:'M8 4v16m8-16v16',
 eye:'M2 12q10-15 20 0-10 15-20 0Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z'
}
const icon=(name,w=19)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" aria-hidden="true"><path d="${paths[name]}"/></svg>`
const btn=(id,name,label,more='',c='')=>`<button type="button" data-act="${id}" class="${c}" title="${label}" aria-label="${label}">${icon(name)}${more}</button>`
const $=q=>document.querySelector(q)
const months='January February March April May June July August September October November December'.split(' ')
const weather=['Clear','Partly cloudy','Overcast','Light rain','Heavy rain','Thunderstorms','Fog','Light snow','Heavy snow']
const timeStr=t=>{let n=Math.round(t*60)%1440,h=Math.floor(n/60);return (h%12||12)+':'+String(n%60).padStart(2,'0')+(h>=12?' PM':' AM')}
const presets=['Low','Balanced','High','Ultra','Photography']
const views=['pool','lincoln','wwii','monument','whitehouse','lawn','carousel','capitolPool','capitol','tidal']
const inside=a=>/^([cw][A-Z]|l-)/.test(a.id)&&!['wEllipse','wamoLift','cWest','cEast','wPark','wNorth','l-steps','l-pool'].includes(a.id)||a.id==='wamoTop'
const title=a=>a?.id==='pool'?'Reflecting Pool':a?.title||'National Mall'
function buildAtlas(W){
 const c=document.createElement('canvas');c.width=3072;c.height=1728
 const ctx=c.getContext('2d');ctx.scale(.6,.6);ctx.translate(2048,1536)
 ctx.fillStyle='#cbd2b4';ctx.fillRect(-2048,-1536,5120,2880)
 const outline=ring=>{ctx.moveTo(...ring[0]);for(let [x,z]of ring)ctx.lineTo(x,z)}
 ctx.fillStyle='#80afb9'
 for(let [,r,holes]of W.D.lakes){ctx.beginPath();outline(r);for(let p of holes)outline(p);ctx.fill('evenodd')}
 ctx.strokeStyle='#faf7e8';ctx.lineWidth=10
 for(let [,r]of W.D.streets){ctx.beginPath();outline(r);ctx.stroke()}
 ctx.fillStyle='#9aa083'
 for(let [x,z]of W.trees)ctx.fillRect(x-2,z-2,5,5)
 ctx.fillStyle='#b9b1a0';ctx.strokeStyle='#8a857b';ctx.lineWidth=1
 for(let [,,,,r,holes]of W.D.buildings){ctx.beginPath();outline(r);for(let p of holes)outline(p);ctx.fill('evenodd');ctx.stroke()}
 for(let [x,z,w,h]of [[-1292,23,38,57],[3,1,18,18],[-110,-906,53,34],[2284,-36,96,228],[802,80,135,40],[1070,145,70,70],[1340,148,210,72],[803,-196,275,109],[456,-194,153,69],[223,-175,62,62],[1333,-204,240,96],[1623,-200,116,84],[1620,149,115,70]]){
  ctx.fillStyle='#bdb3a1';ctx.fillRect(x-w/2,z-h/2,w,h);ctx.strokeRect(x-w/2,z-h/2,w,h)
 }
 ctx.strokeStyle='#f7f1dc';ctx.lineWidth=4
 for(let [x,z,rx,rz] of [[-1292,23,89,88],[-454,9,43,72],[-110,-536,205,158],[3,1,48,48]]){ctx.beginPath();ctx.ellipse(x,z,rx,rz,0,0,Math.PI*2);ctx.stroke()}
 for(let s of [-1,1])for(let [x,x1,r]of [[305,1724,33],[-1123,-506,29]]){
  ctx.beginPath();ctx.moveTo(x,s*r-x*.0168);ctx.lineTo(x1,s*r-x1*.0168);ctx.stroke()
 }
 return c
}
export function ui(W,A){
 const {cfg,stops}=W,by=id=>stops.find(a=>a.id===id)
 const atlas=buildAtlas(W),ui=$('#ui')
 let which='',tab='Places',old='',last=0,timer,oldid,active
 ui.innerHTML=`
  <div class="fade"></div>
  <header>
   <div id="identity"><svg width="46" height="45" viewBox="0 0 46 45" fill="none" stroke="currentColor" stroke-width="1.55"><path d="M3 38h40M5 34h36M7 31h32M4 17h38L23 7 4 17Zm4 3h30M10 21v8m5-8v8m5-8v8m6-8v8m5-8v8m5-8v8M20 14h6"/></svg><div>National Mall<small>Washington, D.C.</small></div></div>
   ${btn('places','temple','Explore places','Places '+icon('down',14),'glass nav')}
   <div id="skybar" class="glass"><button data-act="sky" id="sky" aria-label="Time and weather"></button><i></i>${btn('sound','mute','Turn sound on')}${btn('settings','settings','Settings')}${btn('fullscreen','full','Fullscreen')}</div>
  </header>
  <div id="compass"><canvas width="450" height="82"></canvas></div>
  <div id="place"><button data-act="info"><span class="eyebrow">${icon('pin',14)}<span id="area"></span></span><span class="big"><span id="title"></span>${icon('info',17)}</span></button><div class="row" id="browse">${btn('prev','left','Previous landmark')}<span></span>${btn('next','right','Next landmark')}</div></div>
  <div id="bottom"><nav class="glass">
    ${btn('walk','walk','Walk','Walk')}${btn('fly','fly','Fly','Fly')}${btn('photo','photo','Photography','Photo')}
    <i></i>${btn('map','map','Open map','Map')}
  </nav><button data-act="help" id="keys"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Move <b>·</b> Drag to look <b>·</b> <kbd>?</kbd> Controls</button></div>
  <button id="mini" data-act="map" aria-label="Open interactive map"><canvas width="300" height="300"></canvas><span>N</span>${icon('full',14)}</button>
  <button id="action" class="glass" hidden></button><button id="toast" class="glass" hidden></button>
  <div id="joy"><em></em></div><div id="vertical">${btn('up','fly','Ascend')}${btn('down','down','Descend')}</div>
  <aside id="panel" hidden></aside><div id="map" hidden></div>
  <a class="credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>`
 const panel=$('#panel'),map=$('#map'),menuButton=(act,name)=>`<button class="wide" data-act="${act}">${name}${icon('right',15)}</button>`
 const range=(id,label,min,max,step=1,value=cfg[id],unit='')=>`<label>${label}<output id="o-${id}">${format(id,value)}${unit}</output><input type="range" data-field="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`
 const pick=(id,label,list,value)=>`<label>${label}<select data-field="${id}">${list.map((s,i)=>`<option value="${i}" ${i===value?'selected':''}>${s}</option>`).join('')}</select></label>`
 const check=(id,label)=>`<label class="check">${label}<input data-field="${id}" type="checkbox" ${cfg[id]?'checked':''}></label>`
 function format(id,val){return id==='time'?timeStr(+val):id==='fov'?val+'°  ·  '+Math.round(12/Math.tan(val*rad/2))+' mm':id==='height'?Number(val).toFixed(2)+' m':id==='rideSpeed'?val+' rpm':id.startsWith('v-')||id==='density'?Math.round(val*100)+'%':val}
 function notify(text,persist=false){let el=$('#toast');clearTimeout(timer);el.textContent=text;el.hidden=false;if(!persist)timer=setTimeout(()=>el.hidden=true,3000)}
 function close(){which='';panel.hidden=map.hidden=true;ui.classList.remove('open');W.canvas.focus({preventScroll:true})}
 function list(){
  let text=$('#find').value.trim().toLowerCase(),lastGroup=''
  const entries=stops.filter(a=>text?(a.title+' '+a.group).toLowerCase().includes(text):inside(a)===(tab==='Interiors'))
  let ordered=tab==='Places'&&!text?[...views.map(by).filter(Boolean),...entries.filter(a=>!views.includes(a.id))]:entries
  $('#results').innerHTML=ordered.map(a=>{
   let group=(tab==='Places'&&!text&&views.includes(a.id))?'Highlights':a.group
   let h=lastGroup===group?'':`<h3>${group}</h3>`;lastGroup=group
   return h+`<button class="destination ${active?.id===a.id?'selected':''}" data-act="go:${a.id}">${icon(inside(a)?'room':'pin',16)}<span>${title(a)}</span>${icon('right',14)}</button>`
  }).join('')||'<p>No matching places</p>'
 }
 function open(id){
  if(id===which){close();return}
  close();which=id;ui.classList.add('open')
  if(id==='map'){openMap();return}
  const names={places:'Explore places',settings:'Settings',sky:'Light & weather',help:'Controls',photo:'Photography',audio:'Sound',info:title(active),ride:'Carousel'}
  let body=''
  if(id==='places')body=`<button class="tour" data-act="tour">${icon('tour',15)}Aerial tour <span>1 min 27 sec</span></button><div class="tabs">${['Places','Interiors'].map(a=>`<button data-act="tab:${a}" class="${a===tab?'selected':''}">${a}</button>`).join('')}</div><div class="find">${icon('search',16)}<input id="find" type="search" placeholder="Search all locations" aria-label="Search all locations"></div><div id="results"></div>`
  if(id==='info'){
   let a=active
   let comparison=comparisons[a.id]?`<div class="refcap">Reference photograph</div><div class="reference ref-${a.id}" role="img" aria-label="Photograph of ${a.title}"></div><p class="byline">${a.id.startsWith('w')?'White House · ':''}${comparisons[a.id]}</p>`:''
   body=`${comparison}<h3>${a.group}</h3><p>${a.note||'Explore this location in the National Mall reconstruction.'}</p><p class="muted">${(38.889484-a.z/111015).toFixed(5)}° N &nbsp; ${(77.035279-a.x/86753).toFixed(5)}° W</p>`
   body+=stops.filter(o=>o.group===a.group&&o.id!==a.id).map(o=>menuButton('go:'+o.id,title(o))).join('')
   body+=`<p>Public rooms and visitor routes are interpretations. The White House shows its earlier wings.</p><a target="_blank" href="https://github.com/tbenitz/White-House-And-National-Mall#references">Sources & accuracy report ↗</a>`
  }
  if(id==='settings')body=pick('quality','Graphics quality',presets,cfg.quality)+pick('shadow','Shadows',['Off','512 px','1024 px','2048 px','4096 px'],[0,512,1024,2048,4096].indexOf(cfg.shadow))+pick('reflection','Water reflections',['Off','Low','Balanced','High','Ultra'],[0,384,640,1024,1536].indexOf(cfg.reflection))+range('density','Tree density',.25,1,.05)+range('height','Eye height',1,2.4,.02)+check('adaptive','Adaptive resolution')+menuButton('audio','Sound levels')+menuButton('help','Controls')+menuButton('hide','Hide interface · H')+`<p class="muted">Using ${W.gpu?'WebGPU':'WebGL 2'} · <a href="?renderer=${W.gpu?'gl':'gpu'}">Try ${W.gpu?'WebGL 2':'WebGPU'}</a></p>`
  if(id==='sky')body=range('time','Time of day',0,23.98334,.01666666666667)+check('cycle','Advance time')+pick('month','Month',months,cfg.month-1)+range('day','Day',1,new Date(2026,cfg.month,0).getDate())+pick('weather','Weather',weather,weather.indexOf(cfg.weather))+`<div class="quick">${['Dawn','Noon','Sunset','Night'].map((s,i)=>`<button data-act="clock:${[6.35,12,18.2,22][i]}">${s}</button>`).join('')}</div>`
  if(id==='audio')body=check('sound','Enable sound')+Object.entries(cfg.volumes).map(([key,v])=>range('v-'+key,({nature:'Birds & wind',city:'Distant traffic',steps:'Footsteps',weather:'Weather',water:'Fountains',ride:'Carousel'})[key],0,1,.01,v)).join('')
  if(id==='help')body=`<div class="help">${[['Look around','Drag'],['Move','W A S D'],['Look with keys','Arrow keys'],['Move faster','Shift'],['Fly up / down','E / Q'],['Walk / fly','F'],['Use nearby door or seat','Space'],['Explore places','L'],['Open map','M'],['Zoom','Scroll'],['Photo settings','P'],['Hide or show interface','H'],['Exit or go back','Esc']].map(([x,y])=>`<p>${x}<kbd>${y}</kbd></p>`).join('')}</div><p>On touchscreens, drag the left stick to move and swipe the view to turn. Tap a nearby action to use it.</p>`
  if(id==='photo')body=range('fov','Vertical field of view',16,92,.5)+range('height','Eye height',1,2.4,.02)+range('exposure','Exposure',.4,2,.05)+(W.gpu?'':range('aperture','Depth of field',0,1,.05)+range('focus','Focus distance (m)',1,200,1))+pick('resolution','Image width',['1920 px','2560 px','3840 px'],cfg.resolution)+`<button class="gold" data-act="capture">${icon('photo')} Save photograph</button>`+menuButton('hide','Hide interface · H')+menuButton('resetCamera','Reset camera settings')
  if(id==='ride')body=range('rideSpeed','Rotation',0,6,.1)+pick('carriage','Seat',['Painted horse','Chariot'],cfg.carriage?1:0)+menuButton('rotate',cfg.rideSpeed?'Stop carousel':'Start carousel')+menuButton('ride',cfg.riding?'Leave ride':'Take a seat')+menuButton('audio','Sound levels')
  panel.innerHTML=`<div class="cap"><h2>${names[id]}</h2>${btn('close','close','Close')}</div><section>${body}</section>`
  panel.hidden=false
  if(id==='places')list()
 }
 function openMap(){
  map.hidden=false
  map.innerHTML=`<div class="mapbox"><div class="cap"><h2>National Mall</h2><div class="row">${btn('places','temple','Explore places','Places')}${btn('close','close','Close map')}</div></div><div id="chart"><canvas width="2048" height="1152"></canvas></div><div class="legend">Choose a landmark or select any point to fly there.<a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap contributors</a></div></div>`
  let chart=$('#chart'),can=chart.querySelector('canvas'),c=can.getContext('2d')
  c.drawImage(atlas,0,0,2048,1152)
  for(let [id,x,z,txt,align='']of [
   ['whitehouse',-110,-906,'White House'],['lincoln',-1292,23,'Lincoln Memorial'],['monument',3,1,'Washington Monument'],['capitol',2284,-36,'U.S. Capitol'],['tidal',-285,483,'Tidal Basin'],['v-jefferson',-110,899,'Jefferson Memorial','under'],['lawn',877,-24,'National Mall'],['carousel',928,38,'Carousel','under'],['wwii',-454,9,'World War II','under offset'],['pool',-842,14,'Reflecting Pool','under'],['archives',1074,-360,'National Archives'],['capitolPool',1876,-36,'Capitol Pool','under']
  ]){
   let el=document.createElement('button');el.dataset.act='go:'+id;el.className='marker '+align
   el.innerHTML='<span>'+txt+'</span>';el.style.left=((x+2048)/51.2)+'%';el.style.top=((z+1536)/28.8)+'%';chart.append(el)
  }
  let p=W.camera.position
  c.fillStyle='#046bba';c.strokeStyle='white';c.lineWidth=5;c.beginPath();c.arc((p.x+2048)*.4,(p.z+1536)*.4,12,0,7);c.fill();c.stroke()
  can.onclick=e=>{let r=can.getBoundingClientRect();A.mapTo((e.clientX-r.left)/r.width*5120-2048,(e.clientY-r.top)/r.height*2880-1536);close()}
 }
 function updateField(id,v){
  if(id.startsWith('v-'))cfg.volumes[id.slice(2)]=v
  else if(id==='sound')A.sound(v)
  else if(id==='quality')A.preset(v)
  else{cfg[id]=id==='month'?v+1:id==='weather'?weather[v]:id==='shadow'?[0,512,1024,2048,4096][v]:id==='reflection'?[0,384,640,1024,1536][v]:id==='carriage'?!!v:v}
  if(['quality','density','month','weather'].includes(id)){W.tint();W.foliage()}
  if(id==='month'){cfg.day=Math.min(cfg.day,new Date(2026,cfg.month,0).getDate());which='';open('sky')}
  if(id==='quality'){which='';open('settings')}
  let el=$('#o-'+id);if(el)el.textContent=format(id,v)
 }
 ui.addEventListener('input',e=>{let a=e.target;if(a.id==='find')list();else if(a.dataset.field)updateField(a.dataset.field,a.type==='checkbox'?a.checked:+a.value)})
 function act(id){
  if(!id)return
  if(id.startsWith('go:')){close();A.visit(id.slice(3));return}
  if(id.startsWith('tab:')){tab=id.slice(4);which='';open('places');return}
  if(id.startsWith('clock:')){cfg.time=Number(id.slice(6));which='';open('sky');return}
  if(id==='prev'||id==='next'){let k=views.indexOf(active.id);close();A.visit(views[(Math.max(k,0)+(id==='next'?1:-1)+views.length)%views.length]);return}
  if(id==='close')close()
  else if(id==='sound')A.sound(!cfg.sound)
  else if(id==='walk'||id==='fly'){close();A.mode(id)}
  else if(id==='hide'){close();document.body.classList.toggle('clean')}
  else if(id==='fullscreen')A.fullscreen()
  else if(id==='tour')A.tour()
  else if(id==='capture')A.capture()
  else if(id==='ridePanel')open('ride')
  else if(id==='ride'){close();A.ride()}
  else if(id==='rotate'){cfg.rideSpeed=cfg.rideSpeed?0:3.4;which='';open('ride')}
  else if(id==='resetCamera'){cfg.fov=56;cfg.height=1.68;cfg.exposure=1;cfg.aperture=0;cfg.focus=20;which='';open('photo')}
  else if(id==='use')A.use()
  else if(!['up','down'].includes(id))open(id)
 }
 ui.addEventListener('click',e=>{if(e.target===map)close();else act(e.target.closest('[data-act]')?.dataset.act)})
 const mini=$('#mini canvas').getContext('2d'),bearing=$('#compass canvas').getContext('2d')
 function tick(pos,yaw,a,action){
  if(active?.id!==a.id&&which==='info')close()
  active=a
  let time=timeStr(cfg.time),value=[a?.id,cfg.mode,cfg.sound,which,time,cfg.day,cfg.month,cfg.weather,cfg.riding,action].join('/')
  if(old!==value){
   old=value
   let text=title(a);$('#title').textContent=text
   $('#area').textContent=inside(a)?a.group:a.id==='pool'?'West Potomac Park':a.group==='The Mall'?'National Mall':a.group===a.title?'Washington, D.C.':a.group
   $('#browse span').textContent=views.includes(a.id)?String(views.indexOf(a.id)+1).padStart(2,'0')+' / '+views.length:'Highlights'
   $('#sky').innerHTML=icon(cfg.time>19||cfg.time<6?'moon':cfg.weather==='Clear'||cfg.weather==='Partly cloudy'?'sun':'cloud',19)+'<span>'+months[cfg.month-1].slice(0,3)+' '+cfg.day+'</span><b>·</b>'+time+icon('down',13)
   if(which==='sky'&&cfg.cycle){$('#o-time').textContent=time;$('input[data-field="time"]').value=cfg.time}
   let audio=$('[data-act=sound]');audio.innerHTML=icon(cfg.sound?'sound':'mute');audio.title=cfg.sound?'Mute sound':'Turn sound on';audio.ariaLabel=audio.title
   for(let id of ['walk','fly','photo','map'])$('[data-act='+id+']').classList.toggle('on',(which==='map'||which==='photo'?which:cfg.mode)===id)
   let b=$('#action');b.hidden=!action
   if(action){b.dataset.act=action==='Ride controls'?'ridePanel':'use';b.innerHTML=icon(action==='End aerial tour'?'pause':'room',16)+action+'<kbd>Space</kbd>'}
   ui.classList.toggle('air',cfg.mode==='fly')
  }
  let x=(pos.x+2048)*.6,z=(pos.z+1536)*.6
  mini.fillStyle='#d7dfc6';mini.fillRect(0,0,300,300);mini.drawImage(atlas,x-138,z-138,276,276,0,0,300,300)
  mini.save();mini.translate(150,150);mini.rotate(yaw*rad)
  mini.beginPath();mini.moveTo(0,0);mini.arc(0,0,128,-2.08,-1.06);mini.fillStyle='#36597538';mini.fill()
  mini.fillStyle='#1c466a';mini.strokeStyle='white';mini.lineWidth=4;mini.beginPath();mini.moveTo(0,-24);mini.lineTo(17,19);mini.lineTo(0,12);mini.lineTo(-17,19);mini.closePath();mini.stroke();mini.fill();mini.restore()
  const c=bearing;c.clearRect(0,0,450,82);c.fillStyle='white';c.textAlign='center';c.font='500 22px Sans, sans-serif'
  for(let i=Math.floor(yaw/5)-12;i<=Math.ceil(yaw/5)+12;i++){
   let dx=225+(i*5-yaw)*3.95
   if(i%9===0)c.fillText(['N','NE','E','SE','S','SW','W','NW'][(i/9%8+8)%8],dx,29)
   c.fillRect(dx,39,2,i%9===0?17:i%3===0?11:6)
  }
  c.fillStyle='#f2d393';c.beginPath();c.moveTo(225,59);c.lineTo(215,73);c.lineTo(235,73);c.fill()
 }
 return {tick,close,open,act,notify,get shown(){return which},get current(){return active}}
}
