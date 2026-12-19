// Fresh, full CMS backup in; new private import out. Never writes to the server.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url),context=vm.createContext({window:{},structuredClone});
for(const file of ['portal-core.js','editorial-update.js','capacity-update.js','data/final-alignment.js','final-alignment.js'])vm.runInContext(fs.readFileSync(new URL(file,root),'utf8'),context);
export function applyFinalAlignment(input){
 if(input?.schemaVersion!==1||!input.courses?.some(c=>c.visible===false)||!['C01','C02','C03','C04','C05','P1','P2','P3','P4'].every(id=>input.courses.some(c=>c.id===id)))throw Error('숨김 과정을 포함한 최신 전체 CMS 백업을 사용하세요. 공개 API 응답은 불러오기 파일로 사용할 수 없습니다.');
 const data=structuredClone(input);context.window.CourseFinalAlignment.upgrade(data,{strict:true});return structuredClone(data);
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const [src,dest]=process.argv.slice(2);if(!src||!dest)throw Error('최신 전체 백업과 새 출력 파일을 지정하세요.');const out=path.resolve(dest),rel=path.relative(fileURLToPath(new URL('../../',import.meta.url)),out);if(!rel||(!rel.startsWith('..'+path.sep)&&!path.isAbsolute(rel))||fs.existsSync(out))throw Error('저장소 밖의 새 파일에만 출력합니다.');const data=applyFinalAlignment(JSON.parse(fs.readFileSync(src,'utf8').replace(/^\uFEFF/,'')));fs.writeFileSync(out,JSON.stringify(data,null,2)+'\n');console.log('안내·명칭 변경분 생성 완료. 제안서 업로드·숨김·비공개·공개 상태 보존.');}catch(e){console.error(e.message);process.exitCode=1;}
}
