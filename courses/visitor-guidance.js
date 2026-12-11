/* Display-only guidance. Course/CMS records and print selections stay unchanged. */
(()=>{'use strict';
function directionParticle(label){
 const last=String(label).trim().replace(/[)\]}'"”’]+$/u,'').at(-1);
 const code=last?.codePointAt(0),jong=code>=0xac00&&code<=0xd7a3?(code-0xac00)%28:0;
 return jong!==0&&jong!==8?'으로':'로';
}
function listingText(value){
 return String(value??'').replace(/\b(?:DOC|XLS|PLN|AID)-\d{2}(?:[·,]\d{2})*\b[\s·:]*/g,'')
  .replace(/\(\s*\)/g,'').replace(/\s+\)/g,')').replace(/ {2,}/g,' ').trim();
}
function preparationHTML(courseId){
 if(!/^(?:C0[1-5]|P[1-4])$/.test(courseId))return '';
 const device=courseId==='C01'
  ?'C01은 기존 안내대로 본인 스마트기기로 실습합니다. PC 실습 과정을 함께 편성할 때는 인터넷이 되는 PC실과 1인 1PC를 준비합니다.'
  :'인터넷이 되는 PC실과 1인 1PC를 준비합니다.';
 return '<aside class="preparation-panel" aria-labelledby="preparation-heading"><h2 id="preparation-heading">교육 전 준비 사항</h2><ul>'+
  ['<strong>실습 기기</strong> '+device,
   '<strong>AI 서비스 접속</strong> 기관 보안 담당자에게 교육에 쓸 AI 서비스 접속 허용 여부를 확인합니다.',
   '<strong>사용 계정</strong> 교육에 사용할 개인 또는 기관 계정을 준비하고 로그인 가능 여부를 확인합니다.',
   '<strong>파일 저장</strong> 실습 파일 저장 위치와 사용 가능한 저장 방식을 기관 기준에 맞춰 미리 정합니다.',
   '<strong>교육 전 사전 점검</strong> '+(/^(P1|P3)$/.test(courseId)?'실제 사용할 기기에서 서비스 접속·로그인·파일 저장을 점검합니다.':'실제 사용할 기기에서 서비스 접속·로그인·파일 저장을 점검하고, 아래 과정별 준비 조건도 함께 확인합니다.')]
  .map(line=>'<li>'+line+'</li>').join('')+(courseId==='P2'?'<li><strong>엑셀 자동 취합 기능</strong> 실습 PC의 엑셀에서 파워 쿼리(자동 취합 기능)를 쓸 수 있어야 합니다. 교육 전 사전 점검에서 함께 확인합니다.</li>':courseId==='P4'?'<li><strong>AI 도우미 저장 기능·브라우저</strong> 교육에 쓸 AI 서비스에서 자료와 지침을 저장해 두는 기능을 쓸 수 있어야 합니다. 모든 실습 PC에서 브라우저로 도구를 여는지 교육 전 사전 점검에서 확인합니다.</li>':'')+'</ul></aside>';
}
window.CourseVisitor={directionParticle,listingText,preparationHTML};
})();
