/* Inquiry handoff stays client-side. Nothing is sent until the visitor uses the external form or email. */
(()=>{'use strict';
 document.addEventListener('click',async event=>{
  const copy=event.target.closest('[data-copy-inquiry]');
  if(copy){
   const panel=copy.closest('.course-contact,.consulting-contact'),field=document.getElementById(copy.dataset.copyInquiry),status=panel?.querySelector('[data-copy-status]');
   try{await navigator.clipboard.writeText(field.value);if(status)status.textContent='문의 내용을 복사했습니다. 웹 문의 양식을 열어 ‘질문하기’의 문의 내용에 붙여넣어 주세요.';}
   catch{const details=field.closest('details');if(details)details.open=true;field.focus();field.select();if(status)status.textContent='자동 복사를 사용할 수 없습니다. 선택된 문의 내용을 직접 복사해 주세요.';}
  }
  if(event.target.closest('[data-course-summary]')){document.body.classList.add('course-summary-print');window.print();}
 });
 const updateOffset=()=>{const bar=document.querySelector('.course-quick-actions');document.documentElement.style.setProperty('--course-action-height',(bar?.getBoundingClientRect().height||0)+'px');};new MutationObserver(updateOffset).observe(document.getElementById('app')||document.body,{childList:true});addEventListener('resize',updateOffset);updateOffset();
 let printedGroups=[];addEventListener('beforeprint',()=>{printedGroups=[...document.querySelectorAll('details.group-introduction,details.practice-extra')].map(d=>[d,d.open]);for(const [d] of printedGroups)d.open=true;});
 addEventListener('afterprint',()=>{document.body.classList.remove('course-summary-print');for(const [d,open] of printedGroups)d.open=open;printedGroups=[];});
})();
