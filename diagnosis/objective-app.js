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
function show(name,html){view=name;$('main').className=name==='home'?'home':'';$('main').innerHTML=html;$('main').focus({preventScroll:true});scrollTo(0,0);}
function shell(){const s=C.site;document.title=s.pageTitle;$('meta[name=description]').content=s.description;
 $('.brand img').src=s.logoUrl||'objective-logo.png';$('.brand span').textContent=s.title;$('.brand').setAttribute('aria-label',s.title+' 첫 화면');
 const nav=s.nav.filter(n=>n.visible);$('#top').innerHTML=nav.length?`<nav aria-label="주 메뉴">${nav.map(n=>`<a href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.label)}</a>`).join('')}</nav>`:`<span>${esc(s.note)}</span>`;
 $('footer .wrap').innerHTML=`<strong>${esc(s.title)}</strong><p>${br(s.footer)}</p>${s.operator?`<p>운영 ${s.operatorUrl?`<a href="${esc(s.operatorUrl)}" target="_blank" rel="noopener">${esc(s.operator)}</a>`:esc(s.operator)}</p>`:''}`;}
const startBtns=(main,ghost)=>st?`<button class="${main}" data-go="resume">${st.done?'지난 결과 보기':'이어서 풀기'}</button><button class="${ghost}" data-go="predict">새로 시작하기</button>`:`<button class="${main}" data-go="predict">${esc(C.home.start)}</button>`;
function home(){const h=C.home,s=C.sample,ex=[5,4,5,3,5];show('home',`<section class="hero"><div class="wrap"><div><h1>${br(h.heroTitle)}</h1><p class="lead">${br(h.heroLead)}</p><div class="actions">${startBtns('gold','ghost')}</div><p class="free">${esc(h.heroFree)}</p></div>
<div class="try"><h2>${esc(s.title)}</h2><p>${br(s.q)}</p>${s.o.map((o,i)=>`<button data-try="${i}"><span>${esc(o)}</span></button>`).join('')}<p id="tryout" aria-live="polite"></p></div></div></section>
<section class="wrap sec"><div class="head"><h2>${esc(h.domainsTitle)}</h2><p>${br(h.domainsText)}</p></div><ul class="domains">${C.domains.map(d=>`<li><strong>${esc(d.name)}</strong><span>${esc(d.desc)}</span></li>`).join('')}</ul></section>
<section class="band"><div class="wrap two"><div><h2>${esc(h.resultTitle)}</h2><p>${br(h.resultLead)}</p><ul class="plain">${h.resultList.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
<figure class="sampleres"><figcaption>결과 화면 예시</figcaption><p class="exs"><strong>22</strong><span>/ 30개 정답<b>${esc(C.levels[2].name)} 수준</b></span></p>${C.domains.map((d,i)=>`<div class="dl"><span>${esc(d.name)}</span><span>${ex[i]} / 6</span></div><div class="track"><i style="width:${ex[i]/6*100}%"></i></div>`).join('')}</figure></div></section>
<section class="wrap sec"><div class="head"><h2>${esc(h.stepsTitle)}</h2></div><ol class="steps">${h.steps.map(x=>`<li><strong>${esc(x.title)}</strong><span>${br(x.text)}</span></li>`).join('')}</ol>
<div class="notes"><h3>${esc(h.notesTitle)}</h3>${h.notes.map(x=>`<p>${esc(x)}</p>`).join('')}</div><div class="actions end">${startBtns('primary','')}</div></section>`);}
function sample(k){touched=true;const s=C.sample,good=k===s.a;document.querySelectorAll('.try button').forEach((b,i)=>{b.disabled=true;b.className=i===s.a?'right':i===k?'wrong':'';if(i===s.a||i===k)b.insertAdjacentHTML('beforeend',`<em>${i===s.a?'정답':'내 답'}</em>`);});$('#tryout').innerHTML=`<strong>${good?'맞았습니다.':'아쉽지만 정답이 아닙니다.'}</strong> ${br(s.w)}`;}
function predict(){const p=C.predict;show('predict',`<h1>${br(p.title)}</h1><p class="lead">${br(p.lead)}</p><form id="pf">${C.domains.map(d=>`<fieldset class="pred"><legend><strong>${esc(d.name)}</strong><span>${esc(d.desc)}</span></legend><div class="nums">${[0,1,2,3,4,5,6].map(n=>`<label><input type="radio" name="${d.id}" value="${n}" required><span>${n}</span></label>`).join('')}</div></fieldset>`).join('')}<div class="actions"><button class="primary">${esc(p.button)}</button><button type="button" data-go="home">처음으로</button></div></form>`);}
function begin(p){const order=[1,2,3].flatMap(l=>shuffle(C.items.filter(q=>q.lv===l).map(q=>q.id)));st={order,opt:Object.fromEntries(C.items.map(q=>[q.id,shuffle([0,1,2,3])])),ans:{},pred:p,i:0,t0:Date.now(),done:false,c:C};save();}
const boxHTML=q=>q.box?`<div class="box">${q.box.map((t,i)=>i%2?`<p>${br(t)}</p>`:`<h3>${esc(t)}</h3>`).join('')}</div>`:'';
function question(){const id=st.order[st.i],q=item(id),v=st.ans[id],n=run().items.length;show('question',`<div class="bar"><progress max="${n}" value="${Object.keys(st.ans).length}" aria-label="응답 진행"></progress><span>${st.i+1} / ${n}</span></div><form id="qf"><fieldset><legend>${br(q.q)}</legend>${boxHTML(q)}<div class="opts">${st.opt[id].map(k=>`<label class="opt"><input type="radio" name="a" value="${k}" ${v===k?'checked':''}><span>${esc(opts(q)[k])}</span></label>`).join('')}<label class="opt dk"><input type="radio" name="a" value="-1" ${v===-1?'checked':''}><span>모르겠음</span></label></div></fieldset><p id="err" role="alert"></p><div class="actions"><button class="primary">${st.i===n-1?'결과 보기':'다음'}</button>${st.i?'<button type="button" data-go="prev">이전</button>':''}</div></form>`);}
// 방문 집계(js/visit-count.js)에 시작·완료 사실만 알린다. 응답과 점수는 담지 않는다.
const signal=name=>{if(!preview)dispatchEvent(new CustomEvent('hb-count',{detail:name}));};
function finish(){st.done=true;st.t1??=Date.now();save();signal('diag-done');result();}
function next(r){const c=run(),lo=Math.min(...r.domains.map(d=>d.correct));if(lo===6)return '<h2>다음에 해 볼 일</h2><p>모든 문제를 맞혔습니다. 해설의 이유가 내가 고른 이유와 같았는지 확인해 보세요.</p>';
 const low=r.domains.filter(d=>d.correct===lo);return `<h2>${esc(c.result.tipTitle)}</h2>${low.length>2?'<p class="muted">여러 영역의 점수가 같아 앞의 두 영역을 먼저 보여 드립니다.</p>':''}${low.slice(0,2).map(d=>`<div class="tip"><strong>${esc(d.name)}</strong><p>${br(d.tip)}</p></div>`).join('')}<div class="actions no-print"><button data-go="why">해설 보러 가기</button></div>`;}
