/* Public workshop preferences only. No CMS writes, private input, clipboard or submission. */
(()=>{'use strict';
const key='course.inquiryChoice.v1',P=window.PRACTICE_COPY,E=Course.esc;
const lengths=['','2시간','반일(3.5시간)','1일(7시간)','2일(14시간)','별도 설계'];
const limits={'2시간':95,'반일(3.5시간)':190,'1일(7시간)':380,'2일(14시간)':760};
let queued=false,activeFamily='all',memory=null;
function load(){if(memory)return structuredClone(memory);try{const x=JSON.parse(sessionStorage.getItem(key)||'{}'),seen=new Set();return{courseId:x.courseId||'custom',length:lengths.includes(x.length)?x.length:'',topics:(Array.isArray(x.topics)?x.topics:[]).filter(t=>t&&Object.hasOwn(P.what,t.code)&&!seen.has(t.code)&&seen.add(t.code)).slice(0,19).map(t=>({code:t.code,title:String(t.title||t.code).slice(0,120)}))};}catch{return{courseId:'custom',length:'',topics:[]};}}
function save(x){memory=structuredClone(x);try{sessionStorage.setItem(key,JSON.stringify(x));}catch{}render();}
const minutes=x=>x.topics.reduce((n,t)=>n+(t.code==='AID-03'?190:95),0);
function inquiryURL(x){const u=new URL('https://happybrain.ai.kr/contact/');u.hash='question-panel';u.searchParams.set('workshop','custom');if(x.length)u.searchParams.set('length',x.length);for(const t of x.topics)u.searchParams.append('topic',t.code+'|'+t.title);if(u.href.length>7000){u.searchParams.delete('topic');for(const t of x.topics)u.searchParams.append('topic',t.code+'|'+t.title.slice(0,25));}return u.href;}
function selection(id){const x=load();return x.courseId===id?{length:x.length,topics:x.topics.map(t=>t.title+'('+t.code+')')}:null;}
function status(text){const n=document.querySelector('[data-topic-status]');if(n&&n.textContent!==text)n.textContent=text;}
function text(node,value){if(node&&node.textContent!==value)node.textContent=value;}
function html(node,value){if(node.innerHTML!==value)node.innerHTML=value;}
function render(){const panel=document.querySelector('.topic-builder-summary');if(!panel)return;const x=load(),total=minutes(x),over=limits[x.length]&&total>limits[x.length];
 const list=panel.querySelector('[data-selected-topics]');html(list,x.topics.length?x.topics.map(t=>'<li><span>'+E(t.title)+' <small>'+(t.code==='AID-03'?190:95)+'분</small></span><button type="button" data-inquiry-remove="'+t.code+'" aria-label="'+E(t.title)+' 선택 해제">빼기</button></li>').join(''):'<li class="topic-empty">관심 있는 주제의 ‘선택’ 버튼을 누르세요.</li>');
 text(panel.querySelector('[data-topic-count]'),'선택한 주제 '+x.topics.length+'개');
 text(panel.querySelector('[data-topic-total]'),x.topics.length?'실습 시간 합계 '+total+'분 · 시작·정리 시간 별도':'아직 선택한 주제가 없습니다.');
 panel.querySelector('[data-inquiry-length]').value=x.length;
 const warning=panel.querySelector('[data-topic-time-warning]');warning.hidden=!over;text(warning,over?'선택한 실습 '+total+'분이 희망 교육 길이의 실습 시간('+limits[x.length]+'분)을 넘었습니다. 주제를 줄이거나 교육 길이를 바꾸세요.':'');
 const next=lengths.find(l=>limits[l]>=total),fix=panel.querySelector('[data-topic-time-fix]');fix.hidden=!over;html(fix,over?'<button type="button" data-topic-length-fix="'+E(next||'별도 설계')+'">'+E(next?next+'로 변경':'별도 설계로 변경')+'</button><a href="#topic-selected-list" data-topic-list-focus="">선택 목록에서 주제 줄이기 ↑</a>':'');
 text(panel.querySelector('[data-topic-length-guide]'),x.length&&limits[x.length]?'현재 교육 길이: 실습 합계 '+limits[x.length]+'분 이내. 190분 주제는 나누지 않습니다.':'2시간: 95분 1개 · 반일: 95분 2개 또는 190분 1개 · 1일: 실습 합계 380분 · 2일: 760분');
 if(over)status('교육 길이를 초과했습니다. 아래 해결 방법을 선택한 뒤 상담을 신청하세요.');else status(x.topics.length?x.topics.length+'개 주제를 선택했습니다. 선택 목록을 확인하고 상담을 신청하세요.':'주제를 먼저 고르거나, 주제를 정하기 어려우면 상담부터 진행하세요.');
 for(const a of document.querySelectorAll('a[href]')){if(a.closest('.topic-builder-contact'))continue;let u;try{u=new URL(a.href);}catch{continue;}if(u.origin==='https://happybrain.ai.kr'&&u.pathname==='/contact/'){a.href=inquiryURL(x);a.dataset.topicContext='';a.setAttribute('aria-disabled',String(!!over));}}
 for(const a of panel.querySelectorAll('.topic-help')){a.href=inquiryURL(x);a.dataset.topicContext='';a.setAttribute('aria-disabled',String(!!over));}
 for(const a of panel.querySelectorAll('[data-topic-consult]')){a.href=inquiryURL(x);a.target='_blank';a.rel='noopener';a.setAttribute('aria-disabled',String(!x.topics.length||!!over));text(a,'선택한 주제로 상담 신청 ↗');}
 if(x.length!=='2시간')for(const error of document.querySelectorAll('[data-topic-error]'))error.remove();
 panel.querySelector('[data-inquiry-clear]').disabled=!x.topics.length&&!x.length;
 for(const card of document.querySelectorAll('.practice-topic-card')){const code=card.id.replace('topic-',''),selected=x.topics.some(t=>t.code===code),b=card.querySelector('[data-topic-select]');card.classList.toggle('topic-selected',selected);if(b){b.setAttribute('aria-pressed',String(selected));text(b,selected?'선택됨 · 빼기':'이 주제 선택');}}
 const dock=document.querySelector('.topic-builder-mobile');if(dock){text(dock.querySelector('strong'),'선택 '+x.topics.length+'개');text(dock.querySelector('a'),'선택 목록·상담으로 →');}
}
function mount(){if(location.pathname.includes('/admin/'))return;const groups=document.querySelector('.practice-topic-groups');if(!groups)return;document.body.classList.add('topic-choice-page');
 let builder=document.querySelector('.topic-builder');if(!builder){builder=document.createElement('div');builder.className='topic-builder';groups.before(builder);builder.append(groups);}
 let panel=document.querySelector('.topic-builder-summary');if(!panel){panel=document.createElement('aside');panel.className='topic-builder-summary';panel.id='topic-inquiry-panel';panel.setAttribute('aria-label','선택한 주제와 교육 상담');panel.innerHTML='<h2>2. 선택 목록 확인</h2><p data-topic-count></p><ul id="topic-selected-list" tabindex="-1" data-selected-topics></ul><p class="hint" data-topic-total></p><label for="topic-length">희망 교육 길이 <small>(선택)</small></label><select id="topic-length" data-inquiry-length>'+lengths.map(l=>'<option value="'+E(l)+'">'+E(l||'아직 정하지 않았습니다')+'</option>').join('')+'</select><p class="hint" data-topic-length-guide></p><p class="topic-time-warning" data-topic-time-warning role="status" hidden></p><div class="topic-time-fix" data-topic-time-fix hidden></div><button type="button" data-inquiry-clear>선택 초기화</button><div class="topic-builder-contact"></div><p class="topic-status" data-topic-status role="status" aria-live="polite"></p>';builder.append(panel);}
 const contact=document.querySelector('.topic-contact');if(contact&&contact.parentElement!==panel.querySelector('.topic-builder-contact'))panel.querySelector('.topic-builder-contact').append(contact);
 if(contact&&!contact.querySelector('[data-topic-consult]')){const link=contact.querySelector('a[href*="happybrain.ai.kr/contact/"]');if(link)link.dataset.topicConsult='';}
 let nav=document.querySelector('.topic-family-nav');if(!nav){nav=document.createElement('nav');nav.className='topic-family-nav';nav.setAttribute('aria-label','업무 분야별 주제 보기');builder.before(nav);}const families=[...groups.querySelectorAll('.practice-topic-group')].map(g=>{const family=g.querySelector('.practice-topic-card')?.id.replace('topic-','').split('-')[0];if(family)g.id='topic-group-'+family;return{family,title:g.querySelector('h2')?.textContent||''};}).filter(x=>x.family);
 const signature=JSON.stringify(families);if(nav.dataset.signature!==signature){html(nav,'<button type="button" data-topic-family="all">전체 19개</button>'+families.map(x=>'<button type="button" data-topic-family="'+x.family+'">'+E(x.title)+'</button>').join(''));nav.dataset.signature=signature;}for(const b of nav.querySelectorAll('[data-topic-family]'))b.setAttribute('aria-pressed',String(activeFamily===b.dataset.topicFamily));
 for(const group of groups.querySelectorAll('.practice-topic-group'))group.hidden=activeFamily!=='all'&&group.id!=='topic-group-'+activeFamily;
 for(const card of groups.querySelectorAll('.practice-topic-card')){const code=card.id.replace('topic-','');if(!Object.hasOwn(P.what,code))continue;let button=card.querySelector('[data-topic-select]');if(!button){button=document.createElement('button');button.type='button';button.dataset.topicSelect=code;button.setAttribute('aria-label',card.querySelector('h3').textContent+' 선택');card.append(button);}const dl=card.querySelector('dl');if(dl&&!card.querySelector('.topic-extra')){const extras=[...dl.children].slice(2);if(extras.length){const d=document.createElement('details');d.className='topic-extra';d.innerHTML='<summary>과정·준비 조건</summary><dl></dl>';d.querySelector('dl').append(...extras);button.before(d);}}}
 let dock=document.querySelector('.topic-builder-mobile');if(!dock){dock=document.createElement('aside');dock.className='topic-builder-mobile';dock.setAttribute('aria-label','선택 목록으로 이동');dock.innerHTML='<strong></strong><a class="button" href="#topic-inquiry-panel"></a>';document.body.append(dock);}
 // Detailed pedagogy and timing remain available, but never interrupt choosing.
 const intro=document.querySelector('.topic-introduction');if(intro&&intro.previousElementSibling!==builder)builder.after(intro);
 if(document.querySelector('.topic-direct-rules'))for(const old of document.querySelectorAll('.planning-rules')){const wrap=old.closest('.topic-reference');(wrap||old).remove();}

 render();
}
function queue(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;mount();});}
document.addEventListener('change',event=>{if(!event.target.matches('[data-inquiry-length]'))return;const x=load();x.length=event.target.value;save(x);});
document.addEventListener('click',event=>{if(event.target.closest('[data-workshop-list]')){event.preventDefault();document.getElementById('workshop-details')?.scrollIntoView({block:'start'});return;}if(event.target.closest('[data-topic-list-focus]')){document.querySelector('[data-selected-topics] button')?.focus();}
 const b=event.target.closest('button'),a=event.target.closest('[data-topic-consult],[data-topic-context]');if(a&&a.getAttribute('aria-disabled')==='true'){event.preventDefault();status(load().topics.length?'주제를 줄이거나 교육 길이를 바꾼 뒤 상담을 신청하세요.':'주제를 먼저 고르세요. 정하기 어려우면 아래 ‘주제를 정하기 어려우면 상담부터’으로 문의하세요.');return;}if(!b)return;
 if(b.hasAttribute('data-topic-family')){activeFamily=b.dataset.topicFamily;mount();return;}
 const x=load();if(b.hasAttribute('data-topic-length-fix')){x.length=b.dataset.topicLengthFix;save(x);return;}if(b.hasAttribute('data-topic-select')){const code=b.dataset.topicSelect;if(x.topics.some(t=>t.code===code))x.topics=x.topics.filter(t=>t.code!==code);else{if(code==='AID-03'&&x.length==='2시간'){status('이 주제는 190분입니다. 교육 길이를 반일 이상으로 바꾼 뒤 선택하세요.');const message=b.closest('.practice-topic-card').querySelector('[data-topic-error]')||document.createElement('p');message.dataset.topicError='';message.setAttribute('role','alert');message.textContent='190분 주제는 2시간 교육에 넣지 않습니다. 교육 길이를 바꾸세요.';b.after(message);return;}x.topics.push({code,title:b.closest('.practice-topic-card').querySelector('h3').textContent});}x.courseId='custom';save(x);}
 if(b.hasAttribute('data-inquiry-remove')){x.topics=x.topics.filter(t=>t.code!==b.dataset.inquiryRemove);save(x);}
 if(b.hasAttribute('data-inquiry-clear')){save({courseId:'custom',length:'',topics:[]});status('선택을 초기화했습니다.');}
});
new MutationObserver(queue).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});document.addEventListener('portal-ready',queue);queue();
window.CourseInquiry={selection,courseControls:()=>'',inquiryURL};
})();
