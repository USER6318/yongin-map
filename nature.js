// Trees: branch geometry plus alpha-tested leaf sprays with spherical normals.
// `plant()` queues a tree, `growForest()` turns the queue into culled chunks.
// Phones, or `?lite` on a slow computer: fewer trees and no post-processing.
const lite=matchMedia('(pointer:coarse)').matches||new URLSearchParams(location.search).has('lite')
function lcg(s){return()=>((s=s*16807%2147483647)/2147483647)}
function leafSpray(kind){
 const size=512,random=lcg(911+kind*77),leaves=[]
 if(kind<2)for(let i=0;i<(kind?460:400);i++){
  const a=random()*6.283,r=Math.sqrt(random())*size*.44
  leaves.push([size/2+r*Math.cos(a),size/2+r*Math.sin(a),8+random()*9,3.4+random()*3.2,random()*6.283,random()])
 }
 else for(let k=0;k<30;k++){
  const a=random()*6.283,r=Math.sqrt(random())*size*.37,x=size/2+r*Math.cos(a),y=size/2+r*Math.sin(a)
  for(let j=0;j<22;j++){const t=j*.2856+random()*.2;leaves.push([x+22*Math.cos(t),y+22*Math.sin(t),25,1.9,t,random()])}
 }
 const draw=mask=>paint(size,size,c=>{
  c.fillStyle=mask?'#000':['#48692b','#557531','#2c472c'][kind];c.fillRect(0,0,size,size)
  for(const [x,y,u,v,t,s] of leaves){
   c.fillStyle=mask?'#fff':'hsl('+([88,79,128][kind]+s*14-7)+','+([33,34,24][kind]+s*8)+'%,'+([24,28,18][kind]+s*19)+'%)'
   c.beginPath();c.ellipse(x,y,u,v,t,0,6.283);c.fill()
   if(!mask&&kind<2){c.strokeStyle='#c5d58c30';c.lineWidth=1.2;c.beginPath();c.moveTo(x-u*Math.cos(t),y-u*Math.sin(t));c.lineTo(x+u*Math.cos(t),y+u*Math.sin(t));c.stroke()}
  }
 })
 const map=draw(false),alphaMap=draw(true)
 alphaMap.colorSpace=T.NoColorSpace
 map.anisotropy=alphaMap.anisotropy=4
 const mat=new T.MeshStandardMaterial({map,alphaMap,alphaTest:.42,side:T.DoubleSide,roughness:.82,vertexColors:true,envMapIntensity:.55})
 mat.onBeforeCompile=s=>{
  s.uniforms.sunView={value:sunView}
  s.fragmentShader=s.fragmentShader
   // Keep coverage as the mip level rises, otherwise distant crowns thin out.
   .replace('#include <alphatest_fragment>',`vec2 lx=dFdx(vAlphaMapUv)*512.,ly=dFdy(vAlphaMapUv)*512.;
    float lod=max(0.,.5*log2(max(1e-6,min(dot(lx,lx),dot(ly,ly)))));diffuseColor.a*=1.+lod*.27;
    if(diffuseColor.a<alphaTest)discard;diffuseColor.a=1.;`)
   .replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
   // Light leaking through leaves that sit between the viewer and the sun.
   .replace('#include <emissivemap_fragment>','float thru=pow(max(0.,dot(normalize(-vViewPosition),sunView)),3.);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.1,1.25,.45)*thru*.5*vColor.g;')
  s.fragmentShader='uniform vec3 sunView;\n'+s.fragmentShader
 }
 return mat
}
const sunView=new T.Vector3(0,1,0)
const leafMats=[0,1,2].map(leafSpray)
const bark=new T.MeshStandardMaterial({color:0x5b5046,roughness:.95,envMapIntensity:.4})
bark.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;')
 s.fragmentShader='varying vec3 vB;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float an=atan(vB.z,vB.x);diffuseColor.rgb*=.72+.4*fract(sin(dot(floor(vec2(an*9.,vB.y*42.+sin(an*7.)*2.)),vec2(12.9,78.2)))*43758.5);`)
}
// Merge [geometry, matrix, colour] parts. Colours are stored per vertex.
function mergeParts(parts){
 const p=[],n=[],u=[],c=[],v=new T.Vector3(),nm=new T.Matrix3()
 for(const [g0,m,color] of parts){
  const g=g0.index?g0.toNonIndexed():g0,a=g.attributes
  nm.getNormalMatrix(m)
  for(let i=0;i<a.position.count;i++){
   v.fromBufferAttribute(a.position,i).applyMatrix4(m);p.push(v.x,v.y,v.z)
   v.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize();n.push(v.x,v.y,v.z)
   u.push(a.uv?a.uv.getX(i):0,a.uv?a.uv.getY(i):0);c.push(color.r,color.g,color.b)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 return g
}
// All tree geometry is one unit tall with its foot at the origin.
function treeForm(kind,seed,cards,size){
 const random=lcg(seed),blobs=[],pine=kind===2
 const count=pine?9:11
 for(let i=0;i<count;i++){
  const t=i/(count-1),a=i*2.4+random()
  if(pine){const r=.23*(1-t*.72);blobs.push([Math.cos(a)*r*.75,.42+t*.47,Math.sin(a)*r*.75,.085+.12*(1-t),.5])}
  else{const r=Math.sin((.18+t*.72)*Math.PI)*.25;blobs.push([Math.cos(a)*r,.45+t*.39,Math.sin(a)*r,.135+random()*.055,.82])}
 }
 const pos=[],nor=[],uv=[],col=[],q=new T.Quaternion(),X=new T.Vector3(),Y=new T.Vector3(),N=new T.Vector3(),P=new T.Vector3(),Z=new T.Vector3(0,0,1)
 for(let i=0;i<cards;i++){
  const [bx,by,bz,br,flat]=blobs[i%count]
  const h=random()*2-1,a=random()*6.283,s=Math.sqrt(1-h*h),k=.55+.45*Math.sqrt(random())
  N.set(s*Math.cos(a),h,s*Math.sin(a))
  P.set(bx+N.x*br*k,by+N.y*br*flat*k,bz+N.z*br*k)
  q.setFromUnitVectors(Z,X.set(N.x+random()-.5,N.y+random()*.9-.2,N.z+random()-.5).normalize())
  q.multiply(new T.Quaternion().setFromAxisAngle(Z,random()*6.283))
  const w=size*(.8+random()*.45)
  X.set(w,0,0).applyQuaternion(q);Y.set(0,w,0).applyQuaternion(q)
  const out=N.clone().multiplyScalar(.75).add(new T.Vector3(P.x*2.4,(P.y-.55)*1.7+.12,P.z*2.4)).normalize()
  const ao=T.MathUtils.clamp(.60+Math.hypot(P.x,P.z)*.95+(P.y-.4)*.6+N.y*.12,.46,1.12)
  for(const [b,c] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
   pos.push(P.x+(b*X.x+c*Y.x)/2,P.y+(b*X.y+c*Y.y)/2,P.z+(b*X.z+c*Y.z)/2)
   nor.push(out.x,out.y,out.z);uv.push((b+1)/2,(c+1)/2);col.push(ao,ao,ao)
  }
 }
 const crown=new T.BufferGeometry()
 for(const [name,data,n] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['color',col,3]])crown.setAttribute(name,new T.Float32BufferAttribute(data,n))
 const parts=[],white=new T.Color(1,1,1)
 function limb(a,b,r1,r2,sides){
  const d=b.clone().sub(a),m=new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()),new T.Vector3(1,1,1))
  parts.push([new T.CylinderGeometry(r2,r1,d.length(),sides,1,true),m,white])
 }
 const detail=cards>70,V=(x,y,z)=>new T.Vector3(x,y,z)
 const knee=V(.012,.2,-.008),fork=V(-.006,pine?.55:.36,.012)
 limb(V(0,-.03,0),knee,.024,.017,detail?9:4);limb(knee.clone().lerp(V(0,-.03,0),.12),fork,.0178,.0125,detail?9:4)
 if(detail)limb(V(0,-.035,0),V(.002,.045,0),.036,.022,9)
 if(detail)for(const [x,y,z] of blobs)limb(pine?V(0,Math.max(.3,y-.05),0):fork.clone().lerp(V(0,.27,0),random()),V(x*.95,y,z*.95),.0085,.0028,5)
 return {crown,trunk:mergeParts(parts)}
}
const treeForms=[0,1,2].map(k=>({near:treeForm(k,53+k*19,lite?110:230,k===2?.125:.15),far:treeForm(k,53+k*19,lite?26:62,k===2?.19:.235),outer:treeForm(k,53+k*19,lite?16:28,k===2?.25:.33)}))
const orchard=[],treeChunks=[]
// True on a lane, a marked bay or a raised footway, where nothing may grow.
// Every pine, tree or shrub set at a fixed spot is checked, since roads move.
function onPaving(x,z,room=.03){
 if(roadGap(x,z)<room)return true
 if(slots.some(({pad})=>pad&&(pad.position.x-x)**2+(pad.position.z-z)**2<.0169))return true
 return footLines.some(([line,w])=>{const r=Math.max(0,w/2*.94+room*.5)**2;for(const q of line){const a=q.x-x,b=q.z-z;if(a*a+b*b<r)return true}return false})
}
function plant(x,z,h,kind,outer=false,y=ground(x,z)){
 const random=lcg(Math.abs(Math.round(x*7919+z*104729))%2147483000+17);random()
 const tone=new T.Color().setHSL([.20,.18,.30][kind]+random()*.055,.14+random()*.16,.56+random()*.22)
 const m=new T.Matrix4().makeRotationY(random()*6.283)
 const wide=h*(kind===2?.95:1.02+random()*.34)
 m.scale(new T.Vector3(wide,h,wide)).setPosition(x,y-.012,z)
 orchard.push({x,z,m,tone,kind,outer})
}
function growForest(){
 const cells=new Map(),size=7
 for(const t of orchard){
  const key=[Math.floor(t.x/size),Math.floor(t.z/size),t.kind].join()
  if(!cells.has(key))cells.set(key,[])
  cells.get(key).push(t)
 }
 for(const list of cells.values()){
  const form=treeForms[list[0].kind],outer=list.every(t=>t.outer)
  const make=(geo,mat,tint)=>{
   const o=new T.InstancedMesh(geo,mat,list.length)
   list.forEach((t,i)=>{o.setMatrixAt(i,t.m);if(tint)o.setColorAt(i,t.tone)})
   o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();scene.add(o);return o
  }
  const mat=leafMats[list[0].kind],chunk={x:0,z:0,far:[make((outer?form.outer:form.far).crown,mat,true)],near:[]}
  if(!outer){
   chunk.far.push(make(form.far.trunk,bark))
   chunk.near=[make(form.near.crown,mat,true),make(form.near.trunk,bark)]
  }
  chunk.x=(Math.floor(list[0].x/size)+.5)*size;chunk.z=(Math.floor(list[0].z/size)+.5)*size
  treeChunks.push(chunk)
 }
}
function forestDetail(x,z,reach){
 let changed=false
 for(const c of treeChunks){
  const near=c.near.length>0&&Math.max(Math.abs(c.x-x),Math.abs(c.z-z))<reach+3.5
  if(c.close===near)continue
  c.close=near;changed=true
  c.near.forEach(o=>o.visible=near);c.far.forEach(o=>o.visible=!near)
 }
 return changed
}
