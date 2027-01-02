const eyes=new T.PerspectiveCamera(65,1,.009,125)
// Outdoors on foot the view spans about 80 degrees across, close to Roadview. A
// fixed 65 degree height gave 97 on wide screens and stretched every road.
// Rooms, the car and upright phones keep the taller view.
const lens=aspect=>indoors||driving?65:T.MathUtils.clamp(2*Math.atan(Math.tan(40*Math.PI/180)/aspect)*180/Math.PI,45,65)
const keys=new Set(),spawn=$('#spawn'),mini=$('#radar canvas'),ctx=mini.getContext('2d')
const sky=new T.Color(0xb7def3),mist=new T.FogExp2(0xd0e6ea,.026)
// "building:floor" while the visitor is in an indoor scene (visit.js), else 0.
let indoors=0
let yaw=0,pitch=0,drag=null,previous=0,step=0,frame,dirty=true
const trees=[],trunks=new T.InstancedMesh(cube,new T.MeshStandardMaterial({color:0x675044}),used)
for(let i=0;i<used;i++){
 const m=new T.Matrix4()
 forest.getMatrixAt(i,m)
 const x=m.elements[12],z=m.elements[14],r=m.elements[0],y=ground(x,z)
 trees.push([x,z])
 trunks.setMatrixAt(i,new T.Matrix4().makeScale(.085,r+.38,.085).setPosition(x,y+(r+.38)/2,z))
 forest.setMatrixAt(i,m.setPosition(x,y+r*1.45+.31,z))
}
forest.instanceMatrix.needsUpdate=true
forest.computeBoundingSphere()
scene.add(trunks)
scene.updateMatrixWorld(true)
const walls=targets.filter(o=>o.geometry===cube&&!o.userData.walkable&&o.scale.y>.08&&o.userData.id!==14&&!o.userData.raised&&!parkingZones.includes(o.userData.id))
 // A sloping stair side blocks only its level run, not its longer slanted length.
 .map(o=>o.userData.run?{visible:true,position:o.position,rotation:{y:o.rotation.y},scale:{x:o.scale.x,z:o.userData.run},userData:o.userData}:o)
