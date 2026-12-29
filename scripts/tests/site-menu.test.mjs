import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const root=new URL('../../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
test('the unified menu resolves all twelve current destinations to public absolute URLs',()=>{
 const nav=JSON.parse(read('js/site-menu/navigation.json'));
 const links=nav.groups.flatMap(g=>g.items);
 assert.equal(links.length+2,12);
 assert.equal(new Set(links.map(x=>x.url)).size,10);
 for(const item of links){assert(item.label);const u=new URL(item.url);assert.equal(u.protocol,'https:');assert(['happybrain.ai.kr','boherdang-ops.github.io'].includes(u.hostname));}
 for(const path of ['courses/','consulting/','diagnosis/','learning/','learning/tutor.html','practice/'])
  assert(links.some(x=>x.url==='https://boherdang-ops.github.io/ai-administrative-innovation/'+path),path);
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
