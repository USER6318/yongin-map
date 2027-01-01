// Interiors of Martial Arts (1), Sport Science (2) and the Gymnasium (8).
// Floor areas and floors of the halls: the university's sports facility page.
// Colours and fittings: its photos there and the films listed in README. Where a
// hall sits on its floor is an estimate, except Martial Arts 5F, which follows
// the floor plan shown in a 2026 student film.
{
 const {font,flat,glow,pane,put,at,plane,post,ball,part,rod,picture,sign,surface,tiles,grey,concrete,terrazzo,pale,board,brick,cream,white,black,steel,lamp,spot,glassFront,windowAt,shape,dining,define,slab,floorArt,chamber,band,flag,uni,mirrors,trusses,box,closed,elevator,wayOut,directory,leaves,sofa,bench,stool,tableAt,area,repeat}=insideKit
 const S=Math.PI,E=Math.PI/2,W=-Math.PI/2 // turns: 0 faces south, S north, E east, W west
 const plain=(c,l,n=1)=>surface(tiles(()=>c,l,n,6),2.4,.5)
 const night=plain('#34332f','#34332f'),stone=0x9ba7aa,shade=surface(tiles(()=>'#c9c5b8','#b7b2a4',2,5),4,.9)
 const hallTop=plain('#8f8a7c','#7d786b',2);hallTop.emissive.set(0x4a463c)
 // Mats of w x d metres with seams; colour(i,j) picks each one.
 const mats=(x0,x1,z0,z1,m,colour,y)=>floorArt(x0,x1,z0,z1,(c,s,w,d)=>{
  for(let i=0;i<w/m;i++)for(let j=0;j<d/m;j++){c.fillStyle=colour(i,j,Math.ceil(w/m),Math.ceil(d/m));c.fillRect(i*m*s,j*m*s,m*s+1,m*s+1);c.strokeStyle='#0000001c';c.strokeRect(i*m*s,j*m*s,m*s,m*s)}
 },y)
 const boards=(c,s,w,d,tones,step=.11)=>{for(let y=0,i=0;y<d;y+=step,i++)for(let x=-(i*37%19)/10;x<w;x+=1.9){c.fillStyle=tones[(i*7+Math.floor(x*3)+99)%tones.length];c.fillRect(x*s,y*s,1.9*s,step*s+1);c.fillStyle='#0000000d';c.fillRect(x*s,y*s,1,step*s)}}
 const line=(c,s,color,w,...p)=>{c.strokeStyle=color;c.lineWidth=w*s;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x*s,y*s):c.moveTo(x*s,y*s));c.stroke()}
 const ring=(c,s,color,w,x,y,r,a=0,b=7)=>{c.strokeStyle=color;c.lineWidth=w*s;c.beginPath();c.arc(x*s,y*s,r*s,a,b);c.stroke()}
 const court=(c,s,x,y,w,d,color)=>{ // basketball, long side along x
  const l=(...p)=>line(c,s,color,.06,...p.map(([a,b])=>[x+a,y+b]))
  l([0,0],[w,0],[w,d],[0,d],[0,0]);l([w/2,0],[w/2,d]);ring(c,s,color,.06,x+w/2,y+d/2,1.8)
  for(const k of [0,1]){const u=v=>k?w-v:v;l([u(0),d/2-2.45],[u(5.8),d/2-2.45],[u(5.8),d/2+2.45],[u(0),d/2+2.45]);ring(c,s,color,.06,x+u(5.8),y+d/2,1.8);ring(c,s,color,.06,x+u(1.6),y+d/2,Math.min(6.6,d/2-.8),k?E:-E,k?E*3:E)}
 }
 const hoop=(x,z,turn,y=2.95)=>{box(x,y,z,turn,0,.9,1.8,1.05,.05,0xf4f5f3);for(const [u,h,w,t] of [[0,.16,.6,.03],[0,.6,.6,.03]])box(x,y+h,z,turn,u,.93,w,t,.02,0xc9402c);for(const u of [-.45,.45])box(x,y+.45,z,turn,u,.45,.05,.05,.9,0x5d6463);box(x,y+.12,z,turn,0,1.15,.45,.03,.45,0xd8562b);box(x,y-.25,z,turn,0,1.15,.36,.36,.36,0xe9e9e4)}
 const mat=(x,z,w,d,n,color=0x2347a0)=>{for(let i=0;i<n;i++)part(x,i*.2,z,w,.185,d,i%2?0x2b53b4:color,i===0)}
 const upright=(x,z,turn,w=2,h=1.9,color=0x2347a0)=>{box(x,0,z,turn,0,.2,w,h,.3,color,true)}
 const pads=(alongX,fixed,side,a,b,h,color,gaps=[],trim)=>{band(alongX,fixed,side,a,b,0,h,color,gaps,.07);if(trim)for(const y of [h*.45,h-.05])band(alongX,fixed,side,a,b,y,.05,trim,gaps,.08)}
 const lamps=(x0,x1,dx,z0,z1,dz,y,w=1.3,d=.3)=>{for(let x=x0;x<=x1;x+=dx)for(let z=z0;z<=z1;z+=dz)lamp(x,z,w,d,y)}
 const pendants=(x0,x1,dx,z0,z1,dz,y)=>{for(let x=x0;x<=x1;x+=dx)for(let z=z0;z<=z1;z+=dz){rod(x,y,z,.22,.25,0x9b9d98);part(x,y-.02,z,.34,.02,.34,0xfff8e6,false,glow)}}
 const cafeSign=paint(640,256,c=>{c.fillStyle='#f2d21b';c.fillRect(0,0,640,256);c.fillStyle='#1d3a6b';c.textAlign='center';c.beginPath();c.arc(320,58,42,0,7);c.fill();c.strokeStyle='#f2d21b';c.lineWidth=5;c.beginPath();c.arc(320,58,31,0,7);c.stroke();c.font='bold 74px Arial';c.fillText('WATCH COFFEE',320,178);c.font='bold 34px Arial';c.fillText('COFFEE & DESSERT',320,228)})

 // ---- Gym machines ---------------------------------------------------------
 const plate=(x,y,z,r,color,alongX)=>put(flat,post,new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(alongX?0:Math.PI/2,0,alongX?Math.PI/2:0)),new T.Vector3(r,.06,r)),new T.Color(color))
 const barbell=(x,y,z,alongX=true,c=0xa03030)=>{alongX?part(x,y,z,2,.035,.035,steel):part(x,y,z,.035,.035,2,steel);for(const s of [-.82,-.74,.74,.82])plate(alongX?x+s:x,y,alongX?z:z+s,.21,s*s>.6?c:0x1d1f21,alongX)}
 const press=(x,z,frame=0xe4e0d4)=>{part(x,.42,z,.32,.09,1.25,0x1f2224);part(x,.0,z-.45,.1,.42,.1,frame);part(x,0,z+.45,.1,.42,.1,frame);for(const s of [-.55,.55])part(x+s,0,z-.6,.07,1.15,.07,frame);barbell(x,1.12,z-.6);insideWalls.push([x-.95,x+.95,z-.8,z+.7])}
 const rack=(x,z,frame=0x26292b)=>{for(const a of [-.6,.6])for(const b of [-.6,.6])part(x+a,0,z+b,.08,2.3,.08,frame);for(const b of [-.6,.6])part(x,2.22,z+b,1.28,.08,.08,frame);for(const a of [-.6,.6])part(x+a,2.22,z,.08,.08,1.2,frame);barbell(x,1.35,z+.62,true,0x2b5aa8);insideWalls.push([x-.8,x+.8,z-.75,z+.8])}
 const machine=(x,z,frame=0xe4e0d4)=>{part(x,0,z-.55,.62,2.05,.4,0x2a2d2f);for(let i=0;i<9;i++)part(x,.15+i*.13,z-.34,.42,.1,.05,i%2?0x3a3d3f:0x55595b);for(const s of [-.36,.36])part(x+s,0,z-.55,.09,2.15,.5,frame);part(x,2.08,z-.2,.09,.09,1.1,frame);part(x,.42,z+.3,.45,.1,.45,0x1c1e20);part(x,.6,z+.02,.42,.75,.1,0x1c1e20);part(x,0,z+.2,.1,.42,.9,frame);insideWalls.push([x-.5,x+.5,z-.8,z+.65])}
 const treadmill=(x,z,turn)=>{box(x,.05,z,turn,0,0,.75,.14,1.7,0x1d2022,true);for(const u of [-.36,.36])box(x,.15,z,turn,u,.7,.06,1.15,.06,0x5b6063);box(x,1.2,z,turn,0,.72,.8,.3,.12,0x2b2f32);box(x,1.24,z,turn,0,.65,.4,.2,.02,0x4a86a8,false,glow)}
 const dumbbells=(x,z,w)=>{for(let r=0;r<3;r++){part(x,.25+r*.33,z-r*.14,w,.05,.3,0xd9d6cb);for(let i=0;i<w/.24-1;i++){const u=x-w/2+.2+i*.24;for(const s of [-.1,.1])part(u,.3+r*.33,z-r*.14+s,.13,.13,.1,0x232628);part(u,.35+r*.33,z-r*.14,.03,.03,.2,0xb9bcbe)}}insideWalls.push([x-w/2,x+w/2,z-.5,z+.2])}

 // ======== Martial Arts College (1) =======================================
 define(1,'1층',{name:'무도대학',basis:'단호홀·왓챠커피·로비는 학교 영상과 사진 참고 · 방 배치, 크기와 객석 수는 추정',exit:[0,6.8],start:{lobby:[0,5.6,0]},frame:[-24,28,-42,9],labels:[['단호홀',0,-20],['왓챠커피',21.5,3]],
  level:(x,z)=>z>-9.4?0:Math.max(-2,(z+9.4)*.105)},()=>{
  const F=4,slate=surface(tiles((i,j)=>(i+j)%2?'#7f8a8f':'#89949a','#6d777c',3,10),2.7,.35)
  chamber('로비',[-16,16,-7,8],slate,F,stone,{n:[[-7,-4.6],[4.6,7]],e:[[3.2,4.6]]})
  wayOut(0,7.85,S,8);for(const x of [-11,-5.5,0,5.5,11])for(const z of [-3.5,.5,4.5])lamp(x,z,1.1,1.1,F)
  // Coffee shop: dark glass front with the yellow panel over the opening.
  band(false,15.92,-1,-3.4,4.7,2.35,1.3,0x1d2430);glassFront(false,15.84,-3.4,3.2,0x20262e,true,2.35)
  for(let z=-2.1;z<3;z+=1.3)part(15.84,0,z,.07,2.35,.06,0x20262e)
  picture(cafeSign,15.8,3,2.3,2.7,1.08,W)
  for(const [z,c] of [[-2.7,0xf3b7c4],[-1.4,0xe7d5b0],[-.1,0xf6f2ea]]){box(15.8,.35,z,W,0,.02,.42,.75,.01,0x4b2e22);for(let i=0;i<3;i++)box(15.8,1.1+i*.17,z,W,0,.03,.5-i*.13,.18,.01,c)}
  chamber('왓챠커피',[16,26,-5,7],concrete,3.2,0xe9e4da,{w:[[-3.4,4.6]]})
  part(23.6,0,-1.2,.7,1.05,6.2,0x5b3c26,true);part(23.6,1.05,-1.2,.85,.05,6.3,0xd9c7a6);part(25.6,0,-1.2,.6,1,6,0xb9bdbf,true)
  for(const z of [-3.4,-1.6,.4])part(25.55,1,z,.5,.45,.6,0x33383b);for(const z of [-3,-1,1])part(25.85,2,z,.03,.65,1.6,[0xf2d21b,0x3a2a20,0xf2d21b][(z+3)/2],false,glow)
  for(const [x,z] of [[18.2,-3.2],[18.2,-.4],[18.2,2.2],[20.8,-3.2],[20.8,5.2],[23.8,5.2]]){part(x,.72,z,.75,.04,.75,0xb98a55);part(x,0,z,.07,.72,.07,black);part(x,0,z,.44,.02,.44,black);insideWalls.push([x-.4,x+.4,z-.4,z+.4]);stool(x,z+.7,S,0xb98a55);stool(x,z-.7,0,0xb98a55)}
  windowAt(21,6.88,7,S,1.6,1.9);for(let x=18;x<26;x+=2.6)for(const z of [-3,0,3,5.8])spot(x,z,3.2)
  // Framed painting, bulletin, seats and closed rooms.
  box(-15.84,1.5,0,E,0,.03,2.2,1.5,.06,0x9a7a4a);box(-15.84,1.58,0,E,0,.06,2.04,1.34,.03,0xdfe6dd)
  directory('무도대학 층별 안내',[['6층','세미나실'],['5층','트레이닝장'],['4층','유도실기장 · 무도대학교학과'],['3층','대학원교학과 · 강의실'],['2층','태권도 · 용무도실기장 · 강의실'],['1층','단호홀 · 세미나실 · 왓챠커피'],['지하','경호무도실습실 · 기계경비실습실']],-15.8,1.9,-4.4,2.6,E)
  bench(-9.5,-6.2,0,5);bench(9.6,-6.2,0,5);bench(-13,6.9,S,5)
  sign('단호홀',0,3.1,-6.8,3,.6,0,'#7b2a26','#f4e6cf');closed('12101 세미나실',-15.83,3.6,E,0x7a5a3c,true);elevator(12.6,-6.82,0)
  for(const x of [-5.8,5.8])band(true,-6.84,1,x-1.35,x+1.35,2.3,.12,0x5a3a26)
  // Danho Hall: raked blue seats, red stage, red side curtains, wood reflectors.
  const h=6.6,dark=surface(tiles(()=>'#4d4640','#443d38',2,6),3,.95)
  chamber('단호홀',[-15,15,-41,-7],null,h,0xb9a588,{s:[[-7,-4.6],[4.6,7]]},night)
  area(dark,-15,15,-9.4,-7,.002)
  for(let i=0;i<22;i++)part(0,-2.2,-9.4-i*.905-.45,30,2.2-(i+.5)*.905*.105,.91,0x57504a)
  part(0,-2.2,-31,30,.2,5,0x57504a)
  for(const x of [-14.85,14.85]){part(x,-2.2,-24,.16,2.2,34,0x7d5c40);for(let i=0;i<6;i++)part(x*.993,.7,-12-i*3.4,.16,3.6,2.5,i%2?0x8a3b2b:0xa88f6e)}
  const row=.92,seats=[];for(let r=0;r<20;r++){const z=-10.4-r*row,y=Math.max(-2,(z+9.4)*.105);for(const [a,n] of [[-12.9,12],[-4.64,16],[5.95,12]])for(let i=0;i<n;i++)seats.push([a+.29+i*.58,y-.03,z])}
  repeat(shape([[cubeOf(),at(0,.42,0,.5,.09,.42),0x24407c],[cubeOf(),at(0,.72,.22,.5,.55,.08),0x2b4c90],[cubeOf(),at(-.27,.3,0,.05,.6,.42),0x1c1e22],[cubeOf(),at(.27,.3,0,.05,.6,.42),0x1c1e22]]),seats,([x,y,z])=>at(x,y,z))
  for(const [a,b] of [[-12.9,-5.95],[-4.65,4.65],[5.95,12.9]])insideWalls.push([a,b,-28.4,-10.1])
  part(0,-2,-36,24,1,9,0x8c2f27,true);part(0,-1.02,-36,29.6,.02,9,0x8c2f27);part(0,-1,-36,24,.02,9,0xc33a2c);part(0,-1.98,-31.48,24,.9,.04,0x5d231d)
  insideWalls.push([-15,-12,-41,-31.5],[12,15,-41,-31.5]);for(const s of [-1,1]){part(s*13.5,-2,-31.6,3,8.6,.3,0x6e4a33);for(let i=0;i<5;i++)part(s*(12.2-i*.42),-1,-32.6-i*.1,.4,5.6,.3,i%2?0x9c1f1f:0xb32626)}
  part(0,4.3,-31.9,24,2.3,.3,0xa92424);part(0,-1,-40.7,30,1.2,.1,0x6e4a33);part(0,-1,-40.3,24,5.5,.1,0xe9e2d2);flag(-1.6,2.9,-40.2,1.8);uni(1.6,2.9,-40.2,2.2)
  part(0,-1,-34.4,.7,1.15,.5,0x6b4127);uni(0,-.3,-34.13,.6);part(0,6,-24,18,.12,.5,0x24211e);for(let x=-8;x<9;x+=2)part(x,5.75,-24,.25,.28,.3,0x111111);for(let x=-10;x<11;x+=4)for(let z=-28;z<-8;z+=4)spot(x,z,h)
 })
 function cubeOf(){return cube}

 // Corridor on the south side of the two halls of 2F and 4F.
 const hallway=(plates)=>{
  chamber('복도',[-26,47,14.4,17.8],grey,2.9,0xe9e6dd,{n:[[-12.2,-9.8],[23.8,26.2]]})
  band(true,17.72,-1,-26,47,0,1,0xb9c3bf);for(let x=-24;x<47;x+=4)lamp(x,16.1,1.3,.3)
  elevator(8,17.69,S);plates.forEach(([t,x])=>closed(t,x,17.68,S));for(const x of [-21,-15,36,42])windowAt(x,17.66,2,S)
  for(const x of [-11,25])band(true,14.44,1,x-1.3,x+1.3,2.3,.1,0x5d6463)
 }
 define(1,'2층',{name:'무도대학',basis:'태권도·용무도실기장은 학교 사진과 면적(1,244㎡, 578㎡) 참고 · 위치와 층 배치는 추정',start:{lobby:[8,16.2,.9],taekwondo:[25,12,0],yongmu:[-11,12,0]},frame:[-27,48,-29,46],labels:[['태권도실기장',25,2],['용무도실기장',-11,5]]},()=>{
  hallway([['12201',-2],['12202',2],['12203',14],['12204',19],['12207',30]]);sign('태권도실기장',25,2.6,14.5,2,.32);sign('용무도실기장',-11,2.6,14.5,2,.32)
  // Taekwondo: blue mats with coral bands, mirrors, framed flag and emblem.
  const [a,b,c0,d0]=[3,47,-13.9,14.4],h=5.2
  chamber('태권도실기장',[a,b,c0,d0],null,h,0xf1f1ef,{s:[[23.8,26.2]]})
  floorArt(a,b,c0,d0,(c,s,w,d)=>{c.fillStyle='#74aee0';c.fillRect(0,0,w*s,d*s);c.fillStyle='#e8788c';for(const x of [7,24.5]){c.fillRect(x*s,8*s,12.5*s,12.5*s);c.fillStyle='#74aee0';c.fillRect((x+1)*s,9*s,10.5*s,10.5*s);c.fillStyle='#e8788c'}for(const y of [2.4,d-3.4])c.fillRect(0,y*s,w*s,1*s);c.strokeStyle='#2c5f9330';c.lineWidth=2;for(let x=0;x<w;x++)c.strokeRect(x*s,0,s,d*s);for(let y=0;y<d;y++)c.strokeRect(0,y*s,w*s,s)})
  mirrors(true,c0+.2,a+.6,b-.6,.15,2.1,0);band(true,c0+.16,1,a,b,0,.15,0x8a6a45)
  for(const [x,t] of [[21.5,0],[28.5,1]]){part(x,2.75,c0+.2,2.9,1.9,.06,0xb98f3c);t?(part(x,2.85,c0+.23,2.7,1.7,.02,0xffffff),uni(x,3.7,c0+.27,2.3)):flag(x,3.7,c0+.25,2.6)}
  uni(12,3.7,c0+.2,4.2);sign('跆拳道場',38.5,3.7,c0+.2,3.6,.9,0,'#7a4a24','#f2e2b8')
  for(const x of [15,25,35]){part(x,h-.25,.3,.5,.25,28,0xd9daf0);for(const z of [-9,0,9])part(x,h-.28,z,4.6,.04,.25,0xf4f8ff,false,glow)}lamps(9,43,6.8,-10,12,5.4,h,1.2,1.2)
  for(let z=-8;z<12;z+=5)windowAt(b-.2,z,3.4,W,3.2,1.6);for(const x of [8,14,34,40])mat(x,13.4,2,1.1,3)
  // Yongmudo: yellow and blue mats, green wall pads with yellow lines.
  const [e,f,g,k]=[-25,3,-6.2,14.4],hh=4.4
  chamber('용무도실기장',[e,f,g,k],null,hh,0xf0f0ea,{s:[[-12.2,-9.8]]})
  mats(e,f,g,k,1,(i,j,n,m)=>{const q=Math.min(i,j,n-1-i,m-1-j);return q<2?(i+j)%2?'#4aa6cf':'#e9c94f':q<4?'#5fb4d6':(i+j)%2?'#ecd06a':'#e6c552'})
  pads(true,g+.16,1,e+.1,f-.1,1.7,0x127a4a,[],0xe2c93c);for(const x of [e+.16,f-.16])pads(false,x,x<0&&x<-10?1:-1,g+.1,k-.1,1.7,0x127a4a,[],0xe2c93c)
  for(const x of [-20,-11,-2])windowAt(x,g+.22,3.4,0,2.35,.95);flag(-11,3.6,g+.2,1.9);uni(-18,3.6,g+.2,3);sign('동양무예학과',-4,3.6,g+.2,3,.6)
  for(const x of [-15.5,-6.5])part(x,0,g+.3,.8,hh,.5,0xe6e6df,true);part(-11,hh-.12,4,20,.12,.25,0xdcd8c6);part(-11,hh-.12,9,20,.12,.25,0xdcd8c6);pendants(-22,0,5.5,-3,12,5,hh-.25)
  part(-23.6,0,-5.2,1.6,1.6,1,0xc9cccb,true);rod(-16.6,0,-5.2,.1,1.5,0x2a2a2a);insideWalls.push([-16.8,-16.4,-5.4,-5])
 })
 define(1,'4층',{name:'무도대학',basis:'유도실기장1은 학교 사진과 면적(1,244㎡) 참고 · 유도실기장2 모습과 층 배치는 추정',start:{lobby:[8,16.2,.9],judo:[25,12,0]},frame:[-27,48,-29,46],labels:[['유도실기장 1',25,2],['유도실기장 2',-11,5]]},()=>{
  hallway([['12413 무도대학교학과',-3],['12403',14],['12404',19]]);sign('유도실기장 1',25,2.6,14.5,2,.32);sign('유도실기장 2',-11,2.6,14.5,2,.32)
  const [a,b,c0,d0]=[3,47,-13.9,14.4],h=8.4
  chamber('유도실기장 1',[a,b,c0,d0],null,h,0xc9c5bb,{s:[[23.8,26.2]]},hallTop)
  mats(a,b,c0,d0,1,(i,j,n)=>{const m=Math.abs(i-n/2);return j<3||j>25?'#c8414a':m<5.5?(i+j)%2?'#d9a0a0':'#c63f4c':(m-5.5)%14<11&&j>5&&j<24?'#eecb4e':'#c8414a'})
  for(let y=1;y<5;y+=1)band(true,c0+.16,1,a,b,y*1.02,.02,0xaaa69b);for(let x=a+2;x<b;x+=2)part(x,0,c0+.18,.02,5.2,.02,0xaaa69b)
  mirrors(true,c0+.24,a+1,b-1,.1,1.5,0);for(let x=a+3.2;x<b;x+=6.3){windowAt(x,c0+.2,5.8,0,6.6,2.3)}for(let z=-10;z<14;z+=6)for(const x of [a+.2,b-.2])windowAt(x,z,5.2,x<20?E:W,6.6,2.3)
  trusses(false,[a,b,c0,d0],h-1.2,0xb8bab4,5.5);for(const x of [11,20,30,39])part(x,h-1.5,.2,.5,.5,28,0xc9974f)
  flag(25,3.3,c0+.3,2.2);sign('용인대학교',19.6,3.6,c0+.3,.9,2.2,0,'#ffffff','#0a6f94');sign('유도',30.4,3.6,c0+.3,.9,2.2,0,'#ffffff','#26407c');uni(35.6,3.9,c0+.3,4.4)
  part(9,3,c0+.3,1.1,.5,.1,0x1c1e20);part(9,3.1,c0+.36,.9,.28,.02,0xd23a35,false,glow)
  put(flat,post,new T.Matrix4().compose(new T.Vector3(8,1.35,-12.4),new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,0)),new T.Vector3(.75,1,.75)),new T.Color(0xead9b6));part(8,0,-12.4,1.2,.7,.8,0x5b3c26,true)
  for(let i=0;i<4;i++)mat(27+i*2.6,-12.6,2.4,1.3,2+i%3);for(const x of [4.6,6.2])part(x,0,-13.1,1.3,1.2,.8,0x8d9698,true)
  for(let i=0;i<7;i++)rod(39+i*.9,2,-13.5,.025,5.5,0xc9b28a);pendants(9,43,8.5,-9,11,6.6,h-1.45)
  const [e,f,g,k]=[-25,3,-6.2,14.4],hh=4.4
  chamber('유도실기장 2',[e,f,g,k],null,hh,0xf0f0ec,{s:[[-12.2,-9.8]]})
  mats(e,f,g,k,1,(i,j,n,m)=>Math.min(i,j,n-1-i,m-1-j)<4?'#c8414a':'#eecb4e')
  pads(true,g+.16,1,e+.1,f-.1,1.5,0x2d5f8e);for(const s of [-1,1])pads(false,s<0?e+.16:f-.16,-s,g+.1,k-.1,1.5,0x2d5f8e)
  for(const x of [-20,-11,-2])windowAt(x,g+.2,4.6,0,2.5,1.5);flag(-11,3.75,g+.2,1.3);pendants(-22,0,5.5,-3,12,5,hh-.25)
 })
 // 5F after the plan in the film: a double-loaded corridor and the square block.
 define(1,'5층',{name:'무도대학',basis:'2026년 재학생 영상의 5층 도면과 헬스장 장면 참고 · 기구 위치와 치수는 추정',start:{lobby:[-21.7,-.1,W],gym:[2,0,W]},frame:[-55,31,-37,49],labels:[['트레이닝장',15,3],['연구실 501~523',-30,10]]},()=>{
  const tile=surface(tiles((i,j)=>(i+j)%2?'#c9c6bc':'#c1beb3','#a8a599',3,8),2.7,.35),wallC=0xe8e8e3
  chamber('복도',[-53.7,-5.2,-1.7,1.5],tile,2.7,wallC,{n:[[-24.2,-19.4]],e:[[-1.3,1.1]]})
  chamber('엘리베이터 홀',[-24.2,-19.4,-5,-1.7],tile,2.7,wallC,{s:true});elevator(-22.8,-4.8,0);closed('계단',-20.5,-4.82,0)
  band(true,-1.55,1,-53.7,-5.2,0,.14,0x2b2c2c,[[-24.2,-19.4]]);band(true,1.34,-1,-53.7,-5.2,0,.14,0x2b2c2c)
  for(let i=0;i<13;i++)closed('125'+String(i+1).padStart(2,'0'),-48.4+i*3.38,1.32,S,0x8d9194)
  for(const [i,n] of ['514','515','516','517','518','519'].entries())closed('12'+n,-52+i*3.38,-1.52,0,0x8d9194)
  for(const [i,n] of ['520','521','522','523'].entries())closed('12'+n,-17.6+i*3.38,-1.52,0,0x8d9194)
  closed('화장실',-29,-1.52,0,0xb9b2a4);for(let x=-51;x<-6;x+=4.2)lamp(x,-.1,.9,.9,2.7)
  // Link with wooden shoe shelves, then the glass door.
  chamber('연결 통로',[-5.2,0,-1.7,1.5],tile,2.7,wallC,{e:[[-1.3,1.1]],w:true})
  for(const z of [-1.42,1.22]){part(-2.6,0,z,4,1.9,.3,0x8a5a34,true);for(let i=0;i<8;i++)for(let r=0;r<5;r++)part(-4.35+i*.5,.12+r*.36,z+(z<0?.14:-.14),.42,.28,.04,0x4c2f1b)}
  part(-5.2,2.3,-.1,.3,.4,3,0x4a4f52);sign('비상구',-5.4,2.52,-.1,.5,.22,W,'#0d7a4c','#ffffff',true)
  const teal=surface(tiles(()=>'#74b8b3','#74b8b3',1,5),3,.3)
  chamber('트레이닝장',[0,29.3,-9.4,15.2],teal,3,0xeceeeb,{w:[[-1.3,1.1]]})
  chamber('사무실',[22.8,29.3,-9.4,-1.8],pale,3,0xeceeeb,{w:[[-4.6,-3.6]]});for(const [z0,z1] of [[8.5,15.2]])chamber('탈의실 · 샤워실',[22.8,29.3,z0,z1],pale,3,0xeceeeb,{w:[[10,11]]})
  chamber('탈의실',[0,6.2,8.5,15.2],pale,3,0xeceeeb,{e:[[10,11]]});chamber('화장실',[0,6.2,-9.4,-4.4],pale,3,0xeceeeb,{e:[[-7,-6]]})
  for(let i=0;i<8;i++){part(28.9,0,9+i*.72,.5,1.9,.66,i%2?0xb9c2c4:0xa9b3b6,true);part(.45,0,9+i*.72,.5,1.9,.66,i%2?0xb9c2c4:0xa9b3b6,true)}part(3,0,-9,4.6,.85,.5,0xf1f1ee,true);mirrors(true,-9.2,.8,5.2,1,.9,0)
  tableAt(26,-7,1.6,.75,0xb98a55);stool(26,-7.8,0,0x24282a)
  windowAt(29.15,3.3,8.5,W,1.6,2);for(let x=9;x<22;x+=4.4)windowAt(x,-9.2,3.8,0,1.75,1.7);for(let x=9;x<22;x+=4.4)windowAt(x,15,3.8,S,1.75,1.7)
  floorArt(9,21.6,8.6,14.8,(c,s,w,d)=>{c.fillStyle='#25282a';c.fillRect(0,0,w*s,d*s);line(c,s,'#3a3e41',.02,...[...Array(26)].flatMap((_,i)=>i%2?[[w,i*.25],[0,i*.25+.25]]:[[0,i*.25],[w,i*.25]]))},.02)
  for(let i=0;i<4;i++)rack(10.6+i*3.1,13.2);for(let i=0;i<4;i++)press(10.6+i*3.1,9.9,0x2b2f32)
  for(let i=0;i<6;i++)treadmill(9.2+i*1.7,-7.8,S);for(let i=0;i<5;i++)machine(9+i*2.4,-3.4);for(let i=0;i<4;i++)machine(10+i*2.6,.6,i%2?0x2b2f32:0xe4e0d4);for(let i=0;i<4;i++)machine(9.6+i*2.7,4.8)
  dumbbells(24.7,7.9,3.6);dumbbells(3.2,7.9,5);machine(25.4,3.4);machine(27.6,3.4)
  for(const x of [7.4,21.7])for(const z of [-1.6,6.6])part(x,0,z,.6,3,.6,0xf0f1ee,true)
  mat(19.8,6.8,1.6,.7,1,0x2f8a5a);lamps(4,28,4,-7,14,3.5,3,.35,1.2)
 })
 define(1,'지하 1층',{name:'무도대학',basis:'경호무도실습실은 학교 영상, 라운지는 학교 사진 참고 · 방 배치와 크기는 추정',start:{lobby:[0,7,0]},frame:[-22,22,-24,20],labels:[['경호무도실습실',-10,-5],['창의융합라운지',11,-3]]},()=>{
  chamber('복도',[-21,21,5,8.4],grey,2.9,cream,{n:[[-11.2,-8.8],[9.8,12.2]]});for(let x=-19;x<21;x+=4)lamp(x,6.7,1.3,.3);elevator(0,8.29,S);closed('12B05 기계경비실습실',-6,8.28,S);closed('여학생휴게실',6,8.28,S);sign('12B03 경호무도실습실',-10,2.6,5.1,2.4,.28);sign('창의융합라운지',11,2.6,5.1,2,.32)
  chamber('경호무도실습실',[-20.5,.5,-10,5],null,3.2,0xe9e9e6,{s:[[-11.2,-8.8]]})
  mats(-20.5,.5,-10,5,1,(i,j,n,m)=>Math.min(i,j,n-1-i,m-1-j)<2?'#c8414a':(i+j)%2?'#efd062':'#eac54a')
  pads(true,-9.84,1,-20.4,.4,1.8,0x8d9499);pads(false,-20.34,1,-9.9,4.9,1.8,0x8d9499);pads(false,.34,-1,-9.9,4.9,1.8,0x8d9499);for(let x=-19;x<0;x+=1.5)part(x,0,-9.75,.02,1.8,.03,0x6f767b)
  flag(-10,2.6,-9.8,1.3);lamps(-18,0,4.4,-8,4,3.6,3.2)
  lounge(1.5,20.5,-7,5,[[9.8,12.2]])
 })
 // Creative lounge after the three photos: dark tables, cream chairs, green
 // waiting seats and tall black-framed windows.
 function lounge(x0,x1,z0,z1,gap){
  chamber('창의융합라운지',[x0,x1,z0,z1],concrete,3,0xf0efea,{s:gap})
  for(let x=x0+2;x<x1-1;x+=2.6)windowAt(x,z0+.2,2.2,0,1.5,2.4)
  const tables=[],seats=[];for(let i=0;i<Math.floor((x1-x0-5)/2.8);i++)for(const z of [z0+2.6,z0+5.4]){const x=x0+2+i*2.8;tables.push([x,z]);insideWalls.push([x-.6,x+.6,z-.78,z+.78]);for(const a of [-.3,.3])for(const s of [-1,1])seats.push([x+a,z+s*.62,s])}
  dining(tables,seats,[0x3a322c],[0xeee6d2])
  for(let i=0;i<4;i++)box(x1-.9,0,z0+2+i*1.3,W,0,0,1.1,.42,.7,0x7fae3a,true),box(x1-.9,.42,z0+2+i*1.3,W,0,-.28,1.1,.5,.14,0x8fbd46)
  for(let x=x0+2;x<x1;x+=3.4)for(let z=z0+1.8;z<z1;z+=3)lamp(x,z,1.3,.3,3)
 }
 insideKit.lounge=lounge

 // ======== Sport Science College (2) =======================================
 define(2,'1층',{name:'체육과학대학',basis:'로비 화단, 특수체육·체조실기장은 학교 영상·사진과 면적(389㎡) 참고 · 방 배치는 추정',exit:[0,6.8],start:{lobby:[0,5.8,.15],special:[-14,0,E],gym:[14,0,W]},frame:[-37.5,37.5,-38,37],labels:[['특수체육실기장',-24,0],['체조실기장',24,0]]},()=>{
  const F=4.2,speckle=surface(tiles(()=>'#dcd8cd','#cbc7bb',2,26),2.4,.25)
  chamber('로비',[-12,12,-7,8],speckle,F,0xeeece4,{w:[[2.2,4.4]],e:[[2.2,4.4]]});wayOut(0,7.85,S,6)
  // Brick planter with palms and bamboo, black benches round it, yellow lockers.
  const [px,pz,pw,pd]=[-3.6,-2.6,6.4,3.2]
  for(const [x,z,w,t] of [[px,pz+pd/2,pw,0],[px,pz-pd/2,pw,S],[px+pw/2,pz,pd,E],[px-pw/2,pz,pd,W]]){const g=new T.PlaneGeometry(1,1),uv=g.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*w/.8,uv.getY(i)*.62/.8);put(brick,g,at(x,.31,z,w,.62,1,t));box(x,.62,z,t,0,-.1,w,.07,.24,0x9a4d36)}
  part(px,.02,pz,pw-.1,.58,pd-.1,0x4a3524,false);insideWalls.push([px-pw/2,px+pw/2,pz-pd/2,pz+pd/2])
  for(let i=0;i<9;i++){const x=px-2.7+i*.68,z=pz-.9+(i%3)*.85,h=1.5+i%4*.5;for(let k=0;k<3;k++)rod(x+k*.09,.6,z+k%2*.1,.018,h,0x6f8a45);leaves(x,.5,z,h,.42,34)}
  bench(px,pz+pd/2+.5,0,8);bench(px+pw/2+.5,pz,E,4)
  for(let i=0;i<6;i++){part(-7.5+i*.5,0,-6.65,.48,1.9,.5,i%2?0xf0b81c:0xe7ac10,true);for(const y of [.62,1.24])part(-7.5+i*.5,y,-6.39,.48,.02,.02,0x9b7410)}
  put(insideView,plane,at(-3.6,3.1,-6.82,6.6,1.9,1,0));for(let i=0;i<=6;i++)part(-6.9+i*1.1,2.15,-6.8,.06,1.9,.06,0x54605f);part(0,F-.03,-2.6,7,.02,3,0xf7fbff,false,glow)
  directory('체육과학대학 층별 안내',[['4층','탁구 · 댄스실기장'],['3층','교학과 · 스포츠마사지실'],['2층','시청각실 · 강의실'],['1층','특수체육 · 체조실기장 · 강의실']],11.8,1.8,-3.4,2.6,W)
  elevator(5.6,-6.82,0);closed('8101',8.6,-6.83,0);closed('8105',-9.6,7.82,S);closed('8106',8.6,7.82,S);lamps(-9,9,4.5,1,6,3.4,F);lamps(3,9,3,-5,-2,3,F)
  sign('8108 특수체육실기장',-11.8,2.6,3.3,2.4,.3,E);sign('8109 체조실기장',11.8,2.6,3.3,2.2,.3,W)
  // Special PE: dark strip floor with court lines, green pads, hoops.
  const h=7
  chamber('특수체육실기장',[-36.3,-12,-8,8],null,h,0xf0efe9,{e:[[2.2,4.4]]})
  floorArt(-36.3,-12,-8,8,(c,s,w,d)=>{boards(c,s,w,d,['#7d5136','#8b5d3f','#6f4630','#946848','#5f3b28']);court(c,s,1.2,1,w-2.4,d-2,'#e9e4d2');line(c,s,'#4b8fd0',.05,[4,2.5],[20,2.5],[20,13.5],[4,13.5],[4,2.5]);line(c,s,'#d9c04a',.05,[7,1],[7,15]);line(c,s,'#d9c04a',.05,[17.3,1],[17.3,15])})
  pads(true,-7.84,1,-36.2,-12.1,2,0x127a4a,[],0xc9b63c);pads(true,7.84,-1,-36.2,-12.1,2,0x127a4a,[],0xc9b63c)
  for(let x=-33.6;x<-13;x+=4.6)for(const z of [-7.8,7.8]){windowAt(x,z,1.9,z<0?0:S,2.9,1.3);windowAt(x,z,2.1,z<0?0:S,5.5,1.8)}
  hoop(-36.1,0,E);hoop(-12.2,-1.4,W);upright(-36.1,-5.6,E,2);closed('',-36.12,5.4,E);lamps(-34,-14,3.4,-6,6,3,h,1.3,.35)
  for(let i=0;i<9;i++)part(-24,h-.7,-7+i*1.75,23,.02,.02,0x4fb09a);for(const x of [-15,-16.2])wheelchair(x,-6.6)
  // Gymnastics: grey-green mats, tan sprung floor with blue edge, vault, pit mats.
  chamber('체조실기장',[12,36.3,-8,8],null,h,0xf1efe8,{w:[[2.2,4.4]]})
  floorArt(12,36.3,-8,8,(c,s,w,d)=>{c.fillStyle='#4f9f86';c.fillRect(0,0,w*s,d*s);c.fillStyle='#6d7f80';c.fillRect(0,0,6*s,d*s);line(c,s,'#ffffff30',.03,...[...Array(14)].flatMap((_,i)=>i%2?[[i*2,d],[i*2+2,d]]:[[i*2,0],[i*2+2,0]]))})
  part(27.6,0,0,14.5,.22,12.6,0x274fa6,true);part(27.6,.22,0,13.6,.03,11.7,0xcfa97a);part(19.2,0,-5.6,2.2,.25,4.2,0x274fa6,true);part(19.2,0,5.6,2.2,.25,4,0x3f73cc,true)
  for(let x=14.6;x<35;x+=4.6)for(const z of [-7.8,7.8]){windowAt(x,z,2.3,z<0?0:S,1.9,1.5);windowAt(x,z,2.3,z<0?0:S,5.3,1.9)}
  hoop(36.1,0,W,3.8);upright(36.1,-5.4,W,2.2,2.1);for(const [z,c] of [[-2.6,0xc93a35],[-1.6,0xe0b52f],[2.8,0x3a8f55]])box(36.1,0,z,W,0,.35,.9,.9,.6,c,true)
  rod(16.6,.35,-1.6,.42,.75,0xe9e9e4);rod(16.6,0,-1.6,.5,.35,0x24282a);insideWalls.push([16.1,17.1,-2.1,-1.1]);for(const s of [-1,1])part(15+s*1.1,0,-6.7,.08,1.9,.08,0xe6e6e2);part(15,1.85,-6.7,2.3,.05,.05,0xb98a55);insideWalls.push([13.8,16.2,-7,-6.4]);lamps(14,34,3.4,-6,6,3,h,1.3,.35)
 })
 function wheelchair(x,z){for(const s of [-.3,.3])plate(x+s,.32,z,.32,0x202325,true);part(x,.42,z,.46,.06,.42,0x1f3f7a);part(x,.5,z+.2,.46,.42,.05,0x1f3f7a);insideWalls.push([x-.4,x+.4,z-.4,z+.4])}
 define(2,'4층',{name:'체육과학대학',basis:'탁구·댄스실기장은 학교 사진과 면적(각 380㎡) 참고 · 층 배치는 추정',start:{lobby:[0,2,0],table:[-13,-1,0],dance:[13,-1,0]},frame:[-26.5,26.5,-34,19],labels:[['탁구실기장',-13,-8],['댄스실기장',13,-8]]},()=>{
  chamber('복도',[-26,26,0,3.4],terrazzo,2.9,cream,{n:[[-14.2,-11.8],[11.8,14.2]]});for(let x=-24;x<26;x+=4)lamp(x,1.7,1.3,.3);elevator(0,3.29,S);for(const x of [-20,-8,8,20])windowAt(x,3.26,2.4,S)
  sign('8420 탁구실기장',-13,2.6,.12,2.1,.3);sign('8419 댄스실기장',13,2.6,.12,2.1,.3)
  const h=4
  chamber('탁구실기장',[-25.6,-.8,-15.3,0],null,h,0xf0eee6,{s:[[-14.2,-11.8]]})
  floorArt(-25.6,-.8,-15.3,0,(c,s,w,d)=>boards(c,s,w,d,['#d8b57c','#cfa96e','#dcbd88','#c89f62']))
  pads(true,-15.14,1,-25.5,-.9,1.7,0x127a4a,[],0x0b5b37);pads(false,-25.44,1,-15.2,-.1,1.7,0x127a4a,[],0x0b5b37);pads(false,-.96,-1,-15.2,-.1,1.7,0x127a4a,[],0x0b5b37)
  for(let x=-22.5;x<-2;x+=4.6)windowAt(x,-15.05,1.9,0,2.2,1.7)
  for(const x of [-21,-15.6,-10.2,-4.8])for(const z of [-11.6,-6.6])pingpong(x,z);for(let i=0;i<7;i++)part(-24.3+i*1.9,0,-3.2,1.8,.7,.04,0x2b3f9a);for(let i=0;i<5;i++)part(-9.2+i*1.9,0,-3.2,1.8,.7,.04,0x2b3f9a)
  insideWalls.push([-25.4,-12.1,-3.3,-3.1],[-10.2,-.8,-3.3,-3.1]);for(const x of [-21,-15,-9,-3])part(x,h-.35,-7.6,.4,.35,15,0xe6e3d8);lamps(-24,-3,3.2,-13.5,-2,3.6,h,1.3,.3)
  chamber('댄스실기장',[.8,25.6,-15.3,0],null,h,0xf2f1ec,{s:[[11.8,14.2]]})
  floorArt(.8,25.6,-15.3,0,(c,s,w,d)=>boards(c,s,w,d,['#6e4530','#83573c','#94674a','#5d3926','#7a4f37','#a37655'],.09))
  mirrors(false,.98,-15,-.3,.2,2.2,E);for(let z=-13;z<-1;z+=3.4)part(1.5,0,z,.4,h,.4,0xf5f4f0,true);for(let z=-13;z<-1;z+=3.6)windowAt(25.4,z,2.9,W,2,2.2)
  for(const y of [.85,1.1])part(25.1,y,-7.6,.045,.045,14.4,0xb98a55);for(let z=-14;z<0;z+=2.8)part(25.1,0,z,.05,1.1,.05,steel)
  closed('',19,-15.12,0,0xc9cbc8);closed('',7,-15.12,0,0xc9cbc8);part(22.6,0,-14.6,1.5,1.1,.6,0x1c1c1e,true);lamps(3,24,3.4,-14,-2,2.6,h,1.5,.3)
 })
 function pingpong(x,z){part(x,.72,z,2.74,.05,1.52,0x2c3f9e);part(x,.771,z,2.7,.004,.02,0xf4f4f4);for(const s of [-1,1])part(x,.771,z+s*.74,2.74,.004,.03,0xf4f4f4);part(x,.77,z,.02,.16,1.75,0xe9ecee);for(const a of [-1,1])for(const b of [-1,1])part(x+a*.8,0,z+b*.55,.06,.72,.06,0x2a2d2f);part(x,.35,z,1.6,.05,.06,0x2a2d2f);insideWalls.push([x-1.37,x+1.37,z-.8,z+.8])}

 // ======== Gymnasium (8) ===================================================
 const beam=0x9c916f
 define(8,'1층',{name:'종합체육관',basis:'실기장 여섯 곳은 학교 사진과 면적 참고 · 서로의 위치와 로비는 추정',exit:[0,4.2],start:{lobby:[0,3,0],arena:[0,-8,0]},frame:[-66,55,-73,48],labels:[['농구장',0,-22],['검도실기장',-48,-19],['레슬링',42,-16],['택견',-23,8],['복싱',23,11],['트레이닝',42,6]]},()=>{
  chamber('로비',[-65,53,-6,0],terrazzo,3,cream,{n:[[-49.2,-46.8],[-7,-4.6],[4.6,7],[40.8,43.2]],s:[[-24.2,-21.8],[-7.8,7.8],[21.8,24.2],[41,43]]})
  chamber('현관',[-7.8,7.8,0,5.4],terrazzo,3,cream,{n:true});wayOut(0,5.25,S,7)
  for(let x=-62;x<53;x+=4.4)lamp(x,-3,1.3,.3,3);for(const x of [-4,0,4])lamp(x,2.6,1.3,.3,3)
  for(const [t,x,z,r] of [['13106 종합체육관',0,-5.8,0],['13107 검도실기장',-48,-5.8,0],['13104 레슬링실기장',42,-5.8,0],['13102-1 택견실기장',-23,-.18,S],['13103 복싱실기장',23,-.18,S],['13102 트레이닝장',42,-.18,S]])sign(t,x,2.65,z,2.5,.32,r)
  directory('종합체육관 층별 안내',[['4층','태권도실기장 2'],['3층','미래인재교육원'],['2층','씨름장 · 합주실'],['1층','농구장 · 검도 · 레슬링 · 복싱'],['','택견 · 트레이닝장 · 보건진료실']],-7.6,1.8,2.6,2.4,E);closed('13108 보건진료실',12,-.17,S);closed('13110 체육지원실',16,-.17,S);elevator(-12,-.18,S);bench(7.2,2.6,W,4)
  // Arena: light maple floor, stands on three sides, exposed space frame.
  const H=12,[a,b,c0,d0]=[-22,22,-38.5,-6]
  insideRooms.push(['농구장',a,b,c0,d0]);area(hallTop,a-9,b+9,c0-9,d0,H,false)
  floorArt(a,b,c0,d0,(c,s,w,d)=>{boards(c,s,w,d,['#d9b987','#d2b07b','#dfc293','#cda972']);court(c,s,8,8.7,28,15,'#fbfaf4');for(const x of [3,16,29])line(c,s,'#2f6d58',.05,[x,3],[x+12,3],[x+12,9.1],[x,9.1],[x,3]);line(c,s,'#2f6d58',.05,[13,20],[31,20],[31,29],[13,29],[13,20])})
  insideKit.wall(true,d0,a-9,b+9,0xd6cfbd,[[-7,-4.6],[4.6,7]],H)
  for(const [al,f,p,q,s] of [[true,c0,a,b,1],[false,a,c0,d0,1],[false,b,c0,d0,-1]]){
   insideKit.wall(al,f,p,q,0x8f8879,[],2.5);band(al,f,s,p,q,2.5,.8,0xe8e5da,[],.12);for(let u=p+1.4;u<q;u+=2.8)al?part(u,2.7,f+s*.15,1.6,.4,.05,0x4a4f52):part(f+s*.15,2.7,u,.05,.4,1.6,0x4a4f52)
   for(let r=0;r<9;r++){const o=f-s*(.5+r*.9);al?part(0,2.6+r*.42,o,q-p+2*r*.9,.42,.9,r%2?0xb9bdbb:0xa9aeac):part(o,2.6+r*.42,(p+q)/2,.9,.42,q-p,r%2?0xb9bdbb:0xa9aeac)}
   al?part(0,2.6,f-9,62,H-2.6,.2,0xd6cfbd):part(f-s*9,2.6,(p+q)/2-4.5,.2,H-2.6,q-p+9,0xd6cfbd)
  }
  for(let x=-18;x<=18;x+=6)windowAt(x,c0-8.8,4.6,0,8.4,1.1);part(12,6.2,c0-4,8,1.4,3,0xe9e6dc);part(12,4,c0-3.8,1,2.2,1,0xa03030)
  flag(-9,8.6,c0-8.7,2.4);uni(-4,8.8,c0-8.7,3.6);part(18,8,c0-8.6,5,2.6,.1,0x3f86ad);uni(18,9.3,c0-8.5,4,0,'#3f86ad','#ffffff')
  trusses(true,[a-9,b+9,c0-8,d0],H-2.4,beam,4.6,1.6);trusses(false,[a-9,b+9,c0-8,d0],H-2.4,beam,7.6,1.6);part(0,H-.06,-22,16,.03,9,0xfff6dd,false,glow);pendants(-18,18,7.2,-35,-9,6.5,H-3)
  for(const s of [-1,1]){part(s*15.6,0,-22.3,.25,3.1,.25,0x2b56a5,true);box(s*15.6,2.9,-22.3,s<0?E:W,0,.6,1.8,1.05,.05,0xf4f5f3);box(s*15.6,3.05,-22.3,s<0?E:W,0,.9,.45,.03,.45,0xd8562b);part(s*15.9,0,-22.3,1.6,.7,1.1,0x2b56a5,true)}
  // Kendo hall.
  const k=[-65,-31,-34,-6],kh=7.5
  chamber('검도실기장',k,null,kh,0xd9cfae,{s:[[-49.2,-46.8]]},hallTop)
  floorArt(...k,(c,s,w,d)=>{boards(c,s,w,d,['#dcb86f','#d4ad61','#e2c27e','#caa157']);for(const x of [4,18.5])for(const y of [2,15]){line(c,s,'#f7f5ea',.06,[x,y],[x+11,y],[x+11,y+11],[x,y+11],[x,y]);line(c,s,'#f7f5ea',.06,[x+5.2,y+5.5],[x+5.8,y+5.5]);for(const u of [4.1,6.9])line(c,s,'#f7f5ea',.06,[x+u,y+5.2],[x+u,y+5.8])}})
  for(let x=-62.5;x<-32;x+=3.4)windowAt(x,-33.8,2.9,0,1.2,1.7);band(true,-33.84,1,-65,-31,2.9,1.1,0xe9e1c4);part(-48,4.4,-33.7,6,1,.08,0x2a78b0);uni(-48,4.9,-33.62,4.4,0,'#2a78b0','#ffffff')
  part(-64.75,3.6,-24,.08,2.6,6,0x1f5f8a);flag(-64.68,4.9,-24,3,E);band(false,-31.16,-1,-33.9,-6.1,0,2.2,0x5a4a34);for(let z=-31;z<-8;z+=3)box(-31.2,.2,z,W,0,.06,2.4,1.8,.02,0x7a94a0)
  trusses(true,k,kh-2,beam,4,1.4);pendants(-62,-34,5.6,-31,-9,5.5,kh-2.3)
  // Wrestling: white wall, competition circle.
  const r=[31,53,-27.65,-6]
  chamber('레슬링실기장',r,null,6,0xeeeeea,{s:[[40.8,43.2]]},hallTop)
  floorArt(...r,(c,s,w,d)=>{c.fillStyle='#3f86cf';c.fillRect(0,0,w*s,d*s);for(const [q,col] of [[8.2,'#3f86cf'],[7,'#d9414c'],[5.7,'#f0cb45']]){c.fillStyle=col;c.beginPath();c.arc(w*s/2,d*s/2,q*s,0,7);c.fill()}ring(c,s,'#d9414c',.1,w/2,d/2,.55);c.strokeStyle='#0000001c';for(let x=0;x<w;x+=2)c.strokeRect(x*s,0,2*s,d*s)})
  sign('WRESTLING',42,2.4,-27.48,6.4,1.3,0,'#eeeeea','#1d2224');flag(38,4.4,-27.48,1.9);sign('용인대학교',42,4.4,-27.48,3,1.2,0,'#e3e5e4','#26383d');uni(46,4.4,-27.48,2.1);part(33.6,0,-27.1,2.4,.35,.7,0x4f8f6a,true)
  for(let i=0;i<3;i++)rod(49+i*1.1,1.8,-26.6,.03,4,0xb08a55);trusses(true,r,4.9,beam,4.2,1);pendants(34,50,5,-24,-9,5,4.7)
  // Boxing: two rings, black banners.
  const x=[12,34,0,21.65]
  chamber('복싱실기장',x,null,6,0xeff0ee,{n:[[21.8,24.2]]},hallTop)
  floorArt(...x,(c,s,w,d)=>boards(c,s,w,d,['#c9a46a','#c0995d','#d2b07a','#b88f52']))
  boxingRing(17.6,14.6);boxingRing(27.4,14.6)
  for(const [u,w,p,q] of [[17.6,5,'BOXING','FESTIVAL'],[27.6,6.4,'용인대학교 복싱','바로 나 자신이다']]){part(u,2.2,21.45,w,3.2,.05,0x17191d);sign(p,u,4.5,21.4,w*.8,w*.14,S,'#17191d','#f2f2f0');sign(q,u,3.4,21.4,w*.8,w*.14,S,'#17191d','#e04a3a')}
  for(let i=0;i<5;i++){rod(13.2+i*1.5,.7,3.4,.18,1.3,[0x1c1d20,0x8e2323][i%2]);rod(13.2+i*1.5,2,3.4,.015,3.6,0x777777);insideWalls.push([12.95+i*1.5,13.45+i*1.5,3.1,3.7])}trusses(true,x,4.9,beam,4.2,1);pendants(15,32,5,3,19,5,4.7)
  // Taekkyeon: green mats with orange panels, green-wrapped columns, bars.
  const t=[-34,-12,0,15.24]
  chamber('택견실기장',t,null,2.9,0xeaf0ea,{n:[[-24.2,-21.8]]})
  floorArt(...t,(c,s,w,d)=>{c.fillStyle='#2fa588';c.fillRect(0,0,w*s,d*s);c.fillStyle='#d9915e';for(let i=0;i<4;i++)c.fillRect((3+i*4.6)*s,6.4*s,3*s,2.4*s);c.fillRect(0,0,w*s,1.3*s);c.strokeStyle='#0d5f4c40';for(let u=0;u<w;u+=2)c.strokeRect(u*s,0,2*s,d*s)})
  pads(false,-12.16,-1,.1,15.1,1.5,0x127a4a);pads(false,-33.84,1,.1,15.1,1.5,0x127a4a);flag(-33.8,2.2,7.6,1.1,E)
  for(const u of [-29,-23.5,-18])part(u,0,11.6,.6,2.9,.6,0xeef0ec,true),part(u,0,11.6,.72,1.6,.72,0x127a4a);mirrors(true,15,-33.6,-12.4,.2,2.1,S);for(const y of [.9,1.3])part(-23,y,14.4,20,.05,.05,0xc9cdcf);for(let u=-33;u<-12;u+=2.5)part(u,0,14.4,.05,1.35,.05,0xc9cdcf);insideWalls.push([-33,-13,14.3,14.5])
  lamps(-32,-13,3.4,2,14,3,2.9,1.5,.3)
  // Weight room: black rubber floor, green-tinted high windows, red locker.
  const y=[36,48,0,11.76],rubber=surface(tiles(()=>'#33363a','#25282b',2,10),2,.6)
  chamber('트레이닝장',y,rubber,3.2,0xeceeec,{n:[[41,43]]});for(const u of [38.2,42,45.8])windowAt(u,11.55,3.2,S,2.5,.8);part(47.5,0,3,.7,2,1,0xc22a24,true)
  for(const u of [38,40.6,43.4,46.2])press(u,8.8,0xd9d9d4);rack(38,4.6,0xd9d9d4);rack(40.6,4.6,0xd9d9d4);machine(45.4,5.2);dumbbells(38.6,1.2,3.4);part(42,0,6.6,.5,3.2,.5,0xeef0ee,true);lamps(38,46,4,2,10,3.6,3.2)
 })
 function boxingRing(x,z){
  part(x,0,z,7.6,1,7.6,0x274a9c,true);part(x,1,z,7.6,.04,7.6,0x5aa6da);for(const [t,u,w] of [[0,x,z+3.81],[S,x,z-3.81],[E,x+3.81,z],[W,x-3.81,z]])uni(u,.55,w,3.4,t,'#274a9c','#ffffff')
  for(const a of [-1,1])for(const b of [-1,1])part(x+a*3.2,1,z+b*3.2,.2,1.45,.2,a===b?(a>0?0xc93434:0x2b56b5):0xf2f2f0)
  for(const [i,h] of [1.4,1.75,2.1].entries())for(const s of [-1,1]){part(x,h,z+s*3.2,6.3,.045,.045,[0xf2f2f0,0xd63b3b,0xf2f2f0][i]);part(x+s*3.2,h,z,.045,.045,6.3,[0xf2f2f0,0xd63b3b,0xf2f2f0][i])}
 }
 define(8,'2층',{name:'종합체육관',basis:'씨름실기장은 학교 사진과 면적(423㎡) 참고 · 층 배치는 추정',start:{lobby:[0,2,0],ssireum:[0,-2,0]},frame:[-14,14,-21,7],labels:[['씨름실기장',0,-9]]},()=>{
  chamber('복도',[-13,13,0,3.4],terrazzo,2.9,cream,{n:[[-1.2,1.2]]});for(let x=-11;x<13;x+=4)lamp(x,1.7,1.3,.3);elevator(4,3.29,S);closed('13204 합주실',-5,3.28,S);closed('13208 골프수선실',9,3.28,S);sign('13201-1 씨름장',0,2.6,.12,2,.3)
  const mint=0x8fcabb,b=[-12,12,-17.64,0]
  chamber('씨름실기장',b,null,6,0xe9efec,{s:[[-1.2,1.2]]},surface(tiles(()=>'#a8b5ae','#94a19a',2,6),3,.9))
  floorArt(...b,(c,s,w,d)=>{c.fillStyle='#7cc4b4';c.fillRect(0,0,w*s,d*s);c.fillStyle='#cdb68b';c.fillRect(1.4*s,1.2*s,(w-2.8)*s,(d-5.4)*s);for(let i=0;i<9000;i++){const x=1.4+(i*.6180339%1)*(w-2.8),y=1.2+(i*.7548776%1)*(d-5.4);c.fillStyle=i%2?'#a98f6250':'#e9d8b250';c.fillRect(x*s,y*s,5+i%7,3)}})
  pads(true,-17.48,1,-11.9,11.9,1.25,0x23408f);pads(false,-11.84,1,-17.5,-.1,1.25,0x23408f);pads(false,11.84,-1,-17.5,-.1,1.25,0x23408f)
  for(let x=-9;x<11;x+=4.5)windowAt(x,-17.44,4,0,2.1,1.4);for(const z of [-13,-8,-3.4])for(const x of [-11.8,11.8])windowAt(x,z,3.6,x<0?E:W,2.1,1.4)
  part(0,2.75,-17.2,19,.05,.05,0x2a2d2f);for(let i=0;i<38;i++)part(-9.2+i*.49,1.3+i%3*.12,-17.2,.12,1.45-i%3*.12,.05,i%5<2?0xc93434:i%5<4?0x2b6fb0:0x2f8a6a)
  trusses(true,b,4.3,mint,4.2,1.1);trusses(false,b,4.3,mint,6,1.1);pendants(-8,8,5.3,-14,-3,5.3,4);for(const x of [-6,6])part(x,4.1,-6,2.2,.5,1,0xe6ebe8)
 })
}
