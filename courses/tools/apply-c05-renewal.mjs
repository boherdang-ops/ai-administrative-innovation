// Merge approved C05 fields into a fresh local backup; no network, SQL or publication.
import fs from 'node:fs';import path from 'node:path';import{fileURLToPath}from'node:url';
const root=new URL('../',import.meta.url);
const patch=JSON.parse(fs.readFileSync(new URL('content-review/c05-renewal-20261218.json',root),'utf8'));
const same=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
const accepted=(value,op)=>[op.before,op.defaultBefore,op.after].some(v=>same(value,v));
export function applyC05Renewal(input){
 if(input?.schemaVersion!==1||!Array.isArray(input.courses))throw Error('최신 CMS 전체 백업을 사용하세요.');
 const output=structuredClone(input),c=output.courses.find(c=>c.id==='C05'),conflicts=[];
 if(!c)throw Error('C05가 없습니다.');
 for(const op of patch.fields){
  if(op.field==='siteDetails'){
   const current=c.siteDetails||{},prior=op.before||{},defaults=op.defaultBefore||{};
   for(const[k,v]of Object.entries(op.after))if(![prior[k],defaults[k],v].some(x=>same(current[k],x)))conflicts.push('선택 안내 '+k);
   c.siteDetails={...current,...op.after};
  }else{if(!accepted(c[op.field],op))conflicts.push(op.field);c[op.field]=op.after;}
 }
 for(const op of patch.sections){
  const found=c.sections.filter(s=>s.title===op.title);
  if(found.length!==1){conflicts.push(op.title+' 항목 구성');continue;}
  if(!accepted(found[0].body,op))conflicts.push(op.title);found[0].body=op.after;
 }
 if(c.document===patch.document.before)c.document=patch.document.after;
 if(c.schedule===patch.defaultSchedule.before)c.schedule=patch.defaultSchedule.after;
 if(conflicts.length)throw Error('최근 C05 편집과 충돌: '+conflicts.join(', ')+'. 원본 백업은 변경하지 않았습니다.');
 return output;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const[source,destination]=process.argv.slice(2);if(!source||!destination)throw Error('최신 백업과 저장소 밖의 새 출력 경로를 지정하세요.');
  const out=path.resolve(destination),rel=path.relative(fileURLToPath(new URL('../../',import.meta.url)),out);
  if(!rel||(!rel.startsWith('..'+path.sep)&&!path.isAbsolute(rel))||fs.existsSync(out))throw Error('저장소 밖의 새 파일에만 출력합니다.');
  const data=applyC05Renewal(JSON.parse(fs.readFileSync(source,'utf8').replace(/^\uFEFF/,'')));fs.writeFileSync(out,JSON.stringify(data,null,2)+'\n');console.log('C05 변경분 병합 완료. 다른 과정·업로드·숨김·비공개 상태는 유지합니다.');
 }catch(e){console.error(e.message);process.exitCode=1;}
}
