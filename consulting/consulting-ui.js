/* Contact stays on this page; a direct common-principles link opens its disclosure. */
(()=>{'use strict';function openCommon(){if(location.hash==='#common-principles'){const box=document.getElementById('common-principles');if(box instanceof HTMLDetailsElement){box.open=true;box.scrollIntoView();}}}addEventListener('hashchange',openCommon);openCommon();})();

// Keep the overview compact after CMS content is applied; authored terms stay intact.
(()=>{
 const file=location.pathname.split('/').pop();
 const product=({'':'overview','index.html':'overview','ax0-s.html':'ax0-s','ax1.html':'ax1'})[file];
 function connectInquiry(){
  const contact=document.querySelector('#consulting-contact:not([hidden])');
  const actions=contact?.querySelector('.direct-contact');
  const template=contact?.querySelector('.inquiry-template');
  const link=template?.querySelector('a[href^="https://happybrain.ai.kr/contact/"]');
  if(!product||!actions||!link||link.closest('[hidden]'))return;
  const url=new URL(link.href);
  if(url.pathname!=='/contact/'||url.search||!['','#question-toggle','#question-panel'].includes(url.hash))return;
  // Pass only the public product identifier. Keep the optional local copy template.
  url.searchParams.set('consulting',product);
  url.hash='question-panel';
  link.href=url.href;
  if(link.textContent.trim()==='홈페이지 질문하기 열기 ↗')link.textContent='웹으로 상담 ↗';
  actions.append(link);
  const summary=template.querySelector('summary');
  if(summary?.textContent.trim()==='홈페이지 질문하기 양식 이용')summary.textContent='문의 내용 예시와 복사';
  const intro=template.querySelector('p');
  if(intro?.textContent.trim()==='아래 내용을 복사해 홈페이지 ‘질문하기’의 문의 내용에 붙여넣을 수 있습니다.')intro.textContent='웹 상담에서는 컨설팅 이름이 자동으로 입력됩니다. 아래 예시를 복사해 문의 내용을 작성해도 됩니다.';
  for(const p of contact.querySelectorAll(':scope > p')){
   if(p.textContent.startsWith('전화 또는 이메일로 부서와 대상 업무'))p.textContent=p.textContent.replace('전화 또는 이메일로','전화, 이메일 또는 웹 양식으로');
  }
 }
 function connectExample(){
  if(product!=='ax1')return;
  const summary=document.querySelector('.product-summary');
  const example=document.querySelector('.consulting-web-body [data-consulting-section="3"]');
  const current=summary?.querySelector('[data-example-link]');
  if(!summary||!example||example.closest('[hidden]')||!example.querySelector('table')||!example.textContent.includes('가상 예시')||!example.textContent.includes('증빙')){
   current?.remove();
   return;
  }
  example.id='settlement-example';
  example.tabIndex=-1;
  if(!current){
   const link=document.createElement('a');
   link.dataset.exampleLink='';
   link.href='#settlement-example';
   link.textContent='정산 검토 전후 비교 보기 · 가상 예시 ↓';
   link.addEventListener('click',event=>{
    if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey)example.closest('details').open=true;
   });
   summary.append(link);
  }
 }
 function revealExample(){
  if(location.hash!=='#settlement-example')return;
  const example=document.getElementById('settlement-example');
  if(!example||!document.querySelector('[data-example-link]'))return;
  example.closest('details').open=true;
  example.focus({preventScroll:true});
  example.scrollIntoView({block:'start'});
 }
 function tidy(){
  if(!document.body.classList.contains('consulting-overview'))return;
  const title=document.querySelector('.detail-head h1')?.textContent.trim();
  for(const fold of document.querySelectorAll('.detail-fold')){const sections=[...fold.querySelectorAll('[data-consulting-section]')];fold.hidden=sections.length>0&&sections.every(s=>s.hidden);}
  connectInquiry();
  connectExample();

  for(const p of document.querySelectorAll('#consulting-contact>p')){
   const text=p.textContent.trim();
   p.classList.toggle('overview-redundant',text===title||text==='상담에서 대상 업무와 AI 환경·자료 제공 조건을 확인하고, 범위·일정·계약 규모·예산 과목을 협의합니다.');
  }
 }
 document.addEventListener('portal-ready',()=>{tidy();revealExample();});
 document.addEventListener('portal-content-applied',tidy);
 addEventListener('hashchange',()=>queueMicrotask(()=>{tidy();revealExample();}));
 tidy();
 revealExample();
})();
