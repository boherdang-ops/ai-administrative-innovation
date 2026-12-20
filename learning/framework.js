(() => {
const esc=(s='')=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const nl2br=s=>esc(s||'').replace(/\n/g,'<br>');
const safeUrl=u=>{try{const x=new URL(u);return ['http:','https:'].includes(x.protocol)?x.href:''}catch(e){return ''}};
const qs=new URLSearchParams(location.search);

function legacyAssetHtml(x){
 const a=x.assets||{}, blocks=[];
 if(a.prompt && (a.prompt.title||a.prompt.body)) blocks.push(`<div class="published-block"><b>PROMPT${a.prompt.title?' · '+esc(a.prompt.title):''}</b>${a.prompt.body?`<div class="published-text">${nl2br(a.prompt.body)}</div>`:''}</div>`);
 if(a.template && safeUrl(a.template.url)) blocks.push(`<a class="published-link" target="_blank" rel="noopener" href="${safeUrl(a.template.url)}"><span>FILE</span>${esc(a.template.title||'템플릿 / 파일 열기')} →</a>`);
 if(a.app && safeUrl(a.app.url)) blocks.push(`<a class="published-link" target="_blank" rel="noopener" href="${safeUrl(a.app.url)}"><span>APP</span>${esc(a.app.title||'앱 열기')} →</a>`);
 return blocks.join('');
}
function linksHtml(x){
 const links=(x.links||[]).filter(l=>safeUrl(l.url));
 return links.map(l=>`<a class="published-link" target="_blank" rel="noopener" href="${safeUrl(l.url)}"><span>${esc(l.type||'LINK')}</span>${esc(l.title||l.url)} →</a>`).join('');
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
function blockHtml(raw){
 const b=normalizeBlock(raw),type=b.type,title=esc(b.title),caption=esc(b.caption),url=safeUrl(b.url),body=String(b.body||'').trim();
 const heading=title?`<h3>${title}</h3>`:'';
 if(type==='TEXT'){if(!body)return '';return `<article class="flex-block flex-text"><div class="flex-kind">TEXT</div>${heading}<div class="flex-body">${nl2br(body)}</div></article>`}
 if(type==='NOTICE'){if(!body)return '';return `<aside class="flex-block flex-notice"><div class="flex-kind">NOTICE</div>${heading}<div class="flex-body">${nl2br(body)}</div></aside>`}
 if(type==='CHECKLIST'){const list=checklistHtml(body);if(!list)return '';return `<article class="flex-block flex-check"><div class="flex-kind">CHECKLIST</div>${heading}${list}</article>`}
 if(type==='TABLE'){const table=tableHtml(body);if(!table)return '';return `<article class="flex-block flex-table-block"><div class="flex-kind">TABLE</div>${heading}${table}</article>`}
 if(type==='PROMPT'){if(!body)return '';return `<article class="flex-block flex-prompt"><div class="flex-kind">PROMPT</div>${heading}<pre>${esc(body)}</pre></article>`}
 if(type==='IMAGE'){if(!url)return '';return `<figure class="flex-block flex-image"><div class="flex-kind">IMAGE</div>${heading}<img loading="lazy" src="${url}" alt="${title||caption||'학습 이미지'}">${caption?`<figcaption>${caption}</figcaption>`:''}</figure>`}
 if(type==='VIDEO'){
  if(!url)return '';
  const embed=youtubeEmbed(url);
  if(embed)return `<article class="flex-block flex-video"><div class="flex-kind">VIDEO</div>${heading}<div class="video-frame"><iframe src="${embed}" title="${title||'학습 영상'}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>${caption?`<p class="flex-caption">${caption}</p>`:''}</article>`;
  if(/\.(mp4|webm|ogg)(\?|$)/i.test(url))return `<article class="flex-block flex-video"><div class="flex-kind">VIDEO</div>${heading}<video controls preload="metadata" src="${url}"></video>${caption?`<p class="flex-caption">${caption}</p>`:''}</article>`;
  return `<a class="published-link flex-link" target="_blank" rel="noopener" href="${url}"><span>VIDEO</span>${title||'영상 열기'} →${caption?`<small>${caption}</small>`:''}</a>`;
 }
 if(['LINK','FILE','APP'].includes(type)){if(!url)return '';return `<a class="published-link flex-link" target="_blank" rel="noopener" href="${url}"><span>${type}</span>${title||esc(b.url)} →${caption?`<small>${caption}</small>`:''}</a>`}
 return '';
}
function isMission(b){return b.section==='mission'||String(b.id||'').startsWith('production-mission-');}
function missionHtml(x){const blocks=(x.assets?.blocks||[]).filter(isMission);if(blocks.length)return blocks.map(blockHtml).join('');return blockHtml({type:'TEXT',title:'내 업무에 적용하기',body:'이 학습의 실습 방법을 자신의 업무 한 가지에 적용해 보세요.\n\n1. '+x.title+'에 적용할 업무와 원하는 산출물을 정합니다.\n2. 공개 자료 또는 개인정보 없는 합성 자료로 PRACTICE의 방법을 수행합니다.\n3. 원본과 결과를 비교하고, 수정한 내용과 아직 확인이 필요한 사항을 기록합니다.\n4. 아래 REVIEW 기준으로 최종 산출물을 점검합니다.'});}
function sectionBlocks(x,section){
 const blocks=Array.isArray(x.assets?.blocks)?x.assets.blocks:[];
 return blocks.map(normalizeBlock).filter((b,i)=>b.section===section&&!isMission(blocks[i])).sort((a,b)=>a.order-b.order).map(blockHtml).filter(Boolean).join('');
}
function showResources(id,html){const el=document.getElementById(id);if(!el)return;el.innerHTML=html||'';el.hidden=!html;}

async function render(){
 const D=window.HUB_READY?await window.HUB_READY:window.HUB_DATA;
 if(!D)return;
 const total=D.contents.length;
 const publishedCount=D.contents.filter(x=>x.published).length;
 const hs=document.getElementById('hubStats');if(hs)hs.textContent=`${D.tracks.length} LEARNING TRACKS · ${total} CONTENTS`;
 const ls=document.getElementById('libraryStats');if(ls)ls.textContent=`${total} CORE CONTENTS${publishedCount?` · ${publishedCount} PUBLISHED`:''}`;

 const trackGrid=document.getElementById('trackGrid');
 if(trackGrid) trackGrid.innerHTML=D.tracks.map(t=>`<a class="track-card" href="track.html?t=${encodeURIComponent(t.num)}"><b>${esc(t.num)}</b><h3>${esc(t.name)}</h3><p>${esc(t.desc||'')}</p><small>${t.count} CONTENTS →</small></a>`).join('');

 const tnum=qs.get('t');
 if(document.getElementById('contentList')){
  const t=D.tracks.find(x=>x.num===tnum)||D.tracks[0]; if(!t)return;
  document.title=t.name+' | Learning Hub';
  document.getElementById('trackNo').textContent=`TRACK ${t.num}`;
  document.getElementById('trackName').textContent=t.name;
  document.getElementById('trackDesc').textContent=t.desc||'';
  document.getElementById('trackCount').textContent=`${t.count} CONTENTS`;
  const items=D.contents.filter(x=>x.track===t.num);
  document.getElementById('contentList').innerHTML=items.map(x=>`<a class="content-row ${x.status}" href="lesson.html?id=${encodeURIComponent(x.id)}"><span class="cid">${esc(x.id)}</span><div><h3>${esc(x.title)}</h3><p>${esc(x.summary||'')}</p></div><span class="state">${x.published?'PUBLISHED →':x.status==='open'?'PROTOTYPE OPEN →':'FRAMEWORK →'}</span></a>`).join('')||'<p>공개된 콘텐츠가 아직 없습니다.</p>';
 }

 const lib=document.getElementById('libraryList');
 if(lib){
  const filters=document.getElementById('filters'), input=document.getElementById('search');
  filters.innerHTML=`<button class="active" data-t="all">전체 ${total}</button>`+D.tracks.map(t=>`<button data-t="${esc(t.num)}">${esc(t.num)} ${esc(t.name)}</button>`).join('');
  let filter='all';
  const draw=()=>{const q=input.value.trim().toLowerCase();const arr=D.contents.filter(x=>(filter==='all'||x.track===filter)&&(!q||(x.title+x.trackName+(x.summary||'')).toLowerCase().includes(q)));lib.innerHTML=arr.map(x=>`<a class="library-item ${x.status}" href="lesson.html?id=${encodeURIComponent(x.id)}"><small>${esc(x.id)} · ${esc(x.trackName)}</small><h3>${esc(x.title)}</h3><p>${esc(x.published?(x.summary||'공개 콘텐츠입니다.'):x.status==='open'?'Prototype 콘텐츠가 연결되어 있습니다.':'Framework가 준비되어 있으며 내용은 이후 보완됩니다.')}</p></a>`).join('')||'<p>검색 결과가 없습니다.</p>'};
  filters.onclick=e=>{if(e.target.tagName!=='BUTTON')return;[...filters.children].forEach(b=>b.classList.remove('active'));e.target.classList.add('active');filter=e.target.dataset.t;draw()};
  input.oninput=draw;draw();
 }

 if(document.getElementById('lessonTitle')){
  const id=qs.get('id')||'03-01', x=D.contents.find(c=>c.id===id);
  if(!x){
   document.title='학습 콘텐츠를 찾을 수 없습니다 | Learning Hub';
   document.querySelector('main').innerHTML='<section class="content-shell"><h1>학습 콘텐츠를 찾을 수 없습니다</h1><p>주소가 바뀌었거나 아직 공개되지 않은 콘텐츠입니다. 학습 목록에서 다시 선택해 주세요.</p><a class="button" href="library.html">전체 학습콘텐츠 보기 →</a></section>';
   return;
  }
  document.title=x.title+' | Learning Hub';
  document.getElementById('lessonMeta').textContent=`TRACK ${x.track} · ${x.trackName} / ${x.id}${x.published?' · PUBLISHED':''}`;
  document.getElementById('lessonTitle').textContent=x.title;
  document.getElementById('lessonSummary').textContent=x.published?(x.summary||'공개된 학습콘텐츠입니다.'):x.status==='open'?'Prototype에서 검증한 학습 구조를 공통 Framework로 사용합니다.':x.summary;
  document.getElementById('backTrack').href=`track.html?t=${encodeURIComponent(x.track)}`;
  const note=document.getElementById('lessonNote'); if(note&&x.published){note.querySelector('strong').textContent='CMS PUBLISHED';note.querySelector('p').textContent='이 콘텐츠는 Learning Hub CMS에서 게시된 최신 내용을 표시합니다.'}
  if(x.published){
   const l=x.learning||{};
   document.getElementById('learnText').innerHTML=nl2br(l.learn||'핵심 설명이 아직 입력되지 않았습니다.');
   document.getElementById('exampleText').innerHTML=nl2br(l.example||'사례·예제가 아직 입력되지 않았습니다.');
   document.getElementById('practiceText').textContent='프롬프트, 템플릿, 파일 또는 앱을 활용해 직접 실습합니다.';
   document.getElementById('reviewText').innerHTML=nl2br(l.check||'Tutor Check가 아직 입력되지 않았습니다.');
   showResources('learnAsset',sectionBlocks(x,'learn'));
   showResources('exampleAsset',sectionBlocks(x,'understand'));
   showResources('practiceAsset',[legacyAssetHtml(x),sectionBlocks(x,'practice')].filter(Boolean).join(''));
   showResources('missionAsset',missionHtml(x));
   showResources('reviewAsset',[linksHtml(x),sectionBlocks(x,'review')].filter(Boolean).join(''));
  } else {
   showResources('learnAsset','');showResources('exampleAsset','');showResources('practiceAsset','');showResources('reviewAsset','');showResources('missionAsset','');
  }
  /* 레슨별 실전 연습(tutor.html) 과제: [과제 번호, 제목] */
  const drills={"01-01":[["01-01","AI에게 맡길 일과 사람이 할 일 나누기"]],"01-02":[["01-02","업무에 맞는 AI 기능 고르기"]],"01-03":[["01-03","모호한 지시문 고치기"]],"01-04":[["01-04","매주 쓰는 표준 지시문 만들기"]],"01-05":[["01-05","AI 초안의 위험 문장 찾기"]],"01-06":[["01-06","AI에 넣어도 되는 정보 가려내기"]],"01-07":[["01-07","AI가 읽은 포스터 내용 대조하기"]],"01-08":[["01-08","안내문 초안 고치고 완성하기"]],"02-01":[["02-01","부단체장 보고용 핵심요약 5줄"]],"02-02":[["02-02","사업 논리 연결표"]],"02-03":[["02-03","보도자료 제목 3안과 리드문"]],"02-04":[["02-04","한 문장 결론과 핵심 5줄"],["02-08","의회 행정사무감사 답변 초안"]],"02-05":[["02-05","수요조사 협조문 초안"]],"02-06":[["02-06","결정·후속업무·미결 구분"]],"02-07":[["02-07","민원 회신 초안과 FAQ"]],"03-01":[["03-01","어르신 병원 이동 문제 정의하기"]],"03-02":[["03-02","진료 중단의 원인 따라가기"]],"03-03":[["03-03","두 지역 사례 비교하기"]],"03-04":[["03-04","관점을 바꿔 아이디어 넓히기"]],"03-05":[["03-05","대안 3개 비교 평가하기"]],"03-06":[["03-06","마을택시 시범사업 설계표"]],"03-07":[["03-07","정책기획서 핵심요약 쓰기"]],"03-08":[["03-08","마을택시 이해관계자 지도"]],"03-09":[["03-09","시범사업 성과 정리하기"]],"04-01":[["04-01","민원 데이터 품질부터 점검하기"]],"04-02":[["04-02","숫자와 해석 구분하기"]],"04-03":[["04-03","부시장 보고용 표와 그래프 설계"]],"04-04":[["04-04","행사 참여 데이터 정제하기"],["04-08","지방세 체납 분석과 안내문 초안"]],"04-05":[["04-05","규모가 다른 두 지역 비교하기"]],"04-06":[["04-06","API 조회 결과 정리하기"]],"04-07":[["04-07","보건지소 접근성 판정하기"]],"05-01":[["05-01","군수 보고 발표 흐름 짜기"]],"05-02":[["05-02","청년 특강 채널별 홍보 문안"]],"05-03":[["05-03","30초 숏폼 스토리보드"]],"05-04":[["05-04","간판 개선 지원 카드뉴스 5장"]],"05-05":[["05-05","부시장 3분 브리핑 대본"]],"06-01":[["06-01","보조금 정산 업무 진단하기"]],"06-02":[["06-02","전화 문의 기록 업무 다시 설계하기"]],"06-03":[["06-03","어떤 업무부터 AI를 쓸까"]],"06-04":[["06-04","시험 운영 결과 판정하기"]],"06-05":[["06-05","월간 실적 취합 표준 절차"]],"06-06":[["06-06","4주 시범 확산 계획"]],"07-01":[["07-01","질문마다 조사 방식 고르기"]],"07-02":[["07-02","서로 다른 참여 인원 대조하기"]],"07-03":[["07-03","개정 전후 규정 적용하기"],["07-07","건축 인허가 보완 요구서 초안"]],"07-04":[["07-04","최신 매뉴얼로 답하기"]],"07-05":[["07-05","교육 성과 지표 바로 계산하기"]],"07-06":[["07-06","업무 자료 관리 대장 만들기"]],"08-01":[["08-01","실적 집계 절차와 오류 상태 정하기"]],"08-02":[["08-02","업무별 AI 도구 유형 고르기"]],"08-03":[["08-03","지시 메모를 할 일 대장으로"],["08-07","재난·폭설 상황 보고와 후속 조치"]],"08-04":[["08-04","신청서 접수 자동화 시나리오"]],"08-05":[["08-05","도구 응답 속 숨은 명령 막기"]],"08-06":[["08-06","AI 처리 로그 점검하기"]],"09-01":[["09-01","물품 대여 장부 앱 MVP 정의"]],"09-02":[["09-02","AI에게 줄 개발 요청문 쓰기"]],"09-03":[["09-03","대시보드 숫자 미리 검증하기"]],"09-04":[["09-04","역할별 권한표 만들기"]],"09-05":[["09-05","외부 응답 세 가지 처리하기"]],"09-06":[["09-06","배포 전 점검표 쓰기"]],"10-01":[["10-01","재식별 위험 평가하기"]],"10-02":[["10-02","홍보 포스터용 이미지 이용 검토"]],"10-03":[["10-03","업무별 AI 감독 수준 정하기"]],"10-04":[["10-04","AI 솔루션 도입 비용 검토"]],"10-05":[["10-05","AI 품질 평가와 감사 로그 설계"]],"10-06":[["10-06","90일 AI 확산 로드맵"]]};
  const drillList=drills[x.id]||[];
  if(drillList.length){
   const card=document.createElement('div');card.className='flex-block drill-card';
   const kind=document.createElement('div');kind.className='flex-kind';kind.textContent='실전 연습';
   const intro=document.createElement('div');intro.className='flex-body';intro.textContent='가상 자료로 직접 지시해 보고, AI 결과에서 오류를 찾아 정답과 맞춰 보세요.';
   card.append(kind,intro);
   drillList.forEach(([tid,title])=>{const a=document.createElement('a');a.className='published-link';a.href='tutor.html?t='+encodeURIComponent(tid);a.textContent=title+' →';card.append(a)});
   const area=document.getElementById('practiceAsset');area.append(card);area.hidden=false;
  }
  const workTasks={"02-01":{"task":"report","name":"업무보고"},"02-02":{"task":"plan","name":"추진계획"},"02-03":{"task":"press","name":"보도자료"},"02-04":{"task":"report","name":"업무보고"},"02-05":{"task":"notice","name":"안내·협조 요청"},"02-06":{"task":"meeting","name":"회의록·후속 조치"},"02-07":{"task":"reply","name":"민원·문의 답변"},"03-05":{"task":"compare","name":"자료·대안 비교"},"07-06":{"task":"handover","name":"업무 인수인계"}};
  const workTask=workTasks[x.id];
  if(workTask){
   const bridge=document.createElement('div');bridge.className='asset-card';
   const intro=document.createElement('p');intro.textContent='학습한 방법으로 '+workTask.name+' 문서를 작성하고, 확인된 자료와 대조해 검토하세요. 막힌 부분과 활용 경험도 남길 수 있습니다.';
   const link=document.createElement('a');link.className='button';link.href='../practice/?task='+workTask.task+'&lesson='+encodeURIComponent(x.id);link.textContent=workTask.name+' 실무에 적용하기 →';
   bridge.append(intro,link);document.getElementById('missionAsset').append(bridge);document.getElementById('missionAsset').hidden=false;
  }
  const same=D.contents.filter(c=>c.track===x.track), idx=same.findIndex(c=>c.id===x.id);
  const flowNext=x.published&&x.flow?.next?D.contents.find(c=>c.id===x.flow.next):null;
  const next=flowNext||same[idx+1];
  const nl=document.getElementById('nextLink'); if(next){nl.href=`lesson.html?id=${encodeURIComponent(next.id)}`;nl.textContent=`${next.id} ${next.title} →`}else{nl.href=`track.html?t=${encodeURIComponent(x.track)}`;nl.textContent='Track 전체 보기 →'}
 }
}
render();
})();


