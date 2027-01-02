// Photographic pass: ground cover, planting, surrounding hills, athletics
// surfaces and weathering. Colours and layout were compared by eye with public
// aerial and street imagery (July 2025); no map imagery is embedded here.

// One raster of everything that is paved or built, 27 px per 10 m.
const maskSize=2048,maskScale=maskSize/76,maskCanvas=document.createElement('canvas')
maskCanvas.width=maskCanvas.height=maskSize
const maskPen=maskCanvas.getContext('2d',{willReadFrequently:true})
maskPen.fillStyle='#000';maskPen.fillRect(0,0,maskSize,maskSize)
maskPen.setTransform(maskScale,0,0,maskScale,maskSize/2,maskSize/2)
maskPen.fillStyle=maskPen.strokeStyle='#f00';maskPen.lineJoin='round'
function maskLine(points,width){
 maskPen.lineWidth=width;maskPen.beginPath()
 points.forEach((p,i)=>i?maskPen.lineTo(p.x,p.z):maskPen.moveTo(p.x,p.z));maskPen.stroke()
}
function maskRect(x,z,w,d,a=0){
 maskPen.save();maskPen.translate(x,z);maskPen.rotate(-a);maskPen.fillRect(-w,-d,2*w,2*d);maskPen.restore()
}
streets.forEach(({samples,width},i)=>maskLine(samples,width+(i===14?.04:.1)))
for(const [curve,width] of strips)maskLine(curve.getSpacedPoints(24),width)
for(const f of foundations)maskRect(f[0],f[1],f[3]+.06,f[4]+.06,f[5])
for(const id of [lowerLotId,futsalId,basketId,boothId,stairsId,hillStairsId]){const [x,z,,w,d,a]=northSites[id];maskRect(x,z,w,d,a)}
maskRect(lotBounds[0],lotBounds[1],lotBounds[3],lotBounds[4],lotBounds[5])
maskRect(upperLotBounds[0],upperLotBounds[1],upperLotBounds[3],upperLotBounds[4],upperLotBounds[5])
for(const y of yards){maskPen.beginPath();y.points.forEach(([x,z],i)=>i?maskPen.lineTo(x,z):maskPen.moveTo(x,z));maskPen.closePath();maskPen.fill()}
maskPen.beginPath();standRing.forEach(([x,z],i)=>i?maskPen.lineTo(x,z):maskPen.moveTo(x,z));maskPen.closePath();maskPen.fill()
maskRect(...points[16],1.2,1.45,-.49);maskRect(...project([1085,400]),2.1,3,.42);for(const e of extras)maskRect(...e.p,e.u/2+.05,e.v/2+.05,e.angle)
maskRect(...points[17],3.55,3.1,.68);maskRect(points[17][0]-4.75*Math.sin(.68),points[17][1]-4.75*Math.cos(.68),3.5,1.8,.68);maskRect(...points[12],6.75,3.5,.66);maskRect(theatre.focus[0]+3.75*Math.sin(theatre.angle),theatre.focus[1]+3.75*Math.cos(theatre.angle),2,1.15,theatre.angle);maskRect(...points[14],1.15,1.05,theatre.stage)
for(const f of extraFootprints)maskRect(...f)
for(const f of flights)maskRect(f[0],f[1],f[3]+.1,f[4]+.1,f[5])
maskPen.beginPath();apronShape.points.forEach(([x,z],i)=>i?maskPen.lineTo(x,z):maskPen.moveTo(x,z));maskPen.closePath();maskPen.fill()
maskPen.strokeStyle='#fff';maskPen.lineWidth=.16;maskPen.stroke()
const maskData=maskPen.getImageData(0,0,maskSize,maskSize).data
function builtAt(x,z){
 const u=Math.floor((x+38)*maskScale),v=Math.floor((z+38)*maskScale)
 return u>=0&&v>=0&&u<maskSize&&v<maskSize&&maskData[(v*maskSize+u)*4]>60
}
function builtNear(x,z,r){
 if(builtAt(x,z))return true
 for(let j=0;j<12;j++)if(builtAt(x+r*Math.cos(j*.5236),z+r*Math.sin(j*.5236)))return true
 return false
}
// The south east building (labelled 나비에로 on Kakao Map), its court and deck.
const annexe=[...project([1005,930]),1.45,2.4,-.3]
const purpleCourt=[...project([1015,1018]),1.3,1.75,.12]
const southDeck=[...project([1028,1104]),.95,2.4,.36]

