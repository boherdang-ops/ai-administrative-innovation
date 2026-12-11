// Offline, conflict checked copy migration. No network or database access.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
export function applyEditorialFollowup(input,patch){
 if(input?.schemaVersion!==1||!Array.isArray(input.courses)||patch?.patchVersion!==1)throw Error('전체 CMS 백업과 변경분 JSON을 확인하세요.');
 const result=structuredClone(input);
 for(const op of patch.changes){
  let target;
  if(op.target==='home'||op.target==='dashboard')target=result[op.target];
  else if(op.target==='group')target=result.groupProfiles?.[op.id];
  else if(op.target==='course'&&['title','summary','category','audience','capacity','duration','format','schedule','outcome'].includes(op.field)&&/^C0[1-5]$|^P[1-4]$/.test(op.id))target=result.courses.find(c=>c.id===op.id);
  else if(op.target==='section'&&op.field==='body'&&/^C0[1-5]$|^P[1-4]$/.test(op.id))target=result.courses.find(c=>c.id===op.id)?.sections.find(s=>s.title===op.section);
  if(!target||!['home','dashboard','group','course','section'].includes(op.target)||!Object.hasOwn(target,op.field)||['visible','document','id','sections','presentation'].includes(op.field))throw Error('허용되지 않은 변경 대상: '+op.id);
  if(target[op.field]!==op.before&&target[op.field]!==op.after)throw Error('최근 CMS 편집과 충돌: '+op.id+'.'+(op.section||op.field)+' — 출력하지 않았습니다.');
  target[op.field]=op.after;
 }
 return result;
}
function main(){
 const [source,destination]=process.argv.slice(2);if(!source||!destination)throw Error('사용법: node courses/tools/apply-editorial-followup.mjs 최신전체백업.json 저장소밖의새불러오기.json');
 const output=path.resolve(destination),repo=fileURLToPath(new URL('../../',import.meta.url)),relative=path.relative(repo,output);
 if(!relative||(!relative.startsWith('..'+path.sep)&&!path.isAbsolute(relative)))throw Error('비공개 데이터 보호: 출력은 저장소 밖에 지정하세요.');
 if(output===path.resolve(source)||fs.existsSync(output))throw Error('기존 파일은 덮어쓰지 않습니다. 새 파일명을 지정하세요.');
 const input=JSON.parse(fs.readFileSync(source,'utf8').replace(/^\uFEFF/,'')),patch=JSON.parse(fs.readFileSync(new URL('../content-review/editorial-followup-20261211.json',import.meta.url),'utf8'));
 const result=applyEditorialFollowup(input,patch);result.updatedAt=new Date().toISOString();fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');console.log('변경분 적용 완료. 전체 '+result.courses.length+'개 / 공개 '+result.courses.filter(c=>c.visible).length+'개. 운영자가 관리자 미리보기 후 공개하세요.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){try{main();}catch(e){console.error(e.message);process.exitCode=1;}}
