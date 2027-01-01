// Walking test, loaded by ?check=walk. Starts at the main gate, spreads over
// everything a visitor can reach with the real stepping rules, and lists
// stairs, floors and doors that cannot be reached. Takes a minute or two.
;(async()=>{
 const S=.05,N=1421,edge=35.5,note=document.createElement('pre')
 note.style.cssText='position:fixed;inset:10px auto auto 10px;z-index:99;max-width:640px;max-height:90vh;overflow:auto;background:#fff;color:#111;padding:14px;border-radius:8px;font:13px/1.5 monospace;white-space:pre-wrap'
 note.textContent='걷기 검사 중…';document.body.append(note)
 const pause=()=>new Promise(r=>setTimeout(r))
 const move=(x0,z0,y0,x,z)=>{const y=stepLevel(x,z,y0);return stepOK(x0,z0,y0,x,z,y)?y:null}
 // Several levels may share a spot (a deck over a path), so keep a list.
 const seen=new Map(),queue=[],pos=k=>[Math.floor(k/N)*S-edge,k%N*S-edge]
 const visit=(k,y)=>{const l=seen.get(k);if(l?.some(v=>Math.abs(v-y)<.03))return;l?l.push(y):seen.set(k,[y]);queue.push([k,y])}
 const cell=(x,z)=>Math.round((x+edge)/S)*N+Math.round((z+edge)/S)
 {const k=cell(...gate),[x,z]=pos(k);visit(k,floorAt(x,z))}
 // Floor and boxes depend on the spot alone, structures on spot and level.
 const spots=new Map(),half=Math.round
 const spot=(x,z)=>{const k=half((x+edge)/S*2)*3000+half((z+edge)/S*2);let v=spots.get(k);if(!v)spots.set(k,v={box:clearOfBoxes(x,z),floor:0,gap:new Map()}),v.box&&(v.floor=floorAt(x,z));return v}
 const hop=(x,z,y0)=>{
  const v=spot(x,z);if(!v.box)return null
  let y=v.floor>y0+stepUp?v.floor:Math.max(v.floor,topAt(topGrid,x,z,y0+stepUp))
  if(y<y0-.03)y=stepLevel(x,z,y0)
  const q=Math.round(y*500)
  let ok=v.gap.get(q);if(ok===undefined)v.gap.set(q,ok=solidGap(x,z,false,y)>=bodyGap)
  return ok?y:null
 }
 let time=performance.now()
 while(queue.length){
  const [k,y]=queue.pop(),[x,z]=pos(k)
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
   // A half step in between only where a full one fails, as on steep stairs.
   let e=hop(x+a*S,z+b*S,y)
   if(e===null){const h=hop(x+a*S/2,z+b*S/2,y);if(h!==null)e=hop(x+a*S,z+b*S,h)}
   if(e!==null)visit(k+a*N+b,e)
  }
  if(performance.now()-time>400){note.textContent='걷기 검사 중… '+seen.size+'칸';await pause();time=performance.now()}
 }
 const reached=(x,y,z,r=.1,tol=.06)=>{const n=Math.ceil(r/S);for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++)if(seen.get(cell(x+a*S,z+b*S))?.some(v=>Math.abs(v-y)<tol))return true;return false}
 const near=(x,z)=>sites[points.reduce((m,p,i)=>p&&Math.hypot(p[0]-x,p[1]-z)<Math.hypot(points[m][0]-x,points[m][1]-z)?i:m,0)]
 const at=(x,z)=>near(x,z)+' 근처 ('+x.toFixed(2)+', '+z.toFixed(2)+')',report={cells:seen.size,stairs:[],treads:[],doors:[]}
 // 1. Walk every listed flight down and up along its middle.
 const blocker=(x,z,y,from)=>{
  const spot=' @'+[x,y,z].map(v=>v.toFixed(2))+' 발 '+from.toFixed(2)
  if(preventDoorOverlap(x,z))return '문 앞'+spot
  if(!clearOfBoxes(x,z)){const b=boxGrid.get(cellKey(x,z)).find(({x:a,z:b,c,s,w,d})=>Math.abs((x-a)*c-(z-b)*s)<w&&Math.abs((x-a)*s+(z-b)*c)<d);return (b.o?'상자 '+(b.o.userData?.id??'')+' '+[b.w*2,b.d*2].map(v=>v.toFixed(2)):'나무')+spot}
  solidGap(x,z,false,y);const t=solidGap.touched;return t?'구조물 #'+(t.mesh.material.color?.getHexString()??'')+' 높이 '+t.low.toFixed(2)+'~'+t.high.toFixed(2)+spot:''
 }
 const run=(x0,z0,x1,z1)=>{
  let x=x0,z=z0,y=floorAt(x,z);const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.025)
  for(let i=1;i<=n;i++){const u=mix(x0,x1,i/n),w=mix(z0,z1,i/n),h=move(x,z,y,u,w);if(h===null){run.why=blocker(u,w,stepLevel(u,w,y),y);return i/n}x=u;z=w;y=h}
  return 1
 }
 const flightList=stairways.map(s=>['야외 계단 '+s.name,s.a[0]-.06*s.dx,s.a[1]-.06*s.dz,s.b[0]+.06*s.dx,s.b[1]+.06*s.dz])
 {const [x,z,,,,r]=northSites[hillStairsId],c=Math.cos(r)*(hillRun/2+.06),s=Math.sin(r)*(hillRun/2+.06);flightList.push(['체육과학대학 연결 계단',x-c,z+s,x+c,z-s])}
 // Flights that belong to a main door run straight out from it.
 flights.forEach(([x,z,,,d,r],i)=>doors.slice(0,12).some(q=>q&&Math.hypot(q.door.x-x,q.door.z-z)<d+1.2)&&flightList.push([sites[doors.findIndex(q=>q&&Math.hypot(q.door.x-x,q.door.z-z)<d+1.2)]+' 입구 단 '+i,x+Math.sin(r)*(d+.05),z+Math.cos(r)*(d+.05),x-Math.sin(r)*(d-.12),z-Math.cos(r)*(d-.12)]))
 for(let [name,a,b,c,d] of flightList){
  // Try beside the middle too, for a car or post in front of the flight.
  // Entrance steps end at the door itself: stop where one can still stand.
  if(/입구 단/.test(name))for(let k=0;k<20&&!clearAt(c,d);k++){const l=Math.hypot(c-a,d-b);c-=(c-a)/l*.025;d-=(d-b)/l*.025}
  const l=Math.hypot(c-a,d-b),shift=k=>[a+k*(d-b)/l,b-k*(c-a)/l,c+k*(d-b)/l,d-k*(c-a)/l]
  let q=[a,b,c,d];for(const k of [0,.05,-.05,.15,-.15,.3,-.3,.6,-.6,1,-1,1.5,-1.5]){const t=shift(k);if((Math.abs(k)<.1||/입구 단/.test(name)&&onEntryStair((t[0]+t[2])/2,(t[1]+t[3])/2))&&run(...t)===1&&run(t[2],t[3],t[0],t[1])===1){q=t;break}}
  ;[a,b,c,d]=q
  const one=run(a,b,c,d),why1=one<1?run.why:'',two=run(c,d,a,b),why2=two<1?run.why:'',in1=reached(a,floorAt(a,b),b,.3),in2=reached(c,floorAt(c,d),d,.3)
  report.stairs.push({name,ok:one===1&&two===1&&in1&&in2,one,two,in1,in2,why1,why2,where:at(a,b)})
 }
 // 2. Any run of low steps in the drawn scene, listed or not.
 {
  const tops=[],used=new Set()
  for(const g of [topGrid,floorGrid])for(const l of g.values())for(const t of l)if(!used.has(t)){
   used.add(t);if(t.mesh?.userData.curb||t.mesh?.userData.paving||t.high-t.low>.004)continue
   const xs=[t[0],t[3],t[6]],zs=[t[2],t[5],t[8]],w=Math.max(...xs)-Math.min(...xs),d=Math.max(...zs)-Math.min(...zs)
   const area=Math.abs((t[3]-t[0])*(t[8]-t[2])-(t[5]-t[2])*(t[6]-t[0]))/2
   if(Math.max(w,d)<.17||Math.hypot(w,d)>6||area<.001||2*area/Math.hypot(w,d)<.018)continue
   const x=(t[0]+t[3]+t[6])/3,z=(t[2]+t[5]+t[8])/3,q=floorAt(x,z)
   if(t.low<ground(x,z)-.01||!clearOfBoxes(x,z)||t.low<q-.01||solidGap(x,z,false,t.low)<bodyGap)continue
   tops.push({x,z,y:t.low})
  }
  const bins=new Map(),key=(x,z)=>Math.floor(x/.3)+','+Math.floor(z/.3)
  tops.forEach(t=>{const k=key(t.x,t.z);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(t)})
  for(const t of tops){
   if(t.done)continue
   const group=[t];t.done=true
   for(const q of group)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const o of bins.get(key(q.x+a*.3,q.z+b*.3))??[]){
    const rise=Math.abs(o.y-q.y);if(!o.done&&rise<.055&&Math.hypot(o.x-q.x,o.z-q.z)<.3){o.done=true;group.push(o)}
   }
   const levels=new Set(group.map(q=>Math.round(q.y/.01)));if(levels.size<4||group.length<8)continue
   const miss=group.filter(q=>!reached(q.x,q.y,q.z,.1,.02))
   if(miss.length>group.length*.5)report.treads.push({steps:levels.size,missing:miss.length+'/'+group.length,why:(q=>blocker(q.x,q.z,q.y,q.y))(miss[miss.length>>1]),low:Math.min(...miss.map(q=>q.y)),high:Math.max(...miss.map(q=>q.y)),where:at(miss[0].x,miss[0].z)})
  }
 }
 // 3. Doors: reachable, with something behind them.
 doors.forEach(({door,normal},i)=>{
  let ok=false;for(let d=.3;d<1.05;d+=.1){const x=door.x+normal.x*d,z=door.z+normal.z*d;if(reached(x,floorAt(x,z),z,.05))ok=true}
  report.doors.push({name:sites[i],ok:ok&&!!builders[i],inside:!!builders[i]})
 })
 // Footways: stretches of the raised pavement nobody can get onto.
 report.foot=[]
 footLines.forEach(([line],i)=>{
  let miss=[]
  const flush=()=>{if(miss.length>3){const p=miss[miss.length>>1];report.foot.push('인도 '+i+' '+miss.length+'점 '+at(p.x,p.z)+' '+blocker(p.x,p.z,floorAt(p.x,p.z),p.y))}miss=[]}
  for(const p of line)reached(p.x,floorAt(p.x,p.z),p.z,.05)?flush():miss.push(p)
  flush()
 })
 sideDoors.forEach(({id,floor=entryFloor(id),door,normal})=>{
  let ok=false;for(let d=.15;d<.65;d+=.05){const x=door.x+normal.x*d,z=door.z+normal.z*d;if(reached(x,floorAt(x,z),z,.05))ok=true}
  report.doors.push({name:sites[id]+' 옆문 '+at(door.x,door.z),ok:ok&&!!builders[id]?.[floor],inside:true})
 })
 // 4. Spawn points and the guided walk.
 report.tour=gateWalk.getSpacedPoints(3000).filter(p=>!tourClear(p.x,p.z)).map(p=>at(p.x,p.z)+' '+blocker(p.x,p.z,floorAt(p.x,p.z),floorAt(p.x,p.z)))
 report.spawn=choices.filter(i=>{arrive(i);const p=eyes.position;return !reached(p.x,floorAt(p.x,p.z),p.z)}).map(i=>sites[i])
 window.walkReport=report;window.walkSeen=seen
 const bad=[...report.stairs.filter(s=>!s.ok).map(s=>'계단 막힘: '+s.name+' · '+s.where+' 내려가기 '+Math.round(s.one*100)+'% 올라가기 '+Math.round(s.two*100)+'%'+(s.in1&&s.in2?'':' (정문에서 못 감)')+[s.why1,s.why2].filter(Boolean).map(w=>'\n     '+w).join(''))
  ,...report.treads.map(t=>'못 가는 단: '+t.where+' '+t.steps+'단 '+t.missing+' '+t.why),...report.foot.map(t=>'못 가는 '+t),...report.doors.filter(d=>!d.ok).map(d=>'문 막힘: '+d.name),...report.tour.filter((t,i)=>i%40===0).map(t=>'자동 걷기 막힘: '+t),...report.spawn.map(t=>'출발 위치에서 정문까지 끊김: '+t)]
 note.textContent='걷기 검사 끝: 계단 '+report.stairs.length+'곳, 문 '+report.doors.length+'곳\n'+(bad.join('\n')||'막힌 곳 없음')
 window.walkDone=true
})()
