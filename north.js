// Facilities north of Inseong Hall. Local dimensions are estimated from Skyview.
const northNames=['무도대 아래 주차장','풋살장','농구장','흡연부스','무도대 연결 계단','체육과학대학 연결 계단','인성관 주차장','체육과학대학 옆 주차장','문화예술대학 옆 주차장','AI바이오융합대학 앞 주차장','AI바이오융합대학 3층 주차장','용오름대학 앞 주차장','용오름대학 서쪽 주차장','골프연습장 앞 주차장','종합체육관 서쪽 주차장','종합체육관 북쪽 길 주차장','생활관·중앙도서관 길 주차장']
const laterNames={46:'중앙도서관 서쪽 주차장',47:'인문사회융합대학 옆 주차장',49:'인문사회융합대학 뒤 주차장',48:'용오름대학 정문 옆 주차장',51:'용오름대학 가는 길 갓길 주차구역',50:'대학본부 앞 주차장',52:'인문사회융합대학 올라가는 길 주차구역',53:'정문 큰길 갓길 주차구역',54:'무도대학 옆길과 뒤쪽 주차장'}
// The added car parks use their outline's centre as the map position.
for(const y of yards)if(y.id>=30){
 const [x,z]=y.at?project(y.at):[(y.box[0]+y.box[1])/2,(y.box[2]+y.box[3])/2]
 northSites[y.id]=[x,z,y.level(x,z)-.09,(y.box[1]-y.box[0])/4,(y.box[3]-y.box[2])/4,0]
}
// Beside the sports science building, on the same paving as car park 1.
northSites[31]=[...project([866,586]),-1.785,2.6,.9,0]
{const [x,z]=project([1042,526]);northSites[53]=[x,z,nearestOn(11,{x,z})[1],2,.6,0]}
const northIds=Object.keys(northSites).map(Number)
function northPart(id){
 const [x,z,y,,,a]=northSites[id],c=Math.cos(a),s=Math.sin(a)
 return (u,h,v,w,height,d,color,site=id)=>{
  const o=box(x+u*c+v*s,y+.09+h,z+v*c-u*s,w,height,d,color,site)
  o.rotation.y=a
  return o
 }
}
function terraceFloor(id,color){
 const [,,,w,d]=northSites[id]
 const o=northPart(id)(0,-.72,0,w*2,.72,d*2,color)
 o.userData.walkable=true
 o.castShadow=false
}
// Two flights with a level landing between the service ramp and the parking aisle.
function martialStairs(){
 const rail=0x5d6d70
 function tread(start,end,y){
  if(start===stairStart)start-=.035
  if(end===stairEnd)end+=.035
  const slab=box((start+end)/2,y-.24,stairZ,end-start+.001,.24,.36,0xc7c7bc,stairsId)
  slab.userData.walkable=true
  box(start+.004,y,stairZ,.009,.002,.35,0x858687,stairsId)
 }
 const x=t=>mix(stairStart,stairEnd,t)
 for(const [a,b,count] of [[0,.44,16],[.44,.56,1],[.56,1,16]]){
  const u=x(a),v=x(b),y=stairLevel(u),end=stairLevel(v)
  for(let j=0;j<count;j++)tread(mix(u,v,j/count),mix(u,v,(j+1)/count),mix(y,end,(j+.5)/count))
  for(const side of [-1,1]){
   const z=stairZ+.174*side
   for(let j=0;j<=count;j+=4)box(mix(u,v,j/count),mix(y,end,j/count),z,.009,.11,.009,rail,stairsId)
   const bar=box((u+v)/2,(y+end)/2+.10,z,Math.hypot(v-u,end-y),.009,.011,rail,stairsId)
   bar.rotation.z=Math.atan2(end-y,v-u)
  }
 }
 for(let j=-3;j<=3;j++)box(stairEnd+.23+j*.062,-.279,stairZ,.032,.003,.3,0xf3efdd,stairsId)
}
martialStairs()
function hillStairs(){
 const angle=northSites[hillStairsId][5],rail=0x5d6d70,count=87
 const put=(s,y,side,w,h,d,color)=>{
  const o=box(hillTop[0]+s*hillX-side*hillZ,y,hillTop[1]+s*hillZ+side*hillX,w,h,d,color,hillStairsId)
  o.rotation.y=angle;return o
 }
 // One slab per riser, plus the landings, found by sampling the shared profile.
 const marks=[0],landing=.07,flight=(1-2*landing)/3
 for(let k=0;k<3;k++)for(let j=1;j<=count/3;j++)marks.push((k*(flight+landing)+flight*j/(count/3))*hillRun)
 let level=hillHigh
 const rise=(hillHigh-hillLow)/count
 for(let k=0;k<3;k++){
  const from=k*(flight+landing)*hillRun
  if(k)tread(from-landing*hillRun,from,level)
  for(let j=0;j<count/3;j++){
   level-=rise
   tread(from+flight*hillRun*j/(count/3),from+flight*hillRun*(j+1)/(count/3),level)
  }
 }
 function tread(a,b,y){
  if(a===0)a=-.05
  put((a+b)/2,y-.32,0,b-a+.002,.32,hillWidth,0xc7c7bc).userData.walkable=true
 }
 for(const side of [-1,1]){
  // Concrete stringer and handrail beside each flight and landing.
  for(let k=0;k<3;k++)for(const flat of [0,1]){
   if(flat&&k===2)continue
   const a=(k*(flight+landing)+(flat?flight:0))*hillRun,b=a+(flat?landing:flight)*hillRun
   const ya=hillHigh+(hillLow-hillHigh)*(k+flat)/3,yb=flat?ya:hillHigh+(hillLow-hillHigh)*(k+1)/3
   const length=Math.hypot(b-a,yb-ya)+.01
   for(const [lift,h,d,color] of [[-.27,.29,.035,0xb9b8ae],[.10,.01,.01,rail],[.055,.006,.006,rail]]){
    const o=put((a+b)/2,(ya+yb)/2+lift,side*(hillWidth/2+.0175),length,h,d,color)
    o.rotation.set(0,angle,Math.atan2(yb-ya,b-a),'YXZ')
   }
   for(let j=0;j<=(flat?0:5);j++){const t=j/5;put(mix(a,b,t),mix(ya,yb,t),side*(hillWidth/2+.0175),.009,.105,.009,rail)}
  }
 }
}
hillStairs()
bayRow(lowerLotId,'하단-',[896.2,325.3],[895.4,359.8],8,{depth:4.7})
bayRow(lowerLotId,'하단-',[913.8,322.9],[912.8,353.6],7,{depth:5.1})
bayRow(lowerLotId,'하단-',[932.5,317.2],[931,352.3],8,{depth:5.0})
// Outdoor flights listed in model.js: a tread per riser, closed underneath.
function stairway(s){
 const angle=Math.atan2(s.dx,s.dz),rise=(s.high-s.low)/s.count,step=s.run/s.count
 const tone={stone:0xc7c0b0,deck:0x7a5138,timber:0x80583a,brick:0x9a5342}[s.kind],rail=0x767f82
 const put=(u,y,side,w,h,d,color)=>{const o=box(s.a[0]+u*s.dx+side*s.dz,y,s.a[1]+u*s.dz-side*s.dx,w,h,d,color,s.id);o.rotation.y=angle;return o}
 const wood=s.kind==='deck'||s.kind==='timber'
 for(let j=0;j<s.count;j++){
  const y=s.high-(j+.5)*rise,o=put((j+.5)*step,y-(wood?.03:.34),0,s.width,wood?.03:.34,step+(wood?.002:.004),tone)
  o.userData.walkable=true
  if(wood)put((j+1)*step-.004,y-.09,0,s.width,.075,.008,0x5d402b)
 }
 const slope=Math.atan2(s.high-s.low,s.run),length=Math.hypot(s.high-s.low,s.run)
 for(const side of [-1,1]){
  const at=side*(s.width/2+.012)
  // roadside.js builds the flared block walls beside this flight.
  if(s.walls)continue
  const side2=put(s.run/2,(s.high+s.low)/2-.075,at,.02,.09,length,wood?0x5d402b:0xa9a59a);side2.rotation.set(slope,angle,0,'YXZ');side2.userData.run=s.run
  if(!s.rail)continue
  const n=Math.ceil(s.run/.16)
  for(let j=0;j<=n;j++)put(j/n*s.run,mix(s.high,s.low,j/n)-.03,at,.008,.13,.008,rail)
  for(const lift of [.095,.05]){const o=put(s.run/2,(s.high+s.low)/2+lift-.004,at,.009,.008,length,rail);o.rotation.set(slope,angle,0,'YXZ')}
 }
}
stairways.forEach(stairway)
// Slabs where a flight ends just short of the paving it joins.
for(const [name,u0,u1] of [['annex',1.78,2.01],['residence',.395,.56],['wood high',-.1,.02],['wood high',1.06,1.1],['wood low',1.93,2.1]]){
 const s=stairways.find(s=>s.name===name);if(!s)continue
 const m=(u0+u1)/2,o=box(s.a[0]+m*s.dx,(u0<.1&&u1<.2?s.high:s.low)-.075,s.a[1]+m*s.dz,s.width,.07,u1-u0,s.kind==='timber'?0x80583a:0xc7c0b0,s.id)
 o.rotation.y=Math.atan2(s.dx,s.dz);o.userData.walkable=true
}
// Paving between the cafe steps and the steps down to car park 4.
{const [x,z]=project([729.6,330.9]),o=box(x,stairTop-.1,z,7.6/17,.095,4/17,0xc7c0b0,1);o.userData.walkable=true}
// Landings of the timber steps behind the humanities building.
{
 const [high,low]=['wood high','wood low'].map(n=>stairways.find(s=>s.name===n)),a=Math.atan2(high.dx,high.dz)
 for(const [at,y,w,d] of [[[319.7,731.6],low.high,.46,.46],[[310.6,708.2],high.high,.42,.3]]){const [x,z]=project(at),o=box(x,y-.03,z,w,.03,d,0x80583a,7);o.rotation.y=a;o.userData.walkable=true}
}
// Approximate position at the wooded edge, outside the vehicle aisle.
function smokingShelter(){
 const [bx,bz,by]=northSites[boothId]
 // Turned to face the bays, level with the paving.
 const part=(u,h,v,w,height,d,color)=>{const o=box(bx+v,by+.09+h,bz-u,w,height,d,color,boothId);o.rotation.y=Math.PI/2;return o}
 const metal=0x314f51
 const panel=new T.MeshStandardMaterial({color:0x7db5ba,transparent:true,opacity:.52,roughness:.3})
 part(0,0,0,.5,.025,.29,0xa1a8a6)
 for(const side of [-1,1]){
  for(const z of [-.126,.126])part(side*.228,.02,z,.013,.236,.013,metal)
  part(side*.228,.04,0,.009,.19,.24,metal).material=panel
 }
 part(0,.04,-.125,.45,.19,.008,metal).material=panel
 part(0,.025,-.067,.39,.046,.075,0x895e40)
 part(0,.25,0,.51,.028,.32,metal)
 part(0,.239,.138,.46,.016,.018,0x3aaba0)
}
smokingShelter()

