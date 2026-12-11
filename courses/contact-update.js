/* Eighth reviewed update. Empty proposal paths only; operator uploads and visibility survive. */
(()=>{'use strict';const previous=window.CourseCopyUpdate.upgrade;
function apply(data,{strict=false}={}){const patch=window.COURSE_CONTACT_PATCH;if(!patch)return data;previous(data,{strict,patch});for(const op of patch.documents){const c=data.courses.find(c=>c.id===op.id);if(c&&!String(c.document||'').trim()){c.document=op.document;c.documentLabel=op.documentLabel;}}return data;}
window.CourseContactUpdate={upgrade:apply};
window.CourseCopyUpdate.upgrade=(data,options={})=>{previous(data,options);if(!options.patch)apply(data,{strict:false});return data;};})();
