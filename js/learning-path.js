// CMS 게시 목록을 한 번 받는다. 강의 번호, 진단 결과, 답안은 전송하지 않는다.
(() => {
  const origin = 'https://happybrain.ai.kr';
  const all = {title:'전체 실무지원앱',url:origin+'/apps/'};
  const names = {
  "privacy-mask": "개인정보 가리기",
  "plain-language": "공공언어 순화기",
  "doc-merge": "공문 여러 장 만들기",
  "doc-check": "공문서 셀프 점검기",
  "minwon-reply": "민원 답변 초안 생성기",
  "minwon-desk": "민원 응대 지식 도우미",
  "press-studio": "보도자료 · 홍보문구 스튜디오",
  "law-diff": "신구 조문 대비표",
  "excel-collect": "엑셀 취합기",
  "travel-cost": "여비 계산기",
  "budget-status": "예산 집행 현황표",
  "request-tracker": "의회 요구자료 관리",
  "deadline-calc": "처리기한·근무일 계산기",
  "data-dashboard": "통계 대시보드",
  "prompt-maker": "프롬프트 도우미",
  "meeting-notes": "회의록 초안 정리기"
};
  const fallback = {"01-01": ["prompt-maker", "doc-check"], "01-02": ["prompt-maker"], "01-03": ["prompt-maker"], "01-04": ["prompt-maker"], "01-05": ["doc-check"], "01-06": ["privacy-mask"], "01-07": ["privacy-mask"], "01-08": ["plain-language", "prompt-maker"], "02-01": ["doc-check"], "02-02": ["prompt-maker"], "02-03": ["press-studio"], "02-04": ["plain-language"], "02-05": ["doc-merge", "doc-check"], "02-06": ["meeting-notes"], "02-07": ["minwon-reply", "minwon-desk"], "03-01": ["prompt-maker"], "03-02": ["data-dashboard"], "03-03": ["law-diff"], "03-04": ["prompt-maker"], "03-05": ["data-dashboard"], "03-06": ["budget-status"], "03-07": ["doc-check"], "03-08": ["minwon-desk"], "03-09": ["data-dashboard"], "04-01": ["excel-collect"], "04-02": ["data-dashboard"], "04-03": ["data-dashboard"], "04-04": ["excel-collect"], "04-05": ["budget-status", "travel-cost"], "04-06": ["data-dashboard"], "04-07": ["data-dashboard"], "05-01": ["prompt-maker"], "05-02": ["press-studio"], "05-03": ["press-studio"], "05-04": ["press-studio"], "05-05": ["plain-language"], "06-01": ["budget-status"], "06-02": ["request-tracker"], "06-03": ["budget-status"], "06-04": ["data-dashboard"], "06-05": ["request-tracker", "deadline-calc"], "06-06": ["meeting-notes"], "07-01": ["prompt-maker"], "07-02": ["law-diff"], "07-03": ["law-diff", "deadline-calc"], "07-04": ["minwon-desk"], "07-05": ["plain-language"], "07-06": ["request-tracker"], "08-01": ["request-tracker"], "08-02": ["minwon-desk"], "08-03": ["prompt-maker"], "08-04": ["doc-merge"], "08-05": ["excel-collect"], "08-06": ["doc-check", "travel-cost"], "09-01": ["prompt-maker"], "09-02": ["prompt-maker"], "09-03": ["data-dashboard"], "09-04": ["privacy-mask"], "09-05": ["data-dashboard"], "09-06": ["doc-check"], "10-01": ["privacy-mask"], "10-02": ["press-studio"], "10-03": ["minwon-desk", "privacy-mask"], "10-04": ["budget-status"], "10-05": ["doc-check"], "10-06": ["meeting-notes"]};
  let live;
  function appsFor(id) {
    const entries = live ? live[id] : fallback[id]?.map(slug => ({title:names[slug],url:origin+'/apps/'+slug+'.html'}));
    return Array.isArray(entries) && entries.length ? entries : [all];
  }
  function refresh() {
    document.querySelectorAll('[data-hb-lesson]').forEach(box => {
      const entries = appsFor(box.dataset.hbLesson);
      const first = box.querySelector('a');
      if (!first) return;
      box.replaceChildren(...entries.slice(0,Number(box.dataset.limit)||2).map(app => {
        const a = first.cloneNode(false);
        a.href = app.url;
        a.textContent = app.title + ' ↗';
        return a;
      }));
    });
  }
  window.HBPath = {appsFor};
  fetch(origin+'/shared/learning-apps.json',{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-cache'})
    .then(r => r.ok ? r.json() : null).then(data => {
      if (data?.version!==1 || !data.lessons || typeof data.lessons !== 'object') return;
      const parsed = Object.create(null);
      for (const [key,entries] of Object.entries(data.lessons)) {
        if (!/^\d\d-\d\d$/.test(key) || !Array.isArray(entries)) continue;
        parsed[key] = entries.filter(a => typeof a.title==='string' && /^https:\/\/happybrain\.ai\.kr\/apps\/[a-z0-9-]+(?:\.html)?$/.test(a.url)).slice(0,2);
      }
      live = parsed;
      refresh();
    }).catch(()=>{}); // 기관망·오프라인에서도 공개 기본 앱으로 연습 가능
})();
