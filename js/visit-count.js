// 방문·이용 횟수 집계 (교육 안내·Learning Hub·실무지원·역량진단 공용)
// scripts/build-site.sh 가 배포할 때 각 페이지에 자동으로 넣습니다.
// 이름·답안·입력 내용은 보내지 않고 항목 이름만 보냅니다. 같은 브라우저는 항목마다 하루 1회만 셉니다.
(() => {
  'use strict';
  const API = 'https://happybrain.ai.kr/api/views', KEY = 'hb-count', OFF = 'hb-nocount';
  const site = (location.pathname.match(/\/(courses|learning|practice|diagnosis)\//) || [])[1];
  const params = new URLSearchParams(location.search);
  if (!site || window.top !== window || navigator.webdriver) return;   // 관리자 미리보기 화면은 제외

  // 통계 화면의 '내 방문 제외하기' 링크: ?hb-nocount=1 (다시 세려면 0)
  if (params.has(OFF)) {
    try {
      if (params.get(OFF) === '0') localStorage.removeItem(OFF); else localStorage.setItem(OFF, '1');
      alert(params.get(OFF) === '0' ? '이 브라우저의 방문을 다시 집계합니다.' : '이 브라우저의 방문은 집계에서 제외됩니다.');
    } catch { /* 저장소를 쓸 수 없으면 원래 세지 않음 */ }
  }

  function count(name) {
    try {
      if (localStorage.getItem(OFF)) return;
      const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
      const old = JSON.parse(localStorage.getItem(KEY) || '{}');
      const seen = old.day === day ? old.seen : [];
      if (seen.includes(name)) return;
      const visit = !seen.length;
      localStorage.setItem(KEY, JSON.stringify({ day, seen: [...seen, name] }));
      fetch(API, { method: 'POST', body: JSON.stringify({ path: 'hub:' + name, view: true, visit }), keepalive: true }).catch(() => {});
    } catch { /* 집계 실패가 화면에 영향을 주지 않게 함 */ }
  }

  let course = '';
  function page() {
    count(site);
    if (site === 'courses') {
      const id = (location.hash.match(/^#([CP]\d{1,2})$/) || [])[1];
      if (id) count('course:' + (course = id));
      else if (!location.hash.startsWith('#section-')) course = '';
    }
    if (site === 'learning') {
      const id = params.get('id') || '', track = params.get('t') || '';
      if (/\/lesson\.html$/.test(location.pathname) && /^[01]\d-\d{2}$/.test(id)) count('lesson:' + id);
      if (/\/track\.html$/.test(location.pathname) && /^[01]\d$/.test(track)) count('track:' + track);
    }
  }
  if (document.visibilityState === 'visible') page();
  else document.addEventListener('visibilitychange', page, { once: true });
  addEventListener('hashchange', page);

  function click(event) {
    const a = event.target.closest && event.target.closest('a[href]');
    if (!a || event.button > 1) return;
    if (/^(mailto:|tel:|https:\/\/happybrain\.ai\.kr\/contact)/.test(a.href)) count('inquiry');
    else if (site === 'courses' && /\.(pdf|docx?|hwpx?|xlsx?|pptx?|zip)(\?|$)/i.test(a.href)) {
      const named = (a.textContent + ' ' + a.href).match(/\b([CP]\d{1,2})_/);
      count('dl:' + (course || (named && named[1]) || 'etc'));
    }
  }
  document.addEventListener('click', click, true);
  document.addEventListener('auxclick', click, true);
  addEventListener('hb-count', (event) => { if (/^diag-(start|done)$/.test(event.detail)) count(event.detail); });
})();
