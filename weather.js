const weatherURL='https://api.open-meteo.com/v1/forecast?latitude=37.227&longitude=127.168&current=temperature_2m,weather_code,cloud_cover,rain,showers,snowfall,is_day&timezone=Asia%2FSeoul'
let report=null,wetRoad=false,fetching=false,statusText='조회 중',weatherFrame
const fall=document.createElement('canvas'),brush=fall.getContext('2d')
fall.id='fall';main.append(fall)
const drops=Array.from({length:780},()=>[Math.random(),Math.random(),.4+Math.random()*.6])
function precipitation(type){
 cancelAnimationFrame(weatherFrame);fall.hidden=!type
 if(!type)return
 const snow=type==='snow'
 function animate(t){
  if(fall.width!==main.clientWidth||fall.height!==main.clientHeight){fall.width=main.clientWidth;fall.height=main.clientHeight}
  const w=fall.width,h=fall.height
  brush.clearRect(0,0,w,h);brush.beginPath()
  for(let [a,b,v] of drops){
   let x=(a*w+t*v*.045)%w,y=(b*h+t*v*(snow?.09:.85))%h
   brush.moveTo(x,y);brush.lineTo(x+(snow?0:1),y+(snow?2:19)*v)
  }
  brush.strokeStyle=snow?'#ffffffdf':'#cadffb65';brush.lineWidth=snow?2.3:.85;brush.stroke()
  weatherFrame=requestAnimationFrame(animate)
 }
 animate(performance.now())
}
function applyWeather(){
 const preview=new URLSearchParams(location.search).get("light")==="day"
 const now=new Date(Date.now()+32400000),hour=preview?12:now.getUTCHours()+now.getUTCMinutes()/60
 const day=(now-Date.UTC(now.getUTCFullYear(),0,0))/86400000
 const decl=.409*Math.sin(2*Math.PI*(day-81)/365),lat=.65,angleH=(hour-12.53)*Math.PI/12
 const altitude=Math.sin(lat)*Math.sin(decl)+Math.cos(lat)*Math.cos(decl)*Math.cos(angleH)
 const c=report?.weather_code,cloud=(report?.cloud_cover??0)/100
 const snow=report?.snowfall>0||[71,73,75,77,85,86].includes(c)
 wetRoad=!snow&&(report?.rain>0||report?.showers>0||(c>=51&&c<=67)||(c>=80&&c<=82)||[95,96,99].includes(c))
 const fog=c===45||c===48
 const dark=!preview&&(report?report.is_day===0:altitude<0)
 lighting(dark)
 // Lamp and fog stay in the map view too, without effect: shaders depend on
 // their presence, and both views can then share one set.
 head.visible=dark||wetRoad;head.intensity=1.6
 for(const o of asphalt)o.material=wetRoad&&walking?wet:o.userData.dry
 if(!dark){
  sun.position.set(-55*Math.cos(decl)*Math.sin(angleH),Math.max(7,55*altitude),55*(Math.sin(lat)*Math.cos(decl)*Math.cos(angleH)-Math.cos(lat)*Math.sin(decl)))
  sun.color.set(altitude<.2?0xffbf84:0xfff4df)
  sun.intensity=(wetRoad||snow||fog)?.28:2.55*(1-.84*cloud)
  hemi.intensity=1.78-cloud*.39
  scene.background=new T.Color(0x88cbff).lerp(new T.Color(0xb3bdc7),Math.max(cloud,wetRoad||snow||fog?1:0))
  scene.fog=new T.FogExp2(scene.background,fog?.18:wetRoad||snow?.064:.022)
 }else{
  sun.position.set(-30,55,20)
  if(fog)scene.fog.density=.2
 }
 if(!walking){scene.fog=new T.FogExp2(0,0);scene.background=dark?new T.Color(0x112334):null}
 renderer.shadowMap.needsUpdate=true
 precipitation(snow?'snow':wetRoad?'rain':null)
 const condition=snow?'눈':wetRoad?'비':fog?'안개':cloud>.75?'흐림':cloud>.3?'구름 많음':'맑음'
 $('#weather').textContent=(report?condition+' '+Math.round(report.temperature_2m)+'°C · '+report.time.slice(11,16)+' ':'')+statusText+' · Open-Meteo'
 if(window.refreshDetails)refreshDetails()
 if(!walking)head.intensity=0
 dirty=true
}
async function refreshWeather(){
 if(fetching)return
 fetching=true
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000)
 try{
  const res=await fetch(weatherURL,{cache:'no-store',signal:controller.signal})
  if(!res.ok)throw Error(res.status)
  const data=(await res.json()).current
  if(!data||!Number.isFinite(data.weather_code)||!Number.isFinite(data.is_day)||Math.abs(Date.now()-Date.parse(data.time+':00+09:00'))>3600000)throw Error('stale')
  report=data;statusText='기준'
 }catch{
  if(report&&Date.now()-Date.parse(report.time+':00+09:00')>1800000)report=null
  statusText=report?'최근값':'날씨 미확인 · 시간대만 반영'
  setTimeout(()=>{if(!document.hidden&&statusText!=='기준')refreshWeather()},60000)
 }finally{
  fetching=false;clearTimeout(timer);applyWeather();draw()
 }
}
applyWeather();draw();refreshWeather()
setInterval(refreshWeather,600000)
window.addEventListener('online',refreshWeather)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshWeather()})

