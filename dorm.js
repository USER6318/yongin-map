// Residence front and the residence hall under construction, from Roadview
// (2025-07), the satellite photo and the university's groundbreaking notice.
{
 // Stone retaining wall with a clipped hedge behind the bays, open at the steps.
 const root=new T.Group();root.position.set(points[10][0],pads[10][2],points[10][1]);root.rotation.y=approachAngles[10];scene.add(root);root.updateMatrixWorld(true)
 const stones=stone.clone();stones.color.set(0xb8ac98)
 const s=stairways.find(s=>s.name==='residence'),line=[[604,866],[652.5,923],[664,947],[694,984]].map(project),yard=yards.find(y=>y.id===40)
 for(let k=1;k<line.length;k++){
  const [ax,az]=line[k-1],[bx,bz]=line[k],l=Math.hypot(bx-ax,bz-az),n=Math.ceil(l/.3),dx=(bx-ax)/l,dz=(bz-az)/l,nx=-dz,nz=dx
  for(let j=0;j<n;j++){
   const t=(j+.5)/n*l,x=ax+dx*t+nx*.075,z=az+dz*t+nz*.075
   const u=(x-s.a[0])*s.dx+(z-s.a[1])*s.dz,v=Math.abs((x-s.a[0])*s.dz-(z-s.a[1])*s.dx)
   if(u>-.5&&u<s.run+.5&&v<s.width/2+.15)continue
   const lot=yardLevel(yard,x-nx*.1,z-nz*.1),top=Math.max(lot+.07,Math.min(lot+.24,ground(x+nx*.4,z+nz*.4)+.03)),h=top-lot+.12
   const o=box(x,top-h,z,.1,h,l/n+.012,0xb8ac98,10);o.rotation.y=Math.atan2(dx,dz);o.material=stones;walls.push(o)
   extraFootprints.push([x,z,.06,l/n/2,o.rotation.y])
   plantLater.push([x+nx*.13,top+.05,z+nz*.13,.1])
  }
 }
 // Level terrace between the two arms and the head of the steps.
 const lay=(a,c,w,d)=>{const o=block(root,a,-.19,c,w,.4,d,tile);tiledBox(o,.32);o.userData.id=10;o.userData.walkable=true;targets.push(o);o.updateWorldMatrix(true,false);surfaces.push(o);const p=root.localToWorld(new T.Vector3(a,0,c));extraFootprints.push([p.x,p.z,w/2,d/2,approachAngles[10]])}
 lay(1.71,-.3,.54,3.2)
 strip([dormAt(1.25,0),dormAt(1.6,0),dormAt(1.95,0)],3.2,tile,.014,false)
 // Notice board beside the steps, as on the photograph.
 const b=site(...dormAt(1.86,.55),approachAngles[10]+Math.PI/2)
 block(b,0,.13,0,.36,.17,.025,flatMat(0x2f6b4a,.7));block(b,0,.12,.014,.31,.09,.004,flatMat(0xe9e6da,.9));block(b,0,.19,.014,.31,.035,.004,signText(512,58,'#2f6b4a','#ffffff','용인대학교 생활관',40));for(const k of [-.15,.15])block(b,k,.05,0,.014,.1,.014,railPaint)
}
// Residence hall (행복기숙사) being built on the old practice pitch: seven
// storeys, 29.4 m high and about 70 by 19 m. The notice gives height and area;
// the look of the facade and the progress of the works are guesses.
{
 const root=new T.Group();root.position.set(points[17][0],pads[17][2]+.15,points[17][1]);root.rotation.y=.68;scene.add(root);root.updateMatrixWorld(true)
 const put=(a,y,c,w,h,d,mat,geo)=>block(root,a,y,c,w,h,d,mat,geo)
 const stop=(a,c,w,d,turn=0)=>{const p=root.localToWorld(new T.Vector3(a,0,c));walls.push({visible:true,position:p,rotation:{y:.68+turn},scale:{x:w,z:d}});extraFootprints.push([p.x,p.z,w/2,d/2,.68+turn])}
 const A=1.5,C=-.6,U=1.9,V=7,H=2.94,f=H/7
 const wall=(W,seed)=>facadeMaterial(W,29.4,g=>{
  g.panels(0,0,W,29.4,2.4,4.2,'#d9d6ce','#00000022',.85)
  for(let j=0;j<7;j++){
   g.rect(0,j*4.2+3.75,W,.4,'#c3beb3',.9,0,.8)
   if(j===6)g.bays(W-1,4.6,(x,u)=>g.rect(.5+x+.4,j*4.2+.7,u-.8,2.9,'#3b3f40',.8,0,.1))
   else g.bays(W-1,3.4,(x,u)=>g.win(.5+x+.7,j*4.2+1.1,u-1.4,1.75,{n:2,frame:'#eceeed',tint:'#3c4c52'}))
  }
 },seed)
 const grey=flatMat(0xb3b0a8,.92),long=wall(70,61),short=wall(19,62)
 put(A,H/2,C,U,H,V,grey);stop(A,C,U,V)
 for(const s of [-1,1]){const p=put(A+s*(U/2+.004),H/2,C,V,H,1,long,new T.PlaneGeometry(1,1));p.rotation.y=s*Math.PI/2;const q=put(A,H/2,C+s*(V/2+.004),U,H,1,short,new T.PlaneGeometry(1,1));q.rotation.y=s>0?0:Math.PI}
 put(A,H+.05,C,U+.04,.1,V+.04,flatMat(0x9c9a93,.9));put(A,H+.2,C-1.2,.8,.24,1.2,grey)
 // Scaffolding with dust netting on the side facing the site yard.
 const net=new T.MeshStandardMaterial({color:0x4c7f93,transparent:true,opacity:.5,side:T.DoubleSide,roughness:.9,depthWrite:false}),pipe=flatMat(0x8d9398,.45,.4),plank=flatMat(0xb59a62,.9)
 const sx=A-U/2-.13
 for(const [c,l] of [[C-1.7,3.3],[C+2.1,2.4]]){
  const hh=c<C?H+.08:H*.62
  const m=put(sx-.06,hh/2,c,l,hh,1,net,new T.PlaneGeometry(1,1));m.rotation.y=-Math.PI/2;m.castShadow=false
  for(let j=0;j<=Math.round(l/.3);j++)for(const o of [-.05,.05])put(sx+o,hh/2,c-l/2+j*l/Math.round(l/.3),.007,hh,.007,pipe)
  for(let y=f/2;y<hh;y+=f/2)put(sx,y,c,.1,.007,l,plank)
  stop(sx,c,.12,l)
 }
 // Tower crane beside the building.
 const orange=flatMat(0xd9a520,.5,.2),ca=-.55,cc=-1,top=4.5
 put(ca,.05,cc,.6,.1,.6,grey);stop(ca,cc,.6,.6)
 for(const u of [-.07,.07])for(const v of [-.07,.07])put(ca+u,top/2,cc+v,.018,top,.018,orange)
 for(let j=0;j<30;j++){const y=.15+j*.15;for(const [u,v,r] of [[0,.07,0],[0,-.07,0],[.07,0,1],[-.07,0,1]]){const o=put(ca+u,y,cc+v,r?.01:.2,.01,r?.2:.01,orange);o.rotation[r?'x':'z']=j%2?.8:-.8}}
 const jib=new T.Group();jib.position.set(ca,top,cc);jib.rotation.y=.5;root.add(jib)
 for(const [y,z] of [[0,-.05],[0,.05],[.12,0]])block(jib,1.4,y,z,4.6,.016,.016,orange)
 for(let j=0;j<40;j++)for(const s of [-1,1]){const o=block(jib,-.85+j*.115,.06,s*.025,.01,.14,.01,orange);o.rotation.z=j%2?.7:-.7}
 block(jib,0,.3,0,.03,.5,.03,orange);block(jib,-.75,-.06,0,.3,.2,.14,grey);block(jib,.12,-.06,.09,.12,.14,.1,flatMat(0xe8e8e4,.6));block(jib,2.3,-1,0,.004,2,.004,pipe);block(jib,2.3,-2.02,0,.03,.06,.03,flatMat(0x222222))
 // Site office containers and stacked material.
 for(const [a,c,y] of [[-1.7,-6.3,0],[-1.7,-6.3,.27],[-2.55,-5.2,0]]){put(a,y+.13,c,1.2,.25,.3,flatMat(y?0xe6e8e8:0xd3d8da,.7));for(let k=-1;k<=1;k++)put(a+k*.36,y+.15,c+.152,.16,.1,.004,entranceGlass);if(!y)stop(a,c,1.2,.3)}
 for(let j=0;j<5;j++)put(-.9+j*.13,.05,-4.3,.09,.09+j%2*.05,.7,flatMat([0xb99a63,0x9aa0a3][j%2],.9))
 stop(-.64,-4.3,.7,.7)
 // Corrugated hoarding round the site; the gate stands at the end of the lot.
 const sheet=new T.MeshStandardMaterial({roughness:.55,metalness:.25,side:T.DoubleSide,map:paint(256,64,c=>{for(let j=0;j<16;j++){const g=c.createLinearGradient(j*16,0,j*16+16,0);g.addColorStop(0,'#8f979c');g.addColorStop(.5,'#c3c9cc');g.addColorStop(1,'#8f979c');c.fillStyle=g;c.fillRect(j*16,0,16,64)}})})
 const notice=[['안전제일','#1f62a8'],['안전모 착용','#d9a520'],['추락주의','#c23a2e']].map(([t,c])=>signText(256,160,c,'#ffffff',t,50))
 const gate=[.18,1.02],corners=[[gate[1],-7],[3.32,-6.55],[3.32,3.42],[-3.3,3.42],[-3.3,-7],[gate[0],-7]]
 let panel=0
 for(let k=1;k<corners.length;k++){
  const [a,c]=corners[k-1],[a2,c2]=corners[k],l=Math.hypot(a2-a,c2-c),n=Math.ceil(l/.3),r=Math.atan2(-(c2-c),a2-a)
  for(let j=0;j<n;j++){
   const t=(j+.5)/n,x=a+(a2-a)*t,z=c+(c2-c)*t,p=root.localToWorld(new T.Vector3(x,0,z)),y=streetHeight(p.x,p.z)-root.position.y
   const o=put(x,y+.14,z,l/n,.38,.016,sheet);o.rotation.y=r;stop(x,z,l/n,.03,r)
   if(++panel%7===0){const q=put(x,y+.17,z,.2,.125,.024,notice[panel%3]);q.rotation.y=r}
  }
 }
 // Steel portal with the works banner; the gate itself is shut.
 const gx=(gate[0]+gate[1])/2,gw=gate[1]-gate[0],gp=root.localToWorld(new T.Vector3(gx,0,-7)),gy=streetHeight(gp.x,gp.z)-root.position.y,steel=flatMat(0x8b9296,.5,.3)
 for(const s of [-1,1])put(gx+s*gw/2,gy+.3,-7,.05,.64,.05,steel)
 put(gx,gy+.62,-7,gw+.05,.045,.05,steel)
 put(gx,gy+.53,-7.03,gw,.14,.008,signText(1024,170,'#f4f5f4','#1c4a86','용인대학교 행복기숙사 신축공사',66)).rotation.y=Math.PI
 for(const s of [-1,1]){const o=put(gx+s*gw/4,gy+.2,-7,gw/2-.03,.36,.014,sheet);stop(gx+s*gw/4,-7,gw/2,.03)}
 for(const s of [-1,1]){const o=put(gx+s*.24,gy+.06,-7.16,.3,.09,.03,notice[0]);o.rotation.y=Math.PI}
}
