// 30문항 진단 콘텐츠 관리. 기존 초안·게시·이력 저장소의 content.objective 항목만 편집한다.
// 이전 15문항 내용(content의 나머지)은 읽은 그대로 다시 저장하여 보존한다.
import {confirmAction} from './confirm.mjs';
import * as api from './api.mjs?v=objective1';
import '../objective-content.js?v=1';
const {DEFAULT,LABELS,validate,hints}=globalThis.Objective;
const $=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let base,content,draftVersion,publishedVersion,dirty=false,section='items',selected=0,busy=false,fresh=false,previewReady=false;
const LV=['기본','응용','심화'];
const sections=[['items','진단 30문항'],['home','첫 화면'],['sample','맛보기 문제'],['site','메뉴 · 로고 · 하단'],['domains','다섯 영역'],['result','예상 · 결과 화면'],['history','변경 이력 · 백업']];
const get=path=>path.reduce((v,k)=>v[k],content);
function set(path,value){if(path.some(k=>['__proto__','prototype','constructor'].includes(k)))throw Error('허용하지 않는 항목');get(path.slice(0,-1))[path.at(-1)]=value;dirty=true;status();}
function status(){$('#save-state').textContent=`${dirty?'저장하지 않은 변경이 있습니다':fresh?'새 진단은 아직 저장한 적이 없습니다':draftVersion?'모든 변경을 저장했습니다':''} · 초안 v${draftVersion} / 공개 v${publishedVersion}`;$('#save-state').className=dirty?'pending':'muted';$('#save').disabled=busy||!dirty&&!fresh;$('#publish').disabled=busy||dirty||fresh;}
function message(text,error=false){$('#message').textContent=text;$('#message').className=error?'error':'success';}
function field(path,label=LABELS[path.at(-1)],help=''){const v=get(path),id='f-'+path.join('-'),lines=Array.isArray(v),s=lines?v.join('\n'):v;
 return `<div class="field"><label for="${id}">${esc(label)}</label>${help||lines?`<p class="help" id="${id}-h">${esc(help||'한 줄에 하나씩 적습니다.')}</p>`:''}<textarea id="${id}" ${help||lines?`aria-describedby="${id}-h"`:''} rows="${Math.max(lines?v.length+1:1,Math.min(6,Math.ceil(s.length/48)))}" data-path="${esc(JSON.stringify(path))}" ${lines?'data-lines':''}>${esc(s)}</textarea></div>`;}