function gamesCourt(id){
 const football=id===futsalId,part=northPart(id),[,,,w,d]=northSites[id]
 const whiteLine=0xe3eee6,post=0x20775e
 terraceFloor(id,football?0x216344:0x278779)
 function line(x,z,width,depth){part(x,.002,z,width,.003,depth,whiteLine)}
 function arc(x,z,r,begin=0,span=2*Math.PI){
  const ring=new T.Mesh(new T.RingGeometry(r-.006,r+.006,48,1,begin,span),materials[whiteLine])
  const [a,b,h,,,angle]=northSites[id]
  ring.rotation.set(-Math.PI/2,angle,0,'YXZ')
  ring.position.set(a+x*Math.cos(angle)+z*Math.sin(angle),h+.096,b+z*Math.cos(angle)-x*Math.sin(angle))
  scene.add(ring)
 }
 const half=football?.94:.59,end=football?1.49:1.24
 for(const mid of football?[0]:[-.685,.685]){
  line(mid,0,half*2,.012)
  arc(mid,0,football?.26:.17)
  for(const side of [-1,1]){
   line(mid+half*side,0,.012,end*2)
   line(mid,end*side,half*2,.012)
   if(football){
    arc(mid,end*side,.65,side>0?0:Math.PI,Math.PI)
    for(const sign of [-1,1]){
     part(sign*.158,0,side*end,.013,.205,.013,whiteLine)
     part(sign*.158,0,side*(end+.06),.012,.012,.13,whiteLine)
    }
    part(0,.20,side*end,.33,.013,.013,whiteLine)
   }else{
    for(const sign of [-1,1])line(mid+sign*.19,side*(end-.25),.011,.50)
    line(mid,side*(end-.5),.39,.011)
    arc(mid,side*(end-.5),.17,side>0?0:Math.PI,Math.PI)
    part(mid,0,side*(end+.09),.024,.354,.025,0x334d4b)
    part(mid,.337,side*end,.025,.022,.2,0x334d4b)
    part(mid,.30,side*(end-.104),.19,.117,.012,whiteLine)
    const rim=new T.Mesh(new T.TorusGeometry(.027,.004,6,20),new T.MeshStandardMaterial({color:0xf56828}))
    rim.rotation.x=Math.PI/2
    rim.position.copy(part(mid,.304,side*(end-.083),.023,.007,.05,0xf56828).position)
    rim.userData.decorative=true
    scene.add(rim)
   }
  }
 }
 // Green mesh with a gate at the road end of each enclosure.
 const net=new T.MeshStandardMaterial({color:0x23825c,transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false})
 const height=football?.48:.34
 for(const side of [-1,1])for(const across of [false,true]){
  if(!football&&!across&&side<0)continue
  const length=across?w:d,steps=Math.ceil(2*length/.42)
  const fence=(t,y,span,h,color)=>across?part(t,y,side*d,span,h,.013,color):part(side*w,y,t,.013,h,span,color)
  for(let j=0;j<=steps;j++){
   const pos=length*(2*j/steps-1)
   fence(pos,0,.014,height,post)
   if(j===steps||across&&side===1&&j===(football?steps-2:1))continue
   fence(pos+length/steps,0,2*length/steps,height,post).material=net
   fence(pos+length/steps,height,2*length/steps,.012,post)
  }
 }
}
gamesCourt(futsalId)
gamesCourt(basketId)
