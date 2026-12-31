// One canonical CMS, configuration and renderer: the corporate homepage.
const canonicalModule='https://happybrain.ai.kr/shared/header.mjs';
const style=document.createElement('link');
style.rel='stylesheet';style.href=new URL('./menu.css?v=central-header-3',import.meta.url);

const path=location.pathname;
const section=/\/(courses|consulting|diagnosis|learning|practice)\//.exec(path)?.[1];
if(section){
 import(canonicalModule).then(()=>{
  document.head.append(style);
  const header=document.createElement('integrated-site-header');
  header.hidden=true;
  header.addEventListener('header-ready',()=>{
   document.body.classList.add('corporate-header-ready',`corporate-service-${path.endsWith('/tutor.html')?'tutor':section}`);
  });
  document.body.prepend(header);
 }).catch(error=>console.warn('공통 헤더를 불러오지 못했습니다. 기존 메뉴를 유지합니다.',error));
}
