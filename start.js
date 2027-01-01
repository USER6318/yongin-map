// The satellite map needs only the scripts before this one. The rest builds the
// 3D campus and starts once the map is on screen, so the page opens at once.
let siteReady=false,wantedButton=''
const wait=document.createElement('div')
wait.id='wait';wait.hidden=true;wait.textContent='3D 캠퍼스를 준비하고 있어요…'
main.append(wait)
// A 3D button pressed early is remembered and pressed again when all is ready.
const needs3D=['#enter','#drive','#viewMode','#photo','#gateLabel']
gateLabel.id='gateLabel'
document.addEventListener('click',e=>{
 if(siteReady)return
 const hit=needs3D.find(s=>e.target.closest?.(s))
 if(!hit)return
 e.preventDefault();e.stopPropagation()
 wantedButton=hit;wait.hidden=false
},true)
{
 const late=[...document.querySelector('#late').content.querySelectorAll('script')].map(s=>s.getAttribute('src'))
 const ready=()=>{
  if(!walking)update()
  const open=()=>{
   siteReady=true;wait.hidden=true
   if(wantedButton)$(wantedButton).click()
   window.dispatchEvent(new Event('siteready'))
  }
  // Someone already waiting gets the shaders first, then the view.
  const warm=walking||!overhead?Promise.resolve():(wantedButton?warmUp(1500,[/enter|drive|gate/.test(wantedButton)?'walk':'map']):warmUp(20000)).catch(()=>{})
  if(wantedButton)warm.then(open);else open()
 }
 // One script at a time, with a pause between, so the map keeps responding.
 const next=i=>{
  if(i===late.length)return ready()
  const s=document.createElement('script')
  s.src=late[i]
  s.onload=()=>setTimeout(next,0,i+1)
  s.onerror=()=>{wait.textContent='3D 화면을 불러오지 못했어요. 새로고침해 주세요.'}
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
