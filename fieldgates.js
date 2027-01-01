// The two ways into the stadium from the ring road, from Roadview (2025-07):
// crosswalks, stone bollards, the container store and the seats under the pines.
// Heights follow the road and ground; sizes are estimates.
{
 const lit=flatMat(0xe9e7df,.6),yellowTile=flatMat(0xc9a02c,.8),pale=flatMat(0xcdc6b8,.9),dark=flatMat(0x26292b,.6),slats=flatMat(0x7a5638,.85)
 const cone=new T.CylinderGeometry(.62,1,1,4);cone.rotateY(Math.PI/4)
 // Bars across the opening from a to b, each lying along the way in.
 const zebra=(a,b,length=.3)=>{
  const p=xy(a),q=xy(b),d=q.clone().sub(p),n=Math.round(d.length()/.095);d.normalize()
  const s=new T.Vector3(-d.z,0,d.x).multiplyScalar(length/2)
  for(let j=0;j<=n;j++){const c=p.clone().lerp(q,j/n);strip([pix(c.clone().sub(s)),pix(c.clone().add(s))],.047,markings,.008,false)}
 }
 // Tactile paving laid on the footway beside a crosswalk.
 const tactile=(px,pz,turn,w,d)=>{
  const g=new T.PlaneGeometry(w,d,6,6);g.rotateX(-Math.PI/2);g.rotateY(turn);const p=g.attributes.position,[x,z]=project([px,pz])
  for(let j=0;j<p.count;j++){const a=p.getX(j)+x,b=p.getZ(j)+z;p.setXYZ(j,a,floorAt(a,b)+.004,b)}
  g.computeVertexNormals();const m=new T.Mesh(g,yellowTile);m.receiveShadow=true;scene.add(m)
 }
 const at=(px,pz,turn=0)=>{const [x,z]=project([px,pz]);return site(px,pz,turn,ground(x,z))}
 const bin=(px,pz,h=.085)=>{const g=site(px,pz,0,floorAt(...project([px,pz])));block(g,0,h/2,0,.022,h,.022,dark,cyl);obstruct(g,0,0,.05,.05)}
 // North-east, below the martial arts college.
 zebra([692.2,356.2],[698.6,359.5])
 tactile(703,363.4,-.48,.09,.2)
 for(let j=0;j<4;j++){
  const g=site(690.6+j*2.45,360.4+j*1.27,-.48);block(g,0,.034,0,.034,.07,.034,pale,cone);obstruct(g,0,0,.012,.012)
 }
 {
  // Blue store with a white roof and two outdoor units, on the grass by the track.
  const long=Math.hypot(8.1,6)/17,deep=Math.hypot(4.6,4.7)/17,turn=-Math.atan2(6,8.1),[x,z]=project([694.5,378.4])
  const c=[-1,0,1].flatMap(a=>[-1,0,1].map(b=>ground(x+a*long*.4,z+b*deep*.4))),base=Math.min(...c),lift=Math.max(...c)-base+.02
  const g=site(694.5,378.4,turn,base),blue=flatMat(0x2f6fa8,.55,.25),roof=flatMat(0xe6e8e8,.6),h=.26
  blue.map=paint(256,256,q=>{q.fillStyle='#fff';q.fillRect(0,0,256,256);q.fillStyle='#c9d2da';for(let j=0;j<32;j++)q.fillRect(j*8,0,3,256)})
  block(g,0,lift/2-.05,0,long+.02,lift+.1,deep+.02,pale)
  block(g,0,lift+h/2,0,long,h,deep,blue)
  block(g,0,lift+h+.008,0,long+.03,.018,deep+.03,roof)
  for(const s of [-1,1])block(g,s*.1,lift+h+.045,.02,.075,.06,.035,lit)
  block(g,-.1,lift+.1,-deep/2-.003,.09,.19,.006,roof);block(g,.12,lift+.15,-deep/2-.003,.1,.075,.006,dark)
  obstruct(g,0,0,long+.04,deep+.04)
 }
 bin(688.6,357.6);{const g=site(686.6,357.4,-.48);block(g,0,.06,0,.07,.13,.045,pale);obstruct(g,0,0,.08,.06)}
 {
  const random=lcg(44)
  for(const [px,pz,q] of [[683.5,363.6,.05],[681.8,365.6,.07],[684.6,366.4,.045],[686.3,362.2,.04]]){const [x,z]=project([px,pz]);boulder(x,ground(x,z),z,q,random)}
 }
 for(const [px,pz,r] of [[698.6,367,.1],[700.8,368,.09],[697.6,369.4,.09]])shrubAt(px,pz,r)
 // South, across from the gymnasium.
 zebra([703.8,703.4],[720.2,700])
 tactile(698.4,703.6,.2,.09,.16);tactile(724,697.8,.2,.09,.16)
 for(const [px,pz,turn] of [[693,696,.5],[685,693.6,.2],[676.5,692.4,.35]]){
  // Timber table with a bench on either side.
  const g=at(px,pz,turn);block(g,0,.074,0,.16,.008,.075,slats)
  for(const s of [-1,1]){block(g,0,.043,s*.078,.16,.007,.028,slats);block(g,s*.055,.037,0,.01,.074,.05,slats);block(g,s*.055,.036,0,.01,.007,.18,slats)}
  obstruct(g,0,0,.17,.18)
 }
 for(const [px,pz] of [[698.5,694],[689,691.5],[680.5,689.5],[727,691],[733,687]])gardenPine(px,pz,.46)
 for(const [px,pz,r] of [[700.6,696.4,.09],[699.4,698.4,.1],[697,698.4,.09],[689.5,697.4,.1],[681,695.6,.09]])shrubAt(px,pz,r)
 {let pz=701.4;while(pz>694&&laneGap(...project([728,pz]))<.09)pz-=.3;bin(728,pz)}
}
