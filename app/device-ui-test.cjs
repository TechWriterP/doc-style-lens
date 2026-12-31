'use strict';
// Remembered settings, the Private badge, the install button, the service worker, the Content Security Policy, and the
// online site files. Each load runs the page script in a fresh context, so a reload is simulated with shared storage.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),siteDir=path.join(path.dirname(process.argv[2]||'docstylelens.html'),'site');
const siteHtml=fs.readFileSync(path.join(siteDir,'index.html'),'utf8'),KEY='docstylelens.settings';
function memoryStore(initial){const data=new Map(initial?[[KEY,initial]]:[]);return {data,getItem:k=>data.has(k)?data.get(k):null,setItem(k,v){data.set(k,String(v))},removeItem(k){data.delete(k)}}}
function load(page,{store,protocol='file:'}={}){
 const ids=new Set([...page.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3])),elements={},listeners={},registered=[];
 const document={documentElement:{dataset:{}},getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,attrs:{},setAttribute(n,v){this.attrs[n]=v},getAttribute(n){return this.attrs[n]},focus(){},setSelectionRange(){}}:null,
  createElement:()=>({click(){}}),querySelector:s=>s==='link[rel=manifest]'&&page.includes('<link rel=manifest')?{}:null};
 const sandbox={document,confirm:()=>true,console,setTimeout,clearTimeout,TextEncoder,TextDecoder,URL,Blob,structuredClone,queueMicrotask,atob,btoa,
  location:{protocol,hash:''},navigator:{serviceWorker:{register:url=>{registered.push(url);return Promise.resolve()}}},addEventListener:(name,fn)=>{const before=listeners[name];listeners[name]=before?e=>{before(e);fn(e)}:fn}};
 if(store!==undefined)Object.defineProperty(sandbox,'localStorage',{get(){if(store==='blocked')throw Error('SecurityError');return store}});
 const ctx=vm.createContext(sandbox);vm.runInContext(page.split('<script>')[1].split('</script>')[0],ctx);vm.runInContext("$('sample').onclick()",ctx);
 return {e:new Proxy({},{get:(_,k)=>document.getElementById(k)}),ctx,listeners,registered,document,run:code=>{const v=vm.runInContext(code,ctx);return v&&typeof v==='object'?JSON.parse(JSON.stringify(v)):v}};
}
const saved=store=>JSON.parse(store.getItem(KEY));

// The badge says Private, and its title explains that documents stay in the browser.
assert.match(html,/<span class=privacy-badge title="Reviews run in your browser\. Your documents are never sent to a service\.">.*?Private<\/span>/);
assert(!/<\/span>Offline<\/span>/.test(html));

// Exception: storage that the browser blocks. The page works, the switch is off and disabled, and the reason is shown.
{const p=load(html,{store:'blocked'});
 assert.equal(p.e.rememberSettings.checked,false);assert.equal(p.e.rememberSettings.disabled,true);assert.match(p.e.rememberState.textContent,/doesn’t allow saving/);
 assert.equal(p.run('result.findings.length'),17);p.e.audience.value='general';p.e.audience.onchange();assert.match(p.e.rememberState.textContent,/doesn’t allow saving/);
 assert.match(p.e.organizationState.innerHTML,/Profiles reset when you close this page/)}

