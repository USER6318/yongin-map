'use strict'
// Texture data is embedded so the campus can still be opened via file://.
const loader=new T.TextureLoader(), textures={}
for(const [name,url] of Object.entries(textureURLs)){
 const tex=loader.load(url,()=>{dirty=true;renderer.shadowMap.needsUpdate=true;if(!walking)draw()})
 tex.colorSpace=/Diffuse|sky/.test(name)?T.SRGBColorSpace:T.NoColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
 textures[name]=tex
}
textures.sky.mapping=T.EquirectangularReflectionMapping
// Reflections need far less detail than the sky itself, so they use a small copy.
// Made from the full picture they took 800 MB of graphics memory.
textures.skyLight.mapping=T.EquirectangularReflectionMapping
// The sky fills the view at about its own size: no smaller copies are needed.
textures.sky.generateMipmaps=false;textures.sky.minFilter=T.LinearFilter
function surface(name,tone,strength){
 const mat=new T.MeshStandardMaterial({map:textures[name+'_Diffuse'],normalMap:textures[name+'_nor_gl'],roughnessMap:textures[name+'_Rough'],color:tone,normalScale:new T.Vector2(strength,strength),side:T.DoubleSide})
 return mat
}
const pavement=surface('asphalt_02',0xb9bec4,.63),stone=surface('concrete_wall_004',0xfff7ee,.38),brick=surface('brick_wall_001',0xe0ccc2,.44)
const dryGrass=surface('grass_path_2',0xa5bb82,.68)
land.material=dryGrass
const terrainUV=terrain.attributes.uv
for(let i=0;i<terrainUV.count;i++)terrainUV.setXY(i,terrainUV.getX(i)*74,terrainUV.getY(i)*74)
for(const m of asphalt)m.userData.dry=pavement
// Footways: granite kerbs with dark or red block paving, as on Roadview.
{
 const blocks=(a,tones)=>{
  const tex=paint(512,512,c=>{
   c.fillStyle=a;c.fillRect(0,0,512,512)
   for(let j=0;j<16;j++)for(let i=-1;i<8;i++){c.fillStyle=tones[(j*5+i*3+8)%4];c.fillRect(i*64+j%2*32,32*j,61,29)}
  })
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8
  return new T.MeshStandardMaterial({map:tex,roughness:.93,side:T.DoubleSide})
 }
 const kerb=stone.clone();kerb.color.set(0xe4e0d8)
 const planks=new T.MeshStandardMaterial({roughness:.85,side:T.DoubleSide,map:paint(256,256,c=>{for(let j=0;j<8;j++){c.fillStyle=['#76818a','#6b7680','#7f8a92','#717c85'][j%4];c.fillRect(0,j*32,256,31);c.fillStyle='#3c444a';c.fillRect(0,j*32+30,256,2)}})})
 planks.map.wrapS=planks.map.wrapT=T.RepeatWrapping
 const kinds={kerb,dark:blocks('#2f2c2c',['#4d4749','#575050','#4a4546','#524b4a']),red:blocks('#4d3029',['#8f5546','#9c6151','#874e41','#95594a']),wood:planks}
 scene.traverse(o=>{if(kinds[o.userData.paving])o.material=kinds[o.userData.paving]})
 for(const y of yards)if(y.name==='plaza'){
  const tex=paint(512,512,c=>{c.fillStyle='#8f8b82';c.fillRect(0,0,512,512);for(let j=0;j<8;j++)for(let i=0;i<8;i++){c.fillStyle=['#c9c4b8','#c2bdb1','#cec9bd','#bdb8ac'][(i*3+j*5+(i*j)%3)%4];c.fillRect(i*64+2,j*64+2,60,60)}})
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8
  y.mesh.material=new T.MeshStandardMaterial({map:tex,roughness:.88});y.mesh.userData.dry=y.mesh.material
 }
}
const frameMat=new T.MeshStandardMaterial({color:0x5a6369,metalness:.58,roughness:.35})
const windowMat=new T.MeshStandardMaterial({color:0x7993a1,metalness:.7,roughness:.155,envMapIntensity:1.45})
const frameMatrices=[]
function trim(o,x,y,z,w,h,d){
 const m=new T.Matrix4().makeRotationY(o.rotation.y).setPosition(o.position)
 m.multiply(new T.Matrix4().makeTranslation(x,y,z)).scale(new T.Vector3(w,h,d));frameMatrices.push(m)
}
const masonry=new Map()
function tiledBox(o,unit){
 const {x,y,z}=o.scale,key=[x,y,z,unit].join()
 if(!masonry.has(key)){
  const g=cube.clone(),uv=g.attributes.uv
  for(let j=0;j<24;j++){
   const face=Math.floor(j/8)
   uv.setXY(j,uv.getX(j)*(face===0?z:x)/unit,uv.getY(j)*(face===1?z:y)/unit)
  }
  masonry.set(key,g)
 }
 o.geometry=masonry.get(key)
}
for(const o of targets){
 const id=o.userData.id
 if(id>=12||o.geometry!==cube)continue
 const {x:w,y:h,z:d}=o.scale
 if(windows3d.includes(o)){
  o.userData.day=windowMat
  for(const side of [-1,1]){
   for(let k=0,n=Math.ceil(w/.135);k<=n;k++)trim(o,w*(k/n-.5),0,side*d/2,.007,h,.009)
   for(let k=0,n=Math.ceil(d/.135);k<=n;k++)trim(o,side*w/2,0,d*(k/n-.5),.009,h,.007)
  }
  for(const a of [-.5,.27,.5])trim(o,0,h*a,0,w+.012,.006,d+.012)
 }else if(h>.29&&w>.04){
  const red=[8,10].includes(id)
  tiledBox(o,red?.28:.42)
  o.material=red?brick:stone
 }
}
const frames=new T.InstancedMesh(cube,frameMat,frameMatrices.length)
frameMatrices.forEach((m,i)=>frames.setMatrixAt(i,m))
scene.add(frames)
// Trees are planted by real.js once every road and walkway exists.
forest.visible=trunks.visible=false
// Bodywork follows transverse sections from the bonnet to the tailgate.
function coach(profile){
 const verts=[],idx=[]
 profile.forEach(([x,w,y,h],i)=>{
  const section=[[-w*.94,y],[-w,y+.012],[-w*.98,h-.012],[-w*.81,h],[w*.81,h],[w*.98,h-.012],[w,y+.012],[w*.94,y]]
  for(const [z,b] of section)verts.push(x,b,z)
  if(i)for(let j=0;j<8;j++){
   const a=i*8+j,b=i*8+(j+1)%8
   idx.push(a-8,b-8,b,a-8,b,a)
  }
 })
 // The end caps get their own vertices so the panels stay flat.
 const end=(profile.length-1)*8,cap=verts.length/3
 for(const from of [0,end])for(let j=0;j<8;j++)verts.push(...verts.slice((from+j)*3,(from+j)*3+3))
 for(let j=1;j<7;j++)idx.push(cap,cap+j,cap+j+1,cap+8,cap+9+j,cap+8+j)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();return g
}
const shell=coach([[-.227,.077,.029,.076],[-.201,.09,.019,.089],[-.125,.094,.018,.095],[.116,.094,.018,.1],[.205,.091,.022,.102],[.227,.079,.035,.088]])
const cabinGeo=coach([[-.132,.084,.078,.095],[-.046,.076,.079,.145],[.078,.075,.082,.147],[.166,.084,.084,.101]])
const wheel=new T.CylinderGeometry(1,1,1,20).rotateX(Math.PI/2)
const tireMat=new T.MeshStandardMaterial({color:0x191b1c,roughness:.87}),alloy=new T.MeshStandardMaterial({color:0xc3c5c6,metalness:.62,roughness:.32})
const contact=paint(256,128,c=>{
 c.scale(2,1)
 const g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'rgba(0,0,0,.93)');g.addColorStop(.67,'rgba(0,0,0,.65)');g.addColorStop(1,'rgba(0,0,0,0)')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
const shade=new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false})
const footprint=new T.PlaneGeometry(.56,.25).rotateX(-Math.PI/2)
for(const o of targets){
 if(o.userData.yard?.id===lowerLotId){o.material=stone;o.userData.dry=stone}
 if(o.geometry===cube&&parkingZones.includes(o.userData.id)&&o.scale.x>1){
  tiledBox(o,.48);o.material=o.userData.id===lowerLotId?stone:pavement
 }
}
// Painted bays are flat: sink the outline and the infill to paint thickness.
for(const {pad,line} of slots){
 line.position.y-=.003;line.scale.y=.002;line.castShadow=pad.castShadow=false
 pad.position.y-=.0128;pad.scale.y=.0025
}
// Every parked car shares four instanced meshes: paint, glass, trim, shadow.
const carLayers=(()=>{
 const layers={coat:[],glass:[],trim:[]},grey=c=>new T.Color(c)
 const black=grey(0x141617),metal=grey(0x8d9194),lampRed=grey(0x7d1013),lampWhite=grey(0xe8edf0),plate=grey(0xe9e9e2)
 function add(layer,g,color,x=0,y=0,z=0,w=1,h=1,d=1){
  layers[layer].push([g,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),color])
 }
 const one=grey(0xffffff)
 add('coat',shell,one);add('glass',cabinGeo,one)
 add('coat',cube,one,.016,.1465,0,.121,.005,.134)
 for(const s of [-1,1]){
  for(const x of [-.139,.14]){
   add('trim',wheel,black,x,.041,s*.0865,.041,.041,.018)
   add('trim',wheel,black,x,.034,s*.09,.034,.034,.018)
   add('trim',wheel,metal,x,.034,s*.0985,.0215,.0215,.002)
   for(let k=0;k<5;k++){
    const a=k*1.2566+.63
    add('trim',wheel,black,x+.0135*Math.cos(a),.034+.0135*Math.sin(a),s*.0995,.0048,.0048,.0012)
   }
  }
  for(const x of [-.006,.104])add('trim',cube,metal,x,.082,s*.094,.018,.003,.003)
  add('trim',cube,black,0,.023,s*.09,.2,.008,.006)
  for(const x of [-.052,.049])add('trim',cube,black,x,.06,s*.0943,.001,.056,.001)
  for(const [x,h] of [[-.05,.052],[.05,.058]])add('coat',cube,one,x,.114,s*.0755,.007,h,.006)
  add('coat',cube,one,-.075,.104,s*.101,.02,.013,.022)
  add('trim',cube,lampWhite,-.219,.069,s*.057,.016,.013,.036)
  add('trim',cube,lampRed,.22,.077,s*.06,.015,.014,.034)
 }
 add('trim',cube,plate,.2285,.054,0,.003,.014,.05)
 add('trim',cube,plate,-.2285,.037,0,.003,.012,.05)
 add('trim',cube,black,-.2265,.052,0,.003,.016,.075)
 add('trim',cube,black,.2265,.03,0,.004,.014,.14)
 const mats={
  coat:new T.MeshStandardMaterial({metalness:.32,roughness:.3,side:T.DoubleSide}),
  glass:new T.MeshStandardMaterial({color:0x10161a,metalness:.35,roughness:.08,side:T.DoubleSide,envMapIntensity:1.3}),
  trim:new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.15})
 }
 const out=Object.keys(layers).map(k=>new T.InstancedMesh(mergeParts(layers[k]),mats[k],slots.length+roadsideCars.length))
 out.push(new T.InstancedMesh(footprint,shade,slots.length+roadsideCars.length))
 // Korean car parks are mostly white, grey and black.
 const paints=[0xf1f1ee,0x17181a,0xeeeeea,0x7d8286,0xb9bcbe,0xf3f2ee,0x3b3f43,0x1d2b3d,0x96999c,0x121315,0xe9e9e6,0x43181a,0x56605f]
 const pose=lcg(4127),matrices=[...slots,...roadsideCars].map(({pad},i)=>{
  const g=new T.Object3D()
  g.position.copy(pad.position);g.position.y+=.002;g.quaternion.copy(pad.quaternion)
  if(pose()<.33)g.rotateY(Math.PI)
  g.rotateY((pose()-.5)*.035);g.translateX((pose()-.5)*.025);g.translateZ((pose()-.5)*.018)
  g.scale.set(.93+pose()*.1,pose()<.35?1.17:1,.97);g.updateMatrix()
  out[0].setColorAt(i,new T.Color(paints[Math.floor(pose()*paints.length)]))
  return g.matrix
 })
 out.forEach((o,k)=>{o.castShadow=k<3;o.receiveShadow=k<3;o.frustumCulled=false;scene.add(o)})
 for(const {car} of slots)car.forEach(o=>o.layers.set(1))
 return {out,matrices}
})()
const noCar=new T.Matrix4().makeScale(0,0,0)
function refreshCars(){
 for(const o of carLayers.out){
  carLayers.matrices.forEach((m,i)=>o.setMatrixAt(i,slots[i]?.free?noCar:m))
  o.instanceMatrix.needsUpdate=true
 }
 renderer.shadowMap.needsUpdate=true;dirty=true
}
// A first-person lower body and a shadow at the walker's actual position.
const walker=new T.Group(),legs=[]
scene.add(walker)
for(const side of [-1,1]){
 const leg=new T.Group()
 leg.position.set(side*.011,.086,0)
 const pants=piece(leg,0,-.037,0,.009,.077,.009,0x26303e,false,new T.CylinderGeometry(1,.65,1,12))
 const shoe=piece(leg,0,-.08,-.006,.009,.006,.016,0xd6d2c9,false,new T.SphereGeometry(1,14,8))
 pants.castShadow=shoe.castShadow=true
 walker.add(leg);legs.push(leg)
}
const torso=piece(walker,0,.115,.007,.036,.063,.022,0x293344)
torso.castShadow=true
walker.add(new T.Mesh(new T.SphereGeometry(.011),new T.ShadowMaterial({opacity:0})))
const headShadow=walker.children.at(-1)
headShadow.position.y=.169;headShadow.castShadow=true;headShadow.material.colorWrite=false;headShadow.material.depthWrite=false
const daylight=new T.Mesh(new T.SphereGeometry(85,48,32),new T.MeshBasicMaterial({map:textures.sky,side:T.BackSide,fog:false,depthWrite:false}))
// Haze over the panorama's own horizon, which shows trees of another place.
daylight.material.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('void main() {','varying float vRise;void main() {vRise=normalize(position).y;')
 s.fragmentShader=s.fragmentShader.replace('void main() {','varying float vRise;void main() {').replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(vec3(.485,.597,.687),diffuseColor.rgb,smoothstep(.03,.16,vRise));')
}
daylight.scale.x=-1;scene.add(daylight)
const streetLights=Array.from({length:5},()=>{
 const l=new T.PointLight(0xffd198,1.95,2.9,1.8)
 scene.add(l);return l
})
function refreshDetails(){

 streetLights.forEach(l=>l.visible=walking&&night)
 if(night){
  hemi.intensity=.64;sun.intensity=.21
  head.intensity=driving?1.6:.06
  if(walking)scene.background=new T.Color(0x273855)
 }
 scene.environment=night?null:textures.skyLight
 daylight.visible=walking&&!night&&!wetRoad&&(report?.cloud_cover??0)<70&&!(report?.snowfall>0)
 for(const o of windows3d)o.material=night?litGlass:windowMat
 if(!walking){
  walker.visible=false
  slots.forEach(({pad},i)=>pad.material=padMaterial(i))
 }
 refreshCars()
 window.matchLight?.()
}
function updateDetails(){
 if(night)streetLights.forEach((l,i)=>{
  l.position.copy(lamps[i]);l.position.y-=.08;l.color.copy(lamps[i].tint)
 })
 daylight.position.copy(eyes.position);daylight.position.y-=7
 walker.visible=!driving
 walker.position.copy(eyes.position);walker.position.y-=.165
 walker.rotation.y=yaw
 const moving=axisX||axisY||['KeyW','KeyS','ArrowUp','ArrowDown'].some(k=>keys.has(k))
 legs.forEach((leg,i)=>leg.rotation.x=moving?Math.sin(step*.5+i*Math.PI)*.34:0)
 slots.forEach(({pad})=>{
  pad.material=pavement
 })
}
const fieldUV=terrain.attributes.uv
fieldUV.needsUpdate=true
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.17
eyes.layers.set(0)
refreshDetails()

