// Going in and out of buildings and between their floors (see inside.js).
let here=null
function insideClear(x,z){
 x*=10;z*=10
 if(!insideRooms.some(([,a,b,c,d])=>x>a-.3&&x<b+.3&&z>c-.3&&z<d+.3))return false
 return !insideWalls.some(([a,b,c,d])=>x>a-.24&&x<b+.24&&z>c-.24&&z<d+.24)
}
const insideLevel=(x,z)=>here?.level?here.level(x*10,z*10)/10:0
function insideRadar(){
 const h=here,[x0,x1,z0]=h.frame,s=340/(x1-x0),x=eyes.position.x*10,z=eyes.position.z*10
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(h.plan,0,0)
 ctx.save();ctx.translate((x-x0)*s,(z-z0)*s);ctx.rotate(-yaw);ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(9,10);ctx.lineTo(0,6);ctx.lineTo(-9,10);ctx.closePath()
 ctx.fillStyle='#0065fa';ctx.strokeStyle='white';ctx.lineWidth=2.5;ctx.stroke();ctx.fill();ctx.restore()
 const name=(h.rooms.findLast(([,a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d)??['로비'])[0]
 $('#near').textContent=name==='학생식당'&&h.diner!==undefined?'학생식당 '+counts[h.diner]+' / '+capacity[h.diner]+'석 (모의)':h.name+' '+h.floor+' · '+name
}
const doorButton=document.createElement('button'),insideNote=document.createElement('div'),liftBar=document.createElement('div')
doorButton.id='doorway';doorButton.hidden=true
insideNote.id='insideNote';liftBar.id='lift'
$('#walkUI').append(doorButton,insideNote,liftBar)
// The practice range is one of the small extra buildings, so give it a glass door
// on the side away from the fairway.
{
 const {p:[x,z],u,angle}=extras[0],n=new T.Vector3(Math.cos(angle),0,-Math.sin(angle))
 if((points[12][0]-x)*n.x+(points[12][1]-z)*n.z>0)n.negate()
 const door=new T.Vector3(x+n.x*(u/2+.02),0,z+n.z*(u/2+.02));door.y=floorAt(x+n.x*(u/2+.3),z+n.z*(u/2+.3))+.24
 doors[12]={door,normal:n,apronEnd:.4}
 const leaf=new T.Mesh(cube,new T.MeshStandardMaterial({color:0x31464a,roughness:.25,metalness:.3}))
 leaf.scale.set(.36,.3,.03);leaf.position.copy(door);leaf.position.y-=.08;leaf.rotation.y=Math.atan2(n.x,n.z);scene.add(leaf)
}
const enterable=Object.keys(builders).map(Number),siteName=id=>sites[id].replace(/ ?\(.*/,'')
const entryFloor=id=>Object.keys(builders[id]).find(f=>builders[id][f].info.exit)
// Further entrances (sideDoors): also any door mesh with
// userData.entry=[building, floor, spot]. Leaving returns to the door used.
let cameBy=null
scene.updateMatrixWorld(true)
scene.traverse(o=>{
 if(!o.userData.entry)return
 const door=o.getWorldPosition(new T.Vector3()),normal=new T.Vector3(0,0,1).transformDirection(o.matrixWorld).setY(0).normalize()
 door.y=floorAt(door.x+normal.x*.4,door.z+normal.z*.4)+.24
 const [id,floor,spot]=o.userData.entry
 sideDoors.push({id,floor,spot,door,normal})
})
// Building whose door is in reach: the current one on its entry floor, else -1.
let sideWay=null
const sideFloor=d=>d.floor??entryFloor(d.id),sideOf=h=>cameBy?.raised&&cameBy.id===h.id&&sideFloor(cameBy)===h.floor?cameBy:sideDoors.find(d=>d.id===h.id&&sideFloor(d)===h.floor)
function doorway(){
 if(!walking||driving||touring)return -1
 const p=eyes.position
 const at=v=>v&&Math.hypot(p.x-v[0]/10,p.z-v[1]/10)<.32,by=d=>Math.hypot(p.x-d.door.x,p.z-d.door.z)
 // A building may have a second way in (sideDoors), leading to its own spot.
 sideWay=null
 if(indoors){if(at(here.exit)){if(cameBy?.raised)cameBy=null;return here.id}if(!at(here.sideExit))return -1;sideWay=sideOf(here);return here.id}
 const near=sideDoors.filter(d=>by(d)<(d.floor?.6:1.1)&&by(d)<by(doors[d.id])&&(!d.name||Math.abs(p.y+.075-d.door.y)<.28)).sort((a,b)=>by(a)-by(b))[0];if(near){sideWay=near;return near.id}
 return enterable.find(i=>by(doors[i])<1.1)??-1
}
function showDoorway(){
 const id=doorway();doorButton.hidden=id<0
 if(id>=0)doorButton.textContent=(indoors?'밖으로 나가기':(sideWay?.name??siteName(id))+(sideWay?.id===9?' 왼쪽 입구로':id===9?' 오른쪽 입구로':' 안으로')+' 들어가기')+(document.body.classList.contains('touch')||matchMedia('(pointer:coarse)').matches?'':' (F)')
}
function enterInside(id=11,spot='lobby',floor=entryFloor(id)){
 if(!walking)setWalking(true)
 if(driving)toggleDrive(false)
 stopTour();resetMotion();keys.clear()
 const key=id+':'+floor
 if(!halls[key])builders[id][floor]()
 for(const k in halls)halls[k].group.visible=k===key
 here=halls[key];indoors=key;insideWalls=here.walls;insideRooms=here.rooms
 document.body.classList.add('indoors')
 const [x,z,turn]=here.start[spot]??here.start.lobby
 eyes.position.set(x/10,insideLevel(x/10,z/10)+.165,z/10);yaw=turn;pitch=-.03
 insideView.color.set(night?0x1b2638:0xffffff)
 spawn.value='in'+id;$('#compare').hidden=$('#reference').hidden=true
 if(cameBy?.id!==id)cameBy=null
 insideNote.textContent=here.basis+(here.diner===undefined?'':' · 좌석 현황은 모의 데이터')
 const choice=(text,go,now)=>{const b=document.createElement('button');b.textContent=text;b.onclick=go;b.setAttribute('aria-pressed',String(!!now));return b}
 const floors=Object.keys(builders[id])
 liftBar.replaceChildren(...(floors.length>1?floors:[]).map(f=>choice(f,()=>enterInside(id,'lobby',f),f===floor)))
 if(!here.exit)liftBar.append(choice('밖으로',()=>stepOut(id)))
 showDoorway();dirty=true
}
// Called by arrive() and setWalking(false) before they place the visitor.
function leaveInside(){
 indoors=0;here=null;document.body.classList.remove('indoors');applyWeather();dirty=true
}
function passDoorway(){
 const id=doorway();if(id<0)return
 if(indoors)return stepOut(id,sideWay)
 const side=sideWay
 const floor=side?sideFloor(side):entryFloor(id),{sideExit}=builders[id][floor].info
 enterInside(id,side&&sideExit?'side':'lobby',floor);if(!sideExit||side?.raised)cameBy=side
}
function stepOut(id,way){
 // A floor reached only by its own side door leads back out there.
 if(!way&&!cameBy&&here&&!here.exit&&here.sideExit)way=sideOf(here)
 arrive(id)
 // Step out right in front of the door rather than at the viewing distance.
 const {door,normal,raised}=way||cameBy||doors[id],p=eyes.position
 cameBy=null
 // A door on an upper level of the open stairs, above other floors.
 if(raised){const x=door.x+normal.x*.14,z=door.z+normal.z*.14,y=door.y-.24;p.set(x,y+.165,z);Object.assign(footing,{x,z,y})}
 else for(let d=.4;d<1.3;d+=.05){
  const x=door.x+normal.x*d,z=door.z+normal.z*d,y=floorAt(x,z)
  if(clearAt(x,z)&&Math.abs(y-door.y+.24)<.4){p.set(x,y+.165,z);break}
 }
 yaw=Math.atan2(-normal.x,-normal.z);pitch=-.03;dirty=true;showDoorway()
}
doorButton.onclick=()=>{passDoorway();doorButton.blur()}
window.addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat&&walking)passDoorway()})
{
 const group=document.createElement('optgroup');group.label='건물 안'
 for(const id of [11,...enterable.filter(i=>i!==11)])group.append(new Option(siteName(id)+' 안','in'+id))
 spawn.append(group)
 const go=spawn.onchange
 spawn.onchange=()=>{if(spawn.value.startsWith('in')){enterInside(+spawn.value.slice(2));spawn.blur()}else go()}
 // ?view=inside… shortcuts, or ?in=building number&floor=5층.
 const ask=new URLSearchParams(location.search),spot={inside:[11],cafeteria:[11,'food'],mega:[11,'mega'],yongoreum:[5,'food']}[ask.get('view')],id=ask.get('in'),floor=ask.get('floor')
 if(spot)enterInside(...spot)
 else if(builders[id])enterInside(+id,'lobby',builders[id][floor]?floor:undefined)
}
setInterval(()=>{if(walking)showDoorway()},200)
