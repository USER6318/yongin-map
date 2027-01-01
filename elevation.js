// Painted elevations, one style per building, drawn in metres from the top left.
// Proportions and colours were read by eye from street imagery (July 2025) and
// the university's photographs. Faces hidden by trees or slopes are guesses.
const silverRail=new T.MeshStandardMaterial({color:0xc4c9cc,roughness:.35,metalness:.5})
const elevationMaps=new Map(),facadeRoots=[],extraFootprints=[]
// Two canvases per face: colour, and height / roughness / metalness in r, g, b.
function facadeMaterial(W,H,draw,seed=5){
 const s=Math.min(lite?9:20,2048/Math.max(W,H)),random=lcg(seed*97+11)
 const make=()=>{const c=document.createElement('canvas');c.width=Math.max(8,Math.round(W*s));c.height=Math.max(8,Math.round(H*s));const k=c.getContext('2d');k.scale(c.width/W,c.height/H);return [c,k]}
 const [colour,a]=make(),[data,b]=make()
 const g={random,
  rect(x,y,w,h,color,rough=.86,metal=0,height=.5){
   a.fillStyle=color;a.fillRect(x,y,w,h)
   b.fillStyle='rgb('+[height,rough,metal].map(v=>Math.round(v*255))+')';b.fillRect(x,y,w,h)
  },
  disc(x,y,r,color,rough=.86,metal=0,height=.5,ry=r){
   for(const [k,f] of [[a,color],[b,'rgb('+[height,rough,metal].map(v=>Math.round(v*255))+')']]){k.fillStyle=f;k.beginPath();k.ellipse(x,y,r,ry,0,0,6.3);k.fill()}
  },
  poly(points,color,rough=.86,metal=0,height=.5){
   for(const [k,f] of [[a,color],[b,'rgb('+[height,rough,metal].map(v=>Math.round(v*255))+')']]){k.fillStyle=f;k.beginPath();points.forEach(([x,y],i)=>i?k.lineTo(x,y):k.moveTo(x,y));k.closePath();k.fill()}
  },
  tint(x,y,w,h,color){a.fillStyle=color;a.fillRect(x,y,w,h)},
  // Cladding panels with slightly uneven tones and recessed joints.
  panels(x,y,w,h,dx,dy,color,joint='#00000038',rough=.7,metal=0){
   g.rect(x,y,w,h,color,rough,metal)
   const nx=Math.max(1,Math.round(w/dx)),ny=Math.max(1,Math.round(h/dy)),u=w/nx,v=h/ny
   for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)g.tint(x+i*u,y+j*v,u,v,random()<.5?'rgba(0,0,0,'+random()*.045+')':'rgba(255,255,255,'+random()*.06+')')
   a.fillStyle=joint
   b.fillStyle='rgb('+[.36,rough,metal].map(v=>Math.round(v*255))+')'
   for(let i=1;i<nx;i++){a.fillRect(x+i*u-.025,y,.05,h);b.fillRect(x+i*u-.03,y,.06,h)}
   for(let j=1;j<ny;j++){a.fillRect(x,y+j*v-.025,w,.05);b.fillRect(x,y+j*v-.03,w,.06)}
  },
  glass(x,y,w,h,tint='#3d5359'){
   g.rect(x,y,w,h,tint,.09,.55,.12)
   const k=a.createLinearGradient(0,y,0,y+h);k.addColorStop(0,'#0000004d');k.addColorStop(.25,'#00000012');k.addColorStop(1,'#ffffff14')
   a.fillStyle=k;a.fillRect(x,y,w,h)
  },
  // A framed window: n sashes, optional blinds, sill and rain marks below it.
  win(x,y,w,h,{n=2,frame='#c9cdcc',tint='#3b4d52',reveal='#0000005e',sill=true,rail=0,blind=.35}={}){
   g.rect(x-.1,y-.1,w+.2,h+.16,reveal,.9,0,.3)
   g.rect(x,y,w,h,frame,.45,.2,.32)
   const u=w/n,f=.055
   for(let i=0;i<n;i++){
    const cut=rail?h*rail:0
    g.glass(x+i*u+f,y+f,u-2*f,h-cut-2*f,tint)
    if(cut)g.glass(x+i*u+f,y+h-cut,u-2*f,cut-f,tint)
    if(random()<blind)g.tint(x+i*u+f,y+f,u-2*f,(h-cut-2*f)*(.25+random()*.65),'rgba(214,214,202,.42)')
   }
   if(sill){g.rect(x-.12,y+h+.04,w+.24,.1,'#d6d5cf',.8,0,.8);g.tint(x-.05,y+h+.14,w*.1,.9,'#00000012');g.tint(x+w*.93,y+h+.14,w*.1,1.1,'#00000014')}
  },
  // Curtain wall: jittered panes, thin mullions and a darker slab-edge row.
  curtain(x,y,w,h,dx,fh,{tint=['#4f8f92','#5b9ea0','#467f86','#66a9a8'],mullion='#a9bdbd',slab='#3f7277',rows=3,open=.06}={}){
   const nx=Math.max(1,Math.round(w/dx)),u=w/nx,nf=Math.max(1,Math.round(h/fh)),v=h/nf
   for(let f=0;f<nf;f++){
    for(let i=0;i<nx;i++){
     for(let r=0;r<rows;r++)g.glass(x+i*u,y+f*v+r*v/rows,u,v/rows,r===rows-1?slab:tint[Math.floor(random()*tint.length)])
     if(random()<open)g.rect(x+i*u+.08,y+f*v+v/rows*.95,u-.16,v/rows*.75,'#243638',.2,.3,.05)
    }
    for(let r=0;r<rows;r++)g.rect(x,y+f*v+r*v/rows-.03,w,.06,mullion,.4,.4,.8)
   }
   for(let i=0;i<=nx;i++)g.rect(Math.min(x+w-.07,Math.max(x,x+i*u-.035)),y,.07,h,mullion,.4,.4,.9)
  },
  brick(x,y,w,h,color='#8a4b3c'){
   g.rect(x,y,w,h,color,.92,0,.5)
   for(let j=0;j<h/.21;j++){
    g.tint(x,y+j*.21,w,.035,'#d8c3b32e')
    for(let i=0;i<w/1.1;i++)if(random()<.4)g.tint(x+i*1.1,y+j*.21+.03,.5+random()*.6,.17,random()<.5?'#3a15102a':'#d98a7024')
   }
  },
  bays(W,pitch,fn){const n=Math.max(1,Math.round(W/pitch)),u=W/n;for(let i=0;i<n;i++)fn(i*u,u,i,n)}
 }
 draw(g,W,H)
 // Soot under the coping and splash marks at the foot of the wall.
 let k=a.createLinearGradient(0,0,0,H)
 k.addColorStop(0,'#2a2a2426');k.addColorStop(Math.min(.2,1.2/H),'#2a2a2400');k.addColorStop(Math.max(.75,1-1.4/H),'#3a342800');k.addColorStop(1,'#3a34283d')
 a.fillStyle=k;a.fillRect(0,0,W,H)
 const map=new T.CanvasTexture(colour),rough=new T.CanvasTexture(data)
 map.colorSpace=T.SRGBColorSpace;rough.colorSpace=T.NoColorSpace
 map.anisotropy=rough.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
 return new T.MeshStandardMaterial({color:0xe9e9e9,map,roughnessMap:rough,metalnessMap:rough,bumpMap:rough,bumpScale:.35,roughness:1,metalness:1,envMapIntensity:1.15,side:T.DoubleSide})
}
const teal='#47767b',tealPanes=['#4f9095','#56979b','#4a898f','#5f9fa1']
// style[i](g, W, H, side, wing): side 0 south, 1 east, 2 north, 3 west before
// the building's own rotation; wing counts the blocks in model.js order.
const facadeStyle=[
 // 0 Administration: ivory render, dark windows, brick-red stair slot.
 (g,W,H,side)=>{
  g.panels(0,0,W,H,3.4,3.75,side===3?'#cfd0cc':'#dedad0','#0000001c')
  const f=H/3
  if(side===2||side===0){
   const x=W*.62;g.brick(x,0,1.7,H-2.5,'#7f4537')
   for(let j=0;j<3;j++)g.win(x+.15,j*f+.9,1.4,1.7,{n:1,sill:false,tint:'#4a5f66'})
   for(let j=0;j<2;j++)g.win(W*.2,j*f+1.1,.6,1.7,{n:1,sill:false})
   return
  }
  g.bays(W,side===3?3.1:3.8,(x,u)=>{for(let j=0;j<3;j++)g.win(x+u*.16,j*f+1,u*.68,side===3?1.7:2.05,{n:2,frame:'#e6e8e5',tint:'#30454a'})})
  for(let j=1;j<3;j++)g.rect(0,j*f-.18,W,.3,'#ebe7dd',.85,0,.75)
 },
 // 1 Martial arts: teal glazing behind white sun shades, ribbed white halls.
 (g,W,H,side,wing)=>{
  if(!wing){
   if(side%2){g.panels(0,0,W,H,4,1.25,'#cfd1cd');g.curtain(W*.12,.4,W*.42,H-.8,1.4,H/5,{tint:tealPanes,slab:teal});return}
   g.panels(0,0,W,H,3,1.9,'#d3d5d1')
   const f=H/5
   g.curtain(1.2,.5,W-2.4,H-f-.2,1.45,f,{tint:tealPanes,slab:'#cfd6d4'})
   for(let j=0;j<4;j++)g.rect(.8,.35+j*f+f*.72,W-1.6,.3,'#edeeea',.5,.05,1)
   g.bays(W,4.2,(x,u)=>g.win(x+.5,H-f+.8,u-1,2.2,{n:3,tint:'#35565b'}))
   return
  }
  g.panels(0,0,W,H,1.2,6,'#dcddd8','#00000022',.55,.15)
  const n=Math.max(2,Math.round(H/4.6))
  for(let j=0;j<n;j++)g.bays(W-2,5.2,(x,u)=>g.win(1+x+.25,j*H/n+1.1,u-.5,1.15,{n:3,tint:'#3f5a60',sill:false}))
 },
 // 2 Sports science: glass volume in a silver shell, slot windows at the rear.
 (g,W,H,side)=>{
  const f=H/4,silver='#b7bcbf'
  g.panels(0,0,W,H,3.4,1.25,silver,'#2a303640',.42,.35)
  if(side===1){
   const g0=W*.035,g1=W*.70
   g.poly([[g0,.7],[W-1.2,.7],[W-1.2,f*.62],[W*.79,f*.92],[g1,H-f],[g0,H-f]],'#4a8a90',.09,.55,.15)
   g.curtain(g0,.7,g1-g0,H-f-.7,1.5,f,{tint:tealPanes,slab:teal,open:.1})
   g.curtain(g1,.7,W-1.2-g1,f*.62-.7,1.5,f*.62-.7,{tint:tealPanes,slab:teal,open:0})
   for(let x=g1+1.5;x<W-1.2;x+=1.5){
    const y=x<W*.79?H-f+(f*.92-H+f)*(x-g1)/(W*.79-g1):f*.92-f*.3*(x-W*.79)/(W*.21-1.2)
    g.rect(x-.035,.7,.07,Math.max(0,y-.7),'#a9bdbd',.4,.4,.9)
   }
   for(let y=f*.62;y<H-f;y+=1.25){const x=g1+(W*.79-g1)*Math.min(1,(H-f-y)/(H-f*1.92));g.rect(g1,y,y<f*.92?W*.1:x-g1,.06,'#a9bdbd',.4,.4,.8)}
   for(let j=1;j<4;j++)g.bays(W-1-W*.79,4.6,(x,u)=>g.win(W*.79+x+.9,j*f+.95,u*.46,1.35,{n:2,tint:'#3c6a66',sill:false}))
   g.bays(W*.36,4.6,(x,u)=>g.win(1.4+x+.9,H-f+1.15,u*.5,1.4,{n:2,tint:'#33494d'}))
   g.rect(0,H-f-.25,W*.72,.3,'#d5d9da',.35,.4,1)
  }else if(side===3){
   g.bays(W-3,4.4,(x,u)=>{
    g.rect(1.5+x+u*.27,1.9,u*.46,H-3.2,'#1f3a36',.25,.3,.1)
    for(let j=0;j<4;j++){g.win(1.5+x+u*.3,1.95+j*(H-3.3)/4,u*.4,1.55,{n:2,tint:'#35675f',sill:false,frame:'#7d9a94'});g.rect(1.5+x+u*.3,3.6+j*(H-3.3)/4,u*.4,.9,'#4f8a7d',.3,.2,.15)}
   })
  }else if(side===2){
   for(let j=0;j<H/.62;j++)g.rect(W*.06,.7+j*.62,W*.6,.32,'#dfe2e2',.45,.3,1),g.rect(W*.06,1.02+j*.62,W*.6,.3,'#4b5557',.6,.2,.05)
  }else g.curtain(W*.1,.8,W*.8,H-f-.9,1.5,f,{tint:tealPanes,slab:teal})
 },
 // 3 Culture and arts: 0 joining block, 1 south arm, 2 north arm, 3 tall rear
 // block, 4 its low terrace. The bowed front is built in buildLandmarks().
 (g,W,H,side,wing)=>{
  const f=wing===3?H/7:wing===4?H/3:H/5
  if(wing===3){
   // Fair-faced concrete, slit windows in louvred bands, a red stair slot.
   g.panels(0,0,W,H,2.4,1.2,'#b3b1ab','#00000026',.88)
   if(side%2===0){g.bays(W-3,5.5,(x,u)=>{for(let j=0;j<7;j++)g.win(1.5+x+u*.3,j*f+1,u*.32,1.7,{n:1,tint:'#40615f',sill:false})});return}
   const a=side===3?0:W-5.4
   for(let j=1;j<8;j++)g.rect(a,j*f-.2,5.4,.12,'#8d8b86',.9,0,.2)
   for(let j=0;j<7;j++)for(let k=0;k<4;k++)if((j*3+k)%4)g.rect(a+.7+k*1.15,j*f+.7+(k%2)*.9,.35,1.1,'#3b5352',.2,.4,.1)
   const x0=side===3?5.6:.6,w=W-6.2
   for(let j=0;j<7;j++){
    g.rect(x0,j*f+.35,w,f*.62,'#75736d',.7,.1,.25)
    g.bays(w,1.7,(x,u)=>g.win(x0+x+.22,j*f+.6,u-.44,f*.5,{n:1,frame:'#c6c8c2',tint:'#3e6462',sill:false,reveal:'#00000000'}))
   }
   g.rect(x0+w*.52,f,1.5,H-f,'#8f3f34',.7,0,.8);g.rect(x0+w*.52+.35,f+.3,.8,H-f-.6,'#2e4243',.15,.4,.1);return
  }
  if(wing===4){
   g.panels(0,0,W,H,2.4,1.2,'#bdbbb4','#00000024',.88)
   g.bays(W-1.6,4.4,(x,u)=>{for(let j=0;j<3;j++)g.win(.8+x+.6,j*f+1,u-1.2,1.6,{n:3,tint:'#456865',sill:false})});return
  }
  if(!wing){g.panels(0,0,W,H,1.6,1.2,'#d6d2c8');g.curtain(.5,.9,W-1,H-.9,1.35,f,{tint:tealPanes,slab:teal,open:.04});return}
  if(wing===1&&side===3){
   // End wall to the avenue: glazing under a dark louvred box, plain wall beside.
   g.panels(0,0,W,H,4.5,3.1,'#b9b7b0','#0000001c',.92)
   const w=W*.6
   g.rect(0,0,w,f*1.15,'#474d52',.5,.4,.3);for(let x=.15;x<w;x+=.34)g.rect(x,.15,.1,f*1.15-.3,'#6a7278',.45,.45,1)
   g.panels(0,f*1.15,w,f*.55,1.5,1,'#c9c8c2')
   g.curtain(0,f*1.7,w,H-f*1.7,1.55,f,{tint:tealPanes,slab:teal,open:.05});return
  }
  g.panels(0,0,W,H,1.7,1.15,'#d3cfc5')
  const court=wing===1&&side===2||wing===2&&side===0
  // Ribbon windows step along the court; the other faces have paired windows.
  if(court){
   const x0=wing===1?1:W*.08,w=wing===1?W-1.6:W*.88
   for(let j=0;j<4;j++){g.curtain(x0,j*f+1.05,w,1.75,1.45,1.75,{tint:tealPanes,slab:teal,rows:1,open:.1});g.rect(x0,j*f+2.86,w,.12,'#f0ede5',.7,0,.9)}
   g.rect(0,H-f,W,f,'#343d3e',.6,.1,.1);g.curtain(.3,H-f+.35,W-.6,f-.5,1.9,f,{tint:['#304747','#3b5655'],slab:'#2b3f3f',rows:2,open:0});return
  }
  if(wing===2&&side===2){g.curtain(0,1.2,W,H-f-1.2,1.5,f,{tint:tealPanes,slab:teal,open:.05});g.panels(0,H-f,W,f,1.2,.5,'#a49f92');return}
  g.bays(W-1.6,4.6,(x,u)=>{for(let j=0;j<5;j++)g.win(.8+x+u*.15,j*f+1.05,u*.7,1.55,{n:3,frame:'#d9dedb',tint:'#4b8a86',sill:false})})
 },
 // 4 AI bio: teal front over a tiled service storey; weathered concrete to the
 // hill road and at the south end, where only small windows break the wall.
 (g,W,H,side)=>{
  const f=H/7
  if(side===0){
   const base=f*1.45
   g.panels(0,0,W,H,1.5,.75,'#d5d0c5')
   g.curtain(.8,.6,W-1.5,H-base-.6,1.3,f,{tint:tealPanes,slab:teal,rows:3,open:.07})
   for(const x of [.14,.33,.52]){
    g.rect(W*x,H-2.5,1.9,2.5,'#a9adac',.5,.3,.3);g.rect(W*x+.93,H-2.5,.05,2.5,'#6f7574');g.rect(W*x-.3,H-3,2.5,.25,'#ecebe6',.6,0,1)
    g.rect(W*x+3.4,H-3.1,2.2,.8,'#80827f',.6,.3,.2);for(let j=0;j<5;j++)g.rect(W*x+3.4,H-3.05+j*.16,2.2,.06,'#c9cac5',.5,.3,1)
   }
   return
  }
  if(side===1){g.panels(0,0,W,H,2,1.2,'#c5c3bc');g.curtain(.4,.5,W-.8,H-1,1.4,f,{tint:tealPanes,slab:teal});return}
  g.rect(0,0,W,H,'#a19f99',.94)
  for(let k=0;k<W*1.3;k++)g.tint(g.random()*W,g.random()*H*.6,.12+g.random()*.5,1.5+g.random()*5,g.random()<.6?'#3f3e3a12':'#ffffff10')
  if(side===3){
   for(let x=3.6;x<W;x+=3.6)g.rect(x,0,.05,H,'#85837d',.95,0,.3)
   for(const [x,j] of [[.2,1],[.55,1],[.72,2],[.2,3],[.55,3],[.36,4],[.72,4],[.2,5]])g.win(W*x,j*f+.9,1.25,1.7,{n:1,frame:'#d3d8d5',tint:'#3f7f77'})
   return
  }
  for(let j=0;j<7;j++){g.rect(0,j*f+f*.72,W,.6,'#8d8b86',.95,0,.42)}
  g.bays(W-1.4,4.2,(x,u,i)=>{if(i%6!==5)for(let j=0;j<7;j++)g.win(.7+x+u*.16,j*f+.75,u*.62,1.55,{n:2,rail:.3,frame:'#e4e8e5',tint:'#4a746d'})})
 },
 // 5 Yongoreum: silver panels and paired dark windows, barred at street level.
 // 1 is the open stair block against the AI building, 2 the long south arm.
 (g,W,H,side,wing)=>{
  const f=H/5
  if(wing===1){
   const n=Math.round(H/3.6),v=H/n;g.rect(0,0,W,H,'#aaa8a2',.93)
   for(let j=0;j<n;j++){g.rect(W*.1,j*v+.35,W*.8,v-1.45,'#3d4443',.8,0,.05);g.rect(W*.1,(j+1)*v-1.75,W*.8,.07,'#c9ccca',.4,.5,1);g.rect(W*.1,(j+1)*v-1.15,W*.8,.95,'#bdbbb4',.9,0,.8);g.tint(W*.1,j*v+.35,W*.8,.5,'#00000055')}
   return
  }
  if(side===2||!wing&&side===3){
   g.rect(0,0,W,H,'#aaa9a4',.93)
   for(let j=0;j<5;j++)g.rect(0,j*f+.2,W,.5,'#bcbab3',.9,0,.6)
   g.bays(W-1,4.6,(x,u)=>{for(let j=0;j<5;j++)g.win(.5+x+u*.2,j*f+1.2,u*.52,1.5,{n:2,tint:'#3f7a72'})});return
  }
  g.panels(0,0,W,H,1.85,1.25,'#c3cad0','#20283048',.45,.2)
  // The west half of the south arm is clad in beige rather than blue-grey.
  if(wing===2&&side===0)g.panels(0,0,W*.5,H,1.85,1.25,'#c4bcae','#20283040',.6,.05)
  g.bays(W-1.2,5.2,(x,u)=>{
   for(let j=0;j<5;j++)for(const k of [0,1]){
    const a=.6+x+u*(.13+k*.38),low=j===4
    g.rect(a-.12,j*f+.8,u*.31+.24,2.05,'#7f888d',.6,.15,.2)
    g.win(a,j*f+.95,u*.31,1.75,{n:2,frame:'#d3d8da',tint:'#33474d',sill:false})
    if(low)for(let b=0;b<9;b++)g.rect(a+b*u*.31/8-.02,j*f+.85,.045,1.95,'#dfe2e1',.4,.4,1)
   }
  })
  if(!wing&&side===0)g.curtain(W*.5,0,W*.5,H,1.25,f,{tint:tealPanes,slab:teal,open:.04})
  g.rect(0,.1,W,.35,'#dce1e3',.45,.2,1)
 },
 // 6 ROTC: white painted concrete, few wide windows.
 (g,W,H,side)=>{
  g.panels(0,0,W,H,6.2,H/2,'#dcdbd3','#0000001f',.9)
  for(let k=0;k<26;k++)g.tint(g.random()*W,0,.12+g.random()*.5,H*(.15+g.random()*.45),'#4a4a4012')
  for(let j=0;j<2;j++)g.bays(W-3,9.5,(x,u,i)=>{if((i+j+side)%3!==2)g.win(1.5+x+u*.22,j*H/2+1.2,u*.52,1.6,{n:4,frame:'#a9b2b0',tint:'#3a5553'})})
  g.rect(0,0,W,.28,'#f0efe9',.8,0,.9)
 },
 // 7 Humanities: white frame grid over pale blue-grey; long two-tone annexe.
 (g,W,H,side,wing)=>{
  const f=H/4
  if(!wing){
   g.rect(0,0,W,H,'#bcc0c5',.85,0,.35)
   g.bays(W,3.45,(x,u)=>{
    for(let j=0;j<4;j++)g.win(x+u*.23,j*f+.95,u*.54,2,{n:2,rail:.32,frame:'#e8ebec',tint:'#35464d',sill:false})
    g.rect(x-.24,0,.48,H,'#e3e5e6',.8,0,.9)
   })
   for(let j=0;j<=4;j++)g.rect(0,Math.min(H-.35,Math.max(0,j*f-.17)),W,.35,'#e3e5e6',.8,0,.85)
   return
  }
  g.rect(0,0,W,H,'#e4e3de',.88);g.rect(0,f*1.18,W,f*1.55,'#7b777c',.9,0,.45)
  g.rect(0,f*1.05,W,.4,'#f1f0eb',.85,0,.9);g.rect(0,f*2.7,W,.4,'#f1f0eb',.85,0,.9)
  g.bays(W-1,2.5,(x,u,i)=>{
   for(let j=0;j<4;j++)g.win(.5+x+u*.28,j*f+(j===3?1.45:.95),u*.44,j===3?1.1:2,{n:1,frame:'#c9cccb',tint:'#2f4047',sill:false})
  })
 },
 // 8 Gymnasium: grey stone with tall green glazing; brick side halls.
 (g,W,H,side,wing)=>{
  if(!wing){
   g.panels(0,0,W,H,1.3,.85,'#c2c1bb')
   g.bays(W-2,6.2,(x,u)=>g.win(1+x+.5,1.5,u-1,1.45,{n:4,tint:'#46615f',sill:false}))
   g.rect(0,4.6,W,.5,'#d4d3cd',.85,0,.85)
   g.bays(W-2,side===2?3.9:5.1,(x,u,i)=>{
    const a=1+x+.55,v=u-1.1
    if(side===2?[5,7,9].includes(i):i%3===1){g.rect(a,6,v,H-7,'#6f8884',.35,.2,.2);for(let p=0;p<v/.32;p++)for(let q=0;q<(H*.42)/.32;q++)g.tint(a+p*.32+.02,6+q*.32+.02,.27,.27,g.random()<.5?'#b8cfca66':'#d9e6e255')}
    else g.curtain(a,5.8,v,H-6.8,1.35,3.1,{tint:['#4f6d6a','#5c7a76','#456360'],slab:'#3d5855',mullion:'#cdd3d0',rows:2})
   })
   return
  }
  g.brick(0,0,W,H)
  const low=H<12
  g.rect(0,H*.27,W,H*.36,'#dddcd4',.85,0,.6)
  g.bays(W,4.4,(x,u)=>{
   g.win(x+.55,H*.31,u-1.1,H*.25,{n:3,frame:'#eef0ee',tint:'#3d5a5c',sill:false})
   g.win(x+.75,H-1.7,u-1.5,1,{n:3,frame:'#e0e2df',tint:'#30444a',sill:false})
  })
  g.rect(0,0,W,.3,'#b9b3a8',.85,0,.9)
 },
 // 9 Library: white block with ribbon windows, grey tower with staggered slots.
 (g,W,H,side,wing)=>{
  const f=H/5
  if(wing===2){
   // Three storeys of slots between projecting sills, carried over the arcade.
   const v=H/3;g.rect(0,0,W,H,'#e4e4df',.9)
   if(side===3)return
   for(let j=0;j<3;j++){
    if(side===1){g.rect(.5,j*v+.7,W-1,2.35,'#8a8b86',.8,0,.2);g.bays(W-1.2,1.25,(x,u)=>g.win(.6+x+.12,j*v+.75,u-.34,2.25,{n:1,rail:.42,frame:'#5a5650',tint:'#46565a',sill:false,reveal:'#00000000'}))}
    else g.bays(W-1.4,2.8,(x,u)=>g.win(.7+x+.5,j*v+.9,u-1,1.7,{n:2,frame:'#a4aaa8',tint:'#3f4f53'}))
    g.rect(0,j*v+3.2,W,.3,'#f0f0ec',.85,0,1)
   }
   return
  }
  if(wing===3){
   // Four round windows down a white wall beside the curved glass corner.
   g.rect(0,0,W,H,'#e9e9e4',.9)
   if(side===1)for(let j=0;j<4;j++){const y=2.3+j*3.9;g.disc(W*.72,y,1.12,'#4e5654',.6,.2,.2);g.disc(W*.72,y,1,'#6d7f80',.09,.55,.1)}
   if(side===2)g.curtain(.4,.8,W*.45,H-3,1.3,f,{tint:['#4c6064','#5a7074'],slab:'#3c4c50',mullion:'#6a7678'})
   return
  }
  if(wing===4){
   g.rect(0,0,W,H,'#e7e7e2',.9)
   if(side===0)for(let j=0;j<3;j++)g.win(W*.62,2.4+j*4.2,.9,2.4,{n:1,frame:'#8f9694',tint:'#3a4a4d',sill:false})
   return
  }
  if(wing){
   const top=f*1.05,base=f*.95
   if(side===2){g.curtain(0,0,W,H,1.3,f,{tint:tealPanes,slab:teal});return}
   g.panels(0,0,W,H,1.55,f*.92,'#bfc1c2','#00000030',.6,.1)
   g.curtain(.2,.3,W-.4,top-.4,1.1,top-.4,{tint:tealPanes,slab:teal,open:.12})
   for(let r=0;r<4;r++){
    const y=top+r*(H-top-base)/4,v=(H-top-base)/4
    g.bays(W-1,1.55,(x,u,i)=>{if((i*5+r*3)%7<4)g.win(.5+x+u*.28,y+.4,u*.46,v-.8,{n:1,frame:'#8fa3a2',tint:'#3f8482',sill:false,blind:.1})})
    g.rect(0,y-.08,W,.18,'#d9dbdb',.6,.1,.85)
   }
   g.rect(0,H-base-.35,W,.45,'#cfd1cf',.7,0,.95)
   g.curtain(.4,H-base+.1,W-.8,base-.2,2.2,base-.2,{tint:['#3c5a58','#48716c'],slab:'#3a5452',rows:2,open:0})
   return
  }
  g.rect(0,0,W,H,'#e6e6e1',.9)
  for(let k=0;k<30;k++)g.tint(g.random()*W,g.random()*H*.4,.1+g.random()*.4,2+g.random()*4,'#45453c0d')
  if(side===2){
   for(let j=0;j<3;j++){const x=W*.42,y=2.6+j*4.6;g.disc(x,y,1.42,'#4e5654',.6,.2,.2);g.disc(x,y,1.3,'#6d7f80',.09,.55,.1)}
   g.curtain(W*.72,1,W*.2,H-3.5,1.3,f,{tint:['#4c6064','#5a7074'],slab:'#3c4c50',mullion:'#6a7678'});return
  }
  if(side===1){
   for(let j=0;j<3;j++){
    const y=.9+j*f*1.18
    g.rect(.6,y,W-1.2,2.5,'#8a8b86',.8,0,.2)
    g.bays(W-1.4,1.25,(x,u)=>g.win(.7+x+.12,y+.05,u-.34,2.4,{n:1,rail:.42,frame:'#5a5650',tint:'#46565a',sill:false,reveal:'#00000000'}))
   }
   g.rect(0,H-f*1.05,W,f*1.05,'#4a463f',.8,0,.1)
   g.bays(W,5.2,(x,u)=>{g.curtain(x+.7,H-f*.92,u-1.4,f*.72,1.25,f*.72,{tint:['#262b2b','#32393a'],slab:'#222726',mullion:'#5b5145',rows:3,open:0});g.panels(x-.45,H-f*1.05,.9,f*1.05,.9,1.2,'#cfc5b8')})
   g.rect(0,H-f*1.12,W,.3,'#f0f0ec',.85,0,1);return
  }
  for(let j=0;j<4;j++)g.win(W*.32,1+j*f,W*.6,1.45,{n:8,frame:'#a4aaa8',tint:'#3f4f53'})
  g.bays(W*.58,4.4,(x,u)=>g.win(W*.33+x+.4,H-2.9,u-.8,2.2,{n:3,frame:'#6b655c',tint:'#2f393a',sill:false}))
 },
 // 10 Dormitory: white with a pale blue plinth, paired windows and cooler units.
 (g,W,H,side,wing)=>{
  const f=H/5
  g.rect(0,0,W,H,'#e8e8e3',.9);g.rect(0,H-f*2,W,f*2,'#c4d0d8',.88)
  g.rect(0,H-f*2-.12,W,.24,'#f2f2ee',.85,0,.8)
  const front=!wing&&side===1
  if(front)g.rect(W*.12,0,W*.76,f*.95,'#c9bcb0',.88,0,.6)
  g.bays(W-1,3.7,(x,u,i,n)=>{
   for(let j=0;j<5;j++){
    if(front&&Math.abs(x+u/2-(W-1)/2)<3.6&&j>0){
     if(j<4&&x<(W-1)/2&&x+u>(W-1)/2)for(let p=-3;p<=3;p++)g.win(W/2+p*.92-.27,j*f+1.05,.54,1.1,{n:1,frame:'#f4f5f3',tint:'#42565c',sill:false})
     continue
    }
    const a=.5+x+u*.24
    g.win(a,j*f+1.05,u*.52,1.5,{n:2,frame:'#f4f5f3',tint:'#3f535a'})
    if((i*3+j)%4!==3){g.rect(a+u*.08,j*f+2.85,.82,.58,'#c3c6c2',.7,.1,1);g.disc(a+u*.08+.36,j*f+3.14,.22,'#6b706e',.8,.1,.6)}
   }
  })
 },
 // 11 Inseong: white bands to the south, taupe grid on the other elevations.
 (g,W,H,side,wing)=>{
  const f=H/3
  function run(x0,w,white){
   g.rect(x0,0,w,H,white?'#e3e1da':'#a69c93',.92)
   if(white)g.rect(x0,f*.98,w,f*.98,'#cfccc4',.92)
   const n=Math.max(1,Math.round(w/3.9)),u=w/n
   for(let i=0;i<n;i++){
    for(let j=0;j<3;j++)g.win(x0+i*u+u*.24,j*f+1.05,u*.52,1.6,{n:2,frame:white?'#cdd2d0':'#6d7674',tint:'#33494c'})
    if(!white)g.rect(x0+i*u-.22,0,.44,H,'#c0b8ae',.9,0,.8)
   }
   for(let j=0;j<=3;j++)g.rect(x0,Math.min(H-.5,Math.max(0,j*f-.25)),w,.5,white?'#efede7':'#c0b8ae',.9,0,.85)
  }
  // One-storey cafeteria wing: glazed front between pale piers. Its lower part
  // stands below the car park.
  if(wing===2){
   g.rect(0,0,W,H,'#b9b5aa',.92);const n=Math.round(W/4.6),u=W/n
   for(let i=0;i<n;i++)g.win(i*u+.3,.95,u-.6,2.3,{n:4,frame:'#4d5556',tint:'#26363b',sill:false})
   g.rect(0,0,W,.8,'#b7c0c3',.8);return
  }
  // The north gable is bare concrete; walls around the forecourt are white.
  if(wing===1&&side===2){g.panels(0,0,W,H,5,H/3,'#a8a39a','#00000014',.93);return}
  run(0,W,side===0||wing===3&&side===1)
 }
]
function elevationPanel(i,w,h,side,wing){
 const W=w*10,H=h*10,key=[i,W.toFixed(1),H.toFixed(1),side,wing].join('/')
 if(!elevationMaps.has(key))elevationMaps.set(key,facadeMaterial(W,H,(g,W,H)=>facadeStyle[i](g,W,H,side,wing),i*31+side*7+wing))
 const face=new T.Mesh(new T.PlaneGeometry(w,h),elevationMaps.get(key))
 face.position.set(0,h/2+.09,.006);face.receiveShadow=true
 return face
}
// Freestanding shapes that a flat elevation cannot carry. Coordinates follow
// the wall: x along it, y up from the ground floor, z outwards.
function buildLandmarks(){
 const face=(i,wing,side)=>facadeRoots[i][wing][side],height=i=>floors[i]*(i===8?.66:.375)
 const metal=(color,rough=.4,metalness=.35)=>new T.MeshStandardMaterial({color,roughness:rough,metalness,side:T.DoubleSide})
 const pale=metal(0xe6e8e6,.5,.1),silver=metal(0xc4c9cc),render=metal(0xdedad0,.9,0),stoneLight=metal(0xc9c6be,.85,0)
 const add=(root,i,x,y,z,w,h,d,mat,geo)=>{
  const o=block(root,x,y,z,w,h,d,mat,geo);o.userData.id=i;targets.push(o);return o
 }
 const curtain=(W,H,dx,fh,o={})=>facadeMaterial(W,H,g=>g.curtain(0,0,W,H,dx,fh,{tint:tealPanes,slab:teal,...o}),W)
 // Flat outline extruded along the wall, used for eaves and shells.
 const extrude=(points,depth)=>new T.ExtrudeGeometry(new T.Shape(points.map(p=>new T.Vector2(...p))),{depth,bevelEnabled:false})
 function solid(root,x,z,w,d){
  // Keep walkers and planting out of the new volumes.
  root.updateWorldMatrix(true,false)
  const p=root.localToWorld(new T.Vector3(x,0,z)),a=root.rotation.y
  walls.push({visible:true,position:p,rotation:{y:a},scale:{x:w,z:d}})
  extraFootprints.push([p.x,p.z,w/2,d/2,a])
 }
 {// Dormitory: gabled stair towers over the courtyard and blue banded drums.
  const t=height(10)
  for(const k of [0,1]){
   const root=face(10,k+1,1),band=facadeMaterial(12.6,t*10,(g,W,H)=>{
    g.rect(0,0,W,H,'#dfe5e8',.7)
    for(let j=0;j<5;j++){g.rect(0,j*H/5+.4,W,1.1,'#7f9dbd',.5,.1,.7);g.curtain(0,j*H/5+1.5,W,1.7,1.1,1.7,{tint:['#3f5c6c','#4b6b7b'],slab:'#3d5866',rows:1,open:0})}
   },3)
   add(root,10,0,.09+t/2,0,1,t,1,band,new T.CylinderGeometry(.4,.4,1,36,1,true,-Math.PI/2,Math.PI))
   add(root,10,0,t+.11,0,1,.05,1,pale,new T.CylinderGeometry(.44,.44,1,36))
  }
  const root=face(10,0,1),gable=extrude([[-.26,0],[.26,0],[.26,.14],[0,.3],[-.26,.14]],.5)
  const roof=extrude([[-.33,.115],[0,.32],[.33,.115],[.33,.15],[0,.36],[-.33,.15]],.6),green=metal(0x356e63,.6,.1)
  for(const k of [-1,1]){add(root,10,k*2.05,t+.12,-.35,1,1,1,pale,gable);add(root,10,k*2.05,t+.12,-.4,1,1,1,green,roof)}
 }
 {// Library: curved canopy on the grey annex; the rest is in library.js.
  const west=face(9,1,3),eave=[],back=[]
  for(let j=0;j<=16;j++){const u=j/16-.5;eave.push([u*4.35,.1+.13*Math.cos(u*3)]);back.unshift([u*4.35,.06+.13*Math.cos(u*3)])}
  add(west,9,0,wingTop(9,1)+.06,-1.52,1,1,1,silver,extrude([...eave,...back],1.75))
 }
 {// Gymnasium: brackets on the brick halls, sloping glazed bay by the stairs.
  for(const k of [1,2,3])for(let side=0;side<4;side++){
   const root=face(8,k,side),{u,v,t}=root.userData,w=side%2?v:u,n=Math.max(1,Math.round(w/.44))
   for(let j=0;j<=n;j++){block(root,w*(j/n-.5),.09+t*.47,.03,.045,t*.86,.06,stoneLight);block(root,w*(j/n-.5),.09+t*.9,.055,.09,.13,.11,pale)}
  }
  const root=face(8,0,2),bay=extrude([[0,0],[.42,0],[.42,.22],[0,.5]],1.06).rotateY(-Math.PI/2)
  add(root,8,-1.56,.72,0,1,1,1,metal(0xbdbcb6,.8,0),bay)
  const slope=add(root,8,-2.09,1.13,.225,1.06,1,1,curtain(15,5,1.2,5,{rows:2,tint:['#8fb0ac','#a5c2bd'],slab:'#8aa9a5'}),new T.PlaneGeometry(1,.51));slope.rotation.x=-.98
 }
 {// Culture and arts: rounded glass front of the north arm and its corner drum.
  // Drawn in the joining block's frame: x along the arms, z to the south west.
  const root=new T.Group(),t=height(3),base=facadeRoots[3][0][0]
  root.position.copy(base.position);root.rotation.y=base.rotation.y;root.translateZ(-base.userData.v/2);scene.add(root)
  const x0=-3.42,x1=-2.17,z0=-3,z1=-.88,R=1.12,line=[[x0,z1],[x0,z0+R]]
  for(let j=1;j<=20;j++){const q=j/20*Math.PI/2;line.push([x0+R-R*Math.cos(q),z0+R-R*Math.sin(q)])}
  line.push([x1,z0])
  function ribbon(y0,y1,out,draw){
   const p=[],uv=[],index=[];let L=0;const at=line.map(([x,z],j)=>L+=j?Math.hypot(x-line[j-1][0],z-line[j-1][1]):0)
   line.forEach(([x,z],j)=>{
    const [a,b]=line[Math.max(0,j-1)],[c,d]=line[Math.min(line.length-1,j+1)],l=Math.hypot(c-a,d-b)
    const nx=(d-b)/l*out,nz=-(c-a)/l*out
    p.push(x+nx,y0,z+nz,x+nx,y1,z+nz);uv.push(at[j]/L,0,at[j]/L,1)
    if(j){const k=j*2;index.push(k-2,k-1,k,k-1,k+1,k)}
   })
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals()
   add(root,3,0,0,0,1,1,1,facadeMaterial(L*10,(y1-y0)*10,draw,Math.round(y1*50)),geo)
  }
  const low=.33,crown=.3
  ribbon(-.6,low,.03,(g,W,H)=>g.panels(0,0,W,H,.9,.42,'#a49d90','#00000055',.95))
  ribbon(low,.09+t-crown,0,(g,W,H)=>g.curtain(0,0,W,H,1.5,3.6,{tint:['#3f8fa3','#4b9db0','#3a8397','#58aab8'],slab:'#3b7d8d',open:.05}))
  ribbon(.09+t-crown,.09+t+.06,.03,(g,W,H)=>g.panels(0,0,W,H,1.4,1.2,'#c5c3bb'))
  const plan=new T.Shape([...line,[x1,z1]].map(([x,z])=>new T.Vector2(x,-z)))
  const top=add(root,3,0,.09+t+.02,0,1,1,1,metal(0x586a62,.95,0),new T.ShapeGeometry(plan));top.rotation.x=-Math.PI/2
  // Side wall to the court, continuing the arm behind it.
  add(root,3,(x0+x1)/2,.09+t/2,z1-.01,x1-x0,t,.02,facadeMaterial((x1-x0)*10,t*10,(g,W,H)=>{g.panels(0,0,W,H,1.7,1.15,'#d3cfc5');for(let j=0;j<4;j++)g.curtain(.5,j*H/5+1.05,W-.8,1.75,1.45,1.75,{tint:tealPanes,slab:teal,rows:1});g.curtain(.4,H*4/5+.3,W-.8,H/5-.4,1.9,3,{tint:['#304747','#3b5655'],slab:'#2b3f3f',rows:2,open:0})},33))
  solid(root,(x0+x1)/2,-1.8,x1-x0,1.85);solid(root,-2.55,-2.6,.8,.8)
  const drum=facadeMaterial(20,t*10+2,(g,W,H)=>{
   g.panels(0,0,W,H,1.1,1.1,'#c3c1b8');g.curtain(0,5.6,W,H-9,1.3,3.6,{tint:['#3f8fa3','#4b9db0','#3a8397'],slab:'#3b7d8d'})
   g.disc(W*.7,2.9,1.15,'#6a6d69',.5,.2,.2);g.disc(W*.7,2.9,1,'#33474a',.1,.5,.1)
  },8)
  add(root,3,-3.62,.09+t/2+.08,-1.12,1,t+.2,1,drum,new T.CylinderGeometry(.32,.32,1,40));solid(root,-3.65,-1.12,.6,.6)
  // White columns and beams of the arcade along the south arm.
  for(let j=0;j<=9;j++){
   const x=-4.9+j*.47
   add(root,3,x,.09+.24,.62,.06,.48,.06,pale)
   add(root,3,x,.09+.48,.76,.06,.06,.34,pale)
  }
  add(root,3,-2.78,.09+.5,.62,4.3,.07,.07,pale)
 }
 {// Administration: overhanging eave on tall square columns across the front.
  const t=height(0),root=face(0,0,1),w=root.userData.v
  add(root,0,0,t+.02,.27,w+.14,.17,.66,render)
  for(let j=0;j<w/.14;j++){const x=-w/2+.07+j*.14;block(root,x,t-.085,.3,.03,.05,.55,render)}
  for(let j=0;j<=12;j++){const x=w*(j/12-.5);if(Math.abs(x)>.82)add(root,0,x,.09+t/2,.47,.085,t,.1,render)}
 }
 {// Sports science: rounded white frame at the south end and a roof penthouse.
  const t=height(2),root=face(2,0,1),w=root.userData.v,frame=[]
  const outer=[[-w/2-.05,.42],[-w/2-.2,t-.25],[-w/2-.12,t+.06],[-w/2+.12,t+.17],[w*.22,t+.17],[w*.22,t+.09],[-w/2+.16,t+.09],[-w/2+.02,t],[-w/2-.05,t-.25],[-w/2+.1,.42]]
  add(root,2,0,.09,-.02,1,1,1,pale,extrude(outer,.34))
  add(root,2,.35,t+.33,-1.1,1.7,.5,1.1,silver)
 }
 {// Yongoreum: flat metal eave above the glazed corner.
  const root=face(5,0,1);add(root,5,offsets[5],height(5)+.2,.02,1.75,.045,.75,silver)
  const block=face(5,1,0),d=block.userData;solid(block,0,-d.v/2,d.u,d.v)
 }
 {// Martial arts: low curved silver hall in front of the west half.
  const root=face(1,0,0),hall=facadeMaterial(34,7.5,(g,W,H)=>{g.panels(0,0,W,H,1.5,1.25,'#c9cdd0','#30383e55',.42,.3);g.rect(0,.9,W,.16,'#e9ecec',.4,.3,1)},19)
  add(root,1,-1.62,.09+.28,.1,.92,.95,1.15,hall,new T.CylinderGeometry(1.1,1.1,1,48,1,false,-Math.PI/2,Math.PI))
  solid(root,-1.62,.55,1.85,1.25)
 }
 {// Martial arts: undulating eave over the glazed front, flat eave on the tower.
  const t=height(1),root=face(1,0,0),w=root.userData.u,a=[],b=[]
  for(let j=0;j<=48;j++){const u=j/48,x=(u-.5)*(w+.1),y=.16+.085*Math.sin(u*Math.PI*6-.6);a.push([x,y]);b.unshift([x,y-.035])}
  add(root,1,0,t+.06,-.5,1,1,1,silver,extrude([...a,...b],.86))
  for(let j=1;j<=4;j++)add(root,1,0,.09+t*(j/5)+.27,.075,w-.2,.018,.13,pale)
  const tower=face(1,1,0),d=tower.userData
  for(const k of [1,2]){const r=face(1,k,0),e=r.userData;add(r,1,0,.09+e.t+.2,-e.v/2,e.u+.35,.05,e.v+.35,silver)}
 }
 {// Inseong Hall: shop beside the corner entrance, south door, rounded north bay.
  const t=height(11),east=face(11,3,1),south=face(11,3,0),north=face(11,1,2)
  const store=paint(512,80,c=>{c.fillStyle='#116299';c.fillRect(0,0,512,80);c.font='bold 62px Arial';c.fillStyle='#ffffff';c.textAlign='center';c.fillText('GS25',256,63)})
  // Cafeteria wing: low white hipped roof and a blue awning along the glazing.
  {
   const wing=wings.filter(w=>w.i===11)[2],top=wing.t+.2,w=wing.u-.16,d=wing.v-.12,root=face(11,2,2)
   const v=[[-w/2,0,-d],[w/2,0,-d],[w/2,0,0],[-w/2,0,0],[-w/2+d/2,.26,-d/2],[w/2-d/2,.26,-d/2]],g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute([[3,2,5],[3,5,4],[2,1,5],[1,0,4],[1,4,5],[0,3,4]].flatMap(f=>f.flatMap(i=>v[i])),3));g.computeVertexNormals()
   add(root,11,0,top,-.06,1,1,1,metal(0xe9ebea,.55,.1),g)
   const awning=metal(0x4a7ba6,.85,0)
   for(const side of [2,3]){const r=face(11,2,side),o=add(r,11,0,wing.t-.02,.075,(side===2?wing.u:wing.v)+.12,.014,.17,awning);o.rotation.x=.35}
  }
  add(east,11,.05,.42,.03,.62,.085,.06,new T.MeshBasicMaterial({map:store}))
  add(east,11,.05,.23,.012,.56,.28,.03,entranceGlass).userData.entry=[11,'1층','lobby']
  add(south,11,0,.23,.09,.44,.29,.18,entranceGlass).userData.entry=[11,'1층','lobby']
  add(south,11,0,.4,.13,.56,.045,.3,bluePanel)
  add(south,11,0,.02,.16,.56,.14,.32,limestone)
  const bay=facadeMaterial(9.4,t*10,(g,W,H)=>{
   const f=H/3;g.rect(0,0,W,H,'#aaa59c',.92)
   for(let j=0;j<2;j++)g.win(.5,j*f+1,W-1,1.6,{n:6,frame:'#59615f',tint:'#2f4146'})
   g.win(W*.3,H-2.6,W*.4,2.5,{n:3,frame:'#59615f',tint:'#26383b',sill:false})
  },15)
  add(north,11,.38,.09+t/2,0,1,t,1,bay,new T.CylinderGeometry(.3,.3,1,28,1,false,-Math.PI/2,Math.PI))
  add(north,11,.38,.44,.26,.5,.04,.26,metal(0x4f7f7a,.5,.1))
  solid(north,.38,.15,.6,.3)
  // North entrance from the car park: glazed door under a small barrel canopy,
  // beside a stair bay with a window on each upper storey.
  const door=-.22,green=metal(0x3f7f6c,.45,.15)
  add(north,11,door,.09+t/2,.06,.62,t,.12,metal(0xa39e95,.92,0))
  for(const y of [.62,.95])add(north,11,door,y,.125,.34,.2,.012,windowMat)
  add(north,11,door,.09+.145,.125,.32,.29,.014,entranceGlass).userData.entry=[11,'1층','lobby']
  for(const k of [-.162,0,.162])block(north,door+k,.09+.145,.134,.01,.29,.01,silver)
  const hood=add(north,11,door,.4,.26,1,1,.3,green,new T.CylinderGeometry(.23,.23,1,20,1,true,-Math.PI/2,Math.PI));hood.scale.set(1,.3,.45);hood.rotation.x=-Math.PI/2
  for(const k of [-.21,.21])block(north,door+k,.24,.44,.012,.34,.012,silver)
  // Shallow landing with a side ramp and handrail; accessible parking sign.
  add(north,11,door,.045,.3,.5,.07,.34,limestone)
  block(north,door-.36,.16,.44,.2,.008,.008,silver);for(const k of [-.45,-.27])block(north,door+k,.11,.44,.008,.11,.008,silver)
  for(const k of [-.62,-.55])block(north,k,.14,.05,.05,.1,.05,metal(0xd9b21f,.6,.1))
  block(north,door+.3,.3,.14,.07,.07,.008,metal(0x1f5fae,.5,.1))
 }
 {// AI bio: glazed north end set between red blades that rise past the roof.
  const t=height(4),root=face(4,0,2),v=root.userData.v,u=root.userData.u
  // x runs south west along the rear wall here, z outwards to the hill road.
  const glass=curtain(9,t*10-2,1.3,3.75,{open:.03})
  add(root,4,-u/2-.31,.09+(t-.2)/2,-.47,.62,t-.2,.86,glass)
  solid(root,-u/2-.31,-.47,.62,.86)
  add(root,4,-u/2-.72,.09+(t+.3)/2,-.2,.09,t+.9,.42,redFin)
  add(root,4,-u/2-.02,.09+(t+.3)/2,.1,.09,t+.9,.24,redFin)
  add(root,4,-1.88,t+.5,.05,2.36,.1,.12,redFin)
  for(const x of [-.75,-1.4])add(root,4,x,t+.29,.05,.08,.4,.1,redFin)
  // Fifth-floor door on the hill road: a plain slab canopy over one glazed door.
  const x=-.68,p=root.localToWorld(new T.Vector3(x,0,.1)),y=streetHeightAtEntry(p)-root.position.y+.012
  add(root,4,x,y+.14,.008,.26,.3,.016,silver)
  for(const k of [-1,1])add(root,4,x+k*.057,y+.115,.018,.1,.22,.008,entranceGlass)
  add(root,4,x,y+.255,.018,.22,.045,.008,entranceGlass)
  for(const k of [-1,1])block(root,x+k*.014,y+.11,.026,.005,.07,.006,silver)
  add(root,4,x-.06,y+.325,.1,.46,.05,.22,pale)
  add(root,4,x+.2,y+.15,.06,.04,.3,.12,render)
  block(root,x,y-.05,.12,.42,.1,.26,stoneLight)
  sideDoors.push({id:4,floor:'5층',door:root.localToWorld(new T.Vector3(x,y+.24,0)),normal:new T.Vector3(Math.sin(root.rotation.y),0,Math.cos(root.rotation.y)),name:'AI바이오융합대학 5층'})
  // Steel shutter panel further along the wall.
  add(root,4,x-.75,y+.13,.008,.5,.26,.012,metal(0x8f9596,.55,.3))
 }
}
const wingTop=(i,n)=>facadeRoots[i][n][0].userData.t+.09
const viewSpots={}
