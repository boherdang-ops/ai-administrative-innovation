// 공개 진단 화면. 내용은 objective-content.js 기본값 또는 CMS 게시본에서 온다.
(()=>{
const {DEFAULT,validate,score}=Objective,KEY='ai-diagnosis-v5';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),br=s=>esc(s).replace(/\n/g,'<br>');
const params=new URLSearchParams(location.search),preview=params.get('cms-preview')==='1'&&parent!==window;
let C=DEFAULT,st=null,view='',touched=false;
// 시작한 진단은 시작할 때의 내용으로 끝까지 풀고 채점한다
const run=()=>st?.c||DEFAULT;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const save=()=>{if(!preview)try{sessionStorage.setItem(KEY,JSON.stringify(st));}catch{}};
const item=id=>run().items.find(q=>q.id===id),opts=q=>[q.a,...q.d];
function show(name,html){view=name;$('main').className=name;document.body.dataset.view=name;$('main').innerHTML=html;$('main').focus({preventScroll:true});scrollTo(0,0);}
function shell(){const s=C.site;document.title=s.pageTitle;$('meta[name=description]').content=s.description;
 $('.brand img').src=s.logoUrl||'objective-logo.png';$('.brand span').textContent=s.title;$('.brand').setAttribute('aria-label',s.title+' 첫 화면');
 const nav=s.nav.filter(n=>n.visible);$('#top').innerHTML=nav.length?`<nav aria-label="주 메뉴">${nav.map(n=>`<a href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.label)}</a>`).join('')}</nav>`:`<span>${esc(s.note)}</span>`;
 $('footer .wrap').innerHTML=`<strong>${esc(s.title)}</strong><p>${br(s.footer)}</p>${s.operator?`<p>운영 ${s.operatorUrl?`<a href="${esc(s.operatorUrl)}" target="_blank" rel="noopener">${esc(s.operator)}</a>`:esc(s.operator)}</p>`:''}`;}
