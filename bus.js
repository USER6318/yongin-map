// School bus stops: people waiting, compared with the seats of one bus.
// Positions are satellite pixels; places as told by the user (2026-12-31).
// shift moves a label off its neighbours. Ids 42~45 stand for sites 18~21 (siteOf).
const busSeats=45 // assumed size of one bus
const busStops=[
 {id:42,name:'AI바이오융합대학 앞',at:[488,382],waiting:12,shift:'-22%,15%'},
 {id:43,name:'대학본부 동쪽',at:[531,607],waiting:7},
 {id:44,name:'큰길 체과대 쪽',at:[938,578],waiting:36,shift:'-80%,-75%'},
 {id:45,name:'큰길 문예대 쪽',at:[967,588],waiting:25,shift:'-20%,35%'}
]
// The one entry for measured numbers: {stop name: people waiting} and a source name.
function receiveStops(people,source){
 for(const s of busStops){
  if(s.source===source)delete s.source
  if(s.name in people){s.waiting=people[s.name];s.source=source}
 }
}
function stopState({waiting}){
 const percent=Math.round(waiting/busSeats*100)
 return percent>=75?{percent,label:'혼잡',color:'#d25130'}:percent>=50?{percent,label:'보통',color:'#ad6c09'}:{percent,label:'여유',color:'#00836a'}
}
function stopNote(s){return '버스 1대('+busSeats+'석 가정)의 '+stopState(s).percent+'% · '+(s.source||'모의 데이터')}
function stopCards(){
 return '<h2>학교버스 정류장 혼잡도 · 예시</h2>'+busStops.map(s=>{
  const {percent,label,color}=stopState(s)
  return '<button class="card '+(selected===s.id?'chosen':'')+'" onclick="focusSite('+s.id+')"><div class="row"><b>'+s.name+'　<i style="color:'+color+'">'+label+'</i></b> 〉</div><div class="bar"><div style="width:'+Math.min(100,percent)+'%;background:'+color+'"></div></div><small>대기 '+s.waiting+'명 · '+busSeats+'석 버스의 '+percent+'% · '+(s.source||'모의 데이터')+'</small></button>'
 }).join('')
}
function stopDetail(id){
 const s=busStops.find(s=>s.id===id)
 if(!s)return ''
 const {label,color}=stopState(s)
 return '<p><b style="color:'+color+'">'+label+'</b> · 지금 대기 '+s.waiting+'명<br>'+stopNote(s)+'</p>'+(s.source?'':'<p>대기 인원은 실제 값이 아닙니다.</p>')
}
// Map labels: the state alone on the whole map, with name and count in the stop tab.
function labelStops(){
 for(const s of busStops){
  const {label,color}=stopState(s),chosen=selected===s.id,full=mode===3||chosen,named=chosen||full&&main.clientWidth>=550
  s.el.innerHTML='🚌 '+(named?s.name+' ':'')+'<i style="color:'+color+'">'+label+(full?' '+s.waiting+'명':'')+'</i>'
  if(s.shift)s.el.style.transform='translate('+s.shift+')'
  s.el.setAttribute('aria-label',s.name+' 정류장 '+label)
 }
}
function driftStops(){
 for(const s of busStops)if(!s.source)s.waiting=Math.max(0,Math.min(busSeats+10,s.waiting+Math.floor(Math.random()*9)-4))
}