// --- Hills beyond the surveyed square -------------------------------------
const wave=(x,z)=>Math.sin(x*.13+1.7)*Math.cos(z*.11-.4)+.5*Math.sin(x*.29-z*.21)+.25*Math.sin(x*.61+z*.53)
const northRoad=new T.CatmullRomCurve3([[38.2,-20.7],[43.4,-27],[50.6,-36],[62,-49],[84,-74],[120,-110]].map(([x,z])=>new T.Vector3(x,0,z)))
const northRoadLine=northRoad.getSpacedPoints(160)
const outerRoads=[[northRoadLine,streets[13].samples[0].level]]
function outerRoadGap(x,z){
 let best=Infinity,level=0
 for(const [line,h] of outerRoads)for(const p of line){const d=(p.x-x)**2+(p.z-z)**2;if(d<best){best=d;level=h}}
 return [Math.sqrt(best),level]
}
function outerGround(x,z){
 const a=T.MathUtils.clamp(x,-38,38),b=T.MathUtils.clamp(z,-38,38),d=Math.hypot(x-a,z-b)
 let h=terrainSurface(a,b)+T.MathUtils.smoothstep(d,0,45)*(3.4+2.6*wave(x,z))
 const [gap,level]=outerRoadGap(x,z)
 return d>0?mix(level-.06,h,T.MathUtils.smoothstep(gap,.95,9)):h
}
const outerGeo=new T.PlaneGeometry(304,304,152,152).rotateX(-Math.PI/2)
{
 const p=outerGeo.attributes.position,keep=[],index=outerGeo.index.array
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),inside=Math.max(Math.abs(x),Math.abs(z))<38
  p.setY(i,inside?terrainSurface(x,z)-.6:outerGround(x,z)-(Math.max(Math.abs(x),Math.abs(z))<39?.01:0))
 }
 for(let i=0;i<index.length;i+=3){
  const inner=[0,1,2].every(k=>Math.max(Math.abs(p.getX(index[i+k])),Math.abs(p.getZ(index[i+k])))<38)
  if(!inner)keep.push(index[i],index[i+1],index[i+2])
 }
 outerGeo.setIndex(keep);outerGeo.computeVertexNormals()
}

// --- Planting --------------------------------------------------------------
const plantCells=new Map()
function roomFor(x,z,gap){
 const u=Math.floor(x),v=Math.floor(z)
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const [p,q] of plantCells.get((u+a)*999+v+b)||[])if(Math.hypot(p-x,q-z)<gap)return false
 return true
}
function claim(x,z){
 const key=Math.floor(x)*999+Math.floor(z)
 if(!plantCells.has(key))plantCells.set(key,[])
 plantCells.get(key).push([x,z])
}
const tourLine=gateWalk.getSpacedPoints(120)
// Doors at the back of the AI building and at the cafe.
const openSpots=[...railGaps.map(project),project([730,302]),project([733,312]),project([727,320]),
 // The planted bank by the AI building has no trees.
 ...[[520,320],[528,305],[534,311],[537,299],[542,290]].map(project)]
