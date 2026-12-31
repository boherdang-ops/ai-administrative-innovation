(() => {
const esc=(s='')=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const nl2br=s=>esc(s||'').replace(/\n/g,'<br>');
const safeUrl=u=>{try{const x=new URL(u);return ['http:','https:'].includes(x.protocol)?x.href:''}catch(e){return ''}};
const qs=new URLSearchParams(location.search);

/* 레슨별 실전 연습(tutor.html) 과제: [과제 번호, 제목] */
  const drills={"01-01":[["01-01","AI에게 맡길 일과 사람이 할 일 나누기"]],"01-02":[["01-02","업무에 맞는 AI 기능 고르기"]],"01-03":[["01-03","모호한 지시문 고치기"]],"01-04":[["01-04","매주 쓰는 표준 지시문 만들기"]],"01-05":[["01-05","AI 초안의 위험 문장 찾기"]],"01-06":[["01-06","AI에 넣어도 되는 정보 가려내기"]],"01-07":[["01-07","AI가 읽은 포스터 내용 대조하기"]],"01-08":[["01-08","안내문 초안 고치고 완성하기"]],"02-01":[["02-01","부단체장 보고용 핵심요약 5줄"]],"02-02":[["02-02","사업 논리 연결표"]],"02-03":[["02-03","보도자료 제목 3안과 리드문"]],"02-04":[["02-04","한 문장 결론과 핵심 5줄"],["02-08","의회 행정사무감사 답변 초안"]],"02-05":[["02-05","수요조사 협조문 초안"]],"02-06":[["02-06","결정·후속업무·미결 구분"]],"02-07":[["02-07","민원 회신 초안과 FAQ"]],"03-01":[["03-01","어르신 병원 이동 문제 정의하기"]],"03-02":[["03-02","진료 중단의 원인 따라가기"]],"03-03":[["03-03","두 지역 사례 비교하기"]],"03-04":[["03-04","관점을 바꿔 아이디어 넓히기"]],"03-05":[["03-05","대안 3개 비교 평가하기"]],"03-06":[["03-06","마을택시 시범사업 설계표"]],"03-07":[["03-07","정책기획서 핵심요약 쓰기"]],"03-08":[["03-08","마을택시 이해관계자 지도"]],"03-09":[["03-09","시범사업 성과 정리하기"]],"04-01":[["04-01","민원 데이터 품질부터 점검하기"]],"04-02":[["04-02","숫자와 해석 구분하기"]],"04-03":[["04-03","부시장 보고용 표와 그래프 설계"]],"04-04":[["04-04","행사 참여 데이터 정제하기"],["04-08","지방세 체납 분석과 안내문 초안"]],"04-05":[["04-05","규모가 다른 두 지역 비교하기"]],"04-06":[["04-06","API 조회 결과 정리하기"]],"04-07":[["04-07","보건지소 접근성 판정하기"]],"05-01":[["05-01","군수 보고 발표 흐름 짜기"]],"05-02":[["05-02","청년 특강 채널별 홍보 문안"]],"05-03":[["05-03","30초 숏폼 스토리보드"]],"05-04":[["05-04","간판 개선 지원 카드뉴스 5장"]],"05-05":[["05-05","부시장 3분 브리핑 대본"]],"06-01":[["06-01","보조금 정산 업무 진단하기"]],"06-02":[["06-02","전화 문의 기록 업무 다시 설계하기"]],"06-03":[["06-03","어떤 업무부터 AI를 쓸까"]],"06-04":[["06-04","시험 운영 결과 판정하기"]],"06-05":[["06-05","월간 실적 취합 표준 절차"]],"06-06":[["06-06","4주 시범 확산 계획"]],"07-01":[["07-01","질문마다 조사 방식 고르기"]],"07-02":[["07-02","서로 다른 참여 인원 대조하기"]],"07-03":[["07-03","개정 전후 규정 적용하기"],["07-07","건축 인허가 보완 요구서 초안"]],"07-04":[["07-04","최신 매뉴얼로 답하기"]],"07-05":[["07-05","교육 성과 지표 바로 계산하기"]],"07-06":[["07-06","업무 자료 관리 대장 만들기"]],"08-01":[["08-01","실적 집계 절차와 오류 상태 정하기"]],"08-02":[["08-02","업무별 AI 도구 유형 고르기"]],"08-03":[["08-03","지시 메모를 할 일 대장으로"],["08-07","재난·폭설 상황 보고와 후속 조치"]],"08-04":[["08-04","신청서 접수 자동화 시나리오"]],"08-05":[["08-05","도구 응답 속 숨은 명령 막기"]],"08-06":[["08-06","AI 처리 로그 점검하기"]],"09-01":[["09-01","물품 대여 장부 앱 MVP 정의"]],"09-02":[["09-02","AI에게 줄 개발 요청문 쓰기"]],"09-03":[["09-03","대시보드 숫자 미리 검증하기"]],"09-04":[["09-04","역할별 권한표 만들기"]],"09-05":[["09-05","외부 응답 세 가지 처리하기"]],"09-06":[["09-06","배포 전 점검표 쓰기"]],"10-01":[["10-01","재식별 위험 평가하기"]],"10-02":[["10-02","홍보 포스터용 이미지 이용 검토"]],"10-03":[["10-03","업무별 AI 감독 수준 정하기"]],"10-04":[["10-04","AI 솔루션 도입 비용 검토"]],"10-05":[["10-05","AI 품질 평가와 감사 로그 설계"]],"10-06":[["10-06","90일 AI 확산 로드맵"]]};
const trackGoals = {
 '07':'정책 자료의 출처와 개정일을 확인하고, 부서에서 다시 찾을 수 있게 정리합니다.',
 '08':'반복 업무를 단계로 나누고 AI에 맡길 일과 담당자가 승인할 일을 구분합니다.',
 '09':'작은 업무용 앱을 설계하고 데이터와 권한을 점검한 뒤 배포를 준비합니다.',
 '10':'AI 도입 전 보안과 비용을 검토하고, 도입 후 품질과 책임을 관리하는 기준을 세웁니다.'
};
const trackGoal=t=>t.desc?.trim()==='신규 학습 운영 초안' ? trackGoals[t.num]||'' : t.desc||'';
const blockLabel=type=>({APP:'앱',LINK:'관련 자료',FILE:'파일',ARTICLE:'읽을거리',VIDEO:'영상',TEMPLATE:'서식'}[type]||'관련 자료');
const cleanTitle=title=>String(title||'').replace(/^MISSION\s*·\s*/i,'').replace(/\.(png|jpe?g|webp)$/i,'');
function outcome(x){
 const block=x.assets?.blocks?.find(isMission);
 return block?.body?.match(/^-\s*최종 결과물\s*[:：]\s*(.+)/m)?.[1]||cleanTitle(block?.title)||'학습한 방법을 적용한 업무 초안과 결과 점검표';
}
const safety='<p class="safety-note"><b>입력 전 확인</b> 공개가 허용된 자료나 가상 사례만 사용하세요. 개인정보·민원 원문·비공개 문서·인증키는 입력하지 마세요.</p>';
// Narrow corrections to legacy examples only. New CMS copy is rendered as written.
function practiceCopy(s){
 return String(s||'')
  .replace('정책기획서, 민원답변 초안','정책기획서, 가상 민원답변 초안')
  .replace('검증할 문서 내용을 붙여넣고 ChatGPT에서','검증할 가상 문서 내용을 붙여넣고 기관에서 허용한 AI에서')
  .replace('정리되지 않은 업무 메모, 기초 자료, 민원 내역 등을 붙여넣으세요','공개된 기초 자료나 가상의 업무 메모를 붙여넣으세요')
  .replace('요약할 보고서, 상급기관 지침, 용역보고서, 민원자료 등의 원문','요약할 공개 보고서나 가상 문서')
  .replace('민원인이 작성한 원문 또는 문의 요지 기재','가상 민원 사례의 문의 요지 기재')
  .replace('실제 접수된 민원 중','가상 민원 중')
  .replace('접수 민원 내용을 입력하고','가상 민원 요지를 입력하고')
  .replace('현재 가지고 있는 통계 수치, 민원 내역, 현장 관찰 결과','공개된 통계 수치, 가상 민원 요약, 가상 관찰 결과')
  .replace('현재 확인된 통계 수치, 민원 내용, 현장 관찰 사실','공개된 통계 수치, 가상 민원 요약, 가상 관찰 사실')
  .replace('관련 통계, 민원 내용, 현장 관찰 자료','공개 통계, 가상 민원 요약, 가상 현장 관찰 자료')
  .replace('현재 확보한 통계·민원·현장 자료','공개 통계와 가상 민원·현장 자료')
  .replace('현재 확보한 통계나 민원·현장 관찰 자료','공개 통계와 가상 민원·현장 관찰 자료')
  .replace('선정한 현안과 보유 데이터를 입력하고 ChatGPT에서','선정한 현안과 공개 통계 또는 가상 자료를 입력하고 기관에서 허용한 AI에서')
  .replace('정책문제와 보유 근거를 입력하고 ChatGPT에서','정책문제와 공개 통계 또는 가상 근거를 입력하고 기관에서 허용한 AI에서');
}
/* 지시문 상자: 처음에는 앞부분만 보이고, 복사 단추는 전체를 복사한다. */
function promptHtml(title,body){
 const text=practiceCopy(body).trim();
 return `<article class="flex-block prompt-card"><div class="prompt-head"><div><div class="flex-kind">실습 지시문</div>${title?`<h3>${esc(cleanTitle(title))}</h3>`:''}</div>${text?'<button type="button" class="copy-prompt">지시문 복사</button>':''}</div>${text?`${safety}<div class="prompt-text">${esc(text)}</div><button type="button" class="prompt-toggle" aria-expanded="false">지시문 전체 보기</button>`:''}</article>`;
}
/* 긴 글: 첫 문단만 먼저 보이고 나머지는 눌러서 펼친다. */
function proseHtml(text,label){
 const parts=String(text||'').split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean);
 const html=list=>list.map(p=>`<p>${nl2br(p)}</p>`).join('');
 let lead=1;
 while(lead<parts.length&&parts.slice(0,lead).join('').length<150)lead++;
 const rest=parts.slice(lead);
 if(rest.join('').length<200)return html(parts);
 return html(parts.slice(0,lead))+`<details class="lesson-more"><summary><span class="when-closed">${label} 이어서 읽기<small>문단 ${rest.length}개</small></span><span class="when-open">${label} 접기</span></summary>${html(rest)}</details>`;
}
const labeled=line=>line.match(/^(?:-|\d+\.)\s*([^:：]{1,40})[:：]\s*(.+)$/);
/* 정해진 형식([제목] 아래 '- 항목: 내용')이면 표와 순서로 정리하고, 아니면 원문 그대로 보여 준다. */
function missionBody(body){
 const lines=String(body||'').split('\n').map(l=>l.trim()).filter(Boolean);
 const start=lines.findIndex(l=>/^\[.+\]$/.test(l));
 if(start<0||lines.slice(start).some(l=>!/^\[.+\]$/.test(l)&&!labeled(l)))return `<div class="flex-body">${nl2br(body)}</div>`;
 let html=lines.slice(0,start).map(l=>`<p>${esc(l)}</p>`).join('');
 for(let i=start;i<lines.length;){
  const name=lines[i++].slice(1,-1),rows=[];
  while(i<lines.length&&!/^\[.+\]$/.test(lines[i]))rows.push(labeled(lines[i++]));
  html+=`<h4>${esc(name)}</h4>`+(name.includes('단계')
   ?`<ol class="step-list">${rows.map(r=>`<li><b>${esc(r[1])}</b>${esc(r[2])}</li>`).join('')}</ol>`
   :`<dl class="fact-list">${rows.map(r=>`<div><dt>${esc(r[1])}</dt><dd>${esc(r[2])}</dd></div>`).join('')}</dl>`);
 }
 return html;
}
function reviewBody(text){
 const [list,...key]=String(text||'').split(/\n?\[핵심 메시지\]\n?/);
 const lines=list.split('\n').map(l=>l.trim()).filter(Boolean),rows=lines.map(labeled);
 if(!rows.length||rows.some(r=>!r)||key.length>1)return `<p>${nl2br(text)}</p>`;
 return `<ol class="step-list review-list">${rows.map(r=>`<li><b>${esc(r[1])}</b>${esc(r[2])}</li>`).join('')}</ol>`+
  (key[0]?.trim()?`<div class="key-message"><b>핵심 메시지</b><p>${nl2br(key[0].trim())}</p></div>`:'');
}
function legacyAssetHtml(x){
 const a=x.assets||{}, blocks=[];
 if(a.prompt && (a.prompt.title||a.prompt.body)) blocks.push(promptHtml(a.prompt.title,a.prompt.body));
 if(a.template && safeUrl(a.template.url)) blocks.push(`<a class="published-link" target="_blank" rel="noopener" href="${safeUrl(a.template.url)}"><span>파일</span>${esc(a.template.title||'템플릿 / 파일 열기')} →</a>`);
 if(a.app && safeUrl(a.app.url)) blocks.push(`<a class="published-link" target="_blank" rel="noopener" href="${safeUrl(a.app.url)}"><span>앱</span>${esc(a.app.title||'앱 열기')} →</a>`);
 return blocks.join('');
}
function linksHtml(x){
 const links=(x.links||[]).filter(l=>safeUrl(l.url));
 return links.map(l=>`<a class="published-link" target="_blank" rel="noopener" href="${safeUrl(l.url)}"><span>${esc(blockLabel(l.type))}</span>${esc(l.title||l.url)} →</a>`).join('');
}
function normalizeBlock(b={},i=0){return {section:b.section||'learn',type:String(b.type||'TEXT').toUpperCase(),title:b.title||'',body:b.body||'',url:b.url||'',caption:b.caption||'',order:Number(b.order)||i+1}}
function checklistHtml(body){const items=String(body||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);return items.length?`<ul class="flex-checklist">${items.map(x=>`<li>${esc(x.replace(/^[-•□☐]\s*/,''))}</li>`).join('')}</ul>`:''}
function tableHtml(body){
 const rows=String(body||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(line=>line.includes('|')?line.split('|'):line.split('\t')).map(r=>r.map(x=>x.trim()).filter((x,i,a)=>!(i===0&&x==='')&&!(i===a.length-1&&x===''))).filter(r=>r.length);
 if(!rows.length)return '';
 const max=Math.max(...rows.map(r=>r.length));
 const normalized=rows.map(r=>[...r,...Array(max-r.length).fill('')]);
 const head=normalized[0], bodyRows=normalized.slice(1);
 return `<div class="flex-table-wrap"><table class="flex-table"><thead><tr>${head.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead>${bodyRows.length?`<tbody>${bodyRows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>`:''}</table></div>`;
}
function youtubeEmbed(url){
 try{
  const u=new URL(url),host=u.hostname.replace(/^www\./,'');let id='';
  if(host==='youtu.be')id=u.pathname.split('/').filter(Boolean)[0]||'';
  else if(host==='youtube.com'||host==='m.youtube.com')id=u.searchParams.get('v')||((u.pathname.startsWith('/shorts/')||u.pathname.startsWith('/embed/'))?u.pathname.split('/')[2]:'');
  if(!id||!/^[A-Za-z0-9_-]{6,}$/.test(id))return '';
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`;
 }catch(e){return ''}
}
/* 수업 그림 원본(PNG)은 장당 4MB가 넘어 learning/images/의 WebP 사본을 먼저 씁니다. 사본이 없는 새 그림은 원본으로 바뀝니다.
   사본 만들기: python scripts/make-lesson-images.py */
const imageCopy=url=>{const m=url.match(/\/site-assets\/learning\/([\w-]+\/[\w-]+)\.(?:png|jpe?g)$/i);return m?`images/${m[1]}.webp`:url};
function blockHtml(raw){
 const b=normalizeBlock(raw),type=b.type,title=esc(cleanTitle(b.title)),caption=esc(b.caption),url=safeUrl(b.url),body=String(b.body||'').trim();
 const heading=title?`<h3>${title}</h3>`:'';
 if(type==='TEXT'){if(!body)return '';return `<article class="flex-block flex-text">${heading}<div class="flex-body">${nl2br(body)}</div></article>`}
 if(type==='NOTICE'){if(!body)return '';return `<aside class="flex-block flex-notice"><div class="flex-kind">참고</div>${heading}<div class="flex-body">${nl2br(body)}</div></aside>`}
 if(type==='CHECKLIST'){const list=checklistHtml(body);if(!list)return '';return `<article class="flex-block flex-check"><div class="flex-kind">점검 항목</div>${heading}${list}</article>`}
 if(type==='TABLE'){const table=tableHtml(body);if(!table)return '';return `<article class="flex-block flex-table-block">${heading}${table}</article>`}
 if(type==='PROMPT'){if(!body)return '';return promptHtml(b.title,body)}
 if(type==='IMAGE'){if(!url)return '';const src=imageCopy(url);return `<figure class="flex-block flex-image"><div class="image-head">${heading}<a href="${src}" target="_blank" rel="noopener">크게 보기 ↗</a></div><img loading="lazy" width="2752" height="1536" data-original="${url}" onload="this.removeAttribute('width');this.removeAttribute('height')" onerror="this.onerror=null;this.src=this.closest('figure').querySelector('a').href=this.dataset.original" src="${src}" alt="${title||caption||'학습 이미지'}">${caption?`<figcaption>${caption}</figcaption>`:''}</figure>`}
 if(type==='VIDEO'){
  if(!url)return '';
  const embed=youtubeEmbed(url);
  if(embed)return `<article class="flex-block flex-video"><div class="flex-kind">영상</div>${heading}<div class="video-frame"><iframe src="${embed}" title="${title||'학습 영상'}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>${caption?`<p class="flex-caption">${caption}</p>`:''}</article>`;
  if(/\.(mp4|webm|ogg)(\?|$)/i.test(url))return `<article class="flex-block flex-video"><div class="flex-kind">영상</div>${heading}<video controls preload="metadata" src="${url}"></video>${caption?`<p class="flex-caption">${caption}</p>`:''}</article>`;
  return `<a class="published-link flex-link" target="_blank" rel="noopener" href="${url}"><span>영상</span>${title||'영상 열기'} →${caption?`<small>${caption}</small>`:''}</a>`;
 }
 if(['LINK','FILE','APP'].includes(type)){if(!url)return '';return `<a class="published-link flex-link" target="_blank" rel="noopener" href="${url}"><span>${esc(blockLabel(type))}</span>${title||esc(b.url)} →${caption?`<small>${caption}</small>`:''}</a>`}
 return '';
}
function isMission(b){return b.section==='mission'||String(b.id||'').startsWith('production-mission-');}
function missionHtml(x){
 const blocks=(x.assets?.blocks||[]).filter(isMission);
 const copy=x.assets?.prompt?.body?'<div class="mission-copy"><button type="button" class="copy-prompt">지시문 복사</button><a href="#lessonPractice">실습 지시문 보기</a></div>':'';
 if(blocks.length)return blocks.map(b=>{
  const body=practiceCopy(b.body).replace(/위에 제시된/g,'3단계에 있는');
  return String(b.type||'TEXT').toUpperCase()==='TEXT'&&body.trim()
   ?`<article class="flex-block mission-card">${b.title?`<h3>${esc(cleanTitle(b.title))}</h3>`:''}${missionBody(body)}${copy}</article>`
   :blockHtml({...b,body});
 }).join('');
 return blockHtml({type:'TEXT',title:'내 업무에 적용하기',body:'이 학습의 실습 방법을 자신의 업무 한 가지에 적용해 보세요.\n\n1. '+x.title+'에 적용할 업무와 원하는 산출물을 정합니다.\n2. 공개 자료 또는 개인정보 없는 합성 자료로 앞에서 익힌 방법을 수행합니다.\n3. 원본과 결과를 비교하고, 수정한 내용과 아직 확인이 필요한 사항을 기록합니다.\n4. 아래 점검 기준으로 최종 산출물을 점검합니다.'});}
function sectionBlocks(x,section,pick=()=>true){
 const blocks=Array.isArray(x.assets?.blocks)?x.assets.blocks:[];
 return blocks.map(normalizeBlock).filter((b,i)=>b.section===section&&!isMission(blocks[i])&&pick(b)).sort((a,b)=>a.order-b.order).map(blockHtml).filter(Boolean).join('');
}
const icon=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const icons={
 prompt:icon('M4 5h16v11H9l-5 4zM8 9h8M8 12h5'),
 file:icon('M12 4v10m-4-4 4 4 4-4M5 19h14'),
 drill:icon('M9 4h6v3H9zM9 5H6v15h12V5h-3M9 13l2 2 4-4'),
 app:icon('M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z')
};
/* 수업 본문은 다섯 단계 가운데 고른 단계만 보여 준다. 주소 끝의 #이름으로 단계를 바로 열 수 있다. */
function lessonSteps(){
 const menu=document.getElementById('lessonMenu'), body=document.getElementById('lessonBody');
 const tabs=[...menu.children], panels=tabs.map(t=>document.getElementById(t.getAttribute('aria-controls')));
 const prev=document.getElementById('stepPrev'), next=document.getElementById('stepNext');
 const name=i=>tabs[i]?.querySelector('.full').textContent;
 let now=0, landing=null;
 const show=i=>{
  now=i;landing=null;
  tabs.forEach((t,n)=>{t.setAttribute('aria-selected',String(n===i));t.tabIndex=n===i?0:-1});
  panels.forEach((p,n)=>{p.hidden=n!==i});
  prev.hidden=i===0;prev.textContent='← '+(name(i-1)||'');
  next.hidden=i===tabs.length-1;next.textContent='다음 단계 · '+(name(i+1)||'')+' →';
 };
 const find=hash=>{
  const target=hash.length>1&&document.getElementById(decodeURIComponent(hash.slice(1)));
  const i=target?panels.findIndex(p=>p.contains(target)):-1;
  return i<0?null:{i,target};
 };
 const go=(i,target=panels[i],always=false)=>{
  show(i);
  history.replaceState(null,'','#'+target.id);
  // 메뉴만 바꿀 때는 이미 지나친 경우에만 단계 첫머리로 올린다.
  const line=parseFloat(getComputedStyle(target).scrollMarginTop)||0;
  if(always||target.getBoundingClientRect().top<line-1)target.scrollIntoView({block:'start',behavior:'instant'});
 };
 menu.onclick=e=>{const i=tabs.indexOf(e.target.closest('[role=tab]'));if(i>=0)go(i)};
 menu.onkeydown=e=>{
  const step={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
  const i=step?(now+step+tabs.length)%tabs.length:e.key==='Home'?0:e.key==='End'?tabs.length-1:-1;
  if(i<0)return;
  e.preventDefault();go(i);tabs[i].focus({preventScroll:true});
 };
 const move=i=>{go(i);panels[i].querySelector('h2').focus({preventScroll:true})};
 prev.onclick=()=>move(now-1);
 next.onclick=()=>move(now+1);
 document.querySelector('main').addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]'), to=a&&find(a.getAttribute('href'));
  if(to){e.preventDefault();go(to.i,to.target,true);return}
  const copy=e.target.closest('.copy-prompt');
  if(copy){copyPrompt(copy);return}
  const toggle=e.target.closest('.prompt-toggle');
  if(toggle){
   const card=toggle.closest('.prompt-card'), open=card.classList.toggle('open');
   toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'지시문 접기':'지시문 전체 보기';
   if(!open&&card.getBoundingClientRect().top<0)card.scrollIntoView({block:'start',behavior:'instant'});
  }
 });
 addEventListener('hashchange',()=>{const to=find(location.hash);if(to)go(to.i,to.target,true)});
 // 붙박이 메뉴가 공통 머리글에 가리지 않게 머리글 높이만큼 내린다.
 const place=()=>{
  const height=document.querySelector('integrated-site-header')?.offsetHeight||0;
  document.documentElement.style.setProperty('--lesson-top',height+'px');
  if(height&&landing){landing.scrollIntoView({block:'start',behavior:'instant'});landing=null}
 };
 new ResizeObserver(place).observe(document.body);place();
 // 인쇄할 때는 다섯 단계와 접힌 글을 모두 펼친다.
 let closed=[];
 addEventListener('beforeprint',()=>{panels.forEach(p=>{p.hidden=false});closed=[...body.querySelectorAll('details:not([open])')];closed.forEach(d=>{d.open=true})});
 addEventListener('afterprint',()=>{closed.forEach(d=>{d.open=false});show(now)});
 const first=find(location.hash);
 show(first?first.i:0);
 if(first){
  // 주소로 단계를 바로 연 경우: 머리글이 나중에 들어오면 위치를 한 번 더 맞춘다.
  landing=first.target;
  addEventListener('wheel',()=>{landing=null},{once:true,passive:true});
  addEventListener('touchstart',()=>{landing=null},{once:true,passive:true});
  requestAnimationFrame(()=>first.target.scrollIntoView({block:'start',behavior:'instant'}));
 }
}
async function copyPrompt(button){
 const source=(button.closest('.prompt-card')||document).querySelector('.prompt-text');
 if(!source)return;
 let done=true;
 try{await navigator.clipboard.writeText(source.textContent)}
 catch(e){
  const box=document.createElement('textarea');box.value=source.textContent;box.style.cssText='position:fixed;opacity:0';
  document.body.append(box);box.select();done=document.execCommand('copy');box.remove();button.focus({preventScroll:true});
 }
 if(!done){
  const card=source.closest('.prompt-card');
  if(!card.classList.contains('open'))card.querySelector('.prompt-toggle').click();
  getSelection().selectAllChildren(source);
 }
 button.textContent=done?'복사했습니다':'선택된 글을 복사하세요';
 button.setAttribute('aria-live','polite');
 clearTimeout(button.timer);button.timer=setTimeout(()=>{button.textContent='지시문 복사'},2000);
}
function showResources(id,html){const el=document.getElementById(id);if(!el)return;el.innerHTML=html||'';el.hidden=!html;}


function renderSearch(D){
 const lib=document.getElementById('libraryList'), input=document.getElementById('search');
 const filters=document.getElementById('filters'), count=document.getElementById('searchCount');
 const fold=value=>value.normalize('NFKC').toLowerCase().replace(/[\s·,./_-]/g,'');
 const aliases=[
  ['엑셀','excel','csv','스프레드시트'], ['파워포인트','발표자료','ppt'],
  ['지시문','프롬프트'],['민원답변','민원회신','질의회신','민원응대'],
  ['인수인계','지식자산','업무자료관리'],['가짜정보','환각','사실확인','검증'],
  ['개인정보','정보보호','보안'],['결재','업무보고','간부보고','보고서']
 ];
 const index=D.contents.map(x=>({
  x, goal:outcome(x),
  words:fold([x.id,x.title,x.trackName,x.summary,outcome(x),...(drills[x.id]||[]).map(d=>d[1])].join(' '))
 }));
 filters.innerHTML=`<button type="button" data-t="all">전체 ${D.contents.length}</button>`+D.tracks.map(t=>`<button type="button" data-t="${esc(t.num)}">${esc(t.num)} ${esc(t.name)}</button>`).join('');
 let filter='all';
 const draw=()=>{
  const query=fold(input.value);
  const terms=aliases.find(group=>group.includes(query))||[query];
  const words=input.value.trim().split(/\s+/).map(fold);
  const matches=index.filter(({x,words:haystack})=>(filter==='all'||x.track===filter)&&
   (!query||terms.some(w=>haystack.includes(w))||words.every(w=>haystack.includes(w))));
  for(const b of filters.children){
   const active=b.dataset.t===filter;
   b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));
  }
  count.textContent=matches.length?`수업 ${matches.length}개`:'일치하는 수업이 없습니다. 다른 업무명으로 검색해 보세요.';
  lib.innerHTML=matches.map(({x,goal})=>`<a class="library-item open" href="lesson.html?id=${encodeURIComponent(x.id)}"><small>${esc(x.id)} · ${esc(x.trackName)}</small><h3>${esc(x.title)}</h3><p>${esc(goal)}</p></a>`).join('')||'<button class="button" type="button" id="resetSearch">전체 수업 보기</button>';
  const reset=document.getElementById('resetSearch');
  if(reset)reset.onclick=()=>{filter='all';input.value='';draw();input.focus()};
 };
 filters.onclick=e=>{if(e.target.tagName==='BUTTON'){filter=e.target.dataset.t;draw()}};
 input.oninput=draw;
 input.form.onsubmit=e=>{e.preventDefault();draw();count.scrollIntoView({block:'center'})};
 draw();
}

