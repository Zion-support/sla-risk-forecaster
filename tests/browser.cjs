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
    "href": "https://ziontechgroup.com/sla-forecast-guardian/#main",
    "label": "Check a ticket deadline"
  },
  "pt-BR": {
    "file": "index-pt-br.html",
    "href": "https://ziontechgroup.com/sla-forecast-guardian/pt/#main",
    "label": "Confira o prazo de um chamado"
  },
  "es": {
    "file": "index-es.html",
    "href": "https://ziontechgroup.com/sla-forecast-guardian/es/#main",
    "label": "Comprueba el plazo de un ticket"
  },
  "fr": {
    "file": "index-fr.html",
    "href": "https://ziontechgroup.com/sla-forecast-guardian/fr/#main",
    "label": "Vérifier le délai d’un ticket"
  },
  "de": {
    "file": "index-de.html",
    "href": "https://ziontechgroup.com/sla-forecast-guardian/de/#main",
    "label": "Ticketfrist prüfen"
  }
};
const deadlineCopy={
  "en": "Separate fictional example: 2 open tickets × 4 average hours ÷ (1 technician × 8) gives a ratio of 1.00 and an index of 45%. If ticket A has 1 hour left in its agreed window and ticket B has 6, this aggregate index cannot identify which ticket’s deadline is closer. Check each ticket’s contractual service clock, elapsed time, impact and owner separately. The deadline tool uses a different heuristic, does not receive these inputs or authorize action.",
  "pt-BR": "Exemplo fictício separado: 2 chamados abertos × 4 horas médias ÷ (1 técnico × 8) dão relação de 1,00 e índice de 45%. Se resta 1 hora do prazo acordado para o chamado A e 6 para B, o índice agregado não identifica qual prazo está mais próximo. Confira separadamente o relógio contratual, o tempo decorrido, o impacto e o responsável de cada chamado. A ferramenta de prazo usa outra heurística, não recebe estes dados nem autoriza ações.",
  "es": "Ejemplo ficticio independiente: 2 incidencias abiertas × 4 horas medias ÷ (1 técnico × 8) dan una relación de 1,00 y un índice del 45%. Si a la incidencia A le queda 1 hora del plazo acordado y a B le quedan 6, este índice agregado no identifica qué plazo está más cerca. Comprueba por separado el reloj de servicio contractual, el tiempo transcurrido, el impacto y la persona responsable de cada incidencia. La herramienta de plazos usa otra heurística, no recibe estos datos ni autoriza acciones.",
  "fr": "Exemple fictif distinct : 2 tickets ouverts × 4 heures en moyenne ÷ (1 technicien × 8) donnent un rapport de 1,00 et un indice de 45 %. Si le ticket A dispose encore de 1 heure sur le délai convenu et B de 6 heures, cet indice agrégé ne permet pas de savoir quelle échéance est la plus proche. Vérifiez séparément les horaires de service contractuels, le temps écoulé, l’impact et la personne responsable de chaque ticket. L’outil de délai utilise une autre heuristique, ne reçoit pas ces données et n’autorise aucune action.",
  "de": "Separates fiktives Beispiel: 2 offene Tickets × 4 durchschnittliche Stunden ÷ (1 Fachkraft × 8) ergeben ein Verhältnis von 1,00 und einen Index von 45 %. Wenn Ticket A noch 1 Stunde der vereinbarten Frist hat und B noch 6 Stunden, zeigt dieser Gesamtindex nicht, welche Frist näher liegt. Prüfen Sie die vertragliche Servicezeit, die verstrichene Zeit, die Auswirkungen und die zuständige Person je Ticket getrennt. Das Fristenwerkzeug nutzt eine andere Heuristik, erhält diese Eingaben nicht und genehmigt keine Maßnahmen."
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
  assert.equal(links[2],'<a id="sla-guardian" href="'+g.href+'" lang="'+lang+'" hreflang="'+lang+'" aria-describedby="deadline-note">'+g.label+'</a>',lang);
  assert.equal(l.deadlineNote,deadlineCopy[lang],lang);
  assert.deepEqual([...footer.matchAll(/<p id="deadline-note">([^<]+)<\/p>/g)].map(m=>m[1]),[deadlineCopy[lang]],lang);
  assert.equal((html.match(/<a\b/g)||[]).length,13,lang);
  assert.equal((html.match(/\bid="sla-guardian"/g)||[]).length,1,lang);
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
 [['2','1','4'],'1.00','45','medium',false],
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
   const guardian=guardianContracts[lang], guardianDoc=guardian.href.split('#')[0];
   const networkTraffic=[];
   await page.route('**/*',req=>{
    const u=req.request().url();
    networkTraffic.push(u);
    if(files[u])return req.fulfill({contentType:'text/html; charset=utf-8',body:files[u]});
    if(u===guardianDoc && req.request().method()==='GET')return req.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><head><link rel="canonical" href="'+guardianDoc+'"></head><main id="main" tabindex="-1"><h1>'+guardian.label+'</h1><form><input type="number" id="v0" value="8"><input type="number" id="v1" value="5"><input type="number" id="v2" value="20"><section id="result">58 / 99</section></form></main></html>'});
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
   assert.equal(await link.getAttribute('lang'),lang);
   assert.equal(await link.getAttribute('aria-describedby'),'deadline-note');
   assert.equal(await page.locator('#deadline-note').innerText(),deadlineCopy[lang]);
   const beforeGuardian=await Promise.all(ids.map(id=>page.locator('#'+id).inputValue()));
   assert.deepEqual(beforeGuardian,['45','6','5']);
   assert.equal(await page.locator('#out').innerText(),'');
   await page.locator('#apps-catalog').press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('href'),'https://github.com/Zion-support/sla-risk-forecaster');
   await page.keyboard.press('Tab');
   assert.equal(await page.locator('#sla-guardian:focus').count(),1);
   await Promise.all([page.waitForURL(guardian.href),page.keyboard.press('Enter')]);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),guardianDoc);
   await page.locator('#main:focus').waitFor({state:'visible'});
   assert.deepEqual(await Promise.all(['v0','v1','v2'].map(id=>page.locator('#'+id).inputValue())),['8','5','20']);
   assert.equal(await page.locator('#result').innerText(),'58 / 99');
   assert.equal(await page.locator('h1').innerText(),guardian.label);
   assert(networkTraffic.every(x=>Object.hasOwn(files,x)||x===dir||x===guide.split('#')[0]||x===dispatchDoc||x===catalog||x===guardianDoc));
   await page.goBack(); await page.waitForURL(url(l));
   assert.deepEqual(await Promise.all(ids.map(id=>page.locator('#'+id).inputValue())),beforeGuardian);
   assert.equal(await page.locator('#out').innerText(),'');
   console.log(lang+' '+width+'px: native SLA Guardian Tab/Enter focus/defaults/Back fixture OK');
   console.log(lang+' '+width+'px: 12 numeric cases, no network, native keyboard/guide/directory/dispatch and same-language catalog OK');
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
   assert(networkTraffic.every(x=>Object.hasOwn(files,x)||x===dir||x===guide.split('#')[0]||x===dispatchDoc||x===catalog||x===guardianDoc||x===triageDoc));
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
   assert(networkTraffic.every(x=>Object.hasOwn(files,x)||x===dir||x===guide.split('#')[0]||x===dispatchDoc||x===catalog||x===guardianDoc||x===triageDoc||x===shiftDoc(l)));
   console.log(lang+' '+width+'px: native shift coverage and Back; calculator defaults preserved');
   await page.close();
  }
 }finally{await browser.close();}
}
if(!process.argv.includes('--static-only'))main().catch(e=>{console.error(e);process.exitCode=1;});
