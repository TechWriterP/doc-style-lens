'use strict';
// Real-browser end-to-end checks. Unlike the simulated UI tests, these drive an actual headless Chrome through the
// Chrome DevTools Protocol with real mouse, keyboard, and file input, so DOM defects such as deleted elements show up.
// Every scenario fails on a script error, a console error or warning, a Content Security Policy violation, or a request
// to another website. No packages are needed: the script talks to Chrome over the WebSocket built into Node.js.
//
// Run: node browser-test.cjs [docstylelens.html]. Set CHROME_PATH to choose a browser. When Chrome isn't found, the
// checks are skipped with a message, unless REQUIRE_BROWSER=1 is set (the GitHub Actions workflow sets it).
const {spawn,spawnSync,execFileSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http');
const assert=require('node:assert/strict');
if(!globalThis.WebSocket){
 // Node.js 20 needs a flag for the built-in WebSocket; later versions have it on by default.
 const r=spawnSync(process.execPath,['--experimental-websocket','--no-warnings',__filename,...process.argv.slice(2)],{stdio:'inherit'});process.exit(r.status??1);
}
const appDir=path.resolve(path.dirname(process.argv[2]||path.join(__dirname,'docstylelens.html')));
const pageFile=path.resolve(process.argv[2]||path.join(appDir,'docstylelens.html')),siteDir=path.join(appDir,'site');
const fileUrl='file://'+pageFile.split(path.sep).map(encodeURIComponent).join('/').replace(/^\/\//,'/');

function findChrome(){
 const candidates=[process.env.CHROME_PATH,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Chromium.app/Contents/MacOS/Chromium',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe','C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'].filter(Boolean);
 for(const c of candidates)if(fs.existsSync(c))return c;
 for(const name of ['google-chrome','google-chrome-stable','chromium','chromium-browser']){try{return execFileSync('which',[name],{encoding:'utf8'}).trim()}catch{}}
 return '';
}
const chrome=findChrome();
if(!chrome){
 if(process.env.REQUIRE_BROWSER==='1'){console.error('Real-browser checks need Chrome. Set CHROME_PATH.');process.exit(1)}
 console.log('Real-browser checks SKIPPED: Chrome was not found. Set CHROME_PATH to run them.');process.exit(0);
}

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function launch(){
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'dsl-browser-')),downloads=fs.mkdtempSync(path.join(os.tmpdir(),'dsl-downloads-'));
 const args=['--headless=new','--remote-debugging-port=0','--user-data-dir='+profile,'--no-first-run','--no-default-browser-check','--disable-gpu','--window-size=1440,900','about:blank'];
 if(process.env.CI)args.unshift('--no-sandbox');
 const proc=spawn(chrome,args,{stdio:['ignore','ignore','pipe']});
 const port=await new Promise((resolve,reject)=>{let buf='';proc.stderr.on('data',d=>{buf+=d;const m=buf.match(/DevTools listening on ws:\/\/[^:]+:(\d+)/);if(m)resolve(m[1])});setTimeout(()=>reject(Error('Chrome did not start: '+buf.slice(0,400))),20000)});
 const version=await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
 const target=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page');
 const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});
 const bws=new WebSocket(version.webSocketDebuggerUrl);await new Promise((res,rej)=>{bws.onopen=res;bws.onerror=rej});
 let id=0;const pending=new Map(),problems=[],allowedOrigins=new Set();
 const handle=(socket,m)=>{const d=JSON.parse(m.data);
  if(d.id&&pending.has(d.id)){pending.get(d.id)(d);pending.delete(d.id);return}
  if(d.method==='Runtime.exceptionThrown')problems.push('Script error: '+(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text).split('\n')[0]);
  if(d.method==='Runtime.consoleAPICalled'&&['error','warning','assert'].includes(d.params.type))problems.push('Console '+d.params.type+': '+d.params.args.map(a=>a.value??a.description).join(' '));
  if(d.method==='Network.requestWillBeSent'){const u=d.params.request.url;if(!/^(file|data|blob|about|chrome-extension):/.test(u)&&!allowedOrigins.has(new URL(u).origin))problems.push('Network request to '+u)}
  if(d.method==='Page.javascriptDialogOpening')send('Page.handleJavaScriptDialog',{accept:true});
 };
 ws.onmessage=m=>handle(ws,m);bws.onmessage=m=>handle(bws,m);
 const send=(method,params={},socket=ws)=>new Promise((res,rej)=>{const i=++id;pending.set(i,d=>d.error?rej(Error(method+': '+d.error.message)):res(d.result));socket.send(JSON.stringify({id:i,method,params}))});
 for(const m of ['Runtime.enable','Page.enable','Network.enable','DOM.enable'])await send(m);
 await send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:downloads},bws);
 await send('Page.addScriptToEvaluateOnNewDocument',{source:"addEventListener('securitypolicyviolation',e=>console.error('CSP violation: '+e.violatedDirective+' '+e.blockedURI))"});
 const b={version:version.Browser,problems,downloads,allowedOrigins,send,
  async eval(expr){const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('In page: '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text));return r.result.value},
  q(fn){return b.eval('(()=>{'+fn+'})()')},
  async waitFor(expr,what,ms=8000){const end=Date.now()+ms;let last;while(Date.now()<end){try{last=await b.eval(expr);if(last)return last}catch{}await sleep(80)}throw Error('Timed out waiting for '+what+' (last value: '+JSON.stringify(last)+')')},
  async size(width,height){await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})},
  async open(url){await send('Page.navigate',{url});await b.waitFor("document.readyState==='complete'&&document.getElementById('boot')?.textContent==='Ready.'",'the app to start',15000)},
  // A hard reload (ignoreCache) bypasses the service worker, so the online-version scenario uses a normal reload.
  // On a slow computer, the old page can still be there and say Ready after the reload starts, so it's marked and the wait ends only on a new page.
  async reload(hard=true){await b.eval('window.beforeReload=true');await send('Page.reload',{ignoreCache:hard});await sleep(300);await b.waitFor("!window.beforeReload&&document.readyState==='complete'&&document.getElementById('boot')?.textContent==='Ready.'",'the app to restart',15000)},
  async click(selector){
   const box=await b.eval(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)return null;e.scrollIntoView({block:'center'});
    // A link that wraps has a bounding box whose middle can fall between its two lines, so click its first line box.
    const r=[...e.getClientRects()].find(r=>r.width&&r.height)||e.getBoundingClientRect();return r.width&&r.height?{x:r.x+r.width/2,y:r.y+r.height/2}:null})()`);
   if(!box)throw Error('No visible element '+selector);
   for(const type of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x:box.x,y:box.y,button:'left',clickCount:1});await sleep(120);
  },
  async type(text){await send('Input.insertText',{text});await sleep(120)},
  async key(key,modifiers=0){const code=key.length===1?'Key'+key.toUpperCase():key,vk={Tab:9,Enter:13,Escape:27,End:35,ArrowLeft:37,ArrowRight:39,ArrowDown:40,Home:36}[key]||key.toUpperCase().charCodeAt(0);
   for(const type of ['keyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,key,code,windowsVirtualKeyCode:vk,modifiers});await sleep(120)},
  async files(selector,list){const {root}=await send('DOM.getDocument');const {nodeId}=await send('DOM.querySelector',{nodeId:root.nodeId,selector});await send('DOM.setFileInputFiles',{nodeId,files:list})},
  close(){try{ws.close();bws.close()}catch{}proc.kill();for(const dir of [profile,downloads])try{fs.rmSync(dir,{recursive:true,force:true})}catch{}},
 };
 return b;
}

const heading='document.getElementById("heading").textContent';
const findings=n=>`${heading}===${JSON.stringify(n+(n===1?' finding':' findings'))}`;
// Selects the first finding that offers the given action and returns its button selector.
async function pickFinding(b,actionSelector,label=''){
 // Opening a card that is already open would close it, so only closed cards are clicked.
 const ok=await b.q(`for(const s of document.querySelectorAll('#cards .finding-summary')){if(!s.closest('.finding')?.classList.contains('is-active'))s.click();const a=[...document.querySelectorAll('#cards .is-active ${actionSelector}')].find(x=>x.textContent.includes(${JSON.stringify(label)}));if(a)return true}return false`);
 if(!ok){const seen=await b.q(`return {heading:document.getElementById('heading').textContent,actions:[...new Set([...document.querySelectorAll('#cards .is-active button')].map(x=>x.textContent.trim()))].slice(0,12)}`);assert.fail('No finding offers '+actionSelector+' '+label+'. Seen: '+JSON.stringify(seen))}return '#cards .is-active '+actionSelector;
}
const results=[];
async function scenario(b,name,fn){
 if(process.env.BROWSER_SCENARIO&&!name.includes(process.env.BROWSER_SCENARIO))return;
 const before=b.problems.length;
 try{await fn()}catch(err){const seen=b.problems.slice(before);err.message=name+': '+err.message+(seen.length?'\nBrowser problems: '+seen.join(' | '):'');throw err}
 const found=b.problems.slice(before);
 if(found.length)throw Error(name+': '+found.join(' | '));
 results.push(name);
}

(async()=>{
 const b=await launch();
 try{
  await scenario(b,'Empty start',async()=>{
   await b.open(fileUrl);
   const s=await b.q(`const q=x=>document.querySelector(x);return {text:q('#source').value,mode:q('#viewReview').dataset.mode,panel:!!q('#cards .start-empty'),label:q('#documentLabel').textContent,focus:document.activeElement.id}`);
   assert.deepEqual(s,{text:'',mode:'edit',panel:true,label:'No document',focus:'source'});
   await b.click('#run');assert.equal(await b.eval("document.getElementById('error').textContent"),'Enter content first.');
  });
  await scenario(b,'Content Security Policy: injected markup can’t run code',async()=>{
   // The policy pins the page's own script by hash, so an event handler that reaches the page, however it got there, never runs.
   await b.open(fileUrl);const before=b.problems.length;
   await b.q(`const d=document.createElement('div');d.id='cspProbe';d.innerHTML='<img src="data:," onerror="window.cspRan=1"><a href="#" onclick="window.cspRan=2">x</a>';document.body.append(d);d.querySelector('a').click();`);
   await sleep(300);
   const seen=b.problems.splice(before);
   // Negative: neither handler ran, and Chrome reported the blocked inline handlers as policy violations.
   assert.equal(await b.eval('window.cspRan??null'),null,'an injected handler ran');
   assert(seen.length>0&&seen.every(p=>/^Console error: CSP violation: script-src-attr/.test(p)),'unexpected browser problems: '+seen.join(' | '));
   // Positive: the app's own script still runs.
   await b.q(`document.getElementById('cspProbe').remove()`);await b.click('#run');assert.equal(await b.eval("document.getElementById('error').textContent"),'Enter content first.');
  });
  await scenario(b,'Style guides: add Google, choose the preferred guide, fix a finding, and read Coverage and the rule library',async()=>{
   await b.open(fileUrl);await b.click('#source');await b.type('Click on the link. Open the filename and the file name.');
   // The top bar panel fits every choice, and the question about disagreements appears with the second guide.
   await b.click('#settingsButton');const visible=s=>b.eval(`(()=>{const r=document.querySelector('${s}').getBoundingClientRect();return r.width>0&&r.height>0&&r.right<=innerWidth&&r.bottom<=innerHeight})()`);
   for(const s of ['#guideMicrosoft','#guideGoogle','#audienceGeneral','#vendor','#settingsDone'])assert.equal(await visible(s),true,s);assert.equal(await visible('#guideFirst'),false);
   await b.click('#guideGoogle');assert.equal(await visible('#guideFirst'),true);assert.equal(await visible('#settingsDone'),true);assert.equal(await b.eval("document.getElementById('settingsSummary').textContent"),'Microsoft + Google');
   // Done closes the panel and returns to its button. On a phone-size window, the panel fits the screen, scrolls inside, and keeps its finish button in view.
   await b.click('#settingsDone');assert.equal(await b.eval("document.getElementById('settingsPanel').hidden&&document.activeElement.id==='settingsButton'"),true);
   await b.size(390,844);await sleep(150);await b.click('#settingsButton');for(const s of ['#settingsPanel','#settingsDone'])assert.equal(await visible(s),true,'phone '+s);
   assert.equal(await b.q("const p=$('settingsPanel');return p.scrollWidth<=p.clientWidth"),true);await b.click('#settingsDone');await b.size(1440,900);await sleep(150);
   // Settings shows the same choices, and nothing in the controls is cut off.
   await b.eval("location.hash='#settings'");await b.waitFor("!document.getElementById('viewSettings').hidden",'Settings');
   assert.deepEqual(await b.q("return ['setGuideMicrosoft','setGuideGoogle'].map(id=>[document.getElementById(id).checked,document.getElementById(id).disabled])"),[[true,false],[true,false]]);
   assert.equal(await b.q("return [...document.querySelectorAll('.set-field select,.guide-list span')].every(s=>s.scrollWidth<=s.clientWidth+1)"),true);
   await b.eval("location.hash='#review'");await b.waitFor("!document.getElementById('viewReview').hidden",'Review');
   await b.click('#run');await b.waitFor(findings(2),'2 findings');
   const marked=()=>b.eval("result.findings.map(f=>f.before).join()");assert.equal(await marked(),'Click on,filename');
   await b.q("setPreferredGuide('Google')");await b.click('#run');await b.waitFor(findings(2),'2 findings');assert.equal(await marked(),'Click on,file name');
   await b.click(await pickFinding(b,'[data-accept]'));await b.waitFor(findings(1),'1 finding after Accept');assert.match(await b.eval("document.getElementById('source').value"),/^Click the link\./);
   await b.eval("location.hash='#coverage'");await b.waitFor("/384 word list entries and 243 rules/.test(document.getElementById('summary').textContent)",'the statement of what Google checks cover');
   await b.eval("location.hash='#rules'");await b.waitFor("document.querySelectorAll('#libRows .lib-row').length===884",'884 rules');
   // The choices are remembered. Return to the starting settings for the scenarios that follow.
   await b.reload();assert.deepEqual(await b.eval("[guidesOn.join(),guidePreferred]"),['Microsoft,Google','Google']);
   await b.q("setGuide('Google',false);setPreferredGuide('Microsoft')");await b.open(fileUrl);
  });
  await scenario(b,'API files page: open, choose a component, fix, check, and export',async()=>{
   // An API file that's opened from the Review page goes to the API files page.
   await b.open(fileUrl);await b.files('#file',[path.join(__dirname,'openapi-sample.yaml')]);
   await b.waitFor("currentRoute==='api'&&!!api.report&&api.report.findings.some(f=>f.authority==='OpenAPI')",'the API files page');
   assert.equal(await b.eval("document.getElementById('apiVersion').textContent"),'OpenAPI 3.1.0');
   await b.click('#apiParts [data-fold=paths]');await b.click('#apiParts [data-part="paths//orders/get"]');assert.match(await b.eval("document.getElementById('apiHeading').textContent"),/in GET \/orders$/);
   assert.equal(await b.eval("(()=>{const c=document.getElementById('apiCode').getBoundingClientRect(),l=[...document.querySelectorAll('.api-line.is-part')][0].getBoundingClientRect();return l.top>=c.top&&l.bottom<=c.bottom})()"),true);
   // Edit here opens the editor with the parameter name selected. Typing a description there clears the finding.
   await b.q("apiActivate(apiRows.find(f=>f.id==='OAS-RULE-0004'))");await b.click('#apiCards .is-active [data-edit]');
   assert.deepEqual(await b.q("const s=document.getElementById('apiSource');return [api.mode,document.activeElement===s,s.value.slice(s.selectionStart,s.selectionEnd)]"),['edit',true,'limit']);
   await b.type('limit\n          description: The number of orders to return.');await b.click('#apiRun');
   await b.waitFor("!!api.report&&!api.stale&&!api.report.findings.some(f=>f.id==='OAS-RULE-0004')",'the finding to clear');
   // Add puts the field in the file, and typing replaces the placeholder.
   await b.q("apiMode('review');apiChoose('');apiActivate(apiRows.find(f=>f.id==='OAS-RULE-0002'))");await b.click('#apiCards .is-active [data-add]');
   assert.equal(await b.eval("(()=>{const s=document.getElementById('apiSource');return document.activeElement===s&&s.value.slice(s.selectionStart,s.selectionEnd)})()"),'<Verb and object, such as List orders>');
   await b.type('Create an order');await b.click('#apiRun');await b.waitFor("!!api.report&&!api.stale&&!api.report.findings.some(f=>f.id==='OAS-RULE-0002')",'the added summary');assert.match(await b.eval('api.source'),/\n      summary: Create an order\n/);
   // An error in the file names the line, and the text stays.
   await b.q("const s=document.getElementById('apiSource');window.kept=s.value;apiMode('edit');s.value=s.value.replace('summary: List orders','summary: List: orders');s.oninput()");await b.click('#apiRun');
   await b.waitFor("/^Line 19: /.test(document.getElementById('apiError').textContent)",'the line of the error');await b.q("apiSetSource(window.kept);apiMode('review')");
   await b.click('#apiChecksTab');assert.match(await b.eval("document.getElementById('apiCards').textContent"),/version 3\.1/);await b.click('#apiFindingsTab');
   await b.q("apiSetSource(api.source.replace('The order ID.','In order to find it, use the ID.'));apiChoose('')");await b.click('#apiAcceptAll');assert.match(await b.eval("api.source"),/To call the API/);await b.click('#apiUndo');assert.match(await b.eval("api.source"),/In order to call/);
   // Style advice is marked as advice, and its fix can be accepted. Google adds its rules for reference text.
   await b.q("apiSetSource(api.source.replace('summary: List orders','summary: List orders.'));apiActivate(apiRows.find(f=>f.id==='OAS-RULE-0076'))");assert.match(await b.eval("document.querySelector('#apiCards .is-active').textContent"),/Advice, not a requirement/);
   await b.click('#apiCards .is-active [data-accept]');assert.match(await b.eval("api.source"),/summary: List orders\n/);
   await b.q("setGuide('Google',true);showRoute('api')");assert.equal(await b.eval("api.report.findings.some(f=>f.id==='GDSG-RULE-0535'&&f.change==='Gets')"),true);await b.q("setGuide('Google',false);showRoute('api')");
   // The page fits the window, and only the panes scroll.
   assert.equal(await b.eval("(()=>{const m=document.getElementById('workspace');return m.scrollHeight<=m.clientHeight+1&&document.documentElement.scrollWidth<=innerWidth})()"),true);
   await b.q("api.start=api.source");await b.open(fileUrl);
  });
  await scenario(b,'Structure tab: confirm the type, add, dismiss, restore, undo, keyboard, several topics, and a new document',async()=>{
   await b.open(fileUrl);
   const DOC='# Create a report\n\nCreate a report to see how your team uses storage.\n\n## Choose the data\n\n1. Select **New report**.\n2. Select **Save**.\n';
   const load=t=>b.eval('replaceText('+JSON.stringify(t)+')'),head="document.getElementById('structureHeading')?.textContent",act=(a,n)=>`[data-str=${a}][data-id="STR-RULE-${n}"]`,visible=s=>b.eval(`!!document.querySelector(${JSON.stringify(s)})?.getClientRects().length`);
   await load(DOC);const before=await b.eval(heading);
   await b.click('#resultStructure');assert.equal(await visible('#cards'),false);assert.equal(await visible('.findings-head'),false);
   assert.equal(await b.eval("document.querySelector('[name=structureType]:checked').value"),'how-to');
   await b.click('[data-str=confirm]');await b.waitFor(head+"==='2 things to decide'",'the sections');assert.equal(await b.eval("document.activeElement.id"),'structureHeading');assert.equal(await b.eval("document.getElementById('structureCount').textContent"),'2');
   // Keys for findings do nothing here.
   await b.key('a');await b.key('i');await b.key('j');assert.equal(await b.eval("document.getElementById('source').value"),DOC);assert.equal(await b.eval('resultTab'),'structure');
   // Add puts the section in place and selects the placeholder. Typing fills it in, and the list follows.
   await b.click(act('add','0004'));assert.equal(await b.eval("document.getElementById('source').value.split('\\n').slice(4,8).join('|')"),'## Prerequisites||- <Role, license, or item that’s needed>|');
   assert.equal(await b.eval("(s=>s.value.slice(s.selectionStart,s.selectionEnd))(document.getElementById('source'))"),'<Role, license, or item that’s needed>');assert.equal(await b.eval("document.activeElement.id"),'source');
   assert.match(await b.eval(`document.querySelector('${act('row','0004')}').textContent`),/Needs your text/);
   await b.type('The Editor role');await b.waitFor(head+"==='1 thing to decide'",'the filled section');
   await b.click('#modeCompare');assert.match(await b.eval("document.getElementById('compareBody').textContent"),/Prerequisites/);await b.click('#modeReview');
   // Dismiss, Restore, and Undo.
   await b.click(act('dismiss','0012'));await b.waitFor(head+"==='Nothing left to decide'",'nothing left');assert.equal(await visible('#structureCount'),false);
   await b.click('#toastUndo');await b.waitFor(head+"==='1 thing to decide'",'undo');await b.click(act('dismiss','0012'));await b.click(act('restore','0012'));assert.equal(await b.eval(head),'1 thing to decide');
   // Undo right after Add takes the section out.
   const text=await b.eval("document.getElementById('source').value");await b.click(act('add','0012'));await b.click('#toastUndo');assert.equal(await b.eval("document.getElementById('source').value"),text);
   // Slash goes to the findings. Arrow keys move between the tabs.
   await b.click('#resultStructure');await b.key('ArrowLeft');assert.equal(await b.eval("document.activeElement.id"),'resultFindings');assert.equal(await visible('#cards'),true);await b.key('ArrowRight');assert.equal(await visible('#structurePanel'),true);
   // A new document asks for the type again. A document with several topics isn't checked.
   await load(DOC);assert.equal(await visible('.str-types'),true);assert.equal(await b.eval(heading),before);
   await load(DOC+'\n'+DOC);assert.equal(await b.eval(head),'This document has 2 topics');
   await load('# Tutorial: <img src=x onerror=alert(1)>\n\nText.');assert.equal(await b.eval("document.querySelectorAll('#structurePanel img').length"),0);
   // The scenarios that follow start from an empty document.
   await b.open(fileUrl);
  });
  await scenario(b,'Type and review',async()=>{
   await b.click('#source');await b.type('In order to start, open the web site.');
   await b.click('#run');await b.waitFor(findings(2),'2 findings');
  });
  await scenario(b,'Sample: accept, ignore, and undo',async()=>{
   await b.click('#moreMenuButton');await b.click('#docClear');await b.waitFor("!!document.querySelector('#cards .start-empty')",'the start panel');
   await b.click('#cards [data-start=sample]');await b.waitFor(findings(17),'17 findings');
   await b.click(await pickFinding(b,'[data-accept]'));await b.waitFor(findings(16),'16 findings after Accept');
   await b.click('#toastUndo');await b.waitFor(findings(17),'17 findings after Undo');
   await b.click(await pickFinding(b,'[data-ignore]'));await b.waitFor("/1 ignored/.test(document.getElementById('progressText').textContent)",'1 ignored');
  });
  await scenario(b,'Findings: J and K move keyboard focus, and Accept, Ignore, and Cancel keep it',async()=>{
   await b.click('#moreMenuButton');await b.click('#docClear');await b.waitFor("!!document.querySelector('#cards .start-empty')",'the start panel');
   await b.click('#cards [data-start=sample]');await b.waitFor(findings(17),'17 findings');
   const at=()=>b.q("const a=document.activeElement,c=a.closest?.('#cards .finding');return {onCard:a===c,active:!!c?.classList.contains('is-active'),n:[...document.querySelectorAll('#cards .finding')].indexOf(c),label:c?.getAttribute('aria-label')||''}");
   await b.key('j');let s=await at();assert.equal(s.onCard&&s.active,true);assert.equal(s.n,0);assert.match(s.label,/, line \d+/);
   await b.key('j');s=await at();assert.equal(s.n,1);assert.equal(s.onCard,true);
   // Tab goes to the selected finding's own controls, not to the start of the page.
   await b.key('Tab');s=await at();assert.deepEqual([s.n,s.onCard,s.active],[1,false,true]);
   await b.key('k');s=await at();assert.deepEqual([s.n,s.onCard],[0,true]);
   await b.key('a');await b.waitFor(findings(16),'16 findings after A');s=await at();assert.equal(s.onCard&&s.active,true);
   await b.key('i');await b.waitFor("/1 ignored/.test(document.getElementById('progressText').textContent)",'1 ignored');s=await at();assert.equal(s.onCard&&s.active,true);
   await b.key('Enter');await b.waitFor("document.activeElement.id==='replacement'",'the change editor');
   await b.click('#cancelChange');s=await at();assert.equal(s.onCard&&s.active,true);
   // Exception: typing j in a field moves nothing.
   await b.click('#findingSearch');await b.type('j');assert.equal(await b.eval("document.activeElement.id"),'findingSearch');await b.key('Escape');
  });
  await scenario(b,'Markdown file: Write a fix, Review content, Accept all (reported defect)',async()=>{
   await b.files('#file',[path.join(appDir,'advanced.md')]);await b.waitFor(findings(10),'10 findings in advanced.md');
   await b.click(await pickFinding(b,'[data-change]','Write a fix'));await b.waitFor("document.getElementById('changeEditor')?.hidden===false",'the change editor');
   await b.click('#replacement');await b.key('End');await b.type(' now');await b.click('#previewChange');await b.click('#applyChange');
   await b.waitFor(findings(9),'9 findings after the fix');
   await b.click('#run');await b.waitFor(findings(9),'9 findings after Review content');
   await b.click('#bulkAccept');await b.waitFor("document.getElementById('bulkDialog').open",'the Accept all dialog');
   await b.click('#bulkApply');await b.waitFor("!document.getElementById('bulkDialog').open",'Accept all to finish');
   const left=await b.eval(heading);assert.match(left,/^\d+ findings?$/);assert(parseInt(left)<9,'Accept all applied changes');
  });
  await scenario(b,'Change editor survives Review content, Clear, and settings',async()=>{
   await b.click('#cards [data-start=sample]').catch(async()=>{await b.click('#openMenuButton');await b.click('#sample')});
   await b.waitFor(findings(17),'17 findings');
   // Edit…, Write a fix…, and Review draft… all open the same change editor.
   const open=async()=>{await b.click(await pickFinding(b,'[data-change]'));await b.waitFor("document.getElementById('changeEditor')?.hidden===false",'the change editor')};
   const alive=()=>b.waitFor("!!document.getElementById('changeEditor')",'the change editor to stay in the page');
   await open();await b.click('#run');await alive();await b.waitFor(findings(17),'17 findings');
   await open();await b.q("const a=document.getElementById('audience');a.value='general';a.dispatchEvent(new Event('change'));return 1");await alive();
   await b.click('#run');await open();await b.click('#moreMenuButton');await b.click('#docClear');await alive();
   await b.click('#cards [data-start=sample]');await b.waitFor(findings(17),'17 findings');await open();
   await b.q("const a=document.getElementById('audience');a.value='technical';a.dispatchEvent(new Event('change'));return 1");await b.click('#run');
  });
  await scenario(b,'Word file: import and export the Word copy',async()=>{
   await b.files('#file',[path.join(appDir,'fixture.docx')]);await b.waitFor(findings(10),'10 findings in fixture.docx');
   await b.click(await pickFinding(b,'[data-accept]'));await b.waitFor(findings(9),'9 findings after Accept');
   const download=async ending=>{const end=Date.now()+10000;while(Date.now()<end){const f=fs.readdirSync(b.downloads).find(n=>n.endsWith(ending));if(f)return path.join(b.downloads,f);await sleep(100)}throw Error('No '+ending+' file was downloaded')};
   await b.click('#exportShortcut');await b.click('#exportMenuWord');
   const word=await download('.docx');assert.equal(fs.readFileSync(word).subarray(0,2).toString(),'PK','The Word copy is a ZIP package');
   await b.click('#exportShortcut');await b.click('#exportMenuCopy');
   const copy=fs.readFileSync(await download('-reviewed.md'),'utf8');assert(copy.length>50,'The review copy has the document text');
  });
  await scenario(b,'Every view, Compare, and Preview',async()=>{
   await b.click('#openMenuButton');await b.click('#sample');await b.waitFor(findings(17),'17 findings');
   await b.click('#modeCompare');await b.waitFor("document.getElementById('viewReview').dataset.mode==='compare'",'Compare mode');
   await b.click('#modeReview');await b.click('#previewToggle');await b.waitFor("!document.getElementById('preview').hidden",'the preview');await b.click('#previewToggle');
   for(const [nav,view] of [['navWord','viewWord'],['navAI','viewAI'],['navCoverage','viewCoverage'],['navRules','viewRules'],['navQuiz','viewQuiz'],['navSettings','viewSettings'],['navHelp','viewHelp'],['navWorkspace','viewReview']]){
    await b.click('#'+nav);await b.waitFor(`!document.getElementById('${view}')?.hidden`,view);
   }
   await b.click('#navCoverage');await b.waitFor("document.querySelectorAll('#ruleTable tr').length>10",'the Coverage rule table');
   await b.click('#navRules');await b.click('#libSearch');await b.type('0029');await b.waitFor("/^2 /.test(document.getElementById('libShown').textContent)",'2 matching rules');
   await b.click('#navWorkspace');
  });
  await scenario(b,'Preview: scrollable code blocks are reachable and scrollable by keyboard',async()=>{
   const doc='# Deploy\n\n```sh\ncurl -fsSL \"https://deploy.example.invalid/install?channel=stable&region=westus&verbose=true&retry=5&timeout=600&mode=full\" | sh -s -- --force\n```\n\n```\nls\n```\n';
   await b.click('#modeEdit');await b.q('const s=document.getElementById("source");s.value='+JSON.stringify(doc)+';s.dispatchEvent(new Event("input"));');
   await b.click('#run');await b.click('#previewToggle');await b.waitFor("document.querySelectorAll('#preview pre').length===2",'two code blocks in the preview');
   await b.waitFor("document.querySelector('#preview pre').getAttribute('tabindex')==='0'",'a Tab stop on the long code block');
   assert.deepEqual(await b.q("const p=document.querySelectorAll('#preview pre');return [p[0].getAttribute('aria-label'),p[0].getAttribute('role'),p[1].hasAttribute('tabindex')]"),['Code block, scrollable','region',false]);
   await b.eval("document.querySelector('#preview pre').focus()");for(let i=0;i<6;i++)await b.key('ArrowRight');await sleep(500);
   assert(await b.eval("document.querySelector('#preview pre').scrollLeft")>0,'the arrow keys scroll the focused code block');
   await b.click('#modeCompare');await b.waitFor("document.querySelectorAll('#compareBody pre').length>0",'code blocks in Compare with Preview');await sleep(200);
   // In Compare, changed text wraps, so a code block is a Tab stop exactly when it still overflows.
   assert.deepEqual(await b.q("return [...document.querySelectorAll('#compareBody pre')].filter(e=>(e.scrollWidth>e.clientWidth+1)!==(e.getAttribute('tabindex')==='0')).length"),0);
   await b.click('#previewToggle');await b.click('#modeEdit');
  });
  await scenario(b,'Document pane: reachable and scrollable by keyboard when it overflows',async()=>{
   const set=async t=>{await b.click('#modeEdit');await b.q('const s=document.getElementById("source");s.value='+JSON.stringify(t)+';s.dispatchEvent(new Event("input"));');await b.click('#run');await sleep(250)};
   const state="const e=document.getElementById('documentPaper');return [e.scrollHeight>e.clientHeight+1,e.getAttribute('tabindex'),e.getAttribute('aria-label')]",on=[true,'0','Document text, scrollable'],off=[false,null,null];
   await set('# Setup\n\n'+Array.from({length:60},(_,i)=>'Step '+(i+1)+': open the web site.').join('\n\n'));
   assert.deepEqual(await b.q(state),on);
   await b.eval("document.getElementById('documentPaper').focus()");for(let i=0;i<4;i++)await b.key('ArrowDown');await sleep(500);
   assert(await b.eval("document.getElementById('documentPaper').scrollTop")>0,'the arrow keys scroll the document');
   await b.click('#previewToggle');await sleep(200);assert.deepEqual(await b.q(state),on);
   // Edit mode: the text box scrolls. With Preview on, the preview beside it is its own Tab stop.
   await b.click('#modeEdit');await sleep(200);assert.deepEqual(await b.q("const p=document.getElementById('documentPaper'),v=document.getElementById('preview');return [p.getAttribute('tabindex'),v.scrollHeight>v.clientHeight+1,v.getAttribute('tabindex')]"),[null,true,'0']);
   await b.click('#previewToggle');await b.click('#modeCompare');await sleep(200);assert.deepEqual(await b.q(state),on);
   // Negative: text that fits adds no Tab stop.
   await set('Open the web site.');assert.deepEqual(await b.q(state),off);
  });
  await scenario(b,'AI view: the request preview is reachable and scrollable by keyboard',async()=>{
   const set=async t=>{await b.click('#navWorkspace');await b.click('#modeEdit');await b.q('const s=document.getElementById("source");s.value='+JSON.stringify(t)+';s.dispatchEvent(new Event("input"));');await b.click('#run');await b.click('#navAI');await sleep(300)};
   const state="const e=document.getElementById('aiPreview');return [e.scrollHeight>e.clientHeight+1,e.getAttribute('tabindex'),e.getAttribute('role'),e.getAttribute('aria-label')]";
   await set('# Setup\n\n'+Array.from({length:30},(_,i)=>'Step '+(i+1)+': open the web site and check the gateway settings.').join('\n'));
   assert.deepEqual(await b.q(state),[true,'0','region','Text that will be sent']);
   await b.eval("document.getElementById('aiPreview').focus()");for(let i=0;i<6;i++)await b.key('ArrowDown');await sleep(500);
   assert(await b.eval("document.getElementById('aiPreview').scrollTop")>0,'the arrow keys scroll the request preview');
   await set('Open the web site.');
   assert.deepEqual(await b.q(state),[false,null,'region','Text that will be sent']);
   await b.click('#navWorkspace');
  });
  // ---------- Markdown editor ----------
  const clear=async()=>{await b.click('#modeEdit');await b.q("if($('source').value){confirm=()=>true;clearDocument()}setPreview(false);return 1");await b.waitFor("!!document.querySelector('#cards [data-start=write]')",'the start panel')};
  const select=(from,to)=>b.q(`const s=$('source'),a=s.value.indexOf(${JSON.stringify(from)});s.focus();s.setSelectionRange(a,a+${JSON.stringify(to??from)}.length);return a`);
  const picked=()=>b.q("const s=$('source');return [s.value.slice(s.selectionStart,s.selectionEnd),document.activeElement.id]");
  await scenario(b,'Editor: write with a live preview from the start panel, with typing, input methods, incomplete Markdown, and Undo',async()=>{
   await clear();await b.click('#cards [data-start=write]');
   assert.deepEqual(await b.q("return [document.activeElement.id,$('previewToggle').getAttribute('aria-pressed'),$('markdownLabel').textContent,$('previewLabel').querySelector('span').textContent,$('paneTabs').hidden]"),['source','true','Markdown','Preview',true]);
   const [left,right]=await b.q("return [$('markdownPane'),$('previewPane')].map(x=>x.getBoundingClientRect().x)");assert(left<right,'the Markdown is on the left');
   await b.type('# Guide\n\nSome ~~old~~ text');await b.waitFor("$('preview').querySelector('h1')?.textContent==='Guide'&&!!$('preview').querySelector('del')",'the preview to follow typing');
   // Text from an input method shows while it is composed. Ctrl+B leaves the composition alone.
   await b.send('Input.imeSetComposition',{text:'にほ',selectionStart:2,selectionEnd:2});await b.waitFor("$('preview').textContent.includes('にほ')",'the composed text');
   await b.q("$('source').dispatchEvent(new KeyboardEvent('keydown',{key:'b',ctrlKey:true,isComposing:true,bubbles:true,cancelable:true}));return 1");assert(!(await b.eval("$('source').value")).includes('**'));
   await b.type('日本');assert.equal(await b.eval("$('source').value"),'# Guide\n\nSome ~~old~~ text日本');
   // Incomplete Markdown keeps every character.
   await b.type('\n\n**open [link](\n\n| a |\n|--\n\n```\nnever closed');await b.waitFor("$('preview').querySelector('pre')?.textContent.includes('never closed')",'the unfinished code block');
   assert.match(await b.eval("$('source').value"),/\*\*open \[link\]\(\n\n\| a \|\n\|--\n\n```\nnever closed$/);
  });
  await scenario(b,'Editor: toolbar and shortcuts change the Markdown, return focus, and can be undone',async()=>{
   await clear();await b.click('#cards [data-start=write]');
   await b.click('[data-format=bold]');assert.deepEqual(await picked(),['bold text','source']);await b.type('Save');assert.equal(await b.eval("$('source').value"),'**Save**');
   await b.waitFor("$('preview').querySelector('strong')?.textContent==='Save'",'bold text in the preview');
   await select('Save');await b.key('b',2);assert.equal(await b.eval("$('source').value"),'Save');await b.key('i',4);assert.equal(await b.eval("$('source').value"),'*Save*');assert.deepEqual(await picked(),['Save','source']);
   // The browser's own Undo reverses a toolbar change.
   await b.send('Input.dispatchKeyEvent',{type:'keyDown',key:'z',code:'KeyZ',windowsVirtualKeyCode:90,modifiers:4,commands:['undo']});assert.equal(await b.eval("$('source').value"),'Save');
   await b.waitFor("!$('preview').querySelector('em')",'the preview after Undo');
   await b.eval("$('source').select()");await b.type('One\nTwo');await b.eval("$('source').select()");await b.click('[data-format=task]');
   await b.waitFor("$('preview').querySelectorAll('li input[type=checkbox]:disabled').length===2",'two read-only check boxes');assert.equal(await b.eval("$('source').value"),'- [ ] One\n- [ ] Two');assert.equal(await b.eval("$('preview').querySelector('li input').getAttribute('aria-label')"),'Open task');
   // Heading level from the menu by keyboard, and arrow keys between toolbar buttons with one Tab stop.
   await select('One','');await b.eval("$('headingButton').focus()");await b.key('ArrowDown');await b.key('ArrowDown');await b.eval("document.activeElement.click()");
   assert.equal(await b.eval("$('source').value"),'## One\n- [ ] Two');assert.deepEqual(await b.q("return [document.activeElement.id,$('headingMenu').hidden]"),['source',true]);
   await b.eval("$('headingButton').focus()");await b.key('ArrowRight');await b.key('ArrowRight');
   assert.deepEqual(await b.q("return [document.activeElement.dataset.format,document.querySelectorAll('#formatBar [data-format]:not([role])[tabindex=\"0\"],#headingButton[tabindex=\"0\"]').length]"),['italic',1]);
   assert.equal(await b.eval("[...document.querySelectorAll('#formatBar button')].filter(x=>!(x.getAttribute('aria-label')||x.textContent.trim())||!x.title&&x.getAttribute('role')!=='menuitem').length"),0);
  });
  await scenario(b,'Editor: a toolbar change is a typed edit in Compare, marks the review, and doesn’t rerun it',async()=>{
   await b.q("setPreview(true);return 1");await b.click('#openMenuButton');await b.click('#sample');await b.waitFor(findings(17),'17 findings');await b.click('#modeEdit');
   await b.q("window.runs=0;const old=OrganizationProfiles.run;OrganizationProfiles.run=(...a)=>{runs++;return old(...a)};return 1");
   await select('web site');await b.click('[data-format=italic]');
   assert.deepEqual(await b.q("return [runs,$('reviewStale').hidden,$('csv').disabled,changeEvents.length,$('compareCount').textContent]"),[0,false,true,0,'2']);
   await b.click('#modeCompare');assert.match(await b.eval("$('compareSummary').textContent"),/2 changes · 0 approved · 2 typed/);
   await b.click('#modeEdit');await b.waitFor("$('preview').querySelector('em')?.textContent==='web site'",'the change in the preview');
   // Approving and undoing a correction update the preview too.
   await b.click('#rerunFromReview');await b.click(await pickFinding(b,'[data-accept]'));await b.waitFor("$('preview').querySelector('h1').textContent.includes('multicloud')",'the approved change in the preview');
   await b.click('#toastUndo');await b.waitFor("$('preview').querySelector('h1').textContent.includes('multi-cloud')",'the undone change in the preview');
  });
  await scenario(b,'Editor: the divider moves by mouse and keyboard, keeps minimum widths, and is remembered',async()=>{
   await b.size(1440,900);const widths=()=>b.q("return [$('markdownPane').clientWidth,$('previewPane').clientWidth,Number($('splitDivider').getAttribute('aria-valuenow'))]");
   const box=await b.q("const r=$('splitDivider').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+200}"),before=await widths();
   const mouse=(type,x)=>b.send('Input.dispatchMouseEvent',{type,x,y:box.y,button:'left',buttons:1,clickCount:1});
   await mouse('mousePressed',box.x);await mouse('mouseMoved',box.x+60);await mouse('mouseMoved',box.x+100);await mouse('mouseReleased',box.x+100);
   let now=await widths();assert(now[0]>before[0]+80&&now[1]<before[1]-80,'the divider follows the mouse: '+[before,now]);
   await mouse('mouseMoved',box.x);assert.deepEqual(await widths(),now,'the divider stops when the button is released');
   await mouse('mousePressed',box.x+100);await mouse('mouseMoved',box.x+900);await mouse('mouseReleased',box.x+900);now=await widths();assert(now[1]>=205,'the preview keeps its minimum width: '+now);
   await b.eval("$('splitDivider').focus()");await b.key('Home');now=await widths();assert(now[0]>=210,'the Markdown keeps its minimum width: '+now);
   assert.deepEqual(await b.q("const d=$('splitDivider');return [d.getAttribute('role'),d.getAttribute('aria-orientation'),d.getAttribute('aria-valuenow')===d.getAttribute('aria-valuemin'),!!d.getAttribute('aria-label')]"),['separator','vertical',true,true]);
   await b.key('ArrowRight');assert.equal((await widths())[2],now[2]+2);await b.key('ArrowLeft');assert.equal((await widths())[2],now[2]);
   assert.equal(await b.eval("JSON.parse(localStorage.getItem('docstylelens.settings')).splitPercent"),now[2]);await b.q("setSplit(50);saveSettings();return 1");
  });
  const long=Array.from({length:14},(_,i)=>'## Part '+(i+1)+'\n\n'+'Open the job and check the status of every region before you continue. '.repeat(3)+'\n\n- One\n- Two\n').join('\n')+'\n## Code\n\n```sh\n'+Array.from({length:70},(_,i)=>'echo line '+i).join('\n')+'\n```\n\n## Table\n\n| N | Value |\n| --- | --- |\n'+Array.from({length:50},(_,i)=>'| '+i+' | row '+i+' |').join('\n')+'\n\n## End\n\n'+'Last text.\n\n'.repeat(30);
  await scenario(b,'Editor: synchronized scrolling matches headings, code, and tables, and stops when it is off',async()=>{
   await b.q('$("source").value='+JSON.stringify(long)+';$("source").oninput();$("source").setSelectionRange(5,9);$("source").focus();return 1');await b.waitFor("$('preview').querySelectorAll('h2').length===17",'the long preview');
   if(await b.eval("$('syncScroll').checked"))await b.click('#syncScroll');await b.eval("$('source').scrollTop=0;$('preview').scrollTop=0");await sleep(120);
   await b.eval("$('source').scrollTop=900");await sleep(150);assert.equal(await b.eval("$('preview').scrollTop"),0);
   await b.eval("$('preview').scrollTop=300");await sleep(150);assert.equal(await b.eval("$('source').scrollTop"),900);
   await b.click('#syncScroll');await b.eval("$('source').focus()");
   // Scroll the source to a line; the same content must be near the top of the preview.
   const at=async(line,find)=>{const y=await b.q('const l=src.value.split("\\n").indexOf('+JSON.stringify(line)+');src.scrollTop=sourceTops([l])[0];return l');await sleep(160);return b.q('const e='+find+',r=document.createRange();const p=$("preview").getBoundingClientRect().top;return e.getBoundingClientRect().top-p')};
   for(const [line,find] of [['## Part 6',"[...$('preview').querySelectorAll('h2')][5]"],['## Code',"[...$('preview').querySelectorAll('h2')][14]"],['## Table',"[...$('preview').querySelectorAll('h2')][15]"],['| 20 | row 20 |',"$('preview').querySelectorAll('tr')[21]"]]){const off=await at(line,find);assert(Math.abs(off-18)<=12,line+' is '+off+' px from the top of the preview')}
   // Inside a long code block the position is estimated from the start and end of the block.
   await at('echo line 35',"$('preview').querySelector('pre')");const code=await b.q("const r=$('preview').querySelector('pre').getBoundingClientRect(),p=$('preview').getBoundingClientRect().top;return (p-r.top)/r.height");assert(Math.abs(code-.5)<.06,'the middle of the code block, at '+code);
   // The preview scrolls the source too, both ends meet, and the panes come to rest.
   await b.eval("$('preview').scrollTop=[...$('preview').querySelectorAll('h2')][9].offsetTop-$('preview').offsetTop");await sleep(200);
   const rest=await b.q("return [src.scrollTop,$('preview').scrollTop]");await sleep(300);assert.deepEqual(await b.q("return [src.scrollTop,$('preview').scrollTop]"),rest,'the panes keep moving');
   const off=await b.q("const l=src.value.split('\\n').indexOf('## Part 10');return src.scrollTop-sourceTops([l])[0]");assert(Math.abs(off)<30,'the source is '+off+' px from Part 10');
   await b.eval("src.scrollTop=src.scrollHeight");await sleep(200);assert(await b.eval("$('preview').scrollHeight-$('preview').clientHeight-$('preview').scrollTop")<=2,'both panes reach the end');
   assert.deepEqual(await b.q("return [src.selectionStart,src.selectionEnd,document.activeElement.id]"),[5,9,'source']);
  });
  await scenario(b,'Editor: layout changes keep the cursor, the selection, and the scroll position',async()=>{
   if(await b.eval("$('syncScroll').checked"))await b.click('#syncScroll');
   const line="(()=>{const t=sourceTops([...src.value.split('\\n').keys()]);return t.findLastIndex(y=>y<=src.scrollTop+2)})()";
   await b.q("src.scrollTop=sourceTops([src.value.split('\\n').indexOf('## Part 8')])[0];$('preview').scrollTop=400;return 1");await sleep(150);const top=await b.eval(line);
   const same=async what=>assert.deepEqual(await b.q("return [src.selectionStart,src.selectionEnd,"+line+"]"),[5,9,top],what);
   await b.click('#previewToggle');await same('source only');await b.click('#previewToggle');await same('split again');assert.equal(await b.eval("$('preview').scrollTop"),400);
   await b.click('#modeCompare');await b.eval("setDocMode('edit')");await same('after Compare');
   await b.q("setSplit(35);return 1");await same('narrower Markdown');await b.q("setSplit(50);return 1");
   await b.click('#previewToggle');await b.click('#previewToggle');await b.size(700,900);await sleep(200);await same('tabs');await b.click('#tabPreview');await b.click('#tabWrite');await same('after the Preview tab');await b.size(1440,900);await sleep(200);await same('wide again');
  });
  await scenario(b,'Editor: narrow screens have Write and Preview tabs',async()=>{
   await b.size(390,844);await sleep(150);
   const state=()=>b.q("return [$('paneTabs').hidden,$('markdownPane').hidden,$('previewPane').hidden,$('splitDivider').hidden,$('previewLabel').hidden,$('tabWrite').getAttribute('aria-selected'),$('tabPreview').getAttribute('aria-selected'),document.documentElement.scrollWidth-innerWidth]");
   assert.deepEqual(await state(),[false,false,true,true,true,'true','false',0]);
   await b.eval("$('tabWrite').focus()");await b.key('ArrowRight');assert.deepEqual(await state(),[false,true,false,true,true,'false','true',0]);
   assert.deepEqual(await b.q("return [document.activeElement.id,$('previewPane').getAttribute('role'),$('previewPane').getAttribute('aria-labelledby'),$('preview').querySelectorAll('h2').length]"),['tabPreview','tabpanel','tabPreview',17]);
   await b.click('#tabFindings');assert.equal(await b.eval("$('documentPanel').clientWidth"),0);await b.click('#tabDocument');
   // Edit returns to the text box, and turning Preview off and on opens the Preview tab.
   await b.click('#modeEdit');assert.deepEqual(await b.q("return [document.activeElement.id,$('markdownPane').hidden]"),['source',false]);
   await b.click('#previewToggle');assert.equal(await b.eval("$('paneTabs').hidden"),true);await b.click('#previewToggle');assert.equal(await b.eval("$('previewPane').hidden"),false);
   await b.size(1440,900);await sleep(150);assert.deepEqual((await state()).slice(0,5),[true,false,false,false,false]);
  });
  await scenario(b,'Editor: scripts, event attributes, dangerous links, and remote images stay inactive in the live preview',async()=>{
   await b.q("window.pwned=0;src.focus();src.select();return 1");
   await b.type('<script>window.pwned=1</script>\n\n<img src=x onerror="window.pwned=1">\n\n[x](javascript:window.pwned=1) ![r](https://remote.invalid/a.png)\n\nimport A from "https://remote.invalid/a.js"\n\n<A onClick={window.pwned=1}>MDX</A>\n\n<iframe src="https://remote.invalid"></iframe>\n\n| '+'wide column | '.repeat(14)+'\n|'+'---|'.repeat(14)+'\n\n    '+'code '.repeat(80));
   await b.waitFor("!!$('preview').querySelector('.preview-image')",'the image placeholder');await sleep(200);
   assert.deepEqual(await b.q("const p=$('preview');return [window.pwned,p.querySelectorAll('script,iframe,img,style,form').length,[...p.querySelectorAll('*')].filter(e=>[...e.attributes].some(a=>/^on/i.test(a.name))).length,[...p.querySelectorAll('a[href]')].filter(a=>!/^https:/.test(a.href)||a.target!=='_blank'||a.rel!=='noopener noreferrer').length,[...p.querySelectorAll('a')].some(a=>a.textContent==='x')]"),[0,0,0,0,false]);
   // Wide tables and code scroll inside their own boxes, which the keyboard can reach.
   assert.deepEqual(await b.q("const p=$('preview');return [p.scrollWidth-p.clientWidth<=0,document.documentElement.scrollWidth-innerWidth,p.querySelector('table').tabIndex,[...p.querySelectorAll('pre')].at(-1).tabIndex]"),[true,0,0,0]);
  });
  await scenario(b,'Editor: a long document stays responsive',async()=>{
   await b.q("src.value=Array.from({length:1200},(_,i)=>'## Part '+i+'\\n\\nOpen the **job** and check it.\\n').join('\\n');src.oninput();src.focus();src.setSelectionRange(0,0);return 1");await b.waitFor("$('preview').querySelectorAll('h2').length===1200",'the long preview');
   const ms=await b.q("const t=performance.now();renderPreview(true);const a=performance.now();syncMap=buildSyncMap();const c=performance.now();formatText('bold');const d=performance.now();return [a-t,c-a,d-c].map(Math.round)");
   assert(Math.max(...ms)<1500,'preview, scroll map, and toolbar take '+ms+' ms');console.log('Long document (4,800 lines): preview '+ms[0]+' ms, scroll map '+ms[1]+' ms, toolbar change '+ms[2]+' ms');await clear();
  });
  await scenario(b,'Narrow window: no sideways scrolling',async()=>{
   await b.size(760,1000);
   for(const nav of ['navWorkspace','navApi','navWord','navAI','navCoverage','navRules','navQuiz','navSettings','navHelp']){
    await b.click('#'+nav);await sleep(150);const over=await b.eval('document.documentElement.scrollWidth-innerWidth');assert(over<=0,nav+' scrolls sideways by '+over+' px');
   }
   await b.click('#navWorkspace');await b.size(1440,900);
  });
  await scenario(b,'Accept all: a finding that is left out opens from the dialog; Rules: the detail panel follows the search',async()=>{
   await b.click('#openMenuButton');await b.click('#sample');await b.waitFor(findings(17),'17 findings');
   await b.click('#bulkAccept');await b.waitFor("document.getElementById('bulkDialog').open",'the Accept all dialog');
   assert.equal(await b.eval("document.getElementById('bulkLeft').open"),false);
   await b.click('#bulkLeftSummary');await b.waitFor("document.getElementById('bulkLeft').open",'the findings that are not included');
   await b.click('#bulkLeftList button');await b.waitFor("!document.getElementById('bulkDialog').open",'the dialog to close');
   assert.deepEqual(await b.q("return [document.activeElement.matches('#cards .finding.is-active'),result.findings.length,changeHistory.length]"),[true,17,0]);
   await b.click('#navRules');await b.eval("$('libClear').onclick()");await b.click('#libSearch');await b.type('please');
   assert.deepEqual(await b.q("return [document.querySelector('#libDetail code').textContent,document.activeElement.id]"),['MSWSG-WORD-0004','libSearch']);
   await b.eval("$('libClear').onclick()");await b.click('#navWorkspace');
  });
  await scenario(b,'Long document: Reviewing… shows while the review runs, and the button keeps keyboard focus',async()=>{
   await b.q("window.seen=[];new MutationObserver(()=>{const t=$('run').textContent;requestAnimationFrame(()=>seen.push(t))}).observe($('run'),{childList:true,characterData:true,subtree:true});$('source').value=Array(1500).fill('Open the web site to see the current status of every migration job.').join('\\n\\n');$('source').oninput();$('run').focus();$('run').click();return 1");
   await b.waitFor(findings(1500),'1500 findings');await b.waitFor("$('run').textContent==='Review content'",'the button label');
   assert.deepEqual(await b.q("return [seen[0],document.activeElement.id,$('run').getAttribute('aria-disabled')]"),['Reviewing…','run',null]);
  });
  await scenario(b,'AI view: sensitive items are masked by default, and the choice to send one keeps keyboard focus',async()=>{
   await b.q("$('source').value='# Connect\\n\\nConnect to 10.20.4.15 and then to build01.contoso.local.';$('source').oninput();$('run').click();return 1");await b.click('#navAI');
   const sent=()=>b.q("const t=$('request').value;return [t.includes('10.20.4.15'),t.includes('build01'),document.activeElement.dataset.mask||'',document.activeElement.textContent]");
   assert.deepEqual((await sent()).slice(0,2),[false,false]);
   await b.click('#aiRisk [data-mask="0"]');assert.deepEqual(await sent(),[true,false,'0','Mask']);
   await b.click('#aiRisk [data-mask="0"]');assert.deepEqual(await sent(),[false,false,'0','Send as written']);await b.click('#navWorkspace');
  });
  await scenario(b,'Lists: every list item is in a list, and Coverage answers keep keyboard focus',async()=>{
   // The document has a table, so Coverage shows its table layout questions.
   await b.q("$('source').value='## Regions\\n\\nUse these regions.\\n\\n| Region | Code |\\n| --- | --- |\\n| East | 1 |\\n\\n1. Open the job.\\n2. Run it.';$('source').oninput();$('run').click();return 1");
   for(const nav of ['navWorkspace','navApi','navWord','navAI','navRules','navQuiz','navSettings','navHelp','navCoverage']){
    await b.click('#'+nav);await sleep(100);
    assert.deepEqual(await b.q("return [...document.querySelectorAll('li')].filter(e=>!e.parentElement.matches('ul,ol,menu')).map(e=>e.parentElement.id||e.parentElement.className)"),[],nav+' has list items outside a list');
   }
   assert.deepEqual(await b.q("return ['layoutInputs','selfChecks'].map(id=>{const e=document.getElementById(id);return [e.tagName,e.getAttribute('role'),e.children.length>0,[...e.children].every(x=>x.tagName==='LI')]})"),[['UL','list',true,true],['UL','list',true,true]]);
   await b.q("const x=document.querySelector('#layoutInputs input[value=Yes]');x.focus();x.click();return 1");
   assert.deepEqual(await b.q("return [document.activeElement.value,document.activeElement.checked,!!document.activeElement.closest('#layoutInputs')]"),['Yes',true,true]);
   // Exception: a document without a table shows no empty list.
   await b.click('#navWorkspace');await b.q("$('source').value='Open the job.';$('source').oninput();$('run').click();return 1");await b.click('#navCoverage');
   assert.equal(await b.eval("getComputedStyle(document.getElementById('layoutInputs')).display"),'none');await b.click('#navWorkspace');
  });
  await scenario(b,'Short windows (200% and 400% zoom): the page keeps most of the height, and nothing scrolls sideways',async()=>{
   // 640 by 360 is a 1280 by 720 window at 200% zoom. 320 by 256 is 1280 by 1024 at 400%.
   for(const [w,h,least] of [[640,360,.78],[720,450,.82],[960,540,.9],[320,256,.65]]){
    await b.size(w,h);
    for(const nav of ['navWorkspace','navApi','navWord','navAI','navCoverage','navRules','navQuiz','navSettings','navHelp']){
     await b.click('#'+nav);await sleep(100);
     const [share,over]=await b.q("const m=document.getElementById('workspace').getBoundingClientRect(),s=document.querySelector('.set-savebar'),r=s.getBoundingClientRect();return [(m.height-(getComputedStyle(s).position==='sticky'?r.height:0))/innerHeight,document.documentElement.scrollWidth-innerWidth]");
     assert(share>=least,nav+' at '+w+' by '+h+' keeps only '+Math.round(share*100)+'% of the height');assert(over<=0,nav+' at '+w+' by '+h+' scrolls sideways by '+over+' px');
    }
   }
   // The progress text isn't cut off beside the narrower findings list.
   await b.size(960,540);await b.click('#navWorkspace');assert(await b.eval("document.getElementById('progressText').scrollWidth<=document.getElementById('progressText').clientWidth"),'The progress text is cut off');
   // Exception: in a tall window, the team profile bar still stays in view.
   await b.size(1440,900);assert.equal(await b.eval("getComputedStyle(document.querySelector('.set-savebar')).position"),'sticky');await b.click('#navWorkspace');
  });
  await scenario(b,'Create: separate draft and Markdown to rich editing',async()=>{
   const previous=await b.eval("typeof src==='undefined'?'':src.value");
   await b.open(fileUrl+'#create');await b.waitFor("!$('viewCreate').hidden",'Create view');
   assert.equal(await b.eval('currentRoute'),'create');
   await b.click('#composeMarkdown');await b.type('---\ntitle: Draft\n---\n\nTitle\n=====\n\nA **bold** paragraph.\n\n| A | B |\n| :--- | ---: |\n| one | two |\n\n```js\nconst x = 1;\n```\n\n- [x] Done\n- [ ] Next\n\n[r]: https://example.com\n');
   await b.waitFor("!!$('composeRich').querySelector('h1')",'formatted draft');
   assert.deepEqual(await b.q("return [$('source').value,$('composeRich').querySelectorAll('table').length,$('composeRich').querySelectorAll('[contenteditable=false]').length,composeDirty()]"),[previous,1,2,true]);
  });
  await scenario(b,'Create: rich typing updates Markdown without moving the caret or rewriting untouched blocks',async()=>{
   await b.q("const h=$('composeRich').querySelector('h1');h.focus();$('composeRich').focus();const r=document.createRange();r.selectNodeContents(h);const s=getSelection();s.removeAllRanges();s.addRange(r);return 1");
   await b.type('New title');
   const source=await b.eval("$('composeMarkdown').value");assert.match(source,/# New title\n/);assert.match(source,/title: Draft/);assert.match(source,/\| :--- \| ---: \|/);assert.match(source,/```js\nconst x = 1;/);assert.match(source,/- \[x\] Done/);assert.match(source,/\[r\]: https:\/\/example.com/);
   await b.type(' continued');assert.match(await b.eval("$('composeMarkdown').value"),/# New title continued/);
   assert.equal(await b.eval("document.activeElement.id"),'composeRich');
  });
  await scenario(b,'Create: rich toolbar, undo and redo, and typing from either editor',async()=>{
   await b.q("const p=$('composeRich').querySelector('p'),r=document.createRange();r.selectNodeContents(p);getSelection().removeAllRanges();getSelection().addRange(r);$('composeRich').focus();composeActive='rich';return 1");
   await b.click('#composeToolbar [data-compose=italic]');assert.match(await b.eval("$('composeMarkdown').value"),/\*A /);
   const formatted=await b.eval("$('composeMarkdown').value");await b.click('#composeUndo');assert.notEqual(await b.eval("$('composeMarkdown').value"),formatted);await b.click('#composeRedo');assert.equal(await b.eval("$('composeMarkdown').value"),formatted);
   await b.q("$('composeMarkdown').focus();$('composeMarkdown').setSelectionRange(0,0);return 1");await b.type('# Opening\n\n');await b.waitFor("$('composeRich').querySelector('h1')?.textContent==='Opening'",'Markdown back to rich text');
   await b.click('#navSettings');await b.click('#navCreate');assert.equal(await b.eval("$('composeMarkdown').value.startsWith('# Opening')"),true);
  });
  await scenario(b,'Create: rich edits keep plain punctuation, findings, and bold that includes a space',async()=>{
   const at=(sel,from,to)=>b.q("const n=$('composeRich').querySelector("+JSON.stringify(sel)+").firstChild,r=document.createRange();$('composeRich').focus();r.setStart(n,"+from+");r.setEnd(n,"+to+");getSelection().removeAllRanges();getSelection().addRange(r);return 1");
   await b.q("composeSet('Use a multi-cloud and on-premise setup.\\n\\nMake bold word here.\\n');return 1");
   await at('p',39,39);await b.type(' See step #1 - now!');
   assert.match(await b.eval("$('composeMarkdown').value"),/^Use a multi-cloud and on-premise setup\. See step #1 - now!\n\nMake bold word here\.\n$/);
   assert(await b.eval("OrganizationProfiles.run($('composeMarkdown').value,db,{team:true,provider:'All',audience:'technical'}).findings.length>=2"));
   await at('[data-compose-block="1"] p',5,10);await b.click('#composeToolbar [data-compose=bold]');
   assert.match(await b.eval("$('composeMarkdown').value"),/Make \*\*bold\*\* word here\./);
   await at('p',0,0);await b.type('# ');assert.match(await b.eval("$('composeMarkdown').value"),/^\\# *\u00a0?Use/);
  });
  await scenario(b,'Create: undo and redo keep the cursor where the text changed',async()=>{
   const caret=sel=>b.q("$('composeRich').focus();const r=document.createRange();r.selectNodeContents($('composeRich').querySelector("+JSON.stringify(sel)+"));r.collapse(false);getSelection().removeAllRanges();getSelection().addRange(r);return 1");
   const value=()=>b.eval("$('composeMarkdown').value");
   await b.q("composeSet('# Title\\n\\nFirst text.\\n\\nLast text.\\n');return 1");
   await caret('[data-compose-block="1"] p');await b.type('A');await b.type('B');await b.click('#composeUndo');await b.type('C');
   assert.match(await value(),/First text\.AC\n\nLast text\./);assert.equal(await b.eval('document.activeElement.id'),'composeRich');
   // Redo, the start of a paragraph, and a cursor that is far from the change.
   await b.eval('composeRestore(-1)');await b.eval('composeRestore(1)');await b.type('D');assert.match(await value(),/First text\.ACD\n/);
   await b.q("const n=$('composeRich').querySelector('[data-compose-block=\"2\"] p').firstChild;getSelection().collapse(n,0);return 1");await b.type('X');await b.eval('composeRestore(-1)');await b.type('Y');assert.match(await value(),/ACD\n\nYLast text\./);
   await caret('h1');await b.eval('composeRestore(-1)');await b.type('Z');assert.match(await value(),/^# Title\n[\s\S]*\n\nZLast text\./);
   // Undoing a format changes no text, so the selection stays.
   await b.q("composeSet('One two three.');const n=$('composeRich').querySelector('p').firstChild,r=document.createRange();$('composeRich').focus();r.setStart(n,4);r.setEnd(n,7);getSelection().removeAllRanges();getSelection().addRange(r);return 1");
   await b.click('#composeToolbar [data-compose=bold]');await b.click('#composeUndo');assert.equal(await b.eval('getSelection().toString()'),'two');assert.equal(await value(),'One two three.');
   // The Markdown editor, and Undo when neither editor is in use.
   await b.q("composeSet('One.\\n\\nTwo.');$('composeMarkdown').focus();$('composeMarkdown').setSelectionRange(4,4);return 1");
   await b.type('A');await b.click('#composeUndo');assert.deepEqual(await b.q("return [document.activeElement.id,$('composeMarkdown').selectionStart]"),['composeMarkdown',4]);
   await b.type('B');assert.equal(await value(),'One.B\n\nTwo.');
   await b.q("$('composeUndo').focus();$('composeUndo').click();return 1");assert.equal(await value(),'One.\n\nTwo.');assert.notEqual(await b.eval('document.activeElement.id'),'composeRich');
   // Undoing all text, and a change inside a block that is edited only in Markdown.
   await b.q("composeSet('');return 1");await caret('p');await b.type('A');await b.eval('composeRestore(-1)');await b.type('B');assert.match(await value(),/^B\s*$/);
   await b.q("composeSet('Text\\n\\n<b>raw</b>\\n');$('composeMarkdown').value='Text\\n\\n<b>raw!</b>\\n';composeFromMarkdown();return 1");await caret('p');await b.eval('composeRestore(-1)');await b.type('!');assert.match(await value(),/^Text!\n\n<b>raw<\/b>\n$/);
  });
  await scenario(b,'Create: typing in a long rich draft replaces the Markdown only at a pause',async()=>{
   await b.q("composeSet(Array.from({length:1200},(_,i)=>'## Part '+i+'\\n\\nOpen the **job** and check it.\\n').join('\\n'));$('composeRich').focus();const r=document.createRange();r.selectNodeContents($('composeRich').querySelector('p'));r.collapse(false);getSelection().removeAllRanges();getSelection().addRange(r);return 1");
   const [writes,took]=await b.q("const md=$('composeMarkdown'),own=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value');let writes=0;Object.defineProperty(md,'value',{configurable:true,get(){return own.get.call(this)},set(v){writes++;own.set.call(this,v)}});const t=performance.now();for(const c of 'abcdefghij'){document.execCommand('insertText',false,c);document.body.offsetHeight}const took=Math.round(performance.now()-t);const during=writes;delete md.value;return [during,took]");
   assert.equal(writes,0);console.log('Long rich draft (4,800 lines): '+took/10+' ms per key');
   await b.waitFor("$('composeMarkdown').value.includes('check it.abcdefghij\\n')",'Markdown after the pause');
   await b.type('K');await b.click('#composeUndo');await b.type('L');assert.equal(await b.eval("composeText().includes('check it.abcdefghijL\\n')"),true);
   await b.type('M');await b.click('#composeMarkdown');assert.equal(await b.eval("$('composeMarkdown').value.includes('abcdefghijLM\\n')"),true);
  });
  await scenario(b,'Create: relative links and bare web addresses are edited in rich text without opening them',async()=>{
   const caret=(sel,at)=>b.q("$('composeRich').focus();const n=$('composeRich').querySelector("+JSON.stringify(sel)+").firstChild;getSelection().collapse(n,"+at+"??n.data.length);return 1"),value=()=>b.eval("$('composeMarkdown').value");
   await b.q("composeSet('See [the guide](./guide.md)\\n\\nGo to https://example.com/a_b now.\\n\\n[x](javascript:bad)\\n');return 1");
   assert.deepEqual(await b.q("return [$('composeRich').querySelectorAll('.compose-locked').length,[...$('composeRich').querySelectorAll('a')].map(x=>x.getAttribute('href'))]"),[1,['https://example.com/a_b']]);
   await caret('.preview-link',3);await b.type(' new');await caret('.preview-link',null);await b.type(' ');await b.type('today');
   assert.match(await value(),/^See \[the new guide\]\(\.\/guide\.md\) today\n\nGo to https:\/\/example\.com\/a_b now\./);
   await caret('.preview-link',null);await b.type(' ');await b.type('later');await b.eval('composeRestore(-1)');await b.type('on');assert.equal(await b.eval("composeText().includes('\\u00a0')"),false);assert.match(await value(),/\(\.\/guide\.md\) on today/);
   await caret('a',19);await b.type('/docs');await caret('a',null);await b.type('_c');
   assert.match(await value(),/\n\nGo to https:\/\/example\.com\/docs\/a_b_c now\.\n\n\[x\]\(javascript:bad\)\n$/);
   await b.click('#composeRich .preview-link');await b.click('#composeRich a');assert.equal(await b.eval("location.hash+document.activeElement.id"),'#createcomposeRich');
  });
  await scenario(b,'Create: a blank draft is ready for typing, and an MDX file keeps its name',async()=>{
   const caret=()=>b.q("$('composeRich').focus();const p=$('composeRich').querySelector('p');getSelection().collapse(p.firstChild.nodeType===3?p.firstChild:p,0);return 1");
   await b.q("composeSet('\\n\\n');return 1");assert.equal((await b.eval("$('composeRich').innerText")).trim(),'');await caret();await b.type('First words');assert.equal((await b.eval("$('composeMarkdown').value")).trim(),'First words');
   await b.q("composeSet('\\n\\nText\\n\\nLast\\n');return 1");assert.doesNotMatch(await b.eval("$('composeRich').innerText"),/Nothing to preview/);await caret();await b.type('A');assert.match(await b.eval("$('composeMarkdown').value"),/^\s*AText\n\nLast\n$/);
   const file=path.join(b.downloads,'page source.mdx');fs.writeFileSync(file,'# Page\n\n<Note />\n');await b.files('#composeFile',[file]);await b.waitFor("$('composeMarkdown').value.startsWith('# Page')",'the MDX file');fs.unlinkSync(file);
   await b.click('#composeExport');const end=Date.now()+5000;while(!fs.existsSync(file)&&Date.now()<end)await sleep(50);assert.equal(fs.readFileSync(file,'utf8'),'# Page\n\n<Note />\n');
  });
  await scenario(b,'Create: rich paragraphs, tables, nested lists, and code serialize to Markdown',async()=>{
   await b.q("composeSet('# Heading\\n\\nParagraph\\n\\n| A | B |\\n| --- | --- |\\n| one | two |\\n\\n- Parent\\n  - Child\\n\\n```js\\nx\\n```');composeTab('rich');return 1");
   await b.q("const cell=$('composeRich').querySelector('td');const r=document.createRange();r.selectNodeContents(cell);getSelection().removeAllRanges();getSelection().addRange(r);$('composeRich').focus();return 1");await b.type('new | value');assert.match(await b.eval("$('composeMarkdown').value"),/new \\\| value/);
   await b.q("const p=$('composeRich').querySelector('p');const r=document.createRange();r.selectNodeContents(p);r.collapse(false);getSelection().removeAllRanges();getSelection().addRange(r);return 1");await b.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});await b.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await b.type('Second paragraph');
   const draft=await b.eval("$('composeMarkdown').value");assert.match(draft,/Paragraph\n\nSecond paragraph/);assert.match(draft,/- Parent\n  - Child/);assert.match(draft,/```js\nx\n```/);
  });
  await scenario(b,'Create: rich heading, code, lists, quote, link, and table controls update Markdown',async()=>{
   await b.open(fileUrl+'#create');
   const select=()=>b.q("$('composeRich').focus();const p=$('composeRich').querySelector('p'),r=document.createRange();r.selectNodeContents(p);getSelection().removeAllRanges();getSelection().addRange(r);composeActive='rich';return 1");
   for(const [action,pattern] of [['heading2',/^## Text/],['code',/`Text`/],['codeblock',/```\nText\n```/],['bullet',/- Text/],['number',/1\. Text/],['quote',/> Text/]]){
    await b.q("composeSet('Text');return 1");await select();await b.q('composeFormat('+JSON.stringify(action)+');return 1');const draft=await b.eval("$('composeMarkdown').value");assert.match(draft,pattern,action+': '+JSON.stringify(draft)+' DOM '+await b.eval("$('composeRich').innerHTML"));
   }
   await b.q("composeSet('Text');return 1");await select();await b.q("const saved=window.prompt;window.prompt=()=> 'https://example.com';composeFormat('link');window.prompt=saved;return 1");assert.match(await b.eval("$('composeMarkdown').value"),/\[Text\]\(https:\/\/example.com\)/);
   await b.q("composeSet('Text');return 1");await select();await b.click('#composeToolbar [data-compose=table]');assert.match(await b.eval("$('composeMarkdown').value"),/\| Column 1 \| Column 2 \|/);
  });
  await scenario(b,'Create: source-only content stays inert and rich paste ignores HTML',async()=>{
   await b.q("window.composePwned=0;composeSet('<script>window.composePwned=1</script>\\n\\n![r](https://remote.invalid/a.png)\\n\\n<X onOpen={bad}/>\\n\\nSafe paragraph');return 1");
   assert.deepEqual(await b.q("return [window.composePwned,$('composeRich').querySelectorAll('script,img,iframe').length,$('composeRich').querySelectorAll('[contenteditable=false]').length]"),[0,0,3]);
   await b.q("const p=$('composeRich').querySelector('p');$('composeRich').focus();const r=document.createRange();r.selectNodeContents(p);getSelection().removeAllRanges();getSelection().addRange(r);const data=new DataTransfer();data.setData('text/plain','Pasted text');data.setData('text/html','<img src=https://remote.invalid/x onerror=bad()>');$('composeRich').dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,cancelable:true,bubbles:true}));return 1");
   assert.match(await b.eval("$('composeMarkdown').value"),/Pasted text/);assert.equal(await b.eval("$('composeRich').querySelectorAll('img').length"),0);
  });
  await scenario(b,'Create: desktop, dark, narrow layout, and keyboard editor tabs',async()=>{
   await b.q("composeSet('# Create documentation\\n\\nWrite here in **rich text** or Markdown.\\n\\n## Steps\\n\\n1. Open the app.\\n2. Create a draft.\\n\\n| Format | Editor |\\n| --- | --- |\\n| Markdown | Left pane |\\n| Rich text | Right pane |');return 1");
   await b.size(1440,900);await b.eval("document.documentElement.dataset.theme='light'");assert.deepEqual(await b.q("return ['composeMarkdownPane','composeRichPane'].map(id=>$(id).getBoundingClientRect().width>0)"),[true,true]);
   if(process.env.DSL_CAPTURE)fs.writeFileSync(path.join(process.env.DSL_CAPTURE,'create-desktop.png'),Buffer.from((await b.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
   await b.click('#themeToggle');assert.equal(await b.eval("document.documentElement.dataset.theme"),'dark');
   if(process.env.DSL_CAPTURE)fs.writeFileSync(path.join(process.env.DSL_CAPTURE,'create-dark.png'),Buffer.from((await b.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
   await b.size(390,844);await b.click('#composeRichTab');assert.equal(await b.eval("$('composeMarkdownPane').getBoundingClientRect().width"),0);assert(await b.eval("$('composeRich').clientHeight>100"));
   await b.q("$('composeRichTab').focus();return 1");await b.key('ArrowLeft');assert.equal(await b.eval("document.activeElement.id"),'composeMarkdownTab');
   assert.equal(await b.eval('document.documentElement.scrollWidth<=innerWidth'),true);
   if(process.env.DSL_CAPTURE)fs.writeFileSync(path.join(process.env.DSL_CAPTURE,'create-mobile.png'),Buffer.from((await b.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
   await b.size(640,360);assert(await b.eval("$('composePanes').clientHeight>=180"));await b.size(1440,900);
  });
  await scenario(b,'Create: Markdown export and explicit handoff to Review',async()=>{
   await b.q("composeSet('Open the web site.');$('composeMarkdown').value+='\\n\\nDraft';composeFromMarkdown();return 1");
   const expected=await b.eval("$('composeMarkdown').value");await b.click('#composeExport');await b.waitFor("!composeDirty()",'exported state');
   await b.click('#composeReview');await b.waitFor("currentRoute==='review'",'Review handoff');assert.equal(await b.eval('src.value'),expected);assert.equal(await b.eval("$('composeMarkdown').value"),expected);
   const downloaded=path.join(b.downloads,'document.md');const end=Date.now()+5000;while(!fs.existsSync(downloaded)&&Date.now()<end)await sleep(50);assert.equal(fs.readFileSync(downloaded,'utf8'),expected);
   await b.reload();
  });
  await scenario(b,'Help and tour: offer, highlight placement, modal page, keyboard, restore, Help home, search, On this page, and Show me',async()=>{
   await b.open(fileUrl);
   await b.click('#navWorkspace');await b.q("confirm=()=>true;if($('source').value)clearDocument();setPreview(false);return 1");
   await b.waitFor("!!document.querySelector('#cards [data-start=tour]')",'the tour offer in the start panel');
   assert.equal(await b.eval("document.getElementById('tourDialog').open"),false,'the tour never starts by itself');
   // Each step: the ring surrounds every visible target, and the card is inside the window and beside the ring.
   // The ring and card glide between steps unless reduced motion is on, so placement is read after the movement.
   const settle=()=>sleep(320);
   const place=`const d=document.getElementById('tourDialog'),ring=document.getElementById('tourRing').getBoundingClientRect(),card=document.getElementById('tourCard').getBoundingClientRect();
    const inside=card.left>=0&&card.top>=0&&card.right<=innerWidth+1&&card.bottom<=innerHeight+1,overlap=!(card.right<=ring.left||card.left>=ring.right||card.bottom<=ring.top||card.top>=ring.bottom);
    return {open:d.open,title:document.getElementById('tourTitle').textContent,center:d.classList.contains('tour-center'),ring:[ring.left,ring.top,ring.right,ring.bottom],inside,overlap,focus:!!document.activeElement.closest('#tourDialog')}`;
   const around=sel=>b.q(`const ring=document.getElementById('tourRing').getBoundingClientRect();return [...document.querySelectorAll(${JSON.stringify(sel)})].slice(0,1).every(e=>{const r=e.getBoundingClientRect(),l=Math.max(r.left,4),t=Math.max(r.top,4),rt=Math.min(r.right,innerWidth-4),bt=Math.min(r.bottom,innerHeight-4);return l>=ring.left-1&&t>=ring.top-1&&rt<=ring.right+1&&bt<=ring.bottom+1})`);
   await b.click('#cards [data-start=tour]');await b.waitFor("document.getElementById('tourDialog').open",'the tour');
   await b.waitFor(findings(17),'the sample findings for the tour');
   await settle();let s=await b.q(place);assert.equal(s.title,'Find your way around');assert(s.inside&&!s.overlap&&s.focus,'step 1 placement: '+JSON.stringify(s));assert(await around('.rail'),'the ring surrounds the rail');
   // The page behind the tour can't be used: a click on Settings does nothing.
   await b.click('#navSettings').catch(()=>{});assert.equal(await b.eval("document.getElementById('viewSettings').hidden"),true,'the page is inert during the tour');
   const targets=[null,'.doc-tools','#settingsButton','#documentPaper mark[data-f]','#cards article.is-active','.doc-head .segmented','#exportShortcut'];
   for(let i=1;i<7;i++){
    await b.key('ArrowRight');await settle();s=await b.q(place);
    assert(s.inside&&!s.overlap&&s.focus,'step '+(i+1)+' placement: '+JSON.stringify(s));assert(await around(targets[i]),'step '+(i+1)+' ring surrounds '+targets[i]);
   }
   await b.key('ArrowRight');await settle();s=await b.q(place);assert.equal(s.title,'You’re ready');assert(s.center&&s.inside,'the last step is centered');
   await b.key('ArrowLeft');assert.equal((await b.q(place)).title,'Save your work');
   // Escape ends the tour, clears the sample, and remembers that the tour was seen.
   await b.key('Escape');await b.waitFor("!document.getElementById('tourDialog').open",'the tour to close');
   assert.deepEqual(await b.q("return [$('source').value,!!document.querySelector('#cards [data-start=tour]'),JSON.parse(localStorage.getItem('docstylelens.settings')).tourSeen,getComputedStyle(document.getElementById('tourRing')).display]"),['',false,true,'none']);
   // A writer's document is never replaced: the tour runs on it and leaves it as it was.
   await b.q("$('source').value='Click on the Save button.';$('source').oninput();$('run').click();setDocMode('edit');return 1");
   await b.click('#showShortcuts').catch(async()=>{await b.key('?')});await b.click('#shortcutTour');await b.waitFor("document.getElementById('tourDialog').open",'the tour from the shortcuts list');
   for(let i=0;i<4;i++)await b.click('#tourNext');await settle();assert(await around('#cards article.is-active'),'the tour selects a finding in the writer document');
   await b.click('#tourSkip');await b.waitFor("!document.getElementById('tourDialog').open",'Skip tour');
   assert.deepEqual(await b.q("return [$('source').value,document.getElementById('viewReview').dataset.mode]"),['Click on the Save button.','edit']);
   // Help: the rail opens the Help home page, with a task card for each page.
   await b.click('#navHelp');await b.waitFor("!document.getElementById('viewHelp').hidden&&!document.getElementById('helpHome').hidden&&document.querySelectorAll('#helpCards a').length===9",'the Help home page');
   // Search filters the topics as you type, and Enter opens the first result at its topic, marked in On this page.
   await b.click('#helpSearch');await b.type('tracked changes');
   await b.waitFor("document.getElementById('helpBrowse').hidden&&document.querySelector('#helpResultList a')?.getAttribute('href')==='#help/save-and-export/export-a-word-copy-with-tracked-changes'",'search results');
   await b.key('Enter');await b.waitFor("location.hash==='#help/save-and-export/export-a-word-copy-with-tracked-changes'&&!document.getElementById('helpArticle').hidden",'the first result');
   const wordTop="Math.round(document.getElementById('help-save-and-export-export-a-word-copy-with-tracked-changes').getBoundingClientRect().top)";
   await b.waitFor(`${wordTop}>=0&&${wordTop}<innerHeight-120&&document.querySelector('#helpToc a[aria-current=location]')?.dataset.topic==='export-a-word-copy-with-tracked-changes'`,'the topic in view and marked in On this page');
   // On this page sits beside the article on a wide screen and follows the scrolling.
   assert(await b.eval("document.getElementById('helpToc').getBoundingClientRect().left>document.getElementById('helpPage').getBoundingClientRect().right"),'On this page is to the right of the article');
   await b.q("const w=document.getElementById('workspace');w.scrollTop=0;w.dispatchEvent(new Event('scroll'));return 1");
   await b.waitFor("document.querySelector('#helpToc a[aria-current=location]')?.dataset.topic==='copy-the-text'",'the first topic marked at the top of the page');
   assert.deepEqual(await b.q("const p=document.getElementById('helpPage');return [!!p.querySelector('.help-crumbs a[href=\"#help\"]'),!!p.querySelector('p.help-lead'),!!p.querySelector('.help-callout.is-important'),p.querySelectorAll('kbd').length>0]"),[true,true,true,true],'breadcrumb, lead, callout, and keycaps');
   // Show me opens the Review view with the real control highlighted, and returns to the same place in Help.
   await b.click('#helpPage button[data-show="export"]');await b.waitFor("document.getElementById('tourDialog').open&&!document.getElementById('viewReview').hidden",'Show me');
   await settle();s=await b.q(place);assert.equal(s.title,'Export');assert(s.inside&&!s.overlap&&s.focus,'Show me placement: '+JSON.stringify(s));assert(await around('#exportShortcut'),'the ring surrounds Export');
   assert.deepEqual(await b.q("return [$('tourCount').textContent,$('tourNext').textContent,$('tourBack').hidden,$('tourSkip').hidden]"),['Show me','Back to Help',true,true]);
   await b.key('Escape');await b.waitFor("!document.getElementById('tourDialog').open&&!document.getElementById('viewHelp').hidden&&location.hash==='#help/save-and-export/export-a-word-copy-with-tracked-changes'",'Help after Show me');
   assert.equal(await b.eval("document.activeElement.dataset.show"),'export','focus returns to Show me');
   // Page and topic links work, including a second click on the same topic.
   await b.click('#helpNav a[href="#help/fix-findings"]');await b.waitFor("location.hash==='#help/fix-findings'&&/Fix findings/.test(document.querySelector('#helpPage h1').textContent)",'the Fix findings page');
   await b.click('#helpToc a[href="#help/fix-findings/compare-with-the-original-text"]');
   const topicTop="Math.round(document.getElementById('help-fix-findings-compare-with-the-original-text').getBoundingClientRect().top)";
   // The topic is near the end of its page, so it may stop below the top of the window when the page can't scroll further.
   const topicVisible=`${topicTop}>=0&&${topicTop}<innerHeight-120`;
   await b.waitFor(topicVisible,'the topic scrolled into view');
   await b.q("document.getElementById('workspace').scrollTop=0;scrollTo(0,0);return 1");assert.equal(await b.eval(topicVisible),false,'the topic is out of view before the second click');
   await b.click('#helpToc a[href="#help/fix-findings/compare-with-the-original-text"]');await b.waitFor(topicVisible,'the same topic again');
   await b.click('#helpPager a[href="#help/review-an-api-file"]');await b.waitFor("location.hash==='#help/review-an-api-file'&&/Review an API file/.test(document.querySelector('#helpPage h1')?.textContent)",'the previous page link');
   await b.click('#helpPage a[href="#help/reference/keyboard-shortcuts"]');await b.waitFor("location.hash==='#help/reference/keyboard-shortcuts'&&/Reference/.test(document.querySelector('#helpPage h1').textContent)",'a link inside a guide page');
   await b.click('#helpPage .help-crumbs a[href="#help"]');await b.waitFor("location.hash==='#help'&&!document.getElementById('helpHome').hidden",'the breadcrumb back to Help home');
   // The tour from Help home returns to Help home when it ends.
   await b.click('#helpTour');await b.waitFor("document.getElementById('tourDialog').open",'the tour from Help');await b.key('Escape');
   await b.waitFor("!document.getElementById('viewHelp').hidden&&location.hash==='#help'&&!document.getElementById('helpHome').hidden",'Help after the tour');
   // Help for this view: the top bar's help link opens the topic for the open view.
   await b.click('#navCoverage');await b.click('#contextHelp');
   await b.waitFor("location.hash==='#help/go-further/see-what-was-checked'&&!document.getElementById('helpArticle').hidden&&document.getElementById('contextHelp').hidden",'the Coverage help topic');
   const coverTop="Math.round(document.getElementById('help-go-further-see-what-was-checked').getBoundingClientRect().top)";
   await b.waitFor(`${coverTop}>=0&&${coverTop}<innerHeight-120`,'the Coverage help topic in view');
   await b.q("location.hash='#help';return 1");await b.waitFor("!document.getElementById('helpHome').hidden",'Help home again');
   // Narrow window: Help stacks without sideways scrolling, and the tour card stays inside the window.
   await b.q("location.hash='#help/reference/keyboard-shortcuts';return 1");await b.waitFor("!document.getElementById('helpArticle').hidden",'the Reference page again');
   await b.size(390,844);await sleep(150);assert(await b.eval('document.documentElement.scrollWidth-innerWidth')<=0,'a Help page scrolls sideways at 390 px');
   await b.q("location.hash='#help';return 1");await b.waitFor("!document.getElementById('helpHome').hidden",'Help home on a narrow screen');await sleep(150);
   assert(await b.eval('document.documentElement.scrollWidth-innerWidth')<=0,'Help home scrolls sideways at 390 px');
   await b.click('#navRules');assert(await b.eval("(()=>{const r=document.getElementById('contextHelp').getBoundingClientRect();return r.width>=34&&r.right<=innerWidth&&r.top>=0})()"),'Help for this view fits the narrow top bar');
   assert(await b.eval('document.documentElement.scrollWidth-innerWidth')<=0,'the top bar with the help link scrolls sideways at 390 px');
   await b.q("location.hash='#help';return 1");await b.waitFor("!document.getElementById('helpHome').hidden",'Help home on a narrow screen again');
   await b.click('#helpTour');await b.waitFor("document.getElementById('tourDialog').open",'the tour on a narrow screen');
   for(let i=0;i<7;i++){await settle();s=await b.q(place);assert(s.inside,'narrow step '+(i+1)+' card is outside the window: '+JSON.stringify(s));await b.key('ArrowRight')}
   await b.key('Escape');await b.size(1440,900);
   await b.q("confirm=()=>true;clearDocument();return 1");await b.click('#navWorkspace');
  });
  await scenario(b,'View tours: every step placed beside its controls, the sample for Coverage and AI, and the return',async()=>{
   await b.open(fileUrl);await b.click('#navWorkspace');await b.q("confirm=()=>true;if($('source').value)clearDocument();setPreview(false);return 1");
   const settle=()=>sleep(320);
   const step=`const ring=document.getElementById('tourRing'),r=ring.getBoundingClientRect(),c=document.getElementById('tourCard').getBoundingClientRect(),d=document.getElementById('tourDialog');
    const els=tourTargets(tourSteps[tourStep]).map(e=>e.getBoundingClientRect()).filter(x=>x.width&&x.height&&x.bottom>0&&x.top<innerHeight);
    const around=!ring.hidden&&els.every(x=>Math.max(x.left,4)>=r.left-1&&Math.max(x.top,4)>=r.top-1&&Math.min(x.right,innerWidth-4)<=r.right+1&&Math.min(x.bottom,innerHeight-4)<=r.bottom+1);
    const inside=c.left>=0&&c.top>=0&&c.right<=innerWidth+1&&c.bottom<=innerHeight+1,overlap=!ring.hidden&&!(c.right<=r.left||c.left>=r.right||c.bottom<=r.top||c.top>=r.bottom);
    return {count:document.getElementById('tourCount').textContent,title:document.getElementById('tourTitle').textContent,targets:els.length,around,inside,overlap,center:d.classList.contains('tour-center'),focus:!!document.activeElement.closest('#tourDialog')}`;
   // The Tour button opens the picker with this view's tour chosen and focused, inside the window and lined up with the
   // button's right edge; optionally choose another.
   const pick=async(sel,view,other)=>{
    await b.click(sel);await b.waitFor("document.getElementById('tourMenu').hidden===false",'the tour picker for '+view);
    const m=await b.q(`const m=$('tourMenu').getBoundingClientRect(),c=$('tourMenu').querySelector('input:checked');return {checked:c&&c.value,focus:document.activeElement===c,expanded:document.querySelector('${sel}').getAttribute('aria-expanded'),inside:m.left>=0&&m.top>=0&&m.right<=innerWidth&&m.bottom<=innerHeight,aligned:Math.abs(m.right-document.querySelector('${sel}').getBoundingClientRect().right)<=1}`);
    assert.deepEqual(m,{checked:view,focus:true,expanded:'true',inside:true,aligned:true},view+' picker: '+JSON.stringify(m));
    if(other)await b.click(`#tourMenu input[value=${other}]`);
    await b.click('#tourMenuStart');
   };
   const walk=async(view,label)=>{
    await b.waitFor("document.getElementById('tourDialog').open",label+' tour');
    const n=Number((await b.q(step)).count.match(/of (\d+)/)[1]);
    for(let i=0;i<n;i++){
     await settle();const s=await b.q(step);
     assert(s.count.startsWith(label+' · Step '+(i+1)+' of '+n),label+' count: '+s.count);
     assert(s.targets>0&&s.around,label+' step '+(i+1)+' ('+s.title+') highlight: '+JSON.stringify(s));
     assert(s.inside&&!s.overlap&&s.focus,label+' step '+(i+1)+' ('+s.title+') card: '+JSON.stringify(s));
     if(i<n-1)await b.key('ArrowRight');
    }
    return n;
   };
   for(const [view,label] of [['create','Create'],['export','Export'],['ai','AI'],['coverage','Coverage'],['rules','Rules'],['quiz','Quiz'],['settings','Settings']]){
    await b.q(`location.hash='#${view}';return 1`);await b.waitFor(`currentRoute==='${view}'`,'the '+label+' view');
    const seen=await b.eval("localStorage.getItem('docstylelens.settings')");
    await pick(`#${await b.eval(`routes['${view}'][1]`)} .view-foot [data-tour-menu=${view}]`,view);
    const n=await walk(view,label);assert(n>=3,label+' has at least three steps');
    if(view==='coverage'||view==='ai')assert.equal(await b.eval("$('source').value===example"),true,label+' uses the sample for an empty document');
    // Done returns to the same view with focus on its Tour button, and clears the sample.
    await b.click('#tourNext');await b.waitFor(`!document.getElementById('tourDialog').open&&location.hash==='#${view}'&&currentRoute==='${view}'`,label+' after the tour');
    assert.deepEqual(await b.q("return [document.activeElement.dataset.tourMenu,document.activeElement.getAttribute('aria-expanded'),$('tourMenu').hidden]"),[view,'false',true],label+' returns focus to its Tour button');
    assert.deepEqual(await b.q("return [$('source').value,localStorage.getItem('docstylelens.settings')]"),['',seen],label+' clears the sample and leaves the saved settings, including tourSeen, as they were');
   }
   // From the Tour button at the bottom of a view, another tour opens its view and returns there, with focus on the button.
   await b.q("location.hash='#coverage';return 1");await b.waitFor("currentRoute==='coverage'",'Coverage');
   const coverageTour='#viewCoverage .view-foot [data-tour-menu=coverage]';
   await pick(coverageTour,'coverage','rules');await b.waitFor("document.getElementById('tourDialog').open&&currentRoute==='rules'",'the Rules tour from Coverage');
   await b.key('Escape');await b.waitFor("!document.getElementById('tourDialog').open&&currentRoute==='coverage'",'Coverage after the tour');
   assert.equal(await b.eval("document.activeElement.closest('.view-foot')&&document.activeElement.dataset.tourMenu"),'coverage','focus returns to the Tour button');
   // Review in the picker starts the main tour and returns to the view where it started.
   await pick(coverageTour,'coverage','review');await b.waitFor("document.getElementById('tourDialog').open&&currentRoute==='review'&&$('tourCount').textContent==='Step 1 of 8'",'the main tour from Coverage');
   await b.key('Escape');await b.waitFor("!document.getElementById('tourDialog').open&&currentRoute==='coverage'",'Coverage after the main tour');
   assert.equal(await b.eval("document.activeElement.closest('.view-foot')&&document.activeElement.dataset.tourMenu"),'coverage','focus returns to the Tour button after the main tour');
   // Every Tour button looks the same as Review's, at the right end of its row.
   const looks=sel=>b.q(`const t=document.querySelector('${sel}'),s=getComputedStyle(t),r=t.getBoundingClientRect(),row=t.parentElement.getBoundingClientRect();return {font:s.fontSize+' '+s.fontWeight+' '+s.color,h:Math.round(r.height),right:Math.abs(row.right-r.right)<=24}`);
   const coverageLook=await looks(coverageTour);
   // Review's Tour button in the shortcut bar opens the picker above it with the main tour chosen.
   await b.click('#navWorkspace');
   assert(await b.eval("document.querySelector('.shortcut-bar').getBoundingClientRect().height<44&&getComputedStyle(document.querySelector('.bar-undo')).display!=='none'"),'the shortcut bar keeps every hint and both links on one row at 1440 px');
   const reviewLook=await looks('#reviewTour');assert.deepEqual({...coverageLook,right:true},{...reviewLook,right:true},'the Coverage Tour button looks like Review\'s: '+JSON.stringify([coverageLook,reviewLook]));
   assert(coverageLook.right,'the Coverage Tour button is at the right end of its footer');
   await pick('#reviewTour','review');await b.waitFor("document.getElementById('tourDialog').open&&$('tourCount').textContent==='Step 1 of 8'",'the main tour from Review');
   await b.key('Escape');await b.waitFor("!document.getElementById('tourDialog').open&&currentRoute==='review'",'Review after the tour');
   // Another tour from Review's picker opens that view and returns to Review, with focus on the Tour button.
   await pick('#reviewTour','review','settings');await b.waitFor("document.getElementById('tourDialog').open&&currentRoute==='settings'&&$('tourCount').textContent==='Settings · Step 1 of 5'",'the Settings tour from Review');
   await b.key('Escape');await b.waitFor("!document.getElementById('tourDialog').open&&currentRoute==='review'",'Review after the Settings tour');
   assert.equal(await b.eval("document.activeElement.id"),'reviewTour','focus returns to Review\'s Tour button');
   // Exception: Esc and Cancel close the picker, start nothing, and return focus to the button.
   await b.click('#reviewTour');await b.waitFor("$('tourMenu').hidden===false",'picker');
   assert(await b.eval("$('tourMenu').getBoundingClientRect().bottom<=$('reviewTour').getBoundingClientRect().top"),'the picker opens above the button at the bottom of the window');
   await b.key('Escape');assert.deepEqual(await b.q("return [$('tourMenu').hidden,document.activeElement.id,document.getElementById('tourDialog').open,$('reviewTour').getAttribute('aria-expanded')]"),[true,'reviewTour',false,'false'],'Esc closes the picker');
   await b.click('#reviewTour');await b.waitFor("$('tourMenu').hidden===false",'picker');await b.click('#tourMenuCancel');
   assert.deepEqual(await b.q("return [$('tourMenu').hidden,document.activeElement.id,document.getElementById('tourDialog').open]"),[true,'reviewTour',false],'Cancel closes the picker');
   // From Help home, a view tour opens its view and Esc returns to Help home.
   await b.q("location.hash='#help';return 1");await b.waitFor("!document.getElementById('helpHome').hidden",'Help home');
   await b.click('.help-view-tours [data-view-tour=rules]');await b.waitFor("document.getElementById('tourDialog').open&&currentRoute==='rules'",'the Rules tour from Help home');
   await b.key('Escape');await b.waitFor("!document.getElementById('tourDialog').open&&location.hash==='#help'&&!document.getElementById('helpHome').hidden",'Help home after the tour');
   // Exception: a document that hasn't been reviewed gets one centered step that says so, and the text stays.
   await b.q("location.hash='#coverage';$('source').value='Click on the Save button.';$('source').oninput();return 1");await b.waitFor("currentRoute==='coverage'",'Coverage');
   await pick('#viewCoverage .view-foot [data-tour-menu=coverage]','coverage');await b.waitFor("document.getElementById('tourDialog').open",'the Coverage tour without a review');await settle();
   let s=await b.q(step);assert.deepEqual([s.title,s.count,s.center,s.inside],['Review your document first','Coverage · Step 1 of 1',true,true]);
   await b.key('Escape');await b.waitFor("!document.getElementById('tourDialog').open",'close');assert.equal(await b.eval("$('source').value"),'Click on the Save button.');
   await b.q("confirm=()=>true;clearDocument();return 1");
   // Narrow window: the Settings and Create cards stay inside the window.
   await b.size(390,844);
   for(const [view,label] of [['settings','Settings'],['create','Create']]){
    await b.q(`location.hash='#${view}';return 1`);await b.waitFor(`currentRoute==='${view}'`,label);await sleep(150);
    await pick(`#${await b.eval(`routes['${view}'][1]`)} .view-foot [data-tour-menu=${view}]`,view);await walk(view,label);await b.key('Escape');await b.waitFor("!document.getElementById('tourDialog').open",'close');
   }
   // Every footer wraps on a narrow screen without sideways scrolling.
   for(const view of ['create','export','ai','coverage','rules','quiz','settings']){
    await b.q(`location.hash='#${view}';return 1`);await b.waitFor(`currentRoute==='${view}'`,view);await sleep(120);
    assert(await b.eval(`(()=>{const f=document.querySelector('#'+routes['${view}'][1]+' .view-foot').getBoundingClientRect();return f.width>0&&f.right<=innerWidth+1&&document.documentElement.scrollWidth<=innerWidth})()`),view+' footer fits at 390 px');
   }
   await b.size(1440,900);await b.click('#navWorkspace');
  });
  await scenario(b,'Remembered settings across a reload',async()=>{
   await b.click('#navSettings');
   await b.q("const a=document.getElementById('setAudience');a.value='general';a.dispatchEvent(new Event('change'));const v=document.getElementById('setVendor');v.value='Azure';v.dispatchEvent(new Event('change'));return 1");
   await b.reload();assert.deepEqual(await b.q("return [document.getElementById('audience').value,document.getElementById('vendor').value,document.getElementById('source').value]"),['general','Azure','']);
   await b.click('#navSettings');await b.click('#rememberSettings');await b.reload();
   assert.deepEqual(await b.q("return [document.getElementById('audience').value,document.getElementById('rememberSettings').checked]"),['technical',false]);
   await b.eval('localStorage.clear()');
  });
  await scenario(b,'Learn from my document: questions from a review, Show in Review and back, results, and a phone',async()=>{
   await b.open(fileUrl);await b.eval('localStorage.clear()');await b.reload();await b.click('#navQuiz');
   assert.deepEqual(await b.q("return [$('quizDocumentStart').checkVisibility(),$('quizDocumentOpen').textContent]"),[false,'Open a document']);
   await b.click('#quizDocumentOpen');await b.waitFor("currentRoute==='review'",'Review');
   await b.q("replaceText('# Set Up Your Backups\\n\\nIn order to protect your project, open the page.\\n\\nThe web site shows the progress.\\n\\nThe name will appear in reports.\\n\\nPlease select a region.',null,'backup.md');return 1");
   await b.click('#navQuiz');assert.match(await b.eval("$('quizDocumentText').textContent"),/^backup\.md · \d questions/);
   await b.click('#quizDocumentStart');await b.waitFor("document.activeElement.id==='quizPrompt'",'focus on the question');const n=await b.eval('quizRun.list.length');assert(n>=4,n+' questions');
   for(let i=0;i<n;i++){
    const [kind,at]=await b.q("const x=quizRun.list[quizRun.i];return [x.q.kind,x.choices.findIndex((c,i)=>quizCorrect(x,i)==="+(i!==0)+")]");
    await b.click(kind==='find'?'[data-quizpart="'+at+'"]':'input[name=quizChoice][value="'+at+'"]');await b.click('#quizNext');assert.equal(await b.eval("$('quizVerdict').textContent"),i?'Correct':'Not quite');
    await b.size(390,844);assert(await b.q("return document.documentElement.scrollWidth<=innerWidth&&$('workspace').scrollWidth<=$('workspace').clientWidth"),kind+' fits a phone');await b.size(1440,900);
    if(i===1){await b.click('[name=quizSkip]');
     await b.click('[data-quizfinding]');await b.waitFor("currentRoute==='review'&&document.activeElement.matches('#cards .finding.is-active')",'the finding in Review');
     assert.equal(await b.eval('activeKey===findingKey(quizRun.list[1].q.finding)'),true);await b.click('#navQuiz');assert.deepEqual(await b.q("return [$('quizQuestion').checkVisibility(),document.querySelector('[name=quizSkip]').checked]"),[true,true])}
    await b.click('#quizNext');
   }
   assert.match(await b.eval("$('quizResultBody').textContent"),new RegExp((n-2)+' of '+(n-1)));assert(!/backup|protect/.test(await b.eval('JSON.stringify(localStorage)')),'no document text is stored');
   await b.click('#quizResultBody [data-quizreview]');await b.waitFor("currentRoute==='review'",'Review from the results');
   await b.q("replaceText('');return 1");await b.click('#navQuiz');assert.deepEqual(await b.q("return [$('quizHome').checkVisibility(),$('quizResultBody').textContent]"),[true,'']);await b.click('#navWorkspace');
  });
  await scenario(b,'Quiz: every kind of question with the mouse and the keyboard, results, practice, a reload, and a phone',async()=>{
   await b.open(fileUrl);await b.eval('localStorage.clear()');await b.reload();await b.click('#navQuiz');
   assert.deepEqual(await b.q("return [document.querySelectorAll('.quiz-topic').length,$('quizMistakes').disabled,$('quizReset').hidden]"),[4,true,true]);
   // The level switch works with the mouse and the keyboard, and keeps the focus.
   const level=()=>b.q("return [$('quizBeginner').getAttribute('aria-pressed'),$('quizAdvanced').getAttribute('aria-pressed'),document.activeElement.id]");
   await b.click('#quizAdvanced');assert.deepEqual(await level(),['false','true','quizAdvanced']);
   // Puts one question of each kind first, so that the check doesn't depend on chance.
   const ask=ids=>b.q("quizRun={what:'openapi',i:0,pick:-1,done:false,results:[],list:"+JSON.stringify(ids)+".map(id=>{const q=quizById.get(id);return {q,choices:q.parts||q.a}})};quizAsk();return 1");
   const fits=what=>b.q("return document.documentElement.scrollWidth<=innerWidth&&$('workspace').scrollWidth<=$('workspace').clientWidth").then(x=>assert(x,what+' fits the window'));
   const press=async(code,text,vk)=>{const k={key:code==='Space'?' ':code,code,windowsVirtualKeyCode:vk};await b.send('Input.dispatchKeyEvent',{type:'keyDown',text,...k});await b.send('Input.dispatchKeyEvent',{type:'keyUp',...k})};
   await b.click('[data-quiz=openapi]');await b.waitFor("document.activeElement.id==='quizPrompt'",'focus on the question');assert.match(await b.eval("$('quizTopicName').textContent"),/ · Advanced$/);assert.equal(await b.eval("$('quizCount').textContent"),'Question 1 of 10');
   await ask(['o1','o3','m5','m4']);
   // Mouse: an incorrect answer, marked in words. The mark stays inside its box.
   await b.click('.quiz-choice:nth-of-type(2)');await b.click('#quizNext');
   assert.deepEqual(await b.q("return [$('quizVerdict').textContent,document.activeElement.id,[...document.querySelectorAll('.quiz-mark')].map(x=>x.textContent),[...document.querySelectorAll('.quiz-mark')].every(x=>x.getBoundingClientRect().right<=x.parentElement.getBoundingClientRect().right)]"),['Not quite','quizVerdict',['✓ Correct answer','✗ Your answer'],true]);
   await b.click('#quizNext');await b.click('[data-quizpart="3"]');assert.equal(await b.eval("document.querySelector('[data-quizpart=\"3\"]').getAttribute('aria-pressed')"),'true');await b.click('#quizNext');assert.equal(await b.eval("$('quizVerdict').textContent"),'Correct');await b.click('#quizNext');
   // Keyboard: Tab to the choices, Space to choose, and Enter to check and to go on.
   await b.key('Tab');await press('Space',' ',32);assert.equal(await b.eval("$('quizNext').disabled"),false);await press('Enter','\r',13);await b.waitFor("document.activeElement.id==='quizVerdict'",'the verdict after Enter');assert.equal(await b.eval("$('quizVerdict').textContent"),'Correct');
   for(let i=0;i<5&&await b.eval("document.activeElement.id!=='quizNext'");i++)await b.key('Tab');
   await press('Enter','\r',13);await b.waitFor("$('quizCount').textContent==='Question 4 of 4'",'the next question after Enter');
   await b.click('.quiz-choice:nth-of-type(1)');await b.click('#quizNext');await b.click('#quizNext');
   assert.match(await b.eval("$('quizResultBody').textContent"),/3 of 4/);assert.equal(await b.eval('document.activeElement.id'),'quizResultTitle');
   // After a reload, the missed question still waits, and a correct answer removes it.
   await b.reload();await b.click('#navQuiz');assert.match(await b.eval("$('quizMistakesText').textContent"),/^1 question to try again/);
   assert.equal(await b.eval("$('quizAdvanced').getAttribute('aria-pressed')"),'true');await b.eval("$('quizBeginner').focus()");await press('Space',' ',32);assert.deepEqual(await level(),['true','false','quizBeginner']);
   await b.click('#quizMistakes');assert.match(await b.eval("$('quizPrompt').textContent"),/^This path parameter/);
   await b.eval("[...document.querySelectorAll('.quiz-choice')].find(x=>x.textContent==='required: true').click()");await b.click('#quizNext');await b.click('.quiz-why [data-quizrule]');
   await b.waitFor("currentRoute==='rules'&&/OAS-RULE-0033/.test($('libDetail').textContent)",'the rule in Rules');
   await b.click('#navQuiz');await b.click('#quizNext');await b.click('#quizResults [data-quizhome]');assert.equal(await b.eval("$('quizMistakes').disabled"),true);
   // Every question fits a phone, before and after the answer.
   // The ten labels of the menu don't touch each other on a phone, also in a short window.
   for(const [w,h] of [[320,640],[390,844],[480,900],[320,256]]){await b.size(w,h);
    assert.deepEqual(await b.q("const r=[...document.querySelectorAll('.rail button')].map(x=>{const s=x.querySelector('span'),c=s.getBoundingClientRect();return {t:s.textContent,l:c.left,r:c.right,y:c.top,seen:c.width>1}}).filter(x=>x.seen);return r.filter((x,i)=>r[i+1]&&Math.abs(r[i+1].y-x.y)<3&&r[i+1].l-x.r<2||x.l<0||x.r>innerWidth).map(x=>x.t)"),[],'menu labels at '+w+' by '+h)}
   await b.size(390,844);await fits('The topic list');
   for(const id of await b.eval('QUIZ_QUESTIONS.map(q=>q.id)')){await ask([id]);await fits(id);await b.q("quizChoose(quizRun.list[0].q.parts?.[0].startsWith('*')?1:0);quizCheck();return 1");await fits(id+' after the answer')}
   await b.size(1440,900);await b.eval('localStorage.clear()');await b.reload();
  });
  await scenario(b,'Two tabs: a team profile saved in one tab stays when the other tab saves',async()=>{
   await b.open(fileUrl);await b.eval('localStorage.clear()');await b.reload();
   const {targetId}=await b.send('Target.createTarget',{url:fileUrl}),{sessionId}=await b.send('Target.attachToTarget',{targetId,flatten:false});
   try{
    const profile={version:1,name:'Second tab',enabledRules:[],protectedTerms:['Contoso']},code="const wait=setInterval(()=>{if(document.getElementById('boot')?.textContent!=='Ready.')return;clearInterval(wait);installOrganization(OrganizationProfiles.validate("+JSON.stringify(profile)+",db))},50)";
    await b.send('Target.sendMessageToTarget',{sessionId,message:JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:code}})});
    await b.waitFor("document.getElementById('organization').textContent.includes('Second tab')",'the profile from the other tab');
    await b.eval('saveSettings()');assert.deepEqual(await b.eval("JSON.parse(localStorage.getItem('docstylelens.settings')).teamProfiles.map(p=>p.name)"),['Second tab']);
   }finally{await b.send('Target.closeTarget',{targetId});await b.eval('localStorage.clear()')}
  });
  await scenario(b,'Online version: service worker, install, and offline',async()=>{
   if(!fs.existsSync(path.join(siteDir,'index.html')))throw Error('Build app/site first');
   const types={'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.md':'text/markdown'};
   const server=http.createServer((req,res)=>{const name=decodeURIComponent(new URL(req.url,'http://x').pathname).replace(/^\/+/,'')||'index.html',file=path.join(siteDir,name);
    if(!file.startsWith(siteDir)||!fs.existsSync(file)){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res)});
   await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;b.allowedOrigins.add(origin);
   try{
    await b.open(origin+'/');await b.waitFor("navigator.serviceWorker.ready.then(r=>r.active?.state==='activated')",'the service worker');
    await b.reload(false);await b.waitFor('!!navigator.serviceWorker.controller','the service worker to control the page');
    assert.deepEqual((await b.send('Page.getInstallabilityErrors')).installabilityErrors,[]);
    // Another page on the site doesn't replace the app's offline page.
    await b.send('Page.navigate',{url:origin+'/SAX-LICENSE.md'});await b.waitFor("/Blue Oak/.test(document.body.textContent)",'the license file');
    await b.send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:-1,uploadThroughput:-1});
    await b.open(origin+'/');await b.reload(false);assert.equal(await b.eval('navigator.onLine'),false);
    await b.click('#cards [data-start=sample]');await b.waitFor(findings(17),'17 findings offline');
    await b.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
    // Offline page loads report failed requests to the console; they are expected here and cleared.
    b.problems.splice(0,b.problems.length,...b.problems.filter(p=>!/ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(p)));
   }finally{server.close()}
  });
  console.log('Real-browser checks passed in '+b.version+': '+results.join('; ')+'.');
 }catch(err){console.error(err.message||err);console.error('Completed before the failure: '+(results.join('; ')||'none'));process.exitCode=1}
 // Exit explicitly: Chrome's error output can stay open after Chrome closes, which would keep a finished run waiting.
 finally{b.close();process.exit()}
})();