const group=(title,html)=>`<fieldset><legend>${esc(title)}</legend>${html}</fieldset>`;
const fs=(root,keys)=>keys.map(k=>field([root,k])).join('');
function hintHTML(){const h=hints(content.items[selected]);return h.length?`<strong>살펴볼 점</strong><ul>${h.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p>저장은 할 수 있습니다. 응시자가 내용을 몰라도 정답을 짐작할 수 있는지 확인해 보세요.</p>`:'길이나 낱말만으로 정답을 짐작하기 어려운 구성입니다.';}
function itemEditor(){const q=content.items[selected],p=['items',selected],d=content.domains.find(d=>d.id===q.id[0]);
 return `<div class="picker"><button type="button" data-move="-1" ${selected?'':'disabled'}>← 이전</button><label class="sr" for="item">편집할 문항</label><select id="item">${content.domains.map(d=>`<optgroup label="${esc(d.name)}">${content.items.map((x,i)=>x.id[0]===d.id?`<option value="${i}" ${i===selected?'selected':''}>${x.id} · ${esc(x.q.slice(0,38))}${x.q.length>38?'…':''}</option>`:'').join('')}</optgroup>`).join('')}</select><button type="button" data-move="1" ${selected<content.items.length-1?'':'disabled'}>다음 →</button></div>
<p class="meta"><strong>${q.id}</strong> ${esc(d.name)} · ${LV[q.lv-1]} <button type="button" data-preview="${q.id}">이 문항 미리보기</button></p>
${field([...p,'q'],'질문')}${q.box?group('자료',q.box.map((_,i)=>field([...p,'box',i],i%2?'자료 내용':`자료 ${i/2+1} 제목`)).join('')+`<div class="row">${q.box.length<4?'<button type="button" data-box="add">자료 추가</button>':''}<button type="button" data-box="remove">${q.box.length>2?'마지막 자료 삭제':'자료 삭제'}</button></div>`):'<p><button type="button" data-box="add">질문에 자료 넣기</button></p>'}
${group('보기',`<div class="answer">${field([...p,'a'],'정답')}</div>`+[0,1,2].map(i=>field([...p,'d',i],'오답 '+(i+1))).join('')+'<p class="help">응시 화면에서는 보기 순서가 매번 섞입니다.</p>')}
<div id="hints" class="note" aria-live="polite">${hintHTML()}</div>${field([...p,'w'],'해설','결과 화면에서 문제를 펼치면 보입니다.')}<p class="help">문항 번호, 영역, 난이도, 개수는 채점 기준이 달라지지 않도록 고정되어 있습니다.</p>`;}
function siteEditor(){const s=content.site;return field(['site','title'],'사이트 이름')+field(['site','note'],'상단 오른쪽 문구','표시하는 메뉴가 하나도 없을 때만 나옵니다.')+
 group('상단 메뉴',`<p class="help">‘표시’를 켠 메뉴만 공개 화면 위쪽에 나옵니다.</p>`+s.nav.map((n,i)=>`<div class="navrow"><label class="check"><input type="checkbox" data-path='${JSON.stringify(['site','nav',i,'visible'])}' ${n.visible?'checked':''}>표시</label><div>${field(['site','nav',i,'label'],`메뉴 ${i+1} 이름`)}</div><div>${field(['site','nav',i,'url'],'연결 주소')}</div><button type="button" data-nav="${i}" aria-label="${esc(n.label)} 메뉴 삭제">삭제</button></div>`).join('')+(s.nav.length<7?'<button type="button" data-nav="add">메뉴 추가</button>':''))+
 group('로고',`<img class="logo-preview" src="${esc(s.logoUrl||'../objective-logo.png')}" alt="현재 초안의 로고"><label for="logo-file">새 로고 올리기</label><p class="help">PNG, JPG, WebP 파일 / 최대 3MB</p><input id="logo-file" type="file" accept="image/png,image/jpeg,image/webp">${s.logoUrl?'<p><button type="button" data-logo="reset">기본 로고로 되돌리기</button></p>':''}`)+
 group('하단과 검색 정보',field(['site','footer'])+field(['site','operator'],'운영 주체','비워 두면 표시하지 않습니다.')+field(['site','operatorUrl'])+field(['site','pageTitle'])+field(['site','description'],'소개 문구','브라우저에 전달되는 소개입니다. 카카오톡 등에서 링크를 공유할 때 나오는 문구는 파일에서 따로 바꿔야 합니다.'));}