function result(){const c=run(),t=c.result,r=score(c,st.ans,st.pred),L=c.levels[r.level],sec=(st.t1-st.t0)/1000,min=Math.max(1,Math.round(sec/60)),fast=sec/r.n<8,diff=r.predicted-r.total,nm=id=>esc(c.domains.find(d=>d.id===id).name);
 show('result',`<h1>진단 결과</h1><section class="score"><div class="big"><strong>${r.total}</strong><span>/ ${r.n}개 정답</span></div><div><h2>${esc(L.name)} 수준</h2><p>${br(L.text)}</p>${r.capped?`<p class="warn">점수는 숙련 구간에 들었습니다. 다만 숙련 수준은 ‘${nm('V')}’과 ‘${nm('S')}’ 영역에서 각각 4개 이상 맞혀야 하므로 활용 수준으로 표시했습니다.</p>`:''}<p class="muted">문제 구성이 달라지면 점수도 조금 달라집니다. 이번 결과라면 ${r.low}~${r.high}개 정도로 볼 수 있습니다.${r.bounds[0]!==r.bounds[1]?` ‘${esc(c.levels[r.bounds[0]].name)}’과 ‘${esc(c.levels[r.bounds[1]].name)}’ 수준에 걸쳐 있습니다.`:''}</p></div></section>
<div class="scale" aria-hidden="true">${c.levels.map((l,i)=>{const e=i<3?c.levels[i+1].min:31;return `<span style="flex:${e-l.min}" class="${i===r.level?'on':''}">${esc(l.name)}<small>${l.min}~${e-1}</small></span>`;}).join('')}</div>
${fast?'<p class="warn">한 문제를 평균 8초 안에 풀었습니다. 문제를 다 읽지 않고 골랐다면 실제 실력과 다르게 나올 수 있습니다.</p>':''}
<h2>영역별 결과</h2><p class="muted">세로선은 내가 예상한 개수입니다. 영역마다 6문제이므로 1~2개 차이는 크게 여기지 않아도 됩니다.</p><div class="dres">${r.domains.map(d=>`<div><div class="dl"><strong>${esc(d.name)}</strong><span>${d.correct} / ${d.total}</span></div><div class="track" role="img" aria-label="정답 ${d.correct}개, 예상 ${d.predicted}개"><i style="width:${d.correct/d.total*100}%"></i><b style="left:${d.predicted/d.total*100}%"></b></div></div>`).join('')}</div>
${next(r)}<h2>예상과 실제</h2><p>예상 ${r.predicted}개, 실제 ${r.total}개입니다. ${br(Math.abs(diff)<=3?t.calibGood:diff>0?t.calibHigh:t.calibLow)}</p>
<h2>난이도별 정답</h2><p class="muted">난이도는 문제를 만들 때 정한 구분입니다.</p><table><tbody>${r.byLevel.map(l=>`<tr><th scope="row">${['기본','응용','심화'][l.lv-1]}</th><td>${l.correct} / ${l.total}</td></tr>`).join('')}<tr><th scope="row">모르겠음</th><td>${r.unknown}개</td></tr><tr><th scope="row">걸린 시간</th><td>약 ${min}분</td></tr></tbody></table>
<h2 id="why" tabindex="-1">문제별 해설</h2><p class="muted">${br(t.whyLead)}</p>${c.domains.map(d=>`<h3 class="rd">${esc(d.name)}</h3>${c.items.filter(q=>q.id[0]===d.id).map(q=>{const v=st.ans[q.id],good=v===0;return `<details class="rev"><summary><span class="${good?'ok':'no'}">${good?'정답':v===-1?'모름':'오답'}</span>${esc(q.q)}</summary>${boxHTML(q)}${good?'':`<p><strong>내 답</strong> ${v===-1?'모르겠음':esc(opts(q)[v])}</p>`}<p><strong>정답</strong> ${esc(q.a)}</p><p><strong>해설</strong> ${br(q.w)}</p></details>`;}).join('')}`).join('')}
<h2>${esc(t.guideTitle)}</h2>${t.guide.map(x=>`<p>${esc(x)}</p>`).join('')}
<div class="actions no-print"><button class="primary" data-go="print">결과 인쇄</button><button data-go="reset">결과 지우고 처음으로</button></div>`);}
document.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);if(e.target.id==='pf'){begin(Object.fromEntries([...f].map(([k,v])=>[k,+v])));signal('diag-start');question();}else{if(!f.has('a')){$('#err').textContent='답을 하나 고르세요. 모르면 ‘모르겠음’을 고르면 됩니다.';return;}st.ans[st.order[st.i]]=+f.get('a');if(st.i===run().items.length-1)finish();else{st.i++;save();question();}}});
document.addEventListener('change',e=>{if(e.target.name==='a'){st.ans[st.order[st.i]]=+e.target.value;save();$('#err').textContent='';}});
document.addEventListener('click',e=>{const t=e.target.closest('[data-try]');if(t)return sample(+t.dataset.try);const g=e.target.closest('[data-go]')?.dataset.go;if(!g)return;({home,predict,resume:()=>st.done?result():question(),prev:()=>{st.i--;save();question();},print:()=>print(),why:()=>{$('#why').scrollIntoView();$('#why').focus({preventScroll:true});},reset:()=>{st=null;sessionStorage.removeItem(KEY);home();}})[g]();});
if(preview){
 // 관리자 화면의 미리보기. 같은 사이트의 부모 창이 보낸 내용만 받고 아무것도 저장하지 않는다.
 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='objective-cms-preview')return;
  try{C=validate(e.data.content);}catch{return;}
  st=null;shell();const v=e.data.view||'home';
  if(v==='home')home();else if(v==='predict')predict();else{begin(Object.fromEntries(C.domains.map(d=>[d.id,4])));if(v==='result'){C.items.forEach((q,i)=>st.ans[q.id]=i%4===3?1:0);st.t1=st.t0+12e5;finish();}else{st.i=Math.max(0,st.order.indexOf(v));question();}}
  if(!$('#cms-preview-label'))document.body.insertAdjacentHTML('afterbegin','<p id="cms-preview-label">관리자 미리보기 · 게시하기 전에는 공개되지 않습니다</p>');});
 parent.postMessage({type:'objective-cms-ready'},location.origin);
}else{
 try{st=JSON.parse(sessionStorage.getItem(KEY));}catch{}
 // 게시본은 읽기만 한다. 1.2초 안에 오지 않으면 기본 내용으로 먼저 보여 주고, 첫 화면에 그대로 있을 때만 바꾼다.
 const live=import('./cms-api.mjs?v=objective1').then(m=>m.publicObjective()).then(o=>o?validate(o):null).catch(()=>null);
 const use=o=>{if(o&&(!view||view==='home'&&!touched)){C=o;return true;}return false;};
 Promise.race([live,new Promise(r=>setTimeout(r,1200))]).then(o=>{use(o);shell();home();return live;}).then(o=>{if(o&&C!==o&&use(o)){const y=scrollY;shell();home();scrollTo(0,y);}});
}
})();
