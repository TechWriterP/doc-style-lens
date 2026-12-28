'use strict';
// Type of documentation and style guides in the page: one guide, several guides, disagreements, shared findings, and the CLI.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{spawnSync}=require('node:child_process');
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),KEY='docstylelens.settings',data=new Map();
const store={getItem:k=>data.has(k)?data.get(k):null,setItem(k,v){data.set(k,String(v))},removeItem(k){data.delete(k)}};
const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
function load(){
 const elements={},document={documentElement:{dataset:{}},getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,focus(){},setSelectionRange(){}}:null,createElement:()=>({click(){}}),querySelector:()=>null};
 const ctx=vm.createContext({document,confirm:()=>true,console,setTimeout,clearTimeout,TextEncoder,TextDecoder,URL,Blob,structuredClone,queueMicrotask,atob,btoa,location:{protocol:'file:',hash:''},navigator:{},addEventListener(){},localStorage:store});
 vm.runInContext(html.split('<script>')[1].split('</script>')[0],ctx);
 return {e:new Proxy({},{get:(_,k)=>document.getElementById(k)}),run:code=>{const v=vm.runInContext(code,ctx);return v&&typeof v==='object'?JSON.parse(JSON.stringify(v)):v}};
}
const text='Please click on the link.\n\nThe file name uses e.g. a prefix. Use AWS EC2.\n';
const {e,run}=load(),review=t=>{e.source.value=t;e.source.oninput?.();e.run.onclick()},list=()=>run('result.findings.map(f=>[f.authority,f.before])');
review(text);
// Start: User Documentation with Microsoft and team conventions, no Google rules, and no question about disagreements.
assert.equal(e.docUser.checked,true);assert.equal(e.guideMicrosoft.checked,true);assert.equal(e.guideGoogle.checked,false);assert.equal(e.guideFirstRow.hidden,true);
assert.equal(run('result.execution.length'),246);assert(!e.findingFilters.innerHTML.includes('src:Google'));assert.equal(run('result.documentType'),'User Documentation');
for(const id of ['setGuideApple','setGuideOpenAPI'])assert.match(html,new RegExp('<input type=checkbox id='+id+' disabled>'));
assert.match(html,/id=docUser checked><span><b>User Documentation<\/b>/);assert.match(html,/id=docApi><span><b>API Documentation<\/b>/);
// Type of documentation: hidden until it has checks of its own. With its switch on, both controls stay in step, the report names it, and the page says that API pages use the same rules for now.
assert.equal(e.docTypeRow.hidden,true);assert.equal(e.setDocRow.hidden,true);assert.match(html,/id=docTypeRow hidden>/);assert.match(html,/id=setDocRow hidden>/);assert(!e.settingsWho.innerHTML.includes('Documentation'));run('docTypeChoice=true');
const before=list();e.setDocApi.onchange();assert.equal(e.docApi.checked,true);assert.match(e.setDocHelp.textContent,/doesn’t have checks of its own yet/);assert.match(e.settingsStaleText.innerHTML,/changed to API Documentation/);
e.run.onclick();assert.equal(run('result.documentType'),'API Documentation');assert.deepEqual(list(),before);e.docUser.onchange();assert.equal(e.setDocUser.checked,true);run('docTypeChoice=false');e.run.onclick();

