import {readFileSync,writeFileSync} from 'node:fs';
const read=k=>readFileSync(new URL(k,import.meta.url),'utf8');
const data=JSON.parse(read('./locales.json'));
const runtime=read('./calculator.js.txt').trim();
const site='https://ziontechgroup.com';
const base=site+'/sla-risk-forecaster/';
const network=site+'/zion-app-network/';
const repo='https://github.com/Zion-support/sla-risk-forecaster';
const route=l=>l.route?'index-'+l.route+'.html':'';
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css='body{font:16px/1.55 system-ui,sans-serif;margin:auto;max-width:720px;padding:clamp(18px,4vw,32px);background:#0d1117;color:#e6edf3;overflow-wrap:anywhere}h1,a{color:#8dc7ff}a:focus-visible,button:focus-visible,input:focus-visible{outline:3px solid #a4d7ff;outline-offset:3px}nav,.by-input{display:flex;flex-wrap:wrap;gap:8px 16px}.by-input label{display:flex;flex-direction:column;gap:4px;flex:1 1 180px}nav [aria-current]{font-weight:700}input{width:100%;max-width:160px;box-sizing:border-box;padding:.5rem}button{background:#1f6feb;color:#fff;border:0;padding:.6rem 1rem;border-radius:8px;margin-top:14px}#out{margin-top:1rem;background:#161b22;padding:1rem;border-radius:8px;white-space:pre-wrap}';
for(const [lang,l] of Object.entries(data)){
 const [title,heading,intro,open,tech,hours,calculate,help,ratio,capacity,index,options,high,medium,low,invalid,contact,nav,dir,guide,hub]=l.copy.map(esc);
 const seo=Object.entries(data).map(([k,v])=>'<link rel="alternate" hreflang="'+k+'" href="'+base+route(v)+'">');
 const links=Object.entries(data).map(([k,v])=>'<a hreflang="'+k+'" lang="'+k+'" href="./'+route(v)+'"'+(k===lang?' aria-current="page"':'')+'>'+esc(v.language)+'</a>');
 const result={ratio,capacity,index,options,high,medium,low,'invalid-message':invalid,contact};
 const guardian=site+'/sla-forecast-guardian/'+(lang==='en'?'':l.directory+'/')+'#main';
 const catalog=site+(lang==='en'?'':'/'+l.directory)+'/apps/';
 const html=['<!doctype html>','<html lang="'+lang+'">','<head>','<meta charset="utf-8">','<meta name="viewport" content="width=device-width, initial-scale=1">','<title>'+title+' | Zion Tech Group</title>','<meta name="description" content="'+intro+'">','<link rel="canonical" href="'+base+route(l)+'">',...seo,'<link rel="alternate" hreflang="x-default" href="'+base+'">','<style>'+css+'</style>','</head>','<body>',
  '<header><h1>'+title+'</h1><p>'+intro+'</p><nav aria-label="'+nav+'">'+links.join('')+'</nav></header>',
  '<main><section aria-labelledby="workload-calculator"><h2 id="workload-calculator" tabindex="-1">'+heading+'</h2><p id="input-help">'+help+'</p>',
  '<p id="index-method">'+esc(l.method)+'</p>',
  '<div class="by-input" aria-describedby="input-help"><label>'+open+': <input id="o" type="number" value="45"></label><label>'+tech+': <input id="t" type="number" value="6"></label><label>'+hours+': <input id="r" type="number" value="5"></label></div>',
  '<button id="forecast" type="button">'+calculate+'</button><div id="out" role="status" aria-live="polite" '+Object.entries(result).map(([k,v])=>'data-'+k+'="'+v+'"').join(' ')+'></div></section>',
  '<p><a id="same-guide" href="'+network+l.guide+'" hreflang="'+lang+'">'+guide+'</a></p><p><a id="triage-evidence-link" href="'+site+'/ticket-triage-ai/'+route(l)+'#triage-example" hreflang="'+lang+'">'+esc(l.triageGuide)+'</a></p><p><a id="directory-return" href="'+network+'directory-'+l.directory+'.html" hreflang="'+lang+'">'+dir+'</a></p>',
  '<p><a id="dispatch-example-link" href="'+site+'/smart-dispatch-optimizer/'+route(l)+'#dispatch-example" hreflang="'+lang+'">'+esc(l.dispatchExample)+'</a></p>',
  '<p>'+esc(l.shiftNote)+' <a id="shift-coverage-link" href="'+network+'app-network-batch78-oct04'+(l.route?'-'+l.route:'')+'.html#shift-qualification-example" hreflang="'+lang+'">'+esc(l.shiftLabel)+'</a>.</p>',
  '</main><footer><p id="deadline-note">'+esc(l.deadlineNote)+'</p><p><a id="apps-catalog" href="'+catalog+'" hreflang="'+lang+'">← '+hub+'</a> · <a href="'+repo+'">GitHub</a> · <a id="sla-guardian" href="'+guardian+'" lang="'+lang+'" hreflang="'+lang+'" aria-describedby="deadline-note">'+esc(l.guardian)+'</a></p></footer>',
  '<script>'+runtime+'</script>','</body>','</html>',''].join('\n');
 const out=new URL('../'+(route(l)||'index.html'),import.meta.url);
 if(process.argv.includes('--check')){if(readFileSync(out,'utf8')!==html)throw Error('Refresh '+out.pathname);}else writeFileSync(out,html);
}
