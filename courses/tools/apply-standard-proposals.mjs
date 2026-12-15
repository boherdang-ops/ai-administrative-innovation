// Local backup -> new import; no network access or database writes.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url);
const patch=JSON.parse(fs.readFileSync(new URL('content-review/standard-proposals-20261216.json',root),'utf8'));
export function applyStandardProposals(input){
 if(input?.schemaVersion!==1||!Array.isArray(input.courses))throw Error('최신 CMS 전체 백업을 사용하세요.');
 const output=structuredClone(input),conflicts=[];
 for(const op of patch.documents){
  const c=output.courses.find(c=>c.id===op.id);
  if(!c){conflicts.push(op.id+' 없음');continue;}
  if(c.document!==op.before&&c.document!==op.after){conflicts.push(op.id+' 제안서 주소');continue;}
  c.document=op.after;
 }
 if(conflicts.length)throw Error('최근 편집과 충돌: '+conflicts.join(', ')+'. 원본 백업은 변경하지 않았습니다.');
 return output;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const [source,destination]=process.argv.slice(2);
  if(!source||!destination)throw Error('최신 전체 백업과 저장소 밖의 새 출력 경로를 지정하세요.');
  const out=path.resolve(destination),rel=path.relative(fileURLToPath(new URL('../../',import.meta.url)),out);
  if(!rel||(!rel.startsWith('..'+path.sep)&&!path.isAbsolute(rel))||fs.existsSync(out))throw Error('저장소 밖의 새 파일에만 출력합니다.');
  const data=applyStandardProposals(JSON.parse(fs.readFileSync(source,'utf8').replace(/^\uFEFF/,'')));
  data.updatedAt=new Date().toISOString();fs.writeFileSync(out,JSON.stringify(data,null,2)+'\n');
  console.log('제안서 주소 9개 반영. 기존 파일·본문·공개 여부는 유지합니다.');
 }catch(e){console.error(e.message);process.exitCode=1;}
}
