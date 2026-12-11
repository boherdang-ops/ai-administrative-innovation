// Cumulative PR #16 + ninth update. Local fresh backup in, new private import out.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url),ctx=vm.createContext({window:{},structuredClone});
ctx.window.COURSE_CAPACITY_PATCH=JSON.parse(fs.readFileSync(new URL('content-review/capacity-followup-20261211.json',root),'utf8'));
for(const name of ['portal-core.js','editorial-update.js','capacity-update.js'])vm.runInContext(fs.readFileSync(new URL(name,root),'utf8'),ctx);
export function applyCapacityFollowup(input){
 if(input?.schemaVersion!==1||!['P1','P2','P3','P4'].every(id=>input.courses?.some(c=>c.id===id)))throw Error('P1~P4가 포함된 최신 전체 백업을 사용하세요.');
 return structuredClone(ctx.window.CourseCapacityUpdate.upgrade(structuredClone(input),{strict:true}));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const [src,dest]=process.argv.slice(2);if(!src||!dest)throw Error('최신 전체 백업과 저장소 밖의 새 출력 파일을 지정하세요.');
  const out=path.resolve(dest),rel=path.relative(fileURLToPath(new URL('../../',import.meta.url)),out);
  if(!rel||(!rel.startsWith('..'+path.sep)&&!path.isAbsolute(rel))||fs.existsSync(out))throw Error('저장소 밖의 새 파일에만 출력합니다.');
  const data=applyCapacityFollowup(JSON.parse(fs.readFileSync(src,'utf8').replace(/^\uFEFF/,'')));
  data.updatedAt=new Date().toISOString();fs.writeFileSync(out,JSON.stringify(data,null,2)+'\n');
  console.log('PR #16과 9차 변경분 적용 완료. 기존 업로드·숨김·비공개·공개 여부 보존.');
 }catch(e){console.error(e.message);process.exitCode=1;}
}
