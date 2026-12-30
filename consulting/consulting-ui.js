/* Contact stays on this page; a direct common-principles link opens its disclosure. */
(()=>{'use strict';function openCommon(){if(location.hash==='#common-principles'){const box=document.getElementById('common-principles');if(box instanceof HTMLDetailsElement){box.open=true;box.scrollIntoView();}}}addEventListener('hashchange',openCommon);openCommon();})();

// Keep the overview compact after CMS content is applied; authored terms stay intact.
(()=>{
 function tidy(){
  if(!document.body.classList.contains('consulting-overview'))return;
  const title=document.querySelector('.detail-head h1')?.textContent.trim();
  for(const fold of document.querySelectorAll('.detail-fold')){const sections=[...fold.querySelectorAll('[data-consulting-section]')];fold.hidden=sections.length>0&&sections.every(s=>s.hidden);}

  for(const p of document.querySelectorAll('#consulting-contact>p')){
   const text=p.textContent.trim();
   p.classList.toggle('overview-redundant',text===title||text==='상담에서 대상 업무와 AI 환경·자료 제공 조건을 확인하고, 범위·일정·계약 규모·예산 과목을 협의합니다.');
  }
 }
 document.addEventListener('portal-ready',tidy);
 document.addEventListener('portal-content-applied',tidy);
 addEventListener('hashchange',()=>queueMicrotask(tidy));
 tidy();
})();