// Positive: settings, theme, and saved team profiles are remembered; session-only names and document text are not.
const store=memoryStore();
{const p=load(html,{store});
 assert.equal(p.e.rememberSettings.checked,true);assert.equal(p.e.rememberSettings.disabled,false);assert.match(p.e.rememberState.textContent,/Saved in this browser only/);
 assert.equal(store.getItem(KEY),null,'Nothing is written until a setting changes');
 p.e.audience.value='general';p.e.audience.onchange();assert.equal(saved(store).audience,'general');
 p.e.vendor.value='Azure';p.e.vendor.onchange();p.e.historyMode.checked=true;p.e.historyMode.onchange();
 p.e.contextAuto.checked=false;p.e.contextAuto.onchange({target:p.e.contextAuto});p.e.extras.checked=true;p.e.extras.onchange();
 p.e.termScopeSession.checked=true;p.e.termScopeTeam.checked=false;p.run("addTerms('Session Secret')");
 p.e.termScopeTeam.checked=true;p.e.termScopeSession.checked=false;p.run("addTerms('Contoso Cloud')");
 p.e.saveOrganization.onclick();p.e.organizationName.value='Docs team';p.e.confirmSaveOrganization.onclick();
 assert.match(p.e.organizationState.innerHTML,/Profile saved\. It’s kept on this device\. Export it to share it\./);
 p.e.themeToggle.onclick();
 const v=saved(store);
 assert.deepEqual({guides:v.guides,preferredGuide:v.preferredGuide,audience:v.audience,vendor:v.vendor,formerNames:v.formerNames,contextChecks:v.contextChecks,wordExtras:v.wordExtras,theme:v.theme,active:v.activeTeamProfile},
  {guides:['Microsoft'],preferredGuide:'Microsoft',audience:'general',vendor:'Azure',formerNames:true,contextChecks:false,wordExtras:true,theme:p.document.documentElement.dataset.theme,active:'Docs team'});
 assert.deepEqual(v.teamProfiles.map(t=>[t.name,t.protectedTerms]),[['Docs team',['Contoso Cloud']]]);
 // Negative: no session-only names, document text, or findings are stored.
 const raw=store.getItem(KEY);assert(!raw.includes('Session Secret'));assert(!raw.includes('multi-cloud'));assert(!raw.includes('findings'));
 assert.deepEqual(Object.keys(v).sort(),['activeTeamProfile','audience','contextChecks','formerNames','guides','preferredGuide','remember','splitPercent','syncScrolling','teamProfiles','theme','tourSeen','vendor','version','wordExtras']);
 p.run("organizationMessage='';organizationBar()");assert.match(p.e.organizationState.innerHTML,/Profiles are kept on this device/)}

// Reload: the saved settings apply before the first review.
{const p=load(html,{store});
 assert.equal(p.e.audience.value,'general');assert.equal(p.e.vendor.value,'Azure');assert.equal(p.e.historyMode.checked,true);assert.equal(p.e.extras.checked,true);
 assert.equal(p.run('contextChecks'),false);assert.equal(p.e.contextAuto.checked,false);assert.equal(p.document.documentElement.dataset.theme,saved(store).theme);
 assert.equal(p.run('organizationProfiles[organizationIndex].name'),'Docs team');assert.deepEqual(p.run('organizationDraft.protectedTerms'),['Contoso Cloud']);
 assert.deepEqual(p.run('sessionTerms'),[]);assert.match(p.e.organization.innerHTML,/Docs team/);
 assert.equal(p.run('result.audience'),'general');assert.equal(p.run('result.provider'),'Azure');assert.equal(p.run('result.history'),true);
 // The style guides are remembered too. A type of documentation that version 2.1.0 or earlier stored is ignored.
 p.run("setGuide('Google',true);setPreferredGuide('Google')");assert.deepEqual([saved(store).guides,saved(store).preferredGuide],[['Microsoft','Google'],'Google'])}
{const p=load(html,{store});assert.equal(p.e.guideGoogle.checked,true);assert.equal(p.e.setGuideFirst.value,'Google');p.run("setGuide('Google',false);setPreferredGuide('Microsoft')")}

