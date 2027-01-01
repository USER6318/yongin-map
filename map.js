function field(x,z,i,w,d,rotation){
 const group=new T.Group()
 scene.add(group); group.position.set(x,ground(x,z),z);group.rotation.y=rotation
 function slab(a,b,y,u,v,c,r=0){
  const shape=new T.Shape()
  shape.moveTo(-u/2+r,-v/2)
  for(let j=0;j<4;j++){
   let q=[1,1,-1,-1][j],t=[-1,1,1,-1][j]
   shape.absarc(q*(u/2-r),t*(v/2-r),r,(j-1)*Math.PI/2,j*Math.PI/2,false)
  }
  let mesh=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color:c}))
  mesh.rotation.x=-Math.PI/2;mesh.position.set(a,y,b);mesh.userData.id=i;mesh.receiveShadow=true;group.add(mesh);targets.push(mesh)
 }
 // real.js paints the track, turf and apron onto this single surface.
 if(i===13){
  const shape=new T.Shape(apronShape.points.map(([a,b])=>{const u=a-x,v=b-z;return new T.Vector2(u*stadiumCos-v*stadiumSin,-u*stadiumSin-v*stadiumCos)}))
  const mesh=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color:0x7d4a3c}))
  mesh.rotation.x=-Math.PI/2;mesh.position.y=pads[i][2]+.1-group.position.y;mesh.userData.id=i;mesh.userData.stadium=true;mesh.receiveShadow=true;group.add(mesh);targets.push(mesh)
  return
 }
 // Building site of the residence hall (dorm.js); a strip of the old court is left.
 if(i===41){slab(0,-1.78,.14,6.7,10.4,0x9a8f7c,.04);slab(-1.75,-3.3,.15,2.6,2.9,0x4c7a55,.04);slab(-1.75,-3.3,.16,.024,2.6,0xffffff,.006);return}
 slab(0,0,.15,w,d,i===12?0x2d5a3c:0x3c7044,.04)
 if(i===12){
  const height=2.4
  const net=new T.MeshStandardMaterial({color:0x18604b,transparent:true,opacity:.17,side:T.DoubleSide})
  for(const sign of [-1,1]){
   for(const axis of [0,1]){
    const length=axis?d:w,n=Math.ceil(length/.58)
    // The small field is entered from the courts, through a gap in the net
    // (its real place is not confirmed).
    const gate=i===41&&!axis&&sign<0?.25:0
    for(const [a,b] of gate?[[-length/2,0],[gate,length/2]]:[[-length/2,length/2]]){
     const panel=new T.Mesh(new T.PlaneGeometry(b-a,height),net)
     panel.rotation.y=axis*Math.PI/2
     panel.position.set(axis?sign*w/2:(a+b)/2,.15+height/2,axis?0:sign*d/2)
     group.add(panel)
    }
    for(let j=0;j<n+(gate?1:0);j++){
     const k=j===n?gate:length*(j/n-.5),post=new T.Mesh(cube,materials[0x255346]??=new T.MeshStandardMaterial({color:0x255346}))
     post.scale.set(.021,height,.021)
     post.position.set(axis?sign*w/2:k,.15+height/2,axis?k:sign*d/2)
     group.add(post)
    }
   }
  }
  if(i===12){
   slab(w/2-.58,0,.16,1.14,d,0xb9bab2,.01)
   for(let j=-2;j<=2;j++)slab(j*2,0,.16,.035,d-.2,0x92ad84,.01)
   return
  }
 }
 for(let k of [-1,1]){
  slab(k*(w/2-.3),0,.16,.075,d-.55,0xffffff,.01)
  slab(0,k*(d/2-.3),.16,w-.55,.075,0xffffff,.01)
  slab(0,k*(d/2-1.2),.16,w*.55,.075,0xffffff,.01)
 }
 slab(0,0,.16,w-.55,.075,0xffffff,.01)
}
points.forEach(([x,z],i)=>{
 if(i===15||i===16)return
 if(i===13)return field(x,z,i,stadium.width,stadium.length,stadium.angle)
 if(i===17)return field(x,z,41,6.9,6,.68)
 if(i===12)return field(x,z,i,13.3,6.8,.66)
 if(i===14){
  // Stage house and grass terraces, laid out from the aerial view: a dark roof
  // split by a tall white spine, a paved apron and a small block at each front
  // corner. No street view shows it, so heights, posts and walls are estimates.
  const {angle:turn,half,inner,rows,tread,rise,stage:face}=theatre,k=1.3,place=local(i,face),stage=(x,y,z,w,h,d,c)=>place(x*k,y>0?y*k:y,z*k,w*k,h*(y>0?k:1),d*k,c),base=pads[i][2]
  stage(0,-.06,-.2,1.95,.12,1.45,0x9d9b93)
  stage(0,-.06,.57,2.2,.08,.14,0xb9b7ae)
  stage(0,.03,.06,1.44,.04,.88,0x5a4a3c)
  stage(0,.06,-.36,1.4,.46,.04,0x77736b)
  for(const s of [-1,1]){
   stage(s*.69,.06,-.12,.04,.46,.5,0x8d8980)
   for(const v of [.2,.46])stage(s*.68,.06,v,.035,.46,.035,0xd8d8d3)
   stage(s*.27,.06,.46,.035,.46,.035,0xd8d8d3)
   stage(s*.37,.51,.06,.76,.045,.94,0x4b4743)
   stage(s*1.03,.02,.54,.24,.22,.13,0xdcdedb)
   stage(s*.07,.05,-.78,.03,.52,.03,0xc9c9c4)
  }
  stage(0,.555,-.14,.19,.13,1.34,0xf0efea)
  stage(-.47,.05,-.76,.24,.2,.2,0xc3cccb)
  const sector=(color,rings)=>{
   const p=[],index=[],n=40
   for(const [r0,y0,r1,y1] of rings)for(let k=0;k<=n;k++){
    const a=turn-half+2*half*k/n,c=p.length/3
    p.push(r0*Math.sin(a),y0,r0*Math.cos(a),r1*Math.sin(a),y1,r1*Math.cos(a))
    if(k)index.push(c-2,c,c-1,c,c+1,c-1)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(index);geo.computeVertexNormals()
   const o=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.95,side:T.DoubleSide}))
   o.position.set(theatre.focus[0],base,theatre.focus[1]);o.castShadow=o.receiveShadow=true;o.userData.id=i;o.userData.walkable=true;scene.add(o);targets.push(o)
  }
  const row=Array.from({length:rows},(_,j)=>[inner+j*tread,j*rise])
  // Timber decking on every row, darker on the risers.
  sector(0x8c5f3d,row.map(([r,y])=>[r+.03,y+rise,r+tread,y+rise]))
  sector(0x6a4630,row.flatMap(([r,y])=>[[r,y-.03,r,y+rise],[r,y+rise,r+.03,y+rise]]))
  sector(0x6d6b66,[[inner-.12,.03,inner,.03],[inner-.12,-.1,inner-.12,.03]])
  return
 }
})
let overhead=!requestedView||requestedView==='plan'
let angle=0,zoom=1,cx=0,cy=ground(0,0),cz=0,selected=-1,mode=0
// Student restaurants come first in ids; headcounts are placeholders.
// Seats: university restaurant page, 2026-12 (dormitory: the 164 student seats).
const diners=[11,10,5],dinerFloor={11:'1층',5:'지하 1층'}
// Cafes and shops: building number, floor, and label position (satellite pixels, kept clear of car park 4). No occupancy data.
const shops=[{name:'메가커피',icon:'☕',site:11,floor:'1층'},{name:'왓챠커피',icon:'☕',site:1,floor:'1층',at:[704,322]},{name:'GS25',icon:'🏪',site:5,floor:'지하 1층 · 학생식당 쪽'}]
const ids=[...diners,...parkingZones],counts=[142,54,88],capacity=[310,164,240]
const pins=ids.map(id=>{
 let el=document.createElement('button');el.className='pin';main.append(el);el.onclick=()=>focusSite(id);return el
})

