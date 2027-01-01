// Interiors of the other buildings: headquarters (0), Culture and Arts (3),
// AI Bio (4), Yongoreum 5F (5), ROTC (6), Humanities (7), library (9), dormitory
// (10) and Inseong Hall 3F (11). `basis` tells the visitor what each floor was
// modelled on; README lists the photos and films. Room numbers and names come from
// the campus map on the university website.
{
 const {flat,glow,pane,put,at,plane,ball,part,rod,picture,sign,surface,area,tiles,tan,grey,concrete,terrazzo,checker,pale,cream,white,black,steel,wall,lamp,spot,glassFront,windowAt,bottles,shelf,dining,define,slab,floorArt,chamber,band,flag,uni,box,closed,elevator,wayOut,directory,plant,leaves,sofa,bench,stool,tableAt,screenTV,lecture,lounge}=insideKit
 const S=Math.PI,E=Math.PI/2,W=-Math.PI/2,rnd=insideRandom,pick=a=>a[Math.floor(rnd()*a.length)]
 const lamps=(x0,x1,dx,z0,z1,dz,y=2.9,w=1.3,d=.3)=>{for(let x=x0;x<=x1;x+=dx)for(let z=z0;z<=z1;z+=dz)lamp(x,z,w,d,y)}
 const pots=[0x7d8f7a,0xc9c2ad,0x5b4030,0xa7b59d,0xe6e1d3,0x3c3028]
 // Joined tables with chairs on both sides; returns nothing, blocks the visitor.
 const tables=(list,top,shells)=>{const t=[],s=[];for(const [x,z] of list){t.push([x,z]);insideWalls.push([x-.6,x+.6,z-.78,z+.78]);for(const a of [-.3,.3])for(const b of [-1,1])s.push([x+a,z+b*.62,b])}dining(t,s,[top],shells)}
 const books=(x,z,w,h,turn,levels,frame,colours=[0x2d6a4f,0x1d4e89,0x7f1d1d,0xe9e2cf,0x3a3a3a,0xc77d27,0x5b7f95,0xf5f3ea])=>{
  box(x,0,z,turn,0,0,w,h,.32,frame,true)
  for(let r=0;r<levels;r++){let u=-w/2+.08;while(u<w/2-.1){const t=.04+rnd()*.06;if(rnd()<.92)box(x,.1+r*(h-.12)/levels,z,turn,u,.1,t,(h/levels)*(.55+rnd()*.25),.18,pick(colours));u+=t+.008}}
 }

 // ======== Culture and Arts College (3) ====================================
 define(3,'1층',{name:'문화예술대학 1동',basis:'파리바게뜨는 학교 사진, 로비는 재학생 영상 참고 · 방 배치와 크기는 추정',exit:[0,6.8],start:{lobby:[0,5.6,.1],bakery:[16,2,W]},frame:[-16,29,-22,23],labels:[['파리바게뜨',21,1]]},()=>{
  chamber('로비',[-14,14,-6,8],terrazzo,3.3,0xe6e4dc,{e:[[1,3.4]],n:[[-2,2]]});wayOut(0,7.85,S,7,0x4b5254);band(true,-5.84,1,-14,14,0,.14,0x2b2c2c,[[-2,2]])
  chamber('중앙 계단',[-3.4,3.4,-11,-6],terrazzo,3.3,0xe6e4dc,{s:true});for(let i=0;i<9;i++)part(-1.7,0,-8-i*.3,2.6,.17*(i+1),.3,0xcfc9b8,i===0);for(const x of [-3,-.4])part(x,.5,-9.2,.05,.9,2.6,0x8d9396);closed('',1.8,-10.84,0,0x8f9698);sign('계단 · 2층 · 3층',1.8,2.5,-10.8,1.8,.28)
  directory('문화예술대학 1동',[['5층','소극장 · 연극스튜디오'],['4층','회화실기실 · 디자인 세미나실'],['3층','크리에이티브 스튜디오 · 라운지'],['2층','회화실기실 · 판화실 · 암실'],['1층','파리바게뜨']],-13.8,1.85,-1.5,2.6,E,'#33405e')
  elevator(-8,-5.82,0);closed('여학생휴게실',-11.4,-5.83,0);closed('',7,-5.83,0);closed('2동 연결통로',10.6,-5.83,0,0x8a8f8c,true);bench(-13.2,4.4,E,4)
  for(let i=0;i<4;i++)box(-6-i*1.3,1,7.8,S,0,.05,1,1.4,.03,[0x7e4fa0,0x2b2f36,0xd9674a,0xe8dcc0][i]);lamps(-11,11,4.4,-4,6,3.2,3.3)
  // Paris Baguette: blue-lit chilled case, wooden bread counters, hanging plants.
  const wood=0xa9713f;chamber('파리바게뜨',[14,28,-6,7],tan,3.3,0xf0e7d8,{w:[[-4.8,3.4]]},surface(tiles(()=>'#4c4a48','#454341',2,5),3,.95))
  glassFront(false,14.1,-4.8,1,0x2b3a5a);band(false,13.92,-1,-5.4,4.4,2.35,.7,0x17356f);sign('PARIS BAGUETTE',13.84,2.7,-.5,4,.5,W,'#17356f','#ffffff',true)
  part(18.4,0,4.8,5,.75,1.1,0xeceff0,true);part(18.4,.75,4.8,4.9,.02,1,0x86c4ee,false,glow);for(const z of [4.25,5.35])put(pane,plane,at(18.4,1.05,z,5,.6,1));part(18.4,1.35,4.8,5,.04,1.1,0xdfe6e8);for(let i=0;i<18;i++)rod(16.3+i*.25,.78,4.6+(i%2)*.45,.1,.13,pick([0xf6e7d2,0xe98fa3,0x6b3f2a,0xf2c14e,0xffffff]))
  for(const [x,z,w,d] of [[18.6,-1.2,3.6,1.3],[23,-1.2,3.2,1.3]]){part(x,0,z,w,.82,d,wood,true);part(x,.82,z,w+.1,.05,d+.1,0xc99a63);for(let i=0;i<w/.42-1;i++)for(let j=0;j<3;j++){part(x-w/2+.32+i*.42,.88,z-.4+j*.4,.36,.03,.34,0xe9dcc2);for(const s of [-.08,.08])put(flat,ball,at(x-w/2+.32+i*.42+s,.95,z-.4+j*.4,.07,.055,.12),new T.Color(pick([0xc98a45,0xb8702f,0xe0ad62,0x8a4f25])))}}
  part(21,0,-5.5,12,2.3,.6,wood,true);for(let r=0;r<4;r++)for(let i=0;i<26;i++)part(15.4+i*.44,.3+r*.5,-5.25,.32,.16+rnd()*.12,.2,pick([0xc98a45,0xb8702f,0xe9d9b8,0xd8432f,0xf4f1e8]));for(let r=0;r<4;r++)part(21,.72+r*.5,-5.18,11.8,.03,.04,0xffe9bf,false,glow)
  part(26,0,2.6,.7,1.05,4,wood,true);part(26,1.05,2.6,.85,.05,4.1,0xeae2d2);part(25.95,1.1,1.6,.3,.32,.4,black);part(27.7,1.9,2.6,.05,.7,3.4,0x1d2b45);for(let i=0;i<3;i++)part(27.66,1.98,1.5+i*1.1,.02,.52,.9,0xfff0cc,false,glow)
  for(let x=16;x<28;x+=2.4){part(x,3.12,-1.2,.04,.05,5,0x1b1b1b);for(const z of [-2.8,-1.2,.4])rod(x,2.95,z,.06,.18,0x1b1b1b),part(x,2.94,z,.09,.01,.09,0xfff0cc,false,glow);leaves(x+1,2.1,-1.2,.9,.32,22);rod(x+1,2.9,-1.2,.01,.4,0x333333)}for(let x=16;x<27;x+=3)spot(x,4.6,3.3)
 })
 // 1-dong 3F after the plan in the student film (metres from its proportions).
 define(3,'3층',{name:'문화예술대학 1동',basis:'재학생 영상의 3층 도면과 크리에이티브 스튜디오 장면, 학교 라운지 사진 참고 · 치수와 스터디룸 위치는 추정',start:{lobby:[.2,-.3,.9],lounge:[29.5,2.4,-2.6],studio:[-8.2,2.4,S]},frame:[-46,45,-46,45],labels:[['Creative Lounge',33.5,13.5],['스튜디오',-13,14.5],['스터디룸',12,8.5]]},()=>{
  const F=surface(tiles((i,j)=>(i+j)%2?'#d0c9b9':'#c9c2b1','#aba491',3,16),2.7,.3),c=0xe7e6e0,H=2.8
  chamber('복도',[-41.2,39.8,-1.2,1.26],F,H,c,{n:[[-2.8,3.1]],s:[[-9.2,-7.3],[13.6,14.8],[28.4,29.6]]})
  chamber('중앙 계단',[-2.8,3.1,-9.5,-1.2],F,H,c,{s:true});for(const [x,s] of [[-1.35,1],[1.65,-1]])for(let i=0;i<8;i++)part(x,s>0?0:-.02,-4.6-i*.3,2.6,s>0?.17*(i+1):.02,.3,s>0?0xcfc9b8:0x9b978a,i===0);part(.15,0,-5.8,.1,1.4,2.6,0x8d9396,true);elevator(-2.62,-2.4,E)
  for(const [t,x,d] of [['9327 디자인실',-31,1],['9311',-19,0],['9312',-14.2,0],['9313 교육혁신원',-9.2,0],['9314',-4.2,0],['9328 AI디지털교육센터',10.5,1],['9325 교육성과분석센터',21,1],['9330 교수학습지원센터',31.4,1],['화장실',-37,0],['화장실',36.6,0]])closed(t,x,-1.02,0,0x8f9698,d)
  for(const [t,x,d] of [['9301',-37.5,1],['9301',-31.5,1],['2동 연결통로',-22.2,1],['9322 디자인실',-18.8,1],['9307',18.4,0],['9308',23.4,0],['9305',6,0]])closed(t,x,1.08,S,0x8f9698,d)
  for(let x=-39;x<39;x+=4.2)lamp(x,0,1.3,.3,H);band(true,-1.04,1,-41,39.6,0,.13,0x2b2c2c,[[-2.8,3.1]]);band(true,1.1,-1,-41,39.6,0,.13,0x2b2c2c,[[-9.2,-7.3],[13.6,14.8],[28.4,29.6]])
  // Creative Studio: blue diagonal sign wall, narrow panelled corridor, set.
  part(-11.2,.13,1.06,3.4,H-.2,.03,0x2f6fb5);slab(-10.2,1.4,1.03,.9,3.4,.02,0,0,.5,0x7fb1dd);sign('CREATIVE STUDIO',-11.3,1.95,1.02,1.9,.42,S,'#ffffff','#1d4f8c')
  chamber('크리에이티브 스튜디오',[-9.5,-7,1.26,10.1],F,H,0xd8d5cd,{n:[[-9.2,-7.3]],w:[[7,8.6]]});for(const z of [3,5,9.4])closed('STUDIO',-7.18,z,W,0x23352f);closed('STUDIO',-9.32,4,E,0x23352f);band(true,9.94,-1,-9.4,-7.1,1.2,1.6,0x6f7674);sign('CREATIVE STUDIO',-8.25,1.9,9.86,1.7,.3,S,'#6f7674','#f4f4f2');for(const z of [3,5.4,7.8])spot(-8.25,z,H)
  chamber('대형 스튜디오',[-19,-9.5,4.4,13],surface(tiles(()=>'#b9b2a6','#a9a296',4,18),2.4,.5),3,0xe9e9e6,{e:[[7,8.6]]},surface(tiles(()=>'#33363a','#33363a',2,3),3,.9))
  part(-14.3,.05,12.85,9,2.85,.05,0xdcdfe3);slab(-12.6,1.5,12.8,2.6,3,.03,0,0,-.35,0xc3c7de);screenTV(-17,1,12.7,1.6,S,0x9aa9b4);rod(-17,0,12.7,.05,1,black);for(let i=0;i<3;i++)part(-15.4+i*1,0,12.3,.95,.55,.6,0xf1f1ee,true)
  for(const [x,z] of [[-11.2,9.6],[-16.6,9],[-13,6.6]]){for(const a of [0,2.1,4.2])slab(x+Math.cos(a)*.25,.7,z+Math.sin(a)*.25,.03,1.5,.03,Math.sin(a)*-.33,0,Math.cos(a)*.33,black);part(x,1.45,z,.24,.2,.4,0x17191b);insideWalls.push([x-.35,x+.35,z-.35,z+.35])}
  for(const [x,z] of [[-10.6,11.4],[-18.2,7.8]]){rod(x,0,z,.03,1.7,black);slab(x,1.95,z,.7,.7,.25,.3,.7,0,0x17191b);insideWalls.push([x-.3,x+.3,z-.3,z+.3])}for(const x of [-17,-13,-10.6])for(const z of [6,9,12])part(x,2.97,z,.8,.03,.8,0xf7f3e6,false,glow)
  // Study room with white tables and navy chairs.
  chamber('스터디룸',[8,17.2,1.26,5.96],pale,H,0xf1f1ee,{n:[[13.6,14.8]]});tables([[10.4,3.6],[11.6,3.6],[12.8,3.6],[14,4.2]].slice(0,3),0xf2f1ec,[0x24365f]);screenTV(8.25,1.1,3.6,1.7,E);lamps(10,16,3,3.4,3.6,2,H);sign('스터디룸',14.2,2.55,1.04,1.2,.24,S);band(true,5.8,-1,8.1,17.1,1,1.4,0xb9d1da);part(16.6,0,3.8,.5,1.6,1.6,0x3f7d4a,true)
  // Creative Lounge: U of wood-topped tables around the screen.
  chamber('Creative Lounge',[27.4,39.8,1.26,9.9],F,H,0xf3f2ee,{n:[[28.4,29.6]]});const u=[];for(let i=0;i<4;i++)u.push([31+i*1.2,8]);for(const x of [30.2,36.4])for(let i=0;i<3;i++)u.push([x,3.6+i*1.6]);tables(u,0xc79b66,[0x24282c,0x24282c,0x7fae3a]);screenTV(33.3,1,1.55,2.4,0);for(let x=29.6;x<39;x+=3.2)windowAt(x,9.7,2.6,S,1.55,1.5);plant(39,9.1,1.6);plant(39,2.1,1.6);part(27.8,0,6,.5,1.1,3,0xc79b66,true);lamps(30,38,2.7,3.4,8.6,2.6,H);sign('CREATIVE LOUNGE',33,2.45,1.5,3,.32,0,'#f3f2ee','#3a6a58')
 })
 define(3,'3동 2층',{name:'문화예술대학 3동',basis:'박물관은 학교 사진 4장 참고 · 유물 모양과 크기, 배치는 추정',start:{lobby:[-14.4,5.2,W],museum:[-9,4,-1.1]},frame:[-19,17,-19,17],labels:[['박물관',2,-1]]},()=>{
  const wood=surface(tiles((i,j)=>'#8a5636','#774729',1,26),1.6,.25),wallC=0xd9b98d,veil=surface(tiles(()=>'#8a6238','#7b5630',2,6),3,.95);veil.emissive.set(0x3d2510)
  chamber('복도',[-18,-12,-8,8],terrazzo,2.9,cream,{e:[[3.6,6.2]]});closed('11211 박물관사무실',-17.83,0,E);elevator(-15,-7.82,0);windowAt(-15,7.82,3,S);lamps(-15,-15,1,-5,5,3.4);sign('용인대학교 박물관',-12.2,2.62,4.9,2.6,.34,W,'#5a2c14','#f3dcb0')
  chamber('박물관',[-12,16,-8,8],wood,3.6,wallC,{w:[[3.6,6.2]]},veil)
  // Draped cloth below the ceiling.
  for(let i=0;i<9;i++)for(let k=0;k<6;k++)slab(-10.4+i*3.1,3.3-Math.sin((k+.5)/6*Math.PI)*.28,-6.6+k*2.6,2.9,.02,2.7,(k-2.5)*.045,0,i%2?.09:-.09,i%2?0xc78f52:0xd9a565)
  // Lit wall cases with pots on plinths.
  const showcase=(alongX,f,a,b,turn)=>{const m=(a+b)/2,w=b-a,o=(y,h,out,d,col,mat)=>{const s=Math.abs(turn)<.1||turn===E?1:-1;alongX?part(m,y,f+s*out,w,h,d,col,false,mat):part(f+s*out,y,m,d,h,w,col,false,mat)};o(0,.75,.45,.9,0x6a5148);o(.75,.05,.45,.9,0x2b211d);o(2.25,.5,.45,.9,0x6a5148);o(.8,1.45,.06,.03,0xfff6e2,glow)
   put(pane,plane,alongX?at(m,1.5,f+(turn?-.9:.9),w,1.45,1):at(f+(turn===E?.9:-.9),1.5,m,w,1.45,1,E));insideWalls.push(alongX?[a,b,Math.min(f,f+(turn?-.95:.95)),Math.max(f,f+(turn?-.95:.95))]:[Math.min(f,f+(turn===E?.95:-.95)),Math.max(f,f+(turn===E?.95:-.95)),a,b])
   for(let u=a+.4;u<b-.2;u+=.62){const s=turn===0||turn===E?1:-1,x=alongX?u:f+s*.5,z=alongX?f+s*.5:u,h=.08+rnd()*.25,r=.07+rnd()*.07,c=pick(pots);part(x,.8,z,.32,h,.32,0xf2ede0);put(flat,ball,at(x,.8+h+r,z,r,r*1.15,r),new T.Color(c));rod(x,.8+h+r*1.7,z,r*.35,r*(.6+rnd()*1.4),c)}}
  showcase(true,-7.84,-11,15.6,0);showcase(true,7.84,-8,15.6,S);showcase(false,15.84,-6.6,6.6,W)
  for(const [x,z] of [[-5,0],[6,-1.6]]){part(x,0,z,1.1,.95,1.1,0x2a2022,true);part(x,.95,z,.5,.16,.5,0xbfe1f5,false,glow);put(flat,ball,at(x,1.3,z,.12,.2,.12),new T.Color(0xf1efe6));for(const [dx,dz,t] of [[0,.54,0],[0,-.54,0],[.54,0,E],[-.54,0,E]])put(pane,plane,at(x+dx,1.6,z+dz,1.08,1.3,1,t));part(x,2.25,z,1.1,.16,1.1,0x2a2022)}
  part(0,0,1.8,1.7,.3,1.7,0x17120f,true);rod(0,.3,1.8,.42,.95,0x4c4a38);rod(0,1.25,1.8,.36,.1,0x4c4a38);for(let i=0;i<9;i++)put(flat,ball,at(Math.cos(i*.7)*.42,1.05,1.8+Math.sin(i*.7)*.42,.05,.05,.05),new T.Color(0x615e46));rod(0,1.35,1.8,.08,.22,0x4c4a38);part(8,0,3.2,3.6,3.1,.25,0x9a8276,true)
  for(let x=-9;x<15;x+=4)for(const z of [-3.5,3.5])spot(x,z,3.55)
 })

 // ======== AI Bio Convergence College (4) =================================
 define(4,'1층',{name:'AI바이오융합대학',basis:'내부 사진을 찾지 못해 로비 모습과 배치는 모두 추정 · 층별 호실 이름만 학교 자료',exit:[0,5.8],start:{lobby:[0,4.8,.1]},frame:[-19,19,-21,17],labels:[['15103 세미나실',-1,-9]]},()=>{
  chamber('로비',[-12,12,-5,7],grey,3.3,0xe9ebe9,{n:[[-1.2,1.2]]});wayOut(0,6.85,S,7);elevator(5,-4.82,0);elevator(7.4,-4.82,0);closed('계단',10,-4.83,0);closed('용오름대학 연결통로',-11.83,3.4,E,0x8a8f8c,true)
  directory('AI바이오융합대학 층별 안내',[['7층','15701 ~ 15705 강의실'],['6층','15601 ~ 15605 강의실'],['5층','집단프로그램실 · 자료분석실'],['4층','신경 · 정형 · 기초의학실습실'],['3층','전기치료실습실'],['2층','교학과'],['1층','세미나실']],11.8,1.9,.6,2.8,W,'#2c6b52');bench(-8,-4.4,0,5);plant(-11.2,-4.2);lamps(-9,9,4.5,-3,5.4,2.8,3.3);sign('15103 세미나실',0,2.6,-4.8,2,.3)
  chamber('세미나실',[-9,7,-14,-5],pale,3,0xf0f0ec,{s:[[-1.2,1.2]]});const l=[];for(let r=0;r<3;r++)for(let c=0;c<7;c++)if(c!==3)l.push([-5.6+c*1.5,-11.4+r*1.9]);for(const [x,z] of l){tableAt(x,z,1.3,.5,0xd9c7a6,steel,false);stool(x,z+.6,S,0x2c3f63);insideWalls.push([x-.65,x+.65,z-.3,z+.8])}screenTV(-1,1.1,-13.75,2.6,0);part(3.4,0,-13,.7,1.1,.5,0x7a5a3c,true);lamps(-7,5,4,-12,-6.4,2.8,3)
 })
 define(4,'4층',{name:'AI바이오융합대학',basis:'물리치료학과 영상의 실습실 장면(건물은 호실 목록으로 추정) 참고 · 방 배치와 크기는 추정',start:{lobby:[0,2,0],lab:[0,-1,0]},frame:[-12,12,-17,7],labels:[['정형물리치료실습실',0,-6]]},()=>{
  chamber('복도',[-11.5,11.5,0,3],terrazzo,2.8,cream,{n:[[-1.2,1.2]]});elevator(4,2.89,S);closed('15401 신경물리치료실습실',-7,2.88,S);closed('15403 기초의학실습실',-2,2.88,S);lamps(-9,10,4,1.5,1.5,1,2.8);sign('15402 정형물리치료실습실',0,2.55,.12,2.6,.28)
  // Blue floor, blue treatment tables, cream roller blinds, wall clock.
  chamber('정형물리치료실습실',[-9,9,-13,0],surface(tiles(()=>'#3f63ad','#38599d',2,8),3,.45),2.8,0xe7ead9,{s:[[-1.2,1.2]]})
  for(let r=0;r<3;r++)for(const x of [-6.4,-2.2,2.2,6.4]){const z=-10.6+r*3.4;part(x,.52,z,.78,.14,1.95,0x23408c);for(const a of [-.3,.3])for(const b of [-.8,.8])part(x+a,0,z+b,.06,.52,.06,0x8d5a33);part(x,.2,z,.55,.05,1.6,0xa9713f);insideWalls.push([x-.4,x+.4,z-1,z+1]);stool(x+.85,z,W,0x7a2f2a,steel)}
  for(const x of [-6,-2,2,6]){part(x,1,-12.84,3,1.5,.05,0xe6dfb8);part(x,2.5,-12.82,3.1,.08,.09,0xc9c19a)}put(flat,insideKit.post,new T.Matrix4().compose(new T.Vector3(0,2.45,-12.78),new T.Quaternion().setFromEuler(new T.Euler(E,0,0)),new T.Vector3(.18,.04,.18)),new T.Color(0x7a4a24));part(0,2.36,-12.75,.26,.18,.01,0xf6f4ea)
  part(8.6,0,-5,.5,1.7,2.6,0xb9bdbf,true);for(let r=0;r<4;r++)for(let i=0;i<4;i++)part(8.35,.15+r*.4,-6+i*.65,.05,.3,.55,0xf2f2ee);part(-8.6,0,-6,.4,1.2,3,0xd9d6c8,true);rod(8.2,0,-11.8,.03,1.6,0xe8dcc0);put(flat,ball,at(8.2,1.7,-11.8,.1,.13,.1),new T.Color(0xeee4cc));part(8.2,1.05,-11.8,.32,.4,.18,0xeee4cc);insideWalls.push([7.9,8.5,-12.1,-11.5])
  part(-8.2,0,-1.4,.6,.5,.6,0x1c1e20);for(const s of [-.3,.3])rod(-8.2+s,0,-1.4,.03,.62,0x1c1e20);part(-8.2,.5,-1.15,.5,.5,.06,0x1c1e20);lamps(-6,6,4,-11,-2,3,2.8,1.4,.3)
 })

 define(4,'5층',{name:'AI바이오융합대학',basis:'내부 사진을 찾지 못해 복도 모습과 배치는 모두 추정 · 호실 이름만 학교 자료',sideExit:[0,2.4],start:{lobby:[0,1.5,.1]},frame:[-14,14,-6,8],labels:[['5층 복도',0,-1.4]]},()=>{
  chamber('복도',[-12,12,-2,3],terrazzo,2.8,cream);wayOut(0,2.85,S,3);elevator(3,-1.89,0);closed('집단프로그램실',-3.4,-1.88,0);closed('자료분석실',-7.4,-1.88,0);closed('계단',7,-1.88,0)
  directory('AI바이오융합대학 층별 안내',[['7층','15701 ~ 15705 강의실'],['6층','15601 ~ 15605 강의실'],['5층','집단프로그램실 · 자료분석실'],['4층','신경 · 정형 · 기초의학실습실'],['3층','전기치료실습실'],['2층','교학과'],['1층','세미나실']],11.8,1.9,.5,2.6,W,'#2c6b52');bench(-10.6,2.5,S,3);lamps(-9,9,4.5,.5,.5,1,2.8)
 })

 // ======== Humanities College (7) ==========================================
 const humanHall=(x0,x1,gaps,plates,name)=>{chamber('복도',[x0,x1,0,3.2],terrazzo,2.8,cream,{n:gaps});for(let x=x0+2;x<x1;x+=4)lamp(x,1.6,1.3,.3,2.8);band(true,.16,1,x0,x1,0,1,0xb7c4bd,gaps);band(true,3.04,-1,x0,x1,0,1,0xb7c4bd);elevator((x0+x1)/2,3.09,S);for(const [t,x] of plates)closed(t,x,3.08,S)}
 define(7,'1층',{name:'인문사회융합대학',basis:'내부 사진을 찾지 못해 로비 모습과 배치는 모두 추정 · 층별 호실 이름만 학교 자료',exit:[0,5.8],start:{lobby:[0,4.8,.1]},frame:[-15,15,-16,14],labels:[['로비',0,0]]},()=>{
  chamber('로비',[-12,12,-5,7],terrazzo,3.2,0xe9e6dc);wayOut(0,6.85,S,6);elevator(0,-4.82,0);closed('5101',-6,-4.83,0,0x8a8f8c,true);closed('5102',6,-4.83,0,0x8a8f8c,true);closed('계단',3,-4.83,0)
  directory('인문사회융합대학 층별 안내',[['4층','세미나실 · 국제경영실습실 · 라운지'],['3층','교학과 · 전산실습실'],['2층','강의실 · 호텔실습실 · 여행항공실습실'],['1층','5101 · 5102 강의실'],['지하','편의점 휴게공간 · 5B101 · 5B102']],-11.8,1.8,0,2.8,E,'#355f7d');bench(8,-4.4,0,4);plant(11.2,-4.2);lamps(-9,9,4.5,-3,5.4,2.8,3.2)
 })
 define(7,'지하 1층',{name:'인문사회융합대학',basis:'편의점 휴게공간은 학교 사진 참고 · 방 배치와 크기는 추정',start:{lobby:[-6,2.4,-.5]},frame:[-13,13,-17,9],labels:[['편의점 휴게공간',0,-3]]},()=>{
  chamber('편의점 휴게공간',[-11,11,-9,4],checker,2.8,0xe7ebe8,{});elevator(-9,-8.82,0);closed('5B101',-10.83,-3,E);closed('5B102',-10.83,1.4,E)
  // Dark kiosk shop, green folding tables, stairs at the far side.
  part(7.2,0,-6.8,7,2.75,4.2,0x2c3134,true);part(3.66,.9,-6.8,.05,1.3,3.4,0xdfeaec,false,glow);for(let r=0;r<3;r++)for(let i=0;i<14;i++)part(3.6,.95+r*.42,-8.3+i*.23,.06,.26,.16,pick([0xd8432f,0xf2c037,0x3f8f4f,0x2f62a8,0xf4f1e8]));part(3.45,.8,-6.8,.5,.08,3.5,0xb9bdbf);sign('편의점',3.6,2.45,-6.8,2.2,.36,W,'#2c3134','#ffffff',true);for(let i=0;i<3;i++)part(5+i*1.8,.2,-4.66,1.5,1.9,.05,[0xd8ecf0,0xc93a35,0xd8ecf0][i],false,glow)
  for(const [x,z] of [[-6.4,-5.4],[-2.4,-5.4],[-6.4,-1.6],[-2.4,-1.6],[1.6,-1.6],[5.6,-1.6],[8.8,1.6]]){tableAt(x,z,1.7,.8,0x35a85b,steel);for(const s of [-1,1])for(const u of [-.45,.45])stool(x+u,z+s*.72,s>0?S:0,pick([0x23272a,0x35a85b]),steel)}
  for(let i=0;i<9;i++)part(1.2+i*.3,0,3.1,.3,.17*(i+1),1.5,0xb7b4aa,i===0);insideWalls.push([1.1,4,2.3,4]);for(let i=0;i<9;i+=2)part(1.2+i*.3,.17*(i+1),2.38,.04,.9,.04,0x8d9396);for(const x of [-7,-2])windowAt(x,3.82,3,S,2,1.1);for(const x of [-4.4,3])part(x,0,-3.6,.5,2.8,.5,0xf0f1ee,true);lamps(-9,9,3.6,-7,2.5,3,2.8,1.4,.3)
 })
 define(7,'2층',{name:'인문사회융합대학',basis:'강의실과 호텔실습실은 2025년 학교 영상 참고 · 방 배치와 크기는 추정',start:{lobby:[0,1.6,0],lecture:[-6.6,-1,.6],hotel:[4.6,-1,-.4]},frame:[-17,17,-23,11],labels:[['강의실',-8.4,-6],['호텔실습실',8.4,-6]]},()=>{
  humanHall(-16.4,16.4,[[-3.2,-1.6],[1.6,3.2]],[['5202',-13],['5203',-9],['5206',9],['5211 여행항공실습실',13]]);sign('5201 강의실',-2.4,2.5,.12,1.5,.26);sign('5210 호텔실습실',2.4,2.5,.12,1.8,.26)
  chamber('강의실',[-16.4,-.4,-12,0],surface(tiles(()=>'#cfcabb','#bdb7a6',4,10),2.4,.35),2.8,0xf1f0ea,{s:[[-3.2,-1.6]]});lecture(-13.6,-7.6,5,4,2.6,1.75,0xc88f55,0x1f5a4c)
  part(-9,.95,-11.8,5.4,1.35,.06,0x9a5b36);part(-9,1.02,-11.76,5.24,1.2,.04,0xf4f6f5);screenTV(-8.2,.95,-11.4,1.9,0,0x20262b);for(const x of [-8.9,-7.5])part(x,0,-11.4,.06,.95,.4,black);part(-13.6,0,-10.6,.75,1.1,.55,0x6b3f28,true);part(-4.6,0,-10.6,1.1,.95,.6,0x3b4043,true);part(-3.6,2.5,-9,.4,.25,.35,0xe6e6e2);for(let z=-9.6;z<-1;z+=3)windowAt(-16.2,z,2.3,E,1.6,1.5);lamps(-14,-3,2.9,-10,-1.5,2.7,2.8,1.4,.3)
  // Hotel practice room: wooden bar, wine shelves, round tables, burgundy chairs.
  const bar=0x9a5a2c,cl=surface(tiles(()=>'#d3b99c','#c7ac8e',2,4),3,.9);chamber('호텔실습실',[.4,16.4,-12,0],surface(tiles((i,j)=>'#7a4d33','#6c422b',1,26),1.8,.35),2.8,0xefe0cc,{s:[[1.6,3.2]]},cl)
  band(false,.56,1,-11.9,-.1,0,1.7,0x9a4a2c);band(true,-11.84,1,.6,5,0,1.7,0x9a4a2c)
  part(9.6,0,-9,6,1.12,.7,bar,true);part(9.6,1.12,-9,6.3,.06,.95,0xc98a4c);for(let i=0;i<6;i++)part(7.1+i,.15,-8.62,.85,.8,.03,0xb97440);part(9.6,0,-11.6,6.4,1,.5,bar,true);part(9.6,1,-11.7,6.4,1.5,.3,0xe2b173);for(let r=0;r<3;r++){part(9.6,1.05+r*.47,-11.5,6.3,.03,.3,bar);bottles(6.7,1.08+r*.47,-11.42,24,.245)}for(let i=0;i<4;i++)part(6.45+i*2.1,1,-11.5,.05,1.5,.34,bar);part(9.6,2.5,-9.8,6.6,.3,3.4,0xc07a40);for(let i=0;i<5;i++)spot(7.2+i*1.2,-9.2,2.49)
  shelf(14.9,-11.6,2.6,.45,2.1,5,true,[0x4a1f22,0x2a3a26,0x6b1f28,0x1f1c1a]);part(3,0,-11.4,1.2,1.9,.7,0x1c1f22,true)
  for(const [x,z] of [[4.4,-6.6],[8.4,-6.2],[12.6,-6.4],[6.4,-3],[10.6,-2.9],[14.4,-3]]){rod(x,.7,z,.75,.04,0x8a5230);rod(x,0,z,.06,.7,0x3b2a20);rod(x,0,z,.32,.03,0x3b2a20);insideWalls.push([x-.75,x+.75,z-.75,z+.75]);for(let i=0;i<5;i++){const a=i*1.257+.3;stool(x+Math.sin(a)*1.05,z+Math.cos(a)*1.05,a+S,0x8a2340,0xb99a5a)}}
  for(let z=-9.6;z<-1;z+=3)windowAt(16.2,z,2.3,W,1.7,1.3);for(let x=2;x<16;x+=2.8)for(let z=-7.6;z<0;z+=2.4)spot(x,z,2.79)
 })
 define(7,'4층',{name:'인문사회융합대학',basis:'라운지는 세 건물 라운지를 함께 소개한 학교 사진 참고 · 배치와 크기는 추정',start:{lobby:[0,1.6,.2]},frame:[-13,13,-17,9],labels:[['창의융합라운지',0,-5]]},()=>{humanHall(-11,11,[[-1.2,1.2]],[['5411 대세미나실',-7],['5412 소세미나실',-3.4],['5413 국제경영실습실',6]]);sign('창의융합라운지',0,2.55,.12,1.8,.28);lounge(-10,10,-11,0,[[-1.2,1.2]])})
 define(5,'5층',{name:'용오름대학',basis:'라운지는 세 건물 라운지를 함께 소개한 학교 사진 참고 · 배치와 크기는 추정',start:{lobby:[0,1.6,.2]},frame:[-13,13,-17,9],labels:[['창의융합라운지',0,-5]]},()=>{humanHall(-11,11,[[-1.2,1.2]],[['7508',-7],['7512 국제어학실습실',-3.4],['7514 어학실3',6]]);sign('창의융합라운지',0,2.55,.12,1.8,.28);lounge(-10,10,-11,0,[[-1.2,1.2]])})

 // ======== Central Library (9) =============================================
 const greenView=insideView
 const gridWindow=(x0,x1,z,y0,y1)=>{for(let x=x0;x<x1;x+=4)put(greenView,plane,at(x+2,(y0+y1)/2,z+.02,4,y1-y0,1));const n=Math.round((x1-x0)/1.35);for(let i=0;i<=n;i++)part(x0+i*(x1-x0)/n,y0,z+.08,.07,y1-y0,.1,0x1d2224);for(const y of [y0,y0+.9,y1-.75,y1-.06])part((x0+x1)/2,y,z+.08,x1-x0,.07,.1,0x1d2224)}
 const deskLamp=(x,z,h=.75)=>{rod(x,h,z,.015,.5,0xc7a56a);rod(x,h+.42,z,.17,.16,0xffefcf);rod(x,h,z,.09,.02,0xc7a56a)}
 const longTable=(x,z,len)=>{part(x,.71,z,len,.045,1.2,0xf4f3ef);for(const u of [-len/2+.3,0,len/2-.3])part(x+u,0,z,.4,.71,.7,0xc79352);insideWalls.push([x-len/2,x+len/2,z-.6,z+.6]);const s=[];for(let u=-len/2+.45;u<len/2-.2;u+=.75)for(const b of [-1,1])s.push([x+u,z+b*.86,b]);dining([],s,[0],[0x24282b]);for(let u=-len/2+1;u<len/2;u+=2)deskLamp(x+u,z)}
 define(9,'1층',{name:'중앙도서관 구관',basis:'2026년 4월에 새로 연 북라운지 사진(도서관 안내 게시물) 참고 · 구역 배치와 크기는 추정',exit:[0,6.8],sideExit:[-19.9,-2.5],start:{lobby:[0,5.7,.25],side:[-18.8,-2.5,-Math.PI/2],steps:[8,1,W],relax:[-12,-3,1.2],study:[2,-4,.4]},frame:[-22,22,-25,19],labels:[['스터디존',0,-10],['스텝라운지',15,-1],['릴렉스라운지',-14,-10],['셀프카페',-15,5]]},()=>{
  const floor=surface(tiles((i,j)=>(i+j)%2?'#d4d1cc':'#cecbc6','#bfbcb6',2,18),2.4,.35),H=3.8
  chamber('혁신융합북라운지',[-21,21,-15,8],floor,H,0xf3f2ee);wayOut(0,7.85,S,6);wayOut(-20.85,-2.5,E,3);gridWindow(-20.5,20.5,-14.84,.5,3.5)
  // Study zone: long white tables with lamps, planting strips, window counter.
  longTable(-2.5,-10.4,8);longTable(-2.5,-6.6,8);longTable(7,-10.4,7);part(3,.0,-13.9,22,.05,.6,0xd6cbb6);part(3,.98,-14,24,.05,.6,0xf4f3ef);for(let x=-8;x<15;x+=3)part(x,0,-14,.08,.98,.5,0xc79352);insideWalls.push([-9,15,-14.4,-13.6]);for(let i=0;i<20;i++){const x=-8.2+i*1.15;rod(x,0,-13.2,.03,.68,0x2a2d2f);part(x,.68,-13.2,.4,.06,.38,0x24282b);part(x,.8,-13.02,.38,.26,.04,0x24282b)}
  for(const [x,z] of [[2.6,-8.5],[12,-6.4],[-8.6,-8.5]]){part(x,0,z,.7,.45,4.6,0xe9e6de,true);for(let i=0;i<8;i++)leaves(x+(i%2-.5)*.25,.42,z-2+i*.56,.55,.3,14)}
  // Step lounge: birch steps with cushions.
  const birch=0xe2c493;for(let i=0;i<5;i++)part(20.8-(5-i)*.9+.45,0,-.5,.9,.42*(i+1),9.6,i%2?0xdcbc88:birch,true)
  for(let i=0;i<4;i++)for(let k=0;k<5;k++)if((i*3+k)%4)slab(17-.05+i*.9+.55,.42*(i+2)+.2,-4.4+k*1.9+(i%2)*.5,.14,.42,.44,0,0,-.35,pick([0xe8603c,0x2f6fc0,0xf0a92e,0xc9559a,0xd9382f,0x5b8fc9]));for(const [i,k] of [[0,.4],[2,3]])rod(17.3+i*.9,.42*(i+2),k,.09,.16,0xf4f4f0),leaves(17.3+i*.9,.42*(i+2)+.1,k,.3,.13,10)
  for(let i=0;i<5;i++)part(16.4+i*.9,.42*i,4.45,.04,1.35,.04,0xbfc4c6);slab(18.2,2.1,4.45,4.2,.05,.05,0,0,.436,0xbfc4c6);sign('STEP LOUNGE',20.8,3.2,-.5,2.6,.4,W,'#f3f2ee','#6a9a3b')
  // Relax lounge: cream seats in wooden frames round the corner window.
  part(-10.6,0,-11.2,.12,2.9,4.6,0x7e898c,false);put(pane,plane,at(-10.5,1.5,-11.2,4.6,2.8,1,E));insideWalls.push([-10.7,-10.5,-13.5,-8.9])
  for(const [x,z,t,w] of [[-15,-13.6,0,2.4],[-18.3,-13.6,0,2.4],[-20.2,-10.6,E,2.4],[-16.6,-8.4,S,2.4],[-12.2,-11,W,2]]){sofa(x,z,t,w,0xeee7d6,0x9a6536);box(x,.1,z,t,0,.36,w+.12,.12,.06,0x9a6536);for(const s of [-1,1])box(x,.1,z,t,s*(w/2+.04),0,.06,.5,.76,0x9a6536)}
  part(-16.6,.38,-10.9,1.4,.05,.8,0x9a6536);for(const a of [-.6,.6])part(-16.6+a,0,-10.9,.05,.38,.7,0x9a6536);insideWalls.push([-17.3,-15.9,-11.3,-10.5]);for(const [x,z] of [[-20.3,-13.7],[-13.3,-13.9]]){rod(x,0,z,.02,1.5,0xb98a55);rod(x,1.45,z,.2,.3,0xffe7bd)}plant(-11.6,-13.8,2)
  // Self cafe counter with machines and menu stand.
  part(-20.4,0,4.4,.75,.95,5.6,0xf4f5f4,true);part(-20.4,.95,4.4,.8,.04,5.7,0xe2e4e3);for(let i=0;i<8;i++)part(-20.01,.06,1.9+i*.7,.01,.82,.66,0xfafafa);part(-20.6,2.35,4.4,.6,.7,5.6,0xd9dde0);sign('SELF CAFE',-20.27,2.7,4.4,2.4,.46,E,'#ffffff','#3c5a66',true)
  for(const [z,w,h] of [[2.6,.7,.75],[3.8,1,.8],[5.4,.6,.6]]){part(-20.5,.99,z,.5,h,w,0x2b2f32);part(-20.24,.99+h*.5,z,.01,h*.35,w*.7,0x8fc1dd,false,glow)}part(-19,0,7.2,.08,1.9,.7,0x2b1c1a,true);for(let r=0;r<5;r++)for(let i=0;i<3;i++)part(-18.95,.5+r*.24,7+i*.2,.01,.14,.12,0xf2e6e0)
  screenTV(8,1,7.7,2.2,S);books(13.5,7.65,8,1.5,S,4,0xc79352);for(const x of [-9.5,0,9.5])part(x,0,-2.6,.7,H,.7,0xf7f6f2,true);tableAt(5.5,2.8,2,1,0x9a5f38);for(const [x,z,t] of [[4.9,3.6,S],[6.1,3.6,S],[4.9,2,0],[6.1,2,0]])stool(x,z,t,0x24282b);lamps(-18,18,3.6,-13,6.6,2.8,H,1.5,.25)
 })
 define(9,'1.5층',{name:'중앙도서관 구관',basis:'2026년 4월에 새로 연 하이브리드 열람실 사진 참고 · 구역 배치와 크기는 추정',start:{lobby:[-11.6,6,-.7],carrel:[9,-1.2,0],room:[-6,-6,.5]},frame:[-16,16,-19,13],labels:[['스터디존',-5,1],['캐럴',12,-4],['스터디룸',-6,-10.5]]},()=>{
  const carpet=surface(tiles((i,j)=>(i+j)%2?'#b5b0a7':'#aea9a0','#a39e95',2,22),2.4,.7),H=2.9
  chamber('하이브리드 열람실',[-14,7,-7,7],carpet,H,0xf3f2ee,{n:[[-12.4,-11.2],[-5.4,-4.2],[1.6,2.8]],e:[[-6.4,6.4]]});elevator(-12.6,6.89,S)
  // Partitioned desks, mesh chairs, long lamp tables at the back.
  for(let r=0;r<3;r++)for(let i=0;i<6;i++){const x=-9.6+i*1.25,z=4.6-r*2.9;for(const s of [-1,1]){part(x,.71,z+s*.33,1.2,.04,.62,0xf6f6f3);part(x-.61,.45,z+s*.33,.04,.75,.62,0xe9eceb);part(x,.0,z+s*.33,1.1,.05,.05,steel);box(x,.45,z+s*1,s>0?S:0,0,0,.46,.07,.44,0x1b1e20);box(x,.62,z+s*1,s>0?S:0,0,-.22,.44,.55,.05,0x24282b);box(x,1.24,z+s*1,s>0?S:0,0,-.22,.26,.14,.05,0x24282b);rod(x,.05,z+s*1,.03,.4,0x2a2d2f);part(x,.03,z+s*1,.5,.04,.05,0x2a2d2f);part(x,.03,z+s*1,.05,.04,.5,0x2a2d2f)}part(x,.4,z,1.24,.85,.04,0xf1f3f2)}
  for(let r=0;r<3;r++)insideWalls.push([-10.3,-2.7,3.6-r*2.9,5.6-r*2.9]);longTable(3,4.6,5.6);longTable(3,-.6,5.6);lamps(-12,5,3.4,-5.6,6,2.6,H)
  // Study rooms with a wood table, whiteboard and screen.
  for(const [k,x0] of [-14,-7,0].entries()){const g=[[-12.4,-11.2],[-5.4,-4.2],[1.6,2.8]][k];chamber('스터디룸 '+(k+1),[x0,x0+7,-12.4,-7],carpet,H,0xf5f4f0,{s:[g]});sign('스터디룸 '+(k+1),(g[0]+g[1])/2,2.5,-6.8,1.2,.24);part(x0+3.8,.7,-9.8,3.2,.06,1.3,0x9a5f38);for(const u of [-1.1,1.1])part(x0+3.8+u,0,-9.8,.1,.7,.8,0x2a2d2f);insideWalls.push([x0+2.2,x0+5.4,-10.45,-9.15]);for(const u of [-1,0,1])for(const s of [-1,1])stool(x0+3.8+u,-9.8+s*.95,s>0?S:0,u?0x33383a:0x6f8a3c)
   part(x0+3.2,.95,-12.2,3.2,1.3,.04,0xb98a55);part(x0+3.2,1,-12.17,3.08,1.2,.03,0xfbfbfa);screenTV(x0+6.8,1.2,-9.8,1.4,W,0x4f8f5f);deskLamp(x0+3.8,-9.8,.76);lamps(x0+2,x0+5,2.6,-10.8,-8.4,2.4,H,.3,1.3)}
  // Carrel corridor: dark green glazed doors, single white desks.
  chamber('캐럴존',[7,14,-7,7],carpet,H,0xf3f2ee,{w:[[-6.4,6.4]]});for(let i=0;i<6;i++){const z=-5.8+i*2.3;part(11.6,0,z+1.1,4.6,H,.08,0xf3f2ee,true);part(9.3,0,z+1,.09,2.4,.09,0x1e3c39);part(9.3,0,z-.95,.09,2.4,.09,0x1e3c39);part(9.3,2.35,z,.09,.09,2,0x1e3c39);put(pane,plane,at(9.3,1.2,z+.55,.9,2.3,1,E));insideWalls.push([9.25,9.35,z+.1,z+1.1]);part(13.3,.71,z,.75,.04,1.9,0xf6f6f3);part(13.6,.75,z,.05,.95,1.9,0xeef0ee);part(13.5,1.3,z,.3,.03,1.9,0xf6f6f3);for(const s of [-.94,.94])part(13.3,.6,z+s,.7,1.05,.04,0xcfae7c);insideWalls.push([12.9,14,z-.95,z+.95]);stool(12.6,z,E,0xf0f0ee,0xb9bdbf);lamp(11.4,z,1.2,.3,H)}
 })
 define(9,'2층',{name:'중앙도서관 구관',basis:'학교 홈페이지 사진 4장(촬영 시기 미확인)과 2025년 영상 참고 · 배치와 크기는 추정',start:{lobby:[0,8,.3],shelves:[-3,-2,.6]},frame:[-18,18,-20,16],labels:[['대출실',0,0],['서고',-9,-10],['검색 좌석',10,-8]]},()=>{
  const carpet=surface(tiles((i,j)=>(i+j)%2?'#8f8783':'#8a827e','#847c78',2,26),2.4,.85),lino=surface(tiles(()=>'#cfc89a','#cbc494',1,14),3,.2),H=3
  chamber('대출실',[-17,17,-15,10],carpet,H,0xf1f0ea);area(lino,-17,17,2.6,10,.01);elevator(0,9.89,S);closed('4201 학술정보열람과',5,9.88,S);closed('계단',-4,9.88,S,0x8a8f8c,true)
  // New books: lit blue-backed shelf and a sloping display table.
  for(const x of [-7.4,-4.9]){part(x,0,1.9,2.4,2.3,.35,0xe6e7e4,true);for(let r=0;r<3;r++){part(x,.75+r*.5,2.09,2.2,.42,.02,0x5f9cc9,false,glow);for(let i=0;i<7;i++)part(x-.95+i*.31,.77+r*.5,2.16,.2,.29,.04,pick([0x1d2430,0xc8432f,0xe9e2cf,0x2f7d4b,0xf2c037,0x3667a8,0xf5f3ea]))}part(x,2.15,2.1,2.4,.16,.1,0xf4f5f2);part(x,0,2.6,2.3,.62,.7,0xe6e7e4,true);for(let i=0;i<8;i++)for(let j=0;j<2;j++)part(x-1+i*.28,.62,2.42+j*.32,.21,.03,.27,pick([0x2b5f9a,0xe9e2cf,0xd8572f,0x3d8f5a,0xffffff,0xe8b83a]))}
  sign('신착도서 · NEW BOOKS',-6.15,2.5,2.1,3,.28)
  // Reddish-brown stacks.
  for(let i=0;i<7;i++){const z=-13.8+i*1.75;for(const s of [-1,1])books(-9.6,z+s*.17,12.4,2.1,s>0?0:S,6,0x6b2f22)}
  part(1.6,0,3.4,.9,1.05,5,0xd9b98a,true);part(1.6,1.05,3.4,1.05,.05,5.1,0x8a5a34);screenTV(1.7,1.12,2.4,.5,E);screenTV(1.7,1.12,4.4,.5,E);sign('대출 · 반납',1.6,2.6,3.4,1.8,.34,W,'#1d5d6d','#ffffff');rod(1.6,2.75,3.4,.01,.25,black)
  // PC seats with frosted green partitions and high-backed black chairs.
  const seats=[];for(let r=0;r<4;r++)for(let i=0;i<4;i++){const x=6.2+i*2.6,z=-12.6+r*3.4;part(x,.71,z,1.9,.05,.75,0xe9ebe8);part(x,.5,z-.42,2.1,.9,.05,0x7f8d8f);part(x,1.05,z-.42,2,.32,.06,0xb9d9c9);part(x-1.03,.3,z,.05,1.05,.85,0x8f9b9c);screenTV(x+.2,.8,z-.15,.55,0,0x4f86b0);box(x,.42,z+.75,S,0,0,.52,.1,.5,0x17191b);box(x,.5,z+.75,S,0,-.25,.5,.85,.1,0x1d2022);rod(x,0,z+.75,.04,.42,0x2a2d2f);insideWalls.push([x-1.05,x+.95,z-.45,z+1.05])}
  sign('검색 · 멀티미디어',10,2.6,-14.82,2.6,.36,0,'#1d5d6d','#ffffff')
  // Reading corner: burgundy tub seats, cream armchairs, low bookshelf, tree.
  for(const [x,z,t] of [[8.6,5.6,E],[11.4,5.6,W]]){sofa(x,z,t,1.5,0x8f2234,0x2a2d2f);for(const s of [-1,1])box(x,.12,z,t,s*.7,.05,.16,.66,.7,0x8f2234)}rod(10,.42,5.6,.42,.04,0xf2f1ec);rod(10,0,5.6,.04,.42,steel);insideWalls.push([9.6,10.4,5.2,6])
  for(let i=0;i<4;i++)sofa(6.8+i*1.05,9.2,S,.85,0xd8c89a,0x7a4a2c);for(let i=0;i<4;i++)sofa(-15.6+i*1.1,9.2,S,.85,0xe0702e,0x7a4a2c);books(14,9.65,5,1.7,S,4,0x7a4a2c);plant(16,6.6,2.2);tableAt(13.8,3.6,1.2,.8,0xf3f2ee,steel);stool(13.8,4.4,S,0xe9d94a,steel);stool(13.8,2.8,0,0xf2f2ee,steel)
  for(const x of [-2.4,4.2])for(const z of [-10,-3.4])part(x,0,z,.6,H,.6,0xf6f6f2,true);for(let z=-12;z<9;z+=3.4)windowAt(16.8,z,2.9,W,1.6,1.7);for(const x of [6.4,10,13.6])windowAt(x,-14.8,2.2,0,2,1.5);lamps(-14,14,4,-13,8.5,3,H,1.5,.3)
 })

 // ======== Dormitory (10) ==================================================
 define(10,'1층',{name:'생활관',diner:1,basis:'식당과 로비 사진을 찾지 못해 모습과 배치는 추정 · 식당 좌석 164석과 편의점은 학교 자료',exit:[0,5.8],start:{lobby:[0,4.8,0],food:[-7,0,1.2]},frame:[-27,21,-27,21],labels:[['학생식당',-15,-4],['편의점',13,-2]]},()=>{
  chamber('로비',[-6,6,-6,7],tan,3,cream,{w:[[-1.4,1.4]],e:[[-1.2,1.2]]});wayOut(0,6.85,S,5);elevator(2.4,-5.82,0);closed('계단',-2.4,-5.83,0,0x8a8f8c,true);closed('생활관운영과',5.83,4.4,W);bench(-5.2,4.6,E,3);directory('생활관',[['1층','학생식당 · 편의점 · 운영과'],['2~5층','사생실']],-5.8,1.8,-3.9,2.2,E,'#2f7d78');lamps(-4,4,4,-4,5.4,3.1,3);sign('학생식당',-5.8,2.6,0,1.6,.32,E);sign('편의점',5.8,2.6,0,1.4,.32,W)
  chamber('학생식당',[-25,-6,-13,8],pale,3,0xf1f0ea,{e:[[-1.4,1.4]]});const l=[];for(let r=0;r<6;r++)for(let i=0;i<7;i++)if(!(r===5&&i===6))l.push([-21+i*1.2+(i>3?1.4:0),-8.4+r*2.7]);tables(l,0xd9b98a,[0xe9e6df,0x7fae3a]);part(-15.5,0,-11.9,14,.95,.8,0xdfe2e1,true);part(-15.5,.95,-11.9,14,.04,.9,0xb9bfc2);part(-15.5,2.2,-12.6,14,.7,.3,0x4f8a80);sign('배식대',-15.5,2.55,-12.42,1.8,.36,0,'#4f8a80','#ffffff');for(let z=-8;z<8;z+=3.8)windowAt(-24.8,z,3,E,1.6,1.5);lamps(-23,-8,3.6,-10,7,3,3)
  chamber('편의점',[6,20,-6,5],pale,3,0xf4f5f4,{w:[[-1.2,1.2]]});for(const x of [10,12.4,14.8])shelf(x,-.4,.6,5,1.45,4,false);part(13,0,-5.5,13,2.1,.7,0xeef1f1,true);for(let i=0;i<12;i++){part(7+i*1.06,.25,-5.13,.96,1.7,.02,0xd8ecf0,false,glow);for(let r=0;r<4;r++)bottles(6.66+i*1.06,.3+r*.41,-5.1,8,.1)}part(17.8,0,2.6,.7,.98,2.6,0x2f9c98,true);part(17.8,.98,2.6,.8,.04,2.7,0xe9ecea);lamps(8,18,3.3,-3,4,3,3);band(true,4.84,-1,6.1,19.9,2.3,.4,0x2f9c98)
 })
 define(10,'사생실',{name:'생활관',basis:'방 모습은 학교 사진 1장 참고 · 크기와 몇 층인지는 추정',start:{lobby:[0,2.4,0],room:[0,-.6,0]},frame:[-8,8,-9,7],labels:[['사생실',0,-3.4],['복도',0,3.2]]},()=>{
  chamber('복도',[-7.5,7.5,.6,3],tan,2.6,cream,{n:[[-.55,.55]]});for(const x of [-4.4,4.4])closed('사생실',x,.77,0,0xb98a55);elevator(-5.4,2.89,S);for(const x of [-2.6,2.6])closed('사생실',x,2.83,S,0xb98a55);lamps(-6,6,4,1.8,1.8,1,2.6)
  const beech=0xe0b97f,F=surface(tiles((i,j)=>(i+j)%2?'#d9d2c0':'#d2cbb8','#c6bea9',3,20),2.4,.35)
  chamber('사생실',[-2.2,2.2,-6.4,.6],F,2.6,0xf3f1ec,{s:[[-.55,.55]]});windowAt(0,-6.2,2.2,0,1.65,1.35);for(const s of [-1,1])part(s*.9,.95,-6.12,.42,1.45,.04,0xf6f2e6)
  for(let i=0;i<11;i++)part(-.55+i*.11,.12,-6.1,.085,.62,.14,0xd6cfb0);insideWalls.push([-.7,.7,-6.4,-5.95])
  // Bunks on the right, desks with round-edged shelves and wardrobes on the left.
  const bed=(z,y)=>{part(1.62,y,z,.95,.1,2,beech);part(1.62,y+.1,z,.88,.16,1.92,0xb9c3cf);part(1.62,y+.26,z-.72,.7,.08,.4,0xeef0f2);for(const s of [-1,1])part(1.62,y-.12,z+s*1.02,.95,.62,.05,beech)}
  for(const z of [-4.7,-1.9]){bed(z,.34);bed(z,1.62);for(const x of [1.12,2.1])for(const s of [-1.05,1.05])part(x,0,z+s,.06,2.05,.06,0x7f8fa3);part(1.12,1.98,z-.3,.03,.03,1.2,0x7f8fa3);insideWalls.push([1.08,2.2,z-1.08,z+1.08]);for(const s of [.75,1])part(1.05,0,z+s,.035,1.9,.035,0x7f8fa3);for(let r=0;r<5;r++)part(1.05,.3+r*.33,z+.875,.03,.03,.25,0x7f8fa3)}
  for(let i=0;i<4;i++){const z=-5.4+i*1.05;part(-1.85,.71,z,.62,.04,1,beech);part(-2,1.1,z,.3,.03,1,beech);part(-2,1.45,z,.3,.03,1,beech);part(-1.95,0,z+.51,.5,1.75,.03,0xd3a868);put(flat,insideKit.post,new T.Matrix4().compose(new T.Vector3(-1.7,1.1,z+.51),new T.Quaternion().setFromEuler(new T.Euler(0,0,E)),new T.Vector3(.38,.03,.38)),new T.Color(0xd3a868));stool(-1.25,z,W,beech,0x8a939a)}
  insideWalls.push([-2.2,-1.5,-6,-1.7]);for(let i=0;i<2;i++)part(-1.85,0,-1.15+i*.85,.62,2.1,.8,i?0xd9b074:beech,true);lamp(0,-3.4,.3,1.3,2.6);lamp(0,-.9,.3,1.3,2.6)
 })

 // ======== Headquarters (0) and ROTC (6) ===================================
 define(0,'1층',{name:'대학본부',basis:'내부 사진을 찾지 못해 모습과 배치는 모두 추정 · 부서와 호실 이름만 학교 자료',exit:[0,5.8],start:{lobby:[0,4.8,0]},frame:[-22,22,-24,20],labels:[['로비',0,2]]},()=>{
  chamber('로비',[-8,8,-1.6,7],tan,3.4,0xeae4d6,{n:true});wayOut(0,6.85,S,6);plant(-7.2,5.8);plant(7.2,5.8);sofa(-6.6,2.4,E,2.4,0x3a3f45);sofa(6.6,2.4,W,2.4,0x3a3f45)
  chamber('복도',[-21,21,-4.6,-1.6],tan,3.4,0xeae4d6,{s:[[-8,8]]});flag(-1.7,1.75,-4.42,1.4);uni(1.6,1.75,-4.42,2.4);for(const [t,x] of [['1108 안전관리과',-17],['1104 입학관리과',-11.5],['1103 총무지원과',-6],['1101 회계과',6],['1111 학사관리과',11.5]])closed(t,x,-4.42,0,0x7a5a3c,true);elevator(16.4,-4.42,0);closed('계단',19.4,-4.42,0)
  directory('대학본부 층별 안내',[['3층','산학협력단 · 교무지원과'],['2층','총장실 · 부총장실 · 대외협력실'],['','기획예산과 · 평가감사과'],['1층','회계과 · 총무지원과 · 입학관리과'],['','안전관리과 · 학사관리과']],12,1.9,-1.78,2.8,S,'#26475e');for(let x=-19;x<20;x+=4.2)lamp(x,-3.1,1.3,.3,3.4);lamps(-5,5,5,.6,5,2.2,3.4,.9,.9)
 })
 define(6,'1층',{name:'학생군사교육단',basis:'강의실은 2016년 무렵 학군단 영상에 잠깐 나온 모습 참고, 로비와 배치는 추정',exit:[0,4.8],start:{lobby:[0,3.9,0],lecture:[0,-1.6,0]},frame:[-11,11,-15,7],labels:[['강의실',0,-7]]},()=>{
  chamber('로비',[-7,7,-1,6],terrazzo,2.9,0xe6e4d8,{n:[[-1.2,1.2]]});wayOut(0,5.85,S,5);band(true,-.84,1,-7,7,0,1,0x7d8f7a,[[-1.2,1.2]]);flag(-4,2,-.82,1.4);sign('학생군사교육단',4,2,-.82,2.6,.44,0,'#3f4f3a','#ffffff');closed('사무실 3층 · 계단',-6.83,2.4,E);bench(6.3,2.6,W,4);lamps(-4,4,4,1,4.6,3)
  chamber('강의실',[-9,9,-13,-1],pale,2.9,0xeae7dc,{s:[[-1.2,1.2]]});lecture(-6,-9,5,4,3,1.9,0xc98a4c,0x23272a);part(-3,1,-12.82,4.6,1.5,.04,0xf5f7f8);part(3.4,.85,-12.82,4.4,1.3,.05,0xf2f4f3);part(3.4,.8,-12.78,4.6,.06,.1,0xb9bdbf);part(1,0,-11.6,.8,1.1,.5,0x8a5a34,true);part(.2,2.55,-8,.4,.22,.35,0xe6e6e2);for(let z=-11;z<-2;z+=3.2)for(const x of [-8.8,8.8])windowAt(x,z,2.4,x<0?E:W,1.6,1.4);lamps(-6,6,4,-11,-3,2.6)
 })

 // ======== Golf practice range (12) ========================================
 define(12,'1층',{name:'골프실기장',basis:'타석, 지붕 구조, 유리문, 회의 공간은 이용자와 학교 사진 참고 · 타석 수(사진에 39번이 보임)와 방 배치, 크기는 추정',exit:[0,8.8],start:{lobby:[1,8.4,0],tee:[-9,2.6,-.25]},frame:[-29,29,-29,29],labels:[['타석',0,1.5],['회의 공간',-20,8]]},()=>{
  const turf=surface(tiles(()=>'#1d6a48','#1a6343',1,30),2,.95),H=4.4,wallC=0xc3c9ca
  chamber('타석',[-27,27,-3,6],turf,H,wallC,{n:true,s:[[-19,-17.6],[-2,2]]},null);chamber('로비',[-6,6,6,9.6],turf,3,0xe6e9e8,{n:[[-2,2]]});wayOut(0,9.45,S,5)
  // Outside: netted fairway with target greens, trees beyond.
  floorArt(-40,40,-70,-3,(c,s,w,d)=>{c.fillStyle='#4f9a58';c.fillRect(0,0,80*s,67*s);for(let i=0;i<900;i++){c.fillStyle=i%2?'#5aa562':'#458c50';c.fillRect(rnd()*80*s,rnd()*67*s,8,3)}for(const [x,z,r] of [[-14,-24,3],[4,-20,2.6],[16,-32,3.4],[-4,-42,4],[-20,-50,4],[12,-55,4.4]]){c.fillStyle='#b9cf4a';c.beginPath();c.ellipse((x+40)*s,(z+70)*s,r*s,r*s*.7,0,0,7);c.fill()}},-.12)
  for(const x of [-60,0,60])put(insideView,plane,at(x,13,-71,60,30,1));for(const s of [-1,1])put(insideView,plane,at(s*40,13,-37,68,30,1,-s*E))
  const net=(x,z)=>rod(x,-.1,z,.13,21,0x4c5a55);for(let z=-6;z>-70;z-=8)for(const x of [-34,34])net(x,z);for(let x=-34;x<=34;x+=8.5)net(x,-68);for(let y=4;y<21;y+=4){part(0,y,-68,68,.05,.05,0x4c5a55);for(const x of [-34,34])part(x,y,-36,.05,.05,64,0x4c5a55)}
  // Corrugated roof on green steel frames, red sprinkler pipe, high windows.
  const frame=0x5d7a6d;part(0,H,1.5,54,.04,9,0x6c7d76);for(let x=-27;x<=27;x+=.6)part(x,H-.12,1.5,.3,.06,9,0x7f9189);for(let x=-27;x<=27;x+=6){part(x,0,-2.9,.24,H,.24,frame);part(x,H-.45,1.5,.16,.28,9,frame);part(x,H-1.15,1.5,.08,.08,9,frame);for(let k=0;k<6;k++)slab(x,H-.78,-2.2+k*1.5,.05,.05,1.6,k%2?.42:-.42,0,0,frame);part(x,0,5.8,.24,H,.2,frame)}
  for(const z of [-2.8,1.5])part(0,H-.4,z,54,.18,.12,frame);part(0,3.05,5.55,54,.11,.11,0xb5342c);for(let x=-24;x<=24;x+=6)for(const u of [-1.3,1.3])windowAt(x+u,5.82,2.4,S,3.65,1);for(let x=-25.5;x<27;x+=3)part(x,H-.5,-.6,1.3,.08,.18,0xf7fbf6,false,glow)
  band(true,5.84,-1,-27,27,0,1.1,0x8f9a9b,[[-19,-17.6],[-2,2]])
  // Tee mats, wire dividers with a round mirror and a university board, ball trays.
  for(let i=0;i<18;i++){const x=-25.5+i*3;part(x,.0,-1.2,1.7,.05,1.6,0x2f8f57);part(x,.05,-1.2,1.4,.012,1.3,0x3da866);part(x,.05,-2.3,1.9,.12,.32,0x2b3331);rod(x+.35,.06,-1.5,.02,.05,0xf28a2e);put(flat,ball,at(x+.35,.13,-1.5,.022,.022,.022),new T.Color(0xffffff));part(x-.95,.0,.1,.42,.3,.34,0xb7bfc0);for(let k=0;k<5;k++)put(flat,ball,at(x-1.07+k*.06,.31,.06+(k%2)*.07,.03,.03,.03),new T.Color(0xffffff))
   if(i<17){const d=x+1.5;part(d,.1,-1.3,.03,.04,1.7,0x9aa5a6);part(d,.72,-1.3,.03,.04,1.7,0x9aa5a6);for(let k=0;k<9;k++)part(d,.1,-2.1+k*.2,.012,.62,.012,0x9aa5a6);part(d,.22,-1.5,.04,.36,.9,0xf2f5f5);if(i%3===1)sign('용인대학교',d+.03,.4,-1.5,.8,.2,E,'#f2f5f5','#1d4f6e');put(flat,insideKit.post,new T.Matrix4().compose(new T.Vector3(d,.95,-.8),new T.Quaternion().setFromEuler(new T.Euler(0,0,E)),new T.Vector3(.23,.03,.23)),new T.Color(0x2a2f31));put(flat,insideKit.post,new T.Matrix4().compose(new T.Vector3(d,.95,-.8),new T.Quaternion().setFromEuler(new T.Euler(0,0,E)),new T.Vector3(.2,.04,.2)),new T.Color(0xc9dde4));insideWalls.push([d-.05,d+.05,-2.2,-.45])}}
  insideWalls.push([-27,27,-3,-2.15]);for(let x=-22;x<=22;x+=5.5)if(Math.abs(x)>3&&Math.abs(x+18.3)>2)bench(x,4.7,S,3)
  for(const [x,c] of [[-13,0xe9e9e6],[7.6,0x23303a],[20,0x8f2234]]){rod(x,0,2.9,.16,.82,c);for(let k=0;k<4;k++)rod(x-.06+k*.04,.8,2.9+(k%2)*.06,.012,.32,0xbfc6c8);insideWalls.push([x-.2,x+.2,2.7,3.1])}
  glassFront(true,6.02,-2,.2,0x8d9a98);sign('용인대학교',0,2.75,6.2,2.2,.36,0,'#e6e9e8','#1d4f6e');part(4.4,0,8,.7,1.05,2.2,0xd9d4c6,true);sign('접수',4.02,.6,8,.9,.3,W);bench(-5.4,8,E,3)
  // Meeting corner: long wooden table by tall windows on the same green carpet.
  chamber('회의 공간',[-24,-14,6,11],turf,3,0xf0f2f1,{n:[[-19,-17.6]]});part(-19,.71,8.8,4.4,.05,1.1,0x8a5438);for(const u of [-1.9,1.9])part(-19+u,0,8.8,.1,.71,.9,0x2a2d2f);insideWalls.push([-21.2,-16.8,8.25,9.35]);for(let i=0;i<4;i++)for(const s of [-1,1])stool(-20.6+i*1.07,8.8+s*.85,s>0?S:0,0x4a3226);for(const x of [-22,-19,-16])windowAt(x,10.82,2.7,S,1.6,2.3);lamps(-22,-16,3,8.6,8.6,1,3)
  lamps(-3.5,3.5,3.5,7.8,7.8,1,3)
 })

 // ======== Inseong Hall third floor (11) ===================================
 define(11,'3층',{name:'인성관',basis:'스터디룸과 여학생휴게실은 학교 사진 참고 · 층 배치와 크기는 추정',start:{lobby:[0,1.6,.2],study:[-4.6,-1,.5]},frame:[-14,14,-19,9],labels:[['스터디룸',-6,-5],['여학생휴게실',6,-4]]},()=>{
  chamber('복도',[-13,13,0,3.2],grey,2.8,cream,{n:[[-3.8,-2.4],[2.4,3.8]]});for(let x=-11;x<13;x+=4)lamp(x,1.6,1.3,.3,2.8);elevator(0,3.09,S);for(const [t,x] of [['2301 학생지원과',-10.6],['2303 장학과',-6.8],['2314 학생생활상담센터',-3],['2318 취창업지원센터',3.6],['2321 비상계획과',7.6]])closed(t,x,3.08,S);sign('스터디룸',-3.1,2.5,.12,1.3,.26);sign('여학생휴게실',3.1,2.5,.12,1.6,.26,0,'#f7e3e6','#8c2b3c')
  // Study room: tables joined in a square, black chairs, screen on a stand.
  chamber('스터디룸',[-12.4,-.4,-9,0],concrete,2.8,0xf2f0e9,{s:[[-3.8,-2.4]]});const l=[];for(const z of [-6.6,-3])for(let i=0;i<4;i++)l.push([-8.6+i*1.2,z]);for(const [x,z] of l){tableAt(x,z,1.2,.7,0xb98650);const s=z<-5?-1:1;for(const u of [-.3,.3])stool(x+u,z+s*.62,s>0?S:0,u<0?0x1f2326:0x7a2430,steel)}for(const x of [-9,-4.6])for(const z of [-5.4,-4.2])tableAt(x,z,.7,1.2,0xb98650);screenTV(-3,1.05,-8.4,1.5,0,0x20262b);rod(-3,0,-8.4,.05,1.1,black);part(-6.8,0,-8.5,.8,1.1,.5,0x8a5a34,true);windowAt(-9.8,-8.8,3,0,1.6,1.4);flag(-6.8,2.2,-8.82,.9);lamps(-10.5,-2,2.8,-7.4,-1.6,2.8,2.8)
  // Rest room: long red L-shaped sofa under patterned curtains, dark tables.
  chamber('여학생휴게실',[.4,12.4,-8,0],surface(tiles(()=>'#d8c7b0','#cbb99f',2,12),2.4,.4),2.8,0xf3e3d6,{s:[[2.4,3.8]]});for(let i=0;i<5;i++)sofa(2.6+i*1.9,-7.3,0,1.85,0x9b2433,0x3b2320);for(let i=0;i<3;i++)sofa(11.7,-5.6+i*1.9,W,1.85,0x9b2433,0x3b2320);for(let i=0;i<9;i++){part(1.3+i*1.15,1.05,-7.8,.8,1.6,.05,i%2?0xe9e3cf:0x6d9a7a);for(let k=0;k<5;k++)put(flat,ball,at(1.3+i*1.15+(k%2-.5)*.3,1.2+k*.3,-7.76,.08,.08,.02),new T.Color(i%2?0xc2566a:0xf3ead2))}
  for(const x of [4.4,8.4]){put(flat,insideKit.post,at(x,.42,-4.6,.8,.05,.5),new T.Color(0x3a2620));rod(x,0,-4.6,.08,.42,0x3a2620);insideWalls.push([x-.8,x+.8,-5.1,-4.1])}part(6.4,0,-3,.6,.42,.6,0x9b2433,true);band(false,12.24,-1,-7.9,-.1,2.35,.2,0xe3b7ae);lamps(3,11,3.6,-6,-1.8,2.8,2.8)
 })
}
