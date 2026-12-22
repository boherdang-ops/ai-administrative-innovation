import {beforeInquiryCopy} from './copy-baselines.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import {execFileSync} from 'node:child_process';
import {applyPublicCopy} from '../tools/apply-public-copy.mjs';
const root=new URL('../',import.meta.url),read=p=>fs.readFileSync(new URL(p,root),'utf8');
const context=vm.createContext({window:{}});vm.runInContext(read('visitor-guidance.js'),context);const guide=context.window.CourseVisitor;
const parseSeed=s=>JSON.parse(s.trim().replace(/^window\.COURSE_SEED\s*=\s*/,'').replace(/;$/,''));
// Compare the first follow-up contract after reversing only the explicit second-follow-up copy patch.
const second=JSON.parse(read('content-review/second-followup-20261211.json'));
function firstFollowupCopy(data){const result=structuredClone(data);for(const op of second.changes){const target=op.target==='section'?result.courses.find(c=>c.id===op.id).sections.find(s=>s.title===op.section):op.target==='group'?result.groupProfiles[op.id]:result[op.target];assert.equal(target[op.field],op.after);target[op.field]=op.before;}return result;}
const current=firstFollowupCopy(beforeInquiryCopy(parseSeed(execFileSync('git',['show','6929d9d:courses/data/seed.js'],{cwd:new URL('../../',import.meta.url),encoding:'utf8'})))),before=parseSeed(execFileSync('git',['show','9d1c1b14:courses/data/seed.js'],{cwd:new URL('../../',import.meta.url),encoding:'utf8'}));
const patch=JSON.parse(read('content-review/public-followup-20261211.json'));
test('direction particles cover no final consonant, final consonant and rieul',()=>{
 for(const [label,want] of [['실행 컨설팅','으로'],['패키지','로'],['모델','로'],['워크숍','으로'],['자동화','로']])assert.equal(guide.directionParticle(label),want);
});
test('public listing removes unit codes including abbreviated suffixes without losing plain task names',()=>{
 assert.equal(guide.listingText('P4 AID-01·02 규정·서식 자료 정리'),'P4 규정·서식 자료 정리');
 assert.equal(guide.listingText('DOC-01 회신공문, XLS-04 월별 파일 취합'),'회신공문, 월별 파일 취합');
});
test('C01-C05 contents and per-course requirements remain unchanged',()=>{
 for(const c of before.courses.filter(c=>/^C0[1-5]$/.test(c.id)))assert.deepEqual(current.courses.find(n=>n.id===c.id),c);
 for(const id of ['P1','P2','P3','P4']){
  const a=before.courses.find(c=>c.id===id),b=current.courses.find(c=>c.id===id);assert.equal(a.format,b.format);assert.equal(a.audience,b.audience);
  assert.deepEqual(a.sections.filter(s=>s.title!=='과정 개요'),b.sections.filter(s=>s.title!=='과정 개요'));
 }
});
test('offline CMS patch preserves held courses, private sections, proposal links and other fields',()=>{
 const input=structuredClone(before),secret={id:'S01',title:'보존',visible:false,sections:[{title:'교육 운영 안내',body:'private-test-only',visible:false}],document:'unchanged'};
 input.courses.push(secret);input.home.title='운영자가 별도로 수정한 제목';const output=applyPublicCopy(input,patch);
 assert.deepEqual(output.courses.at(-1),secret);assert.equal(output.home.title,input.home.title);assert.deepEqual(input.courses.at(-1),secret);
 for(const c of input.courses.filter(c=>/^C0[1-5]$/.test(c.id)))assert.deepEqual(output.courses.find(n=>n.id===c.id),c);
 assert.deepEqual(applyPublicCopy(output,patch),output);
});
test('offline CMS patch stops when a targeted field was subsequently edited',()=>{
 const input=structuredClone(before);input.courses.find(c=>c.id==='P3').schedule='새 일정 협의 완료';
 assert.throws(()=>applyPublicCopy(input,patch),/최근 편집과 충돌/);assert.equal(input.courses.find(c=>c.id==='P3').schedule,'새 일정 협의 완료');
});
test('common preparation distinguishes C01 lecture from PC workshops and makes no unconfirmed claims',()=>{
 for(const id of ['C01','C02','C03','C04','C05','P1','P2','P3','P4']){const html=guide.preparationHTML(id);assert(html.includes('교육 전 준비 사항'));if(id!=='C01')assert(html.includes('1인 1PC'));assert(html.includes('기관 보안 담당자'));assert(!/수료증|이수증|상시학습|교육비/.test(html));}
 assert(guide.preparationHTML('C01').includes('개인 노트북 지참, 스마트폰 앱 설치·조작 없이'));assert(guide.preparationHTML('C01').includes('대형 화면'));assert.equal(guide.preparationHTML('C06'),'');
});
