import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const root=new URL('../',import.meta.url),read=p=>fs.readFileSync(new URL(p,root),'utf8');
const context=vm.createContext({window:{},structuredClone,URL,console});vm.runInContext(read('data/seed.js'),context);vm.runInContext(read('shared.js'),context);
const data=context.window.COURSE_SEED,Course=context.window.Course;
test('public seed contains only the agreed nine public courses and no held sections',()=>{
 Course.validate(data);assert.equal(data.courses.length,9);assert.equal(Course.publicCatalog(data).courses.map(c=>c.id).join(','),'C01,C02,C03,C04,C05,P1,P2,P3,P4');
 assert.equal(data.courses.filter(c=>c.visible===false).length,0);
 assert.equal(data.courses.flatMap(c=>c.sections).filter(s=>s.visible===false||s.presentation==='operations'||s.title==='교육 운영 안내').length,0);
});
test('package names, readiness, customization, and 420-minute totals are explicit',()=>{
 for(const c of data.courses.filter(c=>/^P[1-4]$/.test(c.id))){assert(!/하루 완성|만들기/.test(c.title));assert(c.duration.includes('420분'));assert(c.duration.includes('380분'));assert(c.duration.includes('도입 10분')&&c.duration.includes('종합 확인 30분'));assert(c.schedule.startsWith(c.id==='P1'?'시범 운영 협의':'개설 준비 중'));}
 assert(data.groupProfiles.series.description.includes('P1~P4는 추천 구성입니다. 업무와 수강생 수준을 알려 주시면 유닛을 바꿔 구성을 제안합니다.'));
 assert(!JSON.stringify(data).includes('검증된 과정'));
});
test('legacy entry uses an explicit notice, destination availability, and preview exception',()=>{
 const source=read('app.js');assert(!source.includes('location.replace'));assert(source.includes('!preview&&destination&&replacement'));assert(source.includes('이 과정은 '));assert(source.includes('개인 실습 패키지 보기'));
});
test('public renderer keeps row merging, indentation and centered cells',()=>{
 const markup=Course.prose('회차\t모듈\t핵심 실습·산출물\t시간\n1일\t문서\t① 자료 대조 ② 오류 수정\t95분\n1일\t회의\t① 재시험\t95분');
 assert(markup.includes('rowspan="2"'));assert(markup.includes('syllabus-line'));assert(markup.includes('standard-col-3'));assert(Course.mobileTableStyle.includes('mobile-wide-table'));
});
test('operations inventory uses the published catalog count',async()=>{
 const source=fs.readFileSync(new URL('../../operations/index.html',import.meta.url),'utf8'),body=source.match(/async function inventory\(\)\{(.*?)\s*for\(const \[k,v\]/s)?.[1];assert(body);
 const inventory={textContent:''},published=Course.publicCatalog(data);const ctx=vm.createContext({Promise,$:()=>inventory,api:async url=>url.includes('course_catalog_published')?[{version:2,content:published}]:[]});
 await vm.runInContext('(async()=>{'+body.slice(0,-1)+'})()',ctx);assert(inventory.textContent.includes('교육과정: 9개 · 게시 v2'));
});
