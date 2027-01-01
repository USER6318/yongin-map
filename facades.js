// The official photos remain available in the comparison panel.

const entryShrubs=[],entryFloors=[],doors=[],flights=[],sideDoors=[]
function onEntryStair(x,z){
 return flights.some(f=>padDistance(x,z,f)<0)
}
const trimMetal=new T.MeshStandardMaterial({color:0x62727c,roughness:.4,metalness:.36})
const limestone=new T.MeshStandardMaterial({color:0xe5dfd5})
const blueGlass=new T.MeshStandardMaterial({color:0x4f7274,metalness:.5,roughness:.16})
const entranceGlass=new T.MeshStandardMaterial({color:0x2c3b3c,roughness:.12,metalness:.5})
const bluePanel=new T.MeshStandardMaterial({color:0x0084a9})
function block(parent,x,y,z,w,h,d,mat,geo=cube){
 const o=new T.Mesh(geo,mat)
 o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;parent.add(o);return o
}
const clayStep=new T.MeshStandardMaterial({color:0x86695d,roughness:.9})
const cyl=new T.CylinderGeometry(1,1,1,40)
// Lane and car park triangles sorted into squares of .25, so that a height is
// looked up in a few of them. Casting a ray at all of them took half the start-up.
const laneCells=new Map(),laneKey=(a,b)=>a*4096+b
let laneMeshes=0
function laneHeight(x,z){
 for(;laneMeshes<asphalt.length;laneMeshes++){
  const {geometry:{attributes:{position:v},index}}=asphalt[laneMeshes]
  for(let j=0;j<index.count;j+=3){
   const t=[];for(let k=0;k<3;k++){const q=index.getX(j+k);t.push(v.getX(q),v.getY(q),v.getZ(q))}
   if(!((t[3]-t[0])*(t[8]-t[2])-(t[6]-t[0])*(t[5]-t[2])))continue
   const square=(a,b,c,f)=>Math.floor(f(a,b,c)*4)+2048
   const a1=square(t[0],t[3],t[6],Math.max),b0=square(t[2],t[5],t[8],Math.min),b1=square(t[2],t[5],t[8],Math.max)
   for(let a=square(t[0],t[3],t[6],Math.min);a<=a1;a++)for(let b=b0;b<=b1;b++){
    const key=laneKey(a,b),list=laneCells.get(key)
    if(list)list.push(t);else laneCells.set(key,[t])
   }
  }
 }
 let top=-20
 for(const t of laneCells.get(laneKey(Math.floor(x*4)+2048,Math.floor(z*4)+2048))||[]){
  const ax=t[3]-t[0],az=t[5]-t[2],bx=t[6]-t[0],bz=t[8]-t[2],px=x-t[0],pz=z-t[2],area=ax*bz-bx*az
  const u=(px*bz-bx*pz)/area,w=(ax*pz-px*az)/area
  if(u>=0&&w>=0&&u+w<=1)top=Math.max(top,t[1]+u*(t[4]-t[1])+w*(t[7]-t[1]))
 }
 return top
}
function streetHeightAtEntry(p){
 return Math.max(ground(p.x,p.z),laneHeight(p.x,p.z))
}
function entrance(root,i,t,w){
 // These two follow Roadview closely enough to need their own parts (west.js).
 if(i===6||i===7)return westEntrance(root,i,t)
 const offset=offsets[i]
 const front=new T.Group();root.add(front);front.position.x=offset
 const part=(...args)=>block(front,...args)
 const span=[1.63,2.2,2.56,1.5,.94,1.04,1.36,.96,5.2,1.35,2.18,.56][i]
 const cap=i===0?.72:i===8?.64:i===6?.43:i===11?.375:.47
 const arc=i===6
 const depth=arc?.52:i===3?.06:i===4?.04:i===5?.09:i===9?.08:i===11?.1:i===0?.065:i===1?.06:i===8?-.02:.25
 if(arc){
  const rad=.56,round=new T.CylinderGeometry(rad,rad,1,48,1,true,-Math.PI/2,Math.PI)
  part(0,t/2+.09,0,1,t,depth/rad,facadeMaterial(17.6,t*10,(g,W,H)=>{
   g.panels(0,0,W,H,1.7,1.2,'#d2d1ca');g.rect(W*.3,1,W*.4,H*.5,'#59605f',.6,.1,.7);g.rect(W*.31,1.15,W*.38,H*.5-.3,'#8f9896',.5,.1,.6)
  },2),round)
 }
 if(i===11){
  // The blue box spans the upper two storeys only, above a plain one-storey door.
  part(0,.43+t*.27,.09,.62,t*.54,.17,bluePanel)
  for(const y of [.6,.92])part(.14,y,.177,.17,.16,.012,entranceGlass)
 }
 if(i===7||i===5){
  part(0,t/2+.09,.036,i===5?1.5:1.46,t,.068,facadeMaterial(14.6,t*10,(g,W,H)=>g.curtain(0,0,W,H,1.25,3.75,{tint:tealPanes,slab:teal,rows:3,open:.04}),13+i))
 }
 if(i===7){
  const cover=new T.CylinderGeometry(.47,.47,1.46,32,1,true,-Math.PI/2,Math.PI)
  const roof=part(0,.49,1.25,1,1,.46,new T.MeshStandardMaterial({color:0xd3cdbd,side:T.DoubleSide}),cover)
  roof.rotation.x=-Math.PI/2
  for(const x of [-.46,.46])for(const z of [.6,1.26,1.94])part(x,.07,z,.018,.85,.018,trimMetal)
 }
 if(i===0){
  // White reveal behind a deep stone portal whose soffit fans out in ribs.
  part(0,.42,.034,1.46,.66,.05,new T.MeshStandardMaterial({color:0xeeece6}))
  part(0,.997,.24,1.54,.54,.5,limestone)
  for(const k of [-1,1])part(k*.75,.42,.43,.11,.68,.11,limestone)
  for(let j=-4;j<=4;j++)part(j*.15,.712,.27,.02,.035,.44,limestone).rotation.y=-j*.09
  for(const k of [-1,0,1])part(k*.3,.715,.3,.035,.02,.035,trimMetal,cyl)
 }
 if(i===1){
  // Low dark glazing under a thin flat canopy; no columns or grand stairs.
  part(0,.25,.03,2.5,.33,.05,entranceGlass)
  for(let k=-6;k<=6;k++)part(k*.2,.25,.06,.012,.33,.014,trimMetal)
  part(0,.445,.2,2.7,.035,.42,trimMetal)
 }
 if(i===3){
  // Steel lattice carried by round white columns above a low glass canopy.
  const white=new T.MeshStandardMaterial({color:0xeceeea,roughness:.5})
  for(const k of [-.62,.62])part(k,.09+.62,.72,.032,1.24,.032,white,cyl)
  for(const z of [.1,.38,.72])part(0,1.33,z,1.72,.04,.03,white)
  for(let k=-8;k<=8;k++)part(k*.1,1.365,.42,.012,.03,.78,white)
  part(0,.455,.24,1.1,.02,.42,blueGlass)
  for(const k of [-.5,0,.5])part(k,.435,.24,.014,.02,.44,white)
  for(const k of [-.52,.52])part(k,.26,.42,.018,.34,.018,white,cyl)
 }
 if(i===2){
  const bay=facadeMaterial(26,(t-.5)*10,(g,W,H)=>g.curtain(0,0,W,H,1.6,3.75,{tint:tealPanes,slab:teal,rows:3,open:0}),9)
  part(0,.52+(t-.5)/2,.16,2.6,t-.5,.32,bay)
  part(0,.49,.26,2.88,.05,.56,limestone)
  for(const j of [-2,-1,1,2])part(j*.67,.265,.42,.053,.45,.072,trimMetal)
  for(const side of [-1,1]){
   part(side*.86,.243,.19,.64,.35,.06,entranceGlass)
  }
 }
 if(i===4){
  part(0,.52,.22,1.2,.09,.46,limestone)
  for(const k of [-1,1])part(k*.56,.13,.4,.045,.7,.045,limestone)
 }
 if(i===5){
  // Frameless glass canopy on slim steel ribs over the granite landing.
  part(.06,.47,.27,1.16,.012,.4,blueGlass)
  for(let k=-4;k<=4;k++)part(.06+k*.14,.455,.27,.01,.02,.42,trimMetal)
  part(.06,.45,.46,1.18,.022,.014,trimMetal)
 }
 if(i===6){
  const hood=new T.CylinderGeometry(.63,.63,.052,48,1,false,-Math.PI/2,Math.PI)
  part(0,t+.13,0,1,1,1,new T.MeshStandardMaterial({color:0x3b7f90,roughness:.5}),hood)
  part(0,.46,.44,1.55,.058,.61,trimMetal)
  for(let j=0;j<3;j++)part(-.74-j*.34,.26,.79,.063,.48,.065,limestone)
  part(-1.08,.507,.79,.75,.056,.08,limestone)
 }
 if(i===8){
  // Eight piers, with a panelled balcony over each of the three doorways.
  for(const x of [.195,.585,.975,1.365])for(const s of [-1,1])part(s*x,.77,.106,.06,1.41,.22,limestone)
  for(const x of [-.78,0,.78]){
   part(x,.72,.17,.5,.27,.17,limestone)
   if(x)part(x,.27,-.01,.34,.36,.05,trimMetal),part(x,.27,.018,.32,.34,.012,new T.MeshStandardMaterial({color:0xe6e8e6,roughness:.6}))
  }
  part(0,1.5,.121,5.88,.14,.32,limestone)
 }
 if(i===10){
  // Dark blue stair glazing above a deep, narrow barrel-vaulted porch.
  part(0,1.0,.03,.42,.86,.06,facadeMaterial(4.2,8.6,(g,W,H)=>g.curtain(0,0,W,H,1.05,2.9,{tint:['#26436b','#2d4f7c','#213a5f'],slab:'#1d3354',mullion:'#b9c3cb',rows:3,open:0}),21))
  const shell=new T.Shape();shell.moveTo(-.41,0);shell.lineTo(-.41,.3);shell.absarc(0,.3,.41,Math.PI,0,true);shell.lineTo(.41,0);shell.lineTo(.34,0);shell.lineTo(.34,.3);shell.absarc(0,.3,.34,0,Math.PI,false);shell.lineTo(-.34,0)
  part(0,.09,.05,1,1,1,new T.MeshStandardMaterial({color:0xcfc8bd,roughness:.85}),new T.ExtrudeGeometry(shell,{depth:.5,bevelEnabled:false,curveSegments:20}))
 }

 // Tie stair risers to the approach elevation so the landing cannot float.
 let end=[.53,.62,.62,.5,.63,.95,1.36,1.39,.62,1,.62,2.3][i]
 if(i===2)end=.42
 if(i===4)end=1.2
 if(i===8)end=.46
 if(i===5)end=1.06
 // Stop the flight at the kerb instead of running into the lane.
 const clear=()=>[-1,0,1].every(k=>{const p=front.localToWorld(new T.Vector3(k*span/2,0,depth+end));return laneGap(p.x,p.z)>.03})
 while(![2,4,5,8].includes(i)&&end>([1,7].includes(i)?.6:.44)&&!clear())end-=.03
 const base=front.localToWorld(new T.Vector3(0,0,depth+end))
 const edge=k=>streetHeightAtEntry(front.localToWorld(new T.Vector3(k*span/2,0,depth+end)))
 const low=i===5?Math.min(.05,(edge(-1)+edge(0)+edge(1))/3-base.y+.014):T.MathUtils.clamp((i===4||i===8?Math.min(edge(-1),edge(0),edge(1)):edge(0))-base.y+.012,-.42,.067)
 const count=Math.max(2,Math.ceil((.09-low)/(i===5?.0175:.016)))
 const run=Math.min(Math.max((i===4?.046:i===5?.033:.036)*count,[1,7].includes(i)?end-.38:0),end-.25)
 if(i===4)end=run+.24
 const rise=(.09-low)/count
 const stepDepth=run/count
 const platform=part(0,-.21,depth+.1,span+.15,.6,.21,limestone)
 entryFloors.push(platform)
 for(let j=0;j<count;j++){
  const surface=.09-(j+1)*rise
  entryFloors.push(part(0,surface-.3,depth+.2+(j+.5)*stepDepth,span+.15,.6,stepDepth+.001,i===10?clayStep:limestone))
 }
 const length=end-.2-run
 // Cut the ground mesh only beneath this flight, leaving the road edge intact.
 const center=front.localToWorld(new T.Vector3(0,0,depth+end/2))
 flights.push([center.x,center.z,0,span/2+.07,end/2,root.rotation.y])
 const inverse=front.matrixWorld.clone().invert(),sample=new T.Vector3()
 for(let j=0;j<pos.count;j++){
  sample.fromBufferAttribute(pos,j).applyMatrix4(inverse)
  const along=sample.z-depth
  if(Math.abs(sample.x)>span/2+.21||along<.12||along>end+.045)continue
  const target=base.y+.09-(.09-low)*T.MathUtils.clamp((along-.14)/run,0,1)-.045
  pos.setY(j,Math.min(pos.getY(j),target))
 }
 const apron=part(0,low-.2,depth+end-length/2,span+(i===5?.05:.19),.4,length,i===5?limestone:stone)
 tiledBox(apron,.42);entryFloors.push(apron)
 if(i===5)yongoreumSteps(front,{depth,span,low,run,end})
 else for(const side of [-1,1]){
  const x=side*(span*.5+.035)
  for(const j of [0,1])part(x,.14-j*rise*count,depth+.2+j*run,.007,.1,.007,trimMetal)
  part(x,.19-rise*count/2,depth+.2+run/2,.009,.01,Math.hypot(run,count*rise),trimMetal).rotation.x=Math.atan2(count*rise,run)
 }
 const portalLight=new T.PointLight(0xffdda3,.21,1.05,1.7)
 portalLight.position.set(0,cap-.056,depth+.17)
 if(i===11)front.add(portalLight)

 // Glazed double doors with side lights, about two and a half metres high.
 // The gymnasium's Gate 2 is at the left, below the sloping glazed bay.
 const dw=[.95,.7,.72,.6,.6,.95,.62,.62,.62,.62,.62,.56][i],dh=i===11?.72:i===0?1.15:.8,up=y=>.09+(y-.09)*dh
 const dx=i===5?.06:0
 part(dx,up(.266),depth,.81*dw,.35*dh,.08,trimMetal)
 for(let k=0;k<6;k++){
  const x=(k-2.5)*.128*dw
  part(dx+x,up(.233),depth+.044,.118*dw,.264*dh,.015,entranceGlass)
  part(dx+x,up(.407),depth+.044,.118*dw,.061*dh,.015,entranceGlass)
  if(k===2||k===3)part(dx+x*.28,up(.219),depth+.063,.006,.099,.012,limestone)
 }
 if(i===11)part(0,cap,depth+.06,span,.03,.24,limestone)
 // Lettering only where the photographs show it; the colleges themselves are
 // named on low roadside boards (see paths.js).
 const letters=(text,x,y,z,w,h,board,ink,down)=>{
  const mat=new T.MeshBasicMaterial({map:paint(down?96:768,down?768:96,c=>{
   c.fillStyle=board;c.fillRect(0,0,768,768);c.fillStyle=ink;c.textAlign='center';c.font='bold '+(down?74:59)+'px Malgun Gothic'
   if(down)[...text].forEach((q,k)=>c.fillText(q,48,110+k*768/text.length));else c.fillText(text,384,70,705)
  })})
  part(x,y,z,w,h,.009,mat)
 }
 if(i===11)letters(sites[i],0,cap,.286,.3,.0375,'#006a8e','white')
 if(i===5)letters(sites[i],.71,.36,.105,.05,.3,'#e8ecec','#26363b',true)
 const normal=new T.Vector3(0,0,1).applyQuaternion(root.quaternion)
 const door=front.localToWorld(new T.Vector3(0,.24,depth+.07))
 doors[i]={door,normal,apronEnd:end-.07}
 front.traverse(o=>{if(o.isMesh){o.userData.id=i;targets.push(o)}})
}
// Yongoreum's front steps in Roadview: three glazed handrails, a planter with the
// access ramp behind it on the south side, and stone blocks before the forecourt.
function yongoreumSteps(front,{depth,span,low,run,end}){
 const steel=new T.MeshStandardMaterial({color:0xc4c9cc,roughness:.35,metalness:.5}),pane=new T.MeshStandardMaterial({color:0xa9cfc8,transparent:true,opacity:.35,roughness:.1,metalness:.2,depthWrite:false})
 const bar=(a,b,r=.006)=>{const p=new T.Vector3(...a),d=new T.Vector3(...b).sub(p),l=d.length(),o=block(front,...p.clone().addScaledVector(d,.5).toArray(),r,l,r,steel,cyl);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())}
 const z0=depth+.2,z1=z0+run,angle=Math.atan2(.09-low,run)
 for(const x of [-span/2,.1,span/2]){
  for(const k of [0,.33,.67,1])bar([x,mix(.09,low,k),mix(z0,z1,k)],[x,mix(.09,low,k)+.095,mix(z0,z1,k)])
  bar([x,.185,z0-.02],[x,low+.095,z1+.03],.007);bar([x,.115,z0],[x,low+.025,z1],.004)
  const o=block(front,x,(.09+low)/2+.055,(z0+z1)/2,.004,.055,run*.97/Math.cos(angle),pane);o.rotation.x=angle;o.castShadow=false
 }
 const at=(x,z)=>streetHeightAtEntry(front.localToWorld(new T.Vector3(x,0,z)))-front.getWorldPosition(new T.Vector3()).y
 const solid=(x,z,w,d)=>{const p=front.localToWorld(new T.Vector3(x,0,z)),a=front.parent.rotation.y;walls.push({visible:true,position:p,rotation:{y:a},scale:{x:w,z:d}});extraFootprints.push([p.x,p.z,w/2,d/2,a])}
 // Ramp along the glass, long enough for the drop to the car park.
 const s=-span/2-.04;let e=s-.3;while(e>s-1.7&&(.09-at(e,.2))/(s-e)>.12)e-=.05
 const y=at(e,.2)+.01,ramp=new T.BufferGeometry()
 ramp.setAttribute('position',new T.Float32BufferAttribute([s,.09,.06,s,.09,.36,e,y,.36,e,y,.06, s,.09,.36,s,-.5,.36,e,-.5,.36,e,y,.36],3))
 ramp.setAttribute('uv',new T.Float32BufferAttribute([0,0,0,1,4,1,4,0,0,0,0,2,4,2,4,0],2));ramp.setIndex([0,2,1,0,3,2,4,6,5,4,7,6]);ramp.computeVertexNormals()
 const deck=block(front,0,0,0,1,1,1,limestone.clone(),ramp);deck.material.side=T.DoubleSide;entryFloors.push(deck)
 for(let k=0;k<=6;k++)bar([mix(s,e,k/6),mix(.09,y,k/6),.35],[mix(s,e,k/6),mix(.09,y,k/6)+.09,.35],.004)
 for(const h of [.09,.045])bar([s,.09+h,.35],[e,y+h,.35],.005)
 solid((s+e)/2,.35,s-e,.012)
 // Planter between ramp and steps.
 const px=-span/2-.12,g=at(px,.5)
 block(front,px,g+.01,.46,.15,.1,.18,limestone);solid(px,.46,.15,.18)
 for(const [a,b,r] of [[-.03,.42,.06],[.03,.48,.065]]){const p=front.localToWorld(new T.Vector3(px+a,g+.09,b));entryShrubs.push([p.x,p.y,p.z,r])}
 // Name board at its front corner, then the row of stone blocks.
 const board=new T.Mesh(cube,[0,1,2,3,4,5].map(()=>new T.MeshStandardMaterial({color:0x0f5f73,roughness:.6})))
 board.material[4]=new T.MeshStandardMaterial({roughness:.6,map:paint(512,224,c=>{c.fillStyle='#0f5f73';c.fillRect(0,0,512,224);c.fillStyle='#e9ecea';c.fillRect(0,0,112,224);c.fillStyle='#0f5f73';c.font='bold 58px Arial';c.textAlign='center';c.fillText('YU',56,132);c.fillStyle='white';c.font='bold 54px Malgun Gothic';c.fillText('용오름대학',312,132,370)})})
 board.scale.set(.17,.1,.03);board.position.set(px,g+.11,.57);board.castShadow=true;front.add(board);solid(px,.57,.17,.04)
 for(let k=0;k<5;k++){const x=-.41+k*.21,z=depth+end+.05;block(front,x,Math.max(at(x,z),at(x,z+.03))+.02,z,.08,.055,.05,limestone);solid(x,z,.065,.045)}
}
const redFin=new T.MeshStandardMaterial({color:0xb02a2e,roughness:.55})
const studentPanel=new T.MeshStandardMaterial({color:0xcac1b9})
for(const {wall,i,u,v,t,angle,a,c} of wings){
 for(let side=0;side<4;side++){
  const w=side%2?v:u,dist=(side%2?u:v)/2
  const root=new T.Group()
  root.rotation.y=angle+side*Math.PI/2
  root.position.copy(wall.position);root.position.y-=t/2+.09
  root.translateZ(dist);scene.add(root)
  facadeRoots[i]??=[]
  const wing=side?facadeRoots[i].length-1:facadeRoots[i].push([])-1
  facadeRoots[i][wing][side]=root;Object.assign(root.userData,{u,v,t})
  root.add(elevationPanel(i,w,t,side,wing))
  if(!a&&!c&&side===sideIndex[i])entrance(root,i,t,w)
 }
}
buildLandmarks()
pos.needsUpdate=true
terrain.computeVertexNormals()
const reference=$('#reference')
function preventDoorOverlap(x,z){
 return [...doors,...sideDoors].some(({door,normal})=>{
  const dx=x-door.x,dz=z-door.z
  const forward=normal.x*dx+normal.z*dz
  return forward<.04&&forward>-.62&&Math.abs(dx*normal.z-dz*normal.x)<.43
 })
}
function entryView(i){
 $('#compare').hidden=i>=12
 if(i>=12){reference.hidden=true;return false}
 const spot=viewSpots[i],{door,normal}=spot?{door:spot.target,normal:spot.normal}:doors[i]
 let point
 const distance=[1.72,1.95,3.4,3.1,1.36,1.12,1.5,2.5,2.3,2.26,2.96,1.84][i]
 for(const d of [distance,...(spot?[2.8,2.5]:[]),2.05,1.62,1.35,1.12,.92]){
  const candidate=door.clone().addScaledVector(normal,d)
  if(!clearAt(candidate.x,candidate.z))continue
  const level=floorAt(candidate.x,candidate.z)
  if(!spot&&i!==7&&Math.abs(level-door.y+.24)>.38)continue
  point=candidate;break
 }
 reference.querySelector('img').src=buildingPhotos[i].src
 const a=reference.querySelector('a')
 a.href=buildingPhotos[i].url;a.textContent=sites[i]+' · 공식 사진 ↗'
 if(!point)return false
 eyes.position.set(point.x,floorAt(point.x,point.z)+.165,point.z)
 yaw=Math.atan2(normal.x,normal.z)
 pitch=T.MathUtils.clamp(Math.atan2(door.y+.36-eyes.position.y,point.distanceTo(door)),-.2,.42)
 dirty=true;spawn.value=i;keys.clear();return true
}
$('#compare').onclick=()=>{reference.hidden=!reference.hidden}
for(const mesh of entryFloors){
 mesh.updateWorldMatrix(true,false)
 surfaces.push(mesh)
}



