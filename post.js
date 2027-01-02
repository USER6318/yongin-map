// Lighting balance, view-fitted shadows, ambient occlusion and final grading.
const sunDirection=new T.Vector3(-.4,.8,.3).normalize(),shadowSpot=new T.Vector3(Infinity,0,0)
let shadowReach=0
scene.add(sun.target)
sun.shadow.mapSize.set(lite?2048:4096,lite?2048:4096)
sun.shadow.map?.dispose();sun.shadow.map=null
sun.shadow.bias=-.0004;sun.shadow.normalBias=.012;sun.shadow.radius=1.6
// applyWeather() decides time and cloud; this turns them into a balanced exposure.
function matchLight(){
 sunDirection.copy(sun.position).sub(sun.target.position)
 if(sun.position.lengthSq()>1)sunDirection.copy(sun.position).normalize()
 shadowSpot.x=Infinity
 wet.uniforms.day.value.set(0,0,0,0)
 if(night){renderer.toneMappingExposure=2.1;daylight.material.color.setScalar(1);return}
 const cloud=(report?.cloud_cover??0)/100,grey=wetRoad||report?.snowfall>0?1:cloud
 sun.intensity=mix(4.3,1.1,grey*grey)
 sun.color.set(sunDirection.y<.3?0xffcf9c:0xfff1dc)
 hemi.intensity=mix(1.05,1.6,grey);hemi.color.set(0xcfe2f7);hemi.groundColor.set(0x8a8468)
 renderer.toneMappingExposure=1.08
 daylight.material.color.setScalar(1.15)
 if(walking){
  if(scene.fog)wet.uniforms.day.value.set(scene.fog.color.r,scene.fog.color.g,scene.fog.color.b,1)
  const haze=new T.Color(0xb9cbd8).lerp(new T.Color(0xb4babf),grey)
  if(scene.fog&&scene.fog.density<.03){scene.fog.density=.0135;scene.fog.color.copy(haze)}
 }else scene.background=new T.Color(0x24301c)
}
function fitShadow(view){
 let x,z,y,reach
 if(walking){
  const p=driving?car.position:eyes.position
  reach=13;x=p.x-Math.sin(yaw)*5;z=p.z-Math.cos(yaw)*5;y=p.y
 }else{reach=T.MathUtils.clamp(56/zoom,9,58);x=cx;z=cz;y=cy}
 if(Math.hypot(x-shadowSpot.x,z-shadowSpot.z)<reach*.16&&Math.abs(reach/shadowReach-1)<.2&&!renderer.shadowMap.needsUpdate)return
 // Snap to texels so edges do not crawl while the view moves.
 shadowSpot.set(x,y,z);shadowReach=reach
 sun.target.position.set(x,y,z);sun.target.updateMatrixWorld()
 sun.position.copy(sun.target.position).addScaledVector(sunDirection,90)
 Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:20,far:170})
 sun.shadow.camera.updateProjectionMatrix()
 renderer.shadowMap.needsUpdate=true
}
const quad=new T.Mesh(new T.PlaneGeometry(2,2)),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
quad.frustumCulled=false
const quadVertex='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}'
const depthGLSL=`uniform sampler2D tDepth;uniform mat4 inv;
vec3 at(vec2 uv){vec4 p=inv*vec4(vec3(uv,textureLod(tDepth,uv,0.).r)*2.-1.,1.);return p.xyz/p.w;}`
const shadeMat=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tDepth:{value:null},inv:{value:new T.Matrix4()},proj:{value:new T.Matrix4()},texel:{value:new T.Vector2()},radius:{value:.3}},vertexShader:quadVertex,
 fragmentShader:depthGLSL+`uniform mat4 proj;uniform vec2 texel;uniform float radius;varying vec2 vUv;
 void main(){
  if(texture2D(tDepth,vUv).r>=1.){gl_FragColor=vec4(1.);return;}
  vec3 p=at(vUv),r=at(vUv+vec2(texel.x,0.)),l=at(vUv-vec2(texel.x,0.)),u=at(vUv+vec2(0.,texel.y)),d=at(vUv-vec2(0.,texel.y));
  vec3 dx=abs(r.z-p.z)<abs(p.z-l.z)?r-p:p-l,dy=abs(u.z-p.z)<abs(p.z-d.z)?u-p:p-d;
  vec3 n=normalize(cross(dx,dy));
  float spin=fract(52.9829189*fract(dot(mod(gl_FragCoord.xy,4.),vec2(.06711056,.00583715)*37.)))*6.2832,sum=0.;
  for(int i=0;i<14;i++){
   float t=(float(i)+.5)/14.,a=spin+float(i)*2.39996,z=1.-t*.92,s=sqrt(1.-z*z);
   vec3 v=vec3(s*cos(a),s*sin(a),z);vec3 up=abs(n.z)<.99?vec3(0.,0.,1.):vec3(1.,0.,0.);
   vec3 tx=normalize(cross(up,n));v=tx*v.x+cross(n,tx)*v.y+n*v.z;
   vec3 q=p+v*radius*mix(.12,1.,fract(float(i)*.618+.2));
   vec4 c=proj*vec4(q,1.);vec2 uv=c.xy/c.w*.5+.5;
   float gap=at(uv).z-q.z;
   sum+=step(radius*.03,gap)*smoothstep(0.,1.,radius*1.6/max(gap,.0001))*(gap<radius*3.?1.:0.);
  }
  gl_FragColor=vec4(vec3(1.-sum/14.),1.);
 }`})
