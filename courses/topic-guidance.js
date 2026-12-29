/* Narrow, conflict-aware copy update. Publication flags, uploads and private sections are preserved. */
(()=>{'use strict';
function upgrade(data,{strict=false}={}){const changes=window.COURSE_TOPIC_GUIDANCE_PATCH||[],actions=[],conflicts=[];
 for(const c of data?.courses||[]){if(!['CMS_SITE_CONTENT','CMS_SITE_CONTENT_PRIVATE'].includes(c.id)||c.kind!=='site-content')continue;for(const section of c.sections||[]){let b;try{b=JSON.parse(section.body);}catch{continue;}const change=changes.find(x=>x.id===b.id);if(!change||b.visible===false||c.id==='CMS_SITE_CONTENT_PRIVATE')continue;if(b.html===change.after)continue;if(!change.before.includes(b.html)){conflicts.push(b.id);continue;}actions.push(()=>{b.html=change.after;section.body=JSON.stringify(b);});}}
 if(strict&&conflicts.length)throw Error('CMS 직접 편집과 충돌: '+conflicts.join(', '));for(const action of actions)action();return data;
}
window.CourseTopicGuidance={upgrade};const previous=window.CourseCopyUpdate?.upgrade;if(previous)window.CourseCopyUpdate.upgrade=(data,options={})=>{previous(data,options);if(!options.patch)upgrade(data);return data;};
})();