const labels=[]
function landmark(name,x,z,y,id,stop=false){
 const el=document.createElement('button')
 el.className='landmark'+(stop?' stop':'')
 el.textContent=name;main.append(el)
 el.onclick=()=>focusSite(id)
 labels.push({el,point:new T.Vector3(x,ground(x,z)+y,z),id})
 return labels[labels.length-1]
}
for(let i of [0,1,2,3,4,6,7,8,9,12,13,14,17])landmark(sites[i],points[i][0],points[i][1],i===13||i===17?.3:2.5,i===17?41:i)
for(const stop of busStops){
 const [x,z]=project(stop.at),{id}=stop
 points.push([x,z]);sites.push('학교버스 정류장 · '+stop.name)
 box(x,ground(x,z),z,.018,.31,.018,0x484f57,id)
 box(x,ground(x,z)+.25,z,.115,.078,.018,0x4676be,id)
 const label=landmark('',x,z,1.6,id,true)
 stop.el=label.el;label.stop=true
}
{const [x,z]=project(libraryAt(1.9,-2.2));landmark('📖 혁신융합라운지',x,z,.3,9).shop=true}
for(const {name,icon,site,at} of shops){
 const [x,z]=at?project(at):[points[site][0],points[site][1]+1.9]
 landmark(icon+' '+name,x,z,.3,site).shop=true
}
const gate=project(approach[0])
points.push(gate,sportsLotCenter)
sites.push('정문','주차장 1',...northNames);Object.assign(sites,laterNames)
for(const id of northIds)points[id]=northSites[id].slice(0,2)
const gatePosition=new T.Vector3(gate[0],ground(...gate)+.5,gate[1])
const pinPositions=ids.map((id,i)=>{
 const [x,z]=points[id]
 return new T.Vector3(x,ground(x,z)+([2,2.4,2.5,1.2,3,3.4,1][i]??1.2),z)
})
const gateLabel=document.createElement('button')
gateLabel.className='landmark'
gateLabel.textContent='정문 ↗'
gateLabel.onclick=()=>{setWalking(true);arrive(22);renderWalk()}
main.append(gateLabel)
let walking=false,showNames=true
const labelToggle=$('#names')
labelToggle.onclick=()=>{
 showNames=!showNames
 labelToggle.textContent=showNames?'이름 숨기기':'이름 보기'
 draw()
}
$('#photo').onclick=()=>{
 landMap()
 stopMapMotion()
 aerial=!aerial
 if(aerial&&main.classList.contains('noAerial')){
  main.classList.remove('noAerial')
  aerialFailed=0
  aerialLayers.forEach(l=>l.el.remove());aerialLayers.clear()
  aerialCredit.textContent=aerialCreditText
 }
 update()
}
function planOverlay(w,h,scale){
 main.classList.toggle('plan',overhead)
 main.classList.toggle('photo',overhead&&aerial)
 if(!overhead)return
 const metres=[1,2,5,10,20,50,100,200].filter(v=>v/(scale*10)<=110).pop()||1
 const ruler=$('#planTools span')
 ruler.textContent=metres+' m'
 ruler.style.width=metres/(scale*10)+'px'
}

