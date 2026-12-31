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
  const fallback = {
  "01-01": [
    "prompt-maker",
    "doc-check"
  ],
  "01-02": [
    "prompt-maker"
  ],
  "01-03": [
    "prompt-maker"
  ],
  "01-04": [
    "prompt-maker"
  ],
  "01-05": [
    "doc-check"
  ],
  "01-06": [
    "privacy-mask"
  ],
  "01-07": [
    "press-studio",
    "privacy-mask"
  ],
  "01-08": [
    "plain-language"
  ],
  "02-01": [
    "doc-check"
  ],
  "02-02": [
    "prompt-maker"
  ],
  "02-03": [
    "press-studio"
  ],
  "02-04": [
    "plain-language"
  ],
  "02-05": [
    "doc-check",
    "doc-merge"
  ],
  "02-06": [
    "meeting-notes"
  ],
  "02-07": [
    "minwon-reply",
    "minwon-desk"
  ],
  "03-01": [
    "prompt-maker"
  ],
  "03-02": [
    "data-dashboard"
  ],
  "03-03": [
    "prompt-maker"
  ],
  "03-04": [
    "prompt-maker"
  ],
  "03-05": [
    "data-dashboard"
  ],
  "03-06": [
    "budget-status"
  ],
  "03-07": [
    "doc-check"
  ],
  "03-08": [
    "prompt-maker",
    "minwon-desk"
  ],
  "03-09": [
    "data-dashboard"
  ],
  "04-01": [
    "excel-collect"
  ],
  "04-02": [
    "data-dashboard"
  ],
  "04-03": [
    "data-dashboard"
  ],
  "04-04": [
    "excel-collect"
  ],
  "04-05": [
    "data-dashboard",
    "budget-status"
  ],
  "04-06": [
    "data-dashboard"
  ],
  "04-07": [
    "data-dashboard"
  ],
  "05-01": [
    "prompt-maker"
  ],
  "05-02": [
    "press-studio"
  ],
  "05-03": [
    "press-studio"
  ],
  "05-04": [
    "press-studio"
  ],
  "05-05": [
    "plain-language"
  ],
  "06-01": [
    "budget-status"
  ],
  "06-02": [
    "minwon-desk"
  ],
  "06-03": [
    "prompt-maker",
    "budget-status"
  ],
  "06-04": [
    "data-dashboard"
  ],
  "06-05": [
    "excel-collect",
    "request-tracker"
  ],
  "06-06": [
    "meeting-notes"
  ],
  "07-01": [
    "prompt-maker"
  ],
  "07-02": [
    "data-dashboard"
  ],
  "07-03": [
    "law-diff",
    "travel-cost"
  ],
  "07-04": [
    "minwon-desk"
  ],
  "07-05": [
    "plain-language",
    "data-dashboard"
  ],
  "07-06": [
    "meeting-notes",
    "request-tracker"
  ],
  "08-01": [
    "excel-collect",
    "request-tracker"
  ],
  "08-02": [
    "minwon-desk"
  ],
  "08-03": [
    "prompt-maker",
    "meeting-notes"
  ],
  "08-04": [
    "deadline-calc",
    "doc-merge"
  ],
  "08-05": [
    "prompt-maker",
    "privacy-mask"
  ],
  "08-06": [
    "doc-check",
    "privacy-mask"
  ],
  "09-01": [
    "prompt-maker",
    "request-tracker"
  ],
  "09-02": [
    "prompt-maker"
  ],
  "09-03": [
    "data-dashboard"
  ],
  "09-04": [
    "privacy-mask"
  ],
  "09-05": [
    "data-dashboard"
  ],
  "09-06": [
    "prompt-maker",
    "doc-check"
  ],
  "10-01": [
    "privacy-mask"
  ],
  "10-02": [
    "press-studio"
  ],
  "10-03": [
    "minwon-desk",
    "privacy-mask"
  ],
  "10-04": [
    "budget-status"
  ],
  "10-05": [
    "doc-check",
    "data-dashboard"
  ],
  "10-06": [
    "meeting-notes"
  ]
};
  const tips = {
  "prompt-maker": "가상 업무의 대상과 조건을 바꿔 지시문을 비교하세요. 결과의 사실관계는 원자료로 확인하세요.",
  "doc-check": "가상 문서의 표기와 문장을 점검하세요. 원자료를 함께 넣으면 숫자와 날짜를 맞춰 볼 수 있습니다. 인용과 사실관계는 직접 확인하세요.",
  "privacy-mask": "가상 문서에서 식별 정보를 찾아보세요. 가린 뒤에도 조합하면 알아볼 수 있는 정보가 남는지 확인하세요.",
  "plain-language": "안내문을 쉬운 말로 다듬고 대상과 예외 조건이 그대로인지 확인하세요.",
  "meeting-notes": "가상 메모에서 결정 사항과 후속 조치를 나누고 담당자와 기한을 대조하세요.",
  "press-studio": "공개된 사실로 채널별 초안을 만들고 날짜·수치와 이미지 사용 권한을 확인하세요.",
  "minwon-reply": "가상 민원으로 답변을 작성하고 근거 없는 약속이 섞이지 않았는지 확인하세요.",
  "minwon-desk": "가상 문의의 핵심어로 답변을 찾고 현재 적용되는 기관 기준과 비교하세요.",
  "doc-merge": "가상 명단과 서식으로 공문을 만들고 수신처와 항목이 서로 맞는지 확인하세요.",
  "excel-collect": "예시 파일을 취합하고 빠진 기관과 합계가 맞지 않는 행을 확인하세요.",
  "data-dashboard": "공개 수치로 그래프를 만들고 단위·비교 기준·분모가 맞는지 점검하세요.",
  "budget-status": "가상 예산의 집행률과 잔액을 확인하고 계산에 쓴 항목을 원자료와 대조하세요.",
  "request-tracker": "가상 목록의 부서별 제출 상태를 비교하고 중복·누락을 확인하세요.",
  "deadline-calc": "예시 접수일로 기한을 계산하고 기준일과 공휴일 설정을 확인하세요.",
  "law-diff": "두 판의 조문을 나란히 놓고 바뀐 문구를 확인하세요. 적용 시점과 예외는 원문에서 확인하세요.",
  "travel-cost": "가상 출장으로 일비와 운임을 계산하고 적용된 기준과 기관 규정을 대조하세요."
};
  let live;
  function appsFor(id) {
    const entries = live ? live[id] : fallback[id]?.map(slug => ({title:names[slug],tip:tips[slug],url:origin+'/apps/'+slug+'.html'}));
    return Array.isArray(entries) && entries.length ? entries : [all];
  }
  function refresh() {
    document.querySelectorAll('[data-hb-lesson]').forEach(box => {
      const entries = appsFor(box.dataset.hbLesson);
      const first = box.querySelector('a');
      if (!first) return;
      const hint=(box.closest('.study-row')||box.parentElement).querySelector('[data-hb-tip]');
      if(hint) hint.textContent=practiceTip(box.dataset.hbLesson);
      box.replaceChildren(...entries.slice(0,Number(box.dataset.limit)||2).map(app => {
        const a = first.cloneNode(false);
        a.href = app.url;
        a.textContent = app.title + ' ↗';
        return a;
      }));
    });
  }
  function practiceTip(id) {
    const value=appsFor(id)[0].tip;
    return typeof value==='string' ? value : '';
  }
  window.HBPath = {appsFor,practiceTip};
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
