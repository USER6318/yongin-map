// Model coordinates are measured against the existing satellite reference.
// Tree-covered links and other unmeasured segments are approximate.
const walks=[],strips=[]
const tile=stone.clone()
tile.color.set(0xe3d6be)
const redPaver=stone.clone()
redPaver.color.set(0xb37761)
const markings=new T.MeshStandardMaterial({color:0xf6eee1})
const yellow=new T.MeshStandardMaterial({color:0xe5b12f,side:T.DoubleSide})
const paintOver=new Set([markings,yellow])
const xy=([u,v])=>{const [x,z]=project([u,v]);return new T.Vector3(x,0,z)}
const pix=p=>[720+17*p.x,620+17*p.z]
function streetHeight(x,z){
 return Math.max(terrainSurface(x,z),streetHeightAtEntry({x,z}))
}
function strip(nodes,width,material=tile,lift=.012,guide=true,startHeight){
 const curve=new T.CatmullRomCurve3(nodes.map(xy))
 strips.push([curve,width])
 const len=curve.getLength(),segments=Math.max(3,Math.ceil(len*10))
 const geo=new T.PlaneGeometry(width,1,Math.max(4,Math.ceil(width*16)),segments)
 const pos=geo.attributes.position,uv=geo.attributes.uv
 for(let j=0;j<pos.count;j++){
  const t=.5-pos.getY(j),p=curve.getPointAt(t),v=curve.getTangentAt(t)
  const x=p.x+v.z*pos.getX(j),z=p.z-v.x*pos.getX(j)
  const surface=streetHeight(x,z)+lift
  const level=startHeight===undefined?surface:mix(startHeight,surface,T.MathUtils.smoothstep(t,.04,.97))
  pos.setXYZ(j,x,level,z)
  uv.setXY(j,uv.getX(j)*width/.32,t*len/.32)
 }
 // Paving dips under the asphalt at the kerb; painted lines and parking aprons may continue.
 if(!paintOver.has(material)){
  for(let j=0;j<pos.count;j++){
   const level=laneLevel(pos.getX(j),pos.getZ(j))
   if(level!==undefined)pos.setY(j,Math.min(pos.getY(j),level+.02))
  }
 }
 geo.computeVertexNormals()
 const m=new T.Mesh(geo,material)
 m.receiveShadow=true;scene.add(m);surfaces.push(m)
 if(guide)walks.push(curve.getSpacedPoints(segments))
}
function pathRadar(c){
 c.strokeStyle='#fdf4d9';c.lineWidth=.54
 for(const route of walks){
  c.beginPath()
  route.forEach(({x,z},j)=>j?c.lineTo(x,z):c.moveTo(x,z))
  c.stroke()
 }
}
// The raised footways and the outdoor stairs are part of the map of paths too.
for(const [line,width] of footLines){walks.push(line);strips.push([new T.CatmullRomCurve3(line.filter((_,k)=>k%6===0||k===line.length-1)),width])}
for(const s of stairways){const c=new T.LineCurve3(new T.Vector3(s.a[0],0,s.a[1]),new T.Vector3(s.b[0],0,s.b[1]));walks.push(c.getSpacedPoints(4));strips.push([c,s.width])}
strip([[725,215],[731,215],[736,215]],.37,tile,.016)
strip([[970,352],[971,357],[972,362]],.34,tile,.013,true,northSites[futsalId][2]+.094)
strip([[1010,338],[1006,349],[1001,361]],.34,tile,.013,true,northSites[basketId][2]+.094)
const south=doors[11]
const landing=pix(south.door.clone().addScaledVector(south.normal,1.8))
// Dark block paving alongside the inbound avenue and the bus lane.
const pavers=paint(512,512,c=>{
 c.fillStyle='#2f2c2c';c.fillRect(0,0,512,512)
 for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
  c.fillStyle=['#4d4749','#575050','#4a4546','#524b4a'][(j*5+i*3+8)%4]
  c.fillRect(i*64+j%2*32,32*j,62,30)
 }
})
pavers.wrapS=pavers.wrapT=T.RepeatWrapping
const walkway=new T.MeshStandardMaterial({map:pavers,side:T.DoubleSide})
// Leave the asphalt exposed at the crossing rather than paving over it.
strip([[1040,465],landing],.25)
// Garden paths from the avenue down to Inseong Hall (Roadview shows both ends).
strip([[995,474],[997,490],[998,505],[999,525],[1002,549]],.26,walkway)
strip([[1032,489],[1040,498],[1052,512]],.24,walkway)
// Short aprons carry both paths up to the footway without a step.
for(const [a,b,width] of [[[1001.6,545],[1000,533],.26],[[1053,513],[1047,506],.24]])strip([a,b],width,walkway,.014,false,laneTop(a,11)+.012)
strip([[995,477],[975,478],[955,476],[941,473],[931,469]],.27)
strip(footpath.map(([x,z])=>pix({x,z})),.42)
// Round planting bed with its ring path, and the diagonal garden path.
strip(Array.from({length:25},(_,j)=>[953+13*Math.cos(j*Math.PI/12),498+13*Math.sin(j*Math.PI/12)]),.2)
for(const link of [[[953,485],[952,477]],[[966,499],[981,503],[995,507]],[[1020,474],[1026,481],[1032,489]]])strip(link,.2)
// Timber pergola beside the path, as seen from above; its height is estimated.
{
 const [x,z]=project([936,494]),y=ground(x,z),turn=.06,wood=0x5b4a3c
 const beam=(a,b,h,w,t,d)=>{const o=box(x+a*Math.cos(turn)+b*Math.sin(turn),y+h,z+b*Math.cos(turn)-a*Math.sin(turn),w,t,d,wood);o.rotation.y=turn}
 for(const a of [-.27,.27]){for(let j=0;j<4;j++)beam(a,-.6+j*.4,-.02,.022,.29,.022);beam(a,0,.27,.025,.025,1.36)}
 for(let j=0;j<17;j++)beam(0,-.64+j*.08,.295,.7,.015,.022)
 for(const a of [-.17,.17])beam(a,0,.04,.05,.008,1.1)
 extraFootprints.push([x,z,.4,.75,turn])
}
// Open paved forecourt. Fit courses to the oblique edge along the bus lane.
const plazaMat=stone.clone()
plazaMat.color.set(0xffebe1)
for(let j=0;j<9;j++){
 const x=990+j*5.45
 strip([[x,447-(x-990)*.1],[x+1,473-(x-990)*.13]],.321,plazaMat,.033,false)
}
// Road markings at the turn to the shuttle apron.
function line(a,b,width,material,lift=.006){
 strip([a,b],width,material,lift,false)
}
for(let j=-4;j<=4;j++){
 const x=1071+j*1.04,z=492-j*.59
 line([x-1.45,z-2.52],[x+1.45,z+2.52],.04,markings,.008)
}
for(let j=-7;j<=7;j++){
 const x=1100+j*.63,z=496+j*1.00
 line([x-2.25,z+1.4],[x+2.25,z-1.4],.074,j%2?yellow:markings,.006)
}
// Connect the outdoor stage, shuttle stops and intersecting footways.
function crossing(centre,angle,width){
 const p=xy(centre),along=new T.Vector3(Math.cos(angle),0,Math.sin(angle)),across=new T.Vector3(-along.z,0,along.x)
 for(let j=-6;j<=6;j++){
  let a=p.clone().addScaledVector(across,width*j/13)
  strip([pix(a.clone().addScaledVector(along,-.19)),pix(a.clone().addScaledVector(along,.19))],.038,markings,.007,false)
 }
}
crossing([868,632],-.55,1.2)
crossing([858,658],1.05,.6)
strip([[1040,552],[1060,551],[1079,549]],.3)
// Earth steps with stone edges from the avenue up to the theatre, seen on Roadview.
{
 const climb=[[1079,524],[1080,533],[1079,543],[1084,553]]
 strip(climb,.24)
 const run=new T.CatmullRomCurve3(climb.map(xy)),n=Math.floor(run.getLength()/.07)
 for(let j=2;j<n-3;j++){
  const p=run.getPointAt(j/n),v=run.getTangentAt(j/n),h=streetHeight(p.x,p.z)
  const o=box(p.x,h-.012,p.z,.26,.03,.018,0xa39c8c);o.rotation.y=Math.atan2(v.x,v.z)
 }
}
// Garden trees, low hedges and park benches outside the walking lanes.
const garden=new T.Group()
scene.add(garden)
for(const uv of streetTrees){
 const p=xy(uv),h=ground(p.x,p.z)
 plant(p.x,p.z,1.02+.22*Math.sin(p.x*9),p.x>12?1:0,false,h)
 trees.push([p.x,p.z])
}
const wood=new T.MeshStandardMaterial({color:0x885430})
for(const uv of [[1000,475],[1009,474],[1026,472],[1035,471]]){
 const b=new T.Group(),v=xy(uv);garden.add(b);b.position.set(v.x,ground(v.x,v.z),v.z);b.rotation.y=1.675
 for(let j=-2;j<=2;j++)block(b,j*.011,.049,0,.009,.007,.18,wood)
 for(let j of [-1,1])block(b,0,.027,j*.068,.042,.05,.009,trimMetal)
 block(b,.024,.078,0,.008,.047,.18,wood)
}
// Clipped shrubs and flexible centre posts seen from the junction.
const hedge=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0x4f792c,flatShading:true}),120)
let shrub=0
for(const [a,b,dx,dz,count] of [[1001,479,1.9,-.18,10],[1024,477,1.9,-.18,9],[1033,510,-1.85,1.05,16],[1054,496,-.95,-1.7,9]]){
 for(let j=0;j<count;j++){
  const v=xy([a+j*dx,b+j*dz])
  hedge.setMatrixAt(shrub++,new T.Matrix4().makeScale(.104,.068+.014*Math.sin(j*1.7),.098).setPosition(v.x,ground(v.x,v.z)+.047,v.z))
 }
}
hedge.count=shrub;hedge.castShadow=true;garden.add(hedge)
const guideBoard=new T.Group()
const signPos=xy([1053.4,497.5])
guideBoard.position.set(signPos.x,streetHeight(signPos.x,signPos.z),signPos.z)
guideBoard.rotation.y=2.13
const directions=paint(320,640,c=>{
 c.fillStyle='#174b4c';c.fillRect(0,0,320,640)
 c.fillStyle='#f4fbf4';c.font='bold 37px Malgun Gothic';c.fillText('용인대학교',24,70)
 c.font='30px Malgun Gothic'
 ;['인성관      →','버스승강장 →','대학본부    ↑','종합운동장 ↑','종합체육관 ↑'].forEach((line,i)=>{
  c.fillText(line,25,175+88*i,268);c.fillRect(24,196+88*i,268,2)
 })
})
block(guideBoard,0,.079,0,.075,.158,.014,new T.MeshStandardMaterial({map:directions}))
garden.add(guideBoard)
const orange=new T.MeshStandardMaterial({color:0xd94b17})
for(let j=0;j<16;j++){
 const v=xy([1069-j*2.6,488-j*4.7]),h=streetHeight(v.x,v.z)
 block(garden,v.x,h+.039,v.z,.006,.078,.006,orange,cyl)
 block(garden,v.x,h+.066,v.z,.0065,.012,.0065,markings,cyl)
}
const canopy=new T.MeshStandardMaterial({color:0x589991,transparent:true,opacity:.78,side:T.DoubleSide})
const shelter=new T.Group(),shelterPoint=xy([1096,441])
shelter.position.set(shelterPoint.x,ground(shelterPoint.x,shelterPoint.z),shelterPoint.z)
shelter.rotation.y=1.886;shelter.scale.z=1.45;scene.add(shelter)
for(let j=-3;j<=3;j++)for(const side of [-1,1])block(shelter,side*.16,.145,j*.36,.012,.29,.012,trimMetal)
const vault=new T.CylinderGeometry(.185,.185,2.25,20,1,true,-Math.PI/2,Math.PI)
block(shelter,0,.29,0,1,1,.49,canopy,vault).rotation.x=-Math.PI/2
const clippedShrubs=[],plantLater=clippedShrubs
// Local site details in the entrance coordinate frame.
for(let i=0;i<11;i++){
 const {door,normal,apronEnd}=doors[i]
 const tangent=new T.Vector3(normal.z,0,-normal.x)
 const point=(x,d)=>door.clone().addScaledVector(normal,d).addScaledVector(tangent,x)
 const place=(x,d,w,h,l,mat,y=0,geo=cube)=>{
  const p=point(x,d)
  const obj=block(garden,p.x,streetHeight(p.x,p.z)+h/2+y,p.z,w,h,l,mat,geo)
  obj.rotation.y=Math.atan2(normal.x,normal.z)
  if(mat!==markings&&laneGap(p.x,p.z)<.05)garden.remove(obj)
  return obj
 }
 if([0,1].includes(i)){
  const margin=[1.04,1.61,0,0,0,0,0,.64,0,0,1.28][i]
  for(const side of [-1,1])for(let j=0;j<10;j++){
   const d=.21+j*.13
   const x=side*margin
   place(x,d,.145,.293+j*.008,.135,limestone,-.2)
   if(i!==7){const p=point(x,d);clippedShrubs.push([p.x,streetHeight(p.x,p.z)+.125+j*.008,p.z,.1])}
  }
 }
 if(i===3){
  if(i===8)strip([pix(point(0,apronEnd+.2)),pix(point(0,apronEnd+1.08))],5.04,pavement,.027,false)
  for(const sign of [-1,1]){
   const offset=i===8?1.3:i===7?.94:1.18
   const mid=sign*(offset+.52)
   if(i!==8)strip([pix(point(mid,apronEnd+.025)),pix(point(mid,apronEnd+.72))],1.15,pavement,.018,false)
   for(let j=0;j<5;j++){
    const x=sign*(offset+j*.26),d=apronEnd+.08
    line(pix(point(x,d)),pix(point(x,d+.48)),.012,markings,.043)
    if(j<4)place(x+sign*.13,d+.075,.13,.016,.024,trimMetal,.038)
   }
  }
 }
}
// Paved court between the arms of the arts building, open to the avenue.
{
 const root=new T.Group(),[x,z]=points[3];root.position.set(x,pads[3][2],z);root.rotation.y=approachAngles[3];scene.add(root);root.updateMatrixWorld(true)
 const at=(a,c)=>pix(root.localToWorld(new T.Vector3(a,0,c)))
 strip([at(-.75,0),at(-2.6,0),at(-4.75,0)],1.7,tile,.02)
 for(const [a,c,w] of [[-3.7,-.35,.45],[-2.6,.3,.3]])strip([at(a,c),at(a+.9,c)],w,redPaver,.03,false)
 const put=(a,y,c,w,h,d,mat,geo)=>block(root,a,y,c,w,h,d,mat,geo)
 const timber=new T.MeshStandardMaterial({color:0x4d3a2c}),violet=new T.MeshStandardMaterial({color:0x7d5a8c}),red=new T.MeshStandardMaterial({color:0xb3262b,roughness:.5})
 for(const [a,c] of [[-1.7,-.5],[-2.15,-.45],[-2.6,-.5],[-1.9,-.12],[-2.4,-.1]]){
  put(a,.09,c,.17,.01,.08,timber)
  for(const k of [-.075,.075])put(a,.055,c+k,.17,.008,.028,timber)
  for(const k of [-.06,.06])put(a+k,.05,c,.01,.09,.13,timber)
  put(a+.13,.13,c,.006,.24,.006,trimMetal);put(a+.13,.2,c,.022,.13,.022,violet,new T.ConeGeometry(1,1,8))
 }
 // Red sculpture beside the avenue steps.
 put(-4.2,.17,-.62,.035,.3,.035,red);put(-4.13,.3,-.62,.2,.035,.035,red);put(-4.05,.2,-.62,.03,.2,.03,red)
}
// Smaller buildings listed in model.js. Window layouts are generic except for
// the golf building, whose north side follows Roadview.
for(const {name,p:[x,z],u,v,angle,h,y,wall,roof} of extras){
 const root=new T.Group();root.position.set(x,y,z);root.rotation.y=angle;scene.add(root)
 const flat=hex=>materials[hex]??=new T.MeshStandardMaterial({color:hex}),plain=flat(wall),top=flat(roof)
 const put=(a,b,c,w,t,d,mat)=>{const o=block(root,a,b,c,w,t,d,mat);if(name){o.userData.id=12;targets.push(o)}return o}
 if(h<.28){
  // Open shed on posts.
  for(let j=0;j<=6;j++)for(const s of [-1,1])put((j/6-.5)*(u-.05),.09+h/2,s*(v/2-.03),.018,h,.018,trimMetal)
 }else{
  put(0,h/2-.3,0,u,h+.6,v,plain)
  const rows=Math.max(1,Math.round(h/.4))
  for(const [w,d,turn] of [[u,v,0],[v,u,Math.PI/2],[u,v,Math.PI],[v,u,-Math.PI/2]]){
   if(!name&&w<1)continue
   const side=new T.Group();side.rotation.y=turn;root.add(side)
   const o=block(side,0,.09+h/2,d/2+.004,w,h,.008,facadeMaterial(w*10,h*10,(g,W,H)=>{
    g.panels(0,0,W,H,1.6,1.1,'#'+wall.toString(16).padStart(6,'0'))
    const f=H/rows
    for(let k=0;k<rows;k++)for(let q=0;q<Math.floor(W/5.5);q++)g.win(.9+q*5.5,k*f+f*.26,3.9,Math.min(1.5,f*.42),{n:3})
    if(name&&turn===Math.PI/2)g.curtain(W*.42,0,W*.13,H,1.2,3,{open:0})
   },Math.round(x*10)&255))
   if(name){o.userData.id=12;targets.push(o)}
  }
 }
 put(0,.09+h+.02,0,u+.06,.05,v+.06,top)
 extraFootprints.push([x,z,u/2,v/2,angle])
}
// Portal where the public road enters the hill at the south edge.
{
 const {samples,width}=streets[13],end=samples.at(-1),v=end.clone().sub(samples.at(-4)).setY(0).normalize()
 const root=new T.Group();root.position.set(end.x,end.level+.08,end.z);root.rotation.y=Math.atan2(-v.x,-v.z);scene.add(root)
 const shell=new T.Shape(),r=width/2+.12
 shell.moveTo(-r-.5,-.3);shell.lineTo(-r-.5,1.35);shell.lineTo(r+.5,1.35);shell.lineTo(r+.5,-.3);shell.lineTo(r,-.3);shell.absarc(0,.08,r,0,Math.PI,false);shell.lineTo(-r,-.3)
 block(root,0,0,-.5,1,1,1,new T.MeshStandardMaterial({color:0xaaa9a2,roughness:.9}),new T.ExtrudeGeometry(shell,{depth:.5,bevelEnabled:false,curveSegments:28}))
 block(root,0,.45,-.52,2*r+.2,1.5,.02,new T.MeshBasicMaterial({color:0x0b0c0d}))
 extraFootprints.push([end.x,end.z,r+.5,.4,root.rotation.y])
}
const boards=[]
// Low roadside name boards, as photographed beside the college approaches.
for(let i=0;i<11;i++){
 // These stand beside their steps: see facades.js, west.js, library.js and dorm.js.
 if([5,6,7,9,10].includes(i))continue
 const {door,normal,apronEnd}=doors[i],side=new T.Vector3(normal.z,0,-normal.x)
 const board=new T.MeshStandardMaterial({roughness:.6,map:paint(512,224,c=>{
  c.fillStyle='#0f4f5c';c.fillRect(0,0,512,224);c.fillStyle='#e9ecea';c.fillRect(0,0,112,224)
  c.fillStyle='#0f4f5c';c.font='bold 58px Arial';c.textAlign='center';c.fillText('YU',56,132)
  c.fillStyle='white';c.font='bold 54px Malgun Gothic';c.fillText(sites[i],312,132,370)
 })})
 search:for(const b of i===3?[3.9,3.6,3.3]:[.95,.75,1.15,1.35])for(const a of i===8?[3,-3]:i===3?[-1.02,1.02]:[1.05,-1.05,1.35,-1.35,1.7,-1.7]){
  const p=door.clone().addScaledVector(normal,apronEnd+b-.3).addScaledVector(side,a)
  if(laneGap(p.x,p.z)<.16||!clearAt(p.x,p.z)||builtSoon(p.x,p.z))continue
  const y=streetHeight(p.x,p.z),turn=Math.atan2(normal.x,normal.z)
  for(const [h,t,w,d,mat] of [[.03,.1,.42,.09,stone],[.14,.13,.36,.035,board]]){const o=block(garden,p.x,y+h,p.z,w,t,d,mat);o.rotation.y=turn}
  boards.push([i,p.x,p.z]);break search
 }
}
function builtSoon(x,z){return strips.some(([curve,width])=>curve.getSpacedPoints(12).some(q=>Math.hypot(q.x-x,q.z-z)<width/2+.12))||flights.some(f=>padDistance(x,z,f)<.1)}
// Short connectors to adjacent roads where the individual routes are obscured.
for(const i of [0,3,8]){
 const {door,normal,apronEnd}=doors[i],start=door.clone().addScaledVector(normal,apronEnd)
 let nearest,dist=Infinity
 for(const p of paths){
  const dx=p.x-start.x,dz=p.z-start.z,d=Math.hypot(dx,dz)
  if(d>=dist||d>7||dx*normal.x+dz*normal.z<-.3)continue
  let clear=true
  for(let j=0;j<12;j++)if(!clearAt(start.x+dx*j/12,start.z+dz*j/12)){clear=false;break}
  if(clear){nearest=p;dist=d}
 }
 if(nearest&&dist>.15)strip([pix(start),pix(nearest)],.32)
}
// Follow the approach sidewalk, cross the side lane, then turn onto the plaza.
const walkLength=gateWalk.getLength()
tourButton.onclick=()=>{
 if(touring){stopTour();return}
 if(driving)return
 arrive(22)
 travelled=0;touring=true;tourButton.textContent='걷기 중지'
 tourButton.blur()
}
function advanceTour(dt){
 travelled=Math.min(walkLength,travelled+Math.min(.12,dt)*.36)
 const p=gateWalk.getPointAt(travelled/walkLength)
 const q=gateWalk.getPointAt(Math.min(1,(travelled+.74)/walkLength))
 const finish=T.MathUtils.smoothstep(travelled,walkLength-3.45,walkLength-1.02)
 q.lerp(south.door,finish)
 const wanted=Math.atan2(p.x-q.x,p.z-q.z)
 yaw+=Math.atan2(Math.sin(wanted-yaw),Math.cos(wanted-yaw))*(1-Math.exp(-dt*7))
 pitch=.03+finish*.1
 if(!tourClear(p.x,p.z)){stopTour();return}
 const y=mix(eyes.position.y,floorAt(p.x,p.z)+.165,1-Math.exp(-dt*19))
 eyes.position.set(p.x,y,p.z)
 dirty=true
 if(travelled===walkLength){
  stopTour();tourButton.hidden=true;spawn.value=11
  $('#compare').hidden=false
  reference.querySelector('img').src=buildingPhotos[11].src
  reference.querySelector('a').href=buildingPhotos[11].url
  reference.querySelector('a').textContent=sites[11]+' · 공식 사진 ↗'
 }
}
const initialView=new URLSearchParams(location.search).get('view')
if(initialView==='martial'){
 const center=project([775,315])
 cx=center[0];cz=center[1];cy=ground(cx,cz)
 zoom=3.15;angle=.12;elevation=135
 selected=15
 stopMapMotion()
 update()
}else if(initialView==='stadium'){
 focusSite(13,true)
}else if(initialView==='parking1'){
 mode=2
 focusSite(sportsLotId,true)
}else if(initialView)setWalking(initialView==='gate'||initialView==='walk')
// On the satellite map the visitor may already be moving about.
else applyWeather()