// Exception: stored data is untrusted. Invalid values and profiles are ignored, names are escaped, and other versions are skipped.
{const store=memoryStore(JSON.stringify({version:1,remember:true,vendor:'Organization',activeTeamProfile:'Own',
  teamProfiles:[{version:1,name:'Own',enabledRules:['ORG-001'],protectedTerms:[],productTerms:[{name:'Contoso Backup',avoid:['CB']}]},{version:1,name:'Bad names',enabledRules:[],protectedTerms:[],productTerms:[{name:'',avoid:[]}]}]}));
 // Positive: product names come back with their team profile. Negative: a profile with an invalid name list is skipped.
 const p=load(html,{store});assert.equal(p.e.vendor.value,'Organization');assert.deepEqual(p.run('allProducts()'),[{name:'Contoso Backup',avoid:['CB']}]);assert.equal(p.run('organizationProfiles.length'),2);
}
{const bad=memoryStore(JSON.stringify({version:1,remember:true,theme:'neon',docType:'constructor',guides:['Apple','other'],preferredGuide:'Mars',audience:'experts',vendor:'Mars',formerNames:'yes',contextChecks:1,wordExtras:null,
  teamProfiles:[{version:1,name:'Bad rules',enabledRules:['MSWSG-RULE-0001'],protectedTerms:[]},{version:1,name:'Approved software conventions',enabledRules:[],protectedTerms:[]},
   {version:1,name:'<img src=x onerror=alert(1)>',enabledRules:['ORG-001'],protectedTerms:['X']},{version:1,name:'<IMG SRC=X ONERROR=ALERT(1)>',enabledRules:[],protectedTerms:[]},{extra:true}],activeTeamProfile:'Missing'}));
 const p=load(html,{store:bad});
 assert.equal(p.document.documentElement.dataset.theme,undefined);assert.deepEqual(p.run('[guidesOn,guidePreferred]'),[['Microsoft'],'Microsoft']);assert.equal(p.e.audience.value,'');assert.equal(p.e.vendor.value,'All');
 assert.equal(p.e.historyMode.checked,false);assert.equal(p.run('contextChecks'),true);assert.equal(p.e.extras.checked,false);
 assert.deepEqual(p.run('organizationProfiles.map(x=>x.name)'),['Approved software conventions','<img src=x onerror=alert(1)>']);assert.equal(p.run('organizationIndex'),0);
 assert(p.e.organization.innerHTML.includes('&lt;img src=x onerror=alert(1)&gt;'));assert(!p.e.organization.innerHTML.includes('<img'))}
for(const raw of ['{not json','[1,2]','"text"',JSON.stringify({version:2,remember:true,audience:'general'})]){
 const p=load(html,{store:memoryStore(raw)});assert.equal(p.e.audience.value,'');assert.equal(p.e.rememberSettings.checked,true,raw)}

// Turning Remember off removes the saved settings and keeps only that choice. A reload starts from the defaults.
{const p=load(html,{store});p.e.rememberSettings.checked=false;p.e.rememberSettings.onchange({target:p.e.rememberSettings});
 assert.deepEqual(saved(store),{version:1,remember:false});assert.match(p.e.rememberState.textContent,/Not remembered/);assert.match(p.e.toastMessage.textContent,/Saved settings removed/);
 p.e.audience.value='technical';p.e.audience.onchange();assert.deepEqual(saved(store),{version:1,remember:false});
 assert.match(p.e.organizationState.innerHTML,/Profiles reset when you close this page/)}
{const p=load(html,{store});assert.equal(p.e.rememberSettings.checked,false);assert.equal(p.e.audience.value,'');assert.equal(p.run('organizationProfiles.length'),1);
 // Turning it back on saves the current settings at once.
 p.e.rememberSettings.checked=true;p.e.rememberSettings.onchange({target:p.e.rememberSettings});assert.equal(saved(store).remember,true);assert.equal(saved(store).audience,'technical')}