// Google without Microsoft: Google rules and team conventions. Microsoft settings are off and say why.
e.guideGoogle.onchange({target:{checked:true}});e.setGuideMicrosoft.onchange({target:{checked:false}});e.run.onclick();
assert.equal(run('result.profile'),'Google + Team');assert.deepEqual([...new Set(list().map(x=>x[0]))].sort(),['Google','Team']);assert.equal(run('result.execution.length'),638);
assert(run("result.findings.some(f=>f.id==='ORG-007')"));assert(!e.cards.innerHTML.includes('auth-ms'));
for(const id of ['audience','setAudience','contextAuto'])assert.equal(e[id].disabled,true,id);assert(!e.vendor.disabled&&!e.historyMode.disabled);
assert.match(e.settingsWho.innerHTML,/<span>Google<\/span>/);assert(!/audience|Context checks/.test(e.settingsWho.innerHTML));assert.equal(e.audienceGeneral.disabled,true);assert.equal(e.audienceHelp.hidden,false);assert.equal(run('settingsSummary()'),'Google · All products');
// Exception: the last guide can't be turned off, and a planned guide can't be turned on.
run("setGuide('Google',false)");assert.deepEqual(run('guidesOn'),['Google']);assert.equal(e.guideGoogle.checked,true);run("setGuide('Apple',true)");assert.deepEqual(run('guidesOn'),['Google']);e.run.onclick();
// A replacement is a one-click fix. Advice never replaces text by itself and never becomes a draft.
for(const [literal,after] of run("result.findings.filter(f=>f.authority==='Google').map(f=>[f.literal,quickReplacement(f)])"))assert.equal(after!==null,literal);
// A dash is hard to see in a change, so the finding names it.
{const cards=t=>{review(t);return e.cards.innerHTML};assert.match(cards('The parts are here:\n\n- Region - a place\n- Zone: a part'),/Replace the hyphen after <b>Region<\/b> with a colon/);assert.match(cards('The job is quick — most days.'),/Remove the spaces around the em dash/);assert.match(cards('The job is quick – most days.'),/Replace the en dash after <b>quick<\/b> with an em dash/);review(text)}
// Coverage names what Google checks don't cover. Context checks and AI requests need Microsoft rules.
run('statusPanel()');assert.match(e.summary.innerHTML,/638 rules checked/);assert.match(e.summary.innerHTML,/For Google, this review checks 384 word list entries and 243 rules from other topics/);assert(!e.summary.innerHTML.includes('AI second opinion'));
assert.match(e.contextStatus.textContent,/only when Microsoft is one of your style guides/);assert.equal(e.runContext.hidden,true);
run('showPacket(0)');assert.equal(e.aiEmpty.hidden,false);assert.equal(e.aiFlow.hidden,true);assert.match(e.aiEmpty.textContent,/only when Microsoft is one of your style guides/);assert.equal(run('packet'),null);
// The rule library starts with the rules of the selected guides and marks the others.
run("showRoute('rules')");const rows=()=>[...e.libRows.innerHTML.matchAll(/data-librule="([^"]+)"/g)].map(m=>m[1]),click=d=>e.viewRules.onclick({target:{dataset:d}});
assert.equal(rows().length,638);click({librule:'GDSG-WORD-0098'});assert.match(e.libDetail.innerHTML,/used under CC BY 4\.0, shortened/);assert.match(e.libDetail.innerHTML,/data-librule="MSWSG-WORD-0001">.*Differs/);
click({librule:'MSWSG-RULE-0005'});assert.match(e.libDetail.innerHTML,/Microsoft isn’t one of your selected style guides/);
const fixes=run('[...libFixesNow()].filter(([id])=>GoogleStyle.owns(id))');assert.equal(fixes.length,627);assert(!fixes.some(([,k])=>k==='draft'));

