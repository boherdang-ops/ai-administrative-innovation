import {setupSiteMenu} from './controller.js';

const asset = new URL('.', import.meta.url);
const style = document.createElement('link');
style.rel = 'stylesheet';
style.href = new URL('menu.css?v=20261230', asset);
document.head.append(style);

const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const current = url => {
  const target = new URL(url, location.href);
  const clean = path => path.replace(/index\.html$/, '').replace(/\/$/, '');
  return target.origin === location.origin && clean(target.pathname) === clean(location.pathname);
};
const anchor = (label, url) => `<a href="${escapeHTML(url)}"${current(url)?' aria-current="page"':''}><span>${escapeHTML(label)}</span><span class="isn-menu-arrow" aria-hidden="true">↗</span></a>`;

function mount(config) {
  if (document.getElementById('integrated-site-menu')) return true;
  const path = location.pathname;
  const section = /\/(courses|consulting|diagnosis|learning|practice)\//.exec(path)?.[1];
  if (!section) return true;
  const tutor = path.endsWith('/tutor.html');
  const host = document.querySelector(section === 'practice' ? '.site-header .header-inner, .site-header .site-masthead' : section === 'diagnosis' ? 'body>header>.wrap' : 'body>header');
  if (!host) return false; // React's existing workspace loads asynchronously.
  document.body.classList.add(`isn-${tutor?'tutor':section}`);
  host.classList.add('isn-menu-host');
  const root = document.createElement('details');
  root.id = 'integrated-site-menu';
  root.className = 'isn-menu-disclosure';
  root.innerHTML = `<summary class="isn-menu-toggle" aria-controls="integrated-site-navigation"><svg class="isn-menu-bars" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14"/></svg><span>${escapeHTML(config.menuLabel)}</span><span class="isn-menu-chevron" aria-hidden="true"></span></summary><div class="isn-menu-panel" id="integrated-site-navigation"><div class="isn-menu-panel-head"><strong>${escapeHTML(config.panelLabel)}</strong><button type="button" class="isn-menu-close" data-menu-close aria-label="전체 메뉴 닫기">${escapeHTML(config.closeLabel)} <span aria-hidden="true">×</span></button></div><nav aria-label="전체 사이트 메뉴"><div class="isn-menu-shortcuts">${anchor('법인 소개','https://happybrain.ai.kr/about/')}${anchor('사업 문의','https://happybrain.ai.kr/contact/')}</div><div class="isn-menu-groups">${config.groups.map(group=>`<section class="isn-menu-group"><h2>${escapeHTML(group.title)}</h2><ul>${group.items.map(item=>`<li>${anchor(item.label,item.url)}</li>`).join('')}</ul></section>`).join('')}</div></nav></div>`;
  host.append(root);
  setupSiteMenu(root);
  const position = () => root.style.setProperty('--isn-top', `${Math.max(0,host.getBoundingClientRect().bottom)}px`);
  root.addEventListener('toggle', position);
  root.querySelector('summary').addEventListener('click',position);
  window.addEventListener('resize',position,{passive:true});
  window.addEventListener('scroll',position,{passive:true});
  position();
  return true;
}

fetch(new URL('navigation.json?v=20261230',asset)).then(response=>{
  if(!response.ok) throw new Error('Navigation unavailable');
  return response.json();
}).then(config=>{
  mount(config);
  // Course runtime and React may replace their header after the first paint.
  const observer = new MutationObserver(()=>mount(config));
  observer.observe(document.body,{childList:true,subtree:true});
}).catch(error=>console.warn('공통 메뉴를 불러오지 못했습니다. 기존 메뉴를 이용해 주세요.',error));
