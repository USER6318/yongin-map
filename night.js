let night=false,driving=false,velocity=0
const lamps=[],decor=new T.Group(),car=new T.Group(),hemi=scene.children.find(o=>o.isHemisphereLight)
scene.add(decor,car)
decor.visible=car.visible=false
function paint(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h
 fn(c.getContext('2d'))
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex
}
const halo=paint(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 for(const [u,v] of [[0,1],[.06,.8],[.19,.29],[.5,.08],[1,0]])g.addColorStop(u,'rgba(255,255,255,'+v+')')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
function glow(parent,x,y,z,size,color){
 const s=new T.Sprite(new T.SpriteMaterial({map:halo,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 s.position.set(x,y,z);s.scale.setScalar(size);parent.add(s)
}
function piece(parent,x,y,z,w,h,d,color,lit=false,geo=cube){
 const o=new T.Mesh(geo,lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.38}))
 o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
}
const panes=paint(1024,128,c=>{
 c.fillStyle='#111e31';c.fillRect(0,0,1024,128)
 for(let i=0;i<16;i++){
  c.fillStyle=['#ffe2ab','#ffbd68','#18334a','#152941','#92d9f9'][Math.floor(rand()*5)]
  c.fillRect(i*64+4,6,56,115)
  c.fillStyle='#152638';c.fillRect(i*64,29,64,5)
  c.fillStyle='#12182777';c.fillRect(i*64,55,64,70*rand())
 }
})
const windows3d=targets.filter(o=>[glass,0x286496].includes(o.material.color.getHex())&&o.scale.x>1)
const litGlass=new T.MeshBasicMaterial({map:panes})
windows3d.forEach(o=>o.userData.day=o.material)
const walkSamples=gateWalk.getSpacedPoints(110)
for(const [index,{samples,width}] of streets.entries()){
 for(let j=4;j<samples.length-1;j+=9){
  const p=samples[j],v=samples[j+1].clone().sub(p).normalize(),sign=j%2?1:-1
  // Beyond the footway where there is one.
  const spec=footways.find(f=>f.road===index&&f.side===-sign),off=width/2+(spec?.turf?.07:spec?(spec.outs?.[j]||0)+(spec.more?.[j]||0)+(spec.hedge||0)+spec.width+.05:.08)
  const x=p.x+sign*v.z*off,z=p.z-sign*v.x*off,y=ground(x,z)+.09
  if(streets.some(st=>st.samples!==samples&&st.samples.some(q=>Math.hypot(q.x-x,q.z-z)<st.width*.5+.06)))continue
  if(walkSamples.some(q=>Math.hypot(q.x-x,q.z-z)<.24))continue
  if(pads.slice(-12).some(pad=>padDistance(x,z,pad)<.05))continue
  if(yards.some(y=>yardGap(y,x,z)<.05)||stairways.some(s=>padDistance(x,z,[(s.a[0]+s.b[0])/2,(s.a[1]+s.b[1])/2,0,s.width/2,s.run/2,Math.atan2(s.dx,s.dz)])<.12))continue
  if(padDistance(x,z,northSites[stairsId])<.45||northTerraces.some(p=>padDistance(x,z,p)<.06)||padDistance(x,z,upperLotBounds)<.16)continue
  if(padDistance(x,z,lotBounds)<.08)continue
  if(lamps.some(l=>Math.hypot(l.x-x,l.z-z)<1.18))continue
  const color=j%2===0?0x8de4ff:0xffbc6d
  const l=new T.Vector3(x,y+.61,z);l.tint=new T.Color(color);lamps.push(l)
  // Brown cast posts along the ring road, Inseong lane and the avenue (Roadview).
  const cast=[0,10,11].includes(index),tone=cast?0x5b382b:0x6d7274
  piece(decor,x,y+.26,z,.012,.69,.012,tone)
  if(cast){piece(decor,x,y,z,.034,.17,.034,tone);piece(decor,x,y+.1,z,.024,.03,.024,tone);piece(decor,x,y+.2,z,.019,.02,.019,tone)}
  piece(decor,x,y+.61,z,.085,.022,.045,0xf4f1e6,true)
  glow(decor,x,y+.61,z,.95,color)
  if(j%4===0&&!cast){
   const banner=piece(decor,x,y+.37,z,.135,.26,.016,0xffffff,true)
   banner.rotation.y=Math.atan2(v.x,v.z)
   banner.material.map=paint(128,256,c=>{
    c.fillStyle='#07546a';c.fillRect(0,0,128,256);c.fillStyle='#d6fcff';c.font='bold 48px Arial';c.fillText('YU',24,72)
    c.font='bold 21px sans-serif';c.fillText('용인대학교',10,215)
   })
  }
 }
}
const lightPos=Array.from({length:14},()=>new T.Vector3()),tints=lightPos.map(()=>new T.Color())
const wet=new T.ShaderMaterial({
 side:T.DoubleSide,uniforms:{day:{value:new T.Vector4()},lp:{value:lightPos},tint:{value:tints}},
 vertexShader:`varying vec3 wp;void main(){wp=position;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 fragmentShader:`varying vec3 wp;uniform vec4 day;uniform vec3 lp[14];uniform vec3 tint[14];
 float noise(vec2 p){return fract(sin(dot(floor(p),vec2(17.31,42.77)))*43758.54);}
 void main(){
 vec3 eye=cameraPosition-wp;float dist=length(eye);
 float n=noise(wp.xz*410.)-.5;float r=noise(wp.xz*95.)-.5;
 vec3 base=vec3(.007,.012,.021)*(1.+.55*n+.25*r);
 float glance=pow(1.-clamp(eye.y/max(dist,.001),0.,1.),3.);
 base=mix(base,vec3(.062,.064,.066)*(1.+.5*n)+day.rgb*glance*.2,day.a);
 vec2 ray=normalize(-eye.xz);
 for(int i=0;i<14;i++){
 vec3 l=lp[i]-wp;
 float across=abs(l.x*ray.y-l.z*ray.x+.042*n+.023*r);
 float ahead=dot(l.xz,ray);
 float spec=exp(-across*22.)*smoothstep(-.1,.18,ahead)/(1.+ahead*ahead*1.6);
 float pool=exp(-length(l.xz)*(i>=12?15.:5.));
 base+=tint[i]*(spec*(.51+n*.31)+pool*.29);
 }
 gl_FragColor=vec4(mix(base,mix(vec3(.042,.076,.14),day.rgb,day.a),smoothstep(2.,mix(17.,38.,day.a),dist)),1.);
 #include <colorspace_fragment>
 }`
})
for(const o of asphalt)o.userData.dry=o.material
const head=new T.SpotLight(0xffedd0,1.6,3.6,.58,.76,1.4)
scene.add(head,head.target);head.visible=false
function shine(){
 const p=driving?car.position:eyes.position
 lamps.sort((a,b)=>a.distanceToSquared(p)-b.distanceToSquared(p))
 for(let i=0;i<14;i++){lightPos[i].copy(lamps[i]);tints[i].copy(lamps[i].tint);if(!night)tints[i].setRGB(.13,.17,.21)}
 if(driving){
  for(let i=0;i<2;i++){
   lightPos[12+i].set(i?.083:-.083,.085,.22).applyMatrix4(car.matrixWorld)
   tints[12+i].set(0xff2410)
  }
 }
 head.position.copy(p);head.position.y+=driving?.16:0
 head.target.position.copy(head.position).add(new T.Vector3(-Math.sin(yaw),-.14,-Math.cos(yaw)))
}
function lighting(on){
 night=on;decor.visible=true;head.visible=on;for(const o of decor.children)if(o.isSprite)o.visible=on
 scene.background=on?new T.Color(0x15263f):sky
 scene.fog=on?new T.FogExp2(0x233957,.082):mist
 sun.intensity=on?.12:2.15;hemi.intensity=on?.26:1.85
 hemi.color.set(on?0x8db4ff:0xfaffff)
 hemi.groundColor.set(on?0x69476e:0xcadacd)
 windows3d.forEach(o=>o.material=on?litGlass:o.userData.day)
 asphalt.forEach(o=>o.material=on?wet:o.userData.dry)
 dirty=true
}
const bodyPart=(...args)=>piece(car,...args)
bodyPart(0,.078,0,.2,.087,.44,0xe6e1d4)
bodyPart(0,.128,-.008,.177,.066,.246,0x152d45)
bodyPart(0,.164,-.007,.168,.012,.178,0xe1ded0)
bodyPart(0,.086,.222,.188,.05,.009,0x101521)
bodyPart(0,.151,.192,.226,.009,.045,0x343d4b)
bodyPart(0,.062,.23,.058,.019,.006,0xd4e7ec,true)
for(const s of [-1,1]){
 bodyPart(.07*s,.135,.19,.008,.038,.014,0x202736)
 bodyPart(.109*s,.12,-.079,.031,.014,.022,0x233443)
 for(const z of [-.14,.14]){
  const tire=bodyPart(.094*s,.042,z,.04,.024,.04,0x10131a,false,new T.CylinderGeometry(1,1,1,20));tire.rotation.z=Math.PI/2
 }
 for(const a of [.05,.079]){
  bodyPart(a*s,.091,.229,.012,.012,.005,0xff4935,true,new T.SphereGeometry(1,16,8))
  glow(car,a*s,.091,.24,.126,0xff2911)
 }
 bodyPart(.067*s,.085,-.223,.058,.018,.008,0xffffdf,true)
 glow(car,.05*s,.032,.23,.082,0x44fcff)
}
const cabin=new T.PointLight(0xc3e8ff,.085,.95)
cabin.position.set(0,.42,.36);car.add(cabin)
function park(){
 let best=Infinity
 for(const {samples} of streets)for(let j=2;j<samples.length-2;j++){
  const p=samples[j],d=p.distanceToSquared(new T.Vector3(eyes.position.x,0,eyes.position.z))
  if(d>=best||!clearAt(p.x,p.z))continue
  best=d;car.position.copy(p)
  const v=samples[j+1].clone().sub(p)
  yaw=Math.atan2(-v.x,-v.z)+(+spawn.value===11?Math.PI:0)
 }
 velocity=0;ride(0,0,0)
}
function toggleDrive(on){
 if(driving===on)return
 driving=car.visible=on;keys.clear();drag=null;edgeTurn=0
 if(on)freeMouse()
 document.body.classList.toggle('driving',on)
 $('#vehicle').textContent=on?'하차':'주행'
 $('#hint').textContent=on?'W 가속 · S 제동 / 후진 · A D 조향 · Esc 지도':walkHelp()
 if(on)park()
 else{eyes.position.copy(car.position);eyes.position.y+=.165;pitch=0}
 dirty=true
}
function ride(dt,f,r){
 if(!dt||f||r||velocity){
 velocity=T.MathUtils.clamp(velocity+dt*f*(velocity*f<0?1.8:.72),-.48,1.52)
 if(!f)velocity=Math.sign(velocity)*Math.max(0,Math.abs(velocity)-dt*.54)
 yaw-=dt*r*1.48*(velocity<0?-1:1)
 const p=car.position,dx=-Math.sin(yaw),dz=-Math.cos(yaw)
 let x=p.x+dx*velocity*dt,z=p.z+dz*velocity*dt
 const nose=velocity<0?-.21:.21
 if(clearAt(x,z)&&clearAt(x+dx*nose,z+dz*nose)&&paths.some(q=>Math.hypot(q.x-x,q.z-z)<.44))p.set(x,floorAt(x,z)+.007,z)
 else velocity=0
 const slope=(floorAt(p.x+dx*.19,p.z+dz*.19)-floorAt(p.x-dx*.19,p.z-dz*.19))/.38
 car.rotation.set(Math.atan(slope),yaw,0,'YXZ');car.updateMatrixWorld()
 $('#speed').innerHTML=Math.round(Math.abs(velocity)*36)+' <small>km/h</small>'
 dirty=true
 }
}
function chase(){
 const p=car.position,x=Math.sin(yaw),z=Math.cos(yaw)
 eyes.position.set(p.x+x*.83,p.y+.36,p.z+z*.83)
 eyes.position.y=Math.max(eyes.position.y,ground(eyes.position.x,eyes.position.z)+.21)
 eyes.lookAt(p.x-x*.71,p.y+.135+Math.sin(car.rotation.x)*.55,p.z-z*.71)
}
$('#drive').onclick=()=>{setWalking(true);toggleDrive(true);renderWalk()}

$('#vehicle').onclick=()=>toggleDrive(!driving)
