export function setupSiteMenu(root) {
  if(!root)return;
  const doc=root.ownerDocument;
  const toggle=root.querySelector('summary');
  const sync=()=>toggle?.setAttribute('aria-expanded',String(root.open));
  const close=(restoreFocus=false)=>{root.open=false;sync();if(restoreFocus)toggle?.focus();};
  sync();
  toggle?.addEventListener('click',event=>{event.preventDefault();root.open=!root.open;sync();});
  root.addEventListener('toggle',sync);
  root.querySelector('[data-menu-close]')?.addEventListener('click',()=>close(true));
  root.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>close()));
  const closeOutside=event=>{if(root.open&&!root.contains(event.target))close();};
  doc.addEventListener('pointerdown',closeOutside);
  doc.addEventListener('click',closeOutside);
  doc.addEventListener('focusin',event=>{if(root.open&&!root.contains(event.target))close();});
  doc.addEventListener('keydown',event=>{if(event.key==='Escape'&&root.open){event.preventDefault();close(true);}});
}