// 받침에 따라 과/와, 은/는을 고른다. 영역과 수준 이름은 관리자가 바꿀 수 있다.
const batchim=w=>{const c=String(w).trim().slice(-1).charCodeAt(0)-0xAC00;return c>=0&&c<11172&&c%28>0;};
const and=(a,b)=>`‘${esc(a)}’${batchim(a)?'과':'와'} ‘${esc(b)}’`,topic=w=>`‘${esc(w)}’${batchim(w)?'은':'는'}`;
const scaleHTML=(levels,on=-1)=>`<div class="scale" aria-hidden="true">${levels.map((l,i)=>{const e=i<3?levels[i+1].min:31;return `<span style="flex:${e-l.min}" class="${i===on?'on':''}">${esc(l.name)}<small>${l.min}~${e-1}</small></span>`;}).join('')}</div>`;
const startBtns=(main,ghost)=>st?`<button class="${main}" data-go="resume">${st.done?'지난 결과 보기':'이어서 풀기'}</button><button class="${ghost}" data-go="predict">새로 시작하기</button>`:`<button class="${main}" data-go="predict">${esc(C.home.start)}</button>`;
// 한 번에 하나만 보이는 선택 메뉴. 첫 화면의 안내 창과 결과 화면이 함께 쓴다.
const tabList=(id,names,label,on=0)=>`<div class="tabs" role="tablist" aria-label="${esc(label)}">${names.map((n,i)=>`<button type="button" role="tab" id="${id}-t${i}" aria-controls="${id}-p${i}" aria-selected="${i===on}" tabindex="${i===on?0:-1}" data-tab="${id}:${i}">${esc(n)}</button>`).join('')}</div>`;
const tabPanels=(id,panels,on=0)=>panels.map((p,i)=>`<section role="tabpanel" id="${id}-p${i}" aria-labelledby="${id}-t${i}" tabindex="0" ${i===on?'':'hidden'}>${p}</section>`).join('');
function tab(id,k){document.querySelectorAll(`[data-tab^="${id}:"]`).forEach((b,i)=>{b.setAttribute('aria-selected',i===k);b.tabIndex=i===k?0:-1;$(`#${id}-p${i}`).hidden=i!==k;});}
const list=a=>`<ul class="rows">${a.map(x=>`<li><strong>${esc(x.title)}</strong><span>${x.html||br(x.text)}</span></li>`).join('')}</ul>`;
// 기존 게시본과 보관된 답안의 문구만 보완하고, 관리자가 새로 고친 문구는 그대로 쓴다.
function homeText(){
 const h=C.home;
 return {...h,menu:h.menu.map(m=>m==='맛보기 문제'?'한 문제 풀어보기':m),
  lossTitle:h.lossTitle==='지금 확인하지 않으면 잃는 것'?'진단에서 확인할 점':h.lossTitle,
  loss:h.loss.map(row=>({...row,text:String(row.text??'').replace('쓰지 않으면 그 시간을 아낄 기회를 매주 놓치는 셈입니다.','응답자의 평균으로, 실제 절감 시간은 업무와 검토 방식에 따라 다릅니다.')}))};
}
function infoPanels(){const h=homeText(),s=C.sample,ex=[5,4,5,4,4];return [
`<div class="two why2"><div><h3>${esc(h.whyTitle)}</h3><p>${br(h.whyText)}</p><figure class="stat"><figcaption>${esc(h.whyStat.title)}</figcaption>${h.whyStat.rows.map(x=>`<div class="srow"><span>${esc(x.label)}</span><div><i style="width:${Math.max(0,Math.min(100,parseFloat(x.value)||0))}%"></i></div><b>${esc(x.value)}%</b></div>`).join('')}<p>${esc(h.whyStat.note)}</p></figure></div>
<div><h3>${esc(h.lossTitle)}</h3>${list(h.loss)}</div></div><div class="news">${list(h.news)}</div><p class="close">${br(h.whyClose)}</p><p class="src">자료 ${h.sources.map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)}</a>`).join(' · ')}</p>`,
`<p>${br(h.domainsText)}</p>${list(C.domains.map(d=>({title:d.name,text:d.desc})))}`,
`<div class="try"><h3>${esc(s.title)}</h3><p>${br(s.q)}</p>${s.o.map((o,i)=>`<button type="button" data-try="${i}"><span>${esc(o)}</span></button>`).join('')}<p id="tryout" aria-live="polite"></p></div>`,
`<div class="two"><div><h3>${esc(h.resultTitle)}</h3><ul class="plain">${h.resultList.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
<figure class="sampleres"><figcaption>결과 화면 예시</figcaption><p class="exs"><strong>22</strong><span>/ 30개 정답 <b>${esc(C.levels[2].name)} 수준</b></span></p>${C.domains.map((d,i)=>`<div class="dl"><span>${esc(d.name)}</span><span>${ex[i]} / 6</span></div><div class="track"><i style="width:${ex[i]/6*100}%"></i></div>`).join('')}</figure></div>${routeList(C.domains.map((d,i)=>({...d,correct:ex[i],total:6})),true)}`,
`${scaleHTML(C.levels)}${list([...h.basis,...(feedback()?[{title:'의견',html:`문항이나 결과가 이상하다고 느꼈다면 알려 주세요. ${feedback()}`}]:[])])}`,
`<ol class="steps">${h.steps.map(x=>`<li><strong>${esc(x.title)}</strong><span>${br(x.text)}</span></li>`).join('')}</ol><ul class="plain">${h.notes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`];}
function home(){const h=homeText();show('home',`<section class="hero"><h1>${br(h.heroTitle)}</h1><p class="lead">${br(h.heroLead)}</p><div class="actions">${startBtns('gold','ghost')}</div><p class="free">${esc(h.heroFree)}</p>
<div class="info" role="group" aria-label="진단 안내">${h.menu.map((m,i)=>`<button type="button" data-info="${i}" aria-haspopup="dialog">${esc(m)}</button>`).join('')}</div></section>
<dialog id="info" aria-label="진단 안내"><div class="sheet"><div class="ihead">${tabList('i',h.menu,'진단 안내')}<button type="button" class="x" data-go="close">닫기</button></div><div class="ibody">${tabPanels('i',infoPanels())}</div><div class="ifoot">${startBtns('primary','')}</div></div></dialog>`);}
function info(k){touched=true;tab('i',k);$('#info').showModal();$('.ibody').scrollTop=0;$(`#i-t${k}`).focus();}
const feedback=()=>{const s=C.site;return s.feedbackUrl&&s.feedbackLabel?`<a href="${esc(s.feedbackUrl)}" target="_blank" rel="noopener">${esc(s.feedbackLabel)}</a>`:'';};
function sample(k){touched=true;const s=C.sample,good=k===s.a;document.querySelectorAll('[data-try]').forEach((b,i)=>{b.disabled=true;b.className=i===s.a?'right':i===k?'wrong':'';if(i===s.a||i===k)b.insertAdjacentHTML('beforeend',`<em>${i===s.a?'정답':'내 답'}</em>`);});$('#tryout').innerHTML=`<strong>${good?'맞았습니다.':'아쉽지만 정답이 아닙니다.'}</strong> ${br(s.w)}`;}
function predict(){const p=C.predict;show('predict',`<h1>${br(p.title)}</h1><p class="lead">${br(p.lead)}</p><form id="pf">${C.domains.map(d=>`<fieldset class="pred"><legend><strong>${esc(d.name)}</strong><span>${esc(d.desc)}</span></legend><div class="nums">${[0,1,2,3,4,5,6].map(n=>`<label><input type="radio" name="${d.id}" value="${n}" required><span>${n}</span></label>`).join('')}</div></fieldset>`).join('')}<section class="notes"><h2>${esc(p.rulesTitle)}</h2><ul class="plain">${p.rules.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section><div class="actions ends"><button type="button" data-go="home">처음으로</button><button class="primary">${esc(p.button)}</button></div></form>`);}
function begin(p){const order=[1,2,3].flatMap(l=>shuffle(C.items.filter(q=>q.lv===l).map(q=>q.id)));st={order,opt:Object.fromEntries(C.items.map(q=>[q.id,shuffle([0,1,2,3])])),ans:{},pred:p,i:0,t0:Date.now(),done:false,c:C};save();}
const boxHTML=q=>q.box?`<div class="box">${q.box.map((t,i)=>i%2?`<p>${br(t)}</p>`:`<h3>${esc(t)}</h3>`).join('')}</div>`:'';
function question(){const id=st.order[st.i],q=item(id),v=st.ans[id],n=run().items.length;show('question',`<div class="bar"><progress max="${n}" value="${Object.keys(st.ans).length}" aria-label="응답 진행"></progress><span>${st.i+1} / ${n}</span></div><form id="qf"><fieldset><legend>${br(q.q)}</legend>${boxHTML(q)}<div class="opts">${st.opt[id].map(k=>`<label class="opt"><input type="radio" name="a" value="${k}" ${v===k?'checked':''}><span>${esc(opts(q)[k])}</span></label>`).join('')}<label class="opt dk"><input type="radio" name="a" value="-1" ${v===-1?'checked':''}><span>모르겠음</span></label></div></fieldset><p id="err" role="alert"></p><div class="actions ends"><button type="button" data-go="home" class="diagnosis-home">진단 첫 화면</button>${st.i?'<button type="button" data-go="prev">이전</button>':''}<button class="primary">${st.i===n-1?'결과 보기':'다음'}</button></div></form>`);}
// 방문 집계(js/visit-count.js)에 시작·완료 사실만 알린다. 응답과 점수는 담지 않는다.
const signal=name=>{if(!preview)dispatchEvent(new CustomEvent('hb-count',{detail:name}));};
function finish(){st.done=true;st.t1??=Date.now();save();signal('diag-done');result();}
// 결과 문구는 총점뿐 아니라 영역·난이도 점수와도 어긋나지 않아야 한다.
function caution(r){const c=run(),t=c.result,nm=id=>c.domains.find(d=>d.id===id).name;if(r.level<2||!r.core.length)return '';
 return `<p class="warn">${r.capped?`점수는 숙련 구간이지만 활용 수준으로 표시했습니다. 숙련은 ${and(nm('V'),nm('S'))}에서도 각각 4개 이상 맞혀야 합니다. `:'다만 '}${r.core.map(d=>`${topic(d.name)} ${d.total}문제${d.correct?` 가운데 ${d.correct}개만 맞혔습니다`:'를 모두 놓쳤습니다'}.`).join(' ')} ${br(t.coreNote)}</p>`;}
const routes={
 U:['01-01','생성형 AI란 무엇인가?','AI에게 맡길 일과 사람이 할 일 나누기'],
 R:['01-04','공무원 표준 프롬프트 작성법','매주 쓰는 표준 지시문 만들기'],
 V:['01-05','AI 결과 검증하는 법','AI 초안의 위험 문장 찾기'],
 S:['01-06','공공업무 AI 안전 활용','AI에 넣어도 되는 정보 가려내기'],
 J:['06-01','우리 업무에서 AI 적용점 찾기','보조금 정산 업무 진단하기']
};
function routeList(domains,example=false){
 const ordered=domains.filter(d=>routes[d.id]).sort((a,b)=>a.correct-b.correct);
 if(!ordered.length)return '';
 const link=(url,label)=>`<a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(label)} ↗</a>`;
 function row(d){
  const [id,lesson,task]=routes[d.id],app=window.HBPath?.appsFor(id)[0]||{title:'실무지원앱',url:'https://happybrain.ai.kr/apps/'};
  return `<div class="study-row"><strong>${esc(d.name)}</strong><dl>
  <dt>학습</dt><dd>${link('../learning/lesson.html?id='+id,lesson)}</dd>
  <dt>실전 연습</dt><dd>${link('../learning/tutor.html?t='+id,task)}</dd>
  <dt>업무 적용</dt><dd data-hb-lesson="${id}" data-limit="1">${link(app.url,app.title)}</dd>
  </dl><p data-hb-tip class="muted">${esc(window.HBPath?.practiceTip?.(id))}</p></div>`;
 }
 const first=ordered[0],count=ordered.filter(d=>d.correct===first.correct).length;
 const title=example?'추천 학습 예시':first.correct===first.total?'실무에서 한 걸음 더':'먼저 연습할 영역';
 const note=first.correct===first.total?'모두 맞혔습니다. 실제 업무와 가까운 주제를 골라 보세요.':count>1?'같은 점수를 받은 영역이 여럿입니다. 업무와 가까운 주제부터 시작하세요.':'가장 적게 맞힌 영역부터 가상 자료로 연습해 보세요.';
 return `<section class="study-next no-print"><h2>${title}</h2><p class="muted">${note}</p>${row(first)}
 ${!example&&ordered.length>1?`<details><summary>다른 영역의 학습과 연습</summary>${ordered.slice(1).map(row).join('')}</details>`:''}
 <p class="muted">각 단계는 새 창에서 열립니다. 답안과 점수는 전달되지 않습니다.</p></section>`;
}
function next(r){const t=run().result,v=r.domains.map(d=>d.correct),lo=Math.min(...v),hi=Math.max(...v),go='<div class="actions no-print"><button data-go="why">해설 보러 가기</button></div>';
 if(lo===6)return '<h2>다음에 해 볼 일</h2><p>모든 문제를 맞혔습니다. 해설의 이유가 내가 고른 이유와 같았는지 확인해 보세요.</p>';
 if(lo===5)return `<h2>다음에 해 볼 일</h2><p>${br(t.tipHigh)}</p>${go}`;
 const low=r.domains.filter(d=>d.correct===lo);return `<h2>${esc(t.tipTitle)}</h2>${hi-lo<3?`<p class="muted">${br(t.tipClose)}</p>`:''}${low.length>2?'<p class="muted">점수가 같은 영역이 여럿이라 앞의 두 영역을 보여 드립니다.</p>':''}${low.slice(0,2).map(d=>`<div class="tip"><strong>${esc(d.name)}</strong><p>${br(d.tip)}</p></div>`).join('')}${go}`;}
function calib(r){const t=run().result,diff=r.predicted-r.total,far=r.domains.filter(d=>Math.abs(d.predicted-d.correct)>=3);
 if(Math.abs(diff)>3)return br(diff>0?t.calibHigh:t.calibLow);if(!far.length)return br(t.calibGood);
 const names=f=>far.filter(f).map(d=>esc(d.name)).join(', '),less=names(d=>d.predicted>d.correct),more=names(d=>d.predicted<d.correct);
 return br(t.calibMixed)+(less?` 예상보다 적게 맞힌 영역은 ${less}입니다.`:'')+(more?` 예상보다 많이 맞힌 영역은 ${more}입니다.`:'');}
const byNote=r=>{const [b,,h]=r.byLevel.map(l=>l.correct);return h-b>=2?'기본 문제보다 심화 문제를 더 많이 맞혔습니다. 기본 문제를 급히 풀지 않았는지 해설에서 확인해 보세요.':b-h>=3?'기본 문제를 더 많이 맞히고, 심화 문제를 더 많이 놓쳤습니다.':'난이도에 따른 차이는 크지 않습니다.';};
// 내 답과 정답을 먼저 보여 주고, 나머지 보기도 왜 아닌지 알려 준다.
function review(q){const v=st.ans[q.id],good=v===0,row=(k,name,text,why)=>`<div class="${k}"><dt>${name}</dt><dd>${esc(text)}${why?`<p>${br(why)}</p>`:''}</dd></div>`;
 return `<details class="rev"${good?'':' data-wrong'}><summary><span class="${good?'ok':'no'}">${good?'정답':v===-1?'모름':'오답'}</span><span class="qid">${q.id}</span><span>${esc(q.q)}</span></summary>${boxHTML(q)}<dl class="ans">${v>0?row('mine','내 답',q.d[v-1],q.r?.[v-1]):''}${row('key',good?'정답 · 내 답':'정답',q.a,q.w)}${[1,2,3].filter(k=>k!==v&&q.r?.[k-1]).map(k=>row('','다른 보기',q.d[k-1],q.r[k-1])).join('')}</dl></details>`;}
const wrongs=()=>[...document.querySelectorAll('.rev[data-wrong]')];
function result(){const c=run(),t=c.result,r=score(c,st.ans,st.pred),L=c.levels[r.level],sec=(st.t1-st.t0)/1000,min=Math.max(1,Math.round(sec/60)),fast=sec/r.n<8,miss=r.n-r.total;
 const ph=x=>`<h2 class="ph">${esc(x)}</h2>`;
 show('result',`<h1>진단 결과</h1><section class="score"><div class="big"><strong>${r.total}</strong><span>/ ${r.n}개 정답</span></div><div><h2>${esc(L.name)} 수준</h2><p>${br(L.text)}</p>${caution(r)}<p class="muted">문제 구성이 달라지면 점수도 조금 달라집니다. 이번 결과라면 ${r.low}~${r.high}개 정도로 볼 수 있습니다.${r.bounds[0]!==r.bounds[1]?` ${and(c.levels[r.bounds[0]].name,c.levels[r.bounds[1]].name)} 수준에 걸쳐 있습니다.`:''}</p></div>${scaleHTML(c.levels,r.level)}</section>
${fast?'<p class="warn">한 문제를 평균 8초 안에 풀었습니다. 문제를 다 읽지 않고 골랐다면 실제 실력과 다르게 나올 수 있습니다.</p>':''}
${tabList('r',['영역별 결과',`문제별 해설${miss?` (놓친 문제 ${miss})`:''}`,t.guideTitle],'진단 결과')}${tabPanels('r',[
`${ph('영역별 결과')}<div class="dres">${r.domains.map(d=>`<div><div class="dl"><strong>${esc(d.name)}</strong><span>${d.correct} / ${d.total}</span></div><div class="track" role="img" aria-label="정답 ${d.correct}개, 예상 ${d.predicted}개"><i style="width:${d.correct/d.total*100}%"></i><b style="left:${d.predicted/d.total*100}%"></b></div></div>`).join('')}</div><p class="muted">${br(t.domainNote)}</p>
${routeList(r.domains)}<h2>예상과 실제</h2><p>예상 ${r.predicted}개, 실제 ${r.total}개입니다. ${calib(r)}</p>${next(r)}<p class="no-print">부서에서 함께 바꿀 업무를 정하려면 <a href="../consulting/ax0-s.html" target="_blank" rel="noopener noreferrer">부서 AI 적용 진단 안내 ↗</a></p>`,
`${ph('문제별 해설')}<p class="muted">${br(t.whyLead)}</p>${miss?`<div class="actions no-print tight"><button data-go="openwrong" aria-expanded="false">놓친 문제 ${miss}개 모두 펼치기</button></div>`:''}${c.domains.map(d=>`<h3 class="rd">${esc(d.name)}</h3>${c.items.filter(q=>q.id[0]===d.id).map(review).join('')}`).join('')}
${feedback()&&t.feedbackText?`<p class="muted no-print fb">${br(t.feedbackText)} ${feedback()}</p>`:''}`,
`${ph(t.guideTitle)}<p>${br(t.scopeNote)}</p>${t.guide.map(x=>`<p>${esc(x)}</p>`).join('')}<h2>난이도별 정답</h2><p class="muted">난이도는 문제를 만들 때 정한 구분입니다. ${byNote(r)}</p><table><tbody>${r.byLevel.map(l=>`<tr><th scope="row">${['기본','응용','심화'][l.lv-1]}</th><td>${l.correct} / ${l.total}</td></tr>`).join('')}<tr><th scope="row">모르겠음</th><td>${r.unknown}개</td></tr><tr><th scope="row">걸린 시간</th><td>약 ${min}분</td></tr></tbody></table>`])}
<div class="actions no-print"><button type="button" data-go="home" class="diagnosis-home">진단 첫 화면</button><button class="primary" data-go="print">결과 인쇄</button><button data-go="reset">결과 지우고 처음으로</button></div>`);}
function openWrong(){const w=wrongs(),on=w.some(d=>!d.open),b=$('[data-go=openwrong]');w.forEach(d=>d.open=on);b.setAttribute('aria-expanded',on);b.textContent=`놓친 문제 ${w.length}개 모두 ${on?'접기':'펼치기'}`;}
// 접어 둔 해설은 인쇄되지 않으므로, 인쇄하는 동안만 놓친 문제를 펼친다.
addEventListener('beforeprint',()=>wrongs().filter(d=>!d.open).forEach(d=>{d.open=true;d.dataset.print='';}));
addEventListener('afterprint',()=>document.querySelectorAll('.rev[data-print]').forEach(d=>{d.open=false;delete d.dataset.print;}));
document.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);if(e.target.id==='pf'){begin(Object.fromEntries([...f].map(([k,v])=>[k,+v])));signal('diag-start');question();}else{if(!f.has('a')){$('#err').textContent='답을 하나 고르세요. 모르면 ‘모르겠음’을 고르면 됩니다.';return;}st.ans[st.order[st.i]]=+f.get('a');if(st.i===run().items.length-1)finish();else{st.i++;save();question();}}});
document.addEventListener('change',e=>{if(e.target.name==='a'){st.ans[st.order[st.i]]=+e.target.value;save();$('#err').textContent='';}});
document.addEventListener('click',e=>{const t=e.target.closest('[data-try]');if(t)return sample(+t.dataset.try);const n=e.target.closest('[data-info]'),b=e.target.closest('[data-tab]');if(n)return info(+n.dataset.info);if(b){const [id,k]=b.dataset.tab.split(':');tab(id,+k);if(id==='i')$('.ibody').scrollTop=0;return;}if(e.target.id==='info')return e.target.close();const g=e.target.closest('[data-go]')?.dataset.go;if(!g)return;({home,predict,resume:()=>st.done?result():question(),prev:()=>{st.i--;save();question();},print:()=>print(),openwrong:openWrong,close:()=>$('#info').close(),why:()=>{tab('r',1);$('#r-t1').scrollIntoView({block:'start'});$('#r-t1').focus({preventScroll:true});},reset:()=>{st=null;sessionStorage.removeItem(KEY);home();}})[g]();});
document.addEventListener('keydown',e=>{const b=e.target.closest?.('[data-tab]'),d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!b||!d)return;e.preventDefault();const [id,k]=b.dataset.tab.split(':'),n=document.querySelectorAll(`[data-tab^="${id}:"]`).length,to=(+k+d+n)%n;tab(id,to);$(`#${id}-t${to}`).focus();});
if(preview){
 // 관리자 화면의 미리보기. 같은 사이트의 부모 창이 보낸 내용만 받고 아무것도 저장하지 않는다.
 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='objective-cms-preview')return;
  try{C=validate(e.data.content);}catch{return;}
  st=null;shell();const v=e.data.view||'home';
  if(v==='home')home();else if(v==='predict')predict();else{begin(Object.fromEntries(C.domains.map(d=>[d.id,4])));if(v==='result'){C.items.forEach((q,i)=>st.ans[q.id]=i%4===3?1:0);st.t1=st.t0+12e5;finish();}else{st.i=Math.max(0,st.order.indexOf(v));question();}}
  if(!$('#cms-preview-label'))document.body.insertAdjacentHTML('afterbegin','<p id="cms-preview-label">관리자 미리보기 · 게시하기 전에는 공개되지 않습니다</p>');});
 parent.postMessage({type:'objective-cms-ready'},location.origin);
}else{
 // 풀던 중에 화면이 새 판으로 바뀌어도 문항은 그대로 두고, 새로 생긴 문구만 기본값으로 채운다.
 try{st=JSON.parse(sessionStorage.getItem(KEY));if(st?.c)st.c=validate(st.c);}catch{}
 // 게시본은 읽기만 한다. 1.2초 안에 오지 않으면 기본 내용으로 먼저 보여 주고, 첫 화면에 그대로 있을 때만 바꾼다.
 const live=import('./cms-api.mjs?v=objective1').then(m=>m.publicObjective()).then(o=>o?validate(o):null).catch(()=>null);
 const use=o=>{if(o&&(!view||view==='home'&&!touched)){C=o;return true;}return false;};
 Promise.race([live,new Promise(r=>setTimeout(r,1200))]).then(o=>{use(o);shell();home();return live;}).then(o=>{if(o&&C!==o&&use(o)){const y=scrollY;shell();home();scrollTo(0,y);}});
}
})();
