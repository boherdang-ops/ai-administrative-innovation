import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),W=process.env.QA_OUTPUT||path.join(R,'docs/reviews/editorial-followup-20261211');fs.mkdirSync(W,{recursive:true});
const data=JSON.parse(fs.readFileSync(path.join(R,'courses/data/seed.js'),'utf8').trim().replace(/^window\.COURSE_SEED\s*=\s*/,'').replace(/;$/,''));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true}),ctx=await browser.newContext({permissions:['clipboard-read','clipboard-write']});const errors=[],missing=[],requests=[];let webForms=0;
await ctx.route('**/*',async route=>{const req=route.request(),u=new URL(req.url());requests.push({method:req.method(),host:u.hostname,path:u.pathname});if(u.hostname==='happybrain.ai.kr'){webForms++;return route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="ko"><title>문의 연결 확인용</title><h1>문의 연결 시험</h1></html>'});}if(u.hostname!=='localhost')return route.fulfill({contentType:'application/json',body:JSON.stringify([{version:41,content:data}])});let f=path.join(R,decodeURIComponent(u.pathname));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){missing.push(u.pathname);return route.fulfill({status:404,body:''});}return route.fulfill({contentType:({'.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.html':'text/html'})[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)});});
const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));const base='http://localhost:9899/';const results={screens:[]};

await p.setViewportSize({width:1440,height:1000});
async function capture(name,locator){await locator.screenshot({path:path.join(W,name+'.png'),style:'.course-quick-actions{visibility:hidden!important}'});results.screens.push(name);}
async function auditTables(){return p.evaluate(()=>[...document.querySelectorAll('table')].filter(t=>t.getBoundingClientRect().width&& !t.closest('.consulting-outline-print')).map(t=>({headers:[...t.querySelectorAll('thead th')].map(x=>({text:x.textContent,align:getComputedStyle(x).textAlign,nowrap:getComputedStyle(x).whiteSpace})),badVertical:[...t.querySelectorAll('td,th')].filter(x=>getComputedStyle(x).verticalAlign!=='middle').map(x=>x.textContent),badShort:[...t.querySelectorAll('td.cell-short')].filter(x=>getComputedStyle(x).textAlign!=='center'||getComputedStyle(x).whiteSpace!=='nowrap').map(x=>x.textContent),className:t.className})));}
for(const [name,url] of [['units','courses/units.html'],['dashboard','courses/'],...data.courses.map(c=>[c.id,'courses/#'+c.id]),['consulting','consulting/'],...['ax0-s','ax0','ax1','ax2','ax3','ax4','ax5','ax-s'].map(x=>[x,'consulting/'+x+'.html'])]){
 await p.goto(base+url);await p.locator('h1').waitFor();
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow');
 const audit=await auditTables();(results.pageTables??={})[name]=audit.length;for(const t of audit){assert.deepEqual(t.badVertical,[],name+' vertical');assert.deepEqual(t.badShort,[],name+' short');for(const h of t.headers){assert.equal(h.align,'center',name+' '+h.text);assert.equal(h.nowrap,'nowrap',name+' '+h.text);}}
 if(name==='units')await capture('units-table-desktop',p.locator('.content-section').nth(1));
 if(name==='dashboard')await capture('dashboard-recommendation-desktop',p.locator('.scenario-section'));
 if(['C02','C03'].includes(name)){
  for(const [label,section] of [['overview',0],['curriculum',3],['operating-plan',4]])await capture(name+'-'+label+'-desktop',p.locator('.content-section').nth(section));
 }
 if(name==='consulting')await capture('consulting-products-desktop',p.locator('.consulting-web-body .content-section').filter({has:p.getByRole('heading',{name:'상품 구성',exact:true})}));
 if(data.courses.some(c=>c.id===name)){
  const overview=p.locator('.overview-table');assert.equal(await overview.locator('thead').count(),0);assert.equal(await overview.locator('tbody tr').count(),await overview.locator('th[scope=row]').count());
  assert.equal(await p.locator('.section-select').first().isVisible(),false);
  if(['C01','C02','P1','P2','P3','P4'].includes(name))assert.equal(await p.locator('.standard-curriculum-table thead th').first().innerText(),'모듈');
 }
}
// The source review measured 1200px: short values must fit, not merely avoid wrapping.
await p.setViewportSize({width:1200,height:1000});
for(const url of ['courses/units.html','courses/',...data.courses.map(c=>'courses/#'+c.id),'consulting/',...['ax0-s','ax0','ax1','ax2','ax3','ax4','ax5','ax-s'].map(c=>'consulting/'+c+'.html')]){
 await p.goto(base+url);await p.locator('h1').waitFor();
 const overflow=await p.locator('td.cell-short').evaluateAll(xs=>xs.filter(x=>x.getBoundingClientRect().width&&!x.closest('.consulting-outline-print')&&x.scrollWidth>x.clientWidth+1).map(x=>x.textContent));assert.deepEqual(overflow,[],url+' short cell overflow at 1200px');
}
results.shortCells1200=true;await p.setViewportSize({width:1440,height:1000});
await p.goto(base+'courses/#C03');await p.locator('h1').waitFor();
await p.evaluate(()=>scrollTo(0,1800));await p.waitForTimeout(250);const bar=await p.locator('.course-quick-actions').boundingBox(),side=await p.locator('.side').boundingBox();assert(side.y>=bar.y+bar.height,'sidebar clears sticky toolbar');
await p.locator('[data-selection-mode]').click();assert.equal(await p.locator('.section-select').first().isVisible(),true);assert.equal(await p.locator('[data-selection-mode]').getAttribute('aria-pressed'),'true');
await p.locator('#none').click();assert.equal(await p.locator('[data-section]:checked').count(),0);await p.locator('#all').click();assert.equal(await p.locator('[data-section]:checked').count(),7);
const downloadPromise=p.waitForEvent('download');await p.locator('#export').click();const download=await downloadPromise;await download.saveAs(path.join(W,'C03-export.html'));
await p.emulateMedia({media:'print'});assert.equal(await p.locator('.section-select').first().isVisible(),false);await p.pdf({path:path.join(W,'C03-full.pdf'),format:'A4',preferCSSPageSize:true,printBackground:true});await p.emulateMedia({media:'screen'});
await p.setViewportSize({width:390,height:844});await p.goto(base+'courses/#C02');await p.locator('h1').waitFor();assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await p.screenshot({path:path.join(W,'C02-mobile.png'),fullPage:true});results.screens.push('C02-mobile');
for(const route of ['courses/','courses/#overview','courses/#group-series','courses/#P4','consulting/','consulting/ax0.html','courses/units.html']){await p.goto(base+route);await p.locator('h1').waitFor();assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' mobile overflow');}
assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);assert(requests.every(x=>x.method==='GET'));results.onlyGETRequests=true;results.consoleErrors=errors;results.missingResources=missing;fs.writeFileSync(path.join(W,'browser-results.json'),JSON.stringify(results,null,2)+'\n');await browser.close();console.log('PASS: semantic/alignment audit for 20 pages, 10 required screenshots, sticky sidebar, selection mode, standalone export, print and mobile layouts.');
