// Roadside features compared with Roadview (2025-07): the straight lane beside
// the stadium, the gymnasium junction and its clock tower, the garden outside
// the main gate and the shutter under the martial arts building. Sizes are
// estimates; every height follows the road or the ground beside it.
const blockWall=stone.clone();blockWall.color.set(0xf0e8d8)
const parapetMat=flatMat(0x9d978b,.95),rockMats=[0x7f7a72,0x6d6a65,0x8d877c].map(v=>flatMat(v,.95))
const rockShape=new T.IcosahedronGeometry(1,3)
{
 // Chipped by a few planes, so it has broad faces with soft edges.
 const p=rockShape.attributes.position,v=new T.Vector3(),cuts=[[1,.3,.2,.74],[-.8,.5,.3,.78],[.1,1,-.2,.7],[.3,-.2,1,.76],[-.3,.4,-1,.72],[-1,-.3,-.4,.8],[.7,.7,-.7,.8],[-.5,.8,.8,.82]].map(([a,b,c,d])=>[new T.Vector3(a,b,c).normalize(),d])
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);for(const [n,d] of cuts){const k=v.dot(n);if(k>d)v.addScaledVector(n,d-k)}v.multiplyScalar(1+.03*Math.sin(v.x*19+v.y*13)+.03*Math.cos(v.z*17));p.setXYZ(i,v.x*1.15,v.y*1.15,v.z*1.15)}
 rockShape.computeVertexNormals()
}
const rock=(x,y,z,r,turn=0,flat=.75)=>{const o=block(scene,x,y,z,r,r*flat,r*.8,rockMats[Math.abs(Math.round(x*37))%3],rockShape);o.rotation.y=turn;return o}
// A cloud-pruned pine: a leaning trunk whose branches end in small clipped pads.
const pineBark=flatMat(0x5f4c3d,.95)
function limb(a,b,r,mat){
 const d=b.clone().sub(a),o=block(scene,0,0,0,r,d.length()*1.04,r,mat,cyl);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
}
function gardenPine(px,pz,h=.42,base){
 if(onPaving(...project([px,pz])))return
 // Only beds that give their own level may lie inside a car park.
 if(base===undefined&&yards.some(y=>!y.strip&&yardGap(y,...project([px,pz]))<-.04))return
 const [x,z]=project([px,pz]),y=(base??ground(x,z))-.02,turn=px*1.7,on=(t,o,a)=>new T.Vector3(x+.09*h*Math.sin(t*3)*Math.cos(turn)+o*Math.cos(a),y+h*t,z+.09*h*Math.sin(t*3)*Math.sin(turn)+o*Math.sin(a))
 for(let j=0;j<4;j++)limb(on(j*.23,0,0),on((j+1)*.23,0,0),.019-.0035*j,pineBark)
 for(let j=0;j<7;j++){
  const a=turn+j*2.4,o=j===6?0:h*(.38-.035*j),t=.5+.08*j,p=on(t,o,a)
  if(o)limb(on(t-.08,0,0),p,.007,pineBark)
  for(const s of [-1,1])plantLater.push([p.x+s*h*.09*Math.sin(a),p.y+.01,p.z-s*h*.09*Math.cos(a),h*.17])
 }
 trees.push([x,z])
}
const shrubAt=(px,pz,r=.1)=>{const [x,z]=project([px,pz]);if(onPaving(x,z))return;plantLater.push([x,ground(x,z)+r*.5,z,r])}
// The one-way lane: block wall and rockery on the stadium side, a low parapet
// towards Sports Science.
{
 const {samples}=streets[0],px=p=>[720+17*p.x,620+17*p.z]
 const at=k=>{const p=samples[k],v=samples[k+1].clone().sub(samples[k-1]).setY(0).normalize();return [p,v]}
 const run=(off,from,to,make)=>{
  let last
  for(const k of exitLane){
   const [p,v]=at(k),z=620+17*p.z;if(z<from||z>to)continue
   // Positive offsets are on the stadium side.
   const q=new T.Vector3(p.x-v.z*off,p.level+.083,p.z+v.x*off)
   if(last)make(last,q,v,k)
   last=q
  }
 }
 const piece=(a,b,h,d,mat,low=.2)=>{
  const l=a.distanceTo(b),g=block(scene,(a.x+b.x)/2,(a.y+b.y)/2+(h-low)/2,(a.z+b.z)/2,d,h+low,l+.006,mat)
  g.rotation.set(Math.atan2(a.y-b.y,Math.hypot(a.x-b.x,a.z-b.z)),Math.atan2(b.x-a.x,b.z-a.z),0,'YXZ');return g
 }
 const solidWall=(a,b,d)=>walls.push({visible:true,position:a.clone().add(b).multiplyScalar(.5),rotation:{y:Math.atan2(b.x-a.x,b.z-a.z)},scale:{x:d,z:a.distanceTo(b)}})
 run(exitWall.offset,exitWall.from,exitWall.to,(a,b,v,k)=>{
  piece(a,b,exitWall.height,.045,blockWall);const cap=piece(a,b,exitWall.height+.012,.06,parapetMat,-exitWall.height);solidWall(a,b,.05)
  const s=(k*.618)%1,x=a.x-v.z*(.13+s*.05),z=a.z+v.x*(.13+s*.05)
  rock(x,a.y+exitWall.height+.035,z,.075+s*.04,k)
  if(k%2)rock(x-v.z*.13,a.y+exitWall.height+.09,z+v.x*.13,.07+s*.04,k*2)
  for(const [o,r] of [[.3+s*.06,.1],[.5,.12],[.72+s*.1,.11]]){const u=a.x-v.z*o,w=a.z+v.x*o;plantLater.push([u,Math.max(ground(u,w),a.y+exitWall.height)+.05,w,r+s*.03])}
 })
 run(-.33,436,628,(a,b)=>{piece(a,b,.07,.03,parapetMat,.5);solidWall(a,b,.03)})
 for(const z of [447,478,509,540,571,602])gardenPine(...(()=>{const k=exitLane.reduce((m,j)=>Math.abs(620+17*samples[j].z-z)<Math.abs(620+17*samples[m].z-z)?j:m),[p,v]=at(k);return [720+17*(p.x+v.z*.62),620+17*(p.z-v.x*.62)]})(),.62)
}
// Retaining wall that carries the footway of road 10 past the car park north of
// Inseong Hall. The drop follows from the two levels; its finish is an estimate.
{
 const {samples,width}=streets[lotWall.road],spec=footways.find(f=>f.road===lotWall.road),off=width/2+spec.width+spec.hedge+.022,[u,v]=lotWall.span.map(p=>(p-720)/17),line=[]
 samples.forEach((p,k)=>{
  if(!k||k===samples.length-1)return
  const d=samples[k+1].clone().sub(samples[k-1]).setY(0).normalize(),q=new T.Vector3(p.x-d.z*off,p.level+.083+.045,p.z+d.x*off)
  if(q.x>u&&q.x<v&&q.z<-13)line.push(q)
 })
 const p=[],uv=[],index=[];let run=0
 line.forEach((q,j)=>{
  if(j)run+=q.distanceTo(line[j-1])
  const n=line[Math.min(j+1,line.length-1)].clone().sub(line[Math.max(j-1,0)]).setY(0).normalize(),foot=Math.min(ground(q.x,q.z),ground(q.x-n.z*.1,q.z+n.x*.1))-.15
  p.push(q.x,foot,q.z,q.x,q.y,q.z);uv.push(run/.38,foot/.38,run/.38,q.y/.38)
  if(!j)return
  index.push(2*j-2,2*j,2*j-1,2*j-1,2*j,2*j+1)
  const a=line[j-1],o=block(scene,(a.x+q.x)/2,(a.y+q.y)/2-.02,(a.z+q.z)/2,.045,.05,a.distanceTo(q)+.008,parapetMat)
  o.rotation.set(Math.atan2(a.y-q.y,Math.hypot(a.x-q.x,a.z-q.z)),Math.atan2(q.x-a.x,q.z-a.z),0,'YXZ')
  walls.push({visible:true,position:o.position,rotation:{y:o.rotation.y},scale:{x:.045,z:a.distanceTo(q)}})
 })
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals()
 const face=blockWall.clone();face.side=T.DoubleSide
 const o=new T.Mesh(g,face);o.castShadow=o.receiveShadow=true;scene.add(o)
 // Steel railing on the wall: posts, three rails and bent bars that interlock
 // like a net (Roadview).
 const steel=new T.MeshStandardMaterial({color:0xc3c4bd,roughness:.5,metalness:.35,alphaTest:.45,side:T.DoubleSide,map:paint(256,128,c=>{
  c.clearRect(0,0,256,128);c.strokeStyle='#fff';c.lineWidth=9;c.lineJoin='round'
  for(let j=0;j<3;j++)for(const m of [1,-1]){const y=22+j*42;c.beginPath();for(let i=-1;i<9;i++){const x=i*32,h=m*(i%2?17:-17)*.62;c.lineTo(x+5,y+h);c.lineTo(x+27,y+h)}c.stroke()}
 })});steel.map.wrapS=T.RepeatWrapping
 const bar=(a,b,lift,t)=>{const m=block(scene,(a.x+b.x)/2,(a.y+b.y)/2+lift,(a.z+b.z)/2,t,t,a.distanceTo(b)+.004,railPaint);m.rotation.set(Math.atan2(a.y-b.y,Math.hypot(a.x-b.x,a.z-b.z)),Math.atan2(b.x-a.x,b.z-a.z),0,'YXZ')}
 const net=[],nuv=[],ni=[];let far=0
 line.forEach((q,j)=>{
  const y=q.y;if(j%2===0||j===line.length-1)block(scene,q.x,y+.05,q.z,.009,.11,.009,railPaint)
  if(j){const a=line[j-1];far+=a.distanceTo(q);for(const [l,t] of [[.1,.009],[.014,.006]])bar(a,q,l,t);ni.push(2*j-2,2*j,2*j-1,2*j-1,2*j,2*j+1)}
  net.push(q.x,y+.016,q.z,q.x,y+.098,q.z);nuv.push(far/.2,0,far/.2,1)
 })
 const ng=new T.BufferGeometry();ng.setAttribute('position',new T.Float32BufferAttribute(net,3));ng.setAttribute('uv',new T.Float32BufferAttribute(nuv,2));ng.setIndex(ni);ng.computeVertexNormals()
 const mesh=new T.Mesh(ng,steel);mesh.castShadow=true;scene.add(mesh)
 // Maples in the grass strip and red posts along the centre line.
 const red=flatMat(0xd9402a,.6),band=flatMat(0xf0efe9,.6),done=[]
 samples.forEach((p,k)=>{
  if(!k||k===samples.length-1)return
  const [px,pz]=pix(p),d=samples[k+1].clone().sub(samples[k-1]).setY(0).normalize(),o=width/2+.062,x=p.x-d.z*o,z=p.z+d.x*o
  if(px>880&&px<964&&!done.some(q=>Math.hypot(q[0]-x,q[1]-z)<.55)&&!lamps.some(l=>Math.hypot(l.x-x,l.z-z)<.2)){done.push([x,z]);plant(x,z,.5+.06*Math.sin(k*2),1,false,p.level+.09);trees.push([x,z])}
  if(px>908&&px<985&&pz<400&&k%4===0)for(const [y,h,r,m] of [[0,.008,.02,red],[.035,.062,.009,red],[.042,.007,.0098,band],[.056,.007,.0098,band]]){const c=block(scene,p.x,p.level+.083+y,p.z,r,h,r,m);c.userData.ghost=true}
 })
}
// Overgrown bank between the car park below the martial arts building and the
// lane, on both sides of its steps.
{
 const lot=yards.find(y=>y.id===lowerLotId),{width}=streets[10],s=stairways.find(o=>o.name==='deck'),p=[],index=[],rows=5
 const edge=new T.CatmullRomCurve3(lotBank.map(v=>{const [x,z]=project(v);return new T.Vector3(x,0,z)}),false,'catmullrom',0).getSpacedPoints(26)
 const nearest=q=>streets[10].samples.reduce((m,v)=>Math.hypot(v.x-q.x,v.z-q.z)<Math.hypot(m.x-q.x,m.z-q.z)?v:m)
 edge.forEach((q,j)=>{
  const c=nearest(q),l=Math.hypot(q.x-c.x,q.z-c.z),t=(width/2+.032)/l,x1=mix(c.x,q.x,t),z1=mix(c.z,q.z,t),top=yardLevel(lot,q.x,q.z)+.008,low=c.level+.083+.008
  for(let r=0;r<=rows;r++){
   const f=r/rows,x=mix(q.x-(x1-q.x)*.08,x1,f),z=mix(q.z-(z1-q.z)*.08,z1,f),along=(x-s.a[0])*s.dx+(z-s.a[1])*s.dz,side=Math.abs((x-s.a[0])*s.dz-(z-s.a[1])*s.dx)
   const under=side<s.width/2+.03&&along>-.02,y=mix(top,low,f)+(under?-.1*Math.sin(Math.PI*Math.min(1,f+.1)):.035*Math.sin(Math.PI*f))
   p.push(x,y,z)
   if(!under&&r>0&&r<rows&&side>s.width/2+.09)plantLater.push([x,y+.012,z,.035+.02*Math.abs(Math.sin(j*7+r*3))])
   if(j&&r){const k=j*(rows+1)+r,a=k-1,b=k-rows-1,d=b-1;index.push(d,a,b,b,a,k)}
  }
 })
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[v/1.1,p[i+2]/1.1]:[]),2));g.setIndex(index);g.computeVertexNormals()
 const mat=land.material.clone();mat.side=T.DoubleSide
 const o=new T.Mesh(g,mat);o.receiveShadow=true;scene.add(o);surfaces.push(o)
}
// Red raised paving across the junction in front of the gymnasium, with zebra
// crossings on its three sides.
let redPave
{
 const grain=paint(256,256,c=>{const random=lcg(77);c.fillStyle='#a5776b';c.fillRect(0,0,256,256);for(let i=0;i<5200;i++){c.fillStyle=['#8a6157','#b98d80','#9d6f63','#7b5a52','#c29f92'][i%5];c.globalAlpha=.35+random()*.4;c.fillRect(random()*256,random()*256,1+random()*2.4,1+random()*2.4)}})
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 const red=redPave=new T.MeshStandardMaterial({map:grain,roughness:.95,side:T.DoubleSide});paintOver.add(red)
 strip([[815,669.5],[838,656.5],[861,643.5]],1.36,red,.006,false)
 const zebra=(a,b,n,length)=>{
  const p=xy(a),q=xy(b),d=q.clone().sub(p),across=new T.Vector3(-d.z,0,d.x).normalize().multiplyScalar(length/2)
  for(let j=0;j<n;j++){const c=p.clone().addScaledVector(d,(j+.5)/n);strip([pix(c.clone().sub(across)),pix(c.clone().add(across))],d.length()/n*.52,markings,.01,false)}
 }
 zebra([804,658],[811,672],8,.36);zebra([813,641.5],[823,638],5,.28);zebra([826,680],[865,656],17,.34)
}
// White clock tower on four leaning legs at the corner of the stadium garden.
{
 const g=site(799,643,.55),white=flatMat(0xf1f2ee,.6),dial=signText(128,128,'#f7f7f2','#26302f','',10)
 dial.map=paint(128,128,c=>{c.fillStyle='#e8e9e3';c.fillRect(0,0,128,128);c.fillStyle='#fdfdf9';c.beginPath();c.arc(64,64,54,0,7);c.fill();c.strokeStyle='#26302f';c.lineWidth=4;c.stroke();for(let i=0;i<12;i++){c.save();c.translate(64,64);c.rotate(i*Math.PI/6);c.fillStyle='#26302f';c.fillRect(-2,-50,4,9);c.restore()}c.lineWidth=5;c.beginPath();c.moveTo(64,64);c.lineTo(45,44);c.moveTo(64,64);c.lineTo(88,36);c.stroke()})
 block(g,0,.01,0,.5,.06,.5,limestone)
 for(const a of [-1,1])for(const b of [-1,1]){
  const foot=new T.Vector3(a*.17,.02,b*.17),top=new T.Vector3(a*.05,1,b*.05),d=top.clone().sub(foot),o=block(g,0,0,0,.055,d.length(),.055,white)
  o.position.copy(foot).add(top).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
 }
 for(const y of [.5,.8])block(g,0,y,0,.2-.1*y,.025,.2-.1*y,white)
 block(g,0,1.07,0,.17,.17,.17,white);block(g,0,1.165,0,.2,.025,.2,white)
 for(let j=0;j<4;j++){const s=new T.Group();s.rotation.y=j*Math.PI/2;g.add(s);block(s,0,1.07,.0865,.14,.14,.004,dial)}
 obstruct(g,0,0,.46,.46)
 for(const [x,z,r] of [[808,634,.2],[805,640,.13],[806,650,.11],[800,653,.11],[793,656,.12],[786,660,.12],[779,664,.12],[771,668,.12]])shrubAt(x,z,r)
 for(const [x,z] of [[788,646],[780,652],[770,658],[826,634],[832,628],[838,624]])gardenPine(x,z,.4)
}
// Lawn with pines and clipped shrubs in front of the wood, west of the gym.
for(const [x,z] of [[700,731],[715,736],[731,731],[745,727],[758,718],[738,741],[722,746],[771,707]])gardenPine(x,z,.38)
for(let j=0;j<11;j++)shrubAt(694+j*9.4,727.5-j*2.35-(j>6?(j-6)*1.6:0),.1)
// Outside the main gate: the boulder among pines on its kerbed island.
{
 const g=site(1161,484,.5),face=flatMat(0x9a968e,.95)
 const o=block(g,0,.1,0,.27,.13,.07,face,rockShape);obstruct(g,0,0,.5,.14)
 for(const [x,z,r] of [[1153,484,.11],[1155,490,.12],[1160,491,.12],[1167,487,.12],[1171,481,.12],[1165,480,.07]])shrubAt(x,z,r)
 for(const [x,z] of [[1157,494],[1164,493],[1171,488],[1151,491],[1167,498]])gardenPine(x,z,.5)
 for(const [x,z] of [[1096,474],[1102,471],[1124,452],[1120,449],[1128,448]])shrubAt(x,z,.12)
}
// Shutter under the deck of the martial arts building.
{
 const [x,z]=shutter.at,y=ground(x,z+.3),steel=signText(256,256,'#c3c6c6','#8f9494','',10),deck=pads[1][2]
 steel.map=paint(256,256,c=>{c.fillStyle='#c5c8c8';c.fillRect(0,0,256,256);c.fillStyle='#a4a9aa';for(let j=0;j<32;j++)c.fillRect(0,j*8,256,2)})
 box(x,y,z+.02,.5,.43,.03,0xffffff).material=steel
 for(const s of [-1,1]){
  // Side walls step down with the bank.
  for(let j=0;j<6;j++){
   const w=z+.05+j*.17,h=Math.max(.05,Math.max(ground(x+s*.62,w),y)-y+.05),o=box(x+s*(shutter.half+.02),y-.15,w+.08,.045,h+.15,.175,0xa89f8b);o.material=blockWall
   walls.push({visible:true,position:o.position,rotation:o.rotation,scale:{x:.05,z:.18}})
  }
 }
 for(let j=0;j<5;j++)shrubAt(691+j*3.4,338+j%2*4,.1)
 for(const [a,b] of [[694,339],[700,338],[705,340]])gardenPine(a,b,.4)
}
// Avenue mouth of the Sports Science car park: red paving, zebra crossings and
// the island of pines in its stone planter between the two openings.
{
 strip([[975,569.5],[991,560],[1006,551.2]],1.1,redPave,.006,false)
 // Two lanes lead out to the gate.
 {
  const {curve}=streets[11],total=curve.getLength()
  for(let k=0;k*.8<total;k++){
   const at=d=>{const t=Math.min(1,d/total),p=curve.getPointAt(t),v=curve.getTangentAt(t);return pix({x:p.x-.31*v.z,z:p.z+.31*v.x})},a=at(k*.8),b=at(k*.8+.3)
   if(a[0]>1012&&b[0]<1096)strip([a,b],.014,markings,.008,false)
  }
 }
 const zebra=(a,b,n,length)=>{
  const p=xy(a),q=xy(b),d=q.clone().sub(p),across=new T.Vector3(-d.z,0,d.x).normalize().multiplyScalar(length/2)
  for(let j=0;j<n;j++){const c=p.clone().addScaledVector(d,(j+.5)/n);strip([pix(c.clone().sub(across)),pix(c.clone().add(across))],d.length()/n*.52,markings,.01,false)}
 }
 zebra([955.5,567],[968,558],9,.28);zebra([905.5,595],[919,588],9,.28);zebra([964,561],[973,577],10,.28)
 const ring=[[925,560.5],[936,559.5],[943.5,560.5],[946,563],[934,570.5],[921,578],[912,581.5],[909,577],[911,570],[917,563.5]].map(project),n=ring.length
 // The wall top follows the slope of the ground and stays about 0.8 m high.
 const rim=ring.map(([x,z])=>new T.Vector3(x,Math.min(ground(x,z),laneTop(pix({x,z}),11)+.1)+.075,z)),mid=rim.reduce((v,p)=>v.add(p),new T.Vector3()).divideScalar(n);mid.y+=.05
 const verts=[],tri=(...l)=>l.forEach(p=>verts.push(p.x,p.y,p.z))
 rim.forEach((a,j)=>{
  const b=rim[(j+1)%n],l=Math.hypot(b.x-a.x,b.z-a.z),o=block(scene,(a.x+b.x)/2,(a.y+b.y)/2-.08,(a.z+b.z)/2,.035,.17,a.distanceTo(b)+.03,limestone)
  o.rotation.set(Math.atan2(a.y-b.y,l),Math.atan2(b.x-a.x,b.z-a.z),0,'YXZ')
  walls.push({visible:true,position:o.position,rotation:o.rotation,scale:{x:.04,z:l}});tri(mid,a,b,mid,b,a)
 })
 const soil=new T.BufferGeometry();soil.setAttribute('position',new T.Float32BufferAttribute(verts,3));soil.computeVertexNormals()
 const bark=new T.Mesh(soil,flatMat(0x7a5a45,1));bark.receiveShadow=true;scene.add(bark)
 for(const [x,z] of [[917,569],[923,565],[923,574],[930,564],[930,570],[936,563],[937,567],[942,563],[914,576]])gardenPine(x,z,.72,mid.y-.02)
}
// Garden between the avenue and Inseong Hall: clipped pines and hedge, a small
// arched timber bridge and the deck beside the path. Places read from Roadview.
{
 const plank=flatMat(0x6f5a4a,.9),rod=flatMat(0x4c4038,.7)
 for(const [x,z] of [[1046,497],[1054,501],[1058,490],[1050,486],[1040,487],[1060,481]])gardenPine(x,z,.34)
 for(let j=0;j<12;j++)shrubAt(1057.5-j*1.9,474.5+0*j+j*1.5,.085)
 for(const [x,z,r] of [[1049,492,.2],[1037,494,.13],[1006,540,.11],[986,539,.12],[982,543,.09]])shrubAt(x,z,r)
 for(const [x,z,r] of [[989,539,.1],[985,541,.06],[1013,534,.06]]){const [a,b]=project([x,z]);rock(a,ground(a,b)+.03,b,r,x)}
 {const [x,z]=project([995,549.5]),o=box(x,ground(x,z)-.05,z,.3,.09,.26,0xffffff);o.material=plank;o.rotation.y=.5;o.userData.walkable=true}
 // The bridge spans a dip in the planting; its ends meet the lawn.
 const a=project([1005.5,533.5]),b=project([1013,529]),l=Math.hypot(b[0]-a[0],b[1]-a[1]),turn=Math.atan2(b[0]-a[0],b[1]-a[1]),ya=ground(...a),yb=ground(...b),N=11
 for(let j=0;j<N;j++){
  const t=(j+.5)/N,x=mix(a[0],b[0],t),z=mix(a[1],b[1],t),y=mix(ya,yb,t)+.012+.075*Math.sin(Math.PI*t),o=box(x,y-.018,z,.16,.018,l/N+.004,0xffffff)
  o.material=plank;o.rotation.y=turn;o.userData.walkable=true
  for(const s of [-1,1]){const u=x+s*.075*Math.cos(turn),w=z-s*.075*Math.sin(turn);block(scene,u,y+.05,w,.006,.1,.006,rod);const r=block(scene,u,y+.1,w,.012,.01,l/N+.012,rod);r.rotation.y=turn}
 }
 for(const s of [-1,1])walls.push({visible:true,position:new T.Vector3((a[0]+b[0])/2+s*.08*Math.cos(turn),0,(a[1]+b[1])/2-s*.08*Math.sin(turn)),rotation:{y:turn},scale:{x:.01,z:l}})
}
// Pines on the bank between the avenue and the open-air theatre.
for(const [x,z] of [[1040,546],[1050,540],[1060,534],[1069,532],[1055,549],[1066,543],[1090,524],[1098,519],[1108,513],[1093,531]])gardenPine(x,z,.75)
// South front of the martial arts building: split-block retaining walls that
// flare out beside the stairs, a clipped hedge, the white deck on round columns
// and the rock garden down to the road (Roadview). Depths are estimates.
{
 const s=stairways.find(o=>o.name==='plaza'),top=s.high
 const face=new T.MeshStandardMaterial({roughness:.95,side:T.DoubleSide,map:paint(256,256,c=>{
  const random=lcg(41);c.fillStyle='#57493b';c.fillRect(0,0,256,256)
  for(let j=0;j<8;j++)for(let i=-1;i<4;i++){const x=i*64+j%2*32,y=j*32,k=random();c.fillStyle=['#8f7d69','#86745f','#978571','#7f6d59'][k*4|0];c.fillRect(x+1,y+1,62,27);c.fillStyle='rgba(255,240,215,.16)';c.fillRect(x+1,y+1,62,8);c.fillStyle='rgba(40,28,18,.2)';c.fillRect(x+34,y+1,29,27)}
 })});face.map.wrapS=face.map.wrapT=T.RepeatWrapping
 const cap=flatMat(0xb5a088,.95),hedge=[]
 const retaining=(line,level,low)=>{
  const pts=new T.CatmullRomCurve3(line.map(xy)).getSpacedPoints(line.length*6),v=[],uv=[],index=[];let run=0
  pts.forEach((p,j)=>{
   if(j)run+=p.distanceTo(pts[j-1])
   v.push(p.x,low,p.z,p.x,level,p.z);uv.push(run/.75,low/.45,run/.75,level/.45)
   if(j){
    index.push(2*j-2,2*j,2*j-1,2*j-1,2*j,2*j+1)
    const q=pts[j-1],l=Math.hypot(p.x-q.x,p.z-q.z),o=block(scene,(p.x+q.x)/2,level+.005,(p.z+q.z)/2,.05,.022,l+.012,cap);o.rotation.y=Math.atan2(p.x-q.x,p.z-q.z)
    walls.push({visible:true,position:o.position,rotation:o.rotation,scale:{x:.05,z:l}})
   }
  })
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals()
  const m=new T.Mesh(g,face);m.castShadow=m.receiveShadow=true;scene.add(m);return pts
 }
 const foot=s.low-.25,west=[[590,331.6],[604,328.4],[622,328],[638,330],[644,330.6],[646.3,326],[646.2,312]],east=[[659.6,312],[659.6,326],[659.6,332],[660.8,334.6],[665,335.4],[673,335.4]]
 const a=retaining(west,top+.02,foot),b=retaining(east,top+.02,foot)
 // Earth behind the west wall, level with the plaza.
 const bed=[...a.map(p=>[p.x,p.z]),...[[645.6,323],[622,325],[604,326],[592,330]].map(project)]
 const soil=new T.Mesh(new T.ShapeGeometry(new T.Shape(bed.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-Math.PI/2),flatMat(0x5f6d3c,1));soil.position.y=top+.002;soil.receiveShadow=true;scene.add(soil)
 a.forEach((p,j)=>{if(j>3&&j<a.length-13)plantLater.push([p.x,top+.05,p.z-.1,.1])})
 b.forEach((p,j)=>{if(j>14)plantLater.push([p.x+.02,top+.05,p.z-.02,.07])})
 for(const [x,z] of [[618,325],[632,325.5],[643,323]])gardenPine(x,z,.5,top+.01)
 // Asphalt from the kerb to the foot of the stairs.
 {
  const v=[],n=8
  for(let j=0;j<=n;j++){const u=mix(644.5,662,j/n),[x,z]=project([u,330.2]),[a,b]=project([u,337.5]);v.push(x,s.low,z,a,laneTop([u,337.5],0)+.004,b)}
  const g=new T.BufferGeometry(),index=[];for(let j=0;j<n;j++)index.push(2*j,2*j+1,2*j+2,2*j+1,2*j+3,2*j+2)
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(index);g.computeVertexNormals()
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0x7c7a75,roughness:.95,side:T.DoubleSide}));m.receiveShadow=true;scene.add(m);surfaces.push(m)
 }
 // Deck, parapet and columns in front of the recessed ground floor.
 const [x0,z0]=project([664,332]),[x1]=project([723,332]),w=x1-x0,mid=(x0+x1)/2,panel=flatMat(0xdfe1df,.6),dark=flatMat(0x27363c,.35),rod=flatMat(0x9aa0a3,.5)
 block(scene,mid,top+.36,z0+.004,w-.06,.7,.012,dark)
 block(scene,mid,top-.04,z0+.09,w,.1,.2,panel);block(scene,mid,top+.045,z0+.185,w,.07,.012,panel)
 for(const y of [.1,.125,.15])block(scene,mid,top+y,z0+.185,w,.006,.006,rod)
 block(scene,mid,top+.73,z0+.085,w,.07,.2,panel)
 for(let j=0;j<=6;j++){const x=x0+.05+(w-.1)*j/6;block(scene,x,top+.35,z0+.13,.045,.72,.045,panel,cyl)}
 for(let j=0;j<14;j++)block(scene,x0+.12+j*(w-.24)/13,top+.125,z0+.185,.006,.09,.006,rod)
 // Rocks and clipped shrubs between the deck and the kerb.
 for(let j=0;j<90;j++){
  const t=(j*.618)%1,px=674+j*.39,z=334.6+t*(4+Math.max(0,px-680)*.5),[x,q]=project([px,z])
  if(px>709||laneGap(x,q)<.12)continue
  if(j%3===1)plantLater.push([x,streetHeight(x,q)+.05,q,.075+t*.03]);else rock(x,streetHeight(x,q)+.02,q,.055+t*.05,j*1.3,.8)
 }
}
// Gymnasium front: the second sloping bay over Gate 1, the judo mural at its
// end, planters on the long steps and clipped pines (Roadview).
{
 const root=facadeRoots[8][0][2],stoneMat=flatMat(0xbdbcb6,.8),add=(...a)=>block(root,...a)
 const wedge=new T.ExtrudeGeometry(new T.Shape([[0,0],[.42,0],[.42,.22],[0,.5]].map(p=>new T.Vector2(...p))),{depth:1.06,bevelEnabled:false}).rotateY(-Math.PI/2)
 add(2.62,.72,0,1,1,1,stoneMat,wedge)
 const slope=add(2.09,1.13,.225,1.06,1,1,facadeMaterial(15,5,(g,W,H)=>g.curtain(0,0,W,H,1.2,5,{rows:2,tint:['#8fb0ac','#a5c2bd'],slab:'#8aa9a5'}),15),new T.PlaneGeometry(1,.51));slope.rotation.x=-.98
 const gateGlass=facadeMaterial(10,6,(g,W,H)=>g.curtain(0,0,W,H,1.25,2.3,{rows:1,tint:['#2c3a3d','#35464a','#263336'],slab:'#1c2427',mullion:'#8f9796'}),16)
 for(const s of [-1,1]){add(s*2.09,.4,.08,1,.6,.012,gateGlass);for(const x of [1.58,2.6])add(s*x,.4,.13,.07,.64,.2,stoneMat)}
 for(const [x,words] of [[1.95,'종합체육관'],[2.4,'GATE 1'],[-2.09,'GATE 2']]){
  const m=new T.MeshStandardMaterial({transparent:true,roughness:.5,map:paint(256,64,c=>{c.clearRect(0,0,256,64);c.fillStyle='#8a6a34';c.font='bold '+(words.length>6?40:44)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(words,128,34)})})
  add(x,.8,.425,.44,.11,1,m,new T.PlaneGeometry(1,1)).castShadow=false
 }
 const mural=new T.MeshStandardMaterial({roughness:.8,map:paint(384,1024,c=>{
  c.fillStyle='#f0f1ef';c.fillRect(0,0,384,1024);c.fillStyle='rgba(0,0,0,.05)';for(let i=0;i<384;i+=16)c.fillRect(i,0,3,1024)
  ;['#4aa3dc','#e2b13a','#12181f','#16202c','#d13b45'].forEach((v,i)=>{c.fillStyle=v;c.fillRect(i*76.8,430,77,594)})
  c.fillStyle='rgba(0,0,0,.16)';for(let i=0;i<384;i+=16)c.fillRect(i,430,4,594)
  // Two judo players as a plain pictogram.
  c.strokeStyle=c.fillStyle='#15181b';c.lineCap=c.lineJoin='round';c.lineWidth=34
  const line=(...p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
  c.beginPath();c.arc(112,170,27,0,7);c.fill();line([118,225],[150,290],[92,330],[52,392]);line([150,290],[176,340],[158,400]);line([120,232],[190,226])
  c.beginPath();c.arc(322,196,26,0,7);c.fill();line([276,172],[204,150],[176,92],[236,56]);line([204,150],[132,118],[96,62]);line([272,176],[214,222])
 })})
 add(2.84,1.0,.012,.34,1.8,.02,mural)
 for(const x of [2.66,3.0])add(x,1,.05,.04,1.82,.1,stoneMat)
 // Stone planters part the steps into one wide flight and one at each gate.
 const steps=[[-1.38,.88],[1.38,.88],[2.72,.2]]
 for(const [x,w] of steps){
  const o=add(x,.02,.29,w,.3,.24,blockWall);root.updateWorldMatrix(true,true)
  const p=o.getWorldPosition(new T.Vector3());walls.push({visible:true,position:p,rotation:{y:root.rotation.y},scale:{x:w,z:.24}})
  for(const k of w>.5?[-.36,-.12,.12,.36]:[0]){const q=root.localToWorld(new T.Vector3(x+k*w,.2,.29));plantLater.push([q.x,q.y,q.z,.09])}
 }
 add(3.1,-.03,.21,.56,.1,.34,new T.MeshStandardMaterial({color:0x4f6b35,roughness:1}))
 for(const x of [2.9,3.1,3.3]){const p=pix(root.localToWorld(new T.Vector3(x,0,.26)));gardenPine(p[0],p[1],.36)}
}
// Dense trees behind the gymnasium's car park and along the east edge of the
// Sports Science car park. Roadview shows both rows closed; numbers are estimates.
{
 const put=(x,z,s,kind)=>{const [a,b]=project([x,z]);if(extraFootprints.some(f=>Math.hypot(f[0]-a,f[1]-b)<Math.min(f[2],f[3])+.1)||laneGap(a,b)<.25||Math.hypot(a-hillTop[0],b-hillTop[1])<.75||yards.some(y=>yardGap(y,a,b)<.12))return;plant(a,b,s,kind,false,ground(a,b));trees.push([a,b])}
 for(let j=0;j<13;j++)for(const r of [0,1])put(880+j*7+r*3.5+r*5,682+j*4.4+r*2-r*8.5,1.25+.25*Math.sin(j*5+r),(j+r)%3===0?1:0)
 for(let j=0;j<15;j++)put(891+j*2.8,418+j*8.6,1.2+.2*Math.sin(j*3),0)
}
// Kerbed pit in a footway, tilted with the road so that no side of it sinks.
function treePit(x,y,z,w,turn,a,b,rim,soil){
 const tilt=-Math.atan2(b.level-a.level,Math.hypot(b.x-a.x,b.z-a.z))
 block(scene,x,y+.01,z,w,.012,.15,rim).rotation.set(tilt,turn,0,'YXZ')
 block(scene,x,y+.012,z,w-.03,.014,.12,soil).rotation.set(tilt,turn,0,'YXZ')
}
// Street trees in kerbed pits on the road side of the avenue's footways.
{
 const {samples,width}=streets[11],rim=flatMat(0xb9b6ae,.9),soil=flatMat(0x59603a,1),done=[],guided=gateWalk.getSpacedPoints(400)
 for(let k=6;k<samples.length-6;k++)for(const s of [-1,1]){
  const p=samples[k],v=samples[k+1].clone().sub(samples[k-1]).setY(0).normalize(),off=width/2+.1,x=p.x+s*v.z*off,z=p.z-s*v.x*off,[px]=pix({x,z})
  if(px<870||px>1125||done.some(q=>Math.hypot(q[0]-x,q[1]-z)<.8)||lamps.some(l=>Math.hypot(l.x-x,l.z-z)<.3)||guided.some(g=>Math.hypot(g.x-x,g.z-z)<.2))continue
  if(yards.some(y=>yardGap(y,x,z)<.45)||[0,9,10].some(i=>nearestOn(i,{x,z})[0]<streets[i].width/2+.45)||[[1108,488],[1085,503],[1100,496],[1050,512],[1001,548],[1079,524]].some(q=>{const [a,b]=project(q);return Math.hypot(a-x,b-z)<.36}))continue
  done.push([x,z]);const y=p.level+.083,turn=Math.atan2(v.x,v.z)
  treePit(x,y,z,.15,turn,samples[k-1],samples[k+1],rim,soil)
  plant(x,z,.8+.12*Math.sin(k),1,false,y);trees.push([x,z])
 }
}
// The same pits line both kerbs of the ring road up to the Yongoreum building
// and its stadium side in the north and west (Roadview).
{
 const {samples,width}=streets[0],rim=flatMat(0xb9b6ae,.9),soil=flatMat(0x59603a,1),done=[],{outs}=footways[0]
 for(let k=4;k<samples.length-4;k++)for(const s of [-1,1]){
  const p=samples[k],v=samples[k+1].clone().sub(samples[k-1]).setY(0).normalize(),off=width/2+.11,x=p.x+s*v.z*off,z=p.z-s*v.x*off,[px,pz]=pix({x,z})
  if(p.plain||outs[k]>.01||px>742&&pz<670||px>782||Math.hypot(px-714,pz-718)<6||Math.hypot(px-698.4,pz-703.6)<6||s>0&&(px<574||pz<660)||pz<420&&px>655)continue
  if(done.some(q=>Math.hypot(q[0]-x,q[1]-z)<.78)||lamps.some(l=>Math.hypot(l.x-x,l.z-z)<.2)||yards.some(y=>yardGap(y,x,z)<.3)||stairways.some(o=>o.b&&Math.hypot(o.b[0]-x,o.b[1]-z)<.6)||streets.some((o,i)=>i&&nearestOn(i,{x,z})[0]<o.width/2+.45))continue
  done.push([x,z]);const y=p.level+.083,turn=Math.atan2(v.x,v.z)
  treePit(x,y,z,.13,turn,samples[k-1],samples[k+1],rim,soil)
  const small=done.length%3===0;plant(x,z,small?.42:.8+.1*Math.sin(k),small?0:1,false,y);trees.push([x,z])
 }
}
// Bed along the front of Sports Science: tall garden pines, round shrubs and a
// low hedge behind the kerb, with black and white wheel stops at the bays.
{
 const root=facadeRoots[2][0][1],w=root.userData.v,black=flatMat(0x26282a,.9),white=flatMat(0xd9d8d2,.9),at=(x,z)=>pix(root.localToWorld(new T.Vector3(x,0,z)))
 root.updateWorldMatrix(true,false)
 const door=offsets[2]||0
 const earth=flatMat(0x6b6a45,1),lot=yards.find(y=>y.id===sportsLotId),n=44,step=(w-.3)/n
 for(let j=0;j<n;j++){
  const x=(j+.5)*step-(w-.3)/2;if(Math.abs(x-door)<1.62)continue
  const p=root.localToWorld(new T.Vector3(x,0,.14)),y=(yardGap(lot,p.x,p.z)<.1?yardLevel(lot,p.x,p.z):ground(p.x,p.z)),h=y-root.getWorldPosition(new T.Vector3()).y
  block(root,x,h-.02,.13,step+.004,.075,.17,earth);block(root,x,h-.02,.222,step+.004,.09,.016,limestone)
  const [a,b]=at(x,.13)
  if(j%7===3)gardenPine(a,b,.5,y+.02);else plantLater.push([p.x,y+(j%7===0?.09:.05),p.z,j%7===0?.1:.06])
 }
 for(const s of slots)if(s.zone===sportsLotId&&s.line){
  const p=s.line.getWorldPosition(new T.Vector3()),local=root.worldToLocal(p.clone());if(local.z<0||local.z>1.1||Math.abs(local.x)>w/2)continue
  for(let i=-3;i<=3;i++){const o=block(root,local.x+i*.022,local.y+.012,local.z-.2,.022,.014,.02,i%2?white:black);o.userData.ghost=true}
 }
}
