// A fresh full CMS backup -> a new import file; no network, SQL or proposal changes.
import fs from'node:fs';import path from'node:path';import{fileURLToPath}from'node:url';
const root=new URL('../',import.meta.url),patch=JSON.parse(fs.readFileSync(new URL('content-review/c01-policy-lecture-20261222.json',root),'utf8'));
const same=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
function accept(current,op){return[op.before,op.defaultBefore,op.after].some(v=>same(current,v));}
export function applyC01PolicyLecture(input){
 if(input?.schemaVersion!==1||!Array.isArray(input.courses)||!input.courses.some(c=>c.visible===false))throw Error('숨김 과정을 포함한 최신 CMS 전체 백업을 사용하세요.');
 const out=structuredClone(input),c=out.courses.find(c=>c.id==='C01'),conflicts=[];
 if(!c)throw Error('C01이 없습니다.');
 for(const op of patch.fields){if(!accept(c[op.field],op))conflicts.push(op.field);c[op.field]=op.after;}
 for(const op of patch.sections){const found=c.sections.filter(s=>s.title===op.title);if(found.length!==1){conflicts.push(op.title+' 구성');continue;}if(!accept(found[0].body,op))conflicts.push(op.title);found[0].body=op.after;}
 for(const op of patch.siteDetails){const current=c.siteDetails||{};if(!accept(current[op.field],op))conflicts.push('선택·준비 안내 '+op.field);c.siteDetails={...current,[op.field]:op.after};}
 for(const op of patch.blocks||[]){const r=out.courses.find(c=>c.id==='CMS_SITE_CONTENT'),section=r?.sections?.find(s=>s.key===op.id),index=r?.portalIndex?.find(b=>b.id===op.id);if(!section||index?.visible===false)continue;const block=JSON.parse(section.body);if(block.visible===false)continue;if(![op.before,op.after].includes(block.html)){conflicts.push('공통 안내 '+op.id);continue;}block.html=op.after;section.body=JSON.stringify(block);}
 if(conflicts.length)throw Error('최근 편집과 충돌: '+conflicts.join(', ')+'. 원본은 변경하지 않았습니다.');
 return out;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const[src,dest]=process.argv.slice(2);if(!src||!dest)throw Error('최신 전체 백업과 새 출력 파일을 지정하세요.');const out=path.resolve(dest),rel=path.relative(fileURLToPath(new URL('../../',import.meta.url)),out);if(!rel||(!rel.startsWith('..'+path.sep)&&!path.isAbsolute(rel))||fs.existsSync(out))throw Error('저장소 밖의 새 파일에만 출력합니다.');const data=applyC01PolicyLecture(JSON.parse(fs.readFileSync(src,'utf8').replace(/^\uFEFF/,'')));fs.writeFileSync(out,JSON.stringify(data,null,2)+'\n');console.log('C01 CMS 변경분 생성 완료. 제안서·다른 과정·숨김·비공개 상태 보존.');}catch(e){console.error(e.message);process.exitCode=1;}
}
