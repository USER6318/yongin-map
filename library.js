// Library and Innovation Lounge front, from Roadview (2025-07): arcade towards
// the lane, the stone portal (right entrance), the stair tower door (left
// entrance), the annex deck. Sizes are estimates. Coordinates are the library's
// own frame: a towards the lane, c south east, heights from the pad.
const libraryRoot=new T.Group()
libraryRoot.position.set(points[9][0],pads[9][2],points[9][1]);libraryRoot.rotation.y=approachAngles[9];scene.add(libraryRoot);libraryRoot.updateMatrixWorld(true)
{
 const flat=(color,rough=.8,metal=0)=>new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,side:T.DoubleSide})
 const put=(a,y,c,w,h,d,mat,geo)=>{const o=block(libraryRoot,a,y,c,w,h,d,mat,geo);o.userData.id=9;targets.push(o);return o}
 const floor=(a,top,c,w,d,mat,h=.5)=>{const o=put(a,top-h/2,c,w,h,d,mat);o.userData.walkable=true;o.updateWorldMatrix(true,false);entryFloors.push(o);surfaces.push(o);return o}
 const world=(a,y,c)=>libraryRoot.localToWorld(new T.Vector3(a,y,c)),turn=approachAngles[9]
 const stop=(a,c,w,d)=>{const p=world(a,0,c);walls.push({visible:true,position:p,rotation:{y:turn},scale:{x:w,z:d}});extraFootprints.push([p.x,p.z,w/2,d/2,turn])}
 const paneled=(W,H,o={})=>facadeMaterial(W,H,g=>g.curtain(0,0,W,H,1.25,H,{tint:['#262b2b','#32393a','#2b3233'],slab:'#222726',mullion:'#6a6257',rows:3,open:0,...o}),W+H)
 const sign=(a,y,c,w,h,text,bg,ink,side=0)=>{const o=put(a,y,c,side?w:.008,h,side?.008:w,new T.MeshStandardMaterial({roughness:.6,map:paint(1024,Math.round(1024*h/w),k=>{const H=1024*h/w;k.fillStyle=bg;k.fillRect(0,0,1024,H);k.fillStyle=ink;k.textAlign='center';k.textBaseline='middle';k.font='bold '+Math.min(H*.7,150)+'px Malgun Gothic';k.fillText(text,512,H/2,960)})}));return o}
 const pale=flat(0xcfc5b8,.85),white=flat(0xeaeae5,.85),brick=clayStep,dark=flat(0x2c3133,.5,.3),wood=flat(0x7c6a58,.9)
 // Arcade: brick floor, two low steps, square stone columns, dark glazing.
 floor(1.41,.094,.075,1.0,2.87,brick,.1);floor(1.95,.072,.075,.09,2.87,limestone,.3)
 for(let j=0;j<7;j++){const c=-1.29+j*.455;put(1.82,.3,c,.075,.42,.075,pale);stop(1.82,c,.075,.075)}
 put(1.668,.3,.075,.012,.4,2.8,paneled(28,4));for(const c of [-1.358,1.508])put(1.28,.3,c,.74,.4,.012,paneled(7.4,4))
 put(1.4,.495,.075,1.04,.035,2.9,white)
 // Right entrance: stone portal on the asphalt court, name over the door.
 const pc=-1.93
 floor(1.03,.09,pc,.27,1.1,limestone);floor(1.2,.07,pc,.09,1.16,limestone)
 for(const s of [-1,1]){put(1.0,.4,pc+s*.49,.2,.62,.12,pale);stop(1.0,pc+s*.49,.2,.12)}
 put(1.0,.76,pc,.24,.13,1.12,pale);sign(1.125,.76,pc,.62,.1,'중앙도서관','#cfc5b8','#3b3a36')
 put(.912,.4,pc,.012,.6,.86,paneled(8.6,6,{tint:['#3c5a58','#48716c']}))
 for(const k of [-.09,.09]){put(.925,.23,pc+k,.012,.28,.165,entranceGlass);put(.936,.2,pc+k*.25,.008,.1,.006,limestone)}
 sign(.94,.41,pc,.4,.045,'혁신융합라운지','#1f4f5c','#ffffff')
 // Glass lobby beside it, with red and green panels.
 put(1.02,.29,-1.44+.02,.2,.4,.1,blueGlass)
 for(const [c,h] of [[-1.445,0xb5382f],[-1.4,0x4f8a55]])put(1.125,.33,c,.008,.28,.036,flat(h,.5))
 // Curved glass corner on a white base.
 const curve=new T.CylinderGeometry(.36,.36,1,48,1,true)
 put(.66,.09+.98,-3.16,1,1.5,1,facadeMaterial(22,15,g=>g.curtain(0,0,22,15,.9,3.75,{tint:['#4c6064','#5a7074'],slab:'#3c4c50',mullion:'#8d999b',rows:3,open:0}),33),curve)
 put(.66,.12,-3.16,1.03,.42,1.03,white,curve);put(.66,1.86,-3.16,1.02,.08,1.02,white,new T.CylinderGeometry(.36,.36,1,48))
 put(.66,.04,-3.16,1.17,.13,1.17,white,new T.CylinderGeometry(.36,.36,1,48));stop(.66,-3.16,.68,.68)
 // Left entrance: small dark door in the stair tower, facing the car park.
 floor(.3,.09,2.07,.42,.13,limestone);floor(.3,.07,2.15,.48,.06,limestone)
 put(.3,.25,2.012,.27,.32,.02,trimMetal);for(const k of [-.062,.062])put(.3+k,.245,2.024,.115,.29,.01,entranceGlass)
 put(.3,.44,2.1,.44,.022,.2,dark);sign(.3,.53,2.012,.42,.05,'혁신융합라운지','#1f4f5c','#ffffff',1)
 const n=new T.Vector3(0,0,1),east=new T.Vector3(1,0,0);for(const v of [n,east])v.applyQuaternion(libraryRoot.quaternion)
 doors[9]={door:world(.98,.24,pc),normal:east,apronEnd:.26}
 sideDoors.push({id:9,door:world(.3,.24,2.04),normal:n})
 // Bollards and a yellow line between the court and the lane, notice boards.
 for(let j=0;j<6;j++){const c=-2.95+j*.29,p=world(1.25+(c+2.77)*.475,0,c);const o=put(1.25+(c+2.77)*.475,.09,c,.035,.09,.035,pale,cyl);o.scale.set(.02,.09,.02);stop(1.25+(c+2.77)*.475,c,.03,.03)}
 {const o=put(.94,.24,-2.72,.03,.2,.3,flat(0x2f6b4a,.7));o.userData.id=9;put(.958,.25,-2.72,.006,.15,.26,flat(0xe9e6da,.9))}
 // Deck in front of the annex, a storey up, met by the stairs from the lane.
 const top=annexLift+.09
 wood.map=paint(256,256,c=>{for(let j=0;j<8;j++){c.fillStyle=['#b7a48f','#ab9883','#c0ad97','#a5927d'][(j*3)%4];c.fillRect(j*32,0,31,256);c.fillStyle='#4b4036';c.fillRect(j*32+30,0,2,256)}});wood.map.wrapS=wood.map.wrapT=T.RepeatWrapping;wood.color.set(0xb09a86)
 // It runs on past the annex to the head of the wooded flight behind.
 tiledBox(floor(-2.06,top,-1.04,1.2,3.9,wood,1.2),1.1)
 tiledBox(floor(-2.64,top-.015,1.25,.42,.7,limestone,1.2),.6)
 const rails=(from,to)=>{const l=Math.hypot(to[0]-from[0],to[1]-from[1]),k=Math.ceil(l/.15),r=Math.atan2(to[0]-from[0],to[1]-from[1]),m=[(from[0]+to[0])/2,(from[1]+to[1])/2]
  for(let j=0;j<=k;j++)put(from[0]+(to[0]-from[0])*j/k,top+.055,from[1]+(to[1]-from[1])*j/k,.008,.11,.008,trimMetal)
  for(const y of [.11,.06])put(m[0],top+y,m[1],.008,.008,l,trimMetal).rotation.y=r
  stop(m[0],m[1],Math.abs(to[0]-from[0])+.02,Math.abs(to[1]-from[1])+.02)}
 rails([-2.64,-2.98],[-1.86,-2.98]);rails([-2.36,.9],[-1.47,.9])
 // Boulders along the timber stairs and the name sign at their foot.
 const s=stairways.find(s=>s.name==='annex'),random=lcg(907),rock=flat(0x7d786e,.95),stoneGeo=new T.IcosahedronGeometry(1,0)
 for(const side of [-1,1])for(let j=0;j<20;j++){
  const t=(j+.5)/20,o=side*(s.width/2+.09),x=s.a[0]+t*s.run*s.dx+o*s.dz,z=s.a[1]+t*s.run*s.dz-o*s.dx,r=.035+random()*.03
  const b=new T.Mesh(stoneGeo,rock);rock.flatShading=true;b.position.set(x,ground(x,z)+r*.2,z);b.scale.set(r*1.2,r*.8,r);b.rotation.set(random()*3,random()*3,0);b.castShadow=b.receiveShadow=true;scene.add(b)
 }
}
// Yellow and white speed humps on the lane, before the court and past the arcade.
{
 const tones=[0xe8b52a,0xeeece4].map(c=>new T.MeshStandardMaterial({color:c,roughness:.8})),{samples}=streets[7]
 for(const at of [[572,775],[628,826]]){
  const [x,z]=project(at);let k=1;samples.forEach((p,j)=>{if(j&&j<samples.length-1&&Math.hypot(p.x-x,p.z-z)<Math.hypot(samples[k].x-x,samples[k].z-z))k=j})
  const p=samples[k],a=samples[k-1],b=samples[k+1],g=new T.Group();g.position.set(p.x,p.level+.083,p.z);g.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);g.rotation.x=0;scene.add(g)
  for(let j=0;j<12;j++)block(g,(j-5.5)*.048,.002,0,.047,.008,.09,tones[j%2])
 }
}