const gradeMat=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tColor:{value:null},tShade:{value:null},tDepth:{value:null},inv:{value:new T.Matrix4()},texel:{value:new T.Vector2()},strength:{value:1},edge:{value:0},tol:{value:.1},reach:{value:1e4}},vertexShader:quadVertex,
 fragmentShader:depthGLSL+`uniform sampler2D tColor,tShade;uniform vec2 texel;uniform float strength,edge,tol,reach;varying vec2 vUv;
 void main(){
  float z=at(vUv).z,sum=0.,w=0.;
  for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 uv=vUv+(vec2(float(i),float(j))+.5)*texel;float k=abs(at(uv).z-z)<tol?1.:.02;sum+=texture2D(tShade,uv).r*k;w+=k;}
  vec3 c=max(texture2D(tColor,vUv).rgb,0.);
  // Depth is too coarse for contact shadows on distant hills.
  c*=mix(1.,pow(sum/w,1.5),strength*(1.-smoothstep(reach*.5,reach,-z)));
  // Camera-like response: slightly lower saturation and a gentle lens falloff.
  float g=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(g),c,.93);
  c*=1.-edge*dot(vUv-.5,vUv-.5);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
let colorTarget,shadeTarget,compiled=false
const drawSize=new T.Vector2()
function drawQuad(mat,target){
 quad.material=mat;renderer.setRenderTarget(target);renderer.render(quad,flat)
}
present=view=>{
 const p=driving?car.position:eyes.position,world=indoors?inside:scene
 if(indoors)renderer.toneMappingExposure=1.02
 else{
 if(walking)scatterGrass(p.x,p.z)
 blades.visible=walking
 if(forestDetail(walking?p.x:cx,walking?p.z:cz,walking?(lite?3:9):zoom>3.2?Math.min(12,40/zoom):-99))renderer.shadowMap.needsUpdate=true
 if(!night)fitShadow(view)
 }
 view.updateMatrixWorld()
 sunView.copy(sunDirection).transformDirection(view.matrixWorldInverse)
 if(lite){renderer.render(world,view);return}
 renderer.getDrawingBufferSize(drawSize)
 const {x:w,y:h}=drawSize
 if(!colorTarget||colorTarget.width!==w||colorTarget.height!==h){
  colorTarget?.depthTexture.dispose();colorTarget?.dispose();shadeTarget?.dispose()
  colorTarget=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)})
  shadeTarget=new T.WebGLRenderTarget(w,h,{depthBuffer:false})
 }
 renderer.setRenderTarget(colorTarget)
 // Queue every shader first so the driver can build them in parallel.
 if(!compiled&&!indoors){compiled=true;renderer.compile(scene,view)}
 renderer.render(world,view)
 const a=shadeMat.uniforms,b=gradeMat.uniforms
 a.tDepth.value=b.tDepth.value=colorTarget.depthTexture
 a.inv.value.copy(view.projectionMatrixInverse);b.inv.value.copy(view.projectionMatrixInverse);a.proj.value.copy(view.projectionMatrix)
 a.texel.value.set(1/w,1/h);b.texel.value.set(1/w,1/h)
 a.radius.value=indoors?.07:walking?.16:T.MathUtils.clamp(1.5/zoom,.16,.75);b.tol.value=a.radius.value
 b.tColor.value=colorTarget.texture;b.tShade.value=shadeTarget.texture
 b.strength.value=indoors?.75:night?.5:.85;b.edge.value=walking?.42:0;b.reach.value=walking?50:1e4
 drawQuad(shadeMat,shadeTarget);drawQuad(gradeMat,null)
}
// Gets the 3D view ready while the map is still on screen: the shaders (the driver
// builds them in the background), then the textures, and then one object of every
// kind is drawn out of sight, since the first use of a shader is slow as well.
// What only a walker sees comes last, so the 3D map need not wait for it.
const warmEye=new T.PerspectiveCamera()
const warmTarget=lite?null:new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)})
const warmShade=new T.WebGLRenderTarget(4,4,{depthBuffer:false})
const walkOnly=o=>{for(let p=o;p;p=p.parent)if(p===blades||p===daylight||streetLights.includes(p))return true;return false}
function warmList(){
 const list=[]
 scene.traverse(o=>{
  if(!(o.isMesh||o.isSprite)||!o.layers.test(warmEye.layers)||o.isInstancedMesh&&!o.count&&o!==blades)return
  if(!walkOnly(o))for(let p=o;p;p=p.parent)if(!p.visible)return
  list.push(o)
 })
 return list
}
function requestShaders(list){
 renderer.setRenderTarget(warmTarget)
 const mats=renderer.compile({traverse:f=>list.forEach(f),traverseVisible(){}},warmEye,scene)
 renderer.setRenderTarget(null)
 if(!lite)for(const m of [shadeMat,gradeMat]){
  quad.material=m;renderer.setRenderTarget(m===shadeMat?warmTarget:null)
  for(const q of renderer.compile(quad,flat))mats.add(q)
 }
 renderer.setRenderTarget(null)
 return [...mats]
}
const mapOnly=()=>!walking&&overhead
// Asked for now, they build while the remaining scripts run.
const shadersAsked=(async()=>{
 for(const end=performance.now()+8000;!night&&!textures.skyLight.image&&performance.now()<end;)await new Promise(r=>setTimeout(r,20))
 if(mapOnly()&&aerial)requestShaders(warmList())
})()
async function warmUp(progress,wanted=()=>''){
 const rest=(ms=0)=>new Promise(r=>setTimeout(r,ms)),program=m=>renderer.properties.get(m).currentProgram
 await shadersAsked
 if(!mapOnly())return
 const list=warmList(),mats=requestShaders(list),since=performance.now()
 for(let left=mats;left.length&&performance.now()-since<60000;){
  left=left.filter(m=>program(m)&&!program(m).isReady())
  progress(.6*(1-left.length/mats.length))
  if(left.length)await rest(30)
  if(!mapOnly())return
 }
 for(const t of Object.values(textures))if(t.image&&t!==textures.sky){renderer.initTexture(t);await rest();if(!mapOnly())return}
 // The graphics card works behind the page; do not let steps pile up there.
 const gl=renderer.getContext(),settle=async()=>{
  const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()
  for(const end=performance.now()+20000;gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED&&performance.now()<end&&mapOnly();)await rest(8)
  gl.deleteSync(fence)
 }
 const draw=(shown,shadow)=>{
  const kept=shown.map(o=>[o.visible,o.frustumCulled,o.children,o.count,o.boundingSphere]),all=scene.children,auto=scene.matrixWorldAutoUpdate
  const lights=[];scene.traverseVisible(o=>{if(o.isLight)lights.push(o)})
  // The scene itself is drawn, for its lights and fog, with only these in it.
  scene.children=[...lights,...shown];scene.matrixWorldAutoUpdate=false
  for(const o of shown){o.visible=true;o.frustumCulled=false;o.children=[];if(o.isInstancedMesh)o.count=1}
  renderer.shadowMap.needsUpdate=shadow
  try{renderer.setRenderTarget(warmTarget);renderer.render(scene,warmEye)}
  finally{
   renderer.setRenderTarget(null)
   if(lite)renderer.clear()
   shown.forEach((o,n)=>{
    [o.visible,o.frustumCulled,o.children]=kept[n]
    // Drawing one copy measured only that copy; the size of all is found again later.
    if(o.isInstancedMesh)[,,,o.count,o.boundingSphere]=kept[n]
   })
   scene.children=all;scene.matrixWorldAutoUpdate=auto;renderer.shadowMap.needsUpdate=true
  }
 }
 const size=o=>o.geometry.attributes.position.count
 const kinds=objects=>{
  const groups=new Map()
  for(const o of objects){
   const key=[].concat(o.material).map(m=>program(m)?.id)+(o.isInstancedMesh?'i':'')+(o.castShadow?'s':'')
   if(!groups.has(key)||size(groups.get(key))>size(o))groups.set(key,o)
  }
  return [...groups.values()]
 }
 const run=async(steps,from,to,stop=()=>false)=>{
  for(let k=0;k<steps.length;k++){
   draw(steps[k],steps[k].shadow===true)
   await settle()
   progress(from+(to-from)*(k+1)/steps.length)
   if(!mapOnly()||stop())return false
  }
  return true
 }
 const onMap=list.filter(o=>!walkOnly(o)),first=kinds(onMap),casters=first.filter(o=>o.castShadow);casters.shadow=true
 const pressed=()=>!!wanted(),forMap=()=>/viewMode|photo/.test(wanted())
 compiled=true
 if(!lite){
  for(const m of [shadeMat,gradeMat])m.uniforms.tDepth.value=warmTarget.depthTexture
  gradeMat.uniforms.tColor.value=gradeMat.uniforms.tShade.value=textures.skyLight
  drawQuad(shadeMat,warmShade);drawQuad(gradeMat,null);renderer.clear()
 }
 if(!await run([casters,...first.map(o=>[o])],.6,.85))return
 const walk=list.filter(walkOnly)
 if(!forMap()){
  if(textures.sky.image&&!night)renderer.initTexture(textures.sky)
  await run(kinds(walk).map(o=>[o]),.85,.9,forMap)
  if(pressed()&&!forMap()||!mapOnly())return
 }
 // The 3D map shows every shape at once. Uploaded in small lots here, they do not
 // freeze the page for seconds at its first picture; the total wait is the same.
 const lots=Array.from({length:Math.ceil(onMap.length/60)},(_,k)=>onMap.slice(k*60,k*60+60))
 await run(lots,.9,1,()=>pressed()&&!forMap())
}
applyWeather()
if(walking){resetMotion();dirty=true}else draw()
