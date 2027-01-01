// Side road and rear court of the martial arts building, and the closed bay
// beside the Yongoreum steps. Compared with Roadview (2025-07) and Skyview;
// heights, planting and everything behind the building are estimates.
const guardPost=(px,pz)=>{
 const g=site(px,pz),red=flatMat(0xe0361f,.5),white=flatMat(0xf3f3ef,.4)
 block(g,0,.006,0,.022,.012,.022,red,cyl);block(g,0,.045,0,.008,.075,.008,red,cyl)
 for(const y of [.05,.066])block(g,0,y,0,.0085,.007,.0085,white,cyl)
 obstruct(g,0,0,.03,.03)
}
// Worn outline of the second bay, closed off by flexible posts.
{
 const worn=new T.MeshStandardMaterial({color:0xb9b8b0,roughness:.95,side:T.DoubleSide});paintOver.add(worn)
 const c=[[454.9,470.4],[463.1,472.7],[461.9,477.2]]
 for(let j=0;j<2;j++)strip([c[j],c[j+1]],.012,worn,.01,false)
 for(const [x,z] of [[463.6,474.6],[463.9,470],[463,465.5]])guardPost(x,z)
 for(const [x,z] of [[454.6,467.5],[456.3,461.8]])gardenPine(x,z,.24)
}
{
 const lot=yards.find(y=>y.id===54),at=v=>{const [x,z]=project(v);return new T.Vector3(x,yardLevel(lot,x,z),z)}
 // Block wall that holds the bank on the west and north sides.
 const line=[[556.8,325.5],[557.6,318],[557.4,300],[555.8,284],[555.6,255],[558.6,245.2],[565.6,239.3],[576,237.3],[633,236.3]],cap=flatMat(0xb9b4a6,.95)
 const pts=new T.CatmullRomCurve3(line.map(v=>new T.Vector3(...[project(v)].flatMap(([x,z])=>[x,0,z]))),false,'catmullrom',.1).getSpacedPoints(64)
 pts.forEach((p,j)=>{
  if(!j)return
  const q=pts[j-1],x=(p.x+q.x)/2,z=(p.z+q.z)/2,l=Math.hypot(p.x-q.x,p.z-q.z),top=(o,k)=>yardLevel(lot,o.x,o.z)+mix(.12,.3,T.MathUtils.smoothstep(k,1,26)),a=top(q,j-1),b=top(p,j),turn=[Math.atan2(a-b,l),Math.atan2(p.x-q.x,p.z-q.z),0,'YXZ']
  const o=box(x,(a+b)/2-.42,z,.045,.42,l+.004,0xffffff);o.material=blockWall;o.rotation.set(...turn)
  const c=block(scene,x,(a+b)/2+.008,z,.06,.018,l+.008,cap);c.rotation.set(...turn)
  walls.push({visible:true,position:o.position,rotation:o.rotation,scale:{x:.05,z:l}})
 })
 // Clipped hedge and pines between the bays and the front court.
 for(let j=0;j<16;j++)shrubAt(573.6+(j%2)*1.4,291+j*2.05,.1)
 for(const [x,z] of [[575,325.6],[574.5,312],[574.6,299]])gardenPine(x,z,.55)
 // Rockery and shrubs on the point between the lane and the loop road.
 for(const [x,z,r] of [[553.5,331,.06],[555.6,329.6,.085],[557,327.2,.09],[551.8,330.6,.06]]){const [a,b]=project([x,z]);rock(a,ground(a,b)+.03,b,r,x)}
 for(const [x,z,r] of [[551.5,327.5,.12],[554,327,.13],[552.5,323.5,.14],[555.3,323.5,.12],[551.5,319.5,.13],[554.5,319.5,.13]])shrubAt(x,z,r)
 for(const [x,z,r] of [[552.2,335,.09],[554.6,336.8,.09],[555.2,334,.1],[553.6,332.8,.09]]){const [a,b]=project([x,z]);plantLater.push([a,laneTop([x,z],0)+.05,b,r])}
 guardPost(568,325.5);guardPost(572,327.6)
 // Kerbed bed with one tree in the rear court.
 const bed=[[646.5,234],[646.5,230],[652,223.5],[655,222],[657.5,223.5],[658,226],[658,234]].map(project),shape=new T.Shape(bed.map(([x,z])=>new T.Vector2(x,-z))),mid=at([652.5,230])
 const slab=(h,mat)=>{const g=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2),o=new T.Mesh(g,mat);o.position.y=mid.y-.02;o.receiveShadow=true;scene.add(o);return o}
 slab(.033,limestone);const lawn=slab(.034,flatMat(0x66763f,1));lawn.scale.set(.94,1,.94);lawn.position.x=mid.x*.06;lawn.position.z=mid.z*.06
 extraFootprints.push([mid.x,mid.z,.32,.34,0])
 {const [x,z]=project([651.5,230.5]);plant(x,z,.55,1,false,mid.y);trees.push([x,z])}
}
