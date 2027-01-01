// Aerial photo under the overhead map. Tiles are fetched live, never stored.
// The scale comes from fitting terrain.js to public elevation tiles; model (0,0)
// from matching eleven roofs and courts in the photo, within about 5 to 10 m.
const aerialOrigin={lng:127.16811,lat:37.227044,unit:17*.59066}
const aerialSource='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/'
const aerialMaxLevel=19
const requestedView=new URLSearchParams(location.search).get('view')
let aerial=!requestedView,aerialLoaded=0,aerialFailed=0,aerialLevel=0
const aerialBox=document.createElement('div'),aerialLayers=new Map()
aerialBox.id='aerial'
main.prepend(aerialBox)
const bayMarks=document.createElementNS('http://www.w3.org/2000/svg','svg')
bayMarks.id='bayMarks'
aerialBox.after(bayMarks)
const aerialCredit=document.createElement('a')
aerialCredit.id='aerialCredit';aerialCredit.target='_blank';aerialCredit.rel='noopener'
aerialCredit.href='https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9'
const aerialCreditText='Powered by Esri · Esri, Vantor, Earthstar Geographics, and the GIS User Community'
aerialCredit.textContent=aerialCreditText
main.append(aerialCredit)
const aerialX=(aerialOrigin.lng+180)/360
const aerialY=.5-Math.asinh(Math.tan(aerialOrigin.lat*Math.PI/180))/(2*Math.PI)
// Fraction of the Mercator world covered by one model unit.
const aerialUnit=aerialOrigin.unit/(40075016.686*Math.cos(aerialOrigin.lat*Math.PI/180))

// Offline or blocked: fall back to the model seen from above.
function aerialError(){
 aerialFailed++
 if(aerial&&!aerialLoaded&&aerialFailed>=4){
  aerial=false
  aerialCredit.textContent='위성사진을 불러오지 못해 모형 평면도를 표시합니다.'
  main.classList.add('noAerial')
  if(!walking)update()
 }
}
const aerialLevelAt=pixel=>T.MathUtils.clamp(Math.ceil(Math.log2(devicePixelRatio/(256*pixel))-.1),13,aerialMaxLevel)
let aerialBase=0,aerialAhead=[]
// Ask for the destination's tiles at take-off, so they are there on landing.
function preloadAerial({x,z,zoom}){
 const w=main.clientWidth,h=main.clientHeight,pixel=aerialUnit*Math.max(75/w,70/h)/zoom
 const level=aerialLevelAt(pixel),n=2**level
 const left=aerialX+x*aerialUnit-w/2*pixel,top=aerialY+z*aerialUnit-h/2*pixel
 aerialAhead=[]
 for(let i=Math.floor(left*n);i<=Math.floor((left+w*pixel)*n);i++)for(let j=Math.floor(top*n);j<=Math.floor((top+h*pixel)*n);j++){
  const img=new Image()
  img.src=aerialSource+level+'/'+j+'/'+i
  aerialAhead.push(img)
 }
}
function drawAerial(w,h,scale){
 const pixel=aerialUnit*scale
 let level=aerialLevelAt(pixel)
 const base=aerialLevelAt(aerialUnit*Math.max(75/w,70/h))
 // In flight only the overview and the destination are worth loading.
 if(flight&&level>base&&level<aerialMaxLevel&&level<aerialLevelAt(aerialUnit*Math.max(75/w,70/h)/flight.goal.zoom))level=base
 aerialBase=base
 const n=2**level,size=1/(n*pixel)
 const left=aerialX+cx*aerialUnit-w/2*pixel,top=aerialY+cz*aerialUnit-h/2*pixel
 let layer=aerialLayers.get(level)
 if(!layer){
  layer={el:document.createElement('div'),tiles:new Map()}
  aerialLayers.set(level,layer)
 }
 if(aerialBox.lastChild!==layer.el)aerialBox.append(layer.el)
 const wanted=new Set()
 for(let x=Math.floor(left*n);x<=Math.floor((left+w*pixel)*n);x++)for(let y=Math.floor(top*n);y<=Math.floor((top+h*pixel)*n);y++){
  const key=x+'/'+y
  wanted.add(key)
  if(layer.tiles.has(key))continue
  const img=new Image()
  img.alt='';img.draggable=false
  img.onload=()=>{aerialLoaded++;img.dataset.ready=1;clearAerial(level)}
  img.onerror=()=>{img.dataset.ready=0;aerialError();clearAerial(level)}
  layer.tiles.set(key,img)
  layer.el.append(img)
  img.src=aerialSource+level+'/'+y+'/'+x
 }
 layer.wanted=wanted
 for(const [z,l] of aerialLayers){
  const k=2**z,edge=1/(k*pixel)
  for(const [key,img] of l.tiles){
   const [x,y]=key.split('/')
   // Rounded edges leave no hairline between neighbours.
   const a=Math.round((x/k-left)/pixel),b=Math.round((y/k-top)/pixel)
   img.style.transform='translate('+a+'px,'+b+'px)'
   img.style.width=Math.round((x/k-left)/pixel+edge)-a+'px'
   img.style.height=Math.round((y/k-top)/pixel+edge)-b+'px'
  }
 }
 aerialLevel=level
 sharpenAerial(size/256,[cx,cz,w,h,scale].join())
 clearAerial(level)
 drawBays(w,h,scale)
}
// Level 19 is the last one Esri has here, so closer views only enlarge it. An
// unsharp mask brings the edges back; it runs once the map rests, to keep panning light.
document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="aerialSharp" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feGaussianBlur result="b"/><feComposite in="SourceGraphic" in2="b" operator="arithmetic" k2="2.1" k3="-1.1"/></filter></svg>')
let aerialView='',sharpTimer=0
function sharpenAerial(enlarged,key){
 if(key===aerialView)return
 aerialView=key
 clearTimeout(sharpTimer)
 aerialBox.style.filter=''
 if(enlarged<=1)return
 sharpTimer=setTimeout(()=>{
  $('#aerialSharp feGaussianBlur').setAttribute('stdDeviation',(.9*enlarged).toFixed(2))
  aerialBox.style.filter='url(#aerialSharp)'
 },160)
}
// Keep the previous level on screen until the new one is complete.
function clearAerial(level){
 const layer=aerialLayers.get(level)
 if(level!==aerialLevel||!layer)return
 for(const [key,img] of layer.tiles)if(!layer.wanted.has(key)&&layer.tiles.size>150){img.remove();layer.tiles.delete(key)}
 for(const key of layer.wanted)if(!layer.tiles.get(key)?.dataset.ready)return
 for(const [z,l] of aerialLayers)if(z!==level&&z!==aerialBase){l.el.remove();aerialLayers.delete(z)}
}
// The photo leans a few metres off the model, by a different amount in each car
// park. Shift in pixels (1.7 to a metre) that puts the outlines on the painted lines.
const photoShift={16:[3,1],23:[4,1.5],24:[5.5,0],30:[4.5,-1],31:[4.5,1],32:[4,1.5],33:[5.5,1],34:[6,0],35:[9,-1],36:[8,-1],48:[8,-1],51:[5,-1],52:[5,0],53:[4,1.5],54:[5,0],50:[7,-1],37:[8,0],38:[5,1],39:[4,1],40:[5.5,0],46:[6,0],47:[6.5,1],49:[6.5,1]}
function photoOffset(zone,z){
 // Car park 4 changes along its length.
 const k=T.MathUtils.clamp((z*17+620-275)/90,0,1),[a,b]=zone===15?[mix(5,1.2,k),k]:photoShift[zone]||[0,0]
 return [a/17,b/17]
}
// The parked car model seen from above, front to the left, in model units.
const carTop='<defs><g id="carTop"><rect x="-.232" y="-.1" width=".476" height=".214" rx=".045" fill="#0007"/>'+
 '<g fill="#17191b"><rect x="-.172" y="-.101" width=".07" height=".202" rx=".01"/><rect x=".105" y="-.101" width=".07" height=".202" rx=".01"/></g>'+
 '<path fill="currentColor" stroke="#0009" stroke-width=".005" d="M-.226-.055Q-.224-.08-.195-.087L-.12-.095H.12L.2-.09Q.226-.084.227-.055V.055Q.226.084.2.09L.12.095H-.12L-.195.087Q-.224.08-.226.055Z"/>'+
 '<path fill="currentColor" d="M-.088-.112h.026v.025h-.02zM-.088.112h.026v-.025h-.02z"/>'+
 '<path fill="#1b262d" stroke="#fff5" stroke-width=".004" d="M-.125-.076Q-.142 0-.125.076L-.05.066Q-.058 0-.05-.066ZM.16-.074Q.17 0 .16.074L.09.064Q.095 0 .09-.064ZM-.108-.083L-.046-.072H.084L.144-.082ZM-.108.083L-.046.072H.084L.144.082Z"/>'+
 '<path fill="#f4f7e8" d="M-.224-.076l.02-.007v.03h-.022zM-.224.076l.02.007v-.03h-.022z"/><path fill="#c22a2a" d="M.225-.076l-.016-.007v.03h.018zM.225.076l-.016.007v-.03h.018z"/></g></defs>'
