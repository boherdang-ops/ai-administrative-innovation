import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),W=process.env.QA_OUTPUT||path.join(R,'courses/tests/output-followup');fs.mkdirSync(W,{recursive:true});
const data=JSON.parse(fs.readFileSync(path.join(R,'courses/data/seed.js'),'utf8').trim().replace(/^window\.COURSE_SEED\s*=\s*/,'').replace(/;$/,''));
const {DEFAULT_CONTENT}=await import(pathToFileURL(path.join(R,'diagnosis/cms-content.mjs')));const diagnostic=structuredClone(DEFAULT_CONTENT);diagnostic.site.nav.find(n=>n.url===diagnostic.links.courses).label='교육 안내';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true}),context=await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true});
let diagnosisOverlay=false;const errors=[],missing=[];
await context.route('**/*',async route=>{
 const u=new URL(route.request().url());if(u.hostname!=='localhost'){
  if(u.pathname.endsWith('/diagnosis/diagnosis-mark.png'))return route.fulfill({contentType:'image/png',body:fs.readFileSync(path.join(R,'diagnosis/diagnosis-mark.png'))});
  const diagnosis=u.pathname.includes('diagnosis_cms_published');if(diagnosis)diagnosisOverlay=true;
  return route.fulfill({contentType:'application/json',body:JSON.stringify([{version:10,content:diagnosis?diagnostic:data}])});
 }
 let f=path.join(R,decodeURIComponent(u.pathname));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
 if(!fs.existsSync(f)){missing.push(u.pathname);return route.fulfill({status:404,body:''});}
 return route.fulfill({contentType:({'.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.html':'text/html'})[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)});
});
const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));const base='http://localhost:9899/courses/',unitCodes=/\b(?:DOC|XLS|PLN|AID)-\d{2}\b/;
await page.goto(base+'#group-workplace');await page.getByRole('heading',{name:'이 영역은 AI 업무혁신 실행 컨설팅으로 개편되었습니다',exact:true}).waitFor();await page.screenshot({path:path.join(W,'legacy-area.png')});
await page.goto(base+'#S01');await page.getByRole('heading',{name:'이 과정은 문서·회의·주민 안내 실무 패키지로 개편되었습니다',exact:true}).waitFor();
for(const c of data.courses){
 await page.goto(base+'#'+c.id);await page.getByRole('heading',{name:'교육 전 준비 사항',exact:true}).waitFor();assert.equal(await page.locator('.preparation-panel li').count(),5);assert.equal(await page.locator('.content-section').count(),7);
 assert.equal(await page.getByRole('heading',{name:'교육 운영 안내',exact:true}).count(),0);
 if(c.id==='C01')assert((await page.locator('.preparation-panel').innerText()).includes('본인 스마트기기'));
 if(c.id==='P2'){assert((await page.locator('#app').innerText()).includes('Power Query'));await page.locator('.preparation-panel').screenshot({path:path.join(W,'preparation.png')});}
 if(c.id==='P4')assert.match(await page.locator('#app').innerText(),/전체\s*PC/);
 if(c.id==='P3'||c.id==='P4'){
  const period=await page.locator('.overview-table tr').evaluateAll(rows=>rows.find(r=>r.cells[0]?.textContent.replace(/\s/g,'')==='운영시기')?.cells[1]?.textContent);
  assert.equal(period,'개설 준비 중. 유닛 교재 제작 후 개설');
 }
}
assert.match(await page.locator('.content-section').allTextContents().then(xs=>xs.join('\n')),unitCodes);
await page.emulateMedia({media:'print'});assert.equal(await page.locator('.preparation-panel').evaluate(e=>getComputedStyle(e).display),'none');await page.emulateMedia({media:'screen'});
await page.goto(base+'#group-series');const groupText=await page.locator('#app').innerText();assert.doesNotMatch(groupText,unitCodes);
for(const phrase of ['강사 도움 없이 혼자 다시 해 보는 확인','다음 업무에서도 내용을 바꿔 다시 쓸 수 있도록 저장한 AI 요청문','바뀐 조건을 반영해 다시 저장한 두 번째 결과물','권장 인원보다 많으면 반을 나누어 운영합니다.','2시간 특강, 반일(3.5시간), 2일 과정으로도 편성할 수 있습니다(유닛 카탈로그 참고).'])assert.equal(groupText.split(phrase).length-1,1,phrase);
assert.equal(await page.locator('.course-row').count(),4);await page.screenshot({path:path.join(W,'package-guidance.png'),fullPage:true});
await page.goto(base+'#overview');assert.doesNotMatch(await page.locator('.course-comparison-table').allTextContents().then(xs=>xs.join('\n')),unitCodes);assert.equal(await page.locator('.course-comparison-table tbody tr').count(),9);await page.screenshot({path:path.join(W,'comparison.png'),fullPage:true});
await page.goto(base+'units.html');assert.match(await page.locator('body').innerText(),unitCodes);
await page.setViewportSize({width:360,height:800});for(const route of ['#C01','#P2','#group-series','#overview']){await page.goto(base+route);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+route);}await page.screenshot({path:path.join(W,'mobile.png'),fullPage:true});
await page.setViewportSize({width:1280,height:900});await page.goto('http://localhost:9899/diagnosis/');await page.getByRole('link',{name:'교육·컨설팅 안내',exact:true}).waitFor();assert.equal(await page.getByRole('link',{name:'교육·컨설팅 안내',exact:true}).getAttribute('href'),diagnostic.links.courses);assert(diagnosisOverlay);assert.equal(await page.getByRole('button',{name:'개인 진단 시작 →',exact:true}).count(),1);await page.screenshot({path:path.join(W,'diagnosis-menu.png')});
assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);await browser.close();
fs.writeFileSync(path.join(W,'results.json'),JSON.stringify({legacyAreaAndParticles:true,preparationOnNineCourses:true,smartphoneC01Preserved:true,PowerQueryAndP4PCRequirementsPreserved:true,P3P4ScheduleUpdated:true,listingCodesRemoved:true,detailAndCatalogCodesPreserved:true,threeGlossaryDefinitionsOnce:true,capacityAndOperatingUnits:true,printNoteHidden:true,mobile360:true,diagnosisOldCMSMenuOverlay:true,consoleErrors:errors,missingResources:missing},null,2));
console.log('PASS: four requested areas on screen; 9 course guides, listing/detail separation, old CMS diagnosis menu, mobile and print preservation.');
