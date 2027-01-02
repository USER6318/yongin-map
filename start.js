// The satellite map needs only the scripts before this one. The rest builds the
// 3D campus and starts once the map is on screen, so the page opens at once.
// siteReady: every script has run. opened: the 3D view is warmed up or in use.
let siteReady=false,wantedButton='',opened=false,warmed=false
const wait=document.createElement('div')
wait.id='wait';wait.hidden=true
main.append(wait)
function showProgress(part){if(!opened)wait.textContent='3D 캠퍼스를 준비하고 있어요… '+Math.round(part*100)+'%'}
showProgress(0)
// A 3D button pressed early is remembered and pressed again when all is ready.
// The note stays up until the first 3D picture is there.
const needs3D=['#enter','#drive','#viewMode','#photo','#gateLabel','[onclick^="enterInside"]']
gateLabel.id='gateLabel'
function openWanted(){
 if(opened||!wantedButton||!warmed)return
 wait.hidden=false
 // Two frames, so that the note is on screen while the first picture is drawn.
 const go=()=>{
  if(opened)return
  opened=true
  const button=$(wantedButton)
  try{button?.click()}finally{requestAnimationFrame(()=>requestAnimationFrame(()=>wait.hidden=true));setTimeout(()=>wait.hidden=true,2000)}
 }
 requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(go)))
}
document.addEventListener('click',e=>{
 if(opened||walking)return
 const button=needs3D.map(s=>e.target.closest?.(s)).find(Boolean)
 if(!button)return
 e.preventDefault();e.stopPropagation()
 wantedButton=button.id?'#'+button.id:'[onclick="'+button.getAttribute('onclick')+'"]'
 wait.hidden=false
 openWanted()
},true)
{
 const late=[...document.querySelector('#late').content.querySelectorAll('script')].map(s=>s.getAttribute('src'))
 const ready=()=>{
  siteReady=true
  if(!walking)update()
  window.dispatchEvent(new Event('siteready'))
  if(walking||!overhead||!aerial){opened=warmed=true;wait.hidden=true;return}
  warmUp(part=>showProgress(.5+part/2),()=>wantedButton).catch(e=>console.warn(e)).then(()=>{warmed=true;openWanted()})
 }
 // One script at a time, with a pause between, so the map keeps responding.
 const next=i=>{
  if(i===late.length)return ready()
  showProgress(i/late.length/2)
  const s=document.createElement('script')
  s.src=late[i]
  s.onload=()=>setTimeout(next,0,i+1)
  s.onerror=()=>{wait.hidden=!wantedButton;wait.textContent='3D 화면을 불러오지 못했어요. 새로고침해 주세요.'}
  document.body.append(s)
 }
 const begin=()=>{
  for(const href of location.protocol==='file:'?[]:late)document.head.append(Object.assign(document.createElement('link'),{rel:'preload',as:'script',href}))
  next(0)
 }
 // Let the satellite photo land first, but never wait long for it.
 const since=performance.now()
 const photo=()=>{
  const tiles=[...aerialBox.querySelectorAll('img')]
  if(aerial&&!tiles.every(t=>t.dataset.ready)&&performance.now()-since<1500)setTimeout(photo,30)
  else setTimeout(begin,30)
 }
 setTimeout(photo)
}
