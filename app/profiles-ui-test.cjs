'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),elements={},downloads=[],blobs=new Map();
// The profile buttons say what they export and import, so they aren't confused with the Export view.
if(!html.includes('<button id=exportOrganization>Export profile</button><button id=importOrganization>Import profile</button>'))throw new Error('profile button names');
const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
global.document={getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,focus(){},setSelectionRange(start,end){this.selectionStart=start;this.selectionEnd=end}}:null,createElement:()=>({click(){downloads.push({name:this.download,blob:blobs.get(this.href)})}})};
global.confirm=()=>true;URL.createObjectURL=blob=>{const id='blob:'+blobs.size;blobs.set(id,blob);return id};URL.revokeObjectURL=()=>{};
vm.runInThisContext(html.split('<script>')[1].split('</script>')[0]);
// The app opens empty; these checks start from the sample document.
vm.runInThisContext("$('sample').onclick()");
const e=elements,input=text=>{e.source.value=text;e.source.oninput();e.run.onclick()},select=i=>{e.organization.selectedIndex=i;e.organization.onchange()},report=async()=>{e.json.onclick();return JSON.parse(await downloads.findLast(x=>x.name==='docstylelens-report.json').blob.text())};
const importProfile=async value=>e.organizationFile.onchange({target:{files:[{size:JSON.stringify(value).length,text:async()=>JSON.stringify(value)}]}});
const toggle=(id,checked)=>e.conventionList.onchange({target:{dataset:{org:id},checked}});
for(const id of ['termScopeSession','termScopeTeam','setDocUser','setDocApi','allConventions'])document.getElementById(id);
const addTerm=(text,team=false)=>{e.termScopeTeam.checked=team;e.termScopeSession.checked=!team;e.termInput.value=text;e.termInput.onkeydown({key:'Enter',preventDefault(){}})};
const stale=()=>e.settingsStale.hidden===false;
(async()=>{
 // Positive: the page summarizes the settings and lists every convention in plain words with its ID.
 assert.equal(e.heading.textContent,'17 findings');assert.match(e.settingsWho.innerHTML,/Microsoft.*Technical audience.*All products.*10 of 10 team conventions.*0 protected names.*Context checks on/);
 assert.equal((e.conventionList.innerHTML.match(/data-org=/g)||[]).length,10);assert.equal((e.conventionList.innerHTML.match(/ checked/g)||[]).length,10);
 assert.match(e.conventionList.innerHTML,/Click a control <span class="cov-tag set-team">ORG-001<\/span>/);assert.match(e.conventionList.innerHTML,/<code>Click Save\.<\/code>/);assert.match(e.conventionList.innerHTML,/Cloud terminology/);
 assert.match(e.organization.innerHTML,/Approved software conventions \(built-in\)/);assert.equal(e.removeOrganization.hidden,true);assert.equal(e.discardOrganization.hidden,true);assert.match(e.organizationState.innerHTML,/Profiles reset when you close this page/);
 assert.equal(e.settingsStale.hidden,true);assert.equal(e.setDocUser.checked,true);

 // Positive: a convention change keeps the findings, marks them out of date, and holds reports until the rerun.
 input('Select **Save**. In order to test.');assert(e.cards.innerHTML.includes('ORG-001'));assert.match(e.conventionList.innerHTML,/data-rule="ORG-001"/);
 e.cards.onclick({target:{dataset:{change:'0'}}});e.previewChange.onclick();assert(!e.applyChange.disabled);showPacket(0);assert(e.request.value);
 toggle('ORG-001',false);
 assert(e.cards.innerHTML.includes('ORG-001'),'findings stay visible');assert(stale());assert.match(e.settingsStaleText.innerHTML,/Click a control turned off/);
 assert(e.csv.disabled&&e.json.disabled&&e.audit.disabled);assert.match(e.reportState.textContent,/Settings changed/);assert.match(e.reviewStaleText.innerHTML,/Settings changed/);assert.equal(e.reviewStale.hidden,false);assert.equal(e.run.className,'primary');
 assert(e.applyChange.disabled,'a prepared change waits for the new settings');assert.equal(e.request.value,'');
 assert.match(e.organizationState.innerHTML,/Unsaved changes to the built-in conventions/);assert.equal(e.discardOrganization.hidden,false);assert.match(e.settingsWho.innerHTML,/9 of 10 team conventions/);
 // Negative: reports cannot be exported from out-of-date findings.
 const count=downloads.length;e.json.onclick();assert.equal(downloads.length,count);
 e.rerunReview.onclick();assert(!stale());assert(!e.cards.innerHTML.includes('ORG-001'));assert(!e.csv.disabled);
 let r=await report();assert.equal(r.organizationProfile.name,'Approved software conventions (edited)');assert(!r.organizationProfile.enabledRules.includes('ORG-001'));

 // Positive: protected names apply when added, carry their scope, and reach the report.
 e.termInput.value='In order';assert(!stale(),'typing alone changes nothing');
 addTerm('In order to',true);assert(stale());assert.match(e.termList.innerHTML,/<code>In order to<\/code><span class="set-scope is-team">Team profile/);assert.match(e.termCount.textContent,/0 this session · 1 in team profile/);
 e.termInput.value='';e.termScopeTeam.checked=false;e.termScopeSession.checked=true;e.termInput.onpaste({clipboardData:{getData:()=>'Migration Plan, Execute Migration\nMigration Plan'},preventDefault(){}});
 assert.match(e.termList.innerHTML,/Migration Plan<\/code><span class="set-scope">This session/);assert.match(e.termCount.textContent,/^2 this session/);assert.match(e.settingsStaleText.innerHTML,/2 protected names added/);
 // Negative: duplicates, blank text, and overlong names are not added.
 addTerm('Migration Plan');addTerm('  ,  ');assert.match(e.termCount.textContent,/^2 this session/);
 addTerm('x'.repeat(121));assert.match(e.termState.textContent,/120 characters/);assert.match(e.termCount.textContent,/^2 this session/);
 e.run.onclick();assert.equal(e.heading.textContent,'0 findings');r=await report();assert.deepEqual(r.organizationProfile.protectedTerms,['In order to']);
 // Removing a chip marks the review out of date.
 e.termList.onclick({target:{dataset:{term:'1',scope:'session'}}});assert.match(e.termCount.textContent,/^1 this session/);assert.match(e.settingsStaleText.innerHTML,/Execute Migration/);e.run.onclick();

 // Positive: Save as profile names the session's conventions; the name form validates.
 e.saveOrganization.onclick();assert.equal(e.organizationNameForm.hidden,false);assert.equal(e.saveOrganization.hidden,true);
 e.cancelSaveOrganization.onclick();assert.equal(e.organizationNameForm.hidden,true);
 e.saveOrganization.onclick();e.organizationName.value='Approved software conventions';e.confirmSaveOrganization.onclick();assert.match(e.organizationState.innerHTML,/read-only/);
 e.organizationName.value='Controls optional';e.organizationName.onkeydown({key:'Enter',preventDefault(){}});
 assert(e.organization.innerHTML.includes('Controls optional'));assert.match(e.organizationState.innerHTML,/Profile saved/);assert.equal(e.removeOrganization.hidden,false);assert.equal(e.discardOrganization.hidden,true);assert(stale());
 e.run.onclick();r=await report();assert.equal(r.organizationProfile.name,'Controls optional');assert.deepEqual(r.organizationProfile.protectedTerms,['In order to']);
 e.csv.onclick();assert((await downloads.at(-1).blob.text()).includes('organizationProfileApplied'));

 // Exception: switching profiles with unsaved changes asks first; declining keeps the edits.
 toggle('ORG-002',false);assert.match(e.organizationState.innerHTML,/Unsaved changes to Controls optional/);
 global.confirm=()=>false;select(0);assert.equal(e.organization.selectedIndex,1);assert.match(e.settingsWho.innerHTML,/8 of 10/);global.confirm=()=>true;
 e.discardOrganization.onclick();assert.match(e.settingsWho.innerHTML,/9 of 10/);assert.equal(e.discardOrganization.hidden,true);
 select(0);e.run.onclick();assert(e.cards.innerHTML.includes('ORG-001'));assert.match(e.termCount.textContent,/0 in team profile/);
 select(1);e.run.onclick();assert.equal(e.heading.textContent,'0 findings');e.exportOrganization.onclick();const saved=JSON.parse(await downloads.at(-1).blob.text());assert.equal(saved.name,'Controls optional');assert(!saved.enabledRules.includes('ORG-001'));

 // Positive: a findings count opens Review filtered to that convention.
 select(0);e.run.onclick();e.conventionList.onclick({target:{dataset:{rule:'ORG-001'}}});assert.equal(e.findingSearch.value,'ORG-001');e.findingSearch.value='';render();

 // Exception: with every convention off, only Microsoft rules run, including the two that team conventions replace. One click turns all on again.
 assert.equal(e.allConventions.textContent,'Turn all off');e.allConventions.onclick();assert.match(e.settingsStaleText.innerHTML,/Team conventions turned off/);assert.match(e.settingsWho.innerHTML,/0 of 10 team conventions/);
 e.run.onclick();r=await report();assert.equal(r.profile,'Microsoft');assert.equal(r.organizationProfile.applied,false);assert(r.findings.some(x=>x.id==='MSWSG-RULE-0008'));assert(!r.findings.some(x=>x.id.startsWith('ORG-')));assert(r.checks.includes('MSWSG-RULE-0007'));
 assert.equal(e.allConventions.textContent,'Turn all on');e.allConventions.onclick();assert.match(e.settingsWho.innerHTML,/10 of 10 team conventions/);e.run.onclick();
 // Positive: choosing a provider limits cloud terminology checks and the list says which were not checked.
 e.setVendor.value='AWS';e.setVendor.onchange();assert.equal(e.vendor.value,'AWS');assert.match(e.settingsSummary.textContent,/AWS/);e.run.onclick();
 assert.match(e.conventionList.innerHTML,/Not checked because Product-specific terms is set to AWS/);e.vendor.value='All';e.vendor.onchange();e.run.onclick();
 // Positive: the organization's own names are checked with the correct name as a one-click fix, and the setting says so.
 assert.match(e.vendorOwnText.textContent,/haven’t added/);assert.equal(e.productList.hidden,true);
 const addName=(name,avoid='',team=false)=>{e.productScopeTeam.checked=team;e.productScopeSession.checked=!team;e.productName.value=name;e.productAvoid.value=avoid;return e.addProduct.onclick()};
 for(const id of ['productScopeTeam','productScopeSession'])document.getElementById(id);
 const text='Open contoso backup. Use Contoso Saver & AWS EC2. In order to test.',ours=()=>vm.runInThisContext("result.findings.filter(f=>f.id==='ORG-011').map(f=>f.before+'>'+f.change).join()"),earlier=e.source.value;
 input(text);assert.equal(ours(),'');
 assert.equal(addName('Contoso Backup','Contoso Saver, CB'),true);assert(stale());assert.match(e.settingsStaleText.innerHTML,/Product name “Contoso Backup” added/);
 assert.match(e.settingsWho.innerHTML,/1 product name</);assert.match(e.vendorOwnText.textContent,/^1 product name of your own is checked/);assert.match(e.productList.innerHTML,/<b>Contoso Backup<\/b>.*This session.*Contoso Saver/);
 e.rerunReview.onclick();assert.equal(ours(),'contoso backup>Contoso Backup,Contoso Saver>Contoso Backup');assert.match(e.cards.innerHTML,/<del>contoso backup<\/del>/);
 // Positive: Your products only leaves out the cloud names. Exception: turning all conventions off keeps the organization's names.
 assert(vm.runInThisContext("result.findings.some(f=>f.id==='ORG-007')"));e.vendor.value='Organization';e.vendor.onchange();assert.match(e.settingsSummary.textContent,/Your products only/);e.run.onclick();
 assert(!vm.runInThisContext("result.findings.some(f=>f.id==='ORG-007')"));assert.equal(ours().split(',').length,2);e.vendor.value='All';e.vendor.onchange();
 e.allConventions.onclick();e.run.onclick();assert.equal(ours().split(',').length,2);e.allConventions.onclick();e.run.onclick();
 // Positive: accepting a finding writes the correct name.
 e.cards.onclick({target:{dataset:{accept:vm.runInThisContext("String(result.findings.findIndex(f=>f.id==='ORG-011'))")}}});assert.match(e.source.value,/^Open Contoso Backup\./);
 // Negative: an empty name, a form that already leads to another name, and markup are refused or shown as text.
 assert.equal(addName('  '),false);assert.match(e.productState.textContent,/Enter the correct name/);
 assert.equal(addName('Contoso Mail','CB'),false);assert.match(e.productState.textContent,/already used for “Contoso Backup”/);assert.equal(addName('Contoso Mail','CB',true),false);assert.match(e.productState.textContent,/in the names for this session/);
 assert.equal(addName('<img src=x>'),true);assert(e.productList.innerHTML.includes('&lt;img src=x&gt;')&&!e.productList.innerHTML.includes('<img'));
 const drop=(product,form,scope='session')=>e.productList.onclick({target:{dataset:{product:String(product),scope,...(form===undefined?{}:{form:String(form)})}}});
 drop(1);drop(0,1);assert(!e.productList.innerHTML.includes('<code>CB'));drop(0);assert.equal(e.productList.hidden,true);
 // Positive: a pasted list, saved with the team profile and exported. An empty list leaves the original profile format.
 e.productScopeTeam.checked=true;e.productName.onpaste({clipboardData:{getData:()=>'Contoso Backup = Contoso Saver, CB\nContoso Mail\n'},preventDefault(){}});
 assert.match(e.productCount.textContent,/0 this session · 2 in team profile/);assert.match(e.organizationState.innerHTML,/Unsaved changes/);
 e.exportOrganization.onclick();assert.deepEqual(JSON.parse(await downloads.at(-1).blob.text()).productTerms,[{name:'Contoso Backup',avoid:['Contoso Saver','CB']},{name:'Contoso Mail',avoid:[]}]);
 drop(1,undefined,'team');drop(0,undefined,'team');assert(!('productTerms' in vm.runInThisContext('organizationDraft')));assert(!/Unsaved changes/.test(e.organizationState.innerHTML));e.productScopeTeam.checked=false;input(earlier);
 e.setAudience.value='general';e.setAudience.onchange();assert.equal(e.audience.value,'general');assert.match(e.settingsStaleText.innerHTML,/Audience changed to General/);e.audience.value='technical';e.audience.onchange();e.run.onclick();
 // Negative: the Word import option never marks the review out of date.
 e.extras.checked=true;e.extras.onchange();assert(!stale());assert.match(e.toastMessage.textContent,/next time you import/);e.extras.checked=false;

 // Imports: names are escaped, invalid files change nothing, and limits hold.
 await importProfile({...saved,name:'<Team & review>',enabledRules:['ORG-001'],protectedTerms:[]});assert(e.organization.innerHTML.includes('&lt;Team &amp; review&gt;'));assert(!e.organization.innerHTML.includes('<Team'));assert.match(e.organizationState.innerHTML,/imported/);
 e.run.onclick();assert(e.cards.innerHTML.includes('ORG-001'));
 const before=await report();await importProfile({...saved,enabledRules:['MSWSG-RULE-0008']});assert.match(e.organizationState.innerHTML,/not imported/);assert.deepEqual(await report(),before);
 // Remove profile asks first, says what is lost, and keeps the profile when the writer declines.
 {const all=()=>vm.runInThisContext('JSON.stringify(organizationProfiles)'),was=all();let question='';global.confirm=q=>{question=q;return false};
 e.removeOrganization.onclick();assert.equal(all(),was);assert.match(question,/^Remove the profile “<Team & review>”\? Its convention settings are deleted, and you can’t undo this\./);
 addTerm('Kept name',true);e.saveOrganization.onclick();const named=all();addTerm('Unsaved name',true);e.removeOrganization.onclick();assert.equal(all(),named);assert.match(question,/settings and 1 protected name, including unsaved changes, are deleted/);
 e.discardOrganization.onclick();global.confirm=()=>true}
 e.removeOrganization.onclick();assert.equal(e.organization.selectedIndex,0);assert.equal(e.removeOrganization.hidden,true);assert.match(e.organizationState.innerHTML,/removed/);
 await importProfile(saved);e.run.onclick();assert.equal(e.heading.textContent,'0 findings');
 const P=require('./profiles'),db=require('./inventory');await importProfile(P.defaults(db));assert.equal(e.organization.selectedIndex,0);e.run.onclick();assert(e.cards.innerHTML.includes('ORG-001'));

 // Replacing a saved profile with the same name (compared without case) asks first and lists what changes.
 const list=()=>vm.runInThisContext('JSON.stringify(organizationProfiles)'),openDialog=()=>vm.runInThisContext('Boolean(pendingReplace)');
 const team={...saved,name:'Shared team',enabledRules:['ORG-001','ORG-002'],protectedTerms:['Alpha <One>','Beta Two']},update={...team,enabledRules:['ORG-001','ORG-003'],protectedTerms:['Beta Two','Gamma Three']};
 await importProfile(team);assert(!openDialog(),'a new name needs no question');const kept=list();
 // Exception: importing the same content again loses nothing, so it doesn't ask.
 await importProfile(team);assert(!openDialog());assert.equal(list(),kept);
 // Negative: Cancel and Escape keep the saved profile.
 for(const close of ['replaceCancel','replaceDialog']){
  await importProfile(update);assert(openDialog());assert.equal(list(),kept,'nothing changes before the decision');
  close==='replaceCancel'?e.replaceCancel.onclick():e.replaceDialog.onclose();
  assert(!openDialog());assert.equal(list(),kept);assert.match(e.organizationState.innerHTML,/Profile not imported\. “Shared team” is unchanged/);
 }
 // Positive: the dialog names each removal and addition, escaped, and Replace profile applies the import once.
 await importProfile(update);assert.match(e.replaceText.textContent,/“Shared team” is already saved/);
 const shown=e.replaceChanges.innerHTML;assert.match(shown,/Protected names removed \(1\)<\/h3><ul><li>Alpha &lt;One&gt;<\/li>/);assert.match(shown,/Protected names added \(1\)<\/h3><ul><li>Gamma Three/);
 assert.match(shown,/Conventions turned off \(1\)<\/h3><ul><li>[^<]+\(ORG-002\)/);assert.match(shown,/Conventions turned on \(1\)<\/h3><ul><li>[^<]+\(ORG-003\)/);
 e.replaceConfirm.onclick();e.replaceDialog.onclose();assert.match(e.organizationState.innerHTML,/Profile imported and applied/);assert.deepEqual(JSON.parse(list()).at(-1),update);
 await importProfile({...update,name:'SHARED TEAM'});assert.match(e.replaceChanges.innerHTML,/Shared team → SHARED TEAM/);e.replaceCancel.onclick();
 // Save as profile asks in the same way; Cancel keeps the name form open.
 select(0);e.saveOrganization.onclick();e.organizationName.value='shared team';e.confirmSaveOrganization.onclick();assert(openDialog());assert.match(e.replaceChanges.innerHTML,/Protected names removed \(2\)/);
 e.replaceCancel.onclick();assert.match(e.organizationState.innerHTML,/Profile not saved/);assert.equal(e.organizationNameForm.hidden,false);assert.equal(e.organizationName.value,'shared team');assert.deepEqual(JSON.parse(list()).at(-1),update);
 e.confirmSaveOrganization.onclick();e.replaceConfirm.onclick();assert.match(e.organizationState.innerHTML,/Profile saved/);assert.deepEqual(JSON.parse(list()).at(-1).protectedTerms,[]);
 // Saving edits to the selected profile is an explicit update and doesn't ask.
 toggle('ORG-002',false);e.saveOrganization.onclick();assert(!openDialog());assert.match(e.organizationState.innerHTML,/Profile saved/);
 e.removeOrganization.onclick();select(1);e.run.onclick();

 // Word export waits for a rerun after a settings change and keeps the text.
 const bytes=fs.readFileSync('fixture.docx');await e.file.onchange({target:{files:[{name:'fixture.docx',size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length)}]}});
 e.wordTracked.checked=true;e.wordComments.checked=true;assert.equal(await e.exportWord.onclick(),true,e.wordReport.innerHTML);const source=e.source.value;
 select(1);assert.equal(e.wordReport.hidden,true);assert.equal(e.source.value,source);assert(e.exportWord.disabled);assert.match(e.wordState.textContent,/Settings changed/);assert.equal(await e.exportWord.onclick(),false);
 e.run.onclick();assert(!e.exportWord.disabled);assert(e.cards.innerHTML.includes('Table 1'));
 // Approval provenance names the profile in effect.
 select(0);input('Select **Save**.');e.cards.onclick({target:{dataset:{change:'0'}}});e.previewChange.onclick();e.applyChange.onclick();const log={changes:vm.runInThisContext('changeEvents')};assert.equal(log.changes[0].organizationProfile.name,P.defaultName);assert(log.changes[0].organizationProfile.applied);
 select(1);undoLastChange();assert.equal(e.source.value,'Select **Save**.');e.run.onclick();
 for(let n=0;n<19;n++)await importProfile({...saved,name:'Team '+n});
 e.run.onclick();const full=await report();await importProfile({...saved,name:'Overflow'});assert.match(e.organizationState.innerHTML,/at most 20/);assert.deepEqual(await report(),full);
 await e.organizationFile.onchange({target:{files:[{size:32769,text:async()=>{throw Error('Should not read oversized file')}}]}});assert.match(e.organizationState.innerHTML,/32 KiB/);
 console.log('Settings summary, out-of-date findings, protected names, convention switches, Save as profile, Microsoft isolation, product-specific terms, your product names, imports, Word invalidation, approval provenance, and session limits checks passed');
})().catch(err=>{console.error(err);process.exitCode=1});
