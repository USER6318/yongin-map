const project=([x,y])=>[(x-720)/17,(y-620)/17]
const sites=['대학본부','무도대학','체육과학대학','문화예술대학','AI바이오융합대학','용오름대학','학생군사교육단','인문사회융합대학','종합체육관','중앙도서관','생활관','인성관','골프실기장','종합운동장','야외공연장','주차장 4','주차장 2','행복기숙사(공사 중)']
// North-up layout anchored to the student centre and existing terrain.
const plan=([x,y])=>[1014+(x-1402)*.93,402+(y-386)*.93]
// Centres in satellite pixels (1.7 px per metre), traced on Skyview in Dec 2026.
const points=[[440.2,597.3],[625.5,273],[825,497.7],[1015.9,666.1],[484.8,363.9],[439.3,454.1],[375.1,652.2],[372,759],[882,779],[582,833],[627,964],[970,432],[302,391],[653,524],[1108.5,545],[803,326],[972,845],[786,1080]].map(project)
const mix=T.MathUtils.lerp
function dem(x,z){
 const a=T.MathUtils.clamp((620+x*17)/50,0,25.99),b=T.MathUtils.clamp((620+z*17)/50,0,25.99),i=Math.floor(a),j=Math.floor(b)
 const row=k=>mix(heights[k][i],heights[k][i+1],a-i)
 return (mix(row(j),row(j+1),b-j)-192)/10
}
// Approximate level building pads over a coarse terrain grid.
// Smooth the coarse elevation samples across the athletic terraces.
function terrace(x,z,i){
 // Match entry terraces to their neighbouring road profiles.
 const entry=[1.93,.7,-1.31,-1.52,1.49,2.08,2.72,3.1,-.64,3.94,4.45]
 if(i<entry.length)return entry[i]
 if(i===13)return -.222
 if(i===16)return -.757
 if(i===12)return 4.236
 if(i===11)return -2.637
 if(i===15)return -.369
 if(i===14)return -2.129
 return dem(x,z)
}
const stadium={width:9.4,length:17.8,angle:.31}
const stadiumCos=Math.cos(stadium.angle),stadiumSin=Math.sin(stadium.angle)
// Signed distance from the outer lane, including both semicircular ends.
function trackEdge(x,z){
 const dx=x-points[13][0],dz=z-points[13][1]
 const across=dx*stadiumCos-dz*stadiumSin,along=dx*stadiumSin+dz*stadiumCos
 const halfStraight=(stadium.length-stadium.width)/2
 return Math.hypot(across,Math.max(0,Math.abs(along)-halfStraight))-stadium.width/2
}
const pads=points.map(([x,z],i)=>[x,z,terrace(x,z,i),...[ [2,3.7],[4,2.6],[2,4.6,.31],[2.4,2.6,-.58],[2.3,.95,.986],[1.05,3,-.26],[2.5,2.5],[2.3,2.2,.38],[4.6,4.4,-.56],[2.4,2.3,.59],[2.2,3.7,.63],[3.4,2.9],[6.9,3.6,.66],[5.5,9.5,stadium.angle],[1.25,1.05,-.694],[2.4,2.7,.39],[1.3,1.5,-.49],[3.6,3.2,.68] ][i]])
// Additional pads under long wings and the tennis courts.
for(const [x,z,w,d,a,i] of [[370,515.9,3.1,1.2,.46,5],[442,788,3.1,.8,-.105,7],[735,1017,3.5,1.9,.68,17],[518,843.6,1,2.2,.59,9],[693,244,2,4.75,0,1]]){
 pads.push([...project([x,z]),pads[i][2],w,d,a])
}
// East forecourt, landscaped square and the shuttle apron (car park 3).
for(const [x,z,w,d,h,a] of [[1018,459,1.8,1,-2.637,.104],[1018,488,1.9,.9,-2.647,.104],[1085,400,2.2,3.15,-2.42,.42],[412,268,.75,1.2,3.936,.66]]){
 pads.push([...project([x,z]),h,w,d,a])
}
// Level the short approaches to the entrances before meshing the ground.
const sideIndex=[1,0,1,3,0,1,0,1,2,0,1,0]
const approachAngles=[.28,0,.31,-.58,.986,-.26,.78,.38,-.56,.59,.63,.104]
const offsets=[0,.95,.2,0,1.58,-2.15,.55,-.85,0,.3,0,1.3]
// Local approach width, run and fall, estimated from Roadview. The grade
// tapers out at the edges so adjoining roads keep their own profile.
const entries=[
 [1.47,1.15,.115],[2.22,2.72,.2],[1.79,1.12,.055],[.8,1.8,.03],
 [1.08,1.33,.16],[.9,1.1,.12],[1.86,2.45,.12],[1.03,1.2,.33],
 [2.86,1,.095],[.3,.3,.02],[1.9,1.05,0],[1.1,3.9,0]
]
const approachBeds=[]
for(let i=0;i<12;i++){
 const angle=approachAngles[i]+sideIndex[i]*Math.PI/2
 const [x,z,h]=pads[i],c=Math.cos(angle),s=Math.sin(angle)
 const a=offsets[i],b=[1.16,.67,1.235,.7,.88,.98,1.84,1.7,3.105,2,.73,2.56][i]+1.5
 const [half,run,fall]=entries[i]
 const start=b-1.5
 approachBeds.push({x:x+a*c+start*s,z:z-a*s+start*c,h,half,run,fall,c,s})
 pads.push([x+a*c+(start+run/2)*s,z-a*s+(start+run/2)*c,h,half,run/2+.34,angle])
}
// The start-up calls this millions of times, so it avoids destructuring and trigonometry.
const turns=new Map()
function padDistance(x,z,p){
 const angle=p[5]||0,dx=x-p[0],dz=z-p[1]
 if(!angle)return Math.max(Math.abs(dx)-p[3],Math.abs(dz)-p[4])
 let t=turns.get(angle)
 if(!t)turns.set(angle,t=[Math.cos(angle),Math.sin(angle)])
 return Math.max(Math.abs(dx*t[0]-dz*t[1])-p[3],Math.abs(dz*t[0]+dx*t[1])-p[4])
}
// Of a list of pads, those that can come within reach of a point, kept per square
// of 1. Distances change no faster than the point moves, so none is missed.
function nearby(list,reach,gap=padDistance){
 const squares=new Map();let size=-1
 return (x,z)=>{
  if(size!==list.length){squares.clear();size=list.length}
  const a=Math.floor(x),b=Math.floor(z),key=a*4096+b
  let near=squares.get(key)
  if(!near)squares.set(key,near=list.filter(p=>gap(a+.5,b+.5,p)<reach+.71))
  return near
 }
}
const padsNear=nearby(pads,1.8)
function baseGround(x,z){
 let h=dem(x,z),total=0,weight=0
 for(const pad of padsNear(x,z)){
  const r=padDistance(x,z,pad)

  if(r>=1.8)continue
  const k=(1-T.MathUtils.smoothstep(r,0,1.8))/(.12+Math.max(0,r)**2)
  total+=k*pad[2];weight+=k
 }
 return weight?mix(h,total/weight,Math.min(1,weight*1.5)):h
}
// Lot 1 runs along the east facade of Sports Science. Both aisles, the
// crossing and the markings share one longitudinal grade (10 m per unit).
const sportsLotId=23,lowerLotId=24,futsalId=25,basketId=26,boothId=27,stairsId=28,hillStairsId=29
// Car parks added from Roadview (ids 30 to 37) and from the satellite survey
// (38 to 40, 46, 47) and Roadview again (36, 48, 50, 51), and
// 49 behind the humanities building. Ids 41 to 45 are clicks
// on sites 17 to 21.
const parkingZones=[sportsLotId,16,15,lowerLotId,30,31,32,33,34,35,36,37,38,39,40,46,47,48,49,50,51,52,53,54]
const siteOf=id=>id>=41&&id<=45?id-24:id
// Horizontal terraces below the martial arts building. Each tuple holds the
// centre, grade, half extents and rotation, in the same frame as building pads.
const northSites={
 [lowerLotId]:[...project([913.5,336]),-1.859,1.41,1.3,0],
 [futsalId]:[...project([965.7,325.4]),-2.229,1.14,1.5,.17],
 [basketId]:[...project([1009,316]),-2.399,1.28,1.35,.22],
 [boothId]:[...project([893.5,318.5]),-1.859,.14,.24,0],
 [stairsId]:[...project([746.9,330]),-.369,.50,.18,0]
}
const northTerraces=[northSites[lowerLotId],northSites[futsalId],northSites[basketId]]
const upperLotBounds=[...points[15],pads[15][2],2.32,2.5,.39]
const stairStart=project([738.6,330])[0],stairEnd=project([755.2,330])[0]
const stairZ=northSites[stairsId][1],stairTop=.156,stairBottom=-.281
function stairLevel(x){
 const t=T.MathUtils.clamp((x-stairStart)/(stairEnd-stairStart),0,1)
 const progress=t<.44?t/.88:t>.56?1-(1-t)/.88:.5
 return mix(stairTop,stairBottom,progress)
}
const sportsLotCenter=project([878,483]),lotAngle=approachAngles[2]
const lotCos=Math.cos(lotAngle),lotSin=Math.sin(lotAngle),lotFall=.004
// Nearly level, and about as high as the avenue at its south mouth (Roadview).
const lotHeight=b=>-1.375-b*lotFall
// Stairs down the wooded bank from the Sports Science car park to Inseong Hall.
// Line and bank width follow Skyview; the step count is estimated.
const hillTop=project([904.8,475.7]),hillFoot=project([932,468])
const hillRun=Math.hypot(hillFoot[0]-hillTop[0],hillFoot[1]-hillTop[1]),hillWidth=.32
const hillX=(hillFoot[0]-hillTop[0])/hillRun,hillZ=(hillFoot[1]-hillTop[1])/hillRun
const hillHigh=lotHeight(.07)+.126,hillLow=-2.607
northSites[hillStairsId]=[(hillTop[0]+hillFoot[0])/2,(hillTop[1]+hillFoot[1])/2,(hillHigh+hillLow)/2,hillRun/2,hillWidth/2,Math.atan2(-hillZ,hillX)]
// Three flights with two landings.
function hillLevel(s){
 const t=T.MathUtils.clamp(s/hillRun,0,1),landing=.07,flight=(1-2*landing)/3
 const k=Math.min(2,Math.floor(t/(flight+landing))),within=Math.min(1,(t-k*(flight+landing))/flight)
 return mix(hillHigh,hillLow,(k+within)/3)
}
function bank(x,z,h,curb){
 const dx=x-sportsLotCenter[0],dz=z-sportsLotCenter[1]
 const a=dx*lotCos-dz*lotSin,b=dx*lotSin+dz*lotCos
 // The bank is narrower beside the hall, leaving level ground for the footpath.
 const bankWidth=mix(1,1.7,T.MathUtils.smoothstep(b,-1.6,-.5)),t=(a-1.5)/bankWidth
 if(t<0||t>1.35||b<-5||b>3.4)return h
 const foot=1.5+bankWidth
 const toe=baseGround(sportsLotCenter[0]+foot*lotCos+b*lotSin,sportsLotCenter[1]-foot*lotSin+b*lotCos)
 const keep=T.MathUtils.smoothstep(b,-5,-4.1)*(1-T.MathUtils.smoothstep(b,2.2,3.4))*(1-T.MathUtils.smoothstep(t,1,1.35))
 return mix(h,mix(lotHeight(b),toe,Math.min(1,t)),keep*T.MathUtils.smoothstep(curb,.05,.7))
}
// Level bed for the footpath between the bank and Inseong Hall's west wall.
const footpath=[[932,469],[923,461],[914,444],[910,428]].map(project)
function footBed(x,z,h){
 let d=Infinity
 for(let j=1;j<footpath.length;j++){
  const [ax,az]=footpath[j-1],vx=footpath[j][0]-ax,vz=footpath[j][1]-az
  const t=T.MathUtils.clamp(((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz),0,1)
  d=Math.min(d,Math.hypot(ax+t*vx-x,az+t*vz-z))
 }
 return h>-2.632?mix(-2.632,h,T.MathUtils.smoothstep(d,.42,.85)):h
}
function carveStairs(x,z,h){
 const dx=x-hillTop[0],dz=z-hillTop[1],s=dx*hillX+dz*hillZ,side=Math.abs(dz*hillX-dx*hillZ)
 const gap=Math.max(-s,s-hillRun,side-hillWidth/2)
 return gap<.7?mix(Math.max(hillLevel(s)-.13,hillLow-.03),h,T.MathUtils.smoothstep(gap,.2,.7)):h
}
const paths=[],streets=[],asphalt=[]
// Heights are model units (10 m). Shared junctions use the same grade.
// Cross-sections use one road level instead of draping asphalt over the hillside.
function road(nodes,width=.68){
 const curve=new T.CatmullRomCurve3(nodes.map(n=>{let [x,z]=project(n);return new T.Vector3(x,0,z)}))
 curve.arcLengthDivisions=1200
 const samples=curve.getSpacedPoints(Math.ceil(curve.getLength()*6))
 streets.push({samples,width,curve})
}
// Loops and car park ramps carry no yellow centre line, nor does the ring road
// beside its marked shoulder.
const noCentre=(p,index)=>[4,5,15].includes(index)||index===9&&p.z*17+620<762||index===6&&(p.x*17+720<470||p.x*17+720>541)||index===0&&p.x*17+720<530&&p.z*17+620>480&&p.z*17+620<640
function pave({samples,width},index){
 for(let [w,y,c,shift=0] of [[width,.043,0x57616a],...index===6?[[.012,.046,0xd9a227,.013],[.012,.046,0xd9a227,-.013]]:[[.016,.046,0xd9a227]]]){
  const vertices=[],indices=[]
  samples.forEach((p,i)=>{
   const dir=samples[Math.min(i+1,samples.length-1)].clone().sub(samples[Math.max(0,i-1)]).normalize()
   if(w===width)paths.push(p)
   for(let k of [-.5,.5]){
    const wide=w===width?2*(p.lane||w/2):w
    let x=p.x+(k*wide+shift)*dir.z,z=p.z-(k*wide+shift)*dir.x
    let level=p.level
    if(p.joined){
     // Lie in the plane of the road being joined, a hair below its surface.
     const [d,main]=nearestOn(p.join,{x,z}),half=streets[p.join].width/2
     level=mix(main-.004,level,T.MathUtils.smoothstep(d,half,half+.45))
    }
    vertices.push(x,level+y+.04,z)
   }
   let j=i*2
   // The centre line stops where a side road enters the main lane.
   if(i&&(w===width||!p.plain&&!p.joined&&!samples[i-1].joined&&!noCentre(p,index)))indices.push(j-2,j,j+1,j-2,j+1,j-1)
  })
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals()
  const uv=[]
  for(let j=0;j<samples.length;j++)uv.push(0,j/6/.54,w/.54,j/6/.54)
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.userData.roadColor=c
  let m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,side:T.DoubleSide}));m.receiveShadow=true;scene.add(m);if(w===width)asphalt.push(m)
 }
}
const route=(nodes,width=.6)=>road(nodes,width)
// Lane centres in satellite pixels. The drawn map gave the links under trees.
// Stadium and northwest hillside
// Its centre follows the Roadview capture points, which sit in the right lane.
route([[478,489],[479.5,438],[516,387],[543,355],[606,335.5],[650,340],[695,350],[729,374],[750,409],[762.5,451],[792,549],[818.5,641],[806,664],[776,684.5],[728,705.5],[663,716],[607,702],[553,669],[518,610],[478,489]],.75)
route([[545.5,351],[546,290],[533,247],[505,233],[487,250],[478,300],[467,340],[434.7,382],[396.7,427],[320.7,504],[272,552],[280,588]],.76)
route([[475,316],[446,272],[434,243],[426,232],[416,229]],.48)
route([[476,497],[456,520],[426,529.5],[397,541.5],[340,567],[320,576],[300,583],[280,588]],.68)
route([[459,519.5],[464,545],[478,581],[487,621],[537,644]],.55)
route([[505,637],[515.5,627],[520,613]],.42)
// Library, residence and southern perimeter
// Up to the humanities building; the points follow its yellow line.
route([[549,673.5],[541,684],[505,707],[469,730],[449,749]],.8)
route([[415,701],[427,732],[449,749],[482,757],[545,769],[578,776],[613,797],[634,842],[640,882],[669,924],[706,969],[748,945],[790,977],[884,1085]],.66)
route([[280,588],[280,655],[302,722],[305,808],[335,846],[438,855],[491,886],[558,980],[647,1086],[740,1163],[812,1158],[884,1085]],.72)
route([[850,642],[866.8,684.5],[919.8,716.8],[963,746],[999,778],[1013,808],[1003,842],[984,875],[962,908],[929,925],[906,962],[916,1000],[978,1052],[988,1077],[958,1099],[884,1085]],.56)
// North lane round Inseong Hall and the avenue to the gate
route([[754,423],[776,415],[890,383],[985,357],[1006,374],[1040,435],[1080,507]],.7)
route([[804,668],[850,642],[957,580],[1023,541],[1134,475],[1210,432],[1255,405]],1.25)
route([[1210,432],[1240,440],[1258,405]],.62)
route([[1369,268],[1300,352],[1232,440],[1181,525],[1141,640],[1106,749],[1078,850],[1073,960],[1097,1130]],1.7)
// Access ramp beside the martial arts building.
route([[751,381],[739.5,357],[735,330],[735,270],[736,215]],.39)
// Ramp down to the car park west of the Yongoreum building.
route([[326,571],[317,561],[313,552],[311,545]],.5)
// Estimated profiles, checked against the terrain samples along each lane.
const grades=[
 [1.9,1.81,1.4,1.33,.71,.25,-.29,-.44,-.63,-.73,-.81,-.74,-.78,-.69,-.2,.25,.76,1.26,1.7,1.9],
 [1.27,1.43,1.97,2.25,2.48,2.83,2.93,2.96,3.15,3.42,3.3,3.21],
 [2.85,3.39,3.72,3.91,3.93],
 [1.87,1.89,1.9,1.92,2.6,2.69,2.87,3.21],
 [1.89,1.89,1.86,1.8,1.52],
 [1.61,1.64,1.68],
 [1.33,1.45,1.93,2.32,2.48],
 [2.69,2.58,2.48,2.57,2.83,2.91,2.93,2.93,2.75,2.59,2.6,2.62,2.51,3.07],
 [3.21,3.78,4.26,4.6,4.84,4.98,4.95,4.62,4.47,4.36,3.98,3.07],
 [-.74,-.63,-.61,-.64,-.67,-.7,-.69,-.58,-.28,.04,.38,.78,1.62,1.91,2.25,3.07],
 [-.68,-.87,-1.78,-2.6,-2.62,-2.64,-2.7],
 [-.78,-.86,-1.55,-2.08,-2.73,-2.88,-2.99],
 [-2.75,-2.82,-2.92],
 [-3.4,-3.1,-2.88,-2.08,-1.12,-.58,-.48,-.12,.52],
 [-.38,-.14,.07,.28,.42],
 [2.81,2.73,2.67,2.66]
]
// Control points shared by the visible walkway, camera and layout tests.
const approach=[[1192,424],[1160,439],[1140,448],[1131,451.5],[1126.5,458.5],[1123.5,466.5],[1114,473.5],[1100,479],[1083,487],[1060,498],[1051,481],[1043,466],[1021,461],[1001,464]]
const promenade=[[1192,424],[1160,439],[1140,448],[1131,451.5],[1126.5,458.5],[1123.5,466.5],[1114,473.5],[1100,479],[1083,487],[1060,500],[1015,527],[985,545]]
const studentLane=[[1060,498],[1048,476],[1029,441],[1011,408],[996,383]]
// Cherry trees round the garden and along the lanes, as seen from above.
const treeSites=[[945,462],[955,455],[963,468],[976,478],[986,488],[990,505],[985,520],[972,524],[958,520],[948,514],[1010,485],[1008,500],[1012,515],[1030,508],[1036,482],
 [1046,424],[1028,392],[1052,449],[1064,470],[1175,428],[727,190],[727,215],[727,240],[727,265],[727,290],[748,232],[748,262],[748,292],[748,316],
 [752,428],[766,430],[800,398],[820,392],[840,387],[868,378],[866,350],[866,325],[940,366],[1040,330],[1100,336],[1112,352]]
