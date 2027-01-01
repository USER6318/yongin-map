// Around the Yongoreum and AI Bio buildings, from Roadview (2025-07): the steps
// between them, the timber deck and the planted bank, and the service doors on the
// road side. Levels follow the ground and lanes; sizes are estimates.
const timber=new T.MeshStandardMaterial({color:0x5e3b33,roughness:.85}),blackRail=new T.MeshStandardMaterial({color:0x25282a,roughness:.5,metalness:.4})
const splitBlock=stone.clone();splitBlock.color.set(0xa8a297)
// A floor the visitor can stand on, although it was built after walk.js.
function walkOn(o){o.updateWorldMatrix(true,false);surfaces.push(o);return o}
// Lower the terrain inside a rectangle of group g to level(x,z), group coordinates.
function digUnder(g,x0,x1,z0,z1,level){
 const inverse=g.matrixWorld.clone().invert(),v=new T.Vector3()
 for(let j=0;j<pos.count;j++){
  v.fromBufferAttribute(pos,j).applyMatrix4(inverse)
  if(v.x>x0&&v.x<x1&&v.z>z0&&v.z<z1)pos.setY(j,Math.min(pos.getY(j),level(v.x,v.z)))
 }
}
// Rough quarry stones: a faceted ball pushed in and out, flattened on top.
const rockShapes=[3,8,21].map(seed=>{
 const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position,k=seed*1.7
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=1+.2*Math.sin(x*3.1+k)*Math.cos(z*2.7-k)+.12*Math.sin(y*5.3+x*4.1+k*2)
  p.setXYZ(i,T.MathUtils.clamp(x*r,-.82,.86),T.MathUtils.clamp(y*r,-.8,.62),T.MathUtils.clamp(z*r,-.8,.78))
 }
 g.computeVertexNormals();return g
}),rockGrey=flatMat(0x9b988f,.95)
rockGrey.flatShading=true
function boulder(x,y,z,q,random){
 const o=block(scene,x,y+q*.12,z,q*(1.2+random()*.5),q*.85,q,rockGrey,rockShapes[Math.floor(random()*3)])
 o.rotation.set(random()*.3-.15,random()*6.28,random()*.3-.15);return o
}
// Steps between the buildings. x runs out to the road from the old wall line,
// z from the AI building's end wall to the Yongoreum side wall.
{
 const g=site(471.1,402.5,-.26,0),south=.475,north=x=>-.095+x*.353
 const at=(x,z)=>g.localToWorld(new T.Vector3(x,0,z)),foot=.12,count=12,tread=.036,top=foot-count*tread,back=-.76,rear=-1.45
 const level=[.1,.25,.4].map(z=>at(foot+.02,z)).map(p=>streetHeight(p.x,p.z)).sort((a,b)=>a-b)[1]+.004,rise=.0165,landing=level+count*rise
 const slab=(x0,x1,y,mat=limestone)=>{const n=north((x0+x1)/2)-.03;return walkOn(block(g,(x0+x1)/2,y-.2,(n+south)/2,x1-x0+.001,.4,south-n,mat))}
 for(let j=0;j<count;j++)slab(foot-(j+1)*tread,foot-j*tread,level+(j+1)*rise)
 for(const [a,b] of [[rear,-1.1],[-1.1,back],[back,top]])slab(a,b,landing)
 digUnder(g,rear-.25,foot+.1,-.8,south+.1,x=>level+(landing-level)*T.MathUtils.clamp((foot-x)/(foot-top),0,1)-.06)
 for(const [a,b] of [[rear,back],[back,foot]]){const n=north(Math.max((a+b)/2,-1.1)),c=at((a+b)/2,(n+south)/2);flights.push([c.x,c.z,0,(b-a)/2,(south-n)/2+.05,-.26,true])}
 // Open stairwell up to the hill road: a balcony per storey towards the road, two
 // flights to a storey beside the AI building, a gallery along the Yongoreum wall
 // and, on the top level, a bridge with an arched roof. Roadview shows the
 // balconies, the first flight, the rear pier and the bridge; the turn of the
 // flights, their size and the count of steps are estimates.
 const concrete=flatMat(0xb3b1aa,.93),pale=flatMat(0xdad8d1,.9),front=-.16,storey=.31,levels=4,steps=10
 for(const o of stairBlock.wall.parent.children)if(o.isMesh&&Math.hypot(o.position.x-stairBlock.wall.position.x,o.position.z-stairBlock.wall.position.z)<.16)o.visible=false
 for(const o of walls)if(Math.hypot(o.position.x-stairBlock.wall.position.x,o.position.z-stairBlock.wall.position.z)<.16)o.visible=false
 stairBlock.wall.visible=false;facadeRoots[5][1].forEach(o=>o&&(o.visible=false))
 const turn=-.5,run=.03,west=turn-steps*run,half=west-.2,inner=-1.02,laneA=[-.255,-.045],laneB=[-.035,.165],gallery=.175,shaft=-.2
 const plate=(x0,x1,z0,z1,y,h=.03,mat=concrete)=>block(g,(x0+x1)/2,y-h/2,(z0+z1)/2,x1-x0,h,z1-z0,mat)
 const rail=(x0,z0,y0,x1,z1,y1)=>{for(const h of [.095,.055])tube(g,[x0,y0+h,z0],[x1,y1+h,z1],.0028,silverRail);for(const k of [0,.5,1])tube(g,[mix(x0,x1,k),mix(y0,y1,k),mix(z0,z1,k)],[mix(x0,x1,k),mix(y0,y1,k)+.095,mix(z0,z1,k)],.0028,silverRail)}
 const parapet=(x0,z0,x1,z1,y)=>{
  const w=Math.max(.025,Math.abs(x1-x0)),d=Math.max(.025,Math.abs(z1-z0)),x=(x0+x1)/2,z=(z0+z1)/2
  block(g,x,y+.04,z,w,.13,d,concrete);tube(g,[x0,y+.125,z0],[x1,y+.125,z1],.003,silverRail)
 }
 const rise2=storey/2/steps,topFloor=landing+levels*storey,cover=topFloor+.36
 for(let j=0;j<levels;j++){
  const y=landing+j*storey
  for(let k=0;k<steps;k++){
   plate(turn-(k+1)*run,turn-k*run+.001,...laneA,y+(k+1)*rise2,.045)
   plate(west+k*run,west+(k+1)*run+.001,...laneB,y+storey/2+(k+1)*rise2,.045)
  }
  plate(half,west,laneA[0],laneB[1],y+storey/2)
  parapet(half,laneA[0],half,laneB[1],y+storey/2);parapet(half,laneA[0],west,laneA[0],y+storey/2)
  rail(turn,laneA[0]+.008,y+rise2,west,laneA[0]+.008,y+storey/2)
  rail(turn,-.04,y+rise2,west,-.04,y+storey/2);rail(west,-.04,y+storey/2,turn,-.04,y+storey)
  rail(west,.17,y+storey/2,turn,.17,y+storey)
 }
 for(let j=1;j<=levels;j++){
  const y=landing+j*storey,n=north(-.4)-.04
  plate(turn,front,n,south,y);plate(inner,turn,gallery,south,y);plate(rear,inner,shaft,south,y)
  parapet(front,north(front)-.02,front,south,y)
  rail(inner,gallery,y,turn-.02,gallery,y);rail(inner,shaft,y,inner,gallery,y)
  parapet(rear,shaft+.15,rear,south,y)
  if(j<levels)parapet(rear+.15,shaft,inner,shaft,y);else{rail(turn,laneA[0]-.02,y,turn,-.05,y);parapet(-1.1,shaft,inner,shaft,y)}
 }
 // Pier at the rear corner, wall against the hill and the bridge to the AI building.
 const under=landing-.4,hill=Math.max(...[-.45,-.2,.1,.4].map(z=>at(rear-.05,z)).map(p=>streetHeight(p.x,p.z)))+.05
 block(g,rear+.075,(under+cover+.22)/2,shaft+.075,.17,cover+.22-under,.15,concrete)
 block(g,rear-.02,(under+Math.max(hill,landing+.13))/2,(north(rear)+south)/2,.04,Math.max(hill,landing+.13)-under,south-north(rear)+.04,concrete)
 const x0=rear+.16,x1=-1.1,wallAt=x=>north(x)+.005
 plate(x0,x1,north(x0)-.04,shaft,topFloor,.05)
 parapet(x0,wallAt(x0),x0,shaft,topFloor);parapet(x1,wallAt(x1),x1,shaft,topFloor)
 const xc=(x0+x1)/2,zc=(wallAt(xc)+shaft)/2,arch=new T.CylinderGeometry(1,1,1,20,1,true,Math.PI/2,Math.PI),green=new T.MeshStandardMaterial({color:0x4fa58c,roughness:.25,transparent:true,opacity:.82,side:T.DoubleSide})
 for(const [m,q,d] of [[green,1,shaft-north(xc)+.05],[silverRail,1.015,.008]])for(const k of m===green?[0]:[-.45,-.15,.15,.45]){
  const o=block(g,xc,topFloor+.27,zc+k*(shaft-wallAt(xc)),(x1-x0)/2*q,d,.09*q,m,arch);o.rotation.order='ZYX';o.rotation.set(Math.PI/2,0,0);o.userData.ghost=true
 }
 for(const x of [x0,x1])for(const z of [wallAt(x)+.01,shaft-.01])tube(g,[x,topFloor+.1,z],[x,topFloor+.27,z],.006,pale)
 const doorTurn=Math.atan(.353),gate=block(g,xc,topFloor+.115,wallAt(xc)+.012,.13,.23,.014,flatMat(0xa9c9b6,.5));gate.rotation.y=-doorTurn
 const gateAt=at(xc,wallAt(xc)).setY(topFloor+.24)
 sideDoors.push({id:4,floor:'5층',door:gateAt,normal:new T.Vector3(0,0,1).applyAxisAngle(new T.Vector3(0,1,0),g.rotation.y-doorTurn),name:'AI바이오융합대학 5층 연결문',raised:true})
 // Flat roof over the rear bay, green glass over the front.
 plate(rear,inner,shaft,south,cover+.02,.05)
 block(g,(inner+front)/2+.03,cover,(north(-.5)+south)/2,front-inner+.1,.014,south-north(-.5)+.04,blueGlass)
 for(const [x,z] of [[inner,south-.02],[inner,shaft+.02]])block(g,x,(landing+cover)/2,z,.05,cover-landing,.05,concrete)
 // Side entrance to Yongoreum under a small white canopy.
 const x=-.5,z=south-.068,clad=facadeMaterial(9,6,(k,W,H)=>k.panels(0,0,W,H,1.85,1.25,'#c3cad0','#20283048',.45,.2),43)
 block(g,(back+.02)/2,(level+pads[5][2])/2,south-.036,.02-back,pads[5][2]-level+.3,.05,clad)
 block(g,x,landing+.13,z,.22,.26,.02,trimMetal)
 for(const k of [-1,1]){block(g,x+k*.05,landing+.124,z-.012,.09,.235,.008,entranceGlass);block(g,x+k*.012,landing+.12,z-.02,.005,.08,.006,silverRail)}
 block(g,x,landing+.272,z-.07,.34,.03,.17,flatMat(0xe9ebea,.6)).userData.ghost=true
 {const sign=new T.Mesh(new T.PlaneGeometry(.16,.032),signText(512,102,'#2b3438','#f2f3ef','Cafeteria',72));sign.position.set(x+.171,landing+.24,z-.07);sign.rotation.y=Math.PI/2;g.add(sign)}
 sideDoors.push({id:5,floor:'지하 1층',door:at(x,south).setY(landing+.24),normal:new T.Vector3(0,0,-1).applyQuaternion(g.quaternion),name:'용오름대학 옆문'})
 // Handrail by the Yongoreum wall.
 const h=south-.1;tube(g,[foot,level+.09,h],[top,landing+.09,h],.006,silverRail)
 for(const k of [0,.5,1])tube(g,[mix(foot,top,k),mix(level,landing,k),h],[mix(foot,top,k),mix(level,landing,k)+.09,h],.005,silverRail)
 // Panelled plant box with two condensers, in front of the Yongoreum corner.
 let deep=.36;while(deep>.12&&[.5,.75,1].some(z=>{const p=at(deep-.03,z);return laneGap(p.x,p.z)<.04}))deep-=.03
 const w=deep+.05,p=at(deep/2,.76),y=streetHeight(p.x,p.z),panel=facadeMaterial(5,3,(k,W,H)=>k.panels(0,0,W,H,1.25,1,'#a9b0b5','#20283055',.45,.25),41)
 block(g,w/2-.05,y+.12,.76,w,.36,.5,panel);obstruct(g,w/2-.05,.76,w,.5)
 for(const k of [.64,.9]){block(g,w/2-.05,y+.355,k,.1,.11,.11,flatMat(0xdfe1dd,.6));block(g,w/2+.002,y+.36,k,.037,.004,.037,blackRail,cyl).rotation.z=Math.PI/2}
}
// Service doors, louvres and bicycle rails along the AI building's road side.
{
 const root=facadeRoots[4][0][0],base=x=>{const p=root.localToWorld(new T.Vector3(x,0,.08));return streetHeight(p.x,p.z)-root.position.y},door=flatMat(0xb9bdbd,.45,.3)
 for(const x of [-1.22,-.62]){const y=base(x);block(root,x,y+.11,.012,.13,.22,.014,door);block(root,x,y+.11,.02,.003,.22,.004,trimMetal);block(root,x,y+.26,.05,.24,.045,.1,flatMat(0xdcdad3,.8))}
 for(const [x,w] of [[-1.75,.4],[-.92,.2]]){const y=base(x);block(root,x,y+.18,.01,w,.13,.01,flatMat(0xaaa9a3,.6));for(let j=0;j<6;j++)block(root,x,y+.13+j*.02,.017,w-.02,.006,.006,trimMetal)}
 for(let x=-2.1;x<.4;x+=.32){const y=base(x);tube(root,[x-.07,y,.07],[x-.07,y+.05,.07],.004,silverRail);tube(root,[x+.07,y,.07],[x+.07,y+.05,.07],.004,silverRail);tube(root,[x-.07,y+.05,.07],[x+.07,y+.05,.07],.004,silverRail)}
}
// Timber deck: level with the pavement at its uphill end, a box at the other.
{
 const L=1.12,D=.44,g=site(530.8,328.3,.841,0),at=(x,z)=>{const p=g.localToWorld(new T.Vector3(x,0,z));return streetHeight(p.x,p.z)}
 const low=Math.min(...[-1,0,1].flatMap(k=>[-1,1].map(j=>at(k*L/2,j*D/2)))),y=Math.max(at(L/2,-D/2),at(L/2,D/2),at(0,0),low+.03)+.022
 walkOn(block(g,0,(y+low)/2-.03,0,L,y-low+.06,D,timber))
 for(let j=1;j<14;j++)block(g,0,y+.0006,-D/2+j*D/14,L,.0008,.0016,blackRail).castShadow=false
 for(let h=y-.03;h>low;h-=.03)block(g,0,h,D/2+.0008,L,.0016,.0016,blackRail)
 // Pickets on the road side and most of the uphill end.
 const rail=(a,b)=>{const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.024);tube(g,[a[0],y+.1,a[1]],[b[0],y+.1,b[1]],.0035,blackRail);tube(g,[a[0],y+.015,a[1]],[b[0],y+.015,b[1]],.0025,blackRail);for(let j=0;j<=n;j++)block(g,mix(a[0],b[0],j/n),y+.05,mix(a[1],b[1],j/n),.0025,.1,.0025,blackRail)}
 const e=L/2-.01,f=D/2-.01;rail([-e,f],[e,f]);rail([e,f],[e,.02]);rail([-e,f],[-e,-f])
 obstruct(g,0,f,L,.01);obstruct(g,e,(f+.02)/2,.01,f-.02);obstruct(g,-e,0,.01,D)
 const wood=flatMat(0x54382d,.85),red=flatMat(0xb9242b,.8)
 for(const x of [-.4,-.13,.14,.41]){
  block(g,x,y+.073,.03,.17,.006,.08,wood)
  for(const k of [-1,1]){block(g,x,y+.043,.03+k*.075,.17,.005,.028,wood);for(const s of [-1,1])tube(g,[x+s*.06,y,.03+k*.07],[x+s*.06,y+.072,.03+k*.02],.0035,wood)}
  block(g,x,y+.13,.03,.004,.26,.004,silverRail,cyl);block(g,x,y+.2,.03,.05,.13,.05,red,new T.ConeGeometry(.5,1,10))
  obstruct(g,x,.03,.17,.17)
 }
 extraFootprints.push([g.position.x,g.position.z,L/2,D/2,.841])
}
// The bank above it: a split-block wall at the foot, boulders further up the road
// and shrubs all over.
{
 const random=lcg(77),line=new T.CatmullRomCurve3([[519.6,331.5],[521,326],[527.5,320.4],[535,315.3],[538.5,312.6]].map(v=>{const [x,z]=project(v);return new T.Vector3(x,0,z)}))
 const court=yards.find(y=>y.id===33),n=20,ps=line.getSpacedPoints(n)
 for(let j=0;j<n;j++){
  const a=ps[j],b=ps[j+1],c=a.clone().lerp(b,.5),d=new T.Vector3(b.z-a.z,0,a.x-b.x).normalize()
  const base=yardLevel(court,c.x,c.z),g=new T.Group()
  g.position.copy(c);g.rotation.y=Math.atan2(d.x,d.z);scene.add(g)
  tiledBox(block(g,0,base+.04,0,a.distanceTo(b)+.012,.2,.05,splitBlock),.3);g.updateMatrixWorld(true);digUnder(g,-.2,.2,-.75,.02,()=>base-.05);digUnder(g,-.2,.2,.02,.2,()=>base+.1);obstruct(g,0,0,a.distanceTo(b),.05)
 }
 const stones=[],[x0,z0]=project([508,280]),[x1,z1]=project([549,333]),bank=(x,z)=>Math.hypot(streetHeight(x+.12,z)-streetHeight(x-.12,z),streetHeight(x,z+.12)-streetHeight(x,z-.12))/.24
 for(let i=0,r=0,s=0;i<24000&&(r<46||s<520);i++){
  const x=x0+random()*(x1-x0),z=z0+random()*(z1-z0),py=z*17+620,gap=laneGap(x,z)
  if(gap<.1||roadGap(x,z)<.44||foundations.some(f=>padDistance(x,z,f)<.06)||extraFootprints.some(([a,b,w,d,t])=>padDistance(x,z,[a,b,0,w,d,t])<.03))continue
  const steep=bank(x,z),y=streetHeight(x,z)
  const q=.05+random()*.055
  if(r<46&&py<311&&gap>.44&&gap<.64&&!stones.some(([a,b,c])=>Math.hypot(a-x,b-z)<(c+q)*.85)){boulder(x,y,z,q,random);stones.push([x,z,q]);r++;continue}
  if(s<520&&steep>.22&&!stones.some(([a,b,c])=>Math.hypot(a-x,b-z)<c+.05)){clippedShrubs.push([x,y+.03,z,.09+random()*.08]);s++}
 }
 // Fence along the car park at the top.
 const top=[[525.5,285],[522.5,300],[518.5,315],[511,321]].map(project)
 for(let j=1;j<top.length;j++){
  const a=top[j-1],b=top[j],m=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.2),q=k=>{const x=mix(a[0],b[0],k/m),z=mix(a[1],b[1],k/m);return [x,streetHeight(x,z),z]}
  for(let k=0;k<m;k++){const u=q(k),v=q(k+1);tube(scene,[u[0],u[1]-.02,u[2]],[u[0],u[1]+.11,u[2]],.005,silverRail);for(const h of [.11,.06])tube(scene,[u[0],u[1]+h,u[2]],[v[0],v[1]+h,v[2]],.004,silverRail)}
 }
}
clippedShrubs.push(...entryShrubs)
pos.needsUpdate=true;terrain.computeVertexNormals()