// Orthographic translation and zoom are affine in screen space. Keep a
// border around the last WebGL frame for compositor-only moves between renders.
const mapCamera=camera.clone(),bufferCenter=new T.Vector3(),screenPoint=new T.Vector3()
let mapBuffer=null
function renderMap(w,h,preview){
 const bw=w+2*Math.ceil(w*.25),bh=h+2*Math.ceil(h*.25)
 if(sizeCanvas(bw,bh))mapBuffer=null
 camera.updateMatrixWorld()
 if(preview&&mapBuffer){
  const ratio=zoom/mapBuffer.zoom
  screenPoint.copy(bufferCenter).project(camera)
  const dx=screenPoint.x*w/2,dy=-screenPoint.y*h/2
  if(ratio<1.65&&2*Math.abs(dx)+w<=bw*ratio&&2*Math.abs(dy)+h<=bh*ratio){
   canvas.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+ratio+')'
   return
  }
 }
 canvas.style.transform=''
 mapCamera.copy(camera)
 mapCamera.left*=bw/w;mapCamera.right*=bw/w
 mapCamera.top*=bh/h;mapCamera.bottom*=bh/h
 mapCamera.updateProjectionMatrix()
 present(mapCamera)
 bufferCenter.set(cx,cy,cz)
 mapBuffer={zoom}
}
function draw(preview=false){
 if(walking){renderWalk();return}
 const w=main.clientWidth,h=main.clientHeight
 if(!w||!h)return
 const s=Math.max(75/w,70/h)/zoom
 planOverlay(w,h,s)
 Object.assign(camera,{left:-w*s/2,right:w*s/2,top:h*s/2,bottom:-h*s/2})
 if(overhead){
  camera.up.set(0,0,-1)
  camera.position.set(cx,cy+115,cz)
 }else{
  camera.up.set(0,1,0)
  camera.position.set(cx+70*Math.sin(angle),cy+elevation,cz+70*Math.cos(angle))
 }
 camera.lookAt(cx,cy,cz)
 camera.updateProjectionMatrix()
 if(overhead&&aerial){
  // The photo needs no WebGL frame, only the camera used for picking.
  if(sizeCanvas(w,h))canvas.style.transform=''
  mapBuffer=null
  camera.updateMatrixWorld()
  drawAerial(w,h,s)
 }else renderMap(w,h,preview===true)
 function position(el,p,hidden){
  if(el.hidden!==hidden)el.hidden=hidden
  if(hidden)return
  screenPoint.copy(p).project(camera)
  el.style.translate=(1+screenPoint.x)*w/2+'px '+(1-screenPoint.y)*h/2+'px'
 }
 position(gateLabel,gatePosition,selected>=0||mode!==0||overhead&&!showNames)
 for(const {el,point,id,shop,stop} of labels){
  position(el,point,overhead&&!showNames||(selected<0?mode!==0&&!(shop&&mode===1)&&!(stop&&mode===3)||w<550&&!(stop&&mode===3):selected!==id))
 }
 pins.forEach((el,i)=>{
  const hidden=((ids[i]===sportsLotId||ids[i]===lowerLotId||ids[i]>=30)&&mode===0&&zoom<2)||overhead&&!showNames||
   mode>0&&mode!==(i<diners.length?1:2)||selected>=0&&(selected!==ids[i]||i>=diners.length)
  position(el,pinPositions[i],hidden)
 })
}
function goalOf(id){
 if(id<0)return {x:0,z:0,zoom:1,elevation:105,angle:0}
 if(id<100){const [x,z]=points[siteOf(id)];return {x,z,zoom:id===13?2.5:id===sportsLotId?5.8:5,elevation:id<12?46:118,angle}}
 const p=slots[id-100].pad.position
 return {x:p.x,z:p.z,zoom:12,elevation:155,angle}
}
function focusSite(id,jump=false){
 const goal=goalOf(id),before=selected<100?siteOf(selected):slots[selected-100].zone
 const zone=id<100?siteOf(id):slots[id-100].zone
 // A flight in progress stops where it is, and the next one leaves from there.
 const moving=!!flight
 stopMapMotion()
 selected=id
 // Flies even where Windows has animation effects off, as on the owner's computer.
 if(jump||walking||document.hidden)landMap(goal)
 else fly(goal,moving,before===zone?-1:before,id>=0&&before!==zone)
 update()
}
// Flights follow the zoom and pan path of van Wijk and Nuij (2003): far targets
// are reached by backing out first, so the ground never rushes past.
let flight=null
function landMap(goal=flight?.goal){
 if(!goal)return
 cancelAnimationFrame(flight?.frame)
 flight=null
 cx=goal.x;cz=goal.z;cy=ground(cx,cz);zoom=zoomGoal=goal.zoom;elevation=goal.elevation;angle=goal.angle
}
function fly(goal,moving,leaving,dip){
 const from={x:cx,y:cy,z:cz,zoom,elevation,angle},w0=75/zoom,w1=75/goal.zoom
 const dx=goal.x-cx,dz=goal.z-cz,d=Math.hypot(dx,dz),rho=1.4
 let length,path
 if(d<.05){
  length=Math.abs(Math.log(w1/w0))/rho
  if(length<.01){landMap(goal);return}
  path=k=>[0,w0*(w1/w0)**k]
 }else{
  const b=(w,sign)=>(w1*w1-w0*w0+sign*rho**4*d*d)/(2*w*rho*rho*d)
  const r0=-Math.asinh(b(w0,1)),r1=-Math.asinh(b(w1,-1))
  length=(r1-r0)/rho
  path=k=>{
   const r=r0+rho*length*k
   return [w0*(Math.cosh(r0)*Math.tanh(r)-Math.sinh(r0))/(rho*rho*d),w0*Math.cosh(r0)/Math.cosh(r)]
  }
 }
 // Neighbouring car parks still get a small step back.
 const lift=dip&&zoom>2?.45*Math.min(1,d/6):0
 const time=T.MathUtils.clamp(720*length,950,2200)
 const trip=flight={goal,leaving,start:0,frame:0}
 if(overhead&&aerial)preloadAerial(goal)
 function step(now){
  if(flight!==trip)return
  trip.start||=now-16
  const t=Math.min(1,(now-trip.start)/time)
  if(t===1){landMap();draw();return}
  // Taking over from another flight skips the slow start.
  const k=moving?1-(1-t)**3:t<.5?4*t**3:1-(2-2*t)**3/2
  const [u,w]=path(k)
  cx=from.x+dx*u;cz=from.z+dz*u
  cy=mix(from.y,ground(goal.x,goal.z),k)
  zoom=zoomGoal=75/(w*(1+lift*Math.sin(Math.PI*k)))
  if(elevation!==goal.elevation||angle!==goal.angle){
   elevation=mix(from.elevation,goal.elevation,k);angle=mix(from.angle,goal.angle,k)
   if(!overhead)mapBuffer=null
  }
  draw(true)
  trip.frame=requestAnimationFrame(step)
 }
 trip.frame=requestAnimationFrame(step)
}
// Only vacant spaces are tinted, so occupied ones read as plain asphalt.
function padMaterial(i){
 const c=selected===100+i?0xffc029:slots[i].free?slots[i].access?0x2f74c4:0x2f9e74:0x535e64
 return materials[c]??=new T.MeshStandardMaterial({color:c})
}
// Says on the map itself that the parked cars are not live data.
const bayNote=document.createElement('div')
bayNote.id='bayNote';bayNote.hidden=true
main.append(bayNote)
function update(){
 bayStale=true
 $('#time').textContent=new Date().toLocaleTimeString('ko-KR')+' 갱신'
 slots.forEach(({car,free,pad},i)=>{
 car.forEach(o=>o.visible=!free)
 materials[0xffc029]??=new T.MeshStandardMaterial({color:0xffc029})
 pad.scale.y=selected===100+i?.06:.0025
 pad.material=padMaterial(i)
 })
 window.refreshCars?.()
 $('nav').innerHTML=['전체 지도','학식당','주차장','정류장'].map((n,i)=>'<button class="'+(mode===i?'chosen':'')+'" onclick="mode='+i+';focusSite(-1)">'+n+'</button>').join('')+
 '<button id="viewMode" aria-pressed="'+overhead+'">'+(overhead?'3D 보기':aerialLoaded||aerial?'위성지도':'평면도')+'</button>'
 $('#viewMode').onclick=()=>{landMap();stopMapMotion();mapBuffer=null;overhead=!overhead;update()}
 $('#photo').textContent=aerial?'모형으로 보기':'위성사진 보기'
 labelStops()
 let html=mode===3?stopCards():''
 ids.forEach((id,i)=>{
 let food=i<diners.length,lot=slots.filter(o=>o.zone===id),free=lot.filter(v=>v.free&&!v.access).length,access=lot.filter(v=>v.access)
 let percent=food?Math.round(counts[i]/capacity[i]*100):free/Math.max(1,lot.length-access.length)*100
 let label=food?(percent>=75?'혼잡':percent>=50?'보통':'여유'):free+'면 가능'
 let color=food&&percent>=75?'#d25130':food&&percent>=50?'#ad6c09':'#00836a'
 const title=n=>n+'　<i style="color:'+color+'">'+label+'</i>'
 // Shorter names on the map, where seventeen car parks have to fit.
 pins[i].innerHTML=food?title(sites[id]):title(sites[id].replace(/ 주차장$/,'').replace('종합체육관','체육관').replace('중앙도서관','도서관').replace(/(사회)?(융합)?대학(?= )/,'대')).replace('면 가능','면')
 if(mode&&mode!==(food?1:2))return
 if(mode===0&&i===diners.length)html+=stopCards()
 if(i===0||i===diners.length)html+='<h2>'+(food?'학생식당 혼잡도':'주차 가능 구역 · 예시')+'</h2>'+(food?'':aiCard())
 html+='<button class="card '+(selected===id?'chosen':'')+'" onclick="focusSite('+id+')"><div class="row"><b>'+title(sites[id])+'</b> 〉</div><div class="bar"><div style="width:'+percent+'%;background:'+color+'"></div></div><small>'+(food?(dinerFloor[id]?dinerFloor[id]+' · ':'')+counts[i]+' / '+capacity[i]+'명 · 이용률 '+percent+'%':(id===sportsLotId?'체육과학대학 앞 · ':'')+'추정 '+lot.length+'면 중 '+free+'면 비어 있음')+'</small></button>'
 })
 if(mode===1)html+='<h2>카페·편의점 · 위치만 표시</h2>'+shops.map(c=>'<button class="card '+(selected===c.site?'chosen':'')+'" onclick="focusSite('+c.site+')"><div class="row"><b>'+c.name+'</b> 〉</div><small>'+sites[c.site]+' '+c.floor+'</small></button>').join('')
 if(overhead&&mode===0)pins.forEach((el,i)=>el.textContent=sites[ids[i]])
 $('#cards').innerHTML=html
 let zone=selected>=100?slots[selected-100].zone:siteOf(selected)
 let details=zone<0?'지도에서 시설을 선택하면 확대됩니다.':sites[zone]+'　<button onclick="focusSite(-1)">전체 보기</button>'
 if(zone===boothId)details+='<p>흡연부스의 위치와 외형은 추정입니다.</p>'
 if(zone===sportsLotId)details+='<p>체육과학대학 앞 · 추정 '+lotNumber+'면</p>'
 if(zone>=0&&zone<12)details+="<p>모형 "+floors[zone]+"층 · 외관 사진 기반 추정</p>"
 details+=stopDetail(selected)
 if(dinerFloor[zone])details+='<p>학생식당 · '+dinerFloor[zone]+'</p>'
 for(const c of shops)if(c.site===zone)details+='<p>'+c.name+' · '+c.floor+'</p>'
 const lot=slots.filter(o=>o.zone===zone),vacant=lot.filter(o=>o.free&&!o.access).length,access=lot.filter(o=>o.access),accessFree=access.filter(o=>o.free).length
 bayNote.hidden=!lot.length
 bayNote.textContent='자동차는 임의 배치 · 주차 '+lot.filter(o=>!o.free).length+'대 · 일반 빈자리 '+vacant+'칸'+(access.length?' · 장애인 '+accessFree+'/'+access.length+'칸':'')
 if(parkingZones.includes(zone)){
 if(zone===aiZone)details+=aiPanel()
 details+='<p>자동차가 있는 칸은 주차 중, 초록색 칸은 일반 빈자리'+(access.length?', 파란색 칸은 장애인주차구역 빈자리(전체 '+access.length+'칸 중 '+accessFree+'칸)':'')+'입니다. 자동차는 임의로 놓은 것이고 실제 주차 현황이 아닙니다.</p><div id="spaces">'
 slots.forEach((o,i)=>{if(o.zone===zone)details+='<button class="'+(o.source?'ai ':'')+(o.free?'free ':'')+(o.access?'access ':'')+(selected===100+i?'chosen':'')+'" onclick="focusSite('+(100+i)+')">'+(o.access?'♿ ':'')+o.name+'</button>'})
 details+='</div>'
 if(selected>=100){let o=slots[selected-100];details+='<p>'+o.name+(o.access?' · 장애인주차구역':'')+' · '+(o.free?'주차 가능':'사용 중')+' · '+(o.source||'모의 데이터')+'</p>'}
 }
 if(typeof builders!=='undefined'&&builders[zone])details+='<button onclick="enterInside('+zone+')">건물 안 둘러보기 ('+Object.keys(builders[zone]).join(', ')+')</button>'
 $('#detail').innerHTML=details;draw()
 dirty=true
}

