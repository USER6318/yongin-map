// Garden and short cut between the headquarters and the humanities building.
// Paths, planting beds and the monument were placed from Skyview; paving,
// benches, lamps, tables and tree shapes from Roadview (2025-07). Heights, exact
// tree positions and the upper part of the monument are estimates.
;(()=>{
 const at=(px,py)=>{const [x,z]=project([px,py]);return new T.Vector3(x,ground(x,z),z)}
 const random=lcg(4127)
 // --- Paths ---------------------------------------------------------------
 const redTop=pavement.clone();redTop.color.set(0xf0573c).multiplyScalar(1.7)
 const slabs=paint(512,512,c=>{
  c.fillStyle='#4d6a2c';c.fillRect(0,0,512,512)
  const r=lcg(61),n=6,s=512/n,node=[...Array(n+1)].map(()=>[...Array(n+1)].map(()=>[(r()-.5)*s*.42,(r()-.5)*s*.42]))
  for(let i=0;i<=n;i++){node[i][n]=node[i][0];node[n][i]=node[0][i]}
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const p=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>[a*s+node[a][b][0],b*s+node[a][b][1]]),mx=p.reduce((a,v)=>a+v[0]/4,0),my=p.reduce((a,v)=>a+v[1]/4,0)
   c.fillStyle='hsl('+(42+r()*22)+','+(7+r()*7)+'%,'+(47+r()*11)+'%)';c.strokeStyle=c.fillStyle;c.lineWidth=9;c.lineJoin='round'
   c.beginPath();p.forEach(([a,b],k)=>{a=mx+(a-mx)*.74;b=my+(b-my)*.74;k?c.lineTo(a,b):c.moveTo(a,b)});c.closePath();c.fill();c.stroke()
  }
 })
 slabs.wrapS=slabs.wrapT=T.RepeatWrapping
 const flags=new T.MeshStandardMaterial({map:slabs,side:T.DoubleSide,roughness:.9}),edging=flatMat(0x8f8b82,.9),slab=stone.clone()
 const redWay=[[438,655],[454,655.5],[468,653.8],[480,652],[487,650.3],[493,647.8],[498,645.5]]
 const shortCut=[[447,655.5],[452,661.5],[458.3,668.7],[474.5,687.2],[488.8,703.6],[490.4,705.5]]
 const stoneWay=[[489.8,701.6],[489.9,696],[489.6,688],[490,679],[490.4,665],[490.3,653.6]]
 // Paths rise to the top of the kerb where they meet a lane.
 const path=(...args)=>{
  strip(...args)
  const o=surfaces.at(-1),p=o.geometry.attributes.position
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);let [gap,level]=nearLane(x,z);for(const y of yards){const d=yardGap(y,x,z);if(d<gap){gap=d;level=yardLevel(y,x,z)-.083}}if(gap>-.02&&gap<.3)p.setY(i,Math.max(p.getY(i),mix(level+.095,p.getY(i),T.MathUtils.smoothstep(gap,.03,.3))))}
  o.geometry.computeVertexNormals()
 }
 path(redWay,.27,redTop,.012)
 strip([[440.5,650],[440.5,659]],.42,redTop,.01,false)
 path(shortCut,.18,walkway,.018)
 path(stoneWay,.15,flags,.014)
 // Broad block pavement along the lane in front of the headquarters.
 path(frontWalk,.5,walkway,.015)
 // Pale kerbs on both sides of the dark block path.
 for(const s of [-1,1])path(shortCut.slice(1,-1).map(([x,y])=>[x+s*1.27,y-s*1.11]),.015,edging,.024,false)
 strip([[467,716],[461,703],[455,690]],.17,slab,.012,false)
 const lines=[redWay,shortCut,stoneWay].map(l=>new T.CatmullRomCurve3(l.map(xy)).getSpacedPoints(60))
 const free=(p,gap)=>lines.every(l=>l.every(q=>Math.hypot(q.x-p.x,q.z-p.z)>gap))
 // --- Clipped foliage -----------------------------------------------------
 // One leafy ball over a dark core, squashed and repeated for every clipped
 // shrub and for the pads of the cloud-pruned pines.
 const ball=(()=>{
  const p=[],n=[],u=[],c=[],q=new T.Quaternion(),a=new T.Vector3(),b=new T.Vector3(),Z=new T.Vector3(0,0,1),r=lcg(83),count=lite?26:54
  for(let i=0;i<count;i++){
   const h=1-1.75*(i+.5)/count,t=i*2.39996,s=Math.sqrt(1-h*h),N=new T.Vector3(s*Math.cos(t),h,s*Math.sin(t)),P=N.clone().multiplyScalar(.86)
   q.setFromUnitVectors(Z,N.clone().add(new T.Vector3(r()-.5,r()-.5,r()-.5).multiplyScalar(.7)).normalize())
   const w=lite?.5:.36;a.set(w,0,0).applyQuaternion(q);b.set(0,w,0).applyQuaternion(q)
   for(const [k,l] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
    p.push(P.x+k*a.x+l*b.x,P.y+k*a.y+l*b.y,P.z+k*a.z+l*b.z);n.push(N.x,N.y+.25,N.z);u.push((k+1)/2,(l+1)/2)
    const v=.78+.34*h;c.push(v,v,v)
   }
  }
  const g=new T.BufferGeometry()
  for(const [name,data,size] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  return g
 })()
 const balls=[[],[],[]],limbs=[]
 // Tones: 0 yellow-green, 1 box green, 2 dark evergreen.
 const tones=[[.19,.42,.78],[.25,.32,.68],[.235,.4,.76]]
 function leaf(x,y,z,rx,ry,tone=1,mat=1){
  const [h,s,l]=tones[tone]
  balls[mat].push([new T.Matrix4().makeRotationY(random()*6.283).scale(new T.Vector3(rx*(.92+random()*.16),ry,rx*(.92+random()*.16))).setPosition(x,y,z),new T.Color().setHSL(h+random()*.03,s+random()*.1,l+random()*.14)])
 }
 function limb(a,b,r1,r2){
  const d=b.clone().sub(a)
  limbs.push([new T.CylinderGeometry(r2,r1,d.length(),7,1,true),new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)),new T.Color(1,1,1)])
 }
 const settled=(p,gap=.13)=>free(p,gap)&&laneGap(p.x,p.z)>.06&&!foundations.some(f=>padDistance(p.x,p.z,f)<.05)
 // Pines trained into separate pads on a leaning trunk.
 function pine(px,py,h,lean=.3){
  const p=at(px,py);if(!settled(p))return
  const turn=random()*6.283,V=(t,r=0,a=0)=>new T.Vector3(p.x+Math.cos(turn)*lean*h*t*(1.2-t*.5)+r*Math.cos(a),p.y+h*t,p.z+Math.sin(turn)*lean*h*t*(1.2-t*.5)+r*Math.sin(a))
  let last=V(-.04);for(const t of [.25,.5,.8]){const q=V(t);limb(last,q,.021*h*(1.25-t),.021*h*(1.05-t));last=q}
  const n=7;for(let k=0;k<n;k++){
   const t=.42+.52*k/(n-1),a=turn+k*2.4+random()*.6,r=h*(.36*(1-t*.75)),q=V(t,r,a)
   if(!free(q,.09+h*.2))continue
   limb(V(t-.12),q,.008*h,.004*h);leaf(q.x,q.y+.03*h,q.z,h*(.2-.07*t+random()*.03),h*.075,2,2)
  }
  const top=V(1);leaf(top.x,top.y,top.z,h*.17,h*.1,2,2);trees.push([p.x,p.z])
 }
 // Junipers clipped into rounded tiers, broad and few or narrow and many.
 function tiered(px,py,h,wide,tiers){
  const p=at(px,py);if(!settled(p,.16))return
  limb(new T.Vector3(p.x,p.y-.03,p.z),new T.Vector3(p.x,p.y+h*.9,p.z),.026*h+.006,.01)
  for(let k=0;k<tiers;k++){
   const t=k/(tiers-1),r=wide*(1-t*.5),a=k*2.5+px,o=k===tiers-1?0:wide*.28
   leaf(p.x+o*Math.cos(a),p.y+h*(.34+.6*t),p.z+o*Math.sin(a),r,h*.42/tiers+.03,1,2)
  }
  trees.push([p.x,p.z])
 }
 // Dense tall cones with the trunk showing below.
 function cone(px,py,h,wide){
  const p=at(px,py);if(!settled(p,.16))return
  limb(new T.Vector3(p.x,p.y-.03,p.z),new T.Vector3(p.x,p.y+h*.5,p.z),.03,.02)
  for(let k=0;k<8;k++){const t=k/7,r=wide*Math.pow(1-t*.86,.75);for(let j=0;j<(k<5?3:1);j++){const a=j*2.094+k,o=k<5?r*.36:0;leaf(p.x+o*Math.cos(a),p.y+h*(.2+.72*t),p.z+o*Math.sin(a),r*(k<5?.72:1),h*.12,2,2)}}
  trees.push([p.x,p.z])
 }
 function shrubAt(p,r,tone,flat=.8){
  if(!settled(p,r+.085))return false
  leaf(p.x,p.y+r*flat*.55,p.z,r,r*flat,tone,1);return true
 }
 // --- Boulders ------------------------------------------------------------
 const rocks=[],rockGeo=new T.IcosahedronGeometry(1,2)
 {const p=rockGeo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.86+.16*Math.sin(x*3.1+y*2.3)*Math.cos(z*2.7-x*1.9)+.08*Math.sin(y*6+z*5);p.setXYZ(i,x*k,y*k,z*k)}rockGeo.setAttribute('normal',new T.BufferAttribute(new T.IcosahedronGeometry(1,2).attributes.position.array.slice(),3))}
 function rock(p,r){
  if(!settled(p,r+.09))return
  rocks.push([new T.Matrix4().makeRotationY(random()*6.283).scale(new T.Vector3(r*(1+random()*.5),r*(.6+random()*.3),r)).setPosition(p.x,p.y+r*.2,p.z),new T.Color().setHSL(.09+random()*.03,.1+random()*.1,.27+random()*.14)])
 }
 // Shrubs above a line of stones along the road to the humanities building.
 {
  const {samples}=streets[6];let shrubs=0
  for(let j=2;j<samples.length-2;j++){
   const p=samples[j],v=samples[j+1].clone().sub(samples[j-1]).setY(0).normalize(),east=p.x>project([492,0])[0]
   const seek=gap=>{for(let o=.3;o<1.4;o+=.02){const x=p.x+v.z*-o,z=p.z+v.x*o;for(const [a,b] of [[x,z],[p.x+v.z*o,p.z-v.x*o]])if(inGarden(a,b)&&laneGap(a,b)>gap)return new T.Vector3(a,ground(a,b),b)}}
   const front=seek(.1),back=seek(east?.24:.2)
   if(front&&random()<(east?.55:.95))rock(front,.045+random()*.04)
   if(back&&(east||random()<.6)){const r=(east?.105:.065)+random()*.035;if(shrubAt(back,r,shrubs%5===2?0:1)&&east&&++shrubs%2){const q=seek(.42);if(q)shrubAt(q,r*.9,shrubs%3?1:0)}}
  }
 }
 // The same along the paving in front of the headquarters.
 {
  const run=new T.CatmullRomCurve3([[460,660],[474,657.5],[484,656],[497,655.5],[510,660],[521,665.5],[529,671.5]].map(xy)),n=Math.floor(run.getLength()/.085)
  for(let j=0;j<=n;j++){const p=run.getPointAt(j/n),v=run.getTangentAt(j/n);p.y=ground(p.x,p.z);rock(p,.04+random()*.035);if(j%2){const q=p.clone();q.x-=v.z*.13;q.z+=v.x*.13;q.y=ground(q.x,q.z);shrubAt(q,.075+random()*.045,j%6===1?0:1)}}
 }
 // --- Monument, its hedge ring and the round clipped bed --------------------
 {
  const p=at(482.7,674.8),g=new T.Group();g.position.copy(p);g.rotation.y=.75;scene.add(g);g.updateMatrixWorld(true)
  const white=flatMat(0xe4e2da,.8)
  block(g,0,.02,0,.36,.07,.3,white);block(g,0,.075,0,.27,.05,.21,white)
  const body=new T.Shape([[-.11,0],[.11,0],[.085,.03],[.07,.09],[.066,.16],[-.066,.16],[-.07,.09],[-.085,.03]].map(v=>new T.Vector2(...v)))
  block(g,0,.1,-.05,1,1,1,white,new T.ExtrudeGeometry(body,{depth:.1,bevelEnabled:false}))
  block(g,0,.35,0,.085,.19,.06,flatMat(0xb9b6ac,.85));obstruct(g,0,0,.36,.3)
  for(let k=0;k<26;k++){const a=k*6.283/26,x=p.x+.27*Math.cos(a),z=p.z+.27*Math.sin(a);leaf(x,ground(x,z)+.03,z,.05,.055,k%3?0:1,1)}
  const c=at(496.6,672.6);for(const [r,n] of [[0,1],[.1,6],[.2,13]])for(let k=0;k<n;k++){const a=k*6.283/n,x=c.x+r*Math.cos(a),z=c.z+r*Math.sin(a);leaf(x,ground(x,z)+.035,z,.075,.05,1,1)}
  for(let k=0;k<8;k++)walls.push({visible:true,position:new T.Vector3(p.x+.27*Math.cos(k*.785),0,p.z+.27*Math.sin(k*.785)),rotation:{y:-k*.785},scale:{x:.06,z:.2}})
 }
 // --- Planting --------------------------------------------------------------
 for(const [x,y,h] of [[463,652.2,.42],[464.5,664.5,.5],[468,660.5,.52],[472.5,663.5,.5],[470.5,669.5,.46],[476,660,.48],[479,667,.44],[474.8,674,.46],[478.3,681.5,.48],[482.5,684.8,.5],[485.6,690.5,.46],[480,688,.42],[486,696.5,.4]])pine(x,y,h)
 for(const [x,y,h,w,n] of [[494.6,694.2,.62,.2,5],[485.2,703.2,.36,.12,3],[480.4,699.6,.4,.15,4],[510,672.2,.62,.27,5],[509,684,.55,.17,6],[516,680,.5,.18,5],[502.3,659.5,.46,.15,4]])tiered(x,y,h,w,n)
 for(const [x,y,h,w] of [[502,688.2,.62,.21],[523.5,674,.52,.16],[517.3,667.5,.4,.14]])cone(x,y,h,w)
 for(const [x,y,r,t] of [[485.6,660,.14,1],[508.4,664,.12,1],[525,679.5,.13,0],[496,660.5,.13,1],[501.5,665,.1,0],[455.5,672,.1,1],[463,681,.08,1],[469,689,.08,0]])shrubAt(at(x,y),r,t)
 // Bed between the headquarters wall and the red path.
 for(const [x,y,h] of [[479.5,637],[480.5,641.5],[474,648.3],[458,649.8]].map(v=>[...v,.46]))pine(x,y,h)
 for(let x=451;x<484;x+=.95)shrubAt(at(x,650-(x-451)*.13),.052,1,.95)
 // Broad-leaved trees over the picnic place, conifers by the ROTC car park.
 for(const [x,y,h,k] of [[449,667,1,0],[444,676,.95,0],[452,683,1.1,0],[463,693,1.1,1],[470,702,1.15,0],[478,706,1.05,1],[460,708,1.1,0],[463,719,1.05,1],[453,719,1.05,0],[447,700,1,1],[453,658.5,.75,0],[437,673,.95,2],[437.5,684,1.05,2],[439,695,1,2],[441,707,1.1,2],[444,717,.95,2]]){
  const p=at(x,y);if(!settled(p,.17))continue
  plant(p.x,p.z,h,k,false,p.y);trees.push([p.x,p.z])
 }
 // --- Benches, tables, lamps --------------------------------------------------
 const plank=new T.MeshStandardMaterial({color:0xa85a38,roughness:.8}),dark=flatMat(0x2c2a28,.7),brown=new T.MeshStandardMaterial({color:0x51382a,roughness:.85})
 for(const [x,y] of [[486.9,687],[486.7,683.2],[493.1,686.2],[493.1,682.4]]){
  const g=site(x,y,.04);for(const k of [-.022,.022])block(g,k,.044,0,.036,.008,.17,plank)
  for(const k of [-.05,.05])block(g,0,.02,k,.06,.042,.022,dark)
  obstruct(g,0,0,.08,.17)
 }
 for(const [x,y,turn,shade] of [[445.5,690,.4,0],[455.5,697,.5,1],[466.3,709.5,.45,1],[455.8,712,.5,0],[449,711,.3,0]]){
  const p=at(x,y);if(!settled(p,.16))continue
  const g=site(x,y,turn)
  for(const k of [-.03,0,.03])block(g,k,.076,0,.027,.007,.2,brown)
  for(const k of [-.078,.078])block(g,k,.044,0,.028,.007,.2,brown)
  for(const k of [-.065,.065]){block(g,0,.04,k,.18,.008,.01,brown);for(const s of [-1,1]){const o=block(g,s*.04,.036,k,.01,.084,.01,brown);o.rotation.z=s*.5}}
  if(shade){block(g,0,.12,0,.006,.24,.006,trimMetal);block(g,0,.2,0,.022,.12,.022,flatMat(0x6b5f55,.9),new T.CylinderGeometry(.35,1,1,8))}
  obstruct(g,0,0,.18,.2)
 }
 const lampGlass=new T.MeshStandardMaterial({color:0xf3f1e6,emissive:0xffd9a0,emissiveIntensity:.35})
 for(const [x,y] of [[485.6,695.8],[474,682.5],[463.5,670.5],[487.4,668.8],[467,718.5],[457,703],[451,678]]){
  const g=site(x,y);block(g,0,.04,0,.014,.08,.014,dark,cyl);block(g,0,.085,0,.013,.012,.013,lampGlass,cyl);block(g,0,.094,0,.016,.008,.016,dark,cyl);trees.push([g.position.x,g.position.z])
 }
 // Brick planter with old ivy-clad trees at the corner by the crossing.
 {
  const p=at(449,727),r=.26,wall=brick.clone(),ring=new T.Shape();ring.absarc(0,0,r,0,6.283);const hole=new T.Path();hole.absarc(0,0,r-.055,0,6.283);ring.holes.push(hole)
  const geo=new T.ExtrudeGeometry(ring,{depth:.1,bevelEnabled:false,curveSegments:32}).rotateX(-Math.PI/2),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*5,uv.getY(i)*5)
  const o=new T.Mesh(geo,wall);o.position.set(p.x,p.y-.045,p.z);o.castShadow=o.receiveShadow=true;scene.add(o)
  for(const [a,b,h,k] of [[-.08,.05,1.05,2],[.08,-.04,1.1,2]]){plant(p.x+a,p.z+b,h,k,false,p.y);trees.push([p.x+a,p.z+b]);leaf(p.x+a,p.y+.13,p.z+b,.045,.13,1,0)}
  for(let k=0;k<12;k++)walls.push({visible:true,position:new T.Vector3(p.x+(r-.03)*Math.cos(k*.5236),0,p.z+(r-.03)*Math.sin(k*.5236)),rotation:{y:-k*.5236},scale:{x:.06,z:.14}})
 }
 // --- Drawing -----------------------------------------------------------------
 const instanced=(geo,mat,list)=>{
  if(!list.length)return
  const o=new T.InstancedMesh(geo,mat,list.length);list.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)})
  o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();scene.add(o)
 }
 const core=new T.IcosahedronGeometry(.88,1),shadeMat=new T.MeshStandardMaterial({color:0x2a3a1c,roughness:1,envMapIntensity:.2})
 balls.forEach((list,k)=>instanced(ball,leafMats[k],list))
 instanced(core,shadeMat,balls.flat().map(([m])=>[m,new T.Color(1,1,1)]))
 instanced(rockGeo,new T.MeshStandardMaterial({color:0xffffff,roughness:.95}),rocks)
 for(const [m] of rocks)trees.push([m.elements[12],m.elements[14]])
 const wood=new T.Mesh(mergeParts(limbs),bark);wood.castShadow=true;scene.add(wood)
})()
