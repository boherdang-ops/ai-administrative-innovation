/* Only reviewed copy changes; uploads, private blocks and publication flags stay untouched. */
(()=>{'use strict';const previous=window.CourseCopyUpdate.upgrade;
function upgrade(data,options={}){
 const patch=structuredClone(window.COURSE_WORKSHOP_CHOICE_PATCH),S=window.SiteContent;
 if(S?.record(data)){const blocks=S.blocks(data,{});patch.blockChanges=patch.blockChanges.filter(op=>blocks.find(b=>b.id===op.id)?.visible!==false);}
 return window.CourseCapacityUpdate.upgrade(data,{...options,patch});
}
window.CourseWorkshopChoice={upgrade};
window.CourseCopyUpdate.upgrade=(data,options={})=>{previous(data,options);if(!options.patch)upgrade(data,options);return data;};
})();