// Two tabs: a tab takes over what another tab saved, so its next save doesn't remove a profile. The browser tells every other tab with a storage event.
{const store=memoryStore(),a=load(html,{store}),b=load(html,{store}),tell=t=>t.listeners.storage({key:KEY}),names=()=>saved(store).teamProfiles.map(t=>t.name);
 const add=(t,name,terms)=>t.run('installOrganization(OrganizationProfiles.validate('+JSON.stringify({version:1,name,enabledRules:[],protectedTerms:terms})+',db))');
 // Positive: a profile added in B is listed in A and survives A's next save. A keeps its own selected profile.
 add(b,'Docs team',['Contoso']);tell(a);assert.match(a.e.organization.innerHTML,/Docs team/);assert.equal(a.run('organizationIndex'),0);a.e.themeToggle.onclick();assert.deepEqual(names(),['Docs team']);
 // A selected profile that changes in B changes in A, and the review waits for a rerun.
 a.run("organizationIndex=1;organizationDraft=cloneProfile(organizationProfiles[1])");add(b,'Docs team',['Fabrikam']);tell(a);assert.deepEqual(a.run('organizationDraft.protectedTerms'),['Fabrikam']);assert.match(a.run('settingsStale'),/changed in another tab/);
 // Exception: unsaved edits stay when the profile is removed in B, and the removed profile doesn't come back.
 a.run("organizationDraft.protectedTerms.push('Unsaved')");b.run("organizationProfiles.splice(1,1);organizationIndex=0;organizationDraft=cloneProfile(organizationProfiles[0]);saveSettings()");tell(a);
 assert.deepEqual(a.run('organizationDraft.protectedTerms'),['Fabrikam','Unsaved']);assert.equal(a.run('organizationDirty()'),true);a.e.themeToggle.onclick();assert.deepEqual(names(),[]);
 // Negative: another key, cleared storage, and damaged storage change nothing.
 add(a,'Kept',[]);a.listeners.storage({key:'other'});store.removeItem(KEY);a.listeners.storage({key:null});tell(a);store.setItem(KEY,'{bad');tell(a);assert.equal(a.run('organizationProfiles.length'),2);
 // Remember turned off in one tab stays off when another tab changes a setting.
 a.run('saveSettings()');b.run('storeOn=false;saveSettings()');tell(a);assert.equal(a.e.rememberSettings.checked,false);a.e.themeToggle.onclick();assert.deepEqual(saved(store),{version:1,remember:false})}

// Exception: a full or failing store shows the reason instead of breaking the page.
{const full=memoryStore();full.setItem=()=>{throw Error('QuotaExceededError')};const p=load(html,{store:full});
 p.e.audience.value='general';p.e.audience.onchange();assert.match(p.e.rememberState.textContent,/doesn’t allow saving/);assert.equal(p.e.rememberSettings.checked,false)}

// Install: the button appears only when the browser offers installation, and it opens the browser's prompt once.
{const p=load(html,{store:memoryStore()});assert.equal(p.e.installApp.hidden,true);
 let prompted=0,prevented=0;p.listeners.beforeinstallprompt({preventDefault(){prevented++},prompt(){prompted++},userChoice:Promise.resolve({outcome:'accepted'})});
 assert.equal(prevented,1);assert.equal(p.e.installApp.hidden,false);p.e.installApp.onclick();assert.equal(prompted,1);assert.equal(p.e.installApp.hidden,true);
 p.e.installApp.onclick();assert.equal(prompted,1);p.listeners.appinstalled();assert.match(p.e.toastMessage.textContent,/installed/)}

// Service worker: registered only by the online build over http or https, never by the standalone file.
assert.deepEqual(load(html,{store:memoryStore(),protocol:'https:'}).registered,[]);
assert.deepEqual(load(siteHtml,{store:memoryStore(),protocol:'file:'}).registered,[]);
assert.deepEqual(load(siteHtml,{store:memoryStore(),protocol:'https:'}).registered,['sw.js']);

