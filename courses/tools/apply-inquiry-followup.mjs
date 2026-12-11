// Offline public-copy migration; reuses the checked patch engine, never calls a database.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {applySecondFollowup} from './apply-second-followup.mjs';
export const applyInquiryFollowup=applySecondFollowup;
function main(){
 const [source,destination]=process.argv.slice(2);if(!source||!destination)throw Error('사용법: node courses/tools/apply-inquiry-followup.mjs 최신전체백업.json 저장소밖의새불러오기.json');
 const output=path.resolve(destination),repo=fileURLToPath(new URL('../../',import.meta.url)),relative=path.relative(repo,output);
 if(!relative||(!relative.startsWith('..'+path.sep)&&!path.isAbsolute(relative)))throw Error('비공개 데이터 보호: 출력은 저장소 밖에 지정하세요.');
 if(output===path.resolve(source)||fs.existsSync(output))throw Error('기존 파일은 덮어쓰지 않습니다. 새 파일명을 지정하세요.');
 const input=JSON.parse(fs.readFileSync(source,'utf8').replace(/^\uFEFF/,'')),patch=JSON.parse(fs.readFileSync(new URL('../content-review/inquiry-followup-20261211.json',import.meta.url),'utf8'));
 const result=applyInquiryFollowup(input,patch);result.updatedAt=new Date().toISOString();fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');console.log('문의 안내 변경분 적용 완료. 전체 '+result.courses.length+'개 / 공개 '+result.courses.filter(c=>c.visible).length+'개. 운영자가 관리자 미리보기 후 공개하세요.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){try{main();}catch(e){console.error(e.message);process.exitCode=1;}}
