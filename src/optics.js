// Photographic controls use the actual depth buffer. Balanced and Low render directly by default.
import {T,clamp,stone} from './kit.js'
import {texture,facade} from './land.js'
export function optics(W,cfg){
 let {renderer:r,camera,scene}=W
 W.draw=()=>r.render(scene,camera)
 if(W.gpu)return
 const grain=texture('grain.webp',T.NoColorSpace)
 const storm={value:0},ice={value:0},afterDark={value:0}
 W.anim.push(()=>{
  storm.value=/rain|storm/.test(cfg.weather)?1:0
  ice.value=cfg.weather.includes('snow')?(cfg.weather==='Heavy snow'?.93:.53):0
  afterDark.value=1-W.day
 })
 const seasonal=s=>{
  Object.assign(s.uniforms,{surfTexture:{value:grain},wetness:storm,ice,afterDark})
  s.vertexShader='varying vec3 exteriorPos;varying vec3 surfaceAxis;\n'+s.vertexShader.replace('#include <project_vertex>',`
   vec4 localCoord=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    localCoord=instanceMatrix*localCoord;
   #endif
   surfaceAxis=inverseTransformDirection(transformedNormal,viewMatrix);
   exteriorPos=(modelMatrix*localCoord).xyz;
   #include <project_vertex>
  `)
  s.fragmentShader='varying vec3 exteriorPos;varying vec3 surfaceAxis;uniform float wetness,ice,afterDark;uniform sampler2D surfTexture;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   vec3 absN=abs(surfaceAxis);
   vec2 pat=absN.y>.69?exteriorPos.xz:absN.z>.65?exteriorPos.xy:exteriorPos.zy;
   vec3 grit=texture2D(surfTexture,pat*.31).rgb;
   vec3 p=exteriorPos;
   float openAir=step(-.2,p.y)*(1.-step(abs(p.x+110.45),24.9)*step(abs(p.z+906.),12.85)*step(p.y,30.));
   float exposed=openAir*max(surfaceAxis.y,0.);
   float powder=ice*smoothstep(.54,.95,exposed)*smoothstep(.22,.5,grit.r);
   diffuseColor.rgb=mix(diffuseColor.rgb*(.89+.214*grit.b)*(1.-.24*wetness*exposed),vec3(.93,.955,.98),powder);
   roughnessFactor=mix(roughnessFactor,.155,wetness*exposed*smoothstep(.36,.65,grit.r));
   vec2 dxz=exteriorPos.xz;
   float uplight=max(max(1.-smoothstep(28.,72.,length(dxz-vec2(-1292.,23.5))),1.-smoothstep(11.,28.,length(dxz-vec2(3.,1.)))),max(1.-smoothstep(.69,1.15,length((dxz-vec2(2284.,-36.))/vec2(65.,135.))),1.-smoothstep(.61,1.26,length((dxz-vec2(-110.,-906.))/vec2(44.,26.)))));
   totalEmissiveRadiance+=afterDark*uplight*diffuseColor.rgb*vec3(.78,.642,.427)*openAir;
  `)
 }
 stone.onBeforeCompile=seasonal;facade.onBeforeCompile=seasonal
 const output=new T.Scene(),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 let target,sz=new T.Vector2()
 const uniforms={colorBuffer:{value:null},depthBuffer:{value:null},pixel:{value:new T.Vector2()},nearFar:{value:new T.Vector2()},aperture:{value:0},focus:{value:20}}
 const m=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:`
 varying vec2 at;
 void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 at;
 uniform sampler2D colorBuffer,depthBuffer;
 uniform vec2 pixel,nearFar;
 uniform float aperture,focus;
 float distanceAt(vec2 u){
   float a=nearFar.x,b=nearFar.y;
   return a*b/(b-texture2D(depthBuffer,u).x*(b-a));
 }
 void main(){
   float depth=distanceAt(at);
   float disc=clamp(aperture*abs(1.-focus/depth),0.,1.);
   vec3 orig=texture2D(colorBuffer,at).rgb,blur=orig;
   vec3 glow=max(orig-1.,0.);
   float ao=0.;
   for(int j=0;j<12;j++){
     float a=float(j)*2.39996;
     vec2 off=vec2(cos(a),sin(a))*sqrt(float(j)+1.)*pixel;
     vec3 neighbor=texture2D(colorBuffer,at+off*(.32+disc*2.35)).rgb;
     blur+=neighbor;
     glow+=max(texture2D(colorBuffer,at+off*3.8).rgb-1.24,0.);
     float delta=(depth-distanceAt(at+off*1.93))/max(depth,.2);
     ao+=smoothstep(.009,.032,delta)*(1.-smoothstep(.055,.17,delta));
   }
   gl_FragColor=vec4((mix(orig,blur/13.,smoothstep(0.,.4,disc))*(1.-.039*ao)+.005*glow)*(1.-.16*dot(at-.5,at-.5)),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`})
 output.add(new T.Mesh(new T.PlaneGeometry(2,2),m))
 W.draw=()=>{
  if(cfg.quality<3&&!cfg.aperture){
   if(target){target.dispose();target=null}
   r.render(scene,camera);return
  }
  r.getDrawingBufferSize(sz)
  if(!target)target=new T.WebGLRenderTarget(sz.x,sz.y,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(sz.x,sz.y)})
  target.setSize(sz.x,sz.y)
  uniforms.depthBuffer.value=target.depthTexture;uniforms.colorBuffer.value=target.texture
  uniforms.pixel.value.set(1/sz.x,1/sz.y);uniforms.nearFar.value.set(camera.near,camera.far)
  uniforms.focus.value=cfg.focus;uniforms.aperture.value=cfg.aperture
  r.setRenderTarget(target);r.render(scene,camera);r.setRenderTarget(null);r.render(output,quadCam)
 }
}