// Content Security Policy: both builds block network requests, plug-ins, frames, and form posts.
for(const page of [html,siteHtml]){
 const csp=page.match(/<meta http-equiv=Content-Security-Policy content="([^"]+)">/)?.[1];assert(csp);
 for(const part of ["default-src 'none'","connect-src 'none'","object-src 'none'","frame-src 'none'","form-action 'none'","base-uri 'none'","img-src 'self' data: blob:"])assert(csp.includes(part),part);
 assert(!/https?:/.test(csp));assert(page.indexOf('Content-Security-Policy')<page.indexOf('<style>'));
 // Scripts: only the page's one inline script runs, pinned by its SHA-256 hash, so injected markup can't run an event handler.
 const scripts=[...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);assert.equal(scripts.length,1);assert.equal(page.split('<script').length,2);
 const hash="'sha256-"+require('node:crypto').createHash('sha256').update(scripts[0]).digest('base64')+"'";
 assert.equal(csp.match(/script-src ([^;]+)/)[1],hash,'script-src allows only the bundled script');assert(!/unsafe-(inline|eval)|strict-dynamic/.test(csp.match(/script-src ([^;]+)/)[1]))}
// Negative: a page with a second script, or one without the policy placeholder, doesn't build.
{const run=page=>require('node:child_process').spawnSync('python3',['-c','import sys;s=open("compile.py").read();exec("import base64,hashlib,re\\n"+s[s.index("def pin_script"):s.index("\\nSITE_HEAD=")]);print(pin_script(sys.stdin.read()))'],{input:page,cwd:__dirname,encoding:'utf8'});
 const ok=run("<meta content=\"script-src 'unsafe-inline'; x\"><script>a()</script>");assert.equal(ok.status,0,ok.stderr);assert.match(ok.stdout,/script-src 'sha256-[A-Za-z0-9+/]+=*'; x/);
 assert.notEqual(run("<meta content=\"script-src 'unsafe-inline'\"><script>a()</script><script>b()</script>").status,0);
 assert.notEqual(run("<meta content=\"script-src 'self'\"><script>a()</script>").status,0);
 assert.notEqual(run("<meta content=\"script-src 'unsafe-inline'\"><script>a()</script><SCRIPT type=module>b()</SCRIPT >").status,0)}

// Online site files: the page differs from the standalone file only by its manifest and icon links.
const head='<link rel=manifest href=manifest.webmanifest><link rel=icon href=icon.svg type="image/svg+xml"><link rel=apple-touch-icon href=icon-192.png><meta name=theme-color content="#102c43">';
assert(!html.includes('<link rel=manifest'));assert.equal(siteHtml.replace(head,''),html);
assert.deepEqual(fs.readdirSync(siteDir).sort(),['MARKED-LICENSE.md','SAX-LICENSE.md','icon-192.png','icon-512.png','icon-maskable-512.png','icon.svg','index.html','manifest.webmanifest','sw.js']);
const manifest=JSON.parse(fs.readFileSync(path.join(siteDir,'manifest.webmanifest'),'utf8'));
assert.equal(manifest.name,'Doc Style Lens');assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');
for(const icon of manifest.icons){const bytes=fs.readFileSync(path.join(siteDir,icon.src));
 if(icon.type==='image/png'){assert.equal(bytes.subarray(1,4).toString(),'PNG');const size=bytes.readUInt32BE(16);assert.equal(icon.sizes,size+'x'+size)}else assert.match(bytes.toString(),/^<svg /)}
assert(manifest.icons.some(i=>i.purpose==='maskable'));
const sw=fs.readFileSync(path.join(siteDir,'sw.js'),'utf8');
assert(!sw.includes('CACHE_VERSION')&&!sw.includes('CACHE_FILES'));assert.match(sw,/const CACHE='docstylelens-[0-9a-f]{12}'/);
const files=JSON.parse(sw.match(/FILES=(\[[^\]]+\])/)[1]);assert.deepEqual(files.filter(f=>f!=='./'),fs.readdirSync(siteDir).filter(f=>f!=='sw.js').sort());
assert(!/fetch\((?!req)/.test(sw),'The service worker fetches only the requests the page makes');
console.log('Remembered settings, Private badge, install button, service worker, Content Security Policy, and online site checks passed.');