function homeEditor(){return group('맨 위',field(['home','heroTitle'],'큰 제목','줄을 바꾸면 화면에서도 줄이 바뀝니다.')+fs('home',['heroLead','start','heroFree']))+group('다섯 영역 소개',fs('home',['domainsTitle','domainsText'])+'<p class="help">영역 이름과 설명은 ‘다섯 영역’에서 고칩니다.</p>')+group('결과 소개',fs('home',['resultTitle','resultLead','resultList']))+group('진행 순서',field(['home','stepsTitle'])+content.home.steps.map((_,i)=>field(['home','steps',i,'title'],`${i+1}단계 제목`)+field(['home','steps',i,'text'],`${i+1}단계 설명`)).join(''))+group('안내 상자',fs('home',['notesTitle','notes']));}
function sampleEditor(){return '<p class="help">첫 화면에서 바로 풀어 보는 문제입니다. 진단 점수에는 들어가지 않습니다.</p>'+field(['sample','title'])+field(['sample','q'])+group('보기',content.sample.o.map((_,i)=>field(['sample','o',i],'보기 '+(i+1))).join('')+`<label for="sample-a">정답</label><select id="sample-a">${[0,1,2].map(i=>`<option value="${i}" ${content.sample.a===i?'selected':''}>보기 ${i+1}</option>`).join('')}</select>`)+field(['sample','w']);}
async function editor(){const panel=$('#editor');$('#section-title').textContent=sections.find(([id])=>id===section)[1];$('#sections').innerHTML=sections.map(([id,name])=>`<button type="button" class="${section===id?'active':''}" ${section===id?'aria-current="true"':''} data-section="${id}">${name}</button>`).join('');
 if(section==='items')panel.innerHTML=itemEditor();
 else if(section==='home')panel.innerHTML=homeEditor();
 else if(section==='sample')panel.innerHTML=sampleEditor();
 else if(section==='site')panel.innerHTML=siteEditor();
 else if(section==='domains')panel.innerHTML='<p class="help">첫 화면, 예상 화면, 결과 화면에 함께 쓰입니다.</p>'+content.domains.map((d,i)=>group(d.name,['name','desc'].map(k=>field(['domains',i,k])).join('')+field(['domains',i,'tip'],'추천 연습','이 영역의 점수가 가장 낮을 때 결과 화면에 나옵니다.'))).join('');
 else if(section==='result')panel.innerHTML=group('예상 화면',fs('predict',['title','lead','button']))+group('수준별 설명',content.levels.map((l,i)=>field(['levels',i,'text'],`${l.name} (${l.min}~${i<3?content.levels[i+1].min-1:30}개)`)).join('')+'<p class="help">수준 이름과 점수 구간은 고정되어 있습니다.</p>')+group('예상과 실제 비교',fs('result',['calibGood','calibHigh','calibLow']))+group('그 밖의 문구',fs('result',['tipTitle','whyLead','guideTitle','guide']));
 else{panel.innerHTML=`<div class="row"><button type="button" data-action="export">백업 내려받기</button><label class="file-button" for="backup-file">백업 불러오기</label><input id="backup-file" type="file" accept="application/json,.json"><button type="button" data-action="defaults">처음 내용으로 되돌리기</button></div><p class="help">불러온 내용은 편집 중인 초안에만 들어갑니다. 저장하고 게시하기 전에는 공개 화면이 바뀌지 않습니다.</p><div id="history-list">이력을 불러오는 중입니다.</div>`;
  try{const rows=await api.revisions();if(section!=='history')return;$('#history-list').innerHTML=rows.length?`<table><thead><tr><th>종류</th><th>버전</th><th>저장 시각</th><th>복원</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.kind==='publish'?'공개 게시':'초안 저장'}</td><td>${r.version}</td><td>${esc(new Date(r.created_at).toLocaleString('ko-KR'))}</td><td>${r.objective?`<button type="button" data-revision="${r.id}">초안으로 불러오기</button>`:'이전 15문항 진단'}</td></tr>`).join('')}</tbody></table>`:'아직 변경 이력이 없습니다.';}catch(e){message(e.message,true);}}
}
async function load(){const state=await api.readState();base=state.draft.content;fresh=!base.objective;content=validate(base.objective||DEFAULT);draftVersion=state.draft.version;publishedVersion=state.published.version;dirty=false;$('#login-screen').hidden=true;$('#workspace').hidden=false;$('#logout').hidden=false;status();await editor();}
async function task(fn){if(busy)return;busy=true;$('#editor').inert=true;$('#sections').inert=true;status();$('#message').className='muted';$('#message').textContent='처리하고 있습니다.';try{if(await fn()===false)$('#message').textContent='';}catch(e){message(e.message,true);}finally{busy=false;$('#editor').inert=false;$('#sections').inert=false;if(content)status();}}
function openPreview(view){try{validate(content);}catch(e){message(e.message,true);return;}const sel=$('#preview-view');sel.innerHTML=`<option value="home">첫 화면</option><option value="predict">예상 화면</option>${content.items.map(q=>`<option value="${q.id}">문항 ${q.id}</option>`).join('')}<option value="result">결과 화면</option>`;sel.value=view;$('#preview-dialog').showModal();previewReady=false;$('#preview-frame').src='../?cms-preview=1&v='+Date.now();}
function pushPreview(){const w=$('#preview-frame').contentWindow;if(previewReady&&w)try{w.postMessage({type:'objective-cms-preview',view:$('#preview-view').value,content:validate(content)},location.origin);}catch(e){message(e.message,true);}}
const needConfirm=async text=>!dirty||await confirmAction(text);
$('#login-form').addEventListener('submit',e=>{e.preventDefault();const email=$('#email').value.trim(),password=$('#password').value;$('#password').value='';$('#login-error').textContent='로그인을 확인하고 있습니다.';$('#login-button').disabled=true;api.login(email,password).then(load).then(()=>$('#login-error').textContent='').catch(e=>$('#login-error').textContent=e.message).finally(()=>$('#login-button').disabled=false);});
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset.path)return;set(JSON.parse(t.dataset.path),t.type==='checkbox'?t.checked:'lines' in t.dataset?t.value.split('\n').map(x=>x.trim()).filter(Boolean):t.value);if(section==='items')$('#hints').innerHTML=hintHTML();});
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='item'){selected=+t.value;editor();}
 if(t.id==='sample-a')set(['sample','a'],+t.value);
 if(t.id==='preview-view')pushPreview();
 if(t.id==='logo-file'&&t.files[0])task(async()=>{set(['site','logoUrl'],await api.uploadLogo(t.files[0]));await editor();message('로고를 올렸습니다. 초안을 저장하고 게시하면 공개 화면에 나옵니다.');});
 if(t.id==='backup-file'&&t.files[0])task(async()=>{const file=t.files[0];t.value='';if(file.size>2e6)throw Error('백업 파일이 너무 큽니다.');let data;try{data=JSON.parse(await file.text());}catch{throw Error('백업 파일을 읽을 수 없습니다.');}const next=validate(data);if(!await needConfirm('저장하지 않은 변경을 백업 내용으로 바꿀까요?'))return false;content=next;dirty=true;message('백업을 초안으로 불러왔습니다. 확인한 뒤 저장하세요.');});});
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===$('#preview-frame').contentWindow&&e.data?.type==='objective-cms-ready'){previewReady=true;pushPreview();}});
document.addEventListener('click',e=>{const el=e.target.closest('button');if(!el||!el.closest('#workspace,#preview-dialog,#logout'))return;const d=el.dataset;
 if(d.section){section=d.section;editor();return;}
 if(d.move){selected+=+d.move;editor().then(()=>$('#item').focus());return;}
 if(d.preview){openPreview(d.preview);return;}
 if(d.box){const q=content.items[selected];if(d.box==='add')q.box=[...(q.box||[]),'자료 제목','자료 내용'];else{q.box=q.box.slice(0,-2);if(!q.box.length)delete q.box;}dirty=true;status();editor();return;}
 if(d.nav){if(d.nav==='add')content.site.nav.push({label:'새 메뉴',url:'https://',visible:false});else content.site.nav.splice(+d.nav,1);dirty=true;status();editor();return;}
 if(d.logo){set(['site','logoUrl'],'');editor();return;}
 if(d.revision){task(async()=>{if(!await needConfirm('저장하지 않은 변경을 이 이력으로 바꿀까요?'))return false;content=validate(await api.revision(d.revision));dirty=true;message('이력을 초안으로 불러왔습니다. 확인한 뒤 저장하고 게시하세요.');});return;}
 const action=d.action||el.id;
 if(action==='save')task(async()=>{const valid=validate(content),next={...base,objective:valid},r=await api.saveDraft(next,draftVersion);base=next;content=structuredClone(valid);draftVersion=r.version;dirty=false;fresh=false;await editor();message('초안을 저장했습니다. 공개 화면은 아직 바뀌지 않았습니다.');});
 else if(action==='publish')task(async()=>{validate(content);if(!await confirmAction('저장한 초안을 공개 진단에 게시할까요?\n새로 시작하는 사람부터 바뀐 내용이 보입니다.'))return false;const r=await api.publish(draftVersion,publishedVersion);publishedVersion=r.version;message('게시했습니다. 공개 진단을 새로고침하면 바뀐 내용을 볼 수 있습니다.');});
 else if(action==='reload')task(async()=>{if(!await needConfirm('저장하지 않은 변경을 버리고 마지막으로 저장한 초안을 불러올까요?'))return false;await load();message('저장된 초안을 불러왔습니다.');});
 else if(action==='defaults')task(async()=>{if(!await confirmAction('모든 문항과 문구를 처음 내용으로 되돌릴까요?\n편집 중인 초안만 바뀌며, 게시하기 전에는 공개되지 않습니다.'))return false;content=structuredClone(DEFAULT);dirty=true;message('처음 내용을 초안으로 불러왔습니다. 확인한 뒤 저장하세요.');});
 else if(action==='logout')task(async()=>{if(!await needConfirm('저장하지 않은 변경이 있습니다. 로그아웃할까요?'))return false;await api.logout();dirty=false;content=base=null;for(const s of ['#editor','#sections'])$(s).replaceChildren();$('#workspace').hidden=true;$('#logout').hidden=true;$('#login-screen').hidden=false;$('#login-error').textContent='로그아웃했습니다.';return false;});
 else if(action==='preview')openPreview(section==='items'?content.items[selected].id:section==='result'?'result':'home');
 else if(action==='close-preview'){$('#preview-dialog').close();$('#preview-frame').src='about:blank';}
 else if(action==='export'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(content,null,2)],{type:'application/json'}));a.download='ai-diagnosis-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
});
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
if(await api.restoreAuth())try{await load();}catch(e){$('#login-error').textContent=e.message;}