// Bays of the chosen car park, since the photo cannot show live vacancies. They are
// drawn once in hundredths of a model unit; moving the map only changes the matrix.
let bayKey='',bayStale=true
function drawBays(w,h,scale){
 const zone=selected>=100?slots[selected-100].zone:selected
 // The car park being left stays in view until the flight ends.
 const zones=[flight?.leaving??-1,zone],key=zones+(typeof carLayers)
 if(bayStale||key!==bayKey){
  bayStale=false;bayKey=key
  bayMarks.innerHTML=carTop+'<g id="bayView">'+bayShapes(zones)+'</g>'
 }
 const k=1/(100*scale)
 $('#bayView').setAttribute('transform','matrix('+[k,0,0,k,w/2-cx/scale,h/2-cz/scale].join()+')')
}
function bayShapes(zones){
 let html='',cars='',signs=''
 const put=v=>(v*100).toFixed(2)
 slots.forEach((o,i)=>{
  if(!zones.includes(o.zone))return
  const p=o.pad,v=new T.Vector3(1,0,0).applyQuaternion(p.quaternion),l=Math.hypot(v.x,v.z),c=v.x/l,s=-v.z/l
  const [dx,dz]=photoOffset(o.zone,p.position.z)
  const corners=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([a,b])=>{
   const x=a*p.scale.x,z=b*p.scale.z
   return [p.position.x+dx+x*c+z*s,p.position.z+dz-x*s+z*c].map(put).join()
  })
  html+='<polygon class="'+(selected===100+i?'picked':o.free?o.access?'access':'free':'')+'" points="'+corners.join(' ')+'"/>'
  if(o.access)signs+='<text x="'+put(p.position.x+dx)+'" y="'+put(p.position.z+dz)+'" font-size="17">♿</text>'
  // The same car, colour and pose as in the 3D view.
  if(o.free||typeof carLayers==='undefined')return
  const m=carLayers.matrices[i].elements,color=new T.Color();carLayers.out[0].getColorAt(i,color)
  cars+='<use href="#carTop" color="#'+color.getHexString()+'" transform="matrix('+[m[0],m[2],m[8],m[10],m[12]+dx,m[14]+dz].map(put).join()+')"/>'
 })
 return html+signs+cars
}
