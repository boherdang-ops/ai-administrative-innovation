/* Current reviewed presentation patch. Preserves operator uploads and publication flags. */
(()=>{'use strict';const previous=window.CourseCopyUpdate.upgrade;
function apply(data,{strict=false}={}){const source=window.COURSE_PLANNING_PATCH;if(!source)return data;const existing=window.SiteContent?.blocks(data,{})||[],patch={...source,blockChanges:source.blockChanges.filter(op=>existing.some(x=>x.id===op.id)||!source.appendBlocks.some(x=>x.id===op.id))};return window.CourseCapacityUpdate.upgrade(data,{strict,patch});}
window.CoursePlanningUpdate={upgrade:apply};window.CourseCopyUpdate.upgrade=(data,options={})=>{previous(data,options);if(!options.patch)apply(data);return data;};})();
