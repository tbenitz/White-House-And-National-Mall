// Local Web Audio soundscape. Nothing is downloaded or initialized until enabled.
const defaults={nature:.7,city:.4,steps:.7,weather:.6,water:.6,ride:.45}
const rnd=(a,b)=>a+Math.random()*(b-a)
const clamp=(a,min=0,max=1)=>Math.min(max,Math.max(min,a))
const hz=n=>440*Math.pow(2,(n-69)/12)

// Original sixteen-bar barrel-organ waltz, six eighth notes per bar.
// Each row starts with the bass and two offbeat chord voices. A zero is a rest.
const waltz=[
 [48,64,67,72,76,79,0,81,79],[43,62,67,74,0,71,72,74,76],
 [45,60,64,77,76,72,0,69,72],[40,59,64,71,0,76,0,0,0],
 [41,60,65,69,72,77,0,79,77],[48,64,67,76,0,72,74,76,79],
 [43,62,65,81,79,74,0,76,71],[48,64,67,72,0,0,67,69,71],
 [45,60,64,72,69,76,0,77,79],[38,62,65,81,0,79,77,74,72],
 [43,59,62,71,74,79,0,83,81],[48,64,67,79,0,76,0,0,0],
 [41,60,65,77,79,81,84,83,81],[48,64,67,79,0,76,0,72,74],
 [43,62,65,76,74,71,0,69,71],[48,64,67,72,0,0,0,0,0]
]

