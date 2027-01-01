// Main stadium (site 13): painted field, goals, hoops, washstand and the west
// grandstand. Layout traced from Kakao Skyview, shapes from Roadview (2025-07).
// Local field axes: x across, z along, y up from the painted surface.
const fieldLevel=pads[13][2]+.1
const tubeUp=new T.Vector3(0,1,0),tubeGeo=new T.CylinderGeometry(1,1,1,10)
function tube(parent,a,b,r,mat){
 const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p),l=d.length()
 const o=block(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,l,r,mat,tubeGeo)
 o.quaternion.setFromUnitVectors(tubeUp,d.normalize());return o
}
// Quads and triangles as one mesh, for nets, canopies and terraces.
function sheet(parent,quads,mat,shadow=true){
 const p=[],u=[],index=[]
 for(const [a,b,c,d] of quads){
  const n=p.length/3,w=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),h=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2])
  p.push(...a,...b,...c,...d);u.push(0,0,w,0,w,h,0,h);index.push(n,n+1,n+2,n,n+2,n+3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(index);g.computeVertexNormals()
 const o=new T.Mesh(g,mat);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o
}
// The markings are computed per pixel, so they stay sharp at any distance.
function stadiumPaint(){
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.93,envMapIntensity:.5})
 mat.onBeforeCompile=s=>{
  worldVarying(s)
  s.vertexShader='varying vec2 vF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vF=vec2(position.x,-position.y);')
  s.fragmentShader='varying vec3 vW;varying vec3 vWN;varying vec2 vF;\n'+noiseGLSL+`
  float cover(float d){return clamp(.5-d/max(fwidth(d),1e-5),0.,1.);}
  // A stripe narrower than a pixel fades instead of flickering.
  float stripe(float d,float w){float f=max(fwidth(d),1e-5);return clamp((w-abs(d))/f+.5,0.,1.)*min(1.,2.*w/f);}
  float rect(vec2 p,vec2 c,vec2 h){vec2 q=abs(p-c)-h;return max(q.x,q.y);}
  float frame(vec2 p,vec2 c,vec2 h,float w){vec2 q=abs(p-c)-h;return length(max(q,0.))+min(max(q.x,q.y),0.);}
  `+s.fragmentShader.replace('#include <map_fragment>',`
  {
   vec2 p=vF,e=abs(p);
   const float R=${(stadium.width/2).toFixed(3)},S=${((stadium.length-stadium.width)/2).toFixed(3)};
   float o=length(vec2(p.x,max(0.,e.y-S)))-R,inner=o+1.02;
   vec3 c=vec3(.120,.232,.172);
   float chute=rect(p,vec2(-4.15,0.),vec2(.55,7.22));
   float red=max(max(cover(o-.22*smoothstep(4.2,8.,-p.y)),cover(chute)),
    max(cover(rect(p,vec2(-5.09,-2.25),vec2(.055,2.23))),max(cover(rect(p,vec2(-5.09,2.33),vec2(.055,2.18))),cover(rect(p,vec2(5.05,0.),vec2(.15,3.05))))));
   c=mix(c,vec3(.295,.098,.066),red);
   c=mix(c,vec3(.262,.082,.056),cover(inner));
   c=mix(c,vec3(.42,.33,.17),max(cover(rect(p,vec2(5.11,-3.52),vec2(.26,.48))),cover(rect(p,vec2(5.10,3.48),vec2(.26,.48)))));
   // Lanes, and the sprint lanes running on past both bends.
   float k=clamp(floor((-o-.03)/.122+.5),0.,8.),kc=clamp(floor((p.x+4.67)/.122+.5),0.,8.);
   float line=stripe(-o-.03-k*.122,.0028);
   line=max(line,stripe(p.x+4.67-kc*.122,.0028)*step(S,e.y)*step(e.y,7.2)*step(p.x,-3.66));
   line=max(line,max(stripe(e.x-5.19,.003)*step(0.,p.x),stripe(p.x-4.91,.003))*step(e.y,3.03));
   // Throwing circles with their grass sectors behind the north goal.
   vec2 q=vec2(2.79-e.x,-p.y-5.86);float r=length(q);
   float sector=max(max(r-2.15,.45-r),max(-q.y+.05,(q.y-.87*q.x)/1.325));
   vec3 grass=vec3(.150,.205,.050);
   c=mix(c,grass,cover(sector)*step(p.y,-5.7));
   c=mix(c,vec3(.03,.022,.02),cover(r-.107));
   line*=1.-cover(sector);
   // Turf stops at the inner lane, so its corners follow the bend.
   float turf=max(rect(p,vec2(0.),vec2(3.66,5.55)),inner+.03),t=cover(turf);
   vec3 lawn=mix(vec3(.026,.078,.036),vec3(.034,.094,.042),smoothstep(-.02,.02,sin(p.y*5.98)*.16));
   c=mix(c,lawn,t);
   float w=.006,g=5.25-e.y;
   float pitch=stripe(frame(p,vec2(0.),vec2(3.4,5.25),w),w);
   pitch=max(pitch,stripe(p.y,w)*step(e.x,3.4));
   pitch=max(pitch,stripe(length(p)-.915,w));
   pitch=max(pitch,max(stripe(g-1.65,w)*step(e.x,2.016),stripe(e.x-2.016,w)*step(0.,g)*step(g,1.65)));
   pitch=max(pitch,max(stripe(g-.55,w)*step(e.x,.916),stripe(e.x-.916,w)*step(0.,g)*step(g,.55)));
   pitch=max(pitch,stripe(length(vec2(p.x,g-1.1))-.915,w)*step(1.65,g));
   pitch=max(pitch,max(cover(length(p)-.012),cover(length(vec2(p.x,g-1.1))-.012)));
   float fine=vn(vW.xz*150.)*.5+vn(vW.xz*47.)*.5,broad=fbm(vW.xz*1.3);
   c*=.80+.24*broad+.24*fine;
   c=mix(c,vec3(.62,.60,.54),line*.86*(1.-t));c=mix(c,vec3(.72,.75,.70),pitch*.9);
   diffuseColor.rgb*=c;
  }`)
 }
 mat.customProgramCacheKey=()=>'stadium';mat.userData.aged=true
 return mat
}
function buildStadium(){
 const field=new T.Group();field.position.set(points[13][0],fieldLevel,points[13][1]);field.rotation.y=stadium.angle;scene.add(field);field.updateMatrixWorld(true)
 const white=flatMat(0xeceeea,.45,.1),steel=flatMat(0x9aa1a3,.4,.5),dark=flatMat(0x33383a,.7)
 // Edge kerb down into the soil: nothing shows under the painted surface.
 {
  // Where the road bank stands higher the kerb becomes a low retaining wall.
  const q=[],ring=apronShape.points.flatMap((a,i,l)=>{const b=l[(i+1)%l.length],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.2);return Array.from({length:n},(_,j)=>[mix(a[0],b[0],j/n),mix(a[1],b[1],j/n)])})
  const top=ring.map(([x,z],i)=>{
   const [u,v]=ring[(i+1)%ring.length],[m,n]=ring[(i||ring.length)-1],l=Math.hypot(u-m,v-n),a=x+(v-n)/l*.05,b=z-(u-m)/l*.05
   return yardGap(standShape,x,z)<.1?fieldLevel+.008:Math.max(fieldLevel+.008,Math.min(fieldLevel+.35,Math.max(terrainSurface(x,z),terrainSurface(a,b))+.012))
  })
  ring.forEach(([x,z],i)=>{
   const k=(i+1)%ring.length,[u,v]=ring[k],l=Math.hypot(u-x,v-z),nx=(v-z)/l*.022,nz=-(u-x)/l*.022,a=top[i],c=top[k],b=fieldLevel-.3
   for(const s of [-1,1])q.push([[x+s*nx,b,z+s*nz],[u+s*nx,b,v+s*nz],[u+s*nx,c,v+s*nz],[x+s*nx,a,z+s*nz]])
   q.push([[x-nx,a,z-nz],[u-nx,c,v-nz],[u+nx,c,v+nz],[x+nx,a,z+nz]])
  })
  sheet(scene,q,flatMat(0xb4b2a8,.9)).userData.id=13
 }
 const mesh=(size,line)=>{
  const t=paint(64,64,c=>{c.clearRect(0,0,64,64);c.strokeStyle='#fff';c.lineWidth=line;c.strokeRect(0,0,64,64)})
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/size,1/size);t.anisotropy=8
  return new T.MeshStandardMaterial({map:t,transparent:true,side:T.DoubleSide,depthWrite:false,roughness:.8})
 }
 // Free-standing goals, 7.32 x 2.44 m, with raked stays and a full net.
 const net=mesh(.013,5)
 for(const s of [-1,1]){
  const g=new T.Group();g.position.z=s*5.256;g.rotation.y=s>0?0:Math.PI;field.add(g);g.updateMatrixWorld(true)
  const w=.372,h=.25,top=.09,deep=.2,r=.0062,t=.0038
  for(const x of [-w,w]){
   tube(g,[x,0,0],[x,h,0],r,white);tube(g,[x,h,0],[x,h,top],t,white);tube(g,[x,h,top],[x,.004,deep],t,white);tube(g,[x,.004,0],[x,.004,deep],t,white)
   tube(g,[x,h*.55,0],[x,h*.55,top+(deep-top)*.45],t*.8,white)
   block(g,x,h,0,.0066,.0066,.0066,white,new T.SphereGeometry(1,10,8))
   sheet(g,[[[x,.004,0],[x,.004,deep],[x,h,top],[x,h,0]]],net,false)
  }
  tube(g,[-w,h,0],[w,h,0],r,white);tube(g,[-w,h,top],[w,h,top],t,white);tube(g,[-w,.004,deep],[w,.004,deep],t,white)
  sheet(g,[[[-w,h,0],[w,h,0],[w,h,top],[-w,h,top]],[[-w,.004,deep],[w,.004,deep],[w,h,top],[-w,h,top]]],net,false)
  for(const x of [-w,w])obstruct(g,x,deep/2,.012,deep)
  obstruct(g,0,deep,w*2,.012)
 }
 // Two portable hoops face each other inside the south bend.
 const pad=flatMat(0x1f7a56,.7),glass=new T.MeshStandardMaterial({color:0xf2f6f6,transparent:true,opacity:.72,roughness:.25,side:T.DoubleSide}),ringRed=flatMat(0xd2502a,.45,.3),cord=mesh(.011,8)
 for(const [x,turn] of [[-1.62,Math.PI/2],[1.62,-Math.PI/2]]){
  // Local z points from the base towards the board.
  const g=new T.Group();g.position.set(x,0,6.47);g.rotation.y=turn;field.add(g);g.updateMatrixWorld(true)
  block(g,0,.02,0,.105,.03,.2,white);block(g,0,.004,0,.112,.008,.21,dark)
  for(const a of [-1,1])for(const b of [-1,1]){const o=block(g,a*.054,.008,b*.085,.008,.01,.008,dark,cyl);o.rotation.z=Math.PI/2}
  block(g,0,.095,.103,.1,.13,.018,pad)
  for(const a of [-.03,.03]){
   tube(g,[a,.035,.06],[a*.8,.315,.215],.0065,white);tube(g,[a,.035,-.08],[a*.8,.2,.15],.0045,white)
   tube(g,[a*.8,.315,.215],[a*.8,.335,.325],.0055,white);tube(g,[a*.8,.225,.165],[a*.8,.305,.325],.0045,white)
  }
  tube(g,[-.024,.315,.215],[.024,.315,.215],.005,white)
  block(g,0,.3425,.333,.18,.105,.004,glass)
  for(const y of [.29,.395])block(g,0,y,.333,.184,.005,.007,white)
  for(const a of [-.0905,.0905])block(g,a,.3425,.333,.005,.105,.007,white)
  for(const [px,py,pw,ph] of [[0,.305,.059,.0035],[0,.35,.059,.0035],[-.028,.3275,.0035,.045],[.028,.3275,.0035,.045]])block(g,px,py,.336,pw,ph,.002,ringRed)
  const hoop=new T.Mesh(new T.TorusGeometry(.0225,.0014,8,28),ringRed);hoop.rotation.x=Math.PI/2;hoop.position.set(0,.305,.363);hoop.castShadow=true;g.add(hoop)
  block(g,0,.305,.338,.016,.01,.01,ringRed)
  const basket=new T.Mesh(new T.CylinderGeometry(.0225,.013,.042,20,1,true),cord);basket.position.set(0,.284,.363)
  basket.geometry.attributes.uv.array.forEach((v,i,a)=>a[i]=v*(i%2?.042:.14));g.add(basket)
  obstruct(g,0,.02,.115,.24)
 }
 buildWashstand(steel);buildStand()
}
// Washstand at the foot of the south slope. The curved green shelter is seen in
// Roadview; the basin and taps below it are hidden there, so they are estimates.
function buildWashstand(steel){
 const g=new T.Group();g.position.set(-2.68,fieldLevel,4.16);g.rotation.y=Math.PI+.12;scene.add(g);g.updateMatrixWorld(true)
 const film=new T.MeshStandardMaterial({color:0x2d6a68,transparent:true,opacity:.74,roughness:.3,side:T.DoubleSide}),half=.34,n=9
 const arc=Array.from({length:n+1},(_,j)=>{const a=j/n*1.62;return [.10+.155*Math.sin(a),-.115+.235*(1-Math.cos(a))]})
 sheet(g,arc.slice(1).map((b,j)=>{const a=arc[j];return [[-half,a[0],a[1]],[half,a[0],a[1]],[half,b[0],b[1]],[-half,b[0],b[1]]]}),film)
 for(let j=0;j<=6;j++){
  const x=(j/3-1)*half;arc.slice(1).forEach((b,i)=>tube(g,[x,...arc[i]],[x,...b],.0032,steel))
  tube(g,[x,0,-.115],[x,.10,-.115],.0036,steel)
 }
 for(const x of [-half,half])tube(g,[x,0,.10],[x,.252,.10],.0036,steel)
 for(const p of [arc[0],arc[4],arc[n]])tube(g,[-half,...p],[half,...p],.0032,steel)
 const concrete=flatMat(0xc3c1b7,.9),bowl=flatMat(0xaab2b4,.3,.7),chrome=flatMat(0xd8dcdd,.2,.85)
 block(g,0,.006,0,.64,.012,.2,concrete)
 for(const x of [-.22,0,.22])block(g,x,.038,0,.03,.055,.06,concrete)
 for(const z of [-.036,.036])block(g,0,.074,z,.54,.022,.006,concrete)
 for(const x of [-.267,.267])block(g,x,.074,0,.006,.022,.078,concrete)
 block(g,0,.066,0,.54,.006,.078,bowl)
 tube(g,[-.25,.116,-.03],[.25,.116,-.03],.0026,chrome)
 for(const x of [-.25,.25])tube(g,[x,.012,-.03],[x,.116,-.03],.0026,chrome)
 for(let j=0;j<6;j++){
  const x=(j-2.5)*.085
  tube(g,[x,.116,-.03],[x,.114,-.004],.0022,chrome);tube(g,[x,.114,-.004],[x,.102,-.004],.0022,chrome);tube(g,[x-.007,.122,-.022],[x+.007,.122,-.022],.0016,chrome)
 }
 obstruct(g,0,0,.56,.09);obstruct(g,0,-.115,half*2,.01)
}
// --- Grandstand ------------------------------------------------------------
function buildStand(){
 const N=96,n=stand.rows,deck=fieldLevel+stand.deck,rise=stand.rise,y=j=>deck+(j+1)*rise,topLevel=y(n-1)
 const line=list=>new T.CatmullRomCurve3(list.map(([x,z])=>new T.Vector3(x,0,z))).getSpacedPoints(N).map(p=>[p.x,p.z])
 const wall=line(standWall),seat=line(standInner),back=line(standOuter)
 const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)],at=(k,t)=>lerp(seat[k],back[k],t)
 const near=(list,p)=>{const [x,z]=project(p);let best=0;list.forEach((q,k)=>{if(Math.hypot(q[0]-x,q[1]-z)<Math.hypot(list[best][0]-x,list[best][1]-z))best=k});return best}
 const add=(quads,mat,walk)=>{const o=sheet(scene,quads,mat);o.userData.id=13;targets.push(o);if(walk){o.userData.walkable=true;surfaces.push(o)}return o}
 const v=([x,z],h)=>[x,h,z]
 const concrete=aged(flatMat(0xcfcdc3,.92,0),.9),painted=aged(flatMat(0xe4e6e3,.85,0),.7),plank=aged(flatMat(0xcdbd98,.85,0),1.2),lane=aged(flatMat(0xa4b3b8,.9,0),.8)
 // Aisles between the blocks, as seen from above.
 const aisles=[[525,413],[516,434.5],[513,462],[519,490],[528,518],[550,573],[557,602.5],[565,632],[578,660],[601,684]].map(p=>near(back,p)).map(k=>Math.min(k,N-1))
 const cells=Array.from({length:N},(_,k)=>k),rows=Array.from({length:n},(_,j)=>j),middle=5
 // Steps up from the field, set into the wall between the storerooms.
 const gaps=[[536,475,-1],[549.5,512.5,1],[561,546.5,1],[579,596,1],[592,634,1]].map(([a,b,side])=>({k:near(wall,[a,b])-2,side,in:side>0?.2:0}))
 const gapOf=k=>gaps.find(g=>k>=g.k&&k<g.k+5)
 const recess=(k,g)=>{const d=Math.hypot(seat[k][0]-wall[k][0],seat[k][1]-wall[k][1]);return lerp(wall[k],seat[k],Math.min(.94,(g?.in||0)/d))}
 add(cells.map(k=>{const g=gapOf(k);return [v(recess(k,g),deck),v(recess(k+1,g),deck),v(seat[k+1],deck),v(seat[k],deck)]}),concrete,true)
 add(rows.flatMap(j=>cells.map(k=>[v(at(k,j/n),y(j)),v(at(k+1,j/n),y(j)),v(at(k+1,(j+1)/n),y(j)),v(at(k,(j+1)/n),y(j))])),concrete,true)
 add(rows.flatMap(j=>cells.map(k=>[v(at(k,j/n),y(j)-rise),v(at(k+1,j/n),y(j)-rise),v(at(k+1,j/n),y(j)),v(at(k,j/n),y(j))])),concrete)
 add(cells.map(k=>[v(back[k],topLevel-.6),v(back[k+1],topLevel-.6),v(back[k+1],topLevel),v(back[k],topLevel)]),concrete)
 // Closed ends.
 for(const k of [0,N])add([[v(wall[k],fieldLevel-.2),v(seat[k],fieldLevel-.2),v(seat[k],deck),v(wall[k],deck)],...rows.map(j=>[v(at(k,j/n),fieldLevel-.2),v(at(k,(j+1)/n),fieldLevel-.2),v(at(k,(j+1)/n),y(j)),v(at(k,j/n),y(j))])],painted)
 // Seat boards on every row, open at the aisles and the walkway halfway up.
 const seats=[],edge=[],way=[]
 for(const j of rows)for(const k of cells){
  const aisle=aisles.includes(k)
  if(aisle||j===middle){way.push([v(at(k,j/n),y(j)+.002),v(at(k+1,j/n),y(j)+.002),v(at(k+1,(j+1)/n),y(j)+.002),v(at(k,(j+1)/n),y(j)+.002)]);continue}
  const a=(j+.04)/n,b=(j+.46)/n,h=y(j)+.008
  seats.push([v(at(k,a),h),v(at(k+1,a),h),v(at(k+1,b),h),v(at(k,b),h)]);edge.push([v(at(k,a),h-.012),v(at(k+1,a),h-.012),v(at(k+1,a),h),v(at(k,a),h)])
 }
 add(seats,plank);add(edge,plank);add(way,lane)
 // Half steps in the aisles.
 for(const k of aisles)for(const j of rows){
  const p=lerp(at(k,(j-.24)/n),at(k+1,(j-.24)/n),.5),q=lerp(back[k],back[k+1],.5),l=Math.hypot(at(k+1,0)[0]-at(k,0)[0],at(k+1,0)[1]-at(k,0)[1])
  const o=box(p[0],y(j)-rise,p[1],l*.8,rise/2,.045,0xb9bdb9,13);o.rotation.y=Math.atan2(q[0]-p[0],q[1]-p[1]);o.userData.walkable=true;surfaces.push(o)
 }
 // Painted front wall with a low parapet; it also stops the visitor.
 const block2=(a,b,trim0=0,trim1=0)=>{
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),c=lerp(a,b,.5+(trim0-trim1)/2/l)
  walls.push({visible:true,position:new T.Vector3(c[0],0,c[1]),rotation:{y:Math.atan2(b[0]-a[0],b[1]-a[1])},scale:{x:.02,z:l-trim0-trim1}})
 }
 const face=[],cap=[],drop=fieldLevel-.2,lip=.03
 const run=(a,b)=>{
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l*.016,nz=-(b[0]-a[0])/l*.016,s=nx*(seat[40][0]-wall[40][0])+nz*(seat[40][1]-wall[40][1])>0?1:-1
  const c=[a[0]+s*nx,a[1]+s*nz],d=[b[0]+s*nx,b[1]+s*nz]
  face.push([v(a,drop),v(b,drop),v(b,deck+lip),v(a,deck+lip)],[v(c,deck),v(d,deck),v(d,deck+lip),v(c,deck+lip)]);cap.push([v(a,deck+lip),v(b,deck+lip),v(d,deck+lip),v(c,deck+lip)])
 }
 for(const k of cells)if(!gapOf(k)){run(wall[k],wall[k+1]);block2(wall[k],wall[k+1])}
 const tread=flatMat(0xb9bfc0,.5,.45),rail=flatMat(0xf0f1ee,.45,.2)
 for(const g of gaps){
  const a=wall[g.k],b=wall[g.k+5],l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l
  let nx=dz,nz=-dx;if(nx*(seat[g.k][0]-a[0])+nz*(seat[g.k][1]-a[1])<0){nx=-nx;nz=-nz}
  const p=(u,s,h)=>[a[0]+dx*u+nx*s,h,a[1]+dz*u+nz*s],flat=q=>[q[0],q[2]],mid=g.side*.08,start=g.side>0?.17:.02,climb=l-.17-start,count=14,turn=Math.atan2(dx,dz)
  if(g.in){
   // Recess: side cheeks and the wall behind the flight.
   for(const k of [g.k,g.k+5])face.push([v(wall[k],drop),v(recess(k,g),drop),v(recess(k,g),deck),v(wall[k],deck)])
   for(let k=g.k;k<g.k+5;k++)face.push([v(recess(k,g),drop),v(recess(k+1,g),drop),v(recess(k+1,g),deck),v(recess(k,g),deck)])
   block2(flat(p(0,.2,0)),flat(p(l,.2,0)),0,.17)
  }else{
   for(let k=g.k;k<g.k+5;k++)face.push([v(wall[k],drop),v(wall[k+1],drop),v(wall[k+1],deck),v(wall[k],deck)])
   block2(a,b,0,.17)
  }
  for(let j=0;j<count;j++){
   const h=fieldLevel+(j+1)/count*stand.deck,c=p((j+.5)/count*climb+start,mid,0),o=box(c[0],h-.012,c[2],.13,.012,climb/count+.006,0xb9bfc0,13)
   o.material=tread;o.rotation.y=turn;o.userData.walkable=true;surfaces.push(o)
  }
  const c=p(l-.085,mid,0),o=box(c[0],deck-.014,c[2],.165,.014,.175,0xb9bfc0,13);o.material=tread;o.rotation.y=turn;o.userData.walkable=true;surfaces.push(o)
  if(g.in){const c=p(l-.085,.2,0),o=box(c[0],deck-.016,c[2],.14,.014,.175,0xb9bfc0,13);o.material=tread;o.rotation.y=turn;o.userData.walkable=true;surfaces.push(o)}
  for(const s of [mid-.068,mid+.068]){
   tube(scene,p(start,s,fieldLevel+.012),p(start+climb,s,deck-.012),.007,rail)
   // Handrail only on the open side.
   if((s-mid)*g.side>0)continue
   for(const lift of [.1,.055])tube(scene,p(start,s,fieldLevel+lift),p(start+climb,s,deck+lift),.0036,rail)
   for(let j=0;j<=5;j++)tube(scene,p(start+climb*j/5,s,fieldLevel+stand.deck*j/5),p(start+climb*j/5,s,fieldLevel+stand.deck*j/5+.1),.0036,rail)
   for(const lift of [.1,.055])tube(scene,p(start+climb,s,deck+lift),p(l,s,deck+lift),.0036,rail)
   tube(scene,p(l,s,deck-.25),p(l,s,deck+.1),.005,rail)
  }
 }
 add(face,painted);add(cap,concrete)
 // Doors and windows of the rooms under the seats. Openings sit at a pixel on
 // the wall line; the mural and window order follow Roadview.
 const fit=(p,w,h,low,mat,out=.004)=>{
  const k=Math.min(N-1,near(wall,p)),a=wall[k],b=wall[k+1],t=Math.atan2(b[0]-a[0],b[1]-a[1]),g=new T.Group()
  g.position.set(...v(lerp(a,b,.5),fieldLevel));g.rotation.y=t+(Math.cos(t)*(seat[k][0]-a[0])-Math.sin(t)*(seat[k][1]-a[1])>0?-Math.PI/2:Math.PI/2)
  scene.add(g);block(g,0,low+h/2,out/2,w,h,out,mat);return g
 }
 const glassDark=flatMat(0x2c3840,.25,.3),frame=flatMat(0xc7ccca,.5,.3),door=flatMat(0x8d989b,.55,.3)
 const window2=(p,w,h,low)=>{const g=fit(p,w,h,low,frame,.005);const m=Math.max(1,Math.round(w/.08));for(let j=0;j<m;j++)block(g,((j+.5)/m-.5)*(w-.008),low+h/2,.004,(w-.008)/m-.006,h-.012,.004,glassDark)}
 for(const p of [[537,484],[539,489]])window2(p,.075,.07,.11)
 window2([552,522],.17,.08,.12)
 for(const p of [[557,537],[568.6,566],[571,573],[573.6,582],[583,607],[587,620]])window2(p,.06,.032,.185)
 for(const p of [[541.5,497],[545,505.5],[556,532],[570,575],[584,611]]){
  const g=fit(p,.18,.21,0,door,.006);block(g,0,.105,.0065,.003,.2,.003,dark2);block(g,0,.213,.004,.19,.008,.009,frame);for(const s of [-.012,.012])block(g,s,.1,.008,.004,.022,.004,frame)
 }
 {
  // Green sail-like mural.
  const art=new T.MeshStandardMaterial({roughness:.8,map:paint(256,160,c=>{
   c.fillStyle='#e4e6e3';c.fillRect(0,0,256,160);c.fillStyle='#2c9a7c'
   for(const [x,s] of [[28,1],[96,.86],[160,.72]]){c.beginPath();c.moveTo(x,140);c.quadraticCurveTo(x+8*s,60,x+58*s,140-112*s);c.quadraticCurveTo(x+44*s,90,x+60*s,140);c.closePath();c.fill()}
   c.fillRect(20,144,214,6)
  })})
  fit([565.5,556.5],.3,.19,.03,art,.003)
 }
 // Grey steel store standing against the wall.
 {
  const [x,z]=project([536.2,448]),g=new T.Group();g.position.set(x,fieldLevel,z);g.rotation.y=Math.PI/2-.06;scene.add(g);g.updateMatrixWorld(true)
  const shell=flatMat(0x9b9c98,.6,.35),seam=flatMat(0x7d7f7c,.6,.35)
  block(g,0,.118,0,.34,.236,.3,shell);block(g,0,.24,0,.36,.01,.32,seam)
  for(let j=-4;j<=4;j++)for(const s of [-1,1]){if(s<0||Math.abs(j)>2)block(g,j*.04,.118,s*.151,.004,.23,.004,seam)}
  for(let j=-3;j<=3;j++)for(const s of [-1,1])block(g,s*.171,.118,j*.042,.004,.23,.004,seam)
  block(g,0,.105,.151,.19,.205,.005,seam);for(const s of [-1,1]){block(g,s*.046,.104,.154,.088,.196,.004,shell);block(g,s*.012,.1,.158,.004,.024,.005,dark2)}
  obstruct(g,0,0,.36,.32)
 }
 // Arched membrane over the middle block. It spans along the stand on two
 // steel trusses, stayed back to footings on the bank.
 {
  const A=project([536.5,547.5]),B=project([549.5,573]),span=Math.hypot(B[0]-A[0],B[1]-A[1]),g=new T.Group()
  g.position.set((A[0]+B[0])/2,topLevel,(A[1]+B[1])/2);g.rotation.y=Math.atan2(B[0]-A[0],B[1]-A[1])-Math.PI/2;scene.add(g);g.updateMatrixWorld(true)
  // Local x runs along the stand; front is the sign of local z facing the field.
  const f=Math.sign(new T.Vector3(points[13][0],topLevel,points[13][1]).applyMatrix4(g.matrixWorld.clone().invert()).z)
  const half=span/2,deep=.31,low=.27,high=.26
  const skin=(u,w)=>[u*half*(1-.05*w*w),low+high*(1-u*u)-.03*(1-w*w)*(1-.3*u*u)+w*.02,f*w*deep*(w>0?1+.22*(1-u*u):1)]
  const quads=[],m=18
  for(let i=0;i<m;i++)for(let j=0;j<6;j++){const a=i/m*2-1,b=(i+1)/m*2-1,c=j/3-1,d=(j+1)/3-1;quads.push([skin(a,c),skin(b,c),skin(b,d),skin(a,d)])}
  const film=new T.MeshStandardMaterial({color:0xf3f4f1,roughness:.55,side:T.DoubleSide,emissive:0xf3f4f1,emissiveIntensity:.03}),canopy=sheet(g,quads,film)
  smooth(canopy)
  for(const w of [-1,1]){
   const top=i=>skin(i/12*2-1,w).map((q,j)=>j===1?q-.006:q),under=i=>{const q=skin(i/12*2-1,w);return [q[0],q[1]-.05,q[2]-f*w*.03]}
   for(let i=0;i<12;i++){tube(g,top(i),top(i+1),.0045,white2);tube(g,under(i),under(i+1),.004,white2);tube(g,under(i),top(i+1),.0025,white2);tube(g,top(i),under(i),.0025,white2)}
   tube(g,top(12),under(12),.0025,white2)
  }
  const world=p=>{const [x,z]=project(p),q=g.worldToLocal(new T.Vector3(x,ground(x,z),z));return [q.x,q.y,q.z]}
  const feet=[world([528.2,545]),world([539.9,582.1])]
  for(const [s,foot] of [[-1,feet[0]],[1,feet[1]]]){
   const end=foot[0]*s>0?s:-s,corner=w=>{const q=skin(end,w);return [q[0],q[1]-.03,q[2]]}
   for(const w of [-1,1])tube(g,corner(w),foot,.0055,white2)
   // Front legs stand on the upper rows.
   const c=corner(1),p=g.localToWorld(new T.Vector3(...c)),drop=-(1-Math.min(1,Math.max(0,.5)))*rise*5
   tube(g,c,[c[0],drop-.02,c[2]],.007,white2);const e=corner(-1);tube(g,e,[e[0],-.05,e[2]],.007,white2)
   tube(g,[c[0],drop+.1,c[2]],[e[0],e[1],e[2]],.004,white2)
   block(g,foot[0],foot[1]+.01,foot[2],.11,.09,.11,concrete)
   walls.push({visible:true,position:p,rotation:{y:0},scale:{x:.02,z:.02}})
  }
 }
}
const white2=flatMat(0xf0f1ee,.4,.25),dark2=flatMat(0x3a4042,.6)
// Shared normals for a curved sheet built from separate quads.
function smooth(o){
 const p=o.geometry.attributes.position,n=o.geometry.attributes.normal,sum=new Map(),key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(4)).join()
 for(let i=0;i<p.count;i++){const k=key(i),s=sum.get(k)||new T.Vector3();s.add(new T.Vector3().fromBufferAttribute(n,i));sum.set(k,s)}
 for(let i=0;i<p.count;i++){const s=sum.get(key(i)).clone().normalize();n.setXYZ(i,s.x,s.y,s.z)}
}
