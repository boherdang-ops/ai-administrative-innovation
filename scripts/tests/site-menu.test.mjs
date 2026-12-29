import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const root=new URL('../../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
test('all services load the canonical CMS renderer without a local navigation copy',()=>{
 const loader=read('js/site-menu/menu.js');
 assert(loader.includes('https://happybrain.ai.kr/shared/header.mjs'));
 assert(!loader.includes('navigation.json'));
 assert(!loader.includes('controller.js'));
});
test('the real Pages output has one navigation loader on all service documents',()=>{
 for(const section of ['courses','consulting','diagnosis','learning','practice']){
  for(const name of readdirSync(new URL('_site/'+section+'/',root)).filter(n=>n.endsWith('.html')&&n!=='admin.html')){
   assert.equal((read('_site/'+section+'/'+name).match(/js\/site-menu\/menu\.js/g)||[]).length,1,section+'/'+name);
  }
 }
 assert(!read('_site/admin/index.html').includes('js/site-menu/menu.js'));
 assert(!read('_site/index.html').includes('js/site-menu/menu.js'));
 for(const name of ['menu.js','menu.css','controller.js','navigation.json'])
  assert.equal(read('_site/js/site-menu/'+name),read('js/site-menu/'+name));
});