// Both guides: shared findings appear once with every source, and the filters count them for each source.
e.guideMicrosoft.onchange({target:{checked:true}});assert.equal(e.guideFirstRow.hidden,false);assert.equal(e.setGuideFirstRow.hidden,false);assert.equal(e.audience.disabled,false);assert.equal(e.audienceGeneral.disabled,false);assert.equal(e.audienceHelp.hidden,true);
review('Please open the filename and the file name.\n\nClick on the link.');assert.equal(run('result.profile'),'Microsoft + Google + Team');assert.equal(run('result.execution.length'),873);
const please=run("result.findings.filter(f=>f.before==='Please')");assert.equal(please.length,1);assert.equal(please[0].authority,'Microsoft');assert.deepEqual(please[0].also,[{id:'GDSG-WORD-0407',authority:'Google'}]);
assert.match(e.cards.innerHTML,/auth-ms">Microsoft<\/span><span class="auth auth-google">Google/);assert.match(e.cards.innerHTML,/also <button class=link-button data-openrule="GDSG-WORD-0407"/);
run("setFindingFilter('src:Google');render()");assert(e.cards.innerHTML.includes('Please'));run('setFindingFilter();render()');e.findingSearch.value='GDSG-WORD-0407';run('render()');assert.match(e.notice.textContent,/^1 shown/);e.findingSearch.value='';
// Disagreement: only the preferred guide's finding is shown, in either order, and its fix isn't flagged again.
const names=()=>run("result.findings.filter(f=>/file ?name/.test(f.before)).map(f=>[f.authority,f.before,quickReplacement(f)])");
assert.deepEqual(names(),[['Microsoft','filename',null]]);assert.equal(run("result.execution.find(x=>x.id==='GDSG-WORD-0201').reason"),'Preferred guide differs');
e.guideFirst.onchange({target:{value:'Google'}});assert.equal(e.setGuideFirst.value,'Google');assert.match(e.settingsStaleText.innerHTML,/Google now wins/);e.run.onclick();assert.deepEqual(names(),[['Google','file name','filename']]);
run("acceptFinding(result.findings.find(f=>f.before==='file name'))");assert.deepEqual(names(),[]);
// Team conventions win over both guides, and shared findings with a guide carry the team convention.
review('Select **Save**. Use e.g. AWS EC2.');assert.equal(run("result.findings.find(f=>f.before.startsWith('Select')).authority"),'Team');
// Context checks and AI requests work again, with Microsoft and team rules only.
run('showPacket(0)');assert.equal(e.aiFlow.hidden,false);assert(!run('Object.keys(packet.rules)').some(id=>id.startsWith('GDSG-')));assert(!e.aiRuleList.innerHTML.includes('GDSG-'));

// Remembered choices, and stored values that aren't valid.
{const p=load();assert.deepEqual(p.run('[docType,guidesOn,guidePreferred]'),['user',['Microsoft','Google'],'Google'])}
for(const guides of [[],['Apple'],'Google',null,{}]){data.set(KEY,JSON.stringify({...JSON.parse(data.get(KEY)),guides}));assert.deepEqual(load().run('guidesOn'),['Microsoft'])}

// No undo loops: applying every one-click fix ends for each rule's own examples, whichever guide is preferred.
{const P=require('./profiles'),db=require('./inventory.json'),{literalSuggestion}=require('./changes'),organizationProfile=P.defaults(db);
 for(const preferred of P.GUIDES)for(const r of Object.values(db.rules))for(let x of [r.tests?.flag,r.tests?.accept].filter(Boolean)){const seen=new Set([x]);
  for(;;){const f=P.run(x,db,{organizationProfile,guides:P.GUIDES,preferred}).findings.find(f=>literalSuggestion(f)!==f.before);if(!f)break;
   const l=x.split('\n');l[f.line-1]=f.context.slice(0,f.column-1)+literalSuggestion(f)+f.context.slice(f.column-1+f.before.length);x=l.join('\n');assert(!seen.has(x),preferred+' '+r.id+' loops: '+x);seen.add(x)}}
 assert.throws(()=>P.run('Text.',db,{guides:[]}),/at least one style guide/);assert.throws(()=>P.run('Text.',db,{guides:['Apple']}),/at least one style guide/);
 // Negative: choosing Microsoft alone gives the same findings as before guides could be chosen.
 const sample=fs.readFileSync('sample.md','utf8');assert.deepEqual(P.run(sample,db,{organizationProfile,guides:['Microsoft']}).findings,P.run(sample,db,{organizationProfile}).findings)}

// CLI: guides, the preferred guide, and the type of documentation. Combinations that don't make sense are refused.
const cli=(...args)=>spawnSync(process.execPath,['cli.js','-',...args],{input:'Open the filename and the file name.',encoding:'utf8'});
{const r=JSON.parse(cli('--guides=microsoft,google','--first=google','--api').stdout);assert.deepEqual([r.guides,r.preferredGuide,r.documentType],[['Microsoft','Google'],'Google','API Documentation']);assert.deepEqual(r.findings.map(f=>f.before),['file name'])}
for(const bad of [['--guides=apple'],['--guides='],['--guides=google','--first=microsoft'],['--guides=google','--microsoft']])assert.equal(cli(...bad).status,2,bad.join(' '));
console.log('Type of documentation and style guides: settings, one and several guides, disagreements, shared findings, library, remembered choices, and CLI passed');
