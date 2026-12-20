/* Reviewed course positioning. Apply only to unchanged copy; preserve uploads and visibility. */
(()=>{'use strict';const previous=window.CourseCopyUpdate.upgrade;
function upgrade(data,options={}){return window.CourseCapacityUpdate.upgrade(data,{...options,patch:window.COURSE_FINAL_ALIGNMENT_PATCH});}
window.CourseFinalAlignment={upgrade};
window.CourseCopyUpdate.upgrade=(data,options={})=>{previous(data,options);if(!options.patch)upgrade(data,options);return data;};
})();