async function render(){
 const D=await window.HUB_READY;
 if(!D||D.unavailable){
  document.querySelector('main').innerHTML='<section class="content-shell"><h1>수업을 불러오지 못했습니다</h1><p>연결을 확인하고 다시 시도해 주세요. 가상 자료로 실전 연습을 먼저 해도 좋습니다.</p><button class="button" type="button" id="retryLessons">다시 시도</button> <a class="button" href="tutor.html">실전 연습 →</a></section>';
  document.getElementById('retryLessons').onclick=()=>location.reload();
  return;
 }
 if(document.getElementById('contentList')){
  const t=D.tracks.find(x=>x.num===qs.get('t'))||(!qs.has('t')&&D.tracks[0]);
  if(!t){
   document.querySelector('main').innerHTML='<section class="content-shell"><h1>학습 분야를 찾을 수 없습니다</h1><a class="button" href="library.html">전체 수업 보기 →</a></section>';
   return;
  }
  document.title=t.name+' | Learning Hub';
  document.getElementById('trackNo').textContent=`학습 분야 ${t.num}`;
  document.getElementById('trackName').textContent=t.name;
  document.getElementById('trackDesc').textContent=trackGoal(t);
  document.getElementById('trackCount').textContent=`수업 ${t.count}개`;
  const items=D.contents.filter(x=>x.track===t.num);
  document.getElementById('contentList').innerHTML=items.map(x=>`<a class="content-row open" href="lesson.html?id=${encodeURIComponent(x.id)}"><span class="cid">${esc(x.id)}</span><div><h3>${esc(x.title)}</h3><p>${esc(outcome(x))}</p></div><span class="state">${esc(x.time)} · 수업 보기 →</span></a>`).join('')||'<p>공개된 수업이 아직 없습니다.</p>';
 }
 if(document.getElementById('libraryList')){
  document.getElementById('libraryStats').textContent=`학습 분야 ${D.tracks.length}개`;
  renderSearch(D);
 }
 if(document.getElementById('lessonTitle')){
  const id=qs.get('id')||'03-01', x=D.contents.find(c=>c.id===id);
  if(!x){
   document.title='학습 콘텐츠를 찾을 수 없습니다 | Learning Hub';
   document.querySelector('main').innerHTML='<section class="content-shell"><h1>학습 콘텐츠를 찾을 수 없습니다</h1><p>주소가 바뀌었거나 아직 공개되지 않은 콘텐츠입니다. 학습 목록에서 다시 선택해 주세요.</p><a class="button" href="library.html">전체 학습콘텐츠 보기 →</a></section>';
   return;
  }
  document.title=x.title+' | Learning Hub';
  document.getElementById('lessonMeta').textContent=`${x.trackName} · ${x.id}`;
  document.getElementById('lessonTitle').textContent=x.title;
  document.getElementById('lessonSummary').textContent=x.summary;
  const timing=document.getElementById('lessonTime');
  timing.textContent=[x.level,x.time].filter(Boolean).join(' · ');
  timing.hidden=!timing.textContent;
  document.getElementById('backTrack').href=`track.html?t=${encodeURIComponent(x.track)}`;
  document.getElementById('lessonGoal').textContent=outcome(x);
  document.getElementById('lessonNote').hidden=false;
  document.getElementById('lessonBody').hidden=false;
  const l=x.learning||{};
  const isImage=b=>b.type==='IMAGE', notImage=b=>!isImage(b);
  document.getElementById('learnText').innerHTML=proseHtml(l.learn,'설명');
  document.getElementById('exampleText').innerHTML=proseHtml(l.example,'사례');
  showResources('learnFigure',sectionBlocks(x,'learn',isImage));
  showResources('exampleFigure',sectionBlocks(x,'understand',isImage));
  document.getElementById('practiceText').textContent='예시를 따라 해 본 뒤, 가상 업무 자료로 직접 결과를 확인하세요.';
  document.getElementById('reviewText').innerHTML=reviewBody(l.check);
  showResources('learnAsset',sectionBlocks(x,'learn',notImage));
  showResources('exampleAsset',sectionBlocks(x,'understand',notImage));
  showResources('practiceAsset',[legacyAssetHtml(x),sectionBlocks(x,'practice')].filter(Boolean).join(''));
  showResources('missionAsset',safety+missionHtml(x));
  showResources('reviewAsset',[linksHtml(x),sectionBlocks(x,'review')].filter(Boolean).join(''));
  const drillList=drills[x.id]||[];
  const actions=document.getElementById('lessonActions');
  const path=document.getElementById('lessonPath');
  const addLink=(parent,url,text,cls='')=>{
   const a=document.createElement('a');a.className=cls;a.href=url;a.textContent=text;
   if(parent.dataset.hbLesson||safeUrl(url)){a.target='_blank';a.rel='noopener noreferrer'}
   parent.append(a);
  };
  const addAction=(url,icon,text,cls='')=>{addLink(actions,url,text,cls);actions.lastElementChild.insertAdjacentHTML('afterbegin',icons[icon])};
  addAction('#lessonPractice','prompt','실습 지시문 보기','main');
  const template=safeUrl(x.assets?.template?.url);
  if(template)addAction(template,'file','서식 받기');
  if(drillList.length){
   const drillUrl=id=>'tutor.html?t='+encodeURIComponent(id);
   addAction(drillUrl(drillList[0][0]),'drill','실전 연습');
   const card=document.createElement('div');card.className='flex-block drill-card';
   const heading=document.createElement('h3');heading.textContent='실전 연습으로 검증하기';
   const intro=document.createElement('p');intro.textContent='가상 자료와 AI 초안을 대조해 오류를 찾아보세요. 외부 AI 없이도 연습할 수 있습니다.';
   card.append(heading,intro);
   drillList.forEach(([tid,title])=>addLink(card,drillUrl(tid),title+' →','published-link'));
   path.append(card);
  }
  const apps=(window.HBPath?.appsFor(x.id)||[{title:'전체 실무지원앱',url:'https://happybrain.ai.kr/apps/'}]).filter(app=>safeUrl(app.url));
  if(apps.length){
   const card=document.createElement('div');card.className='flex-block app-card';
   const heading=document.createElement('h3');heading.textContent='실무지원앱으로 적용하기';
   card.append(heading);
   const links=document.createElement('div');links.dataset.hbLesson=x.id;
   apps.forEach(app=>addLink(links,safeUrl(app.url),app.title+' ↗','published-link'));
   const tip=document.createElement('p');tip.dataset.hbTip='';
   tip.textContent=window.HBPath?.practiceTip?.(x.id)||'';
   const ask=document.createElement('p');ask.append('적용하다 막히면 ');
   const askLink=document.createElement('a');askLink.href='../practice/?lesson='+encodeURIComponent(x.id);askLink.textContent='실무 상담에 물어보세요 →';ask.append(askLink);
   card.append(links,tip,ask);
   path.append(card);
   addAction('#lessonPath','app','실무지원앱');
  }
  path.hidden=!path.children.length;
  const same=D.contents.filter(c=>c.track===x.track), idx=same.findIndex(c=>c.id===x.id);
  const flowNext=x.published&&x.flow?.next?D.contents.find(c=>c.id===x.flow.next):null;
  const next=flowNext||same[idx+1];
  const nl=document.getElementById('nextLink'); if(next){nl.href=`lesson.html?id=${encodeURIComponent(next.id)}`;nl.textContent=`${next.id} ${next.title} →`}else{nl.href=`track.html?t=${encodeURIComponent(x.track)}`;nl.textContent='같은 분야 수업 보기 →'}
  lessonSteps();
 }
}
render();
})();