const quiet=(x,z)=>inGarden(x,z)||openSpots.some(([a,b])=>Math.hypot(a-x,b-z)<.75)||tourLine.some(p=>Math.hypot(p.x-x,p.z-z)<.34)||doors.some(({door,normal})=>{
 const a=(x-door.x)*normal.x+(z-door.z)*normal.z,b=(x-door.x)*normal.z-(z-door.z)*normal.x
 return a>-.3&&a<3.4&&Math.abs(b)<1.15
})||Object.values(viewSpots).some(({target,normal})=>{
 const a=(x-target.x)*normal.x+(z-target.z)*normal.z,b=(x-target.x)*normal.z-(z-target.z)*normal.x
 return a>-.2&&a<3.6&&Math.abs(b)<.55+a*.42
})||padDistance(x,z,annexe.toSpliced(2,0,0))<.35||[purpleCourt,southDeck].some(s=>padDistance(x,z,s.toSpliced(2,0,0))<.3)
for(const t of orchard)claim(t.x,t.z)
trees.splice(0,used)
const conifer=(x,z)=>wave(x*1.7+9,z*1.7)>.35||z<-24&&x>-2&&x<16
const chance=lcg(20260)
function addTree(x,z,h,kind,gap){
 if(!roomFor(x,z,gap)||quiet(x,z)||onPaving(x,z))return false
 claim(x,z);plant(x,z,h,kind,false,Math.max(terrainSurface(x,z),ground(x,z)-.05));trees.push([x,z]);return true
}
// Avenue trees line the ring road on both sides, as on the aerial view.
streets.forEach(({samples,width},index)=>{
 if([12,14].includes(index))return
 for(let j=3;j<samples.length-3;j+=5)for(const side of [-1,1]){
  const p=samples[j],v=samples[j+1].clone().sub(p).setY(0).normalize(),o=width/2+.34+chance()*.12
  const x=p.x+side*v.z*o,z=p.z-side*v.x*o
  if(builtNear(x,z,.13)||chance()<.12||index===0&&p.plain||yards.some(y=>yardGap(y,x,z)<.1))continue
  addTree(x,z,.72+chance()*.38,index===11?1:chance()<.75?0:1,.62)
 }
})
const forestTarget=lite?2600:6200
for(let i=0,n=0;i<26000&&n<forestTarget;i++){
 const x=chance()*75-37.5,z=chance()*75-37.5
 if(builtNear(x,z,.4))continue
 // Leave open lawns around buildings, close the canopy away from them.
 const open=builtNear(x,z,1.05),core=x>5&&x<20&&z>-19&&z<-4
 if(chance()<(open?.62:core?.5:0))continue
 const pine=conifer(x,z)?chance()<.8:chance()<.13
 if(addTree(x,z,open?.65+chance()*.45:.85+chance()*.62,pine?2:chance()<.6?0:1,open?.72:.5))n++
}
const ringCount=lite?2600:9500
for(let i=0;i<ringCount;i++){
 const x=chance()*124-62,z=chance()*124-62
 if(Math.max(Math.abs(x),Math.abs(z))<37.6||outerRoadGap(x,z)[0]<1.35)continue
 const y=outerGround(x,z)
 plant(x,z,1+chance()*.6,conifer(x,z)&&chance()<.8?2:chance()<.6?0:1,true,y)
}
growForest()

