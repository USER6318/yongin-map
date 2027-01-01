// Humanities (7) and ROTC (6) fronts and the ground between them, rebuilt from
// Roadview (2025-07) and Skyview. Sizes, step counts and the court behind the
// humanities building, which Roadview does not reach, are estimates.
const westTone={},westMat=(color,rough=.85,metal=0)=>westTone[color+'/'+rough]??=new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,side:T.DoubleSide})
function westText(w,h,text,bg,ink,size,vertical){
 return new T.MeshStandardMaterial({roughness:.6,map:paint(w,h,c=>{
  c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px Malgun Gothic'
  if(vertical)[...text].forEach((q,k)=>c.fillText(q,w/2,(k+.5)*h/text.length));else c.fillText(text,w/2,h/2,w*.94)
 })})
}
// Keep walkers, planting and grass out of a box given in a front's own axes.
function westSolid(front,x,z,w,d){
 const p=front.localToWorld(new T.Vector3(x,0,z)),a=front.parent.rotation.y
 walls.push({visible:true,position:p,rotation:{y:a},scale:{x:w,z:d}});extraFootprints.push([p.x,p.z,w/2,d/2,a])
}
// Double glass doors with side lights, about two and a half metres high.
function westDoors(part,z,w){
 part(0,.24,z,w,.3,.05,trimMetal)
 const n=6
 for(let k=0;k<n;k++){
  const x=(k-(n-1)/2)*w/n*.97
  part(x,.205,z+.03,w/n*.88,.225,.012,entranceGlass);part(x,.35,z+.03,w/n*.88,.05,.012,entranceGlass)
  if(k===2||k===3)part(x+(k===2?.045:-.045),.2,z+.042,.006,.09,.01,limestone)
 }
}
function westEntrance(root,i,t){
 const front=new T.Group();root.add(front);front.position.x=offsets[i];root.updateMatrixWorld(true)
 const part=(...a)=>block(front,...a),floor=(...a)=>{const o=part(...a);entryFloors.push(o);return o}
 const reach=i===7?humanitiesFront(front,part,floor,t):rotcFront(front,part,floor,t)
 const normal=new T.Vector3(0,0,1).applyQuaternion(root.quaternion)
 doors[i]={door:front.localToWorld(new T.Vector3(0,.24,.1)),normal,apronEnd:reach}
 front.traverse(o=>{if(o.isMesh){o.userData.id=i;targets.push(o)}})
}
// Steps from the street to the glass front: a fan of granite steps, a long
// flight, a landing and a shorter flight, under a cream vault that follows them.
function humanitiesFront(front,part,floor,t){
 const S=frontSteps,w=S.half*2,base=front.getWorldPosition(new T.Vector3()).y
 part(0,t/2+.09,.036,1.38,t,.068,facadeMaterial(13.8,t*10,(g,W,H)=>g.curtain(0,0,W,H,1.25,3.75,{tint:tealPanes,slab:teal,rows:3,open:.04}),20))
 westDoors(part,.075,.62)
 const foot=[-.3,0,.3].map(x=>front.localToWorld(new T.Vector3(x,0,1.93))).map(p=>streetHeightAtEntry(p)-base)
 const low=foot[1]+.004,fanTop=low+.09,grey=westMat(0x8f867b,.9),side=westMat(0xb5aea2,.92),granite=westMat(0xd3d4d2,.8),edge=westMat(0x77746e,.9),nose=westMat(0xd9d3c8,.9)
 // Two flights with a landing between, one box a riser.
 const upper=Math.round((.09-fanTop)*.38/.0162),lower=Math.round((.09-fanTop)*.62/.0162),rise=(.09-fanTop)/(upper+lower),tread=.0305
 floor(0,-.31,.18,w+.06,.8,.24,grey)
 let z=.3,y=.09
 const marks=[[z,y]]
 const flight=n=>{for(let j=0;j<n;j++){y-=rise;floor(0,y-.4,z+tread/2,w,.8,tread+.001,grey);part(0,y-.0035,z+tread+.001,w,.007,.005,nose);z+=tread}}
 flight(upper-1);y-=rise;floor(0,y-.4,z+.075,w,.8,.15,grey);marks.push([z,y]);z+=.15;marks.push([z,y])
 flight(lower-1);y-=rise;marks.push([z,y])
 const head=z
 // The fan wraps the front and the south side; the north side is cut straight.
 const fan=(k,top)=>{const x0=-w/2-.05-k*.036,x1=w/2+.03+k*.012,z1=head+.2+k*.034;floor((x0+x1)/2,top-.3,(head-.02+z1)/2,x1-x0,.6,z1-head+.02,granite);part((x0+x1)/2,top-.004,z1-.002,x1-x0,.007,.003,edge);return [x0,x1,z1]}
 let last
 for(let k=0;k<6;k++)last=fan(k,y-k*.015)
 part((last[0]+last[1])/2,low+.006,last[2]+.03,last[1]-last[0],.008,.045,westMat(0x3c4a4a,.7))
 // Concrete stringers, granite posts, green glass panels and a steel rail.
 const pane=new T.MeshStandardMaterial({color:0x7fae98,transparent:true,opacity:.55,roughness:.2,side:T.DoubleSide}),steel=westMat(0xb9c0c1,.35,.6),post=westMat(0xbdb6a9,.85)
 for(const s of [-1,1]){
  const x=s*(w/2+.03)
  for(const [a,b] of [[0,1],[2,3]]){
   const [za,ya]=marks[a],[zb,yb]=marks[b],l=Math.hypot(zb-za,yb-ya),r=Math.atan2(ya-yb,zb-za)
   const lay=(lift,h,d,mat,dx=0)=>{const o=part(x+dx,(ya+yb)/2+lift,(za+zb)/2,d,h,l,mat);o.rotation.x=r;return o}
   lay(-.2,.42,.05,side);lay(.055,.062,.008,pane).castShadow=false;lay(.1,.012,.022,steel);lay(.018,.01,.018,steel)
   for(const [zz,yy] of [marks[a],marks[b]])part(x,yy+.015,zz,.05,.21,.05,post)
  }
  part(x,marks[1][1]-.2,(marks[1][0]+marks[2][0])/2,.05,.42,.16,side);part(x,-.12,.18,.05,.42,.24,side)
  for(const lift of [.05,.1])part(x,.09+lift,.18,.012,.01,.24,steel)
  westSolid(front,x,(marks[0][0]+head)/2,.05,head-marks[0][0]+.05)
 }
 // Vaulted roof in two lengths, each parallel to its flight.
 const cream=new T.MeshStandardMaterial({color:0xe4d3a0,transparent:true,opacity:.93,roughness:.45,side:T.DoubleSide,emissive:0x5a4a20,emissiveIntensity:.12})
 const line=zz=>{for(let k=1;k<marks.length;k++)if(zz<=marks[k][0]||k===marks.length-1){const [a,b]=marks[k-1],[c,d]=marks[k];return mix(b,d,T.MathUtils.clamp((zz-a)/(c-a),0,1))}}
 const vault=(z0,z1,y0,y1,half)=>{
  const pos=[],idx=[],n=14
  for(let j=0;j<=n;j++){const a=(j/n-.5)*2,x=a*half,arch=.1*(1-a*a);for(const [zz,yy] of [[z0,y0],[z1,y1]])pos.push(x,yy+arch,zz);if(j){const q=j*2;idx.push(q-2,q-1,q,q,q-1,q+1)}}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals()
  part(0,0,0,1,1,1,cream,geo)
  const l=Math.hypot(z1-z0,y1-y0),r=Math.atan2(y0-y1,z1-z0),ribs=Math.round(l/.16)
  for(const s of [-1,1])part(s*half,(y0+y1)/2,(z0+z1)/2,.014,.014,l,steel).rotation.x=r
  for(let q=0;q<=ribs;q++)for(let j=0;j<n;j++){
   const e=q===0||q===ribs;if(!e&&q%2)continue
   const a=(j/n-.5)*2,b=((j+1)/n-.5)*2,ha=.1*(1-a*a),hb=.1*(1-b*b),k=q/ribs
   const o=part((a+b)/2*half,mix(y0,y1,k)+(ha+hb)/2+.004,mix(z0,z1,k),Math.hypot((b-a)*half,hb-ha)+.001,e?.012:.005,.008,steel);o.rotation.z=Math.atan2(hb-ha,(b-a)*half)
  }
 }
 const lift=.27,front1=head+.14
 vault(.09,marks[2][0]+.04,.09+lift+.05,marks[2][1]+lift+.045,.32)
 vault(marks[1][0]+.02,front1,marks[1][1]+lift-.005,marks[3][1]+lift,.36)
 for(const s of [-1,1]){
  for(const zz of [.12,marks[1][0]+.03,marks[2][0]-.02,(marks[2][0]+head)/2])part(s*(w/2+.03),line(zz)+lift/2+.03,zz,.014,lift+.06,.014,steel)
  part(s*.335,y+lift/2-.02,front1-.03,.016,lift+.02,.016,steel)
  westSolid(front,s*.335,front1-.03,.02,.02)
 }
 const light=new T.PointLight(0xffdda3,.25,1.3,1.7);light.position.set(0,.36,.35);front.add(light)
 // The storey at car park level, whose barred windows show above the hedge.
 const panel=new T.Mesh(cube,facadeMaterial(18.5,5,(g,W,H)=>{
  g.panels(0,0,W,H,1.7,1.25,'#c3c8cb','#20283048',.6,.1)
  g.bays(W,3.45,(x,u)=>{g.win(x+u*.2,1.75,u*.6,1.7,{n:2,frame:'#d8dcdc',tint:'#33434a',sill:false});for(let b=0;b<9;b++)g.rect(x+u*.2+b*u*.6/8-.02,1.7,.045,1.8,'#4a5254',.5,.3,1);g.rect(x-.24,0,.48,H,'#d9dcdd',.8,0,.9)})
 },23))
 panel.scale.set(1.85,.5,.03);panel.position.set(1.62,.09-.25,.045);panel.receiveShadow=true;front.add(panel)
 for(const s of [-1,1])part(s*.52,-.16,.045,.36,.5,.03,facadeMaterial(3.6,5,(g,W,H)=>g.panels(0,0,W,H,1.2,.8,'#c9ccca','#20283048',.7,.1),24))
 // Ground beneath the steps belongs to them.
 const c=front.localToWorld(new T.Vector3(-.02,0,1)),a=front.parent.rotation.y
 flights.push([c.x,c.z,0,.36,1,a])
 return last[2]
}
// Drum with the ROTC banner over a columned porch, a glazed link and a rounded
// wing to the south, and a concrete frame in front of the ramp.
function rotcFront(front,part,floor,t){
 const white=westMat(0xe3e2db,.9),old=westMat(0xb9b2a4,.95),slate=westMat(0x55534f,.95),tealTrim=westMat(0x3b7f90,.5,.1),step=westMat(0xc9bba4,.9)
 const base=front.getWorldPosition(new T.Vector3()).y
 const arc=(r0,r1,y0,y1,mat,from=-1.35,to=1.35,z=0,n=40)=>{
  // Wall or sloping skirt between two radii; angles run from straight out.
  const pos=[],uv=[],idx=[]
  for(let j=0;j<=n;j++){const a=mix(from,to,j/n);pos.push(r0*Math.sin(a),y0,r0*Math.cos(a),r1*Math.sin(a),y1,r1*Math.cos(a));uv.push(j/n,0,j/n,1);if(j){const q=j*2;idx.push(q-2,q,q-1,q-1,q,q+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  return part(0,0,z,1,1,1,mat,g)
 }
 const top=t+.13,R=.56
 arc(R,R,.47,top,white);arc(R+.012,R+.012,top-.03,top,slate);arc(0,R,.47,.47,white)
 arc(R+.21,R+.02,.385,.485,slate);arc(R+.215,R+.215,.36,.387,white);arc(0,R+.21,.362,.362,westMat(0xcfcdc5,.95))
 arc(0,R,top-.02,top-.02,westMat(0xbab9b2,.95))
 // Teal ring on brackets above the drum.
 arc(R-.02,R+.16,top+.1,top+.125,tealTrim,-1.5,1.5);arc(R+.16,R+.16,top+.09,top+.125,tealTrim,-1.5,1.5);arc(R-.02,R+.16,top+.1,top+.09,tealTrim,-1.5,1.5)
 for(const a of [-1.15,-.6,0,.6,1.15]){const o=part((R+.02)*Math.sin(a),top+.045,(R+.02)*Math.cos(a),.022,.11,.09,tealTrim);o.rotation.y=a}
 // Banner: lettering only, without the people pictured on the real one.
 arc(R+.012,R+.012,.525,top-.055,new T.MeshStandardMaterial({roughness:.6,side:T.DoubleSide,map:paint(1024,512,c=>{
  const g=c.createLinearGradient(0,0,1024,512);g.addColorStop(0,'#23252a');g.addColorStop(1,'#34363c');c.fillStyle=g;c.fillRect(0,0,1024,512)
  c.textBaseline='middle';c.textAlign='left';c.font='900 118px Malgun Gothic';c.fillStyle='#f4f4f2';c.fillText('앞서가는',90,190);c.fillStyle='#f0792c';c.fillText('선택',610,190)
  c.font='900 190px Arial';c.fillStyle='#2f8fe0';c.fillText('ROTC',300,360)
 })}),-1.0,.62)
 // Porch: three round steps and four columns.
 const disc=(r,y)=>{const g=new T.CylinderGeometry(r,r,.5,48,1,false,-Math.PI/2,Math.PI);const o=part(0,y-.25,0,1,1,1,step,g);entryFloors.push(o)}
 const street=streetHeightAtEntry(front.localToWorld(new T.Vector3(0,0,.86)))-base,rise=Math.max(.008,(.09-street)/3)
 disc(R+.13,.09);disc(R+.18,.09-rise);disc(R+.23,.09-2*rise)
 for(const a of [-1.2,-.42,.42,1.2]){part(.58*Math.sin(a),.225,.58*Math.cos(a),.035,.28,.035,white,cyl);part(.58*Math.sin(a),.1,.58*Math.cos(a),.045,.025,.045,white,cyl);westSolid(front,.58*Math.sin(a),.58*Math.cos(a),.05,.05)}
 westDoors(part,.05,.62)
 part(0,.4,.08,.7,.05,.012,westText(1024,75,'학생군사교육단 · 학군단','#2d3a3c','#e9ecea',46))
 for(const s of [-1,1])part(s*.42,.24,.06,.05,.26,.012,westText(96,512,s<0?'제학생군사교육단':'용인대학교학군단','#3b3a36','#efe9da',50,true))
 // Rounded wing at the south end and the window band of the link beside it.
 const g=new T.CylinderGeometry(.5,.5,t+.2,28,1,false,-Math.PI/2,Math.PI);part(-1.86,t/2,.0,1,1,.66,white,g);westSolid(front,-1.86,.16,.95,.3)
 for(const y of [.36,.62])arc(.502,.502,y,y+.01,westMat(0xc4c1b8,.95),-1.5,1.5).position.set(-1.86,0,0)
 part(-1.0,.6,.02,.62,.17,.03,facadeMaterial(6.2,1.7,(q,W,H)=>q.win(.05,.05,W-.1,H-.1,{n:4,frame:'#8d9695',tint:'#3c4a4c',sill:false}),31))
 // Weathered frame in front of the ramp up to the porch.
 const zf=.6
 for(const x of [-1.42,-1.0,-.72]){part(x,.13,zf,.09,.46,.09,old);westSolid(front,x,zf,.09,.09)}
 part(-1.21,.35,zf,.52,.07,.1,old);part(-.86,.33,zf,.37,.07,.1,old)
 const moss=westMat(0x8a8a4e,.95),rail=westMat(0xa9afad,.4,.5)
 for(const [x0,x1] of [[-1.37,-1.05],[-.95,-.77]]){part((x0+x1)/2,.03,zf,x1-x0,.13,.03,moss);part((x0+x1)/2,.17,zf,x1-x0,.008,.008,rail);for(let k=0;k<=5;k++)part(mix(x0,x1,k/5),.13,zf,.005,.09,.005,rail)}
 westSolid(front,-1.07,zf,.72,.05)
 // Raised hall behind the drum, under the turquoise roof.
 const hall=new T.Group(),{wall}=wings.find(w=>w.i===6);hall.position.set(wall.position.x,base+t+.2,wall.position.z);hall.rotation.y=.78;scene.add(hall)
 const grey=westMat(0xc5c8c9,.8),sea=westMat(0x4fa6a4,.55,.1)
 const put=(...a)=>{const o=block(hall,...a);o.userData.id=6;targets.push(o);return o}
 put(-.1,.14,-.25,3.1,.32,2.7,grey)
 const gable=new T.Shape([[-1.62,.3],[1.62,.3],[1.62,.34],[0,.56],[-1.62,.34]].map(p=>new T.Vector2(...p)))
 put(-.1,0,-1.66,1,1,1,sea,new T.ExtrudeGeometry(gable,{depth:2.82,bevelEnabled:false}))
 for(const x of [-1.05,-.35]){put(x,.18,1.11,.42,.12,.02,westMat(0x2f7d70,.3,.2));put(x,.26,1.15,.5,.015,.08,westMat(0x3c8a7c,.6))}
 const light=new T.PointLight(0xffdda3,.25,1.3,1.7);light.position.set(0,.33,.45);front.add(light)
 const c=front.localToWorld(new T.Vector3(0,0,.4)),a=front.parent.rotation.y
 flights.push([c.x,c.z,0,R+.24,.42,a])
 return R+.26
}
// Signs, hedges, rocks and the round planter, once the paths exist.
function westDetails(){
 // Buff block paving on the court behind the building.
 {
  const blocks=paint(512,512,c=>{c.fillStyle='#8f887a';c.fillRect(0,0,512,512);for(let j=0;j<16;j++)for(let i=-1;i<8;i++){c.fillStyle=['#b9af9c','#aea491','#c2b8a5','#b3a996'][(j*5+i*3+8)%4];c.fillRect(i*64+j%2*32+1,32*j+1,61,29)}})
  blocks.wrapS=blocks.wrapT=T.RepeatWrapping
  const o=yards.find(y=>y.paving==='block').mesh,m=new T.MeshStandardMaterial({map:blocks,roughness:.93,side:T.DoubleSide});blocks.repeat.set(1.7,1.7);o.material=m;o.userData.dry=m
 }
 const at=(px,py)=>project([px,py]),put=(px,py,y,w,h,d,mat,turn=0,geo=cube)=>{const [x,z]=at(px,py),o=block(garden,x,streetHeight(x,z)+y,z,w,h,d,mat,geo);o.rotation.y=turn;return o}
 const hedge=(from,to,rows=1,size=.105)=>{
  const a=at(...from),b=at(...to),l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/.12),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l
  for(let r=0;r<rows;r++)for(let j=0;j<=n;j++){
   const x=mix(a[0],b[0],j/n)+nx*r*.16,z=mix(a[1],b[1],j/n)+nz*r*.16
   if(laneGap(x,z)<.09||!clearAt(x,z)||strips.some(([c,w])=>c.getSpacedPoints(10).some(q=>Math.hypot(q.x-x,q.z-z)<w/2+.08))||onEntryStair(x,z))continue
   plantLater.push([x,streetHeight(x,z)+.05,z,size*(1+.12*Math.sin(j*2.3+r))])
  }
 }
 const stoneGeo=new T.IcosahedronGeometry(1,1),boulder=westMat(0x9a958a,.97)
 const rocks=(from,to,n)=>{for(let j=0;j<n;j++){const t=(j+.5)/n,px=mix(from[0],to[0],t),py=mix(from[1],to[1],t),[x,z]=at(px,py);if(laneGap(x,z)<.03||onEntryStair(x,z))continue;const s=.045+.02*Math.sin(j*5.1);put(px,py,.01,s*1.5,s,s*1.1,boulder,j*1.7,stoneGeo)}}
 // Planted strip between the humanities building and car park 47.
 hedge([400.6,719.5],[414.8,747.2],3);rocks([401.2,718],[415.8,747.6],15)
 // Bank between the steps and the annexe, and the ROTC side of the ramp.
 hedge([417,767.5],[452,771],2);hedge([421,763],[449,765],1)
 hedge([381.5,702],[398,694.5],2);rocks([382,704],[399,696],8)
 const board=(px,py,turn,text)=>{
  const [x,z]=at(px,py),y=streetHeight(x,z),g=new T.Group();g.position.set(x,y,z);g.rotation.y=turn;garden.add(g)
  const m=westText(768,256,text,'#1f4a68','#f2f5f5',92)
  block(g,0,.1,0,.27,.09,.02,m);for(const s of [-1,1])block(g,s*.1,.03,0,.014,.08,.014,trimMetal)
  extraFootprints.push([x,z,.24,.06,turn]);boards.push([text,x,z])
 }
 board(419.5,745.9,1.95,'인문사회융합대학')
 board(397.5,696.2,.78,'학생군사교육단')
 // Accessible bay sign by the first bay.
 {const g=[417.2,744.6];put(...g,.12,.008,.26,.008,trimMetal);put(...g,.24,.12,.09,.008,westText(256,192,'P ♿','#2450a8','#ffffff',120),1.95)}
 // Round brick planter with leaning pines opposite the steps.
 {
  const [x,z]=at(437,715),y=streetHeight(x,z),brick=westMat(0x7a4d3e,.95),deck=westMat(0x5d4236,.9)
  if(laneGap(x,z)>.4){
   const ring=new T.Mesh(new T.CylinderGeometry(.36,.36,.16,40,1,true),brick),inner=new T.Mesh(new T.CylinderGeometry(.27,.27,.16,40,1,true),brick),cap=new T.Mesh(new T.RingGeometry(.265,.37,40).rotateX(-Math.PI/2),deck)
   for(const [o,h] of [[ring,.0],[inner,.0],[cap,.08]]){o.position.set(x,y+h,z);o.castShadow=o.receiveShadow=true;scene.add(o)}
   for(let k=0;k<12;k++){const a=k*Math.PI/6;walls.push({visible:true,position:{x:x+.32*Math.cos(a),z:z+.32*Math.sin(a)},rotation:{y:0},scale:{x:.1,z:.1}})}
   extraFootprints.push([x,z,.4,.4,0])
   for(const [a,b,h] of [[-.08,.03,1.15],[.06,-.07,1.3],[.07,.09,1.05]]){plant(x+a,z+b,h,1);trees.push([x+a,z+b])}
  }
 }
 // Cherry trees in front of the windows and pines by the ramp.
 for(const [px,py,h,k] of [[405.6,739,1.0,0],[397.8,722.6,.95,0],[411.6,746.8,.5,1],[389.5,699,1.0,0]]){const [x,z]=at(px,py);if(laneGap(x,z)>.1&&clearAt(x,z)){plant(x,z,h,k);trees.push([x,z])}}
 // Bollards down the side of the ramp.
 const red=westMat(0xc33a26,.5),dark=westMat(0x33302c,.8)
 for(const [px,py,m] of [[398,710.6,red],[392.5,712.6,red],[386,714.6,dark]]){put(px,py,.045,.012,.09,.012,m,0,cyl);put(px,py,.065,.013,.012,.013,westMat(0xf0efe9,.5),0,cyl)}
 // Granite pavement from the steps along the street.
 {
  const line=streets[7].samples.filter(p=>{const u=p.x*17+720;return u>433&&u<466}),far=line.map((p,k)=>{const q=line[Math.min(k+1,line.length-1)],o=line[Math.max(0,k-1)],l=Math.hypot(q.x-o.x,q.z-o.z),d=p.lane+.19;return pix({x:p.x-(q.z-o.z)/l*d,z:p.z+(q.x-o.x)/l*d})})
  strip(far.filter((_,k)=>k%3===0),.3,westMat(0xcfd0ce,.8),.03)
 }
 // Service path from the court round the annexe back to the street (estimate).
 strip([[389.5,795],[400,800],[440,804.5],[486,809],[498,803],[502,787],[505.5,770]],.22,westMat(0xb9b5ab,.95),.014)
}