// Use the visible camera for both clicks and hover, even while the padded
// canvas is translated or scaled. No WebGL render is needed to show a name.
const mapRay=new T.Raycaster(),mapHits=[]
let pickReady=false
function pickMap(x,y,rect){
 // Before the first WebGL frame nothing has placed the click targets yet.
 if(!pickReady){pickReady=true;scene.updateMatrixWorld()}
 mapRay.setFromCamera({x:2*(x-rect.left)/rect.width-1,y:1-2*(y-rect.top)/rect.height},camera)
 mapHits.length=0
 mapRay.intersectObjects(targets,false,mapHits)
 return mapHits.find(hit=>hit.object.visible)?.object.userData.id
}
const hoverLabel=document.createElement('div')
hoverLabel.id='mapName'
hoverLabel.hidden=true
main.append(hoverLabel)
let hoverPoint=null,hoverFrame=0
function clearMapName(){
 hoverLabel.hidden=true
 hoverPoint=null
}
function showMapName(){
 hoverFrame=0
 if(!hoverPoint||walking||mapDrag||mapFrame||flight)return
 const {x,y,stop}=hoverPoint,rect=main.getBoundingClientRect()
 const id=stop||pickMap(x,y,rect)
 if(id==null){hoverLabel.hidden=true;return}
 const name=id>=100?sites[slots[id-100].zone]+' · '+slots[id-100].name:sites[siteOf(id)]
 if(hoverLabel.textContent!==name)hoverLabel.textContent=name
 hoverLabel.hidden=false
 const left=x-rect.left,top=y-rect.top,w=hoverLabel.offsetWidth,h=hoverLabel.offsetHeight
 const dx=left+w+22>rect.width?left-w-14:left+14
 const dy=top+h+22>rect.height?top-h-14:top+14
 hoverLabel.style.transform='translate('+Math.max(5,dx)+'px,'+Math.max(5,dy)+'px)'
}
main.addEventListener('pointermove',e=>{
 const stop=busStops.find(s=>s.el.contains(e.target))?.id
 if(walking||e.buttons||e.pointerType==='touch'||(e.target!==canvas&&!stop))return clearMapName()
 hoverPoint={x:e.clientX,y:e.clientY,stop}
 if(!hoverFrame&&!mapFrame)hoverFrame=requestAnimationFrame(showMapName)
})
main.addEventListener('pointerleave',clearMapName)
main.addEventListener('pointerdown',clearMapName)
window.addEventListener('blur',clearMapName)