const gateWalk=new T.CatmullRomCurve3(approach.map(v=>{const [x,z]=project(v);return new T.Vector3(x,0,z)}))
// Raised footways seen on Roadview: road, side (1 right, -1 left in the order of
// the road's points), first and last point in pixels, width and paving.
// shoulders widen the lane side for bays: first and last point, extra width.
// hedge sets the paving back behind a clipped hedge. Without kind, kerb only.
const footways=[
 {road:0,side:1,width:.32,kind:'dark',shoulders:[{from:[524,617],to:[480,496],out:.325}],wider:{from:[790,677],to:[572,683],by:.06}},
 {road:0,side:-1,from:[803,667],to:[556,672],width:.5,kind:'dark'},
 {road:1,side:-1,from:[533.7,314],width:.24,kind:'red',rail:true},
 {road:3,side:-1,from:[391,544],width:.24,kind:'red',rail:true},
 {road:3,side:1,from:[313,578],width:.24,kind:'red',rail:true},
 {road:6,side:-1,width:.2,kind:'dark',rail:true,hedge:.13,shoulders:[{from:[541,684],to:[478,724],out:.24}]},
 {road:6,side:1,width:.03,shoulders:[{from:[541,684],to:[461,736],out:.24}]},
 {road:7,side:-1,from:[446,744],to:[562,772],width:.24,kind:'red',rail:true,flush:true},
 {road:7,side:-1,from:[562,772],to:[643,859],width:.24,kind:'dark',flush:true},
 {road:7,side:-1,from:[723,950],width:.24,kind:'dark',flush:true},
 {road:7,side:1,from:[487,764],to:[558,775],width:.2,kind:'wood',rail:true},
 {road:8,side:-1,width:.24,kind:'red',rail:true},
 {road:9,side:1,from:[975,892],to:[916,1000],width:.22,kind:'red'},
 {road:10,side:1,from:[778,414],to:[968,363],width:.2,kind:'dark',hedge:.1,turf:true},
 {road:11,side:-1,width:.42,kind:'dark'},{road:11,side:1,width:.36,kind:'dark'},
 {road:12,side:-1,width:.24,kind:'dark'}
]
// Extra width beside the lane at every sample, eased in and out at the ends.
// wider does the same for the footway itself.
for(const f of footways)if(f.shoulders||f.wider){
 const {samples,curve}=streets[f.road],step=curve.getLength()/(samples.length-1),n=samples.length-1,loop=samples[0].distanceTo(samples[n])<.1
 const at=v=>{const [x,z]=project(v);let b=0;samples.forEach((p,k)=>{if(Math.hypot(p.x-x,p.z-z)<Math.hypot(samples[b].x-x,samples[b].z-z))b=k});return b}
 const spread=list=>samples.map((_,k)=>Math.max(...list.map(({from,to,out})=>{
  const [a,b]=[at(from),at(to)].sort((u,v)=>u-v),off=j=>Math.max(0,a-j,j-b)*step
  return out*(1-T.MathUtils.smoothstep(loop?Math.min(off(k),off(k+n),off(k-n)):off(k),0,.6))
 })))
 if(f.shoulders)f.outs=spread(f.shoulders)
 if(f.wider)f.more=spread([{...f.wider,out:f.wider.by}])
}
const roadGrid=new Map()
const cell=(x,z)=>Math.floor(x)*256+Math.floor(z)
streets.forEach(({samples,width,curve},index)=>{
 const levels=grades[index]
 if(levels.length!==curve.points.length)throw Error('Road profile '+index)
 const lengths=curve.getLengths(1200)
 const knots=levels.map((_,i)=>lengths[Math.round(i*1200/(levels.length-1))])
 let segment=0
 samples.forEach((p,j)=>{
  const distance=curve.getLength()*j/(samples.length-1)
  while(segment<levels.length-2&&distance>knots[segment+1])segment++
  const t=(distance-knots[segment])/(knots[segment+1]-knots[segment])
  p.level=mix(levels[segment],levels[segment+1],t)
  p.road=index
  p.lane=width/2
  p.radius=width/2+Math.max(.14,...footways.filter(f=>f.road===index).map(f=>(f.outs?.[j]||0)+(f.more?.[j]||0)+(f.hedge||0)+f.width+.1))
  for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){
   const key=cell(p.x+x,p.z+z)
   if(!roadGrid.has(key))roadGrid.set(key,[])
   roadGrid.get(key).push(p)
  }
 })
})
// Beside the marked shoulder west of the stadium the lanes take 6 m.
{const {samples,width}=streets[0],{outs}=footways[0];samples.forEach((p,k)=>{p.lane-=(width/2-.3)*Math.min(1,outs[k]/.325)})}
// The one-way lane between the stadium and Sports Science is a straight, single
// lane without a centre line, between a block wall and a low parapet (Roadview).
const exitLane=streets[0].samples.map((p,k)=>k).filter(k=>{const z=620+17*streets[0].samples[k].z,x=720+17*streets[0].samples[k].x;return x>745&&z>400&&z<648})
{
 const {samples}=streets[0],a=exitLane[0],b=exitLane.at(-1)
 for(let k=a;k<=b;k++){samples[k].lane=mix(samples[k].lane,.275,T.MathUtils.smoothstep(Math.min(k-a,b-k),0,7));samples[k].plain=k>a+3}
 for(let k=b;samples[k].z*17+620<690&&k<samples.length;k++)if(samples[k].x*17+720>800)samples[k].plain=true
}
const nearRoute=gateWalk.getSpacedPoints(200)
// Keep only spots clear of every lane and of the guided walk.
const streetTrees=treeSites.filter(v=>{
 const [x,z]=project(v)
 return !nearRoute.some(p=>Math.hypot(p.x-x,p.z-z)<.24)&&!streets.some(({samples,width})=>samples.some(p=>Math.hypot(p.x-x,p.z-z)<width/2+.09))
})
const floors=[3,5,4,5,7,5,2,4,3,5,5,3]
function local(i,angle){
 const [x,z]=points[i],y=i<12?pads[i][2]:ground(x,z),cos=Math.cos(angle),sin=Math.sin(angle)
 return (a,b,c,w,h,d,color,id=i,geo=cube)=>{
  let m=box(x+a*cos+c*sin,y+b,z+c*cos-a*sin,w,h,d,color,id,geo)
  m.rotation.y=angle;return m
 }
}
const wings=[]
const glass=0x427988,white=0xeae8db
function building(i,angle,w,d,roof,front=white){
 const part=local(i,angle),h=floors[i]*(i===8?.66:.375)
 function wing(a,c,u,v,t=h,top=roof,lift=0){
  part(a,-1.42+lift,c,u+.1,1.51,v+.1,0xbabbb4)
  const wall=part(a,.09+lift,c,u,t,v,front)
  wings.push({wall,i,u,v,t,angle,a,c,lift})
  part(a,t+.09+lift,c,u+.09,.085,v+.09,0xdddcd0)
  part(a,t+.18+lift,c,u-.06,.05,v-.06,top)
  part(a+u*.2,t+.23+lift,c,u*.21,.19,v*.26,0xc9ccc9)
 }
 // Library: rear block, the annex on the slope behind, three storeys over an
 // arcade towards the lane, the corner tower and the stair tower.
 if(i===9){
  wing(-.3,-.75,2.4,3.7)
  wing(-3.5,-1.2,1.6,3.9,h+.1,roof,annexLift)
  const upper=part(1.4,.51,.075,1,1.17,2.85,front);upper.userData.raised=true
  wings.push({wall:upper,i,u:1,v:2.85,t:1.17,angle,a:1.4,c:.075})
  part(1.4,1.68,.075,1.08,.085,2.93,0xdddcd0).userData.raised=true;part(1.4,1.77,.075,.94,.05,2.79,roof).userData.raised=true
  part(1.4,-1.42,.075,1,1.51,2.85,0xbabbb4).userData.walkable=true
  part(1.28,.09,.075,.76,.42,2.85,0x59605f)
  wing(.2,-3,1.4,.8,1.75)
  wing(.275,1.55,1.25,.9,1.95)
  return
 }
 wing(0,0,w,d)
 if(i===1){wing(3.97,-3.3,3.65,5.53,2.35);wing(3.97,1.97,3.65,3.1,1.85);wing(3.97,-.06,3.5,.96,1.7)}
 if(i===2)part(0,h+.26,1,1.32,.05,1.73,0x254864)
 // Two parallel arms and the block joining them leave a court open to the
 // north west. The taller block behind stands apart on the outer slope.
 if(i===3){
  wing(-2.26,1.79,6.53,1.82)
  wing(-1.26,-1.94,1.82,2.12)
  wing(2.82,-1.76,2.12,4.24,2.55)
  wing(2.82,1.85,2.12,2.96,1.05)
 }
 // Stair block closing the gap to the AI building's south end.
 if(i===5)wing(-.08,-3.42,.69,.95,1.76)
 if(i===5||i===7){
  const [angle2,a,c,u,v]=i===5?[.46,-5.34,1.58,5.86,2.21]:[-.105,4.27,1.26,5.9,1.15]
  const annex=local(i,angle2),wall=annex(a,.09,c,u,h,v,front)
  wings.push({wall,i,u,v,t:h,angle:angle2,a,c})
  annex(a,-1,c,u+.04,1.09,v+.04,0xa69e91)
  annex(a,h+.09,c,u+.07,.13,v+.07,i===7?0x8d6250:roof)
 }
 if(i===8){
  for(let j=0;j<8;j++)part(0,h+.22+j*.04,0,5.9-j*.28,.05,6.05-j*.28,0xd0a053).userData.dome=true
  for(let k of [-1,1])wing(k*4.18,0,2.35,4.3,1.33,0x7b5a4e)
  wing(-.3,3.61,7.4,1.16,1.1,0x7b5a4e)
 }
 if(i===10)for(let k of [-1,1])wing(.42,k*2.65,2.95,1.3)
 if(i===11){wing(.8,-1.85,1.42,2.55);wing(-1.335,-1.6,2.89,1.38,.8,0xe4e6e4);wing(.06,1.35,1.42,1.7)}
}
// The library and residence stand on the lane beside them, so their floors
// follow its profile: arcade two steps up, residence court a flight up.
const annexLift=.34
for(const [i,at,rise] of [[9,[613,797],.116],[10,[669,924],.27]]){
 const [x,z]=project(at),level=nearestOn(7,{x,z})[1]+rise-(i===9?.083:0)
 approachBeds[i].h+=level-pads[i][2]
 for(const p of pads)if(p!==pads[i]&&p[2]===pads[i][2]&&Math.hypot(p[0]-points[i][0],p[1]-points[i][1])<6)p[2]=level
 pads[i][2]=level
}
building(0,.28,2.32,6.05,0x5b6a63)
building(1,0,7,1.34,0xdcdfdb,0xc4cfd1)
building(2,.31,2.47,8.2,0x55675f,0xb1c4c3)
building(3,-.58,1.4,1.76,0x586a62,0xb2b9b4)
building(4,.986,4.47,1.76,0x4c7d63,0x4e6773)
building(5,-.26,1.95,5.9,0x5e7168)
building(6,.78,3.68,3.6,0x4b9492)
building(7,.38,3.4,3.1,0x5b6b66)
building(8,-.56,6.05,6.21,0xc89a57)
building(9,.59,3.66,3.4,0x4a8b60,0xcad2ce)
building(10,.63,1.46,6.14,0x3f6a5b)
building(11,.104,5.95,1.48,0x586a61,0xcabdb3)
// Bring side roads onto the surface of the road they join, then ease back to
// their own grade, so junctions have no kerb or drop across the lane.
function nearestOn(index,p){
 const street=streets[index],{samples}=street;let best=Infinity,level=0
 // Boxes round runs of ten points rule out the far parts of a road.
 const runs=street.runs??=Array.from({length:Math.ceil((samples.length-1)/10)},(_,k)=>{
  const part=samples.slice(k*10,k*10+11),xs=part.map(p=>p.x),zs=part.map(p=>p.z)
  return [Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)]
 })
 for(let r=0;r<runs.length;r++){
  const o=runs[r],ox=Math.max(o[0]-p.x,0,p.x-o[1]),oz=Math.max(o[2]-p.z,0,p.z-o[3])
  if(ox*ox+oz*oz<best)for(let j=r*10+1,end=Math.min(samples.length,j+10);j<end;j++){
  const a=samples[j-1],b=samples[j],vx=b.x-a.x,vz=b.z-a.z
  const t=Math.max(0,Math.min(1,((p.x-a.x)*vx+(p.z-a.z)*vz)/(vx*vx+vz*vz)))
  const dx=a.x+t*vx-p.x,dz=a.z+t*vz-p.z,d=dx*dx+dz*dz
  if(d<best){best=d;level=mix(a.level,b.level,t)}
  }
 }
 return [Math.sqrt(best),level]
}
// Round off changes of grade, holding the ends and the junction stretches.
function easeGrade(samples,times=40){
 for(let n=0;n<times;n++)for(let k=1;k<samples.length-1;k++)
  if(!samples[k].joined)samples[k].level=(samples[k-1].level+samples[k+1].level)/2
}
easeGrade(streets[0].samples)
// The ramp meets the martial arts stairs and lane 7 runs along building
// terraces, so their grades stay as listed.
const keepGrade=new Set([7,14])
// The car park and the forecourt stay flat right up to where the slope begins.
const shortEase=new Set([3,4])
for(let pass=0;pass<3;pass++)streets.forEach(({samples,width},index)=>{
 if(index===0)return
 for(const end of [samples,samples.slice().reverse()]){
  let join=-1,near=.25
  streets.forEach((_,j)=>{
   if(j===index)return
   const [d]=nearestOn(j,end[0]),ends=Math.min(...[0,streets[j].samples.length-1].map(k=>streets[j].samples[k].distanceTo(end[0])))
   // Where two ends meet, the lower-numbered road sets the level.
   const gap=d-streets[j].width/2
   if(gap<near-.01&&(j<index||ends>.4)){near=gap;join=j}
  })
  if(join<0)continue
  const reach=(width+streets[join].width)/2+.12
  let shift=0,away=0,start=0,left=false
  for(let k=0;k<end.length;k++){
   const p=end[k]
   if(k)away+=p.distanceTo(end[k-1])
   const [d,level]=nearestOn(join,p)
   if(d<reach&&!left){shift=level-p.level;p.level=level;p.joined=true;p.join=join;start=away;continue}
   left=true
   const ease=1-T.MathUtils.smoothstep(away-start,0,keepGrade.has(index)?2.6:7)
   if(ease<=0)break
   if(!p.joined)p.level+=shift*ease
  }
 }
 if(!keepGrade.has(index))easeGrade(samples,shortEase.has(index)?3:40)
})
streets.forEach(({samples},index)=>{
 // A lane that crosses an earlier one mid-way takes its level there too.
 for(const p of samples)if(!p.joined)for(let j=0;j<index;j++)
  if(nearestOn(j,p)[0]<streets[j].width/2&&!streets[j].samples.some(q=>q.join===index)){p.joined=true;p.join=j;break}
})
for(let n=0;n<3;n++)streets.forEach(({samples},index)=>{
 for(const p of samples)if(p.joined)p.level=nearestOn(p.join,p)[1]
 if(!keepGrade.has(index))easeGrade(samples,shortEase.has(index)?2:20)
})
// Distance outside the nearest lane, ignoring one road if asked.
function roadGap(x,z,skip=-1){
 let gap=Infinity
 for(const p of roadGrid.get(cell(x,z))||[])if(p.road!==skip)gap=Math.min(gap,Math.hypot(p.x-x,p.z-z)-p.lane)
 return gap
}
// Asphalt height at a point inside a lane, or undefined outside every lane.
function laneLevel(x,z){
 const yard=yardAt(x,z)
 let gap=0,level=yard&&yardLevel(yard,x,z)-.083
 for(const p of roadGrid.get(cell(x,z))||[]){const d=Math.hypot(p.x-x,p.z-z)-p.lane;if(d<gap){gap=d;level=p.level}}
 return level
}
// Nearest lane by its edge, optionally ignoring one road.
function nearLane(x,z,skip=-1,opposite){
 let gap=Infinity,level=0
 for(const p of roadGrid.get(cell(x,z))||[])if(p.road!==skip&&!opposite?.has(p.road)){const d=Math.hypot(p.x-x,p.z-z)-p.lane;if(d<gap){gap=d;level=p.level}}
 return [gap,level]
}
// Surface height carried over from the lanes alongside, weighted by distance.
function roadside(roads,x,z){
 let sum=0,weight=0
 for(const j of roads){const [d,level]=nearestOn(j,{x,z}),k=1/(.02+d*d);sum+=k*(level+.083);weight+=k}
 return sum/weight
}
const lotPlane=(x,z)=>lotHeight(Math.min(4.7,(x-sportsLotCenter[0])*lotSin+(z-sportsLotCenter[1])*lotCos))+.102
// Car parks and paved courts as single smooth surfaces. Outlines are satellite
// pixels. level gives the surface height; within blend of a lane the surface
// runs into the asphalt there, so an entrance has no lip.
// Pixels of a point in the library's own frame: a towards the lane, c south east.
const libraryAt=(a,c)=>[582+17*(a*.831+c*.556),833+17*(c*.831-a*.556)]
const dormAt=(a,c)=>[627+17*(a*.808+c*.589),964+17*(c*.808-a*.589)]
// beside gives a level surface tied to the lane next to it, so the two move together.
function beside(j,v,lift=0){return ()=>nearestOn(j,new T.Vector3(project(v)[0],0,project(v)[1]))[1]+.083+lift}
// The car park north of Inseong Hall climbs westwards beside the cafeteria wing:
// Roadview shows it about 2 m below the footway at the wing's west corner.
const cafeRise=px=>px<925?.462:px<958?mix(.462,.222,(px-925)/33):px<985?mix(.222,0,(px-958)/27):0
const yards=[
 {id:sportsLotId,verge:.5,level:lotPlane,blend:(x,z)=>z<-7?x*17+720<847?.05:.35+1.55*T.MathUtils.smoothstep(x*17+720,850,864):mix(.05,2,T.MathUtils.smoothstep(x*17+720,893,908))+.7*T.MathUtils.smoothstep(x*17+720,925,945),roads:[10,11],poly:[[823,419],[824,411],[844,403],[849,392],[858,388],[870,385],[874,401],[881,401],[902.6,469.6],[901,470],[901.5,482.5],[906.6,482.2],[925,540],[946,542],[958,547],[967,551.5],[975,561],[957,572],[953,564],[947,558],[936,556.5],[922,557],[908,564],[905,585],[914,592],[926,602],[903,614],[893,598],[867,602.5],[836,602],[819,602],[814,574],[823,572],[824,565],[840,560.5],[844,567],[868,560.5],[847,493]]},
 {id:30,at:[1009,396],level:x=>-2.542+cafeRise(x*17+720),blend:x=>mix(.04,.75,T.MathUtils.smoothstep(x*17+720,955,972)),roads:[10],poly:[[957,372],[968,365],[985,359],[1001,368],[1013,386],[1027,409],[1038,432],[1023,437],[1022,425],[1020,415.5],[992,415.5],[991,377],[967,378.5],[969,393],[921,398],[918,421],[899,420],[899,390],[911,385.5],[938,378]]},
 {id:lowerLotId,verge:.42,level:()=>-1.769,blend:x=>x*17+720>912?.3:.8,roads:[10],poly:[[889,314],[937,315],[938,354],[925,360],[907,368],[903,380],[889,384],[890,376],[890,345]]},
 {id:15,level:()=>-.277,blend:.9,roads:[0],poly:[[760,269],[766,269],[835,272],[859,307],[863,338],[864,354],[761,399],[753,397],[743,405],[727,383],[740,380],[754,373],[755,340],[758,290]]},
 {id:32,level:()=>-1.65,blend:1.7,roads:[11],poly:[[985,576],[1008,560],[1019,571],[1034,586],[1048,600],[1070,615],[1056,634],[1040,624],[1010,604],[988,590]]},
 {id:33,level:(x,z)=>mix(roadside([0,1],x,z),roadside([0],x,z),T.MathUtils.smoothstep(z,-17.2,-16)),blend:.3,roads:[0,1],poly:[[520.5,327],[528,321.5],[536,316],[541,313],[549,313],[548.5,325],[549.6,335],[552.6,344.5],[545,355],[530,370],[517,386],[500,408],[484,428],[472,404],[499,370],[506,357],[520,341]]},
 {id:34,level:()=>2.335,blend:.9,roads:[1],poly:[[497,240],[511,236],[517,253],[523,268],[521,285],[518,300],[514,316],[501,318],[501,300],[500,275],[499,258]]},
 {id:35,level:beside(3,[426,529.5],.02),blend:.3,roads:[3],poly:[[389,533],[397,526],[417,516.5],[437,511],[444,508],[457.6,505.2],[465.3,509.8],[463,519],[452,531],[449.5,538],[405,561],[395,559.5],[396,551]]},
 {id:37,level:()=>3.996,blend:.35,roads:[2],poly:[[369,251],[409,215.5],[433,214],[434,228],[428,240],[429.5,258],[432,282],[431,297],[423,303],[409,291],[390,261],[384,263],[376.5,261]]},
 {id:38,level:(x,z)=>roadside([0,9],x,z),blend:.6,roads:[0,9,11],poly:[[812,672],[830,664],[866,647],[873,666],[880,686],[866,709],[856,708.5],[849.5,711.7],[826.4,697.3],[820,706],[787,759],[797,771],[788,779],[775,771],[769,750],[797,700]]},
 {id:39,level:(x,z)=>roadside([9],x,z),blend:.3,roads:[9],poly:[[862,688],[872.3,670.9],[956.6,723.7],[966,738],[952,757],[942,759],[866,709]]},
 {id:40,level:(x,z)=>roadside([7],x,z),blend:.3,roads:[7],poly:[libraryAt(2.2,1.53),[633,842],[637,866],[646,860],[703,933],[722,952],[713,963],[703,977],[694,984],[664,947],[652.5,923],[604,866],libraryAt(-1.02,2.33),libraryAt(-1.02,1.8),libraryAt(-.38,1.8),libraryAt(-.38,2.03),libraryAt(.93,2.03),libraryAt(.93,1.53)]},
 {id:46,level:(x,z)=>roadside([8],x,z),blend:.4,roads:[8],poly:[[472,859],[492,850],[502,844.5],[528,882],[519,889],[523,905],[511,912],[491,888]]},
 {id:47,level:(x,z)=>roadside([7],x,z),blend:.3,roads:[7],poly:[[400,683],[410,683],[412,677],[422,675],[432,725],[430,744],[418,748.5],[400.5,712],[405,706],[400,697]]},
 // West of the Yongoreum building, below the hill road.
 {id:36,level:beside(15,[311,545]),blend:.5,roads:[15,3],poly:[[317.5,526],[333,556],[325,558],[309,556.5],[298,551],[300,541],[308,531.5],[311,528]]},
 // Beside the main steps of the same building.
 {id:48,level:beside(0,[474.5,470],.02),blend:.5,roads:[0,3],poly:[[457,460],[475,460],[476,478],[479,489],[478.5,498],[474.5,503.5],[469,504.5],[465.8,503],[469.8,491],[466.5,489.7],[454.8,486.2],[450.6,481],[451.8,476]]},
 // Side road west of the martial arts building and the court behind it. The
 // mouth and the four bays follow Roadview; the rest is from Skyview only.
 {id:54,verge:.4,level:(x,z)=>{const y=620+17*z,t=T.MathUtils.clamp((330-y)/76,0,1);return mix(nearestOn(0,{x:project([563,0])[0],z:project([0,336])[1]})[1]+.083,pads[1][2]+.07,t)},blend:.35,roads:[0],poly:[[557,343],[556.6,336],[557.2,331],[558.8,322],[558.6,300],[557,284],[556.8,255],[559.5,246],[566,240.5],[576,238.5],[634,237.5],[637,229],[655.5,206.5],[661.2,205],[661.2,249],[570,249],[564.8,251],[564.8,281],[570.6,283],[570.6,322.5],[573,328.5],[578.5,333],[580,339]]},
 // In front of the main office, between its loop and the ring road.
 {id:50,level:(x,z)=>roadside([0,4],x,z),blend:.3,roads:[0,4],poly:[[468,574],[479,569.5],[498,563.5],[505,589],[487,595.5],[474,597]]},
 // South mouth of that loop, round the tip of its lawn.
 {name:'loop',level:(x,z)=>roadside([0,4],x,z),blend:.4,roads:[0,4,5],poly:[[479,619],[481,625],[485,630.5],[491,635.5],[500,639],[512,642.5],[524,646.5],[534,651.5],[540,656],[531,632],[519,609],[514,609],[514,616],[512.5,623],[508,629.5],[500,633],[492,631.5],[486.5,627],[484,618]]},
 {name:'field south',level:()=>pads[13][2]+.1,blend:.6,roads:[0],poly:[[702.6,691.8],[719.6,688.0],[722.4,705.0],[702.8,708.8]]},
 {name:'field north',level:()=>pads[13][2]+.1,blend:.5,roads:[0],poly:[[674.1,367.9],[679.7,368.4],[682.2,361.1],[692.6,350.6],[702.8,357.2],[694.1,368.8],[689.4,376.4]]},
 {name:'bus lot',level:(x,z)=>laneTop([1150,463],11)+.02+.012*T.MathUtils.clamp(Math.hypot(x-25.3,z+9.2)-1.2,0,8),blend:1.3,roads:[11],poly:[[1031,344],[1103,347],[1112,372],[1121,399],[1134,417],[1149,436],[1161,452],[1146,461],[1141,456],[1134,444],[1123,429],[1101,438],[1075,447],[1069,427],[1045,394]]},
 {name:'shutter',level:(x,z)=>roadside([0],x,z),blend:.4,roads:[0],poly:[[712.2,333.8],[722.8,333.8],[723.6,349],[732,364],[716,358],[711,347]]},
 {name:'plaza',level:()=>.753,blend:(x,z)=>x*17+720<603?.6:.01,roads:[0],poly:[[577,287],[661,286],[661,312],[646,312],[645,323],[622,325],[604,326],[592,331],[584,333],[578.5,325]]}
]
// The ramp beside the humanities building, then the block-paved court that runs
// behind it. Roadview ends at the foot of the ramp; the court follows Skyview.
yards.push(
 {name:'humanities ramp',level:courtLevel,blend:.3,roads:[],poly:[[400,697],[405,706],[400.5,712],[384.5,717.4],[379.5,705.5]]},
 {id:49,at:courtPoint(-.8,2.1),level:courtLevel,blend:.3,roads:[],paving:'block',poly:[[379.5,705.5],[384.5,717.4],...[[1.6,-1.62],[-1.76,-1.62],[-1.76,1.62],[.25,1.62],[.25,2.55],[-2.2,2.55],[-2.2,-1.4]].map(v=>courtPoint(...v)),[330,739.5],[343,728.5],[356,720],[352,709.5],[345,692],[336.5,678],[344.5,672],[354,684],[366,703]]}
)
// Marked shoulder of the ring road on the way to the Yongoreum building.
{
 const {samples}=streets[0],inner=[],outer=[]
 samples.forEach((p,k)=>{
  const [x,y]=[p.x*17+720,p.z*17+620]
  if(k<2||k>samples.length-1||x>530||y<487||y>617)return
  const v=samples[Math.min(k+1,samples.length-1)].clone().sub(samples[k-1]).setY(0).normalize(),px=o=>[720+17*(p.x-o*v.z),620+17*(p.z+o*v.x)]
  inner.push(px(.26));outer.unshift(px(.55))
 })
 yards.push({id:51,strip:true,level:(x,z)=>roadside([0],x,z),blend:.05,roads:[0],poly:[...inner,...outer]})
}
// Both shoulders of the road up to the humanities building, with the lanes
// between them, as one strip.
{
 const {samples,width}=streets[6],left=[],right=[],outs=s=>footways.find(f=>f.road===6&&f.side===s).outs
 samples.forEach((p,k)=>{
  if(!k||k===samples.length-1||outs(1)[k]+outs(-1)[k]<.01)return
  const v=samples[k+1].clone().sub(samples[k-1]).setY(0).normalize(),px=(s,o)=>[720+17*(p.x-s*o*v.z),620+17*(p.z+s*o*v.x)]
  right.push(px(1,width/2+outs(1)[k]));left.unshift(px(-1,width/2+outs(-1)[k]))
 })
 yards.push({id:52,strip:true,level:(x,z)=>roadside([6],x,z),blend:.05,roads:[6],poly:[...right,...left]})
}
// Asphalt court at the library portal and the strip along its arcade, reaching
// just inside the lane so there is no lip between them.
{
 const lip=[]
 for(const p of streets[7].samples){
  const dx=p.x-points[9][0],dz=p.z-points[9][1],a=dx*.831-dz*.556,c=dx*.556+dz*.831
  if(c>-3.6&&c<1.6&&a>0)lip.push(p)
 }
 const edge=lip.filter((p,k)=>k%2===0).map(p=>{const k=streets[7].samples.indexOf(p),v=streets[7].samples[k+1].clone().sub(streets[7].samples[k-1]).setY(0).normalize();return [720+17*(p.x-.24*v.z),620+17*(p.z+.24*v.x)]})
 yards.push({name:'library court',level:(x,z)=>roadside([7],x,z),blend:.2,roads:[7],poly:[libraryAt(.92,-3.42),...edge,libraryAt(1.93,1.52),libraryAt(1.93,-1.37),libraryAt(.92,-1.37)]})
}
for(const y of yards){
 y.points=y.poly.map(project)
 y.box=[Math.min(...y.points.map(p=>p[0])),Math.max(...y.points.map(p=>p[0])),Math.min(...y.points.map(p=>p[1])),Math.max(...y.points.map(p=>p[1]))]
}
// Across and along the humanities building, in pixels, from its own axes.
function courtPoint(a,c){
 const s=Math.sin(.38),k=Math.cos(.38);return [372+17*(a*k+c*s),759+17*(c*k-a*s)]
}
// Level with car park 47 at the foot, then up to the building's own terrace.
function courtLevel(x,z){
 const px=x*17+720,top=pads[7][2]+.02
 if(z*17+620>735||px<366)return top
 const lot=roadside([7],Math.max(x,project([401,0])[0]),z),t=T.MathUtils.clamp((401-px)/21,0,1)
 return px>380?mix(lot,top-.08,t):mix(top-.08,top,(380-px)/14)
}
// Signed distance from the outline, negative inside.
// Beyond `limit` it may return a smaller distance, that to the surrounding box.
function yardGap(y,x,z,limit=1.6){
 const o=y.box,out=Math.max(o[0]-x,x-o[1],o[2]-z,z-o[3])
 if(out>limit)return out
 let best=Infinity,inside=false
 for(let i=0,j=y.points.length-1;i<y.points.length;j=i++){
  const p=y.points[i],q=y.points[j],px=p[0],pz=p[1],qz=q[1],vx=q[0]-px,vz=qz-pz
  const t=Math.max(0,Math.min(1,((x-px)*vx+(z-pz)*vz)/(vx*vx+vz*vz))),dx=px+t*vx-x,dz=pz+t*vz-z
  best=Math.min(best,dx*dx+dz*dz)
  if(pz>z!==qz>z&&x<px+(z-pz)*vx/vz)inside=!inside
 }
 best=Math.sqrt(best)
 return inside?-best:best
}
function yardLevel(y,x,z){
 let gap=Infinity,level=0
 for(const j of y.roads){const [d,h]=nearestOn(j,{x,z}),g=d-streets[j].width/2;if(g<gap){gap=g;level=h}}
 // Sunk a little under the lane itself, whose own asphalt shows there.
 if(gap<0)return level+.083-Math.min(.012,-gap*.3)
 const blend=typeof y.blend==='function'?y.blend(x,z):y.blend
 return mix(level+.083,y.level(x,z),T.MathUtils.smoothstep(gap,0,blend))
}
function yardAt(x,z){return yards.find(y=>yardGap(y,x,z,0)<0)}
// Distance to anything vehicles use: lanes and paved yards.
function laneGap(x,z,skip=-1){
 let gap=roadGap(x,z,skip)
 for(const y of yards)gap=Math.min(gap,yardGap(y,x,z,Math.min(1.6,gap)))
 return gap
}
const yardsNear=nearby(yards,.95,(x,z,y)=>yardGap(y,x,z))
function yardBed(x,z,h){
 for(const y of yardsNear(x,z)){
  const gap=yardGap(y,x,z,.95)
  if(gap<.95)h=mix(yardLevel(y,x,z)-.07,h,T.MathUtils.smoothstep(gap,y.verge?.12:.27,y.verge||.95))
 }
 return h
}
// Outdoor stairs: head and foot in pixels, width, and the two levels.
const laneTop=([px,py],j)=>{const [x,z]=project([px,py]);return nearestOn(j,{x,z})[1]+.083}
const stand={rows:11,rise:.05,deck:.25}
const stairways=[
 {id:1,name:'plaza',top:[653,312],foot:[653,330.5],width:.78,high:.753,low:laneTop([662,337],0)+.01,count:18,kind:'stone',walls:true},
 {id:24,name:'deck',top:[926.4,358],foot:[925.2,364.6],width:.17,high:-1.759,low:laneTop([930,373],10)+.012,count:9,kind:'deck',rail:true},
 {id:1,name:'cafe',top:[727.6,306],foot:[727.6,329],width:.2,high:.791,low:stairTop-.005,count:36,kind:'stone',rail:true},
 {id:13,name:'stand',top:[540.2,559],foot:[518.3,567.7],width:.34,high:pads[13][2]+.1+stand.deck+stand.rows*stand.rise,low:laneTop([507,572],0)+.014,count:72,kind:'brick',rail:true},
 // Up the bank to the library annex, the wooded flight behind the library, and
 // the brick steps from the lane's car park to the residence court.
 {id:9,name:'annex',top:[531.6,806],foot:[535.35,775.8],width:.24,high:pads[9][2]+annexLift+.09,low:laneTop([536,767.4],7)+.018,count:26,kind:'timber',rail:true},
 {id:9,name:'library rear',top:[561,876.5],foot:[586.5,870],width:.26,high:pads[9][2]+annexLift+.07,low:laneTop([632,842],7)+.01,count:22,kind:'stone',rail:true},
 {id:10,name:'residence',top:dormAt(1.96,-.3),foot:dormAt(2.36,-.3),width:1.1,high:pads[10][2]+.012,low:laneTop([669,924],7)+.004,count:11,kind:'brick',rail:true},
 {id:7,name:'court',top:[385.5,720.4],foot:[401.8,714.5],width:.25,high:courtLevel(...project([385.5,717]))+.005,low:courtLevel(...project([401,711]))+.012,count:16,kind:'stone'},
 ...(()=>{
  // Timber steps from the court up to the western road, with one turn.
  const low=pads[7][2]+.03,high=laneTop([302,710],8)+.013,turn=mix(low,high,.62)
  // The upper flight comes first so the lower one keeps its own bed at the turn.
  return [{id:7,name:'wood high',edge:.3,top:[312.6,710.5],foot:[318.6,727.6],width:.24,high,low:turn,count:48,kind:'timber',rail:true},
   {id:7,name:'wood low',edge:.3,top:[323.2,731.4],foot:[351,713.5],width:.24,high:turn,low,count:78,kind:'timber',rail:true}]
 })()
].map(s=>{
 const a=project(s.top),b=project(s.foot),run=Math.hypot(b[0]-a[0],b[1]-a[1])
 return {...s,a,b,run,dx:(b[0]-a[0])/run,dz:(b[1]-a[1])/run}
})
function stairBed(x,z,h){
 if(yardGap(standShape,x,z)<.05)return h
 for(const s of stairways){
  const u=(x-s.a[0])*s.dx+(z-s.a[1])*s.dz,v=Math.abs((x-s.a[0])*s.dz-(z-s.a[1])*s.dx)
  const gap=Math.max(-u,u-s.run,v-s.width/2)
  const edge=s.edge||.6
  if(gap<edge)h=mix(mix(s.high,s.low,T.MathUtils.clamp(u/s.run,0,1))-.075,h,T.MathUtils.smoothstep(gap,.16,edge))
 }
 return h
}
// The front of the humanities building stands a storey above the car park. Its
// planted strip stays near the lot, and the steps are cut in under their treads.
const frontSteps={x:-.85,half:.3,top:.3,run:1.66}
function humanitiesBed(x,z,h){
 const [px,pz,pad]=pads[7],s=Math.sin(.38),k=Math.cos(.38),a=(x-px)*k-(z-pz)*s-1.7,c=(x-px)*s+(z-pz)*k
 if(a<-.4||a>2.3||c<-1.7||c>1.7)return h
 const lot=roadside([7],x,z)
 if(a<.8&&c<.52){
  const keep=T.MathUtils.smoothstep(c,-1.5,-1)*(1-T.MathUtils.smoothstep(a,.55,.8))
  h=mix(h,Math.min(h,lot+.05),keep)
 }
 const side=Math.abs(c+frontSteps.x)-frontSteps.half
 if(side<.5&&a>-.1){
  const t=T.MathUtils.clamp((a-frontSteps.top)/(frontSteps.run-frontSteps.top),0,1)
  const bed=mix(pad,lot,t)-.08
  h=mix(Math.min(h,bed),h,T.MathUtils.smoothstep(side,.2,.5))
 }
 return h
}
// Blend against the actual rotated footprint, including secondary wings.
// The stair block between the AI and Yongoreum buildings spans both levels.
const stairBlock=wings.findLast(w=>w.i===5&&w.v<1)
const foundations=wings.filter(w=>w!==stairBlock).map(({wall,i,u,v,angle,lift})=>{
 // The AI building's rear wall retains the hill road, so stop short of it.
 const inset=i===4?.165:0
 return [wall.position.x+inset*Math.sin(angle),wall.position.z+inset*Math.cos(angle),pads[i][2]+(lift||0),u/2,v/2-inset,angle,i===3?2.2:1]
})
// Smaller buildings traced from Skyview: centre in pixels, width, depth, angle,
// height, floor level, walls and roof. Heights are estimates.
const extras=[
 {name:'골프연습장',at:[408,312.6],u:1.3,v:6.2,angle:.66,h:1.25,y:4.236,wall:0xd6d5cf,roof:0x6d7478},
 {at:[1016,758],u:3.7,v:1.65,angle:-.6,h:.75,y:-1.277,wall:0xb7bab2,roof:0x3f7d5c},
 {at:[1074,752],u:.75,v:2.3,angle:-.1,h:.45,y:-.594,wall:0xc9c9c2,roof:0xdededa},
 {at:[844,617],u:1.7,v:.8,angle:.31,h:.3,y:-.959,wall:0xaeb2aa,roof:0x47665a},
 {at:[915,872],u:2.1,v:1.7,angle:-.56,h:.9,y:-.835,wall:0x9aa19b,roof:0x4d615b},
 {at:[1057,339],u:3.2,v:.42,angle:-.05,h:.26,y:-2.39,wall:0xbfc1ba,roof:0xc6c8c2},
 // Low rear range of the martial arts building and the block with the roof garden.
 {at:[614.5,255.5],u:5.1,v:.74,angle:0,h:.85,y:pads[1][2],wall:0xd3d6d4,roof:0xd5dad9},
 {at:[620.7,254],u:1.53,v:.9,angle:0,h:1.75,y:pads[1][2],wall:0xcfd3d1,roof:0x5d8a64}
].map(e=>({...e,p:project(e.at)}))
const foundationsNear=nearby(foundations,1.1)
for(const {p,u,v,angle,y} of extras)foundations.push([...p,y,u/2,v/2,angle,1.6])
// The rounded front and paved court of the arts building.
for(const [a,c,w,d] of [[-2.5,-1.7,.42,.8],[-2.7,0,2.1,.95]]){
 const [x,z]=points[3],s=Math.sin(-.58),k=Math.cos(-.58)
 foundations.push([x+a*k+c*s,z+c*k-a*s,pads[3][2],w,d,-.58,2.2])
}
// The hill road runs one storey and more above the entrance side of the AI
// building, so its pavement meets the rear wall directly.
function rearPavement(x,z,h){
 const dx=x-points[4][0],dz=z-points[4][1],s=Math.sin(.986),k=Math.cos(.986)
 const a=Math.abs(dx*k-dz*s),c=dx*s+dz*k
 if(a>2.9||c>-.57||c<-2.2)return h
 const [d,level]=nearestOn(1,{x,z})
 return mix(level+.055,h,Math.max(T.MathUtils.smoothstep(a,2.2,2.9),T.MathUtils.smoothstep(d,1,1.7)))
}
// Open-air theatre. The rows are arcs about a point behind the stage house;
// stage is the angle of the house, whose front faces the seats.
const theatre={focus:project([1118.7,524]),angle:-.59,half:.44,inner:2.95,rows:17,tread:.1,rise:.043,stage:-.694}
// The garden between the headquarters and the road to the humanities building:
// its outline in pixels. The lawn is stretched between the levels found along
// the outline, so it follows the roads and buildings round it.
const gardenEdge=[[436,658],[448,658],[487,653],[490,650],[505,655],[520,661],[533,669],[529,677],[520,684],[501,694.5],[488,704.5],[469,720],[459,729],[451,736],[443,728],[434,705],[432,680]].map(project)
const inGarden=(x,z)=>{
 let inside=false
 gardenEdge.forEach(([a,b],i)=>{const [c,d]=gardenEdge[(i+1)%gardenEdge.length];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside})
 return inside
}
// Pavement along the lane in front of the headquarters, on a level with it.
const frontWalk=[[484,638.5],[490,641.3],[498.7,643.6],[510.3,646.8],[522,650.8],[531.3,655.6],[537,660]]
const frontLine=frontWalk.map(project)
function frontWalkBed(x,z,h){
 if(x>-10.3||x<-14.6||z<.6||z>3.3)return h
 let best=Infinity
 for(let i=1;i<frontLine.length;i++){
  const [a,b]=frontLine[i-1],[c,d]=frontLine[i],t=T.MathUtils.clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2),0,1)
  best=Math.min(best,Math.hypot(a+t*(c-a)-x,b+t*(d-b)-z))
 }
 return best<1.2?mix(roadside([0,4],x,z)-.045,h,T.MathUtils.smoothstep(best,.3,1.2)):h
}
let gardenRim
function officeGardenBed(x,z,h){
 if(gardenRim===null||x>-10.9||x<-17||z<1.7||z>6.9||!inGarden(x,z))return h
 if(!gardenRim){
  gardenRim=null
  const rim=[]
  gardenEdge.forEach(([a,b],i)=>{const [c,d]=gardenEdge[(i+1)%gardenEdge.length],n=Math.ceil(Math.hypot(c-a,d-b)/.12);for(let k=0;k<n;k++){const u=mix(a,c,k/n),v=mix(b,d,k/n);const p={x:u,z:v};rim.push([u,v,i>3&&i<6?roadside([0,4],u,v)-.04:i>6&&i<12?nearestOn(6,p)[1]+.07:groundLevel(u,v)])}})
  gardenRim=rim
 }
 let sum=0,weight=0
 for(const [a,b,l] of gardenRim){const k=1/((a-x)**2+(b-z)**2+1e-4)**1.5;sum+=k*l;weight+=k}
 return sum/weight
}
function theatreBed(x,z,h){
 const [fx,fz]=theatre.focus,dx=x-fx,dz=z-fz,r=Math.hypot(dx,dz)
 if(r>6.2)return h
 const outer=theatre.inner+theatre.rows*theatre.tread
 let turn=Math.atan2(dx,dz)-theatre.angle;turn=Math.atan2(Math.sin(turn),Math.cos(turn))
 const side=Math.max(0,Math.abs(turn)-theatre.half)*r
 const stage=1-T.MathUtils.smoothstep(Math.hypot(x-points[14][0],z-points[14][1]),1.75,2.6)
 const seats=T.MathUtils.smoothstep(r,1.9,2.4)*(1-T.MathUtils.smoothstep(r,outer+.1,outer+.9))*(1-T.MathUtils.smoothstep(side,.05,.8))
 const climb=T.MathUtils.clamp((r-theatre.inner)/theatre.tread,0,theatre.rows)*theatre.rise
 return mix(mix(h,pads[14][2],stage),pads[14][2]+climb-.07,seats)
}
// Main stadium outlines, traced from Kakao Skyview: the painted apron, then the
// grandstand's front wall, the first row and the back edge (north to south).
const outline=list=>{const points=list.map(project),xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);return {points,box:[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)]}}
const apronShape=outline([[550.1,399.4],[558.6,386.6],[571.3,375.2],[588.3,365.6],[607.4,359.9],[626.5,357.9],[645.7,358.6],[662.7,362.8],[677.5,369.2],[689.2,376.6],[698.8,385.1],[707.3,399.0],[712.6,411.7],[716.9,426.6],[723.2,435.1],[728.5,452.1],[737.0,477.6],[745.5,503.1],[754.0,524.3],[762.5,551.9],[766.8,566.8],[774.2,588.1],[774.2,602.9],[768.9,619.9],[760.4,636.9],[747.7,653.9],[732.8,668.8],[726.4,679.4],[719.0,689.0],[703.0,692.6],[686.0,695.6],[666.9,696.4],[647.8,693.5],[635.0,688.8],[624.4,683.7],[612.7,675.2],[601.1,662.9],[593.6,651.2],[590.0,641.2],[587.0,631.6],[579.0,606.1],[575.3,595.5],[567.1,570.0],[556.9,538.1],[548.8,513.3],[545.4,506.3],[537.3,477.6],[532.6,469.1],[530.9,458.5],[530.9,445.7],[532.6,430.8],[535.8,418.5],[541.1,406.4]])
const standWall=[[550.1,399.4],[543.7,407.9],[538.4,418.5],[535.2,430.8],[533.5,445.7],[533.5,458.5],[535.2,469.1],[539.9,477.6],[547.9,506.3],[551.3,513.3],[559.4,538.1],[569.6,570.0],[577.9,595.5],[581.5,606.1],[589.6,631.6],[592.6,641.2],[595.7,650.8],[603.2,662.4],[614.9,674.1],[626.5,682.6],[636.1,687.9]].map(project)
const standInner=[[546.9,397.9],[538.4,411.7],[533.5,420.2],[531.6,428.7],[530.5,439.3],[529.9,452.1],[530.5,462.7],[532.0,471.2],[536.2,482.9],[545.8,512.6],[554.3,541.3],[562.8,568.9],[572.4,598.7],[580.9,628.4],[585.1,640.1],[590.4,650.8],[601.1,664.6],[613.8,677.3],[624.4,685.8],[635.0,692.2]].map(project)
const standOuter=[[540.5,394.1],[529.9,407.5],[522.4,418.1],[516.1,433.0],[513.3,447.8],[512.9,464.8],[514.4,475.5],[519.2,490.3],[525.6,509.5],[533.1,531.8],[547.9,575.3],[556.4,600.8],[564.9,630.6],[569.2,645.4],[576.6,659.3],[591.5,672.4],[606.4,683.7],[620.2,692.2],[631.9,697.3]].map(project)
function along(line,x,z){
 let best=Infinity
 for(let j=1;j<line.length;j++){
  const [ax,az]=line[j-1],vx=line[j][0]-ax,vz=line[j][1]-az,t=T.MathUtils.clamp(((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz),0,1)
  best=Math.min(best,Math.hypot(ax+t*vx-x,az+t*vz-z))
 }
 return best
}
const standRing=[...standWall,...standOuter.slice().reverse()]
const standShape={points:standRing,box:[Math.min(...standRing.map(p=>p[0])),Math.max(...standRing.map(p=>p[0])),Math.min(...standRing.map(p=>p[1])),Math.max(...standRing.map(p=>p[1]))]}
function standBed(x,z,h){
 const gap=yardGap(standShape,x,z)
 if(gap>1.5)return h
 const a=along(standWall,x,z),b=along(standOuter,x,z),top=pads[13][2]+.1+stand.deck+stand.rows*stand.rise
 if(gap>0)return a<b?h:mix(top-.012,h,T.MathUtils.smoothstep(gap,.55,1.5))
 // Kept well under the rows, rising to the bank behind.
 return pads[13][2]+.05+(top-.25-pads[13][2]-.05)*T.MathUtils.clamp((a/(a+b)-.3)/.7,0,1)
}
// The wooded slope between the ring road, the library and the gymnasium. The
// open elevation data includes the tree tops here, which made a steep mound. It
// is a lawn level with the road that rises gently into the wood (Roadview).
function gentleHill(x,z,h){
 const px=720+17*x,pz=620+17*z
 if(px<652||px>812||pz<690||pz>860)return h
 const [d,level]=nearestOn(0,{x,z}),away=Math.max(0,d-.95),lot=Math.max(0,yardGap(gymLot,x,z))
 const byRoad=level+.09+Math.max(0,away-.9)*.24+Math.max(0,away-4)*.3
 const byLot=yardLevel(gymLot,x,z)+.02+Math.max(0,lot-.25)*.34
 const cap=Math.min(byRoad,byLot),t=T.MathUtils.smoothstep(px,652,690)*(1-T.MathUtils.smoothstep(pz,800,860))
 // On the lawn itself the ground also comes up to the road.
 const lawn=(1-T.MathUtils.smoothstep(away,.7,1.6))*(1-T.MathUtils.smoothstep(px,770,800))
 // The paved way into the stadium keeps its own level.
 return mix(h,mix(Math.min(h,cap),cap,lawn),t*T.MathUtils.smoothstep(yardGap(southWay,x,z),.03,.4))
}
const gymLot=yards.find(y=>y.id===38),southWay=yards.find(y=>y.name==='field south')
// Soil beside the one-way lane: up behind the block wall, down past the parapet.
const exitWall={from:404,to:634,offset:.275+.32+.05,height:.13}
function exitBank(x,z,h){
 const px=720+17*x,pz=620+17*z
 if(pz<exitWall.from-8||pz>exitWall.to+6||px<725||px>850)return h
 const {samples}=streets[0];let best=1.5,q
 for(const k of exitLane){const p=samples[k],d=Math.hypot(p.x-x,p.z-z);if(d<best){best=d;q=k}}
 if(q===undefined)return h
 const p=samples[q],v=samples[q+1].clone().sub(samples[q-1]).setY(0).normalize(),s=(z-p.z)*v.x-(x-p.x)*v.z
 const fade=T.MathUtils.smoothstep(Math.min(pz-exitWall.from+8,exitWall.to+6-pz),0,8)
 // s is positive on the stadium side.
 if(s>0){if(s<exitWall.offset+.02)return Math.min(h,p.level+.07);return mix(h,Math.max(h,p.level+.083+exitWall.height*T.MathUtils.smoothstep(s,exitWall.offset+.02,exitWall.offset+.26)),fade)}
 return s>-.36?Math.min(h,p.level+.06):h
}
// Level driveway from the ring road to the shutter under the martial arts
// building, cut into the bank below its deck.
const shutter={at:project([717.5,333.4]),half:.33,depth:1.25}
function shutterBed(x,z,h){
 const a=Math.abs(x-shutter.at[0])-shutter.half,b=z-shutter.at[1]
 if(a>.35||b<-.1||b>shutter.depth)return h
 const [d,level]=nearestOn(0,{x,z})
 return mix(Math.min(h,level+.075),h,T.MathUtils.smoothstep(a,.05,.3))
}
// The garden between the avenue and Inseong Hall slopes evenly down to the court.
// Roadview shows plain paths there, no steep bank and no long stairs.
const gardenFoot=v=>v<985?mix(520,505,T.MathUtils.clamp((v-950)/35,0,1)):mix(505,472,T.MathUtils.clamp((v-985)/22,0,1))
function gardenBed(x,z,h){
 const px=720+17*x,pz=620+17*z,foot=gardenFoot(px)
 if(px<925||px>1080||pz<foot||pz>585)return h
 const [a,high]=nearestOn(11,{x,z}),[b,low]=nearestOn(10,{x,z}),avenue=a-streets[11].width/2-.5,lane=b-streets[10].width/2-.12
 const {samples}=streets[11],p=samples[0],q=samples.at(-1),south=(q.x-p.x)*(z-p.z)-(q.z-p.z)*(x-p.x)>0
 const r=streets[10].samples,east=r.reduce((m,v)=>Math.hypot(v.x-x,v.z-z)<Math.hypot(m.x-x,m.z-z)?v:m,r[0])
 if(south||avenue<-.2||lane<0||x>east.x)return h
 const near=[[Math.max(0,avenue),high+.07],[lane,low+.07],[(pz-foot)/17*.87,terrace(0,0,11)]].map(([d,l])=>[1/(d+.02),l])
 const sum=near.reduce((v,[w])=>v+w,0),level=near.reduce((v,[w,l])=>v+w*l,0)/sum
 return mix(h,level,T.MathUtils.smoothstep(yardGap(yards.find(y=>y.id===sportsLotId),x,z),.15,.9)*T.MathUtils.smoothstep(avenue,-.2,-.09)*T.MathUtils.smoothstep(Math.min(lane,(1080-px)/17),0,.7))
}
function ground(x,z){
 const h=shutterBed(x,z,exitBank(x,z,gentleHill(x,z,gardenBed(x,z,groundLevel(x,z)))))
 // A terrain cell is .24 wide, so keep the soil down for a cell past the lane.
 let top=h
 if(foundationsNear(x,z).some(f=>padDistance(x,z,f)<.01)&&laneGap(x,z)>.3)return h
 // Beside the garden the soil keeps level with the nearest kerb, so that the
 // paths meet the road without a drop.
 if(x>-16.2&&x<-10.8&&z>1.6&&z<7.1){
  const [gap,level]=nearLane(x,z)
  return gap<.36?Math.min(h,level+.055+Math.max(0,gap)*.08):h
 }
 for(const p of roadGrid.get(cell(x,z))||[]){
  const d=Math.hypot(p.x-x,p.z-z)-p.lane
  if(d<.36)top=Math.min(top,p.level+.055+Math.max(0,d)*.08)
 }
 return top
}
function groundLevel(x,z){
 const h=baseGround(x,z)
 let weight=0,sum=0,edge=1,curb=1
 for(const p of roadGrid.get(cell(x,z))||[]){
  const d2=(p.x-x)**2+(p.z-z)**2
  if(d2>4.1)continue
  const r=Math.sqrt(d2)-p.radius
  curb=Math.min(curb,Math.sqrt(d2)-p.lane)
  if(r>=1)continue
  const k=(1-r)**2/(.025+d2)
  edge=Math.min(edge,r)
  sum+=k*p.level;weight+=k
 }
 let slope=weight?mix(sum/weight+.055+.034*T.MathUtils.smoothstep(curb,.34,.5),h,T.MathUtils.smoothstep(edge,.04,1)):h
 if(curb>.04)for(const bed of approachBeds){
  const dx=x-bed.x,dz=z-bed.z
  const forward=dx*bed.s+dz*bed.c,across=Math.abs(dx*bed.c-dz*bed.s)
  if(forward<0||forward>bed.run+.55||across>bed.half+.48)continue
  const inside=1-T.MathUtils.smoothstep(across,bed.half,bed.half+.48)
  const fade=1-T.MathUtils.smoothstep(forward,bed.run,bed.run+.55)
  const target=bed.h-bed.fall*T.MathUtils.smoothstep(forward,.12,bed.run)
  slope=mix(slope,target,inside*fade*T.MathUtils.smoothstep(curb,.04,.47))
 }
 slope=bank(x,z,slope,curb)
 // Leave a mesh-cell diagonal clear so no hillside triangle can cut a lane.
 // Under the paint the soil sits just below it, and level with it outside.
 const apron=yardGap(apronShape,x,z)
 if(apron<1.5){
  const flat=(1-T.MathUtils.smoothstep(apron,.3,1.5))*(apron<.17?1:T.MathUtils.smoothstep(edge,.04,.46))
  slope=mix(slope,pads[13][2]+mix(.07,.097,T.MathUtils.smoothstep(apron,-.02,.1)),flat)
 }
 if(x>.8&&z<-12.8){
  for(const pad of northTerraces){
   const distance=padDistance(x,z,pad)
   if(distance<1.1)slope=mix(slope,pad[2],(1-T.MathUtils.smoothstep(distance,.24,1.1))*T.MathUtils.smoothstep(curb,0,.3))
  }
  if(x<10){
   const dr=Math.max(stairStart-x,x-stairEnd,Math.abs(z-stairZ)-.18)
   if(dr<.38)slope=mix(slope,stairLevel(x)-.13,1-T.MathUtils.smoothstep(dr,0,.38))
  }
 }
 let border=1.1,level=slope
 for(const pad of foundationsNear(x,z)){
  // The last value steepens the verge where neighbours stand on other levels.
  const r=padDistance(x,z,pad)*(pad[6]||1)
  if(r<border){border=r;level=pad[2]}
 }
 const limit=Math.max(.08,Math.min(1.1,curb+border))
 const bed=mix(level,slope,T.MathUtils.smoothstep(border,0,limit))
 return officeGardenBed(x,z,frontWalkBed(x,z,stairBed(x,z,humanitiesBed(x,z,footBed(x,z,carveStairs(x,z,yardBed(x,z,theatreBed(x,z,standBed(x,z,rearPavement(x,z,bed))))))))))

}
const terrain=new T.PlaneGeometry(76,76,320,320).rotateX(-Math.PI/2),pos=terrain.attributes.position
for(let j=0;j<pos.count;j++)pos.setY(j,ground(pos.getX(j),pos.getZ(j)))
// Interpolate the same two triangles as the rendered terrain. Sampling the
// analytic slope alone can leave grass showing through pavement near a bank.
function terrainSurface(x,z){
 const {width,height,widthSegments:n,heightSegments:m}=terrain.parameters
 const u=T.MathUtils.clamp((x/width+.5)*n,0,n-.0001)
 const v=T.MathUtils.clamp((z/height+.5)*m,0,m-.0001)
 const j=Math.floor(u),k=Math.floor(v),a=u-j,b=v-k
 const index=k*(n+1)+j
 const left=pos.getY(index+n+1),right=pos.getY(index+1)
 return a+b<1?pos.getY(index)*(1-a-b)+left*b+right*a:
  pos.getY(index+n+2)*(a+b-1)+left*(1-a)+right*(1-b)
}
terrain.computeVertexNormals()
const land=new T.Mesh(terrain,new T.MeshStandardMaterial({color:0x90af77}))
land.receiveShadow=true;scene.add(land)
streets.forEach(pave)
// Raised footways and kerbs. Each side of a road is a fine strip, so where it
// meets another lane or a car park it dips under that surface cleanly.
const footLines=[],railLines=[],hedges=[]
// Outer edges of kerbs, footways and car parks, where the soil slopes up to
// them (built in real.js): x, y, z and the direction away from the paving.
const verges=[]
// Retaining wall between road 10 and the Inseong Hall car park, west to east.
const lotWall={road:10,span:[881,968.5]}
// Grass bank across the lane, from the lower car park down to the kerb.
const lotBank=[[908.5,367.3],[916.5,363.7],[925,360],[931.5,357],[938,354]]
// Rails stop in front of doors.
const railGaps=[[479,346],[504,771],[309,708.5]]
function paveSide(index,side,spec){
 const {samples,width}=streets[index],nearest=v=>{const [x,z]=project(v);let b=0;samples.forEach((p,k)=>{if(Math.hypot(p.x-x,p.z-z)<Math.hypot(samples[b].x-x,samples[b].z-z))b=k});return b}
 const from=spec?.from?nearest(spec.from):0,to=spec?.to?nearest(spec.to):samples.length-1
 const start=width/2,hedge=spec?.hedge||0,w=spec?.kind?spec.width+hedge:.03,lift=.013,fine=4
 const kerb=[[0,-.07],[0,lift],[.03,lift]],paving=[...hedge?[[hedge,-.05],[hedge,lift]]:[[.03,lift]],[(w+hedge)/2,lift],[w,lift],[w,-.16]]
 const parts=spec?.kind?[[kerb,'kerb'],[paving,spec.kind],...hedge?[[[[.03,lift-.004],[hedge,lift-.002]],'soil']]:[]]:[[[...kerb,[.03,-.12]],'kerb']]
 const centre=[],edge=[]
 const rows=[]
 for(let k=from*fine;k<=to*fine;k++){
  const i=Math.min(samples.length-2,Math.floor(k/fine)),t=k/fine-i,a=samples[i],b=samples[i+1]
  const c=samples[Math.max(0,i-1)],d=samples[Math.min(samples.length-1,i+2)]
  let dx=mix(b.x-c.x,d.x-a.x,t),dz=mix(b.z-c.z,d.z-a.z,t);const l=Math.hypot(dx,dz);dx/=l;dz/=l
  const out=spec?.outs?mix(spec.outs[i],spec.outs[i+1],t):0,more=spec?.more?mix(spec.more[i],spec.more[i+1],t):0
  rows.push([mix(a.x,b.x,t),mix(a.z,b.z,t),-dz*side,dx*side,mix(a.level,b.level,t)+.083,mix(a.lane,b.lane,t)-width/2+out,more])
 }
 // A side road ends on this road's centre line; its rounded end must not cut
 // the footway across the way.
 const opposite=new Map()
 streets.forEach((s,j)=>{
  if(j===index)return
  for(const [e,q] of [[s.samples[0],s.samples[12]],[s.samples.at(-1),s.samples.at(-13)]]){
   if(!q||nearestOn(index,e)[0]>width/2)continue
   let k=1;samples.forEach((p,i)=>{if(i&&i<samples.length-1&&Math.hypot(p.x-e.x,p.z-e.z)<Math.hypot(samples[k].x-e.x,samples[k].z-e.z))k=i})
   const a=samples[k-1],b=samples[k+1],o=-(b.z-a.z)*(q.x-e.x)+(b.x-a.x)*(q.z-e.z)
   if(o*side<0)opposite.set(j,e)
  }
 })
 const height=(x,z,own,rise)=>{
  let y=own+rise
  const [gap,level]=nearLane(x,z,index,opposite.size?{has:j=>{const e=opposite.get(j);return e&&Math.hypot(e.x-x,e.z-z)<1.3}}:undefined)
  if(gap<.45&&(gap<0||Math.abs(level+.083-own)<.3)){
   const top=mix(level+.083,own,T.MathUtils.smoothstep(gap,0,.45))
   y=gap<0?level+.083-.03:top+(rise>0?rise*T.MathUtils.smoothstep(gap,0,.16):rise)
  }
  for(const yard of yards){
   if(yard.strip)continue
   const g=yardGap(yard,x,z,.3)
   // Beside Inseong Hall the footway runs along the top of the wall.
   if(yard.id===30&&index===lotWall.road&&x*17+720<lotWall.span[1]&&own-yardLevel(yard,x,z)>.03)continue
   // A yard below a retaining wall does not pull the footway down.
   // Over another lane the kerb stays sunk, however close the yard is.
   if(g>0&&gap<0)continue
   if(g<.3){const top=yardLevel(yard,x,z);if(g>0&&Math.abs(top-own)>.3)continue;y=g<0?Math.min(y,top-.03):mix(top,own,T.MathUtils.smoothstep(g,0,.3))+(rise>0?rise*T.MathUtils.smoothstep(g,0,.16):rise)}
  }
  return y
 }
 for(const [profile,kind] of parts){
  const p=[],uv=[],index2=[],n=profile.length
  rows.forEach(([x,z,nx,nz,own,thin,more],r)=>{
   profile.forEach(([o0,rise],q)=>{const o=o0>.031?o0+more*Math.min(1,(o0-hedge)/(w-hedge)):o0
    const px=x+nx*(start+o+thin),pz=z+nz*(start+o+thin)
    // An end in mid-verge ramps down into the soil.
    const end=Math.min(spec?.from?r:99,spec?.to?rows.length-1-r:99)+(spec?.flush?99:0),sink=end<12?(1-end/12)*.3:0
    p.push(px,height(px,pz,own,rise)-sink,pz);uv.push((o+Math.max(0,-rise))/.32,r/6/fine/.32)
    if(r&&q){const j=r*n+q,a=j-n-1,b=j-n,c=j-1;side>0?index2.push(a,c,b,b,c,j):index2.push(a,b,c,b,j,c)}
   })
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index2);geo.computeVertexNormals()
  const o=new T.Mesh(geo,new T.MeshStandardMaterial({color:kind==='kerb'?0xb9b7b0:kind==='red'?0x8a4f42:kind==='wood'?0x6d7780:0x5a5154,side:T.DoubleSide}))
  o.userData.paving=kind;if(kind==='kerb')o.userData.curb=true
  o.receiveShadow=true;scene.add(o)
 }
 const verge=([x,z,nx,nz,own,thin,more])=>{const o=start+w+thin+more,px=x+nx*o,pz=z+nz*o;return [px,height(px,pz,own,lift),pz,nx,nz]},flank=rows.filter((_,r)=>r%4===0).map(verge)
 // No turf where a retaining wall closes the flank.
 if(index===lotWall.road&&side===1){const [u,v]=lotWall.span.map(p=>(p-720)/17);verges.push(flank.filter(p=>p[0]<u),flank.filter(p=>p[0]>v))}
 else verges.push(flank)
 if(!spec?.kind)return
 if(hedge&&!spec.turf)rows.forEach(([x,z,nx,nz,own,thin],r)=>{if(r%3===0){const o=start+hedge*.55+thin;hedges.push([x+nx*o,own+.05,z+nz*o,.075])}})
 rows.forEach(([x,z,nx,nz,own,thin],r)=>{
  const px=x+nx*(start+(w+hedge)/2+thin),pz=z+nz*(start+(w+hedge)/2+thin)
  if(r%2===0)centre.push(new T.Vector3(px,own+lift,pz))
  if(spec.rail&&r%5===0){
   const rim=start+thin+(hedge?hedge+.012:w-.012),ex=x+nx*rim,ez=z+nz*rim,open=railGaps.map(project).every(([a,b])=>Math.hypot(a-ex,b-ez)>.33)&&nearLane(ex,ez,index)[0]>.1&&yards.every(y=>y.strip||yardGap(y,ex,ez)>.06)&&stairways.every(s=>[s.a,s.b].every(q=>Math.hypot(q[0]-ex,q[1]-ez)>s.width/2+.1))
   edge.push(open?new T.Vector3(ex,height(ex,ez,own,lift),ez):null)
  }
 })
 footLines.push([centre,w-hedge]);if(spec.rail)railLines.push(edge)
}
streets.forEach((_,index)=>{
 for(const side of [-1,1]){
  const specs=footways.filter(f=>f.road===index&&f.side===side)
  specs.forEach(f=>paveSide(index,side,f))
  if(!specs.length||specs[0].from)paveSide(index,side)
 }
})
// One mesh per yard, split finely enough to follow the blend at its mouth.
const yardMeshes=[]
function layYard(y){
 const outline=y.points.map(([x,z])=>new T.Vector2(x,z)),p=[],uv=[],index=[],seen=new Map()
 const add=(x,z)=>{
  const key=x.toFixed(4)+','+z.toFixed(4)
  if(!seen.has(key)){seen.set(key,p.length/3);p.push(x,yardLevel(y,x,z),z);uv.push(x/.54,z/.54)}
  return seen.get(key)
 }
 // Splitting every edge over the limit at its middle keeps neighbours joined.
 const split=(a,b,c)=>{
  const l=[[a,b,c],[b,c,a],[c,a,b]].map(([u,v,w])=>[Math.hypot(u[0]-v[0],u[1]-v[1]),u,v,w]).sort((m,n)=>n[0]-m[0])[0]
  if(l[0]<=.26){
   const turn=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1]),i=[a,b,c].map(v=>add(...v))
   if(Math.abs(turn)>1e-9)index.push(...(turn>0?i:[i[0],i[2],i[1]]));return
  }
  const [,u,v,w]=l,m=[(u[0]+v[0])/2,(u[1]+v[1])/2]
  split(u,m,w);split(m,v,w)
 }
 for(const t of T.ShapeUtils.triangulateShape(outline,[]))split(...t.map(k=>y.points[k]))
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals()
 const o=new T.Mesh(geo,materials[0x535e64]??=new T.MeshStandardMaterial({color:0x535e64,flatShading:true}))
 geo.userData.roadColor=0x57616a
 o.receiveShadow=true;o.userData.yard=y;if(y.id!=null){o.userData.id=y.id;targets.push(o)}
 scene.add(o);asphalt.push(o);yardMeshes.push(o);y.mesh=o
 // Granite edging that also closes the side down to the soil.
 const q=[],faces=[],ruv=[],normals=y.points.map((a,i)=>{
  const b=y.points[(i+1)%y.points.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,-(b[0]-a[0])/l]
  return yardGap(y,(a[0]+b[0])/2+n[0]*.01,(a[1]+b[1])/2+n[1]*.01)<0?n.map(v=>-v):n
 })
 y.points.forEach((a,i)=>{
  const b=y.points[(i+1)%y.points.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/.12)
  const [nx,nz]=normals[i].map(v=>v*.03),turn=(u,v)=>{const m=[u[0]+v[0],u[1]+v[1]],k=Math.max(.5,Math.hypot(...m));return m.map(v=>v/k)}
  const first=turn(normals.at(i-1),normals[i]),last=turn(normals[i],normals[(i+1)%normals.length]),soil=[]
  for(let j=0;j<=n;j++){
   const x=mix(a[0],b[0],j/n),z=mix(a[1],b[1],j/n),h=yardLevel(y,x,z),gap=roadGap(x,z)
   const joined=yards.some(o=>o!==y&&yardGap(o,x+nx,z+nz)<0)
   const rise=y.strip||(y.name&&y.name!=='humanities ramp')||joined?0:.013*T.MathUtils.smoothstep(gap,.05,.2)
   const foot=gap<.25?h-.05:Math.min(h-.09,ground(x+nx*2,z+nz*2)-.1),k=q.length/3
   soil.push([x+nx,h+rise,z+nz,...(j?j===n?last:normals[i]:first)]);for(const v of [0,rise,rise+.03,rise+.03+h-foot])ruv.push(v/.32,l*j/n/.32)
   q.push(x,h-.002,z,x,h+rise,z,x+nx,h+rise,z+nz,x+nx,foot,z+nz)
   if(j&&gap>0&&!joined)for(let r=0;r<3;r++)faces.push(k-4+r,k+r,k-3+r,k-3+r,k+r,k+r+1)
  }
  if(!y.strip)verges.push(soil)
 })
 const rim=new T.BufferGeometry()
 rim.setAttribute('position',new T.Float32BufferAttribute(q,3));rim.setAttribute('uv',new T.Float32BufferAttribute(ruv,2));rim.setIndex(faces);rim.computeVertexNormals()
 const e=new T.Mesh(rim,new T.MeshStandardMaterial({color:0xaca99f,side:T.DoubleSide}));e.userData.curb=true;e.userData.paving='kerb';e.receiveShadow=true;scene.add(e)
 // Let vehicles use the surface as well as the lanes.
 for(let x=y.box[0];x<y.box[1];x+=.45)for(let z=y.box[2];z<y.box[3];z+=.45)if(y.id!=null&&yardGap(y,x,z)<-.2)paths.push(new T.Vector3(x,0,z))
}
yards.forEach(layYard)
let seed=25
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const forest=new T.InstancedMesh(leaf,new T.MeshStandardMaterial({flatShading:true}),5200)
let used=0
for(let i=0;i<5200;i++){
 let x=rand()*64-32,z=rand()*64-32
 if(northTerraces.some(p=>padDistance(x,z,p)<.35)||pads.some(p=>padDistance(x,z,p)<.55)||paths.some(p=>Math.abs(p.x-x)<.85&&Math.abs(p.z-z)<.85))continue
 if(x>7&&x<31&&z<14&&z>-23)continue
 let r=.26+rand()*.56
 forest.setMatrixAt(used,new T.Matrix4().makeScale(r,r*1.5,r).setPosition(x,ground(x,z)+r,z))
 forest.setColorAt(used++,new T.Color([0x39745d,0x52875c,0x669457,0x315f48,0x809f5d][i%5]))
}
forest.count=used;forest.castShadow=true;scene.add(forest)
const slots=[]
// Width and depth in units of 10 m, as measured.
function parkingSpace(part,x,z,zone,name,turn=0,width=.264,depth=.53){
 const id=100+slots.length
 const piece=(y,w,h,d,color)=>{
  const obj=part(x,y,z,w,h,d,color,id)
  if(turn)obj.rotateY(turn)
  return obj
 }
 const line=piece(.001,depth,.008,width,0xf7f6ed)
 const pad=piece(.01,depth-.022,.014,width-.017,0x00c790)
 const paint=[white,0x234264,0xad4033,0xc7cacc,0x2d383b][id%5]
 const car=[piece(.03,.45,.1,.19,paint),piece(.13,.26,.061,.17,0x34475a)]
 slots.push({pad,line,car,zone,depth,free:rand()<.28,name})
}
{
 const base=local(16,-.49),part=(x,y,...args)=>base(x,y+.05,...args)
 base(0,-.45,0,2.2,.5,9*.265+.32,0x535e64)
 for(let row=0;row<2;row++)for(let j=0;j<9;j++)parkingSpace(part,(row-.5)*1.1+(row%2?.1:-.1),(j-4)*.265,16,'2-'+String(row*9+j+1).padStart(2,'0'))
}
// A row of bays on a yard: the first and last painted line, in pixels, read
// from satellite photos (parking-survey.md). Bay width follows from the count;
// depth is in metres. Cars stand across the row, or along it when parallel.
// access lists the positions of accessible bays in the row.
const bayCount={},evBays=[],accessBays=[]
// Bays marked inside the avenue itself lie on its asphalt.
const laneYard={id:53,roads:[11],blend:.05,level:(x,z)=>roadside([11],x,z)}
function bayRow(zone,prefix,from,to,count,{depth=5.3,width,parallel=false,ev=false,access=[],painted=true,on=zone===31?sportsLotId:zone}={}){
 const yard=yards.find(y=>y.id===on)||laneYard,a=project(from),b=project(to),angle=Math.atan2(b[0]-a[0],b[1]-a[1])
 width??=Math.hypot(b[0]-a[0],b[1]-a[1])/count
 for(let j=0;j<count;j++){
  const t=(j+.5)/count,x=mix(a[0],b[0],t),z=mix(a[1],b[1],t),e=.12
  // Rest on the plane through the paving under the whole bay, lifted clear of
  // its bumps and of the asphalt where the bay overlaps the edge of a lane.
  const spots=[],w=(parallel?depth/10:width)/2,l=(parallel?width:depth/10)/2,c=Math.cos(angle),s=Math.sin(angle)
  for(let i=-2;i<=2;i++)for(let k=-2;k<=2;k++){
   const u=i*l/2,v=k*w/2,px=x+u*c+v*s,pz=z-u*s+v*c
   spots.push([px-x,yardLevel(yard,px,pz)+(roadGap(px,pz)<.03?.013:0),pz-z])
  }
  let sxx=0,sxz=0,szz=0,sxy=0,szy=0,y=0
  for(const [u,h,v] of spots){sxx+=u*u;sxz+=u*v;szz+=v*v;sxy+=u*h;szy+=v*h;y+=h/25}
  const det=sxx*szz-sxz*sxz,gx=(sxy*szz-szy*sxz)/det,gz=(szy*sxx-sxy*sxz)/det
  y+=Math.max(0,...spots.map(([u,h,v])=>h-y-gx*u-gz*v))
  const tilt=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-gx,1,-gz).normalize())
  const part=(_,h,__,w,height,d,color,id)=>{
   const o=box(x,y+h,z,w,height,d,color,id);o.rotation.y=angle;o.quaternion.premultiply(tilt);return o
  }
  bayCount[zone]=(bayCount[zone]||0)+1
  const name=prefix+String(bayCount[zone]).padStart(2,'0')
  if(parallel)parkingSpace(part,0,0,zone,name,Math.PI/2,depth/10,width)
  else parkingSpace(part,0,0,zone,name,0,width,depth/10)
  if(!painted)slots.at(-1).line.scale.setScalar(.0001)
  if(access.includes(j)){slots.at(-1).access=true;accessBays.push([x,y,z,angle,tilt,width,parallel])}
  if(ev){slots.at(-1).ev=true;evBays.push([x,y,z,angle,tilt])}
 }
}
// Car park 4, with charging bays along its south edge.
bayRow(15,'4-',[770.3,324.6],[791.1,370.6],12,{depth:4.6})
bayRow(15,'4-',[767.3,344.9],[779.1,371.2],7,{depth:4.7})
bayRow(15,'4-',[773.1,290.2],[803.4,359.8],17,{depth:5.2})
bayRow(15,'4-',[780.9,286.1],[810.9,354.3],17,{depth:5.3})
bayRow(15,'4-',[800.2,283.4],[827.7,347],16,{depth:5.1})
bayRow(15,'4-',[808.9,283.4],[835.2,342.8],15,{depth:5.3})
bayRow(15,'4-',[830.9,276.8],[848.5,306.5],8,{depth:5.3})
bayRow(15,'4-',[851.3,310.5],[855.5,338.5],6,{depth:4.7})
bayRow(15,'4-',[762.6,390.6],[839.1,357.8],18,{depth:5.3,ev:true})
bayRow(15,'4-',[839.1,357.8],[856.1,350.5],4,{depth:5.3})
// Car park 1. The first four of the sixth row are wide accessible bays.
bayRow(23,'1-',[835.6,421],[851.6,472.3],14,{depth:4.6})
bayRow(23,'1-',[851.7,419.6],[869.4,479],16,{depth:4.6})
bayRow(23,'1-',[865.3,436.9],[877.3,478.4],11,{depth:5.0})
bayRow(23,'1-',[872,490],[886.9,539.6],13,{depth:4.6})
bayRow(23,'1-',[879.5,488],[896.1,540.8],14,{depth:5.2})
bayRow(23,'1-',[862.5,508.5],[868.7,530.6],4,{depth:4.6,access:[0,1,2,3]})
bayRow(23,'1-',[868.7,530.6],[875.8,555.7],6,{depth:4.6})
bayRow(23,'1-',[827.5,413],[844.5,407],2,{depth:2.6,parallel:true})
bayRow(23,'1-',[887.5,458.5],[914.2,536],8,{depth:2.6,parallel:true})
bayRow(31,'체과대옆-',[844.9,583.1],[883.6,572],10,{depth:5.3})
bayRow(31,'체과대옆-',[869.4,596],[897.3,588.1],7,{depth:5.3})
bayRow(31,'체과대옆-',[825.6,578.9],[828.9,595.6],4,{depth:5.3})
bayRow(31,'체과대옆-',[827.7,573.8],[839.7,570.8],3,{depth:4.7})
bayRow(32,'문예대옆-',[993.4,585.3],[1058.5,627],18,{depth:5.3})
bayRow(32,'문예대옆-',[1007.7,569.2],[1025.8,586.5],6,{depth:5.3})
bayRow(30,'인성관-',[998.5,376.5],[998.5,413],9,{depth:5.3})
bayRow(30,'인성관-',[912.8,390.9],[967.6,375.4],6,{depth:2.6,parallel:true})
bayRow(30,'인성관-',[905.5,394],[905.5,415],4,{depth:5.3})
bayRow(33,'에바대앞-',[530.5,337],[528.5,347.8],2,{depth:5.3})
bayRow(33,'에바대앞-',[510.5,361.5],[504,373.9],3,{depth:5.3})
bayRow(33,'에바대앞-',[503.7,372.5],[478.7,404.4],4,{depth:2.6,parallel:true})
// No lines show here, so these two keep the earlier estimate.
bayRow(34,'에바대3층-',[515.3,255.8],[515,297.2],4,{depth:2.6,parallel:true})
bayRow(34,'에바대3층-',[505.4,274.8],[506.1,297.2],5)
bayRow(35,'용오름대앞-',[399.2,552.8],[409.1,547.8],2,{depth:5.3,access:[0,1]})
bayRow(35,'용오름대앞-',[409.1,547.8],[412.9,545.9],1,{depth:5.3})
bayRow(35,'용오름대앞-',[414.1,545.4],[445.3,529.7],8,{depth:5.3})
bayRow(35,'용오름대앞-',[400,531],[418.4,521.8],5,{depth:5.3,access:[4]})
bayRow(35,'용오름대앞-',[446.2,515],[459,509.3],3,{depth:5.1,access:[0,2]})
bayRow(36,'용오름대서쪽-',[313.7,530.3],[317.7,538.1],2,{depth:5.3})
// One usable bay beside the main steps; the second outline there is closed
// off by posts (rearlot.js).
bayRow(48,'용오름대정문-',[457.9,476.3],[456.7,480.8],1,{depth:5})
rand()
// Bays along a road's edge: a pixel to start from, length and offset in metres.
function shoulderRow(zone,prefix,road,side,from,count,length,offset,options){
 const {curve}=streets[road],total=curve.getLength(),[x,z]=project(from);let best=0
 for(let k=0;k<=2000;k++){const p=curve.getPointAt(k/2000),q=curve.getPointAt(best);if(Math.hypot(p.x-x,p.z-z)<Math.hypot(q.x-x,q.z-z))best=k/2000}
 for(let j=0;j<count;j++){
  const t=best+(j+.5)*length/10/total,p=curve.getPointAt(t),v=curve.getTangentAt(t),c=[720+17*(p.x-side*offset/10*v.z),620+17*(p.z+side*offset/10*v.x)]
  bayRow(zone,prefix,[c[0]-v.x*.01,c[1]-v.z*.01],[c[0]+v.x*.01,c[1]+v.z*.01],1,{width:length/10,parallel:true,...options})
 }
}
shoulderRow(51,'용오름대갓길-',0,1,[518,613.5],3,5.8,4.15,{depth:2.1})
shoulderRow(51,'용오름대갓길-',0,1,[500.5,563],6,5.7,4.15,{depth:2.1})
shoulderRow(51,'용오름대갓길-',0,1,[479.5,499],1,5.6,4.15,{depth:2.1})
// The gap between these two rows is the way into the garden's short cut.
shoulderRow(52,'인문대길-',6,1,[538.4,684.8],5,6,5.05,{depth:2.05})
shoulderRow(52,'인문대길-',6,1,[488.5,717.5],3,6,5.05,{depth:2.05})
shoulderRow(52,'인문대길-',6,-1,[539,685],7,6,5.05,{depth:2.05})
// Along the avenue from the gate: eight on the way up, before the arts building,
// and seven on the way down, between there and the gymnasium (Roadview).
shoulderRow(53,'정문길-',11,-1,[1008.9,547],8,5.8,5.2,{depth:2.05})
shoulderRow(53,'정문길-',11,1,[898.3,611.8],6,5.85,5.2,{depth:2.05})
shoulderRow(53,'정문길-',11,1,[868.3,629.2],1,5.8,5.2,{depth:2.05})
bayRow(50,'대학본부앞-',[483.2,569.8],[491,591.5],5,{depth:5,painted:false})
// Cars left on the hill road, where no bays are painted. Not counted.
const roadsideCars=[]
{
 const {samples,width}=streets[1]
 for(const v of [[452,360.5],[443.5,371.5],[425,393],[416.5,403],[402,420],[393,430],[376,449],[362,463],[353,472]]){
  const [x,z]=project(v);let k=1;samples.forEach((p,i)=>{if(i&&i<samples.length-1&&Math.hypot(p.x-x,p.z-z)<Math.hypot(samples[k].x-x,samples[k].z-z))k=i})
  const p=samples[k],d=samples[k+1].clone().sub(samples[k-1]).setY(0).normalize(),o=width/2-.13,rise=(samples[k+1].level-samples[k-1].level)/samples[k+1].clone().sub(samples[k-1]).setY(0).length()
  const g=new T.Object3D();g.position.set(p.x+o*d.z,p.level+.085,p.z-o*d.x)
  g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(d.x,rise,d.z).normalize(),new T.Vector3(-d.x*rise,1,-d.z*rise).normalize(),new T.Vector3(-d.z,0,d.x)))
  roadsideCars.push({pad:g})
 }
}
bayRow(37,'골프연습장앞-',[374,256.3],[410.2,224.8],12,{depth:5.3})
bayRow(37,'골프연습장앞-',[410,221],[432,220],5,{depth:5.3})
bayRow(37,'골프연습장앞-',[395.9,256.9],[419.3,279.8],8,{depth:5.3})
bayRow(37,'골프연습장앞-',[413.7,286.7],[424.9,296.7],4,{depth:5.3})
bayRow(37,'골프연습장앞-',[419.5,243],[422.5,259.7],4,{depth:5.2})
bayRow(37,'골프연습장앞-',[426,259],[428,278.9],2,{depth:2.6,parallel:true})
bayRow(38,'체육관서-',[785.8,750.2],[811.7,708.9],12,{depth:5.3})
// Gymnasium front: one row at the foot of the steps, one under the trees, the
// lane between them (Roadview). The row by the steps leaves the end flight free.
bayRow(39,'체육관북-',[890.1,708.1],[944.1,742],15,{depth:4.6})
bayRow(39,'체육관북-',[871.1,676],[952.5,727.1],22,{depth:5.1})
// In front of the brick wing. Six bays with lettering across them in Roadview;
// their place comes from the parked cars in satellite photos.
bayRow(39,'체육관북-',[829.5,693.8],[850.8,707],6,{depth:5,on:38})
bayRow(40,'생활관길-',[611.6,863.9],[623.2,878.3],4,{depth:5.2})
bayRow(40,'생활관길-',[623.2,878.3],[628.2,884.6],2,{depth:5.2})
bayRow(40,'생활관길-',[628.2,884.6],[653.5,916],9,{depth:5.2})
bayRow(40,'생활관길-',[670,945.2],[696.8,977.6],10,{depth:5.3})
bayRow(40,'생활관길-',[645.4,871.1],[686.2,927.3],16,{depth:5.3,access:[15]})
bayRow(40,'생활관길-',[688.7,928.6],[708,949],6,{depth:5.3})
bayRow(40,'생활관길-',[708,949],[715.2,956.6],2,{depth:5.3,access:[0,1]})
bayRow(40,'생활관길-',libraryAt(.97,1.83),libraryAt(2.01,1.83),4,{depth:5.3,access:[0]})
bayRow(46,'도서관서-',[498.9,850.7],[510.1,866.1],4,{depth:5.3,access:[0]})
bayRow(46,'도서관서-',[514.1,871.7],[522,882.6],3,{depth:5.3})
bayRow(47,'인문대옆-',[420,686.8],[426.8,724.7],4,{depth:2.6,parallel:true})
bayRow(47,'인문대옆-',[406.9,712.5],[422.3,744.7],8,{depth:5.3,access:[7]})
bayRow(47,'인문대옆-',[401,690],[409.4,690],2,{depth:5.3})
// No lines show behind the building, so the count here is an estimate.
bayRow(49,'인문대뒤-',courtPoint(-1.65,2.27),courtPoint(-.05,2.27),6,{depth:5})
bayRow(49,'인문대뒤-',[342.6,676.5],[346.6,684],1,{depth:2.6,parallel:true})
// Last, so that the random cars in the other car parks stay as they were.
bayRow(54,'무도대뒤-',[568.7,322.4],[568.7,284],4,{depth:2.2,parallel:true})
bayRow(54,'무도대뒤-',[641.4,227.6],[653.4,213],2,{depth:2.2,parallel:true,painted:false})
const lotNumber=bayCount[sportsLotId]
// Extent of car park 1 along the building, for the minimap and planting.
const lotBounds=[sportsLotCenter[0]-.14*lotCos,sportsLotCenter[1]+.14*lotSin,0,1.59,4.55,lotAngle]
// Outdoor courts and bus apron east of the student centre
function apron(px,py,w,d,angle,color){
 const [x,z]=project([px,py]),y=ground(x,z)
 return (a,b,u,v,c,h=.025,level=.13)=>{
  const obj=box(x+a*Math.cos(angle)+b*Math.sin(angle),y+level,z+b*Math.cos(angle)-a*Math.sin(angle),u,h,v,c)
  obj.rotation.y=angle
  return obj
 }
}
const bus=apron(1085,400,4.2,6,.42)
for(let k=0;k<6;k++){
 bus(-1.5+k*.52,-2.05,.3,1.2,[0xdfe3e4,0x3d86b5,0x3d86b5,0xe0a92f,0x2f6d86,0xb23a35][k],.36,.1)
 bus(-1.5+k*.52,-2.05,.31,1.22,0x26323a,.09,.32)
}
let elevation=105
