// Offline copy-only migration. Full backups stay outside this public repository.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {applyEditorialFollowup} from './apply-editorial-followup.mjs';
const patch=JSON.parse(fs.readFileSync(new URL('../content-review/consulting-two-20261211.json',import.meta.url),'utf8'));
export function applyConsultingTwo(input){return applyEditorialFollowup(input,patch);}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const [source,dest]=process.argv.slice(2);if(!source||!dest)throw Error('사용법: node courses/tools/apply-consulting-two.mjs 최신전체백업.json 저장소밖의새불러오기.json');
 const output=path.resolve(dest),repo=fileURLToPath(new URL('../../',import.meta.url)),relative=path.relative(repo,output);
 if(!relative||(!relative.startsWith('..'+path.sep)&&!path.isAbsolute(relative)))throw Error('전체 CMS 데이터는 저장소 밖에 보관하세요.');
 if(fs.existsSync(output))throw Error('기존 파일은 덮어쓰지 않습니다.');
 const input=JSON.parse(fs.readFileSync(source,'utf8').replace(/^\uFEFF/,'')),out=applyConsultingTwo(input);out.updatedAt=new Date().toISOString();fs.writeFileSync(output,JSON.stringify(out,null,2)+'\n');console.log('연결 문구 3곳 변경. 숨김·비공개 및 나머지 CMS 값 보존.');
 }catch(e){console.error(e.message);process.exitCode=1;}
}
