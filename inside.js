// Indoor visits. Each floor is a separate small scene, built on the first visit,
// and the campus is not drawn meanwhile. This file holds the shared parts,
// Inseong Hall 1F and the Yongoreum basement; gyms.js and rooms.js hold the other
// floors and visit.js the doors, floor buttons and radar. Sizes are metres,
// x east and z south; the group is scaled to the 10 m unit.
// Shop fronts follow the university's own photos and film. The position of the
// rooms, their sizes and the serving counter are estimates (see README).
const inside=new T.Scene(),halls={},builders={},insideRandom=lcg(1117)
inside.background=new T.Color(0xdfe9ee)
let hall,batches,insideView,insideKit,insideWalls=[],insideRooms=[]
{
 inside.add(new T.HemisphereLight(0xfffcf6,0xd9d0c4,2.5))
 for(const [x,y,z,s] of [[.5,1,.35,.9],[-.6,.7,-.5,.45]]){const l=new T.DirectionalLight(0xfff3df,s);l.position.set(x,y,z);inside.add(l)}
 const font='"Malgun Gothic","Noto Sans KR",sans-serif',H=2.9,one=new T.Color(1,1,1)
 const flat=new T.MeshStandardMaterial({vertexColors:true,roughness:.72})
 const glow=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 const pane=new T.MeshStandardMaterial({color:0x9db9bd,transparent:true,opacity:.2,roughness:.08,metalness:.2,depthWrite:false,side:T.DoubleSide})
 const put=(mat,geo,m,color=one)=>{if(!batches.has(mat))batches.set(mat,[]);batches.get(mat).push([geo,m,color])}
 const at=(x,y,z,w=1,h=1,d=1,turn=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),turn),new T.Vector3(w,h,d))
 const plane=new T.PlaneGeometry(1,1),post=new T.CylinderGeometry(1,1,1,14),ball=new T.SphereGeometry(1,16,10)
 // Box standing on y; hit=true also blocks the visitor.
 const part=(x,y,z,w,h,d,color,hit=false,mat=flat)=>{put(mat,cube,at(x,y+h/2,z,w,h,d),new T.Color(color));if(hit)insideWalls.push([x-w/2,x+w/2,z-d/2,z+d/2])}
 const rod=(x,y,z,r,h,color)=>put(flat,post,at(x,y+h/2,z,r,h,r),new T.Color(color))
 const picture=(map,x,y,z,w,h,turn=0,lit=false)=>put(lit?new T.MeshBasicMaterial({map,toneMapped:false}):new T.MeshStandardMaterial({map,roughness:.8}),plane,at(x,y,z,w,h,1,turn))
 // Text panel. turn 0 faces south, PI north, PI/2 east, -PI/2 west.
 const sign=(text,x,y,z,w,h,turn=0,back='#ffffff',ink='#26383d',lit=false)=>picture(paint(Math.round(128*w/h),128,c=>{
  c.fillStyle=back;c.fillRect(0,0,9999,128);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font='bold 74px '+font;c.fillText(text,64*w/h,68,120*w/h)
 }),x,y,z,w,h,turn,lit)
 const surface=(map,size,rough=.55)=>{map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;const m=new T.MeshStandardMaterial({map,roughness:rough});m.userData.size=size;return m}
 const area=(mat,x0,x1,z0,z1,y,up=true)=>{
  const g=new T.PlaneGeometry(1,1),s=mat.userData.size,uv=g.attributes.uv
  for(let i=0;i<4;i++)uv.setXY(i,(x0+uv.getX(i)*(x1-x0))/s,(z0+uv.getY(i)*(z1-z0))/s)
  g.rotateX(up?-Math.PI/2:Math.PI/2);put(mat,g,at((x0+x1)/2,y,(z0+z1)/2,x1-x0,1,z1-z0))
 }
 const tiles=(colors,line,n=4,noise=9)=>paint(512,512,c=>{
  const s=512/n
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   c.fillStyle=colors(i,j);c.fillRect(i*s,j*s,s,s)
   for(let k=0;k<70;k++){c.fillStyle='rgba('+(k%2?'255,255,255':'70,55,40')+','+insideRandom()*noise/100+')';c.fillRect(i*s+insideRandom()*s,j*s+insideRandom()*s,3+insideRandom()*9,2)}
   c.strokeStyle=line;c.lineWidth=2;c.strokeRect(i*s,j*s,s,s)
  }
 })
 const tan=surface(tiles(()=>'#cdb692','#b39d7c'),2.4,.42),grey=surface(tiles((i,j)=>(i+j)%2?'#b3aba0':'#bab2a7','#978f85'),2.4,.4)
 const concrete=surface(tiles(()=>'#a9a8a5','#a09f9c',2,14),2.4,.45),terrazzo=surface(tiles((i,j)=>'#cfc3ab','#c4b79e',2,30),2.4,.4)
 const checker=surface(tiles((i,j)=>[1,6,11,12].includes(i*4+j)?'#2c4a86':'#d8d2bd','#bdb7a3'),1.6),red=surface(tiles(()=>'#7c3a2b','#6d3023',2),2),pale=surface(tiles(()=>'#d9d8d2','#c2c1bb'),2.4)
 const board=surface(paint(256,256,c=>{c.fillStyle='#e9e8e3';c.fillRect(0,0,256,256);for(let i=0;i<500;i++){c.fillStyle='#8885';c.fillRect(insideRandom()*256,insideRandom()*256,1.5,1.5)}c.strokeStyle='#c9c8c3';c.lineWidth=2;c.strokeRect(0,0,256,256)}),1.2,.95)
 board.emissive.set(0xffffff);board.emissiveMap=board.map;board.emissiveIntensity=.38
 const brick=surface(paint(256,256,c=>{
  c.fillStyle='#cbb9a8';c.fillRect(0,0,256,256)
  for(let r=0;r<8;r++)for(let k=-1;k<4;k++){c.fillStyle=['#a9543a','#b9654a','#9a4833','#c27558','#ad5b41'][Math.floor(insideRandom()*5)];c.fillRect(k*64+(r%2)*32+2,r*32+2,60,28)}
 }),.6,.95)
 const cream=0xe8e0d0,white=0xe6e5e0,black=0x23272a,steel=0x9aa0a3
 const room=(name,x0,x1,z0,z1,floor,height=H)=>{insideRooms.push([name,x0,x1,z0,z1]);area(floor,x0,x1,z0,z1,0);area(board,x0,x1,z0,z1,height,false)}
 // Wall along x at z (or along z at x), with openings [from,to] up to 2.3 m.
 const wall=(alongX,fixed,from,to,color,gaps=[],height=H,thick=.16)=>{
  const piece=(a,b,y,h,hit)=>b-a>.01&&(alongX?part((a+b)/2,y,fixed,b-a,h,thick,color,hit):part(fixed,y,(a+b)/2,thick,h,b-a,color,hit))
  let p=from
  for(const [a,b] of gaps){piece(p,a,0,height,true);piece(a,b,2.3,height-2.3,false);p=b}
  piece(p,to,0,height,true)
 }
 const lamp=(x,z,w,d,y=H)=>part(x,y-.03,z,w,.025,d,0xffffff,false,glow)
 const spot=(x,z,y=H)=>put(glow,post,at(x,y-.012,z,.085,.02,.085),new T.Color(0xfff6e2))
 // Black framed glass, solid to the visitor. Along x unless turned.
 const glassFront=(alongX,fixed,a,b,frame=black,hit=true,height=2.3)=>{
  const mid=(a+b)/2,w=b-a,bar=(p,y,l,h)=>alongX?part(p,y,fixed,l,h,.07,frame):part(fixed,y,p,.07,h,l,frame)
  put(pane,plane,alongX?at(mid,height/2,fixed,w,height,1):at(fixed,height/2,mid,w,height,1,Math.PI/2))
  bar(a+.03,0,.06,height);bar(b-.03,0,.06,height);bar(mid,height-.06,w,.06);bar(mid,0,w,.07)
  if(hit)insideWalls.push(alongX?[a,b,fixed-.06,fixed+.06]:[fixed-.06,fixed+.06,a,b])
 }
 const view=paint(256,192,c=>{
  const g=c.createLinearGradient(0,0,0,192);g.addColorStop(0,'#cfe4f2');g.addColorStop(.55,'#eef3f1');g.addColorStop(.6,'#8fa57a');g.addColorStop(1,'#6d8259');c.fillStyle=g;c.fillRect(0,0,256,192)
  for(let i=0;i<150;i++){c.fillStyle=['#7f9a68','#94aa78','#6b8656'][i%3]+'b0';c.beginPath();c.arc(insideRandom()*256,90+insideRandom()*60,5+insideRandom()*15,0,7);c.fill()}
 })
 insideView=new T.MeshBasicMaterial({map:view,toneMapped:false})
 const windowAt=(x,z,w,turn,y=1.6,h=1.3)=>{
  put(insideView,plane,at(x,y,z,w,h,1,turn));const s=Math.abs(Math.sin(turn))>.5
  for(const k of [-.5,0,.5])part(x+(s?0:k*w),y-h/2,z+(s?k*w:0),s?.07:.05,h,s?.05:.07,black)
  for(const k of [-1,1])part(x,y+k*h/2-.025,z,s?.07:w,.05,s?w:.07,black)
 }

 const bottles=(x,y,z,n,gap,alongX=true)=>{for(let i=0;i<n;i++)rod(x+(alongX?i*gap:0),y,z+(alongX?0:i*gap),.032,.19,[0xc8452f,0x2f7d4b,0xe5b73a,0x3667a8,0xefeee8][Math.floor(insideRandom()*5)])}
 const goods=[0xd8432f,0xf2c037,0x3f8f4f,0x2f62a8,0xe98fa3,0xf4f1e8,0x7a4a2c,0x59b3c9]
 const shelf=(x,z,w,d,h,levels,alongX,fill=goods)=>{
  part(x,0,z,w,h,d,0xdfe0dc,true)
  for(let l=0;l<levels;l++)for(const s of [-1,1]){
   const len=alongX?w:d,n=Math.floor(len/.17)
   for(let i=0;i<n;i++){const u=(i+.5)/n*len-len/2,t=(alongX?d:w)/2+.025,hh=(h/levels)*(.45+insideRandom()*.35),c=fill[Math.floor(insideRandom()*fill.length)];part(x+(alongX?u:s*t),.08+l*h/levels,z+(alongX?s*t:u),alongX?.14:.07,hh,alongX?.07:.14,c)}
  }
 }
 // Repeated furniture. Seats are [x,z,side]; tops and shells give the colours to
 // pick from. The rooms are shown empty, as the user asked.
 const shape=list=>mergeParts(list.map(([geo,m,c])=>[geo,m,new T.Color(c)]))
 const legs=(a,b,h,c)=>[-1,1].flatMap(i=>[-1,1].map(j=>[cube,at(i*a,h/2,j*b,.032,h,.032),c]))
 const mark=paint(64,64,c=>{const g=c.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'rgba(40,28,14,.42)');g.addColorStop(1,'rgba(40,28,14,0)');c.fillStyle=g;c.fillRect(0,0,64,64)})
 const forms={
  top:shape([[cube,at(0,.725,0,1.18,.035,.72),0xffffff]]),frame:shape([[cube,at(0,.69,0,1.1,.04,.64),steel],...legs(.54,.31,.7,steel)]),
  shell:shape([[cube,at(0,.44,0,.42,.035,.42),0xffffff],[cube,at(0,.68,.2,.4,.3,.03),0xffffff]]),feet:shape(legs(.18,.18,.44,steel))
 }
 const dining=(tables,seats,tops,shells)=>{
  const repeat=(geo,list,place,colours)=>{
   const o=new T.InstancedMesh(geo,flat,list.length);o.frustumCulled=false;hall.add(o)
   list.forEach((v,i)=>{o.setMatrixAt(i,place(v));if(colours)o.setColorAt(i,new T.Color(colours[v[3]??Math.floor(insideRandom()*colours.length)]))})
   return o
  }
  const desk=([x,z])=>at(x,0,z),sitting=([x,z,s])=>at(x,0,z,1,1,1,s<0?Math.PI:0)
  repeat(forms.top,tables,desk,tops);repeat(forms.frame,tables,desk)
  repeat(forms.shell,seats,sitting,shells);repeat(forms.feet,seats,sitting)
  const under=new T.InstancedMesh(new T.PlaneGeometry(1.7,2.1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:mark,transparent:true,depthWrite:false}),tables.length)
  tables.forEach(([x,z],i)=>under.setMatrixAt(i,at(x,.006,z)));under.frustumCulled=false;under.renderOrder=1;hall.add(under)
 }
 const downlights=(x0,x1,dx,z0,z1,dz,y)=>{for(let x=x0;x<x1;x+=dx)for(let z=z0;z<z1;z+=dz)spot(x,z,y)}

 // Wraps a builder: fresh group, batches, walls and rooms; one mesh per material.
 // info: name, basis (what the floor is modelled on, shown to the visitor),
 // exit (entry floor only), start, frame, labels, level(x,z) for sloping floors.
 const define=(id,floor,info,make)=>{(builders[id]??={})[floor]=Object.assign(()=>{
  hall=new T.Group();hall.scale.setScalar(.1);inside.add(hall);batches=new Map()
  const h=halls[id+':'+floor]={id,floor,...info,group:hall,walls:insideWalls=[],rooms:insideRooms=[]}
  make()
  for(const [mat,list] of batches){const o=new T.Mesh(mergeParts(list),mat);o.frustumCulled=false;if(mat===pane)o.renderOrder=2;hall.add(o)}
  h.plan=insideMap(h)
 },{info})}
 // ---- Parts shared by the other buildings ---------------------------------
 const slab=(x,y,z,w,h,d,rx,ry,rz,color)=>put(flat,cube,new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(w,h,d)),new T.Color(color))
 // Painting stretched once over a floor. draw(c,s,w,d): s pixels per metre.
 const floorArt=(x0,x1,z0,z1,draw,y=.004)=>{
  const s=1400/Math.max(x1-x0,z1-z0),map=paint(Math.round((x1-x0)*s),Math.round((z1-z0)*s),c=>draw(c,s,x1-x0,z1-z0));map.anisotropy=8
  put(new T.MeshStandardMaterial({map,roughness:.6}),new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),at((x0+x1)/2,y,(z0+z1)/2,x1-x0,1,z1-z0))
 }
 // Room with its own walls just inside the bounds. gaps: {n,s,e,w} lists of
 // openings in absolute coordinates; true leaves that side open.
 const chamber=(name,[x0,x1,z0,z1],floor,h,color,gaps={},top=board)=>{
  insideRooms.push([name,x0,x1,z0,z1]);if(floor)area(floor,x0,x1,z0,z1,0);if(top)area(top,x0,x1,z0,z1,h,false)
  if(gaps.n!==true)wall(true,z0+.08,x0,x1,color,gaps.n,h);if(gaps.s!==true)wall(true,z1-.08,x0,x1,color,gaps.s,h)
  if(gaps.w!==true)wall(false,x0+.08,z0,z1,color,gaps.w,h);if(gaps.e!==true)wall(false,x1-.08,z0,z1,color,gaps.e,h)
 }
 // Coloured strip on a wall face, split at openings. side: +1/-1 into the room.
 const band=(alongX,fixed,side,a,b,y,h,color,gaps=[],t=.05)=>{
  let p=a;for(const [m,n] of [...gaps,[b,b]]){if(m-p>.02)alongX?part((p+m)/2,y,fixed+side*t/2,m-p,h,t,color):part(fixed+side*t/2,y,(p+m)/2,t,h,m-p,color);p=n}
 }
 const flagMap=paint(300,200,c=>{
  const a=Math.atan2(2,3)
  c.fillStyle='#fff';c.fillRect(0,0,300,200);c.save();c.translate(150,100);c.rotate(a)
  for(const [col,x,r,s,e] of [['#cd2e3a',0,50,Math.PI,0],['#0047a0',0,50,0,Math.PI],['#cd2e3a',-25,25,0,7],['#0047a0',25,25,0,7]]){c.fillStyle=col;c.beginPath();c.arc(x,0,r,s,e);c.fill()}
  c.restore();c.fillStyle='#111'
  for(const [x,y,bars] of [[52,34,'111'],[248,166,'000'],[248,34,'010'],[52,166,'101']]){
   c.save();c.translate(x,y);c.rotate(Math.atan2(y-100,x-150))
   ;[...bars].forEach((b,i)=>{const u=(i-1)*13-4;if(b==='1')c.fillRect(u,-25,9,50);else{c.fillRect(u,-25,9,23);c.fillRect(u,2,9,23)}});c.restore()
  }
 })
 const flag=(x,y,z,w,turn=0)=>picture(flagMap,x,y,z,w,w*2/3,turn)
 const uni=(x,y,z,w,turn=0,back='#ffffff',ink='#0a6f94')=>sign('용인대학교',x,y,z,w,w*.26,turn,back,ink)
 const mirrorMap=paint(256,128,c=>{
  const g=c.createLinearGradient(0,0,0,128);g.addColorStop(0,'#dfe7e8');g.addColorStop(.55,'#b9c6c8');g.addColorStop(1,'#a8b0ae');c.fillStyle=g;c.fillRect(0,0,256,128);c.fillStyle='#ffffff30'
  for(const x of [20,120,200]){c.beginPath();c.moveTo(x,0);c.lineTo(x+34,0);c.lineTo(x-20,128);c.lineTo(x-54,128);c.fill()}
  c.strokeStyle='#78868a';c.strokeRect(0,0,256,128)
 })
 const mirrorSkin=new T.MeshBasicMaterial({map:mirrorMap,toneMapped:false})
 const mirrors=(alongX,fixed,a,b,y,h,turn)=>{const n=Math.max(1,Math.round((b-a)/2)),w=(b-a)/n;for(let i=0;i<n;i++){const u=a+(i+.5)*w;put(mirrorSkin,plane,at(alongX?u:fixed,y+h/2,alongX?fixed:u,w,h,1,turn))}}
 // Steel roof trusses along x (or z), at height y, every step metres.
 const trusses=(alongX,[x0,x1,z0,z1],y,color,step=5,deep=1.1)=>{
  const [a,b,p,q]=alongX?[x0,x1,z0,z1]:[z0,z1,x0,x1],L=b-a,n=Math.round(L/2),d=L/n,len=Math.hypot(d,deep),tilt=Math.atan2(deep,d)
  for(let f=p+step/2;f<q;f+=step){
   for(const v of [y,y+deep])alongX?part((a+b)/2,v,f,L,.13,.13,color):part(f,v,(a+b)/2,.13,.13,L,color)
   for(let i=0;i<n;i++){const u=a+(i+.5)*d,t=i%2?tilt:-tilt;alongX?slab(u,y+deep/2,f,len,.08,.08,0,0,t,color):slab(f,y+deep/2,u,.08,.08,len,-t,0,0,color)}
  }
 }
 // Point at u along and out in front of something that faces turn.
 const facing=(x,z,turn,u,out)=>[x+Math.cos(turn)*u+Math.sin(turn)*out,z-Math.sin(turn)*u+Math.cos(turn)*out]
 const turned=(turn,w,d)=>Math.abs(Math.sin(turn))>.5?[d,w]:[w,d]
 const box=(x,y,z,turn,u,out,w,h,d,color,hit=false,mat=flat)=>{const [px,pz]=facing(x,z,turn,u,out),[a,b]=turned(turn,w,d);part(px,y,pz,a,h,b,color,hit,mat)}
 // Closed door of a room that is not modelled, with its number plate.
 const closed=(text,x,z,turn,color=0x8a8f8c,double=false)=>{
  const w=double?1.7:.95
  box(x,0,z,turn,0,0,w+.16,2.2,.06,0x5d6463);box(x,0,z,turn,0,.025,w,2.1,.06,color)
  if(double)box(x,0,z,turn,0,.05,.02,2.1,.02,0x33393a)
  box(x,1,z,turn,w*.36,.08,.06,.14,.06,0xc9cccb)
  if(text){const [sx,sz]=facing(x,z,turn,0,.04);sign(text,sx,2.36,sz,Math.min(2.2,.17*text.length+.24),.2,turn,'#ffffff','#1d3036')}
 }
 const elevator=(x,z,turn)=>{box(x,0,z,turn,0,0,1.5,2.3,.06,0x6e7476);box(x,0,z,turn,0,.02,1.25,2.12,.08,0xb4b9bb);box(x,0,z,turn,0,.05,.015,2.12,.03,0x44494b);const [a,b]=facing(x,z,turn,0,.05);sign('엘리베이터',a,2.45,b,1.1,.2,turn,'#26383d','#ffffff',true)}
 // Glazed entrance seen from inside, with daylight behind it.
 const wayOut=(x,z,turn,w=5,frame=0x3a4245)=>{
  const [vx,vz]=facing(x,z,turn,0,.03);put(insideView,plane,at(vx,1.25,vz,w,2.5,1,turn))
  for(let i=0;i<=5;i++)box(x,0,z,turn,(i/5-.5)*w,.05,.07,2.5,.08,frame)
  for(const y of [.95,2.2,2.45])box(x,y,z,turn,0,.05,w,.06,.06,frame)
  const [a,b]=facing(x,z,turn,0,.12);sign('나가는 곳',a,2.72,b,1.3,.24,turn,'#0d7a4c','#ffffff',true)
  box(x,0,z,turn,0,1.1,2.6,.012,1.3,0x3a3d3f)
 }
 // Directory: title and lines, each a text or a [floor, text] pair.
 const directory=(title,lines,x,y,z,w,turn,color='#0a6f94')=>{const k=(150+lines.length*72)/768;picture(paint(768,150+lines.length*72,c=>{
  c.fillStyle='#f4f6f5';c.fillRect(0,0,768,2000);c.fillStyle=color;c.fillRect(0,0,768,104);c.fillStyle='#fff';c.font='bold 48px '+font;c.fillText(title,36,70,700);c.fillStyle='#1d3036'
  lines.forEach((t,i)=>{const [a,b]=Array.isArray(t)?t:['',t];c.font='bold 36px '+font;c.fillText(a,36,164+i*72);c.font='33px '+font;c.fillText(b,a?170:36,164+i*72,a?564:700)})
 }),x,y,z,w,w*k,turn)}
 const plant=(x,z,h=1.5,pot=0xd8d3c8)=>{rod(x,0,z,.2,.42,pot);rod(x,.4,z,.03,h*.6,0x6b5136);leaves(x,.4,z,h,.27,24);insideWalls.push([x-.25,x+.25,z-.25,z+.25])}
 const leaves=(x,y,z,h,r,n)=>{for(let i=0;i<n;i++){const a=i*2.4,k=i/n,q=r*(.45+Math.sin(k*2.7+.3)*.75);put(flat,ball,at(x+Math.cos(a)*q,y+h*(.3+k*.75)+(i%4)*.05*h,z+Math.sin(a)*q,r*.7,.045,r*.26,-a),new T.Color(i%3?0x3f6b36:0x5f8b49))}}
 const sofa=(x,z,turn,w,color,legs=0x4a3a2c)=>{box(x,.12,z,turn,0,0,w,.32,.75,color,true);box(x,.4,z,turn,0,-.32,w,.42,.18,color);box(x,0,z,turn,0,0,w*.9,.12,.65,legs)}
 const bench=(x,z,turn,n,color=0x25282a)=>{
  for(let i=0;i<n;i++){const u=(i-(n-1)/2)*.58;box(x,.4,z,turn,u,0,.52,.05,.46,color);box(x,.5,z,turn,u,-.24,.52,.42,.05,color)}
  box(x,.34,z,turn,0,0,n*.58,.05,.15,steel);for(const s of [-1,1])box(x,0,z,turn,s*(n*.29-.15),0,.05,.36,.4,steel)
  const [a,b]=turned(turn,n*.58,.5);insideWalls.push([x-a/2,x+a/2,z-b/2,z+b/2])
 }
 const stool=(x,z,turn,color,leg=black)=>{box(x,.42,z,turn,0,0,.42,.05,.42,color);box(x,.6,z,turn,0,-.2,.42,.26,.05,color);for(const a of [-.17,.17])for(const b of [-.17,.17])part(x+a,0,z+b,.03,.42,.03,leg)}
 const tableAt=(x,z,w,d,top,leg=black,solid=true)=>{part(x,.71,z,w,.04,d,top);for(const a of [-1,1])for(const b of [-1,1])part(x+a*(w/2-.08),0,z+b*(d/2-.08),.04,.71,.04,leg);if(solid)insideWalls.push([x-w/2,x+w/2,z-d/2,z+d/2])}
 const screenTV=(x,y,z,w,turn,color=0x2b5f86)=>{box(x,y,z,turn,0,0,w,w*.57,.06,0x15181a);box(x,y+w*.03,z,turn,0,.035,w*.94,w*.51,.01,color,false,glow)}
 // Rows of two-person desks facing north, as in the lecture rooms.
 const lecture=(x0,z0,cols,rows,dx,dz,top,shell)=>{const tables=[],seats=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=x0+c*dx,z=z0+r*dz;tables.push([x,z]);for(const a of [-.3,.3])seats.push([x+a,z+.6,1]);insideWalls.push([x-.6,x+.6,z-.36,z+.8])}dining(tables,seats,[top],[shell])}
 const repeat=(geo,list,place)=>{const o=new T.InstancedMesh(geo,flat,list.length);o.frustumCulled=false;hall.add(o);list.forEach((v,i)=>o.setMatrixAt(i,place(v)))}
 insideKit={H,font,flat,glow,pane,put,at,plane,post,ball,part,rod,picture,sign,surface,area,tiles,tan,grey,concrete,terrazzo,checker,red,pale,board,brick,cream,white,black,steel,room,wall,lamp,spot,glassFront,windowAt,bottles,goods,shelf,shape,dining,downlights,define,slab,floorArt,chamber,band,flag,uni,mirrors,trusses,facing,turned,box,closed,elevator,wayOut,directory,plant,leaves,sofa,bench,stool,tableAt,screenTV,lecture,repeat}

 define(11,'1층',{name:'인성관',basis:'매장은 학교 사진, 학식당은 2017년 사진 참고 · 방 배치와 크기는 추정',diner:0,exit:[13,6.6],start:{lobby:[13,5.6,.12],food:[-3.7,-8.35,.85],mega:[11.6,1,-1.45]},frame:[-27.5,24.5,-29,23],labels:[['학식당',-11,-24],['메가커피',20,7.8],['GS25',3.9,18.5]]},()=>{
 // ---- Lobby and corridor --------------------------------------------------
 room('로비',0,16.5,-7.4,7.4,grey);room('복도',-25.5,0,-7.4,-4,grey)
 wall(false,0,-4,5,cream);wall(true,-7.4,1.1,16.5,cream)
 for(const [x,z] of [[2,-5.7],[5.5,-5.7],[9,-5.7],[12.5,-5.7],[2,-2],[5.5,-2],[9,-2],[12.5,-2],[2,2],[5.5,2],[9.5,2],[12.5,2],[9.5,5.5],[12.5,5.5]])spot(x,z)
 for(let x=-23;x<0;x+=3.4)lamp(x,-5.7,1.2,.3)
 wall(true,7.4,7.7,10.7,cream);wall(true,7.4,15.3,16.5,cream)
 glassFront(true,7.4,10.7,15.3);for(const x of [12.2,13,13.8])part(x,0,7.36,.05,2.3,.08,black)
 put(insideView,plane,at(13,1.25,7.75,5.2,2.5,1,Math.PI))
 sign('나가는 곳',13,2.55,7.3,1.3,.26,Math.PI,'#0d7a4c','#ffffff',true)
 part(13,0,6.4,2.6,.015,1.3,0x3a3d3f)
 // Cash machines of the two banks named by the university.
 for(const [z,name,color] of [[-1.7,'신한은행','#1c3f94'],[-.6,'하나은행','#008f7e']]){
  part(.42,0,z,.68,2.1,.95,color,true);part(.78,.95,z,.05,.8,.72,0xd5d8da);part(.82,1.25,z,.02,.36,.5,0x1f3f6e,false,glow)
  part(.86,.88,z,.2,.07,.7,0x8f969a);sign(name,.79,1.92,z,.86,.24,Math.PI/2,color,'#ffffff',true)
 }
 // Directory: wording from the 2026 freshman guide film.
 picture(paint(768,512,c=>{
  c.fillStyle='#f4f6f5';c.fillRect(0,0,768,512);c.fillStyle='#0a6f94';c.fillRect(0,0,768,92);c.fillStyle='#fff';c.font='bold 46px '+font;c.fillText('인성관 (학생회관) 층별 안내',36,62)
  c.fillStyle='#1d3036'
  ;[['3층','학생지원과 · 장학과 · 취창업지원센터'],['','비상계획과 · 학생생활상담센터 · 인권센터'],['2층','동아리연합회 · 중앙동아리방'],['1층','학생식당 · 편의점 · 메가커피 · 서점'],['','복사실 · 팬시점 · 스포츠용품점'],['','총학생회 · 총대의원회 · 장애학생지원센터']].forEach(([a,b],i)=>{
   c.font='bold 36px '+font;c.fillText(a,40,154+i*62);c.font='31px '+font;c.fillText(b,130,154+i*62,610)})
 }),.1,1.65,2.6,1.9,1.27,Math.PI/2)
 // Closed stair doors; the upper floors are not modelled.
 part(11.3,0,-7.3,1.9,2.2,.06,0x8b9295);part(11.3,0,-7.26,.03,2.2,.03,black);sign('계단 · 2층 · 3층',11.3,2.45,-7.3,1.7,.27,0,'#ffffff','#26383d')

 // ---- Mega coffee ---------------------------------------------------------
 const wood=0xb98a55,yellow=0xe0b900
 room('메가커피',16.5,22,-4.2,5,tan)
 wall(false,16.5,-7.4,7.4,0xe3d8c6,[[2.1,3.7]])
 part(16.3,0,-.35,.5,H,4.5,0xe9e2d5,true)
 part(16.03,.12,-.35,.03,.16,4.5,yellow);part(16.39,.12,4.9,.03,.16,2.3,yellow);part(16.39,.12,-5,.03,.12,4.7,0x9b7c5a)
 const mega=paint(256,320,c=>{
  c.clearRect(0,0,256,320);c.shadowColor='#ffe76a';c.shadowBlur=20;c.fillStyle='#ffe600'
  for(const p of [[[48,60],[204,60],[196,102],[56,102]],[[58,112],[194,112],[178,286],[74,286]],[[70,34],[176,16],[182,40],[74,56]]]){c.beginPath();p.forEach(q=>c.lineTo(...q));c.closePath();c.fill()}
  c.shadowBlur=0;c.strokeStyle=c.fillStyle='#fffbe0';c.lineWidth=13;c.lineJoin='round';c.beginPath();for(const q of [[80,194],[92,126],[126,170],[160,126],[172,194]])c.lineTo(...q);c.stroke()
  c.font='bold 74px Arial';c.textAlign='center';c.fillText('GC',126,268)
 })
 put(new T.MeshBasicMaterial({map:mega,transparent:true,toneMapped:false}),plane,at(16.02,1.72,-.3,.95,1.19,1,-Math.PI/2))
 const kiosk=paint(160,320,c=>{c.fillStyle='#f4f6ee';c.fillRect(0,0,160,320);c.fillStyle='#ffd900';c.fillRect(0,0,160,54);c.fillStyle='#3b2a20';c.font='bold 25px '+font;c.fillText('주문하기',28,37);for(let i=0;i<9;i++){c.fillStyle=['#7bbf55','#c98a4d','#5d3a26','#f0a6b0'][i%4];c.beginPath();c.arc(30+i%3*50,100+(i/3|0)*74,18,0,7);c.fill()}})
 for(const z of [-1.55,.95]){part(15.8,0,z,.36,1.02,.4,0xe9ebec,true);part(15.8,0,z,.5,.03,.56,0xf4f5f5);part(15.84,1.02,z,.09,.78,.46,0x22262a);picture(kiosk,15.79,1.42,z,.4,.7,-Math.PI/2,true)}
 glassFront(false,16.5,2.1,2.75,yellow);part(16.5,0,3.66,.1,2.3,.08,yellow);part(16.5,2.24,2.9,.1,.1,1.6,yellow)
 const poster=(k,x,y,z,w,h,turn)=>picture(paint(128,176,c=>{c.fillStyle=['#a7282a','#f0dfa6','#2f6b52','#f6f0e2'][k%4];c.fillRect(0,0,128,176);c.fillStyle=['#ffe3b0','#d59a22','#e9f4d8','#8a4a2c'][k%4];c.beginPath();c.arc(64,96,36,0,7);c.fill();c.fillRect(20,18,88,16)}),x,y,z,w,h,turn)
 ;[-6.6,-5.2,-3.8].forEach((z,k)=>{part(16.4,1.33,z,.03,.76,.56,black);poster(k,16.37,1.71,z,.5,.7,-Math.PI/2)})
 const seat=(x,z,turn,color=wood)=>{const s=Math.sin(turn),c=Math.cos(turn);part(x,.42,z,.42,.05,.42,color);part(x-s*.2,.62,z-c*.2,Math.abs(c)*.42+.05,.22,Math.abs(s)*.42+.05,color);for(const a of [-.17,.17])for(const b of [-.17,.17])part(x+a,0,z+b,.035,.42,.035,color)}
 for(const z of [-6.5,-5,-3.5]){part(15.4,.7,z,.7,.045,.65,0x9c6d3f);part(15.4,0,z,.06,.7,.06,black);part(15.4,0,z,.44,.02,.44,black);insideWalls.push([14.5,16.3,z-.35,z+.35]);seat(14.75,z,Math.PI/2);seat(16.02,z,-Math.PI/2)}
 rod(15.95,0,5.4,.2,.42,0xd8d3c8);for(let i=0;i<26;i++){const a=i*2.4,h=.6+i*.045;put(flat,ball,at(15.95+Math.cos(a)*.2,h,5.4+Math.sin(a)*.2,.13,.05,.07,a),new T.Color(i%3?0x416b35:0x5d8447))}
 insideWalls.push([15.65,16.4,5.1,5.7])
 for(const [x,z] of [[15,-6.4],[15,-3.6],[15,-1],[15,1.6]])spot(x,z)
 wall(true,-4.2,16.5,22,cream);wall(true,5,16.5,22,cream);wall(false,22,-4.2,5,cream)
 part(19.4,0,-1.6,.65,1.05,4.6,0xf1e9d8,true);part(19.4,1.05,-1.6,.75,.05,4.7,0x7b5534);part(19.05,.1,-1.6,.02,.7,4.6,yellow)
 part(21.6,0,-1.6,.6,.95,4.6,0xb9bdbf,true);for(const z of [-3,-1.8,-.4])part(21.6,.95,z,.45,.45,.6,0x3b4043)
 for(const [k,z] of [[0,-3],[1,-1.7],[2,-.4]])part(21.85,1.9,z,.04,.55,1.1,[0xffd83a,0xfff1b8,0xffd83a][k],false,glow)
 part(18,0,4.6,1.1,1.95,.6,0x2b2f32,true);part(18,.25,4.28,.95,1.5,.02,0xdfeef2,false,glow)

 for(let r=0;r<4;r++)bottles(17.62,.3+r*.36,4.25,9,.095)
 for(const [x,z] of [[18,-2],[18,1],[18,3.4],[20.6,-2.4],[20.6,.4]])spot(x,z)

 // ---- GS25 ----------------------------------------------------------------
 room('GS25 편의점',0,7.7,5,16,pale)
 wall(false,7.7,5,16,white);wall(true,16,0,7.7,white);wall(false,0,5,16,white)
 glassFront(true,5,0,2.6);glassFront(true,5,4.4,7.7);part(3.85,2.3,5,7.7,.6,.16,0xf2f3f2)
 sign('GS25',3.85,2.6,4.9,1.6,.42,Math.PI,'#ffffff','#1f6fb8',true)
 for(const s of [-1,1]){part(3.85+s*2.2,2.42,4.9,2.2,.36,.02,0x2f9c98,false,glow);part(3.85+s*2.2,2.42,4.885,2.2,.05,.02,0xe06a3a,false,glow)}
 for(const x of [2.2,4.2,6.1])shelf(x,10.4,.6,4.6,1.45,4,false)
 part(3.85,0,15.6,7.2,2.15,.7,0xeef1f1,true);for(let i=0;i<7;i++){part(.75+i*1.03,.25,15.23,.94,1.75,.02,0xd8ecf0,false,glow);for(let r=0;r<4;r++)bottles(.4+i*1.03,.3+r*.42,15.2,8,.1)}
 part(6.5,0,6.4,1.9,.98,.7,0x2f9c98,true);part(6.5,.98,6.4,2,.04,.8,0xe9ecea);part(6.2,1.02,6.4,.35,.3,.25,black)
 for(const z of [7,10.4,13.8])for(const x of [2,5.7])lamp(x,z,.3,1.5)

 // ---- Shops along the corridor -------------------------------------------
 const shop=(name,x0,x1,floor,back='#ffffff',ink='#1f4e6b')=>{
  const mid=(x0+x1)/2
  room(name,x0,x1,-4,7.4,floor,2.7)
  wall(true,-4,x0,x1,white,[[mid-.65,mid+.65]]);wall(false,x0,-4,7.4,white);wall(false,x1,-4,7.4,white);wall(true,7.4,x0,x1,white)
  sign(name,mid,2.58,-4.1,Math.min(2.6,.42*name.length),.36,Math.PI,back,ink)
  part(mid-.69,0,-4,.07,2.3,.2,black);part(mid+.69,0,-4,.07,2.3,.2,black)
  windowAt(mid,7.3,1.8,Math.PI,1.55,1.1)
  for(const z of [-1.8,1.6,5])lamp(mid,z,.4,2,2.7)
 }
 shop('문구 · 스포츠용품',-7.5,0,checker);shop('안경점',-12,-7.5,checker);shop('복사 & 인쇄실',-17,-12,pale,'#1f3347','#ffffff');shop('서점',-25.5,-17,red)
 // Stationery: white wall shelves of folded uniforms, two gondolas, shirts, paper rack.
 const cloth=[0x1c1d20,0x25272b,0xf0f0ec,0x1b2542,0xe7e6e1]
 part(-7.2,0,1,.5,.75,8,0xe9e7e1,true);for(let r=0;r<4;r++)for(let i=0;i<16;i++)part(-7.2,.8+r*.42,-2.7+i*.49,.38,.12+insideRandom()*.24,.42,cloth[Math.floor(insideRandom()*5)])
 for(let i=0;i<=8;i++)part(-7.2,.75,-2.95+i*.98,.42,1.75,.03,0xf4f3ee);for(let r=0;r<5;r++)part(-7.2,.76+r*.42,1,.42,.025,8,0xf4f3ee)
 shelf(-4.6,1.2,.55,3.6,1.3,4,false);shelf(-2.7,1.6,.5,1.8,1.35,4,false,[0xe05a3c,0xf3c63f,0xe98fb0,0x4b9d58,0x23262b])
 for(let i=0;i<5;i++){const x=-5.4+i*.7;part(x,1.5,7.1,.42,.6,.06,[0x1c1d20,0xf3f2ee][i%2]);part(x,1.95,7.1,.66,.16,.06,[0x1c1d20,0xf3f2ee][i%2])}
 part(-.42,0,1.6,.6,2.1,5.6,0x6b4127,true);for(let r=0;r<16;r++)for(let i=0;i<7;i++)part(-.76,.12+r*.12,-.85+i*.8,.08,.05,.72,new T.Color().setHSL(insideRandom(),.55,.62).getHex())
 const showcase=(x,z,w,d)=>{part(x,0,z,w,.55,d,0xe7e3d8,true);part(x,.55,z,w-.04,.4,d-.04,0xb9cdd2);part(x,.95,z,w,.03,d,0xdfeaec);put(pane,plane,at(x+w/2+.01,.75,z,d,.4,1,Math.PI/2))}
 showcase(-5.6,-2.3,2,.6)
 // Optician: long glass case on the left, green desk and lens shelves right.
 // Left and right follow the photo, taken from the door towards the window.
 showcase(-8.1,1,.75,7.4);for(let r=0;r<3;r++)for(let i=0;i<34;i++){part(-8.33+r*.22,.985,-2.5+i*.21,.13,.018,.04,[0x25282b,0x6a4a35,0x9aa0a3][(i+r)%3])}
 part(-10.95,.72,.4,.6,.05,4.6,0x8fae52,true);part(-10.95,0,-1.7,.5,.72,.05,0xe9e7e1);part(-10.95,0,2.5,.5,.72,.05,0xe9e7e1)
 part(-11.72,0,.2,.34,2,6,0xb57f45,true);for(let r=0;r<4;r++)for(let i=0;i<26;i++)part(-11.6,.95+r*.25,-2.6+i*.225,.2,.17,.19,[0x86b94b,0x2e6fae,0xc65f7d,0xf0efe9][(i/7|0)%4])
 sign('CONTACT LENS',-11.9,2.3,1,2.6,.3,Math.PI/2,'#e8e8e4','#b8904e')
 for(const z of [-.5,1.2])seat(-10.3,z,-Math.PI/2,0xf0efea)
 // Copy room: large machines on the left, a bench, PCs on black racks right.
 for(const z of [-1.8,.1,2]){part(-12.75,0,z,1,1.05,1.4,0x43474b,true);part(-12.75,1.05,z,.9,.16,1.1,0x2b2e31);part(-12.3,1.1,z-.3,.05,.22,.3,0x9fc2d8,false,glow)}
 part(-14.3,.78,1.4,.75,.05,3.6,0xd9bd8c,true);for(const z of [-.3,3.1])part(-14.3,0,z,.7,.78,.05,black);for(let i=0;i<4;i++)part(-14.3+(insideRandom()-.5)*.3,.83,.2+i*.8,.3,.03+insideRandom()*.1,.22,0xf6f4ee)
 part(-16.6,.72,1.4,.6,.05,7,black,true);for(let i=0;i<7;i++){const z=-1.6+i;part(-16.7,.8,z,.06,.34,.52,0x191b1e);part(-16.66,.83,z,.01,.28,.46,0x31567a,false,glow);part(-16.4,.77,z,.16,.02,.44,0x2a2c2f);part(-16.65,.05,z,.42,.45,.2,0x1d2023)}
 part(-16.7,1.85,1.4,.4,.04,7,0xe6d9bd);for(let i=0;i<11;i++)part(-16.7,1.89,-1.7+i*.62,.32,.2+insideRandom()*.15,.45,[0xc9a477,0x5a6d86,0xe9e5da][i%3])
 // Bookshop: dark wood shelves on three sides and two low display tables.
 const books=[0x2d6a4f,0x1d4e89,0x7f1d1d,0xe9e2cf,0x3a3a3a,0xc77d27,0x5b7f95,0xf5f3ea]
 const bookcase=(x,z,len,alongX,face)=>{
  part(x,0,z,alongX?len:.35,2.35,alongX?.35:len,0x5f2f1c,true)
  for(let r=0;r<6;r++){let u=-len/2+.08;while(u<len/2-.1){const w=.035+insideRandom()*.05,h=.21+insideRandom()*.1,c=books[Math.floor(insideRandom()*8)];if(insideRandom()<.93)part(x+(alongX?u:face*.15),.1+r*.37,z+(alongX?face*.15:u),alongX?w:.18,h,alongX?.18:w,c);u+=w+.006}}
 }
 bookcase(-25.2,1.4,8.4,false,1);bookcase(-17.35,1.4,8.4,false,-1);bookcase(-23.4,7.1,3.4,true,-1);bookcase(-19,7.1,2.8,true,-1)
 for(const [x,z,w,d] of [[-22.4,.4,1.5,3.8],[-20,2.6,1.4,3]]){part(x,0,z,w,.72,d,0x9a4a26,true);for(let i=0;i<4;i++)for(let j=0;j<d/.34-1;j++)part(x-w/2+.23+i*(w-.4)/3,.72,z-d/2+.25+j*.34,.2,.04+insideRandom()*.16,.27,books[Math.floor(insideRandom()*8)])}
 part(-19.2,0,-2.2,1.7,.8,.7,0xc98a45,true)
 wall(false,-25.5,-7.4,-4,cream);windowAt(-25.4,-5.7,1.6,Math.PI/2)

 // ---- Student restaurant, 310 seats --------------------------------------
 const D=3.2
 room('학생식당',-25.8,1.1,-22.9,-7.4,tan,D)
 wall(true,-7.4,-25.8,-9.6,cream,[],D);wall(true,-7.4,-1,1.1,cream,[],D)
 for(const [a,b] of [[-25.8,-9.6],[-1,1.1]])part((a+b)/2,0,-7.31,b-a,.1,.02,0x8f887c)
 glassFront(true,-7.4,-9.6,-7.8);glassFront(true,-7.4,-2.8,-1)
 const panel=surface(paint(256,256,c=>{c.fillStyle='#b79a76';c.fillRect(0,0,256,256);for(let y=0;y<256;y+=2){c.fillStyle='rgba(92,66,40,'+insideRandom()*.16+')';c.fillRect(0,y,256,2)}}),1.5,.8)
 part(-6.2,0,-7.4,3.2,D,.2,0xb79a76,true);put(panel,plane,at(-6.2,1.45,-7.29,3.2,H,1))
 part(-5.3,2.3,-7.4,8.6,D-2.3,.17,cream)
 put(new T.MeshBasicMaterial({transparent:true,toneMapped:false,map:paint(512,384,c=>{
  c.fillStyle='#fff';c.textAlign='center';c.font='bold 88px "Segoe UI",Arial';c.fillText('Cafeteria',256,96)
  c.fillStyle='#63b53f';c.beginPath();c.ellipse(256,250,92,84,0,0,7);c.fill();c.beginPath();c.ellipse(292,152,34,13,-.6,0,7);c.fill();c.fillStyle='#fff';c.font='bold 42px '+font;c.fillText('학생식당',256,264)
 })}),plane,at(-6.2,1.75,-7.27,1.9,1.42,1))
 part(-2.86,0,-8.25,.05,2.25,1.5,black);part(-2.86,.08,-8.25,.055,2.09,1.38,0xb9ccd0)
 insideWalls.push([-2.92,-2.78,-9,-7.4])
 wall(false,1.1,-22.9,-7.4,white,[],D);wall(true,-22.9,-25.8,1.1,white,[],D);wall(false,-25.8,-22.9,-7.4,white,[],D)
 for(let x=-20;x<0;x+=4.4)windowAt(x,-22.8,3.2,0,1.7,1.5)
 // Serving side. The photo shows a white counter line in the distance only.
 part(-23.6,0,-15.6,.8,.95,12,0xeceae4,true);part(-23.5,.95,-15.6,1,.05,12,0xbfc4c6);part(-23.9,2.35,-15.6,.3,.75,12.2,0xf3f2ee)
 for(let i=0;i<5;i++)part(-23.62,1,-20.4+i*2.4,.5,.16,1.7,0x9aa1a4)
 for(const [i,t] of ['배식대','한식','일품','분식'].entries())if(!i)sign(t,-23.73,2.72,-15.6,1.6,.45,Math.PI/2,'#f3f2ee','#3e5a35')
 part(-25.4,0,-15.6,.6,1.9,12,0xaeb4b6)
 part(-23.3,0,-8.6,1.5,.9,.7,0xb9bfc2,true);sign('식기 반납',-23.3,1.55,-7.52,1.2,.3,Math.PI,'#ffffff','#26383d')
 const seats=[],tables=[],rows=[-21.2,-18.4,-15.6,-12.8,-10]
 for(const [r,z] of rows.entries()){
  let x=-21.6
  for(let t=0;t<16;t++){
   if(t===4||t===12)x+=.8;if(t===8)x+=1.4
   x+=.6
   if(!(r===4&&t<2)){
    tables.push([x,z]);insideWalls.push([x-.6,x+.6,z-.78,z+.78])
    for(const a of r===4&&t===2?[0]:[-.3,.3])for(const s of [-1,1])seats.push([x+a,z+s*.62,s])
   }
   x+=.6
  }
 }
 for(const z of [rows[1],rows[3]])for(const x of [-16.4,-4.6]){
  insideWalls.push([x-.28,x+.28,z-.28,z+.28])
  for(let k=0;k<4;k++){const g=new T.PlaneGeometry(.56,D),uv=g.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*.56/.6,uv.getY(i)*D/.6);put(brick,g,at(x+Math.sin(k*Math.PI/2)*.28,D/2,z+Math.cos(k*Math.PI/2)*.28,1,1,1,k*Math.PI/2))}
 }
 for(const x of [-16.4,-10.5,-4.6])part(x,D-.28,-15.2,.5,.3,15.3,0xefeeea)
 downlights(-22,1,2.9,-21.5,-8,2.8,D)
 for(const [x,z] of [[-13.4,-17],[-7.6,-17],[-13.4,-11.4],[-7.6,-11.4]]){rod(x,D-.5,z,.012,.5,0xdddddd);put(flat,new T.SphereGeometry(.24,20,8,0,7,0,Math.PI/2),at(x,D-.66,z),new T.Color(0xf4f3ef));part(x,D-.665,z,.2,.01,.2,0xfff4d8,false,glow)}
  dining(tables,seats,[0xe0bf7f],[0xe9dfc6])
 })

 // ======== Yongoreum College, basement restaurant and GS25 ================
 // Tree wall, column row, table and chair colours, kitchen front: university film
 // of early 2025. GS25 front: university website. Which side GS25 is on, the
 // stairs and all sizes are estimates.
 define(5,'지하 1층',{name:'용오름대학',basis:'학교 사진과 2025년 영상 참고 · 방 배치와 크기는 추정',diner:2,exit:[-9.6,2.4],start:{lobby:[-8,2.9,-1.45],food:[1.6,8.4,-1.1]},frame:[-11,24,-9,26],labels:[['학식당',11,-1.2],['GS25',-5.2,17.6]]},()=>{
  const D=3,L=22,stone=0xf0efec
  room('학생식당',0,L,0,17,concrete,D);room('로비',-10.4,0,0,6,terrazzo,D);room('GS25 편의점',-10.4,0,6,16,terrazzo,D)
  // Grey and white stripes with bare white trees, then the recess and its door.
  const stripes=paint(1024,256,c=>{
   c.fillStyle='#c9c8c8';c.fillRect(0,0,1024,256);for(const [x,w] of [[0,60],[120,46],[250,70],[420,50],[560,64],[720,46],[860,74],[970,54]]){c.fillStyle='#a9a7a7';c.fillRect(x,0,w,256)}
   c.strokeStyle='#f7f7f5';c.lineCap='round'
   const grow=(x,y,a,l,w)=>{if(l<5)return;const u=x+Math.cos(a)*l,v=y+Math.sin(a)*l;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();for(const k of [-1,1])grow(u,v,a+k*(.2+insideRandom()*.3),l*(.68+insideRandom()*.16),w*.66)}
   for(const [x,h] of [[180,52],[350,44],[640,54],[800,46],[940,52]])grow(x,256,-Math.PI/2+(insideRandom()-.5)*.15,h,8)
  })
  const mural=new T.MeshStandardMaterial({map:stripes,roughness:.9})
  wall(true,0,0,13.2,stone,[],D);wall(true,0,15.6,L,stone,[],D);wall(true,-.9,13.2,15.6,0x77716a,[],D)
  picture(stripes,6.6,1.35,.1,13.2,2.7);put(mural,plane,at(18.8,1.35,.1,6.4,2.7,1))
  for(const x of [13.2,15.6])part(x,0,-.45,.12,D,.95,0x9b7a52);part(14.4,2.4,-.1,2.4,.6,.3,0x9b7a52)
  part(13.85,0,-.7,1.1,2.3,.25,0x3c3835);for(let r=0;r<4;r++)part(13.85,.5+r*.5,-.56,1,.03,.04,0x9b7a52);part(15,0,-.78,1,2.1,.06,0xb58d5c);rod(15.35,1,-.72,.02,.12,steel)
  insideWalls.push([13.2,15.6,-1,.1])
  // Column row with dark skirting under a dropped beam.
  for(const x of [2.6,7.2,11.8,16.4,21]){part(x,0,3,.75,D,.75,stone,true);part(x,0,3,.79,.16,.79,0x4d4b4a)}
  part(L/2,D-.42,3,L,.42,.62,stone);part(2.6,D-.36,10,.55,.36,14,0xe4e3e0)
  part(12,.0,.13,24,.12,.03,0x4d4b4a)
  // South windows: the film shows daylight from this side.
  wall(true,17,0,L,stone,[],D);for(let x=2.8;x<L;x+=4)windowAt(x,16.88,3.1,Math.PI,1.75,1.5)
  wall(false,0,-1,.3,stone,[],D);wall(false,0,2.9,17,stone,[],D);part(0,2.3,1.6,.16,D-2.3,2.6,stone)
  glassFront(false,0,.3,1.2,0xb9bcbd);part(0,0,1.23,.1,2.3,.07,0xb9bcbd);part(0,0,2.87,.1,2.3,.07,0xb9bcbd)
  // Kitchen: half wall, open hatches and beige band with two dark name plates.
  const beige=0xd3a872
  part(L,0,8.5,.35,1.12,17,stone,true);part(L-.05,1.12,8.5,.6,.05,17,0xc9ccce)
  part(L,2.15,8.5,.3,D-2.15,17,beige);for(const z of [.4,8.6,16.6])part(L,1.12,z,.34,1.05,.8,beige)
  sign('KITCHEN 1',L-.17,2.5,4.5,1.5,.26,-Math.PI/2,'#3a3431','#f3e6cf');sign('KITCHEN 2',L-.17,2.5,12.6,1.5,.26,-Math.PI/2,'#3a3431','#f3e6cf')
  put(flat,post,new T.Matrix4().compose(new T.Vector3(L-.18,2.55,8.6),new T.Quaternion().setFromEuler(new T.Euler(0,0,Math.PI/2)),new T.Vector3(.19,.04,.19)),new T.Color(0xffffff))
  part(L-.21,2.55,8.6,.01,.13,.015,black);part(L-.21,2.545,8.65,.01,.015,.1,black)
  area(pale,L,L+4,0,17,.01);area(board,L,L+4,0,17,D,false);part(L+4,0,8.5,.1,D,17,0x9da2a4);part(L+2,0,0,4,D,.1,0x9da2a4);part(L+2,0,17,4,D,.1,0x9da2a4)
  for(let i=0;i<6;i++){part(L+3.4,0,1.8+i*2.7,1,.9,2.3,0xaab0b2);part(L+3.4,2.1,1.8+i*2.7,1.1,.5,2.3,0x7f8587);rod(L+3.3,.9,1.4+i*2.7,.24,.38,0xc4c8ca)}
  for(let i=0;i<5;i++)part(L+.75,0,2.5+i*2.9,.7,1.05,1.9,0xc2c6c8)
  for(let x=3.5;x<L;x+=3.6)for(let z=1.6;z<17;z+=3.1)lamp(x,z,1.3,.3,D)
  for(const [x,z] of [[8.9,8.2],[16.1,8.2],[8.9,13.4],[16.1,13.4]]){part(x,D-.05,z,.95,.05,.95,0xe7e5df);part(x,D-.07,z,.5,.03,.5,0x9b9a96)}
  // Joined tables, white by the columns and mixed wood tops further in; 240 seats.
  const tables=[],seats=[],put4=(x,z,top)=>{tables.push([x,z,0,top]);insideWalls.push([x-.6,x+.6,z-.78,z+.78]);for(const a of [-.3,.3])for(const s of [-1,1])seats.push([x+a,z+s*.62,s])}
  for(const x of [4.3,5.5,8.9,10.1,13.5,14.7,18.1,19.3])put4(x,1.5,1)
  for(const [r,n] of [11,11,10,10,10].entries())for(let i=0;i<n;i++)put4(3.4+i*1.2+(i>3?1.3:0)+(i>7?1.3:0),5+r*2.55,r===0||r===3&&i<8||r===2&&i>7?0:1)
  // Lobby and GS25.
  wall(true,0,-10.4,0,cream,[],D);wall(false,-10.4,0,16,cream,[],D);wall(true,16,-10.4,0,white,[],D)
  part(-10.3,0,2.4,.06,2.25,1.9,0x8b9295);part(-10.26,0,2.4,.03,2.25,.03,black);sign('나가는 곳 · 계단',-10.29,2.5,2.4,1.7,.26,Math.PI/2,'#0d7a4c','#ffffff',true)
  part(-3.4,0,.1,1.8,2.2,.05,0x2b2f33);sign('복사실',-3.4,2.45,.1,1.2,.28,0,'#1f3347','#ffffff')
  sign('학생식당',-.1,2.62,1.6,1.7,.34,-Math.PI/2,'#ffffff','#3e5a35')
  for(const x of [-8.6,-5.2,-1.8])lamp(x,3,1.3,.3,D)
  glassFront(true,6,-10.4,-6.4);glassFront(true,6,-4.8,-2.4);glassFront(true,6,-2.4,0)
  part(-5.2,2.3,6,10.4,D-2.3,.18,0xf2f3f2);sign('GS25',-4.3,2.62,5.9,1.6,.42,Math.PI,'#ffffff','#1f6fb8',true);part(-6.2,2.42,5.9,2,.42,.02,0x2f9c98,false,glow)
  for(const [a,b] of [[-10.4,-6.4],[-4.8,0]])part((a+b)/2,.95,5.93,b-a,.09,.01,0xd23a35)
  for(const [x,turn] of [[-5.2,0]])for(const [y,h,c] of [[2.42,.16,0x35a79f],[2.3,.07,0x9fd4cf]])part(x,y,15.9,10.2,h,.02,c)
  for(const [y,h,c] of [[2.42,.16,0x35a79f],[2.3,.07,0x9fd4cf]])for(const x of [-10.3,-.1])part(x,y,11,.02,h,9.8,c)
  part(-7.6,0,15.5,5.2,2.1,.7,0xeef1f1,true);for(let i=0;i<5;i++){part(-9.7+i*1.04,.25,15.13,.95,1.7,.02,0xd8ecf0,false,glow);for(let r=0;r<4;r++)bottles(-10.05+i*1.04,.3+r*.41,15.1,8,.1)}
  for(const x of [-8.7,-6.8])shelf(x,10.6,.6,4.4,1.5,4,false)
  shelf(-4.6,11.4,.6,3.2,1.5,4,false);shelf(-2.4,15.6,4,.5,1.9,5,true,[0xe9e6df,0x7fa8c9,0xd9d4c8,0x8a8f94,0xc8505a])
  part(-1.2,0,9.6,.8,.98,3,0x2f9c98,true);part(-1.2,.98,9.6,.9,.04,3.1,0xe9ecea);part(-1.3,1.02,9,.25,.3,.35,black)
  for(const x of [-8,-3])for(const z of [8,11.4,14.4])lamp(x,z,1.5,.3,D)
  dining(tables,seats,[0xc99d6e,0xefeeea],[0x5f9a2e,0x5f9a2e,0xef7d2a,0x24282e,0x24282e,0xeeece7])
 })
}

function insideMap({rooms,walls,frame:[x0,x1,z0],labels}){
 const map=document.createElement('canvas'),c=map.getContext('2d');map.width=map.height=340
 const s=340/(x1-x0),px=x=>(x-x0)*s,pz=z=>(z-z0)*s
 c.fillStyle='#e6ebe8';c.fillRect(0,0,340,340)
 for(const [name,a,b,e,f] of rooms){c.fillStyle=name==='학생식당'?'#f3e3c0':name==='메가커피'?'#ffe978':['로비','복도'].includes(name)?'#ffffff':'#d3e4ea';c.fillRect(px(a),pz(e),(b-a)*s,(f-e)*s)}
 c.fillStyle='#54666b';for(const [a,b,e,f] of walls)c.fillRect(px(a),pz(e),Math.max(1.6,(b-a)*s),Math.max(1.6,(f-e)*s))
 c.fillStyle='#12333a';c.font='bold 17px "Malgun Gothic",sans-serif';c.textAlign='center'
 for(const [text,x,z] of labels)c.fillText(text,px(x),pz(z))
 return map
}
