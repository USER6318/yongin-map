const T=THREE,$=s=>document.querySelector(s),main=$('main'),scene=new T.Scene(),camera=new T.OrthographicCamera(-30,30,30,-30,.1,300)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true}),canvas=renderer.domElement
main.append(canvas)
const bufferSize=new T.Vector2()
function sizeCanvas(w,h){
 renderer.getSize(bufferSize)
 if(bufferSize.x===w&&bufferSize.y===h)return false
 // Bound the enlarged map buffer on high-density screens.
 const ratio=Math.min(devicePixelRatio,2,Math.sqrt(6000000/(w*h)),renderer.capabilities.maxTextureSize/Math.max(w,h))
 renderer.setDrawingBufferSize(w,h,ratio)
 canvas.style.width=w+'px';canvas.style.height=h+'px'
 return true
}
renderer.shadowMap.enabled=true
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const sun=new T.DirectionalLight(0xfff4df,2.15)
sun.position.set(-30,55,20)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45})
sun.shadow.mapSize.set(2048,2048)
sun.shadow.bias=-.00025
scene.add(sun,new T.HemisphereLight(0xfaffff,0xcadacd,1.85))
// Nothing is drawn until post.js sets this. Earlier frames would compile every
// shader again each time a light or material is added.
let present=()=>{}
const cube=new T.BoxGeometry(),leaf=new T.IcosahedronGeometry(1,0),materials={},targets=[]
function box(x,y,z,w,h,d,color,id,geo=cube){
 const obj=new T.Mesh(geo,materials[color]??=new T.MeshStandardMaterial({color,flatShading:true}))
 obj.position.set(x,y+h/2,z);obj.scale.set(w,h,d)
 obj.receiveShadow=true;obj.castShadow=h>.25;scene.add(obj)
 if(id!=null){obj.userData.id=id;targets.push(obj)}
 return obj
}

