// Vacancy detection. The school has no camera feed yet, so this shows the model's
// results on public photos of another car park and puts them on car park 1.
// Results come from assets/ai-parking.js, written by parking-ai/export.py.
// receiveParking() is the one entry for measured vacancies: a later camera feed
// calls it with {bay name: true when free} and a source name.
function receiveParking(free,source){
 for(const o of slots){
  if(o.source===source)delete o.source
  if(o.name in free){o.free=free[o.name];o.source=source}
 }
}
const aiZone=sportsLotId,aiSource='공개 사진 시연'
let aiPhoto=0,aiLarge=false
// Bay k of the photo stands for bay k+1 of car park 1.
const aiName=k=>'1-'+String(k+1).padStart(2,'0')
function showPhoto(i){
 aiPhoto=i
 receiveParking(Object.fromEntries(aiPhotos[i].bays.map((b,k)=>[aiName(k),b[4]<=.5])),aiSource)
}
showPhoto(0)
function aiFocus(k){aiLarge=false;focusSite(100+slots.findIndex(o=>o.name===aiName(k)))}
function aiCard(){
 const {bays}=aiPhotos[aiPhoto],free=bays.filter(b=>b[4]<=.5).length
 return '<button class="card" id="aiCard" onclick="focusSite('+aiZone+')"><div class="row"><b>AI 빈자리 판별　<i>'+free+'칸 비어 있음</i></b> 〉</div><small>우리 학교 현황 (예시) · 공개 사진 '+bays.length+'칸으로 시연</small></button>'
}
function aiPanel(){
 const {file,ratio,bays}=aiPhotos[aiPhoto],free=bays.filter(b=>b[4]<=.5).length,right=bays.filter(b=>b[4]>.5===!!b[5]).length
 const chosen=selected>=100?slots[selected-100].name:''
 const boxes=bays.map(([x,y,w,h,p,truth],k)=>'<rect class="'+(p<=.5?'free':'')+(p>.5!==!!truth?' wrong':'')+(aiName(k)===chosen?' picked':'')+'" x="'+(x*100*ratio).toFixed(2)+'" y="'+(y*100).toFixed(2)+'" width="'+(w*100*ratio).toFixed(2)+'" height="'+(h*100).toFixed(2)+'" onclick="aiFocus('+k+')"><title>'+aiName(k)+' · '+(p<=.5?'빈자리':'차 있음')+(p>.5!==!!truth?' (틀린 판별)':'')+'</title></rect>').join('')
 return '<div id="ai"><h2>AI 빈자리 판별 시연</h2><p class="aiNote"><b>우리 학교 사진이 아닙니다.</b> 공개 주차장 사진을 판별한 결과를 '+aiName(0)+'~'+aiName(bays.length-1)+' 칸에 옮겨 보여 줍니다. 나머지 칸은 모의 데이터입니다.</p>'+
 '<figure class="'+(aiLarge?'large':'')+'"><div style="aspect-ratio:'+ratio+'"><img src="'+file+'" alt="공개 주차장 사진"><svg viewBox="0 0 '+(100*ratio).toFixed(2)+' 100">'+boxes+'</svg></div><button onclick="aiLarge=!aiLarge;update()">'+(aiLarge?'닫기':'크게 보기')+'</button></figure>'+
 '<div class="aiPick">'+aiPhotos.map((_,i)=>'<button class="'+(i===aiPhoto?'chosen':'')+'" aria-pressed="'+(i===aiPhoto)+'" onclick="showPhoto('+i+');update()">사진 '+(i+1)+'</button>').join('')+'</div>'+
 '<p>'+bays.length+'칸 중 빈자리 '+free+'칸으로 판별 · 정답과 같은 칸 '+right+'칸<br><span class="aiKey free"></span>빈자리　<span class="aiKey"></span>차 있음　<span class="aiKey wrong"></span>틀린 판별</p>'+
 '<p class="aiCredit">사진: <a href="https://doi.org/10.1016/j.eswa.2015.02.009" target="_blank" rel="noopener">PKLot, Almeida 외(2015)</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. 판별 칸을 겹쳐 표시함.</p></div>'
}
addEventListener('keydown',e=>{if(e.key==='Escape'&&aiLarge){aiLarge=false;update()}})
