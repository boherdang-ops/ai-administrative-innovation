// Offline CMS copy patch. Never sends data or writes to the public repository.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const patchPath=new URL('../content-review/public-followup-20261211.json',import.meta.url);
export function applyPublicCopy(input,patch){
 if(input?.schemaVersion!==1||!Array.isArray(input.courses)||patch?.patchVersion!==1)throw Error('지원하는 전체 CMS 백업과 변경분 JSON을 사용하세요.');
 const result=structuredClone(input);
 for(const op of patch.changes){
  const target=op.target==='course'?result.courses.find(c=>c.id===op.id):result.groupProfiles?.[op.id];
  if(!target)throw Error('대상이 없습니다: '+op.id);
  if(target[op.field]!==op.before&&target[op.field]!==op.after)throw Error('최근 편집과 충돌: '+op.id+'.'+op.field+' (출력하지 않았습니다)');
  target[op.field]=op.after;
  if(op.target==='course'&&op.field==='schedule'){
   const overview=target.sections.find(s=>s.title==='과정 개요');
   if(!overview)throw Error('과정 개요가 없습니다: '+op.id);
   let found=false;
   overview.body=overview.body.split('\n').map(line=>{
    if(line.split('\t')[0].replace(/\s/g,'')!=='운영시기')return line;
    found=true;const value=line.slice(line.indexOf('\t')+1);
    if(value!==op.before&&value!==op.after)throw Error('최근 편집과 충돌: '+op.id+'.과정 개요.운영시기');
    return line.split('\t')[0]+'\t'+op.after;
   }).join('\n');
   if(!found)throw Error('운영시기 행이 없습니다: '+op.id);
  }
 }
 return result;
}
function main(){
 const [source,destination]=process.argv.slice(2);
 if(!source||!destination)throw Error('사용법: node courses/tools/apply-public-copy.mjs "최신-전체백업.json" "저장소-밖의-불러오기.json"');
 const output=path.resolve(destination),repo=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
 const relative=path.relative(repo,output);
 if(relative===''||(!relative.startsWith('..'+path.sep)&&!path.isAbsolute(relative)))throw Error('비공개 CMS 데이터 보호를 위해 출력 파일은 저장소 밖에 지정하세요.');
 if(output===path.resolve(source)||fs.existsSync(output))throw Error('원본과 다른 새 출력 파일명을 지정하세요. 기존 파일은 덮어쓰지 않습니다.');
 const input=JSON.parse(fs.readFileSync(source,'utf8').replace(/^\uFEFF/,''));
 const patched=applyPublicCopy(input,JSON.parse(fs.readFileSync(patchPath,'utf8')));
 patched.updatedAt=new Date().toISOString();fs.writeFileSync(output,JSON.stringify(patched,null,2)+'\n');
 console.log('CMS 불러오기 파일 생성 완료. 전체 과정 '+patched.courses.length+'개 / 공개 '+patched.courses.filter(c=>c.visible).length+'개. 관리자 미리보기 후 운영자가 공개하세요.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){try{main();}catch(e){console.error(e.message);process.exitCode=1;}}
