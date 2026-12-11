/* Reviewed ninth update, including unapplied eighth changes. No server writes. */
(()=>{'use strict';
const previous=window.CourseCopyUpdate.upgrade,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function apply(data,{strict=false,patch=window.COURSE_CAPACITY_PATCH}={}){
 if(!patch||!Array.isArray(data?.courses))return data;
 const conflicts=[];
 function set(target,key,op,label){
  if(eq(target[key],op.after))return;
  if((op.acceptedBefore||[op.before]).some(value=>eq(target[key],value)||(target[key]===undefined&&value===null)))target[key]=structuredClone(op.after);
  else if(op.revision9!==false)conflicts.push(label);
 }
 for(const op of patch.changes){
  let target=data;
  for(const key of op.path.slice(0,-1)){
   if(Array.isArray(target)&&typeof key==='string')target=target.find(x=>x.id===key);
   else if(target&&typeof target==='object'){if(target[key]===undefined&&key==='siteDetails')target[key]={};target=target[key];}
   else target=undefined;
   if(!target)break;
  }
  if(!target){if(strict&&op.revision9!==false)conflicts.push(op.path.join('.'));continue;}
  set(target,op.path.at(-1),op,op.path.join('.'));
 }
 const S=window.SiteContent;
 if(S?.record(data)){
  const hadArchive=data.courses.some(c=>c.id===S.PRIVATE_ID),blocks=S.blocks(data,{});
  for(const change of patch.blockChanges){
   const block=blocks.find(x=>x.id===change.id);
   if(!block){if(strict&&Object.values(change.fields).some(op=>op.revision9!==false))conflicts.push(change.id);continue;}
   // A public-only response has no archived HTML to edit; keep its hidden index entry.
   if(block.visible===false&&!block.label)continue;
   for(const [key,op] of Object.entries(change.fields))set(block,key,op,change.id+'.'+key);
  }
  for(const block of patch.appendBlocks)if(!blocks.some(x=>x.id===block.id))blocks.push(structuredClone(block));
  S.put(data,{pages:patch.pages},blocks);
  if(!hadArchive)data.courses=data.courses.filter(c=>c.id!==S.PRIVATE_ID);
 }
 for(const op of patch.documents){
  const course=data.courses.find(c=>c.id===op.id);if(!course)continue;
  const value=String(course.document||'').trim();
  if(!value||op.from.includes(value)){
   course.document=op.document;
   if(!value||!course.documentLabel)course.documentLabel=op.documentLabel;
  }
 }
 if(strict&&conflicts.length)throw Error('최근 CMS 편집과 충돌: '+conflicts.join(', ')+' — 원본 백업은 변경하지 않았습니다.');
 return data;
}
window.CourseCapacityUpdate={upgrade:apply};
window.CourseCopyUpdate.upgrade=(data,options={})=>{previous(data,options);if(!options.patch)apply(data);return data;};
})();
