/* Contact stays on this page; a direct common-principles link opens its disclosure. */
(()=>{'use strict';function openCommon(){if(location.hash==='#common-principles'){const box=document.getElementById('common-principles');if(box instanceof HTMLDetailsElement){box.open=true;box.scrollIntoView();}}}addEventListener('hashchange',openCommon);openCommon();})();