// --- Ground ----------------------------------------------------------------
// Red: built area with a soft edge. Green: shade and litter below the canopy.
const cover=document.createElement('canvas');cover.width=cover.height=1024
{
 const c=cover.getContext('2d')
 c.fillStyle='#000';c.fillRect(0,0,1024,1024)
 c.filter='blur(3px)';c.drawImage(maskCanvas,0,0,1024,1024);c.filter='none'
 c.globalCompositeOperation='lighter'
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,'rgba(0,150,0,.75)');g.addColorStop(.5,'rgba(0,110,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)')
 c.fillStyle=g
 for(const t of orchard)if(!t.outer){
  const r=t.m.elements[5]*7
  c.setTransform(r,0,0,r,(t.x+38)/76*1024,(t.z+38)/76*1024);c.fillRect(-1,-1,2,2)
 }
}
const coverMap=new T.CanvasTexture(cover);coverMap.flipY=false;coverMap.colorSpace=T.NoColorSpace
const noiseGLSL=`
float h2(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*61.7);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.03+7.1)*.27+vn(p*4.1+3.7)*.15+vn(p*8.3+1.3)*.08;}
`
const worldVarying=s=>{
 s.vertexShader='varying vec3 vW;varying vec3 vWN;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 {vec4 q=vec4(transformed,1.);vec3 k=objectNormal;
 #ifdef USE_INSTANCING
 q=instanceMatrix*q;k=mat3(instanceMatrix)*k;
 #endif
 vW=(modelMatrix*q).xyz;vWN=normalize(mat3(modelMatrix)*k);}`)
}
function groundMaterial(outer){
 const mat=dryGrass.clone()
 mat.color.set(0xffffff);mat.envMapIntensity=.45
 if(outer){mat.normalMap=null;mat.roughnessMap=null;mat.roughness=.95}
 else mat.normalScale.set(.75,.75)
 mat.onBeforeCompile=s=>{
  s.uniforms.coverMap={value:coverMap}
  worldVarying(s)
  s.fragmentShader='varying vec3 vW;varying vec3 vWN;uniform sampler2D coverMap;\n'+noiseGLSL+s.fragmentShader.replace('#include <map_fragment>',`
  vec3 wn=pow(abs(normalize(vWN)),vec3(6.));wn/=wn.x+wn.y+wn.z;
  vec2 p=vW.xz;float broad=fbm(p*.16),mid=fbm(p*.9+4.),fine=fbm(p*7.);
  vec3 a=texture2D(map,p*.93).rgb,b=texture2D(map,mat2(.8,.6,-.6,.8)*p*.37+.3).rgb;
  vec3 t=mix(a,b,.25+.5*smoothstep(.35,.65,mid))*wn.y+texture2D(map,vW.xy*.9).rgb*wn.z+texture2D(map,vW.zy*.9).rgb*wn.x;
  float mean=max(.02,dot(textureLod(map,vec2(.5),20.).rgb,vec3(.33)));
  float lum=clamp(dot(t,vec3(.33))/mean,.25,2.1);
  vec3 grass=mix(vec3(.092,.138,.036),vec3(.170,.196,.068),smoothstep(.3,.72,broad*.6+mid*.4));
  grass=mix(grass,vec3(.205,.182,.088),smoothstep(.56,.78,fine*.5+mid*.5)*.55);
  vec3 litter=mix(vec3(.078,.080,.038),vec3(.135,.112,.066),fine);
  vec2 uvc=p/76.+.5;vec3 cov=${outer?'vec3(0.,.85,0.)':'texture2D(coverMap,uvc).rgb'};
  float shade=smoothstep(.22,.8,cov.g+(fine-.5)*.35);
  vec3 col=mix(grass,litter,shade*.8);
  float rim=smoothstep(.04,.5,cov.r)*smoothstep(.35,.62,fine+.12);
  col=mix(col,vec3(.17,.143,.10),rim*.6);
  float steep=smoothstep(.93,.72,normalize(vWN).y);
  col=mix(col,mix(vec3(.058,.085,.026),vec3(.12,.105,.066),smoothstep(.5,.75,fine)),steep*.65);
  ${outer?'float far=smoothstep(50.,64.,max(abs(p.x),abs(p.y)));float crowns=fbm(p*1.9);col=mix(col,mix(vec3(.018,.032,.010),vec3(.075,.105,.036),smoothstep(.3,.7,crowns)),far);lum=mix(lum,1.,far);':''}
  diffuseColor.rgb=col*mix(.55,1.45,lum*.5)*(.82+.36*mid);`)
 }
 mat.customProgramCacheKey=()=>'ground'+outer
 return mat
}
land.material=groundMaterial(false)
const hills=new T.Mesh(outerGeo,groundMaterial(true));hills.receiveShadow=true;scene.add(hills)
// The public road carries on past both edges of the model.
for(const [line,level] of outerRoads){
 for(const [w,lift,mat] of [[1.96,.012,stone],[1.7,.02,pavement],[.03,.024,new T.MeshStandardMaterial({color:0xd0a02c})]]){
  const p=[],uv=[],index=[]
  line.forEach((q,i)=>{
   const v=line[Math.min(i+1,line.length-1)].clone().sub(line[Math.max(0,i-1)]).normalize()
   for(const k of [-.5,.5]){p.push(q.x+k*w*v.z,level+.083+lift-.02,q.z-k*w*v.x);uv.push((k+.5)*w/.54,i*.9)}
   if(i){const j=i*2;index.push(j-2,j,j+1,j-2,j+1,j-1)}
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals()
  const o=new T.Mesh(g,mat);o.receiveShadow=true;scene.add(o)
 }
}

// --- Grass blades close to the walker --------------------------------------
const bladeTexture=(()=>{
 const random=lcg(77),blades=Array.from({length:46},()=>[random()*256,random()*.5+.42,(random()-.5)*70,4+random()*5,random()])
 const draw=mask=>paint(256,128,c=>{
  c.fillStyle=mask?'#000':'#4c5e27';c.fillRect(0,0,256,128)
  for(const [x,h,lean,w,s] of blades){
   c.fillStyle=mask?'#fff':'hsl('+(70+s*24)+',38%,'+(32+s*20)+'%)'
   c.beginPath();c.moveTo(x-w/2,128);c.quadraticCurveTo(x+lean*.2,128-h*70,x+lean,128-h*122);c.quadraticCurveTo(x+lean*.2+w,128-h*60,x+w/2,128);c.fill()
  }
 })
 const alphaMap=draw(true);alphaMap.colorSpace=T.NoColorSpace
 return {map:draw(false),alphaMap}
})()
const bladeCount=lite?1500:14000,bladeGeo=mergeParts([0,1.05,2.1].map(a=>[new T.PlaneGeometry(1,1).translate(0,.5,0),new T.Matrix4().makeRotationY(a),new T.Color(1,1,1)]))
{const n=bladeGeo.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0)}
const bladeMat=new T.MeshStandardMaterial({...bladeTexture,alphaTest:.4,side:T.DoubleSide,roughness:.9,envMapIntensity:.4})
bladeMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')}
const blades=new T.InstancedMesh(bladeGeo,bladeMat,bladeCount)
blades.frustumCulled=false;blades.receiveShadow=true;blades.visible=false;scene.add(blades)
const coverData=cover.getContext('2d').getImageData(0,0,1024,1024).data
let bladeX=Infinity,bladeZ=Infinity
function scatterGrass(x,z){
 if(Math.hypot(x-bladeX,z-bladeZ)<.45)return
 bladeX=x;bladeZ=z
 // Cells hash to a fixed tuft, so grass stays put while the patch follows.
 const cell=lite?.1:.05,reach=Math.floor(Math.sqrt(bladeCount)/2),m=new T.Matrix4(),tone=new T.Color(),limit=reach*cell
 const cx0=Math.round(x/cell),cz0=Math.round(z/cell);let n=0
 for(let a=-reach;a<reach;a++)for(let b=-reach;b<reach;b++){
  const u=cx0+a,v=cz0+b,random=lcg(((u*73856093^v*19349663)>>>0)%2147483000+3);random()
  const px=(u+random())*cell,pz=(v+random())*cell,d=Math.hypot(px-x,pz-z)
  if(d>limit||Math.abs(px)>37.5||Math.abs(pz)>37.5||builtNear(px,pz,.045))continue
  const shade=coverData[(Math.floor((pz+38)/76*1024)*1024+Math.floor((px+38)/76*1024))*4+1]/255
  if(random()<shade*.8)continue
  const h=(.009+random()*.016)*(1-T.MathUtils.smoothstep(d,limit*.6,limit))
  m.makeRotationY(random()*6.28).scale(new T.Vector3(.05+random()*.035,h,.05)).setPosition(px,terrainSurface(px,pz)-.002,pz)
  blades.setMatrixAt(n,m);blades.setColorAt(n++,tone.setHSL(.2+random()*.07,.25+random()*.2,.62+random()*.25))
 }
 blades.count=n;blades.instanceMatrix.needsUpdate=true;if(blades.instanceColor)blades.instanceColor.needsUpdate=true
}

// --- Athletics stadium (stadium.js) ----------------------------------------
const stadiumMesh=targets.find(o=>o.userData.stadium)
stadiumMesh.material=stadiumPaint()
buildStadium()

// --- South east annexe -----------------------------------------------------
{
 const slab=(site,y,h,color,inset=0)=>{
  const o=box(site[0],y,site[1],2*(site[2]-inset),h,2*(site[3]-inset),color);o.rotation.y=site[4];return o
 }
 const level=Math.max(...[-1,0,1].flatMap(i=>[-1,0,1].map(j=>terrainSurface(annexe[0]+i,annexe[1]+j*2))))
 slab(annexe,level-1.2,1.75,0xb9bab4);slab(annexe,level+.55,.06,0xd3d4ce,-.04);slab(annexe,level+.61,.015,0xc3c4bd,.03)
 const court=Math.max(...[-1,1].flatMap(i=>[-1,1].map(j=>terrainSurface(purpleCourt[0]+i,purpleCourt[1]+j))))
 slab(purpleCourt,court-1,1.02,0xa9a8a0);slab(purpleCourt,court+.02,.015,0x564866,.04)
 const deck=Math.max(...[-2,0,2].map(j=>terrainSurface(southDeck[0]+j*Math.sin(southDeck[4]),southDeck[1]+j*Math.cos(southDeck[4]))))
 slab(southDeck,deck-1.2,1.25,0xc9cac4)
}

// --- Roofs -----------------------------------------------------------------
{
 // Ribbed metal pyramid on the gymnasium instead of stacked slabs.
 const layers=targets.filter(o=>o.userData.dome)
 const first=layers[0],ribs=paint(512,256,c=>{
  c.fillStyle='#a27b3c';c.fillRect(0,0,512,256)
  for(let j=0;j<32;j++){c.fillStyle='#7d5c28';c.fillRect(j*16,0,3,256);c.fillStyle='#c09a58';c.fillRect(j*16+3,0,2,256)}
  const random=lcg(8);for(let j=0;j<120;j++){c.globalAlpha=.06;c.fillStyle='#38301f';c.fillRect(random()*512,0,2+random()*9,256)}
 })
 ribs.wrapS=T.RepeatWrapping
 const w=2.99,d=3.07,t=.72,h=.52,p=[],uv=[],index=[]
 const ring=(a,b,y)=>[[-a,y,b],[a,y,b],[a,y,-b],[-a,y,-b]]
 const low=ring(w,d,0),high=ring(t,t,h)
 for(let i=0;i<4;i++){
  const n=(i+1)%4,k=p.length/3
  p.push(...low[i],...low[n],...high[n],...high[i]);uv.push(0,0,4,0,2.5,1,1.5,1);index.push(k,k+1,k+2,k,k+2,k+3)
 }
 const k=p.length/3;p.push(...high.flat());uv.push(0,0,1,0,1,1,0,1);index.push(k,k+1,k+2,k,k+2,k+3)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals()
 const roof=new T.Mesh(g,new T.MeshStandardMaterial({map:ribs,roughness:.5,metalness:.35}))
 roof.position.copy(first.position);roof.position.y-=.03;roof.rotation.y=first.rotation.y;roof.castShadow=roof.receiveShadow=true
 roof.userData.id=8;scene.add(roof);targets.push(roof)
 for(const o of layers){o.visible=false;scene.remove(o)}
}
{
 // Parapets and rooftop plant break up the flat slabs seen from above.
 const parts=[],plantBoxes=[],random=lcg(515)
 for(const {wall,i,u,v,t} of wings){
  if(i===8&&u>5||wall===stairBlock.wall)continue
  const y=t/2+.08
  const place=(list,x,h,z,w,d,l=y)=>list.push(new T.Matrix4().makeRotationY(wall.rotation.y).setPosition(wall.position).multiply(new T.Matrix4().makeTranslation(x,l+h/2,z)).scale(new T.Vector3(w,h,d)))
  // Skip lengths that run across another wing of the same building.
  const hidden=(x,z)=>{
   const p=new T.Vector3(x,0,z).applyMatrix4(new T.Matrix4().makeRotationY(wall.rotation.y)).add(wall.position)
   return wings.some(o=>o.wall!==wall&&o.i===i&&o.t>=t-.02&&padDistance(p.x,p.z,[o.wall.position.x,o.wall.position.z,0,o.u/2,o.v/2,o.angle])<.02)
  }
  for(const s of [-1,1])for(const [len,across] of [[v,true],[u,false]]){
   const n=Math.ceil(len/.35),d=(len+.09)/n
   for(let k=0;k<n;k++){
    const q=(k+.5)*d-(len+.09)/2,x=across?s*(u/2+.022):q,z=across?q:s*(v/2+.022)
    if(!hidden(x,z))place(parts,x,.1,z,across?.045:d,across?d:.045)
   }
  }
  const n=Math.min(9,Math.floor(u*v/2.2))
  for(let j=0;j<n;j++){
   const w=.09+random()*.1
   place(plantBoxes,(random()-.5)*(u-.5),.07+random()*.07,(random()-.5)*(v-.5),w,w*(.6+random()*.8))
  }
 }
 for(const [list,color] of [[parts,0xb9b8b0],[plantBoxes,0xa2a6a5]]){
  const o=new T.InstancedMesh(cube,aged(new T.MeshStandardMaterial({color,roughness:.8})),list.length)
  list.forEach((m,i)=>o.setMatrixAt(i,m));o.castShadow=o.receiveShadow=true;scene.add(o)
 }
}

// --- Weathering ------------------------------------------------------------
// World-space staining: blotches on horizontal faces, rain streaks on walls.
function aged(mat,amount=1){
 if(mat.userData.aged)return mat
 mat.userData.aged=true
 mat.onBeforeCompile=s=>{
  // A uniform, so every amount shares one shader.
  s.uniforms.agedBy={value:amount}
  worldVarying(s)
  s.fragmentShader='varying vec3 vW;varying vec3 vWN;uniform float agedBy;\n'+noiseGLSL+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {float up=smoothstep(.5,.9,abs(vWN.y));vec2 q=vW.xz;
   float flatStain=fbm(q*2.1)*.6+fbm(q*11.)*.4;
   float side=abs(vWN.x)>abs(vWN.z)?vW.z:vW.x;
   float streak=fbm(vec2(side*13.,vW.y*.9))*.65+fbm(vec2(side*3.,vW.y*4.))*.35;
   float g=mix(streak,flatStain,up)+(vn(vW.xz*260.+vW.y*190.)-.5)*.22;
   diffuseColor.rgb*=1.+agedBy*mix(.42,.75,up)*(g-.52);}`)
 }
 mat.customProgramCacheKey=()=>'aged'
 mat.needsUpdate=true
 return mat
}
for(const [hex,mat] of Object.entries(materials)){
 if([0x2f9e74,0xffc029,0xf7f6ed].includes(+hex))continue
 mat.flatShading=false;mat.roughness=.86;aged(mat)
}
for(const mat of [limestone,trimMetal,frameMat,bluePanel,studentPanel,stone,brick])aged(mat,.8)
for(const mat of elevationMaps.values())aged(mat,.7)
limestone.color.set(0xcfcac0);limestone.roughness=.85
bluePanel.color.set(0x2b7f9c);bluePanel.roughness=.45
pavement.color.set(0xffffff);pavement.color.multiplyScalar(1.18);aged(pavement,.9)
stone.color.set(0xd8d2c6)
for(const mat of [tile,plazaMat,redPaver,walkway])aged(mat,.9)
markings.color.set(0xdedcd4);aged(markings,1.3)
hedge.material.flatShading=false;hedge.visible=false
// Clipped shrubs reuse the leaf cards.
for(let i=0;i<hedge.count;i++){
 const m=new T.Matrix4();hedge.getMatrixAt(i,m)
 const e=m.elements;plantShrub(e[12],e[13],e[14],.12)
}
for(const v of [...clippedShrubs,...hedges])plantShrub(...v)
// No shrub on a lane or inside a building.
function plantShrub(x,y,z,r){
 for(const p of roadGrid.get(cell(x,z))||[])if((p.x-x)**2+(p.z-z)**2<(streets[p.road].width/2+.03)**2)return
 if(foundations.some(f=>{const dx=x-f[0],dz=z-f[1],c=Math.cos(f[5]),s=Math.sin(f[5]);return Math.abs(dx*c-dz*s)<f[3]&&Math.abs(dx*s+dz*c)<f[4]}))return
 // Clipped pads of a pine may reach out over a footway, a bush may not stand on it.
 if(y<terrainSurface(x,z)+.2&&onPaving(x,z,0))return
 (plantShrub.list??=[]).push(new T.Matrix4().makeRotationY(x*37%6).scale(new T.Vector3(r,r*.85,r)).setPosition(x,y-.045,z))
}
{
 const random=lcg(99)
 // Undergrowth along the wooded edges.
 for(let i=0,n=0;i<30000&&n<(lite?500:3200);i++){
  const x=random()*74-37,z=random()*74-37
  if(builtNear(x,z,.1)||!builtNear(x,z,.62)||quiet(x,z))continue
  if(random()<.35)continue
  n++;plantShrub(x,terrainSurface(x,z)+.03,z,.10+random()*.13)
 }
 const shrub=(()=>{
  const p=[],n=[],u=[],c=[],q=new T.Quaternion(),a=new T.Vector3(),b=new T.Vector3(),Z=new T.Vector3(0,0,1)
  for(let i=0;i<34;i++){
   const h=random(),t=random()*6.28,s=Math.sqrt(1-h*h),N=new T.Vector3(s*Math.cos(t),h,s*Math.sin(t)),P=N.clone().multiplyScalar(.62)
   q.setFromUnitVectors(Z,N.clone().add(new T.Vector3(random()-.5,random()-.5,random()-.5)).normalize())
   a.set(.52,0,0).applyQuaternion(q);b.set(0,.52,0).applyQuaternion(q)
   for(const [k,l] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
    p.push(P.x+k*a.x+l*b.x,P.y+k*a.y+l*b.y+.1,P.z+k*a.z+l*b.z);n.push(N.x,N.y+.3,N.z);u.push((k+1)/2,(l+1)/2)
    const v=.42+h*.6;c.push(v,v,v)
   }
  }
  const g=new T.BufferGeometry()
  for(const [name,data,size] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  return g
 })()
 const list=plantShrub.list,groups=new Map()
 for(const m of list){
  const key=Math.floor(m.elements[12]/13)+','+Math.floor(m.elements[14]/13)
  if(!groups.has(key))groups.set(key,[]);groups.get(key).push(m)
 }
 for(const part of groups.values()){
  const o=new T.InstancedMesh(shrub,leafMats[1],part.length),tone=new T.Color()
  part.forEach((m,i)=>{o.setMatrixAt(i,m);o.setColorAt(i,tone.setHSL(.22+random()*.06,.2+random()*.2,.5+random()*.25))})
  o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();scene.add(o)
 }
}

// --- Verges ----------------------------------------------------------------
// The terrain mesh is kept low beside anything paved. A strip of turf runs from
// the back of each kerb down (or up) to it, so no kerb shows a bare flank.
{
 const p=[],index=[]
 for(const line of verges){
  let last=-1
  line.forEach(([x,y,z,nx,nz],i)=>{
   // The bank below car park 24 has its own turf (roadside.js).
   if(x>11&&x<13&&z>-15.85&&z<-14.4){last=-1;return}
   const at=d=>[x+nx*d,z+nz*d],[a,b]=at(.36),near=at(.13)
   const free=laneGap(...near);if(free<.015||free>.1&&builtAt(...near)||laneGap(x,z)<-.02||stairways.some(s=>padDistance(...near,[(s.a[0]+s.b[0])/2,(s.a[1]+s.b[1])/2,0,s.width/2+.05,s.run/2+.1,Math.atan2(s.dx,s.dz)])<0)){last=-1;return}
   const outer=terrainSurface(a,b),k=p.length/3
   // Where the ground beyond is paved or built too, keep the strip short.
   const reach=laneGap(a,b)<.04?.2:.36,[c,d]=at(reach),end=reach<.36?y-.03:outer-.004,[m,n]=at(reach*.45)
   p.push(x-nx*.004,y-.006,z-nz*.004,m,Math.max(mix(y-.008,end,.4),terrainSurface(m,n)+.003),n,c,end,d)
   if(last>=0)for(let r=0;r<2;r++){
    const q=[last+r,k+r,last+r+1,last+r+1,k+r,k+r+1],v=j=>[p[j*3],p[j*3+2]],[u,v1,w]=[q[0],q[1],q[2]].map(v)
    const up=(v1[1]-u[1])*(w[0]-u[0])-(v1[0]-u[0])*(w[1]-u[1])>0
    index.push(...(up?q:[q[0],q[2],q[1],q[3],q[5],q[4]]))
   }
   last=k
  })
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[v/1.1,p[i+2]/1.1]:[]),2));g.setIndex(index);g.computeVertexNormals()
 const o=new T.Mesh(g,land.material);o.receiveShadow=true;scene.add(o);surfaces.push(o)
 scene.traverse(m=>{if(m.userData.paving==='soil')m.material=land.material})
}
// --- Static batching -------------------------------------------------------
// Small fixed parts are drawn as merged meshes. The originals move to layer 2,
// which only the picking and floor raycasters still test.
for(const o of targets)if(o.userData.id<12&&o.scale.y>.04)o.castShadow=true
{
 scene.updateMatrixWorld(true)
 const keep=new Set([...asphalt,...windows3d,land,hills,stadiumMesh,daylight,blades]),batches=new Map()
 for(const {pad,car} of slots){keep.add(pad);car.forEach(o=>keep.add(o))}
 const moving=o=>{for(let p=o;p;p=p.parent)if(p===car||p===walker||p.visible===false)return true;return false}
 const ids=new Map(),idOf=m=>{if(!ids.has(m))ids.set(m,ids.size);return ids.get(m)}
 scene.traverse(o=>{
  const m=o.material
  if(!o.isMesh||o.isInstancedMesh||keep.has(o)||Array.isArray(m)||m.transparent||m.isShaderMaterial||o.layers.mask!==1||o.geometry.attributes.position.count>900||moving(o))return
  // Parts built with their own plain material can still share a batch.
  const plain=m.isMeshStandardMaterial&&!m.map&&!m.userData.aged
  const key=(plain?[m.color.getHex(),m.roughness,m.metalness,m.emissive.getHex(),m.side]:[idOf(m)]).join()+o.castShadow+o.receiveShadow
  if(!batches.has(key))batches.set(key,[])
  batches.get(key).push(o)
 })
 const white=new T.Color(1,1,1)
 for(const list of batches.values()){
  if(list.length<3)continue
  const g=mergeParts(list.map(o=>[o.geometry,o.matrixWorld,white]))
  g.deleteAttribute('color')
  const o=new T.Mesh(g,list[0].material);o.userData.merged=true;o.castShadow=list[0].castShadow;o.receiveShadow=list[0].receiveShadow
  scene.add(o);list.forEach(q=>q.layers.set(2))
 }
 mapRay.layers.enable(2);down.layers.enable(2)
}
