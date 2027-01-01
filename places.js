// Fixtures placed from Roadview (2025-07): main gate, cafe, railings,
// charging bays and the fence by the public road. Sizes are estimates.
const flatMat=(color,rough=.75,metal=.05)=>new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,side:T.DoubleSide})
const granite=flatMat(0x9c968c,.85),railPaint=flatMat(0x8b9296,.4,.5),signText=(w,h,bg,ink,text,size=60)=>new T.MeshStandardMaterial({roughness:.6,map:paint(w,h,c=>{
 c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px Malgun Gothic';c.fillText(text,w/2,h/2,w*.94)
})})
// A group standing at a satellite pixel, with z along the given heading.
function site(px,pz,turn=0,y){
 const [x,z]=project([px,pz]),g=new T.Group();g.position.set(x,y??streetHeight(x,z),z);g.rotation.y=turn;scene.add(g);g.updateMatrixWorld(true);return g
}
function obstruct(g,x,z,w,d){
 const p=g.localToWorld(new T.Vector3(x,0,z)),a=g.rotation.y
 walls.push({visible:true,position:p,rotation:{y:a},scale:{x:w,z:d}});extraFootprints.push([p.x,p.z,w/2,d/2,a])
}
// Handrails along the footways that have them.
{
 const posts=[],bars=[],m=new T.Matrix4(),q=new T.Quaternion(),X=new T.Vector3(0,0,1)
 const bar=(a,b,lift)=>{const d=b.clone().sub(a),l=d.length();q.setFromUnitVectors(X,d.normalize());const c=a.clone().add(b).multiplyScalar(.5);c.y+=lift;bars.push(new T.Matrix4().compose(c,q,new T.Vector3(.007,.007,l)))}
 for(const line of railLines)line.forEach((p,k)=>{
  if(!p)return
  posts.push(new T.Matrix4().makeScale(.008,.11,.008).setPosition(p.x,p.y+.055,p.z))
  const n=line[k+1];if(n)for(const lift of [.11,.07,.035])bar(p,n,lift)
 })
 for(const list of [posts,bars]){const o=new T.InstancedMesh(cube,railPaint,list.length);list.forEach((v,i)=>o.setMatrixAt(i,v));o.castShadow=true;o.computeBoundingSphere();scene.add(o)}
}
// Charging bays: light blue floor, one charger between two bays.
{
 const blue=flatMat(0x6fb3d6,.85),unit=flatMat(0xe9eef0,.5),screen=flatMat(0x1f6f9f,.3)
 evBays.forEach(([x,y,z,angle,tilt],j)=>{
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;g.quaternion.premultiply(tilt);scene.add(g)
  block(g,0,.007,0,.5,.002,.24,blue).castShadow=false
  if(j%2)return
  // On the outer side, away from the aisle.
  const side=[-1,1].map(s=>{const p=g.localToWorld(new T.Vector3(s*.32,0,0));return [yards.reduce((a,v)=>Math.min(a,yardGap(v,p.x,p.z)),9),s]}).sort((a,b)=>b[0]-a[0])[0][1]
  block(g,side*.265,.085,.13,.035,.17,.05,unit);block(g,side*.247,.12,.13,.002,.05,.035,screen)
 })
}
westDetails()
// Accessible bays: blue floor with the wheelchair mark, facing the aisle.
{
 const mark=new T.MeshStandardMaterial({roughness:.85,map:paint(256,256,c=>{
  c.fillStyle='#2f6fb5';c.fillRect(0,0,256,256);c.strokeStyle=c.fillStyle='#f4f6f4';c.lineWidth=17;c.lineCap=c.lineJoin='round'
  c.beginPath();c.arc(112,48,18,0,7);c.fill()
  c.beginPath();c.moveTo(112,80);c.lineTo(116,142);c.lineTo(168,142);c.lineTo(190,196);c.lineTo(208,190);c.stroke()
  c.beginPath();c.moveTo(116,108);c.lineTo(158,108);c.stroke()
  c.beginPath();c.arc(118,166,50,-2.2,-.05,true);c.stroke()
 })}),blue=flatMat(0x2f6fb5,.85)
 for(const [x,y,z,angle,tilt,width] of accessBays){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;g.quaternion.premultiply(tilt);scene.add(g);g.updateMatrixWorld(true)
  // The far end is the one with less paving beyond it.
  const room=s=>{const p=g.localToWorld(new T.Vector3(s*.4,0,0));return Math.min(...yards.map(v=>yardGap(v,p.x,p.z)))},s=room(-1)<room(1)?-1:1
  block(g,0,.0065,0,.5,.002,width-.03,blue).castShadow=false
  const o=new T.Mesh(new T.PlaneGeometry(.17,.17),mark);o.rotation.set(-Math.PI/2,0,s<0?Math.PI/2:-Math.PI/2);o.position.set(-s*.12,.0085,0);o.receiveShadow=true;g.add(o)
 }
}
// Main gate: two flared granite pillars, barriers and the control building.
{
 // Broad slabs that narrow below the middle, each with a low companion on the
 // far side of the footway.
 const taper=new T.CylinderGeometry(Math.SQRT1_2,Math.SQRT1_2*.7,1,4,1).rotateY(Math.PI/4).toNonIndexed();taper.computeVertexNormals()
 const slab=(g,w,d,h)=>{
  block(g,0,h*.11-.03,0,w*.7,h*.22+.06,d*.7,granite);block(g,0,h*.3,0,w,h*.16,d,granite,taper);block(g,0,h*.69,0,w,h*.62,d,granite)
  block(g,0,h,0,w+.02,.02,d+.02,granite);obstruct(g,0,0,w,d)
 }
 const heading=.514
 for(const [px,pz,s] of [[1133.5,456,-1],[1146.5,480,1]]){
  const g=site(px,pz,heading);slab(g,.27,.19,.58)
  const q=project([px,pz]),low=site(...[q[0]+s*.62*Math.sin(heading),q[1]+s*.62*Math.cos(heading)].map((v,i)=>(i?620:720)+17*v),heading);slab(low,.14,.1,.24)
  // Name plate low on the outer face of the entrance pillar.
  if(s<0)block(g,.097,.12,0,.006,.2,.06,signText(64,240,'#2b3b38','#f1efe8','',10)).material.map=paint(64,240,c=>{c.fillStyle='#2c3533';c.fillRect(0,0,64,240);c.fillStyle='#d9cfa8';c.textAlign='center';c.font='bold 38px Malgun Gothic';[...'용인대학교'].forEach((v,i)=>c.fillText(v,32,44+i*44))})
 }
 // One barrier on the way in, two on the way out: the centre island serves the
 // inner lanes and a second one stands between the two lanes out (Roadview).
 const red=flatMat(0xc8322b,.5),white=flatMat(0xf0efe9,.5),steel=flatMat(0x596268,.5,.3)
 const lane=streets[11].samples,near=project([1113,488])
 let k=0;lane.forEach((p,i)=>{if(Math.hypot(p.x-near[0],p.z-near[1])<Math.hypot(lane[k].x-near[0],lane[k].z-near[1]))k=i})
 const c=lane[k],v=lane[k+1].clone().sub(lane[k-1]).setY(0).normalize(),g=new T.Group();g.position.set(c.x,c.level+.083,c.z);g.rotation.y=Math.atan2(v.x,v.z);scene.add(g);g.updateMatrixWorld(true)
 for(const x of [0,-.31]){
  block(g,x,.008,0,.09,.022,.9,granite);obstruct(g,x,0,.09,.5)
  block(g,x,.58,0,.4,.02,.62,steel);for(const z of [-.2,.2])block(g,x,.3,z,.012,.56,.012,steel)
 }
 // Post, reach to the next island or kerb, and whether the arm is up.
 for(const [x,z,s,n,up] of [[.02,-.28,1,7,0],[-.02,.28,-1,3,1],[-.33,.28,-1,3,0]]){
  block(g,x,.075,z,.045,.13,.045,flatMat(0xe3b128,.5))
  for(let j=0;j<n;j++){const r=.045+j*.08,a=up?1.35:0,o=block(g,x+s*r*Math.cos(a),.105+r*Math.sin(a),z,.08,.014,.012,j%2?white:red);o.rotation.z=s*a;o.userData.arm=true}
 }
 for(const z of [-.62,.62])for(let j=-7;j<=7;j++)block(g,j*.08,.004,z,.045,.012,.05,flatMat(j%2?0xe0ad24:0x2c2f31,.8)).userData.ghost=true
 // Control building: stone walls under a wide concrete roof.
 const b=site(1112.8,461,.5,undefined),wall=stone.clone();wall.color.set(0xe6e0d4)
 block(b,0,.15,0,.98,.62,.72,wall)
 {
  // Concrete roof flaring outwards to a thin flat top.
  const flare=new T.CylinderGeometry(1.0,.72,.17,4,1).rotateY(Math.PI/4).toNonIndexed();flare.computeVertexNormals()
  block(b,0,.455,0,1.12,1,.92,flatMat(0xa39b8e,.95),flare).position.y=.54;block(b,0,.632,0,1.6,.018,1.32,flatMat(0xa29b8f,.9))
 }
 for(const [x,z,w,d] of [[0,.363,.66,.01],[.493,0,.01,.46],[-.493,0,.01,.46]]){block(b,x,.24,z,w,.2,d,entranceGlass);block(b,x,.345,z,w+.03,.014,d+.012,trimMetal)}
 block(b,0,.42,.37,.78,.06,.014,signText(768,64,'#e6e2d8','#26332f','용인대학교 종합상황실',46))
 obstruct(b,0,0,1.02,.76)
}
// Martial arts building: cafe on the first floor above car park 4, reached by
// the stairs from the lot.
{
 const s=stairways.find(s=>s.name==='cafe'),g=site(724.4,302.5,Math.PI/2,s.high)
 const landing=box(s.a[0]-.02,s.high-1,s.a[1]-.19,.34,1,.4,0xc7c0b0,1);landing.userData.walkable=true;surfaces.push(landing)
 block(g,.0,.165,.012,.96,.33,.02,entranceGlass).userData.entry=[1,'1층','lobby']
 for(let k=-3;k<=3;k++)block(g,k*.16,.165,.026,.01,.33,.01,trimMetal)
 block(g,0,.375,.05,1.02,.085,.05,signText(1024,85,'#1d1b1a','#f5efe2','WATCHA COFFEE  왓챠커피',58))
 block(g,0,.43,.14,1.06,.014,.26,flatMat(0x2b2b2b,.6))
 for(const k of [-.1,.1])block(g,k,.13,.034,.018,.05,.012,railPaint)
}
// Clipped hedge along the front of the plaza.
for(let j=0;j<26;j++){const x=592+j*2,z=329.6-j*.27;if(x>640)break;const [a,b]=project([x,z]);plantLater.push([a,stairways.find(s=>s.name==='plaza').high+.05,b,.11])}
// Green mesh fence between the theatre and the public road.
{
 const mesh=new T.MeshStandardMaterial({color:0x2f6b45,transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false}),post=flatMat(0x2f6b45,.6),{samples,width}=streets[13]
 const [sx,sz]=points[14],line=samples.map((p,i)=>{const q=samples[Math.min(i+1,samples.length-1)],o=samples[Math.max(0,i-1)],d=q.clone().sub(o).setY(0).normalize();const at=k=>[p.x+k*d.z,p.z-k*d.x];return [at(width/2+.62),at(-width/2-.62)].sort((a,b)=>Math.hypot(a[0]-sx,a[1]-sz)-Math.hypot(b[0]-sx,b[1]-sz))[0]}).filter(([,z])=>z>-8.8&&z<4.7)
 for(let i=0;i+2<line.length;i+=2){
  const [x,z]=line[i],[u,w]=line[i+2],a=ground(x,z),b=ground(u,w),l=Math.hypot(u-x,w-z),g=new T.Group();if(laneGap(x,z)<.08||laneGap(u,w)<.08)continue
  g.position.set((x+u)/2,(a+b)/2,(z+w)/2);g.rotation.set(Math.atan2(a-b,l),Math.atan2(u-x,w-z),0,'YXZ');scene.add(g)
  block(g,0,.1,0,.004,.2,l,mesh).castShadow=false;block(g,0,.2,0,.012,.012,l,post);block(g,0,.1,-l/2,.014,.22,.014,post)
  walls.push({visible:true,position:g.position,rotation:{y:g.rotation.y},scale:{x:.03,z:l}})
 }
}
// West entrance of the Yongoreum building: glass doors under a canopy at the
// head of a few steps. The lot is confirmed on Roadview; sizes are estimates.
{
 const [x,z]=project([328.3,546]),turn=Math.atan2(-.889,.458),front=new T.Vector3(-.889,0,.458),y=yards.find(y=>y.id===36).level()
 const g=site(328.3,546,turn,y),steps=[]
 for(let j=0;j<3;j++)steps.push(block(g,0,.0075+j*.015-.05,.13-j*.035+.05,.82,.1,.26-j*.07,granite))
 g.updateMatrixWorld(true);surfaces.push(...steps)
 block(g,0,.19,.012,.8,.3,.02,entranceGlass)
 for(const k of [-.4,-.2,0,.2,.4])block(g,k,.19,.024,.012,.3,.012,trimMetal)
 block(g,0,.345,.024,.82,.014,.014,trimMetal);for(const k of [-.02,.02])block(g,k,.17,.034,.006,.09,.006,railPaint)
 block(g,0,.4,.19,.95,.012,.36,blueGlass)
 for(let k=-3;k<=3;k++)block(g,k*.15,.39,.19,.01,.018,.37,trimMetal)
 for(const s of [-1,1]){block(g,s*.44,.2,.34,.016,.4,.016,trimMetal);block(g,s*.42,.13,.16,.008,.008,.26,railPaint);block(g,s*.42,.08,.28,.008,.11,.008,railPaint)}
 block(g,0,.445,.02,.5,.05,.012,signText(512,52,'#e9ece9','#1d5a55','용오름대학',40))
 sideDoors.push({id:5,floor:'지하 1층',name:'용오름대학 서쪽 문',door:new T.Vector3(x,y+.24,z),normal:front})
}
// Ivy-covered wall holding the hill road above that car park.
{
 const ivy=stone.clone(),cap=flatMat(0xa29c90,.9),{samples,width}=streets[1],line=[]
 ivy.color.set(0x4a5a30)
 samples.forEach((p,k)=>{
  const x=p.x*17+720,y=p.z*17+620;if(!k||k>samples.length-2||x>313||y<505||y>556)return
  const v=samples[k+1].clone().sub(samples[k-1]).setY(0).normalize(),o=width/2+.30
  line.push([p.x+o*v.z,p.z-o*v.x,p.level+.06])
 })
 const yard=yards.find(y=>y.id===36)
 line.forEach(([x,z,h],i)=>{
  if(!i)return
  const [u,w,e]=line[i-1],l=Math.hypot(u-x,w-z),low=yard.level()-.1,top=(h+e)/2,g=new T.Group()
  g.position.set((x+u)/2,0,(z+w)/2);g.rotation.y=Math.atan2(u-x,w-z);scene.add(g)
  block(g,0,(low+top)/2,0,.05,top-low,l+.01,ivy);block(g,0,top,0,.07,.025,l+.01,cap)
  walls.push({visible:true,position:g.position,rotation:{y:g.rotation.y},scale:{x:.05,z:l}})
 })
}
// Yellow hatching on the asphalt between the lawn tip and the ring road.
{
 const yellow=flatMat(0xd3a02a,.85),at=(x,y)=>{const [u,v]=project([x,y]);return new T.Vector3(u,laneLevel(u,v)+.083,v)}
 const bar=(a,b,w=.012)=>{const p=at(...a),q=at(...b),l=Math.hypot(q.x-p.x,q.z-p.z),o=new T.Mesh(cube,yellow);o.scale.set(w,.002,l);o.position.copy(p).add(q).multiplyScalar(.5);o.position.y+=.004;o.rotation.set(Math.atan2(p.y-q.y,l),Math.atan2(q.x-p.x,q.z-p.z),0,'YXZ');o.userData.decorative=true;o.receiveShadow=true;scene.add(o)}
 const A=[506,634.5],B=[522.5,640.5],C=[518.5,624]
 bar(A,B);bar(B,C);bar(C,A)
 for(let k=1;k<6;k++){const m=(p,q)=>[mix(p[0],q[0],k/6),mix(p[1],q[1],k/6)];bar(m(C,A),m(C,B))}
}