export function soundscape(W,cfg){
  let ctx,master,noise,wet,wind,air,traffic,spray,rain,drive,room
  let beat=0,nextBeat=0,nextBird=0,nextCar=0,nextSplash=0,nextUpdate=-1,lastStep=-1
  let thunderAt=0,playing=false,muter,indoors=false,storming=false
  const buses={},mix={}
  function gain(dest,v=0){
    const g=ctx.createGain();g.gain.value=v;g.connect(dest);return g
  }
  function smooth(param,value,duration=.1){
    const now=ctx.currentTime
    param.cancelScheduledValues(now);param.setTargetAtTime(value,now,duration)
  }
  function pan(dest,amount=0){
    const p=ctx.createStereoPanner();p.pan.value=amount;p.connect(dest);return p
  }
  function filtered(dest,f,q=.55,kind='bandpass'){
    const eq=ctx.createBiquadFilter()
    eq.type=kind;eq.frequency.value=f;eq.Q.value=q;eq.connect(dest)
    return eq
  }
  function bed(dest,f,q,rate=1,kind){
    const out=gain(dest),eq=filtered(out,f,q,kind)
    const src=ctx.createBufferSource();src.buffer=noise;src.loop=true
    src.playbackRate.value=rate;src.connect(eq);src.start(0,rnd(0,3))
    return out.gain
  }
  function init(){
    ctx=new AudioContext({latencyHint:'interactive'})
    master=gain(ctx.destination,0)
    for(const key in defaults){
      mix[key]=gain(master,cfg.volumes?.[key]??defaults[key])
      buses[key]=gain(mix[key],0)
    }
    const rate=ctx.sampleRate
    noise=ctx.createBuffer(1,rate*4,rate)
    const arr=noise.getChannelData(0)
    for(let i=0;i<arr.length;i++)arr[i]=rnd(-1,1)
    // The small stereo impulse belongs to footsteps only, so wet outdoor
    // tails cannot intrude on a quiet gallery.
    const ir=ctx.createBuffer(2,Math.floor(rate*.72),rate)
    for(let j=0;j<2;j++){
      const a=ir.getChannelData(j)
      for(let i=0;i<a.length;i++)a[i]=i<rate*.016?0:rnd(-1,1)*Math.exp(-7.5*i/a.length)
    }
    wet=gain(master,0)
    const hall=ctx.createConvolver();hall.buffer=ir;hall.connect(wet)
    mix.steps.connect(hall)
    wind=bed(buses.nature,380,.83,.69)
    air=bed(buses.nature,2930,.42,1.12)
    traffic=bed(buses.city,146,.61,.51)
    rain=bed(buses.weather,3560,.48,.86)
    spray=pan(buses.water)
    const flow=bed(spray,1100,.72,1.03)
    flow.value=.29
    bed(spray,6170,1.3,.93).value=.087
    drive=pan(buses.ride)
    bed(drive,113,1.35,.77).value=.16
    room=bed(buses.city,264,.51,.57,'lowpass')
  }
  function enable(flag){
    clearTimeout(muter)
    cfg.sound=!!flag
    if(!flag){
      if(ctx){
        smooth(master.gain,0,.024)
        muter=setTimeout(()=>{if(!cfg.sound)ctx.suspend().catch(()=>{})},195)
      }
      return
    }
    try{
      if(!ctx)init()
      ctx.resume().catch(()=>{cfg.sound=false})
      nextUpdate=-1;nextBird=ctx.currentTime+1;nextCar=ctx.currentTime+.7
      smooth(master.gain,.82,.08)
    }catch(e){
      cfg.sound=false
      console.warn('Local audio could not start.',e)
    }
  }
  // Short, automatically retired one-shot sources. Schedule against the
  // audio clock so a slow frame does not shift note timing.
  function sound(dest,at,duration,peak,attack,source,panAmount=0){
    const output=panAmount?pan(dest,panAmount):dest
    const env=gain(output)
    env.gain.setValueAtTime(.00001,at)
    env.gain.linearRampToValueAtTime(peak,at+attack)
    env.gain.exponentialRampToValueAtTime(.00001,at+duration)
    if(source.type==='noise'){
      const src=ctx.createBufferSource()
      src.buffer=noise;src.loop=true
      src.connect(filtered(env,source.f,source.q??.88,source.filter))
      src.start(at,rnd(0,2.6));src.stop(at+duration+.005)
    }else{
      const src=ctx.createOscillator();src.type=source.type??'sine'
      src.frequency.setValueAtTime(source.f,at)
      if(source.end)src.frequency.exponentialRampToValueAtTime(source.end,at+duration*.67)
      src.connect(env);src.start(at);src.stop(at+duration+.005)
    }
  }
  function step(surface){
    if(!cfg.sound||!ctx||cfg.riding)return
    const now=ctx.currentTime
    if(now-lastStep<.139)return
    lastStep=now
    const panAmount=rnd(-.16,.16),bus=buses.steps
    const crunch=(delay,dur,f,amp,q=.81)=>sound(bus,now+delay,dur,amp,.006,{f:f*rnd(.86,1.14),type:'noise',q},panAmount)
    sound(bus,now,.128,.113,.009,{f:rnd(123,171),end:51},panAmount)
    if(surface==='gravel'){
      crunch(.01,.215,1700,.22)
      for(let j=0;j<7;j++)crunch(.015+j*.016,rnd(.028,.074),rnd(2250,5900),rnd(.065,.118),1.07)
    }else if(surface==='grass'){
      crunch(0,.21,480,.23)
      crunch(.046,.207,2300,.095)
    }else if(surface==='marble'){
      crunch(.01,.09,2450,.165)
      sound(bus,now+.006,.142,.04,.003,{f:rnd(440,570),end:319})
      crunch(.052,.087,1020,.13)
    }else{
      crunch(0,.134,830,.193)
      crunch(.055,.098,1930,.09)
    }
  }
  function music(now,audible){
    if(!audible){playing=false;return}
    if(!playing){playing=true;nextBeat=now+.02;beat=0}
    const interval=.19+(.016*(3.45-(cfg.rideSpeed??3.4)))
    if(nextBeat<now-.05)nextBeat=now+.016
    while(nextBeat<now+.29){
      const bar=waltz[Math.floor(beat/6)%waltz.length],i=beat%6
      const play=(n,v,d,type='triangle')=>sound(drive,nextBeat,interval*d,v,.023,{f:hz(n),type})
      if(!i)play(bar[0],.153,2.39)
      if(i===2||i===4){
        play(bar[1],.062,1.62);play(bar[2],.062,1.62)
      }
      const n=bar[3+i]
      if(n){
        const len=i!==5&&!bar[4+i]?3.07:1.59
        play(n,.108,len);play(n+12,.037,len,'sine')
      }
      if(i%2===0)sound(drive,nextBeat,.09,.048,.005,{f:678,type:'noise'})
      nextBeat+=interval;beat=(beat+1)%(waltz.length*6)
    }
  }
  function update(t,dt,eyePosition,inside){
    if(!cfg.sound||!ctx||ctx.state!=='running')return
    const now=ctx.currentTime
    if(now<nextUpdate)return
    nextUpdate=now+.059;indoors=!!inside
    const {x,y,z}=eyePosition,wx=cfg.weather??'Clear'
    const storm=wx==='Thunderstorms',rainy=storm||wx.endsWith('rain')
    const shelter=indoors?.085:1,night=(W.day??1)<.23
    const facing=W.camera?.rotation.y??0
    const direction=(dx,dz)=>clamp((dx*Math.cos(facing)-dz*Math.sin(facing))/Math.max(3,Math.hypot(dx,dz)),-.87,.87)
    for(const k in defaults)smooth(mix[k].gain,clamp(cfg.volumes?.[k]??defaults[k]),.04)
    const send=(k,v)=>smooth(buses[k].gain,v)
    send('steps',1);smooth(wet.gain,indoors?.42:0)
    send('nature',shelter*(night?.42:1))
    smooth(wind,(storm?.62:.28)*(.87+.22*Math.sin(t*.29)+.16*Math.sin(t*.77)))
    smooth(air,(storm?.047:.024)*(.8+.23*Math.cos(t*.51)))
    send('city',night?.61:1)
    smooth(room,indoors?.144:0)
    smooth(traffic,clamp(.39+Math.abs(z)/1350,.39,.83)*shelter)
    send('weather',rainy?(indoors?.17:1):0)
    smooth(rain,storm?.223:wx==='Heavy rain'?.179:.069)
    let distance=1e6,side=0
    for(const [fx,fy,fz,r] of W.fountains){
      const dx=fx-x,dz=fz-z
      const d=Math.max(0,Math.hypot(dx,fy-y,dz)-r*.67)
      if(d<distance){distance=d;side=direction(dx,dz)}
    }
    const nearby=clamp((62-distance)/53)/(1+distance*.067)
    send('water',nearby*shelter);smooth(spray.pan,side,.068)
    if(nearby>.13&&now>nextSplash){
      sound(spray,now,.146,.022,.006,{f:rnd(410,792),end:rnd(840,1480)})
      nextSplash=now+rnd(.08,.35)
    }
    if(now>nextBird&&!night&&!storm&&!indoors){
      const chirp=rnd(2090,3510),side=rnd(-.87,.87)
      for(let j=0;j<3;j++)sound(buses.nature,now+j*.182,.162,.024,.021,
        {f:chirp*rnd(.85,1.13),end:chirp*(j===1?.79:1.37)},side)
      nextBird=now+rnd(4.7,14.3)
    }
    if(now>nextCar&&!indoors){
      sound(buses.city,now,4.7,.031,1.05,{f:rnd(89,126),end:67},rnd(-.86,.86))
      nextCar=now+rnd(6,19)
    }
    if(storm&&!storming)thunderAt=now+1.1
    storming=storm
    if(storm&&now>=thunderAt){
      sound(buses.weather,now,3.95,1.18,.096,{type:'noise',f:167,q:1.15})
      sound(buses.weather,now+.24,5.33,.114,.34,{f:75,end:38})
      sound(buses.weather,now+.67,4.9,.95,.26,{type:'noise',f:89,q:.63})
      thunderAt=now+rnd(9,19)
    }
    const dx=928.1-x,dz=37.65-z,d=Math.hypot(dx,dz,y-W.ground(928.1,37.65))
    const ride=cfg.riding?1:clamp((81-d)/70)/(1+Math.max(0,d-7)*.051)
    const running=(cfg.rideSpeed??3.4)>0
    send('ride',running?shelter*ride:0)
    smooth(drive.pan,cfg.riding?0:direction(dx,dz))
    music(now,running&&ride>.012)
  }
  return {enable,step,update}
}