const surfaces=scene.children.filter(o=>o.isMesh&&!o.userData.decorative&&!o.userData.curb&&!o.isInstancedMesh&&o.geometry!==cube&&o!==land)
surfaces.push(...targets.filter(o=>o.userData.walkable||[13,41,12].includes(o.userData.id)||o.geometry===cube&&[15,16,sportsLotId,14].includes(o.userData.id)))
// Highest face below y 18 at x,z over a growing list of fixed meshes, or -Infinity.
// Their triangles are sorted into squares of .25; casting a ray at every mesh
// for each height took most of the start-up.
function topFinder(list){
 const squares=new Map(),q=[0,0,0].map(()=>new T.Vector3());let done=0
 return (x,z)=>{
  for(;done<list.length;done++){
   const {geometry,matrixWorld,material}=list[done],v=geometry.attributes.position,ix=geometry.index,n=ix?ix.count:v.count
   for(let j=0;j+2<n;j+=3){
    for(let k=0;k<3;k++)q[k].fromBufferAttribute(v,ix?ix.getX(j+k):j+k).applyMatrix4(matrixWorld)
    const [a,b,c]=q,ax=b.x-a.x,az=b.z-a.z,bx=c.x-a.x,bz=c.z-a.z,area=ax*bz-bx*az
    // Seen from above, a front face has a negative area.
    if(!area||material.side!==T.DoubleSide&&area<0===(material.side===T.BackSide))continue
    const t=[a.x,a.y,a.z,ax/area,az/area,bx/area,bz/area,b.y-a.y,c.y-a.y]
    const a0=Math.floor(Math.min(a.x,b.x,c.x)*4),a1=Math.floor(Math.max(a.x,b.x,c.x)*4),b0=Math.floor(Math.min(a.z,b.z,c.z)*4),b1=Math.floor(Math.max(a.z,b.z,c.z)*4)
    for(let u=a0;u<=a1;u++)for(let w=b0;w<=b1;w++){
     const key=u*8192+w,cellList=squares.get(key)
     if(cellList)cellList.push(t);else squares.set(key,[t])
    }
   }
  }
  let top=-Infinity
  for(const t of squares.get(Math.floor(x*4)*8192+Math.floor(z*4))||[]){
   const px=x-t[0],pz=z-t[2],u=px*t[6]-t[5]*pz,w=t[3]*pz-px*t[4]
   if(u>=0&&w>=0&&u+w<=1){const y=t[1]+u*t[7]+w*t[8];if(y>top&&y<18)top=y}
  }
  return top
 }
}
const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0)),surfaceTop=topFinder(surfaces)
function floorAt(x,z){
 if(indoors)return insideLevel(x,z)
 const walkY=surfaceTop(x,z)
 if(walkY>-Infinity&&window.onEntryStair&&onEntryStair(x,z))return walkY
 return Math.max(ground(x,z),walkY,-20)
}
function clearAt(x,z){
 if(indoors)return insideClear(x,z)
 if(window.preventDoorOverlap&&preventDoorOverlap(x,z))return false
 if(Math.max(Math.abs(x),Math.abs(z))>35.5)return false
 for(const o of walls){
  if(!o.visible)continue
  let dx=x-o.position.x,dz=z-o.position.z,c=Math.cos(o.rotation.y),s=Math.sin(o.rotation.y)
  if(Math.abs(dx*c-dz*s)<o.scale.x/2+.045&&Math.abs(dx*s+dz*c)<o.scale.z/2+.045)return false
 }
 return !trees.some(([a,b])=>Math.abs(a-x)<.09&&Math.abs(b-z)<.09)
}
const choices=[22,11,13,0,1,2,3,4,5,6,7,8,9,10,12,14,...parkingZones,17,futsalId,basketId,boothId,stairsId,hillStairsId]
spawn.innerHTML=choices.map(i=>'<option value="'+i+'">'+sites[i]+' 근처</option>').join('')
const tourButton=$('#tour')
let touring=false,travelled=0
function stopTour(){
 touring=false;dirty=true
 tourButton.textContent='인성관까지 걷기'
}
function arrive(i){
 if(indoors)leaveInside()
 stopTour()
 tourButton.hidden=i!==22
 resetMotion()
 if(i===22){
  const [x,z]=gate
  eyes.position.set(x,floorAt(x,z)+.165,z)
  yaw=2.13;pitch=-.025;dirty=true;spawn.value=i
  $('#compare').hidden=true;$('#reference').hidden=true
  return
 }
 if(window.entryView && entryView(i))return
 let [x,z]=points[i]
 // Stand inside the play areas, away from the steep roadside embankments.
 const outdoor={
  12:[5.4,0,.66],13:[0,7.9,.31],14:[0,1.9,theatre.stage],
  [lowerLotId]:[0,1.13,0],[futsalId]:[.55,1.32,.30],[basketId]:[.30,.91,.30],
  [boothId]:[.42,.46,0],[stairsId]:[.78,0,0],[hillStairsId]:[hillRun/2+.55,0,northSites[hillStairsId][5]],
  [sportsLotId]:[-.84,3.85,lotAngle],15:[0,2.32,.39],16:[0,1.19,-.49],17:[1.02,-7.72,.68]
 }
 const [a,b,r]=outdoor[i]||[0,0,0]
 let sx=x+a*Math.cos(r)+b*Math.sin(r),sz=z+b*Math.cos(r)-a*Math.sin(r)
 if(!outdoor[i]||!clearAt(sx,sz)){
  const spot=paths.filter(p=>clearAt(p.x,p.z)).reduce((a,b)=>Math.hypot(b.x-x,b.z-z)<Math.hypot(a.x-x,a.z-z)?b:a)
  sx=spot.x;sz=spot.z
 }
 eyes.position.set(sx,floorAt(sx,sz)+.165,sz)
 yaw=Math.atan2(sx-x,sz-z)
 pitch=-.035;dirty=true;spawn.value=i;keys.clear()
}
spawn.onchange=()=>{arrive(+spawn.value);if(driving)park();spawn.blur()}
function radar(){
 if(indoors)return insideRadar()
 ctx.fillStyle='#d9e7cf';ctx.fillRect(0,0,340,340)
 ctx.save();ctx.translate(170,170);ctx.scale(4.6,4.6)
 ctx.fillStyle='#84958e'
 for(let p of paths)ctx.fillRect(p.x-.48,p.z-.48,.96,.96)
 if(window.pathRadar)pathRadar(ctx)
 ctx.fillStyle='#66a580';ctx.beginPath();ctx.ellipse(...points[13],4.7,8.9,-.31,0,Math.PI*2);ctx.fill()
 ctx.fillStyle='#fff'
 for(const {wall,angle,u,v} of wings){
  ctx.save();ctx.translate(wall.position.x,wall.position.z);ctx.rotate(-angle)
  ctx.fillRect(-u/2,-v/2,u,v);ctx.restore()
 }
 for(const i of [12,14,...parkingZones,17,futsalId,basketId]){
  const [x,z,,w,d,r=0]=i===sportsLotId?lotBounds:i===15?upperLotBounds:northSites[i]||pads[i]
  ctx.save();ctx.translate(x,z);ctx.rotate(-r)
  ctx.fillStyle=parkingZones.includes(i)?'#128873':'#70aa80'
  ctx.fillRect(-w,-d,w*2,d*2);ctx.restore()
 }
 if(!driving&&spawn.value==='22'){
  ctx.beginPath()
  walkSamples.forEach(({x,z},j)=>j?ctx.lineTo(x,z):ctx.moveTo(x,z))
  ctx.strokeStyle='#006762';ctx.lineWidth=.94;ctx.stroke()
 }
 const {x,z}=driving?car.position:eyes.position
 ctx.translate(x,z);ctx.rotate(-yaw);ctx.beginPath();ctx.moveTo(0,-3.6);ctx.lineTo(2.3,2.5);ctx.lineTo(0,1.5);ctx.lineTo(-2.3,2.5);ctx.closePath()
 ctx.fillStyle='#0065fa';ctx.strokeStyle='white';ctx.lineWidth=.65;ctx.stroke();ctx.fill();ctx.restore()
 const closest=choices.reduce((a,b)=>Math.hypot(points[a][0]-x,points[a][1]-z)<Math.hypot(points[b][0]-x,points[b][1]-z)?a:b)
 $('#near').textContent=touring?'인성관까지 약 '+Math.ceil((walkLength-travelled)*10)+'m':sites[closest]+' 인근'
}
function renderWalk(){
 const w=main.clientWidth,h=main.clientHeight
 sizeCanvas(w,h)
 eyes.aspect=w/h;eyes.fov=lens(eyes.aspect);eyes.updateProjectionMatrix()
 if(driving)chase()
 else eyes.rotation.set(pitch,yaw,0,'YXZ')
 if(!indoors){
  if(night||wetRoad)shine()
  if(window.updateDetails)updateDetails()
 }
 present(eyes);radar();dirty=false
}
const stick=$('#stick'),knob=$('#stick i'),sprint=$('#sprint')
let axisX=0,axisY=0,stickId=null,run=false,air=0,vertical=0,baseY=0
function resetStick(){
 stickId=null;axisX=axisY=0;knob.style.transform='';dirty=true
}
function resetMotion(){
 resetStick();run=false;sprint.setAttribute('aria-pressed','false')
 air=vertical=0;drag=null
}
function steer(e){
 if(e.pointerId!==stickId)return
 const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
 const limit=b.width*.34,n=Math.hypot(x,y),scale=Math.max(limit,n)
 axisX=n<6?0:x/scale;axisY=n<6?0:-y/scale
 knob.style.transform='translate('+axisX*limit+'px,'+(-axisY*limit)+'px)'
 e.preventDefault()
}
stick.onpointerdown=e=>{
 if(stickId!==null)return
 stickId=e.pointerId;stick.setPointerCapture(stickId);steer(e)
}
stick.onpointermove=steer
for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,e=>{if(e.pointerId===stickId)resetStick()})
sprint.onclick=()=>{run=!run;sprint.setAttribute('aria-pressed',String(run));sprint.blur()}
function jump(){
 if(walking&&!driving&&air===0&&vertical===0){baseY=eyes.position.y;vertical=.48}
}
$('#jump').onpointerdown=e=>{e.preventDefault();jump()}
window.addEventListener('blur',resetMotion)
document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();resetMotion()}})
function loop(now){
 if(!walking)return
 const dt=Math.max(0,Math.min(driving?.08:.4,(now-previous)/1000));previous=now
 const hit=(a,b)=>Number(keys.has(a)||keys.has(b))
 let f=hit('KeyW','ArrowUp')-hit('KeyS','ArrowDown'),r=hit('KeyD','ArrowRight')-hit('KeyA','ArrowLeft')
 if(touring&&(driving||f||r||(keys.has('KeyQ')||keys.has('KeyE'))||axisX||axisY||drag||vertical))stopTour()
 if(touring)advanceTour(dt)
 else if(driving)ride(dt,f,r)
 else {
  // Shooter controls: A/D sidestep and the mouse turns. The side arrows and
  // Q/E still turn the view, for people without a mouse.
  const key=c=>Number(keys.has(c)),turn=Math.sign(key('KeyQ')+key('ArrowLeft')-key('KeyE')-key('ArrowRight'))*1.9-edgeTurn
  if(turn){yaw+=turn*dt;dirty=true}
  f+=axisY;r=key('KeyD')-key('KeyA')+axisX
  if(f||r){
   // One scene unit is 10 m. Substep collision checks on slow frames.
   const distance=dt*((run||hit('ShiftLeft','ShiftRight'))?.86:.28)
   const count=Math.max(1,Math.ceil(distance/.034))
   const d=distance/(count*Math.max(1,Math.hypot(f,r)))
   const p=eyes.position,dx=d*(r*Math.cos(yaw)-f*Math.sin(yaw)),dz=d*(-r*Math.sin(yaw)-f*Math.cos(yaw))
   for(let j=0;j<count;j++){
    takeStep(p,p.x+dx,p.z)
    takeStep(p,p.x,p.z+dz)
   }
   step+=distance*50
   baseY=mix(p.y-air,(indoors?floorAt(p.x,p.z):feetAt(p.x,p.z))+.165+.0018*Math.sin(step),1-Math.exp(-dt*24))
   p.y=baseY+air
   dirty=true
  }
 }
 if(!driving&&(air>0||vertical)){
  const t=Math.min(dt,.15)
  air=Math.max(0,air+vertical*t-.49*t*t)
  vertical=air?vertical-.98*t:0
  eyes.position.y=baseY+air;dirty=true
 }
 if(dirty)renderWalk()
 frame=requestAnimationFrame(loop)
}
function setWalking(on){
 stopTour()
 resetMotion()
 cancelAnimationFrame(frame)
 if(!on){toggleDrive(false);if(indoors)leaveInside()}
 landMap()
 stopMapMotion()
 canvas.style.transform=''
 mapBuffer=null
 walking=on;keys.clear();drag=null;edgeTurn=0
 if(!on)freeMouse()
 document.body.classList.toggle('walking',on)
 applyWeather()
 renderer.shadowMap.needsUpdate=true
 if(on){
  window.scrollTo(0,0)
  arrive(selected<0?(new URLSearchParams(location.search).get('view')==='gate'?22:11):selected>=100?slots[selected-100].zone:selected!==siteOf(selected)?selected===41?17:choices.reduce((a,b)=>Math.hypot(points[a][0]-cx,points[a][1]-cz)<Math.hypot(points[b][0]-cx,points[b][1]-cz)?a:b):selected)
  previous=performance.now();loop(previous)
 }else{cancelAnimationFrame(frame);draw()}
}
$('#enter').onclick=()=>setWalking(true)
$('#exit').onclick=()=>setWalking(false)
window.addEventListener('keydown',e=>{
 if(!walking)return
 if(e.code==='Space'&&e.target!==spawn&&!driving){e.preventDefault();if(!e.repeat)jump();return}
 // The first Esc only gives the cursor back (the browser ends the lock itself).
 if(e.code==='Escape'){if(mouseLocked())freeMouse();else if(performance.now()-freedAt>400)setWalking(false);return}
 if(e.target===spawn&&e.code.startsWith("Arrow"))return
 if(/^(Key[WASDQE]|Arrow|Shift)/.test(e.code)){keys.add(e.code);e.preventDefault()}
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>{keys.clear();drag=null})
for(let b of document.querySelectorAll('#pad button')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);e.preventDefault()}
 b.onlostpointercapture=()=>keys.delete(b.dataset.key)
}

