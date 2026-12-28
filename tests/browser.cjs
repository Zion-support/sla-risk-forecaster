const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const data=require('../scripts/locales.json');
const site='https://ziontechgroup.com';
const base=site+'/sla-risk-forecaster/';
const network=site+'/zion-app-network/';
const url=l=>base+(l.route?'index-'+l.route+'.html':'');
const files=Object.fromEntries(Object.values(data).map(l=>[url(l),fs.readFileSync(path.join(__dirname,'..',l.route?'index-'+l.route+'.html':'index.html'),'utf8')]));
const guardianContracts={
  "en": {
    "file": "index.html",
    "href": "https://ziontechgroup.com/sla-forecast-guardian/",
    "label": "Check a ticket deadline"
  },
  "pt-BR": {
    "file": "index-pt-br.html",
    "href": "https://ziontechgroup.com/sla-forecast-guardian/pt/",
    "label": "Confira o prazo de um chamado"
  },
  "es": {
    "file": "index-es.html",
    "href": "https://ziontechgroup.com/sla-forecast-guardian/es/",
    "label": "Comprueba el plazo de un ticket"
  },
  "fr": {
    "file": "index-fr.html",
    "href": "https://ziontechgroup.com/sla-forecast-guardian/fr/",
    "label": "Vérifier le délai d’un ticket"
  },
  "de": {
    "file": "index-de.html",
    "href": "https://ziontechgroup.com/sla-forecast-guardian/de/",
    "label": "Ticketfrist prüfen"
  }
};
function checkGuardianStatic(){
 assert.deepEqual(Object.keys(guardianContracts).sort(),Object.keys(data).sort());
 for(const [lang,l] of Object.entries(data)){
  const g=guardianContracts[lang];
  const html=files[url(l)];
  const footer=html.match(/<footer>[\s\S]*?<\/footer>/)?.[0];
  assert.ok(footer,lang);
  const links=[...footer.matchAll(/<a\b[^>]*>[^<]*<\/a>/g)].map(x=>x[0]);
  assert.equal(links.length,3,lang);
  assert.equal(links[1],'<a href="https://github.com/Zion-support/sla-risk-forecaster">GitHub</a>',lang);
  assert.equal(links[2],'<a id="sla-guardian" href="'+g.href+'" hreflang="'+lang+'">'+g.label+'</a>',lang);
  console.log(lang+': exact native Guardian link and footer order OK');
 }
}
const triageLabels={"en":"If ticket scope or impact is unclear, review the evidence before estimating workload","pt-BR":"Se o escopo ou o impacto do chamado não estiver claro, revise as evidências antes de estimar a carga de trabalho","es":"Si el alcance o el impacto del ticket no está claro, revisa las evidencias antes de estimar la carga de trabajo","fr":"Si le périmètre ou l’impact du ticket est incertain, vérifiez les éléments de preuve avant d’estimer la charge de travail","de":"Wenn Umfang oder Auswirkungen eines Tickets unklar sind, prüfen Sie vor der Aufwandsschätzung die Nachweise"};
function checkTriageStatic(){
 for(const [lang,l] of Object.entries(data)){
  const html=files[url(l)];
  const main=html.match(/<main>[\s\S]*?<\/main>/)[0];
  const href=site+'/ticket-triage-ai/'+(l.route?'index-'+l.route+'.html':'')+'#triage-example';
  const links=[...main.matchAll(/<a id="triage-evidence-link" href="([^"]+)" hreflang="([^"]+)">([^<]+)<\/a>/g)];
  assert.deepEqual(links.map(([,h,language,label])=>[h,language,label]),[[href,lang,triageLabels[lang]]],lang);
  assert.deepEqual([...main.matchAll(/<a id="([^"]+)"/g)].map(x=>x[1]),['same-guide','triage-evidence-link','directory-return','dispatch-example-link','shift-coverage-link'],lang);
  assert.equal((html.match(/id="triage-evidence-link"/g)||[]).length,1,lang);
 }
 console.log('Five native triage evidence link contracts passed');
}
const shiftLabels={"en":"Review the fictional shift-coverage example before counting available technicians","pt-BR":"Revise o exemplo fictício de cobertura do turno antes de contar os técnicos disponíveis","es":"Revisa el ejemplo ficticio de cobertura del turno antes de contar los técnicos disponibles","fr":"Consultez l’exemple fictif de couverture du créneau avant de compter les techniciens disponibles","de":"Prüfen Sie das fiktive Beispiel zur Schichtabdeckung, bevor Sie verfügbare Fachkräfte zählen"};
const shiftDoc=l=>network+'app-network-batch78-oct04'+(l.route?'-'+l.route:'')+'.html';
function checkShiftStatic(){
 for(const [lang,l] of Object.entries(data)){
  const html=files[url(l)];
  const main=html.match(/<main>[\s\S]*?<\/main>/)[0];
  const links=[...main.matchAll(/<a id="shift-coverage-link" href="([^"]+)" hreflang="([^"]+)">([^<]+)<\/a>/g)];
  assert.deepEqual(links.map(([,h,language,label])=>[h,language,label]),[[shiftDoc(l)+'#shift-qualification-example',lang,shiftLabels[lang]]],lang);
  assert.equal((html.match(/id="shift-coverage-link"/g)||[]).length,1,lang);
 }
 console.log('Five native shift coverage link contracts passed');
}
const methodCopy={"en":"Method: workload ratio = open tickets × average hours ÷ (available technicians × 8). The index is the unrounded ratio × 45, rounded to a whole number and capped at 98. Fictional example: displayed ratios of 3.00 and 4.69 both give 98%. The percent sign is only the index scale, not a breach probability; no seven-day schedule or ticket history is modelled. Compare the workload ratio when the index is capped.","pt-BR":"Método: relação carga/capacidade = chamados abertos × horas médias ÷ (técnicos disponíveis × 8). O índice é a relação sem arredondamento × 45, arredondada para um inteiro e limitada a 98. Exemplo fictício: as relações exibidas 3,00 e 4,69 resultam ambas em 98%. O símbolo de porcentagem é apenas a escala do índice, não uma probabilidade de violação; não se modela um cronograma nem um histórico de chamados de sete dias. Compare a relação carga/capacidade quando o índice atingir o limite.","es":"Método: relación carga/capacidad = incidencias abiertas × horas medias ÷ (técnicos disponibles × 8). El índice es la relación sin redondear × 45, redondeada a un entero y limitada a 98. Ejemplo ficticio: las relaciones mostradas de 3,00 y 4,69 dan ambas un 98%. El símbolo de porcentaje indica solo la escala del índice, no una probabilidad de incumplimiento; no se modela un calendario ni un historial de incidencias de siete días. Compara la relación carga/capacidad cuando el índice alcance el límite.","fr":"Méthode : rapport charge/capacité = tickets ouverts × durée moyenne en heures ÷ (techniciens disponibles × 8). L’indice correspond au rapport non arrondi × 45, arrondi à l’entier et plafonné à 98. Exemple fictif : les rapports affichés de 3,00 et 4,69 donnent tous deux 98%. Le signe pourcentage indique seulement l’échelle de l’indice, pas une probabilité de manquement ; aucun planning ni historique de tickets sur sept jours n’est modélisé. Comparez le rapport charge/capacité lorsque l’indice atteint le plafond.","de":"Methode: Verhältnis Arbeitslast zu Kapazität = offene Tickets × mittlere Stunden ÷ (verfügbare Fachkräfte × 8). Der Index ist das ungerundete Verhältnis × 45, auf eine ganze Zahl gerundet und auf 98 begrenzt. Fiktives Beispiel: Die angezeigten Verhältnisse 3,00 und 4,69 ergeben beide 98%. Das Prozentzeichen kennzeichnet nur die Indexskala, keine Verstoßwahrscheinlichkeit; ein Sieben-Tage-Plan oder eine Ticket-Historie über sieben Tage wird nicht modelliert. Vergleichen Sie bei Erreichen der Obergrenze das Verhältnis von Arbeitslast zu Kapazität."};
function checkMethodStatic(input=files){
 for(const [lang,l] of Object.entries(data)){
  const html=input[url(l)];
  assert.equal(l.method,methodCopy[lang],lang);
  assert.deepEqual([...html.matchAll(/<p id="index-method">([^<]+)<\/p>/g)].map(m=>m[1]),[methodCopy[lang]],lang);
  assert.ok(html.indexOf('id="index-method"')<html.indexOf('id="o"'),lang);
 }
}
checkMethodStatic();
assert.throws(()=>checkMethodStatic({...files,[url(data['pt-BR'])]:files[url(data['pt-BR'])].replace(' limitada a 98',' sem limite')}));
assert.throws(()=>checkMethodStatic({...files,[url(data['fr'])]:files[url(data['fr'])].replace(/<p id="index-method">[^<]+<\/p>/,'')}));
console.log('Five localized one-shift index method contracts passed; cap removal and missing method mutants rejected');
checkGuardianStatic();
checkTriageStatic();
checkShiftStatic();
const cases=[
 [['45','6','5'],'4.69','98','high',false],
 [['24','1','1'],'3.00','98','high',false],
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
 const {chromium}=require('playwright');
 const browser=await chromium.launch();
 try{
  for(const width of [390,1366])for(const [lang,l] of Object.entries(data)){
   const page=await browser.newPage({viewport:{width,height:768}});
   const guide=network+l.guide, dir=network+'directory-'+l.directory+'.html';
   const dispatchDoc=site+'/smart-dispatch-optimizer/'+(l.route?'index-'+l.route+'.html':'');
   const dispatch=dispatchDoc+'#dispatch-example';
   const triageDoc=site+'/ticket-triage-ai/'+(l.route?'index-'+l.route+'.html':'');
   const triage=triageDoc+'#triage-example';
   const catalog=site+({'en':'/apps/','pt-BR':'/pt/apps/','es':'/es/apps/','fr':'/fr/apps/','de':'/de/apps/'})[lang];
   const guardian=guardianContracts[lang];
   const networkTraffic=[];
   await page.route('**/*',req=>{
    const u=req.request().url();
    networkTraffic.push(u);
    if(files[u])return req.fulfill({contentType:'text/html; charset=utf-8',body:files[u]});
    if(u===guardian.href)return req.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><head><link rel="canonical" href="'+guardian.href+'"></head><main><h1>'+guardian.label+'</h1></main></html>'});
    if(u===triageDoc)return req.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><head><link rel="canonical" href="'+triageDoc+'"></head><main><h2 id="triage-example" tabindex="-1">Ticket scope and impact evidence fixture</h2></main></html>'});
    if(u===shiftDoc(l))return req.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><head><link rel="canonical" href="'+shiftDoc(l)+'"></head><main><article id="shift-qualification-example" tabindex="-1"><h2>Shift coverage fixture</h2></article></main></html>'});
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
   assert.equal(await page.locator('#index-method').innerText(),methodCopy[lang]);
   assert.equal(await page.locator('#index-method').isVisible(),true);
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
   await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('href'),triage);
   assert.equal(await page.locator(':focus').getAttribute('hreflang'),lang);
   assert.equal(await page.locator(':focus').innerText(),triageLabels[lang]);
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
   for(const id of ['o','t','r','forecast','same-guide','triage-evidence-link','directory-return','dispatch-example-link','shift-coverage-link','apps-catalog']){
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').getAttribute('id'),id);
   }
   assert.equal(await page.locator('#apps-catalog').getAttribute('href'),catalog);
   assert.equal(await page.locator('#apps-catalog').getAttribute('hreflang'),lang);
   assert.equal(await page.locator('#apps-catalog').innerText(),'← '+l.copy[20]);
   await Promise.all([page.waitForURL(catalog),page.keyboard.press('Enter')]);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert(networkTraffic.every(x=>Object.hasOwn(files,x)||x===dir||x===guide.split('#')[0]||x===dispatchDoc||x===catalog));
   await page.goto(url(l));
   const link=page.locator('#sla-guardian');
   assert.equal(await link.count(),1);
   assert.equal(await link.getAttribute('href'),guardian.href);
   assert.equal(await link.getAttribute('hreflang'),lang);
   assert.equal(await link.innerText(),guardian.label);
   await page.locator('#apps-catalog').press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('href'),'https://github.com/Zion-support/sla-risk-forecaster');
   await page.keyboard.press('Tab');
   assert.equal(await page.locator('#sla-guardian:focus').count(),1);
   await Promise.all([page.waitForURL(guardian.href),page.keyboard.press('Enter')]);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),guardian.href);
   assert.equal(await page.locator('h1').innerText(),guardian.label);
   assert(networkTraffic.every(x=>Object.hasOwn(files,x)||x===dir||x===guide.split('#')[0]||x===dispatchDoc||x===catalog||x===guardian.href));
   console.log(lang+' '+width+'px: native SLA Guardian Tab/Enter language fixture OK');
   console.log(lang+' '+width+'px: 11 numeric cases, no network, native keyboard/guide/directory/dispatch and same-language catalog OK');
   await page.goto(url(l)+'#workload-calculator');
   await page.waitForFunction(()=>document.activeElement?.id==='workload-calculator');
   assert.deepEqual(await Promise.all(ids.map(id=>page.locator('#'+id).inputValue())),['45','6','5']);
   assert.equal(await page.locator('#out').innerText(),'');
   for(const id of ['o','t','r','forecast','same-guide','triage-evidence-link']){
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').getAttribute('id'),id);
   }
   await Promise.all([page.waitForURL(triage),page.keyboard.press('Enter')]);
   await page.waitForFunction(()=>document.activeElement?.id==='triage-example');
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),triageDoc);
   assert(networkTraffic.every(x=>Object.hasOwn(files,x)||x===dir||x===guide.split('#')[0]||x===dispatchDoc||x===catalog||x===guardian.href||x===triageDoc));
   console.log(lang+' '+width+'px: native triage evidence keyboard and section focus passed');
   await page.goto(url(l)+'#workload-calculator');
   await page.waitForFunction(()=>document.activeElement?.id==='workload-calculator');
   const initial=await Promise.all(ids.map(id=>page.locator('#'+id).inputValue()));
   assert.deepEqual(initial,['45','6','5']);
   assert.equal(await page.locator('#out').innerText(),'');
   for(const id of ['o','t','r','forecast','same-guide','triage-evidence-link','directory-return','dispatch-example-link','shift-coverage-link']){
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').getAttribute('id'),id);
   }
   const coverage=page.locator('#shift-coverage-link:focus');
   assert.equal(await coverage.getAttribute('href'),shiftDoc(l)+'#shift-qualification-example');
   assert.equal(await coverage.getAttribute('hreflang'),lang);
   assert.equal(await coverage.innerText(),shiftLabels[lang]);
   assert.equal(await coverage.evaluate(e=>getComputedStyle(e).outlineStyle),'solid');
   await Promise.all([page.waitForURL(shiftDoc(l)+'#shift-qualification-example'),page.keyboard.press('Enter')]);
   await page.waitForFunction(()=>document.activeElement?.id==='shift-qualification-example');
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),shiftDoc(l));
   await page.goBack();
   assert.equal(page.url(),url(l)+'#workload-calculator');
   assert.deepEqual(await Promise.all(ids.map(id=>page.locator('#'+id).inputValue())),initial);
   assert.equal(await page.locator('#out').innerText(),'');
   assert(networkTraffic.every(x=>Object.hasOwn(files,x)||x===dir||x===guide.split('#')[0]||x===dispatchDoc||x===catalog||x===guardian.href||x===triageDoc||x===shiftDoc(l)));
   console.log(lang+' '+width+'px: native shift coverage and Back; calculator defaults preserved');
   await page.close();
  }
 }finally{await browser.close();}
}
if(!process.argv.includes('--static-only'))main().catch(e=>{console.error(e);process.exitCode=1;});