// Accumulate input in CSS pixels and consume it at most once per display frame.
let mapDrag=null,mapFrame=0,lastMapTime=0,settleTimer=0
let panX=0,panY=0,zoomGoal=zoom,anchorX=0,anchorY=0
function stopMapMotion(){
 clearMapName()
 cancelAnimationFrame(flight?.frame)
 flight=null
 cancelAnimationFrame(mapFrame)
 clearTimeout(settleTimer)
 mapFrame=lastMapTime=panX=panY=0
 mapDrag=null
 zoomGoal=zoom
}
function scheduleMapFrame(){
 hoverLabel.hidden=true
 clearTimeout(settleTimer)
 if(!mapFrame)mapFrame=requestAnimationFrame(moveMap)
}
function shiftMap(dx,dy){
 const a=overhead?0:angle,c=Math.cos(a),s=Math.sin(a)
 const back=dy*(overhead?1:Math.hypot(70,elevation)/elevation)
 cx=T.MathUtils.clamp(cx-dx*c-back*s,-36,36)
 cz=T.MathUtils.clamp(cz+dx*s-back*c,-36,36)
}
function moveMap(time){
 mapFrame=0
 if(walking)return
 const dt=lastMapTime?Math.min(50,time-lastMapTime):16
 lastMapTime=time
 const scale=Math.max(75/main.clientWidth,70/main.clientHeight)
 const oldZoom=zoom
 const remaining=Math.log(zoomGoal/zoom)
 zoom=Math.abs(remaining)<.0003?zoomGoal:zoom*Math.exp(remaining*(1-Math.exp(-dt/65)))
 // A point under the cursor stays there as the scale changes.
 const offset=scale*(1/zoom-1/oldZoom)
 const fraction=Math.hypot(panX,panY)<.2?1:1-Math.exp(-dt/18)
 const x=panX*fraction,y=panY*fraction
 panX-=x;panY-=y
 shiftMap(x*scale/zoom+anchorX*offset,y*scale/zoom+anchorY*offset)
 draw(!mapDrag?.rotate)
 if(panX||panY||zoom!==zoomGoal)scheduleMapFrame()
 else{
  lastMapTime=0
  if(hoverPoint&&!hoverFrame)hoverFrame=requestAnimationFrame(showMapName)
  if(canvas.style.transform)settleTimer=setTimeout(()=>{if(!walking)draw()},100)
 }
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(walking||mapDrag||!e.isPrimary||!(e.button===0||e.button===2))return
 const rotate=!overhead&&(e.button===2||e.shiftKey||e.pointerType==='touch')
 if(flight){stopMapMotion();scheduleMapFrame()}
 canvas.setPointerCapture(e.pointerId)
 mapDrag={id:e.pointerId,x:e.clientX,y:e.clientY,rotate,moved:false}
}
function trackMapPointer(e){
 const d=mapDrag
 if(!d||d.id!==e.pointerId)return
 const dx=e.clientX-d.x,dy=e.clientY-d.y
 if(!d.moved&&Math.hypot(dx,dy)<3)return
 if(!dx&&!dy)return
 d.moved=true
 d.x=e.clientX;d.y=e.clientY
 if(d.rotate){
  elevation=T.MathUtils.clamp(elevation+dy*.52,22,260)
  angle-=dx*.009
  mapBuffer=null
 }else{
  panX+=dx;panY+=dy
 }
 scheduleMapFrame()
}
canvas.onpointermove=trackMapPointer
canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(mapDrag?.id===e.pointerId)mapDrag=null
}
canvas.onpointerup=e=>{
 if(mapDrag?.id!==e.pointerId)return
 trackMapPointer(e)
 const {x,y,moved}=mapDrag
 mapDrag=null
 if(e.button!==0||moved)return
 const id=pickMap(x,y,main.getBoundingClientRect())
 if(id!=null)focusSite(id)
}
function scaleView(k,x=0,y=0){
 if(walking)return
 if(flight)stopMapMotion()
 if((k-1)*(zoomGoal-zoom)<0)zoomGoal=zoom
 zoomGoal=T.MathUtils.clamp(zoomGoal*k,.65,overhead&&aerial?14:24)
 anchorX=x;anchorY=y
 scheduleMapFrame()
}
canvas.onwheel=e=>{
 if(walking)return
 e.preventDefault()
 if(!e.deltaY)return
 const rect=main.getBoundingClientRect()
 const unit=e.deltaMode===1?16:e.deltaMode===2?rect.height:1
 const delta=T.MathUtils.clamp(e.deltaY*unit,-180,180)
 scaleView(Math.exp(-delta*.0015),e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2)
}
document.querySelectorAll('#zoom button').forEach((b,i)=>b.onclick=()=>i?scaleView(i===1?1.25:.8):focusSite(-1))
window.onresize=()=>{clearMapName();draw()}
update()
setInterval(()=>{
 counts.forEach((n,i)=>counts[i]=Math.max(0,Math.min(capacity[i],n+Math.floor(Math.random()*11)-5)))
 driftStops()
 // Only the bays without a measured value change at random.
 let o=slots[Math.floor(Math.random()*slots.length)];if(!o.source)o.free=!o.free
 update()
},15000)