// Mouse look: a click hides the cursor and every movement turns the view.
// Before that click, a cursor resting at the left or right end keeps turning.
let edgeTurn=0,freedAt=-1e4
const mouseLocked=()=>document.pointerLockElement===canvas
function freeMouse(){if(mouseLocked())document.exitPointerLock()}
function lockMouse(){
 // Refused right after Esc or in some embedded views; dragging still works then.
 try{canvas.requestPointerLock()?.catch?.(()=>{})}catch{}
}
const walkHelp=()=>mouseLocked()?'마우스 시선　·　W·A·S·D 이동　·　Shift 달리기 · Space 점프　·　F 건물 출입　·　Esc 커서 보이기'
 :'화면 클릭 후 마우스로 시선　·　W·A·S·D 이동　·　Shift 달리기 · Space 점프　·　F 건물 출입　·　Esc 지도'
function showHelp(){if(!driving)$('#hint').textContent=walkHelp()}
document.addEventListener('pointerlockchange',()=>{
 drag=null;edgeTurn=0
 if(!mouseLocked())freedAt=performance.now()
 else if(!walking||driving)freeMouse()
 showHelp()
})
document.addEventListener('pointerleave',()=>{edgeTurn=0})
window.addEventListener('blur',()=>{edgeTurn=0})
canvas.tabIndex=0
window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')document.body.classList.add('touch')},true)
canvas.style.outline='none'
function rotateView(dx,dy){
 stopTour()
 yaw-=dx*.006
 pitch=T.MathUtils.clamp(pitch-dy*.005,-1.4,1.4)
 dirty=true
}
canvas.addEventListener('pointerdown',e=>{
 if(!walking)return
 e.stopImmediatePropagation();e.preventDefault()
 if(driving||drag)return
 canvas.focus({preventScroll:true})
 if(mouseLocked())return
 edgeTurn=0
 drag={id:e.pointerId,x:e.clientX,y:e.clientY}
 if(e.pointerType==='mouse'){if(e.button===0)lockMouse();return}
 if(canvas.hasPointerCapture(e.pointerId)===false&&e.isTrusted)canvas.setPointerCapture(e.pointerId)
},true)
window.addEventListener('pointermove',e=>{
 if(!walking||driving)return
 if(mouseLocked()){
  // Windows now and then reports one huge jump while the cursor is locked.
  if(Math.abs(e.movementX)<500&&Math.abs(e.movementY)<500&&(e.movementX||e.movementY))rotateView(e.movementX*.42,e.movementY*.5)
  return
 }
 if(!drag){
  const w=canvas.clientWidth,zone=w*.07,x=e.clientX
  edgeTurn=e.pointerType!=='mouse'||e.target!==canvas||touring?0
   :x>w-zone?Math.min(1,(x-w+zone)/zone*1.3)*1.7:x<zone?-Math.min(1,(zone-x)/zone*1.3)*1.7:0
  return
 }
 if(drag.id!==e.pointerId)return
 if(!e.buttons&&e.pointerType==='mouse'){drag=null;return}
 // A finger pulls the scene along; a held mouse button turns like the free mouse.
 const pull=e.pointerType==='touch'?-1:1
 rotateView(pull*(e.clientX-drag.x),e.clientY-drag.y)
 drag.x=e.clientX;drag.y=e.clientY
},true)
for(const ev of ['pointerup','pointercancel','lostpointercapture']){
 window.addEventListener(ev,e=>{if(drag?.id===e.pointerId)drag=null},true)
}
let padSign=-1
try{if(localStorage.getItem('trackpadDirection')==='1')padSign=1}catch{}
const axisButton=$('#axis')
function showDirection(){
 axisButton.textContent=padSign<0?'패드 반전 켜짐':'패드 반전 꺼짐'
 axisButton.setAttribute('aria-pressed',String(padSign<0))
}
showDirection()
axisButton.onclick=()=>{
 padSign=-padSign;showDirection()
 try{localStorage.setItem('trackpadDirection',String(padSign))}catch{}
 axisButton.blur()
}
canvas.addEventListener('wheel',e=>{
 if(walking){e.preventDefault();e.stopImmediatePropagation();if(!driving){
   const unit=e.deltaMode===1?16:e.deltaMode===2?120:1
   if(Math.abs(e.deltaX)>.1)rotateView(padSign*e.deltaX*unit,0)
   else rotateView(padSign*e.deltaY*unit,0)
  }}
},{capture:true,passive:false})
draw()
