const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const data=require('../scripts/locales.json');
const site='https://ziontechgroup.com';
const base=site+'/sla-risk-forecaster/';
const network=site+'/zion-app-network/';
const url=l=>base+(l.route?'index-'+l.route+'.html':'');
const files=Object.fromEntries(Object.values(data).map(l=>[url(l),fs.readFileSync(path.join(__dirname,'..',l.route?'index-'+l.route+'.html':'index.html'),'utf8')]));
const cases=[
 [['45','6','5'],'4.69','98','high',false],
 [['8','1','1'],'1.00','45','medium',false],
 [['2','3','8'],'0.67','30','low',false],
 [['4','3','8'],'1.33','60','medium',false],
 [['0','6','0'],'0.00','0','low',false],
 [['1','0','1'],'Infinity','98','high',true],
 [['0','0','5'],'NaN','NaN','low',true],
 [['','6','5'],'0.00','0','low',true],
 [['-8','1','1'],'-1.00','-45','low',true],
 [['8','1','-1'],'-1.00','-45','low',true],
];
async function main(){
 const browser=await chromium.launch();
 try{
  for(const width of [390,1366])for(const [lang,l] of Object.entries(data)){
   const page=await browser.newPage({viewport:{width,height:768}});
   const guide=network+l.guide, dir=network+'directory-'+l.directory+'.html';
   const dispatchDoc=site+'/smart-dispatch-optimizer/'+(l.route?'index-'+l.route+'.html':'');
   const dispatch=dispatchDoc+'#dispatch-example';
   const catalog=site+({'en':'/apps/','pt-BR':'/pt/apps/','es':'/es/apps/','fr':'/fr/apps/','de':'/de/apps/'})[lang];
   const networkTraffic=[];
   await page.route('**/*',req=>{
    const u=req.request().url();
    networkTraffic.push(u);
    if(files[u])return req.fulfill({contentType:'text/html; charset=utf-8',body:files[u]});
    if(u===dispatchDoc)return req.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><main><h2 id="dispatch-example" tabindex="-1">Dispatch example fixture</h2></main></html>'});
    if(u===guide.split('#')[0]||u===dir||u===catalog)return req.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><main><h1 id="before-work">Destination fixture</h1></main></html>'});
    return req.abort();
   });
   assert.equal((await page.goto(url(l)+'#workload-calculator')).status(),200);
   await page.waitForFunction(()=>document.activeElement?.id==='workload-calculator',undefined,{timeout:5000});
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),url(l));
   assert.equal(await page.locator('nav [aria-current=page]').getAttribute('hreflang'),lang);
   assert.equal(await page.locator('form,iframe,input:not([type=number]),script[src]').count(),0);
   assert.equal(await page.locator('#out').innerText(),'');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
   const ids=['o','t','r'];
   for(const i of [...ids,'forecast']){
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').getAttribute('id'),i);
   }
   const before=networkTraffic.length;
   const snapshots=()=>page.locator('#out').evaluate(x=>[x.dataset.rawRatio,x.dataset.rawRisk,x.dataset.band,x.dataset.invalid,x.textContent]);
   for(const [j,[values,ratio,risk,band,invalid]] of cases.entries()){
    if(j)for(const [i,val] of values.entries())await page.locator('#'+ids[i]).fill(val);
    if(j===0)assert.deepEqual(await Promise.all(ids.map(id=>page.locator('#'+id).getAttribute('value'))),values);
    await page.locator('#forecast').press(j%2?'Space':'Enter');
    const r=await snapshots();
    assert.deepEqual(r.slice(0,4),[ratio,risk,band,String(invalid)]);
    assert(r[4].includes(l.copy[8]+': '+(lang==='en'?ratio:ratio.replace('.',','))));
    assert(r[4].includes(l.copy[10]+': '+risk+'%'));
    assert(r[4].includes(invalid?l.copy[15]:l.copy[11]+':'));
    if(invalid)assert(!r[4].includes(l.copy[11]+':'));
    assert.equal(await page.locator(':focus').getAttribute('id'),'forecast');
   }
   assert.equal(networkTraffic.length,before);
   await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('href'),guide);
   await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('href'),dir);
   await Promise.all([page.waitForURL(dir),page.keyboard.press('Enter')]);assert.equal(await page.locator('html').getAttribute('lang'),lang);
   await page.goBack();
   await page.locator('#same-guide').press('Enter');
   await page.waitForURL(guide);assert.equal(await page.locator('html').getAttribute('lang'),lang);
   await page.goBack();
   await page.locator('#directory-return').press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('id'),'dispatch-example-link');
   assert.equal(await page.locator(':focus').getAttribute('href'),dispatch);
   assert.equal(await page.locator(':focus').getAttribute('hreflang'),lang);
   await Promise.all([page.waitForURL(dispatch),page.keyboard.press('Enter')]);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   await page.waitForFunction(()=>document.activeElement?.id==='dispatch-example',undefined,{timeout:5000});
   await page.goBack();
   for(const [k,v] of Object.entries(data)){
    assert.equal(await page.locator('nav a[hreflang="'+k+'"]').evaluate(e=>e.href),url(v));
    assert.equal(await page.locator('link[rel=alternate][hreflang="'+k+'"]').getAttribute('href'),url(v));
   }
   // Verify the original sequential Tab route from a fresh fragment entry.
   await page.goto('about:blank');
   assert.equal((await page.goto(url(l)+'#workload-calculator')).status(),200);
   await page.waitForFunction(()=>document.activeElement?.id==='workload-calculator',undefined,{timeout:5000});
   for(const id of ['o','t','r','forecast','same-guide','directory-return','dispatch-example-link','apps-catalog']){
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').getAttribute('id'),id);
   }
   assert.equal(await page.locator('#apps-catalog').getAttribute('href'),catalog);
   assert.equal(await page.locator('#apps-catalog').getAttribute('hreflang'),lang);
   assert.equal(await page.locator('#apps-catalog').innerText(),'← '+l.copy[20]);
   await Promise.all([page.waitForURL(catalog),page.keyboard.press('Enter')]);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert(networkTraffic.every(x=>Object.hasOwn(files,x)||x===dir||x===guide.split('#')[0]||x===dispatchDoc||x===catalog));
   console.log(lang+' '+width+'px: 10 numeric cases, no network, native keyboard/guide/directory/dispatch and same-language catalog OK');
   await page.close();
  }
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
