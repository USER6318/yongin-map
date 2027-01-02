// Collision with everything that is drawn outdoors: railings, posts, signs,
// walls, benches, parked cars. It reads the finished meshes, so a structure
// added anywhere blocks walkers without being registered here.
// Low tops (up to stepUp) can be stepped on, so stairs drawn with ordinary
// steps are climbable without being listed either. Open the page with
// ?check=walk to test every stair and entrance (check-walk.js).
// Opt out with userData.ghost on a mesh; userData.arm marks barrier arms,
// which open for the car but stop people.
const bodyGap=.036,stepUp=.065,headroom=.17,solidCell=.5
// Short paved ramp from the end of a flight down (or up) to the ground beyond,
// wherever the two are more than a normal step apart.
function easeEnd(x,z,dx,dz,width,level,mat){
 const off=d=>floorAt(x+d*dx,z+d*dz)
 if([.02,.05,.1].every(d=>Math.abs(off(d)-level)<.035))return
 const d=[.1,.15,.2,.25,.3,.35,.4,.5,.6].find(d=>Math.abs(off(d)-level)<.36*d&&Math.abs(off(d+.05)-off(d))<.03)
 if(!d)return
 const end=off(d)+.004,g=new T.Group(),l=Math.hypot(d,level-end);g.position.set(x+dx*d/2,(level+end)/2,z+dz*d/2)
 g.rotation.set(Math.atan2(level-end,d),Math.atan2(dx,dz),0,'YXZ');scene.add(g)
 const o=block(g,0,-.1,0,width,.2,l+.01,mat);g.updateMatrixWorld(true);surfaces.push(o)
}
for(const s of stairways){
 const mat=s.kind==='brick'?materials[0x9a5342]??stone:stone
 easeEnd(s.a[0],s.a[1],-s.dx,-s.dz,s.width+.03,s.high-(s.high-s.low)/s.count/2,mat)
 easeEnd(s.b[0],s.b[1],s.dx,s.dz,s.width+.03,s.low+(s.high-s.low)/s.count/2,mat)
}
for(const [x,z,,w,d,r,closed] of flights){
 if(closed)continue // the ends of this flight are building walls
 const a=Math.sin(r),b=Math.cos(r)
 easeEnd(x+a*(d-.01),z+b*(d-.01),a,b,2*w-.1,floorAt(x+a*(d-.02),z+b*(d-.02)),stone)
}
const solidGrid=new Map(),topGrid=new Map(),floorGrid=new Map(),cellKey=(x,z)=>Math.floor(x/solidCell)*1000+Math.floor(z/solidCell)
{
 const soft=new Set([land,hills,...asphalt,blades,daylight,hedge,...leafMats,...carLayers.out,walker,car])
 for(const {pad,line,car:old} of slots)for(const o of [pad,line,...old])soft.add(o)
 const m=new T.Matrix4()
 const store=(grid,t,reach)=>{
  const xs=[t[0],t[3],t[6]],zs=[t[2],t[5],t[8]],flat=[t[0],t[2],t[3],t[5],t[6],t[8]]
  const x0=Math.max(-36,Math.min(...xs)-reach),x1=Math.min(36,Math.max(...xs)+reach),z0=Math.max(-36,Math.min(...zs)-reach),z1=Math.min(36,Math.max(...zs)+reach)
  for(let a=Math.floor(x0/solidCell);a<=x1/solidCell;a++)for(let b=Math.floor(z0/solidCell);b<=z1/solidCell;b++){
   if(outlineGap(flat,(a+.5)*solidCell,(b+.5)*solidCell)>solidCell*.708+reach)continue
   const key=a*1000+b;if(!grid.has(key))grid.set(key,[])
   grid.get(key).push(t)
  }
 }
 const faces=(geo,matrix,use)=>{
  const p=geo.attributes.position,ix=geo.index,n=ix?ix.count:p.count,turned=matrix.determinant()<0?-1:1,M=matrix.elements
  for(let i=0;i+2<n;i+=3){
   const t=[0,0,0,0,0,0,0,0,0]
   for(let k=0;k<3;k++){
    const q=ix?ix.getX(i+k):i+k,x=p.getX(q),y=p.getY(q),z=p.getZ(q)
    for(let c=0;c<3;c++)t[k*3+c]=M[c]*x+M[c+4]*y+M[c+8]*z+M[c+12]
   }
   const ax=t[3]-t[0],ay=t[4]-t[1],az=t[5]-t[2],bx=t[6]-t[0],by=t[7]-t[1],bz=t[8]-t[2]
   const ny=az*bx-ax*bz,l=Math.sqrt((ay*bz-az*by)**2+ny*ny+(ax*by-ay*bx)**2)
   if(l<1e-9)continue
   t.low=Math.min(t[1],t[4],t[7]);t.high=Math.max(t[1],t[4],t[7]);use(t,turned*ny/l)
  }
 }
 const add=(geo,matrix,arm,both,mesh)=>faces(geo,matrix,(t,up)=>{
  // Flat faces are something to stand on or to pass under, never a wall.
  if(Math.abs(up)>.8){if(up>0||both){t.mesh=mesh;store(topGrid,t,0)}return}
  t.arm=arm;t.mesh=mesh;store(solidGrid,t,bodyGap)
 })
 scene.updateMatrixWorld(true)
 const visit=o=>{
  // Tree crowns swap with distance; trunks are in `trees`.
  if(soft.has(o)||soft.has(o.material)||o.userData.ghost||o.userData.merged||o.userData.indoor||treeChunks.some(c=>c.near.includes(o)||c.far.includes(o)))return
  if(!o.visible&&o!==decor)return
  if(o.isInstancedMesh)for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);add(o.geometry,m.premultiply(o.matrixWorld),false,o.material.side===T.DoubleSide,o)}
  else if(o.isMesh)add(o.geometry,o.matrixWorld,!!o.userData.arm,o.material.side===T.DoubleSide,o)
  o.children.forEach(visit)
 }
 scene.children.forEach(visit)
 for(const o of surfaces)faces(o.geometry,o.matrixWorld,(t,up)=>{if(up>1e-6||o.material.side===T.DoubleSide&&up<-1e-6){t.mesh=o;store(floorGrid,t,0)}})
}
// Distance in plan from a point to a polygon given as [x,z,x,z,...]; 0 inside.
function outlineGap(q,x,z){
 let best=Infinity,inside=false
 for(let i=0,j=q.length-2;i<q.length;j=i,i+=2){
  const ax=q[j],az=q[j+1],bx=q[i],bz=q[i+1],dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz
  const k=l?Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l)):0
  best=Math.min(best,Math.hypot(x-ax-k*dx,z-az-k*dz))
  if((az>z)!==(bz>z)&&x<ax+(z-az)/(bz-az)*dx)inside=!inside
 }
 return inside?0:best
}
// Highest face of a grid over x,z that is not above `limit`.
function topAt(grid,x,z,limit=Infinity){
 let best=-Infinity
 for(const t of grid.get(cellKey(x,z))??[]){
  if(t.low>limit||t.high<=best)continue
  const ax=t[3]-t[0],az=t[5]-t[2],bx=t[6]-t[0],bz=t[8]-t[2],d=ax*bz-az*bx
  if(Math.abs(d)<1e-12)continue
  const px=x-t[0],pz=z-t[2],u=(px*bz-pz*bx)/d,w=(ax*pz-az*px)/d
  if(u<-1e-6||w<-1e-6||u+w>1.000001)continue
  const y=t[1]+u*(t[4]-t[1])+w*(t[7]-t[1])
  if(y<=limit&&y>best)best=y
 }
 return best
}
// Same answer as the raycast in walk.js, from the index.
floorAt=function(x,z){
 if(indoors)return insideLevel(x,z)
 const y=topAt(floorGrid,x,z,18)
 return y>-20&&onEntryStair(x,z)?y:Math.max(ground(x,z),y,-20)
}
// Level reached by a step from `feet`: also uses low tops nobody registered.
function stepLevel(x,z,feet){
 const y=floorAt(x,z)
 if(indoors||y>feet+stepUp)return y
 const top=Math.max(y,topAt(topGrid,x,z,feet+stepUp))
 // A foot spans the hairline gaps between treads and landings.
 if(top<feet-.03)for(const [a,b] of [[.015,0],[0,.015]]){
  const side=[[1,1],[-1,-1]].map(([s,t])=>Math.max(floorAt(x+s*a,z+t*b),topAt(topGrid,x+s*a,z+t*b,feet+stepUp)))
  if(side.every(v=>Math.abs(v-feet)<.03))return feet
 }
 return top
}
// Steep flights show the riser after next at shin height.
function onStairs(x,z){
 return flights.some(f=>padDistance(x,z,f)<.05)||stairways.some(s=>{
  const dx=x-s.a[0],dz=z-s.a[1],u=dx*s.dx+dz*s.dz
  return u>-.05&&u<s.run+.05&&Math.abs(dx*s.dz-dz*s.dx)<s.width/2
 })
}
// Gap between a body standing at x,z and the nearest drawn structure.
function solidGap(x,z,forCar=false,feet=floorAt(x,z),knee=onStairs(x,z)?.088:stepUp){
 const low=feet+knee,high=feet+headroom
 let best=1;solidGap.touched=null
 for(const t of solidGrid.get(cellKey(x,z))??[]){
  if(t.high<=low||t.low>=high||forCar&&t.arm)continue
  // Only the part of the face between knee and head height counts.
  let q=[];for(let i=0;i<9;i+=3)q.push([t[i],t[i+1],t[i+2]])
  for(const [h,s] of [[low,1],[high,-1]]){
   const r=[]
   q.forEach((b,i)=>{
    const a=q[(i||q.length)-1],da=(a[1]-h)*s,db=(b[1]-h)*s
    if(da<0!==db<0){const k=da/(da-db);r.push([a[0]+k*(b[0]-a[0]),h,a[2]+k*(b[2]-a[2])])}
    if(db>=0)r.push(b)
   })
   q=r
  }
  if(!q.length)continue
  const gap=outlineGap(q.flatMap(a=>[a[0],a[2]]),x,z)
  if(gap<best){best=gap;solidGap.touched=t}
 }
 // Parked cars come and go with the bays.
 for(let i=0;i<slots.length;i++){
  const p=slots[i].pad.position
  if(slots[i].free||Math.abs(p.x-x)>.4||Math.abs(p.z-z)>.4)continue
  const e=carLayers.matrices[i].elements,dx=x-e[12],dz=z-e[14],lx=Math.hypot(e[0],e[2]),lz=Math.hypot(e[8],e[10])
  if(Math.abs(e[13]-feet)>headroom)continue
  best=Math.min(best,Math.hypot(Math.max(0,Math.abs(dx*e[0]+dz*e[2])/lx-.228*lx),Math.max(0,Math.abs(dx*e[8]+dz*e[10])/lz-.1*lz)))
 }
 return best
}
// Same boxes, doors and trunks as clearAt() in walk.js, looked up by cell.
const boxGrid=new Map()
{
 const put=(x0,x1,z0,z1,item)=>{for(let a=Math.floor(x0/solidCell);a<=x1/solidCell;a++)for(let b=Math.floor(z0/solidCell);b<=z1/solidCell;b++){const k=a*1000+b;if(!boxGrid.has(k))boxGrid.set(k,[]);boxGrid.get(k).push(item)}}
 for(const o of walls){
  const c=Math.cos(o.rotation.y),s=Math.sin(o.rotation.y),w=o.scale.x/2+.045,d=o.scale.z/2+.045,x=o.position.x,z=o.position.z,a=Math.abs(w*c)+Math.abs(d*s),b=Math.abs(w*s)+Math.abs(d*c)
  put(x-a,x+a,z-b,z+b,{o,x,z,c,s,w,d})
 }
 for(const [x,z] of trees)put(x-.09,x+.09,z-.09,z+.09,{x,z,c:1,s:0,w:.09,d:.09})
}
function clearOfBoxes(x,z){
 if(indoors)return insideClear(x,z)
 if(preventDoorOverlap(x,z)||Math.max(Math.abs(x),Math.abs(z))>35.5)return false
 return !boxGrid.get(cellKey(x,z))?.some(({o,x:a,z:b,c,s,w,d})=>o?.visible!==false&&Math.abs((x-a)*c-(z-b)*s)<w&&Math.abs((x-a)*s+(z-b)*c)<d)
}
clearAt=function(x,z){
 return clearOfBoxes(x,z)&&(!!indoors||solidGap(x,z,driving)>=bodyGap)
}
// The guided walk follows a fixed line, so only real obstacles stop it.
const tourClear=(x,z)=>clearOfBoxes(x,z)&&solidGap(x,z,false,floorAt(x,z),.1)>=.01
// One walking step. Someone already touching a structure (a car has just
// parked there, say) may still move away from it.
const footing={x:NaN,z:NaN,y:0}
function feetAt(x,z){
 if(footing.x!==x||footing.z!==z)Object.assign(footing,{x,z,y:floorAt(x,z)})
 return footing.y
}
function stepOK(x0,z0,feet,x,z,level){
 if(!clearOfBoxes(x,z))return false
 const gap=solidGap(x,z,false,level)
 return gap>=bodyGap||gap>solidGap(x0,z0,false,feet)
}
function takeStep(p,x,z){
 if(indoors){if(clearAt(x,z)){p.x=x;p.z=z}return}
 const feet=feetAt(p.x,p.z),level=stepLevel(x,z,feet)
 if(!stepOK(p.x,p.z,feet,x,z,level))return
 p.x=x;p.z=z;Object.assign(footing,{x,z,y:level})
}
if(new URLSearchParams(location.search).get('check')==='walk')window.addEventListener('siteready',()=>{
 const s=document.createElement('script');s.src='check-walk.js?'+Date.now();document.body.append(s)
})
