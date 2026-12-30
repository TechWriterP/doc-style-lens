'use strict';
// Rule library: browsing, search, filters, rule detail, links from Review and Coverage, catalog export, and the style guide registry.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),elements={},downloads=[],blobs=new Map();
const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
global.document={getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,focus(){this.focused=true},setSelectionRange(){}}:null,createElement:()=>({click(){downloads.push({name:this.download,blob:blobs.get(this.href)})}})};
global.confirm=()=>true;URL.createObjectURL=blob=>{const id='blob:'+blobs.size;blobs.set(id,blob);return id};URL.revokeObjectURL=()=>{};
vm.runInThisContext(html.split('<script>')[1].split('</script>')[0]);
// The app opens empty; these checks start from the sample document.
vm.runInThisContext("$('sample').onclick()");
const e=elements,state=name=>vm.runInThisContext(name);
const click=(data,extra={})=>e.viewRules.onclick({target:{dataset:data,...extra}});
const rows=()=>[...e.libRows.innerHTML.matchAll(/data-librule="([^"]+)"/g)].map(m=>m[1]);
const search=q=>{e.libSearch.value=q;e.libSearch.oninput()};
const toggle=(id,checked)=>e.conventionList.onchange({target:{dataset:{org:id},checked}});

(async()=>{
 // Positive: the Rules view lists every rule, grouped by style guide, before or after a review.
 assert.equal(showRoute('rules'),true);assert.equal(e.viewRules.hidden,false);assert.equal(document.title,'Rule library · Doc Style Lens');
 assert.match(e.libStats.innerHTML,/<b>982<\/b> rules from 5 sources/);assert.match(e.libStats.innerHTML,/Microsoft<\/span> 235/);assert.match(e.libStats.innerHTML,/Team<\/span> 11/);assert.match(e.libStats.innerHTML,/Google<\/span> 638/);
 assert.match(e.libStats.innerHTML,/Last review: 17 findings from 16 rules/);assert.match(e.libProfile.innerHTML,/Microsoft Writing Style Guide<\/b> <span class=muted>\+<\/span> <b>Team conventions/);
 assert.equal(rows().length,246);assert.equal(e.libShown.textContent,'246 rules shown');
 // The list starts with the guides of the review type. Google rules can be added, and Clear filters returns to the start.
 assert.match(e.libGuideFilter.innerHTML,/data-libguide="google" aria-pressed="false"><span/);assert.equal(e.libClear.hidden,true);
 click({libguide:'google'});assert.equal(rows().length,884);assert.equal(e.libClear.hidden,false);e.libClear.onclick();assert.equal(rows().length,246);
 // Planned guides are listed but can't be selected and have no rules.
 assert.match(e.libGuideFilter.innerHTML,/data-libguide="apple" aria-pressed="false" disabled/);
 click({libguide:'apple'},{disabled:true});assert.equal(rows().length,246);
 // Rule detail: guidance, flagged and correct examples, exceptions, evidence, and the guidance link.
 assert.match(e.libDetail.innerHTML,/Heading capitalization/);assert.match(e.libDetail.innerHTML,/<div class=is-bad><span aria-label="Flagged">✗<\/span><code>Configure Project Settings<\/code>/);
 assert.match(e.libDetail.innerHTML,/<div class=is-good><span aria-label="Correct">✓<\/span><code>Configure project settings<\/code>/);
 assert.match(e.libDetail.innerHTML,/When it doesn’t apply/);assert.match(e.libDetail.innerHTML,/SRC-0957 · page 1112/);assert.match(e.libDetail.innerHTML,/rel="noopener noreferrer"[^>]*>Guidance ↗/);
 // A matching rule in another guide is a link, and a rule without one says so.
 assert.match(e.libDetail.innerHTML,/data-librule="GDSG-RULE-0103">.*Agrees/);click({librule:'MSWSG-RULE-0018'});assert.match(e.libDetail.innerHTML,/No matching rule in the other guides/);click({librule:'MSWSG-RULE-0005'});

 // Coverage limits: a rule's own limit with problems that aren't flagged, or a general statement, apart from the guidance.
 assert.match(html,/Select a rule to see what its check can miss\./);
 {const section=()=>e.libDetail.innerHTML.match(/<section><h3>What this check can miss<\/h3>.*?<\/section>/s)[0];
  assert.match(section(),/Flags a capitalized small word/);assert.match(section(),/Not flagged, for example:.*<code>## Release Notes<\/code>/);
  click({librule:'MSWSG-WORD-0004'});assert.match(section(),/where a request starts/);
  click({librule:'MSWSG-WORD-0142'});assert.match(section(),/It can miss plurals/);assert(!section().includes('Not flagged'));
  // Exception: limit text is escaped like all other text.
  RULE_LIMITS['MSWSG-WORD-0142']=['<img src=x>','<b>x</b>'];try{click({librule:'MSWSG-WORD-0142'});assert(!section().includes('<img')&&!section().includes('<b>x'));assert.match(section(),/&lt;img/)}finally{delete RULE_LIMITS['MSWSG-WORD-0142']}
  assert(!JSON.stringify(db.rules).includes('It can miss'));click({librule:'MSWSG-RULE-0005'})}

 // Fix types come from the app's own Accept and draft logic.
 const fixes=libFixesNow();assert.equal(fixes.size,982);
 assert.equal(fixes.get('MSWSG-WORD-0142'),'oneclick');assert.equal(fixes.get('MSWSG-RULE-0029'),'oneclick');assert.equal(fixes.get('ORG-005'),'draft');assert.equal(fixes.get('MSWSG-RULE-0043'),'draft');assert.equal(fixes.get('MSWSG-RULE-0001'),'judgment');
 rulesPanel();const fixCount=k=>Number(e.libChips.innerHTML.match(new RegExp('data-libfilter="fix:'+k+'"[^>]*>[^<]*<b>(\\d+)'))[1]);
 assert.equal(fixCount('oneclick')+fixCount('draft')+fixCount('judgment'),246);

 // Search covers title, ID, guidance, and examples. Filters combine within and across groups.
 search('0029');assert.deepEqual(rows().sort(),['MSWSG-RULE-0029','MSWSG-WORD-0029']);search('rule-0029');assert.deepEqual(rows(),['MSWSG-RULE-0029']);
 search('web site');assert(rows().includes('MSWSG-WORD-0142'));
 // The detail panel shows a listed rule: the selected one while it is listed, otherwise the first match.
 {const detail=()=>e.libDetail.innerHTML.match(/<code>((?:MSWSG|ORG)-[^<]+)<\/code>/)?.[1];
  search('');click({librule:'MSWSG-RULE-0005'});search('heading');assert.equal(detail(),'MSWSG-RULE-0005');
  search('please');assert.equal(detail(),rows()[0]);assert.match(e.libRows.innerHTML,/data-librule="MSWSG-WORD-0004" aria-current="true"/);
  search('zzzz');assert.equal(detail(),undefined);assert.match(e.libDetail.innerHTML,/No rule matches the current search and filters/);
  // The panel isn't a live region; one sentence is announced when the shown rule changes, and nothing when it stays.
  assert(!/id=libDetail[^>]*aria-live/.test(html));assert.equal(e.libLive.textContent,'No rule matches the current search and filters.');
  search('');click({librule:'MSWSG-RULE-0005'});assert.equal(e.libLive.textContent,'Showing Heading capitalization, MSWSG-RULE-0005.');
  e.libLive.textContent='';search('heading');assert.equal(detail(),'MSWSG-RULE-0005');assert.equal(e.libLive.textContent,'');
  // Exception: opening a rule that the search hides, such as one from Product names, clears the search and shows it.
  search('please');click({librule:'ORG-007'});assert.equal(detail(),'ORG-007');assert.equal(e.libSearch.value,'');assert.equal(rows().length,246);click({librule:'MSWSG-RULE-0005'})}
 search('');click({libfilter:'sev:Major'});assert.equal(rows().length,4);
 click({libtopic:'team'});assert.deepEqual(rows(),['ORG-005']);
 click({libfilter:'sev:Major'});click({libfilter:'fix:oneclick'});assert(rows().length>0&&rows().every(id=>id.startsWith('ORG-')&&fixes.get(id)==='oneclick'));
 assert.equal(e.libClear.hidden,false);e.libClear.onclick();assert.equal(state('libFilter').size,0);assert.equal(rows().length,11);
 // The word list has an A–Z index.
 click({libtopic:'words'});assert.equal(e.libAz.hidden,false);assert.match(e.libAz.innerHTML,/data-libletter="Q" aria-pressed="false" disabled/);
 click({libletter:'W'});assert(rows().every(id=>id.startsWith('MSWSG-WORD-')));assert(rows().includes('MSWSG-WORD-0142'));
 click({libtopic:'all'});assert.equal(e.libAz.hidden,true);assert.equal(rows().length,246);

 // In this document: counts come from the current review and open Review filtered to the rule.
 assert.match(e.libChips.innerHTML,/data-libfilter="doc:yes" aria-pressed="false">In this document <b>16<\/b>/);
 click({librule:'ORG-001'});assert.match(e.libDetail.innerHTML,/<b>2 findings<\/b> in this review/);assert.match(e.libDetail.innerHTML,/Status<\/dt><dd>On in Approved software conventions/);
 click({libshow:'ORG-001'});assert.equal(state('currentRoute'),'review');assert.equal(e.findingSearch.value,'ORG-001');assert.match(e.notice.textContent,/^2 shown/);
 e.clearSearch.onclick();

 // Rule IDs in Review findings and in the Coverage rule table open the rule library.
 assert.match(e.cards.innerHTML,/data-openrule="MSWSG-WORD-0117"/);
 e.cards.onclick({target:{dataset:{openrule:'MSWSG-WORD-0117'}}});assert.equal(state('currentRoute'),'rules');assert.equal(state('libSelected'),'MSWSG-WORD-0117');assert.match(e.libDetail.innerHTML,/multicloud/);
 showRoute('coverage');assert.match(e.ruleTable.innerHTML,/data-openrule="MSWSG-RULE-0017"/);
 coverageClick({target:{closest:()=>({tagName:'BUTTON',dataset:{openrule:'MSWSG-RULE-0017'}})}});assert.equal(state('currentRoute'),'rules');assert.equal(state('libSelected'),'MSWSG-RULE-0017');
 // Negative: an unknown ID doesn't change the view.
 assert.equal(openRule('MSWSG-RULE-9999'),false);showRoute('rules');

 // Untrusted search text is escaped.
 search('<img src=x onerror=alert(1)>');assert(!e.libRows.innerHTML.includes('<img'));assert.match(e.libRows.innerHTML,/No rules match/);search('');

 // Exception: rules that aren't checked with the current settings are marked.
 toggle('ORG-001',false);rulesPanel();click({librule:'ORG-001'});
 assert.match(e.libRows.innerHTML,/class="lib-row is-off" data-librule="ORG-001"/);assert.match(e.libDetail.innerHTML,/This convention is turned off in Settings/);assert.match(e.libDetail.innerHTML,/Not checked with your current settings/);
 assert.match(e.libDetail.innerHTML,/Status<\/dt><dd>Off in /);toggle('ORG-001',true);
 setAllConventions(false);rulesPanel();
 assert.match(e.libChips.innerHTML,/In my profile <b>235<\/b>/);assert.match(e.libDetail.innerHTML,/This convention is turned off in Settings/);assert(!e.libProfile.innerHTML.includes('Team conventions'));
 setAllConventions(true);e.run.onclick();
 // Exception: after an edit, In this document waits for the next review.
 e.source.value+='\nMore text.';e.source.oninput();rulesPanel();
 assert.match(e.libChips.innerHTML,/data-libfilter="doc:yes" aria-pressed="false" disabled/);assert.match(e.libStats.innerHTML,/Re-run the review/);
 e.run.onclick();

 // Tabs: style guides, compare, product names, and other checks.
 click({libtab:'guides'});assert.equal(e.libGuides.hidden,false);assert.equal(e.libRules.hidden,true);
 assert.match(e.libGuides.innerHTML,/Selected<\/span><h2>Microsoft Writing Style Guide/);assert.match(e.libGuides.innerHTML,/Applied with every review/);assert.equal((e.libGuides.innerHTML.match(/>Planned</g)||[]).length,1);assert.match(e.libGuides.innerHTML,/Available · not selected<\/span><h2>Google developer documentation style guide/);assert.match(e.libGuides.innerHTML,/used under CC BY 4\.0/);
 assert.match(e.libGuides.innerHTML,/<code>MSWSG-…<\/code>/);assert.match(e.libGuides.innerHTML,/How style guides work together/);
 // Independence and trademark notice: a short version on the Style guides tab, linking to the full notice in Settings.
 assert.match(e.libGuides.innerHTML,/<p class=lib-notice>Doc Style Lens is independent and isn’t affiliated with or endorsed by the publishers of these guides\./);assert.match(e.libGuides.innerHTML,/<a href="#settings">About Doc Style Lens in Settings<\/a>/);
 {const settings=html.slice(html.indexOf('<section id=viewSettings'),html.indexOf('</section>',html.indexOf('<section id=viewSettings'))),about=settings.slice(settings.indexOf('id=aboutCard'));
  assert(settings.includes('id=aboutCard'));assert.match(about,/isn’t affiliated with, sponsored by, or endorsed by Microsoft, Google, or any other style guide publisher/);assert.match(about,/trademarks of the Microsoft group of companies/);assert.match(about,/trademarks of their respective owners/);assert.match(about,/doesn’t include a copy of the guide/);assert.match(about,/created and shared by Google and used according to terms described in the .*Creative Commons 4\.0 Attribution License/);
  // Negative: the notice is not repeated in the top bar or the Review view.
  assert(!html.slice(html.indexOf('<header class=toolbar>'),html.indexOf('</header>')).includes('affiliated'));assert(!html.slice(html.indexOf('<section id=viewReview'),html.indexOf('<aside class=findings-column')).includes('affiliated'))}
 click({libbrowse:'team'});assert.equal(e.libRules.hidden,false);assert.equal(rows().length,11);e.libClear.onclick();
 click({libtab:'compare'});assert.match(e.libCompare.innerHTML,/Microsoft · selected/);assert.match(e.libCompare.innerHTML,/Guides differ/);assert.match(e.libCompare.innerHTML,/data-librule="GDSG-WORD-0098"/);
 click({libtab:'names'});assert.equal(e.libNames.hidden,false);assert.match(e.libNameChips.innerHTML,/data-libdomain="Cloud services" aria-pressed="false">Cloud services <b>753<\/b>/);assert.match(e.libNameChips.innerHTML,/data-libvendor="AWS" aria-pressed="false">AWS <b>312<\/b>/);assert.match(e.libNameMore.textContent,/Showing 200 of 753/);assert.match(e.libNameRows.innerHTML,/<td>AWS<\/td><td>Cloud services<\/td>/);
 // Positive: a later domain adds a catalog, and its names join the same list with their own domain chip.
 NAME_CATALOGS.push({domain:'Databases',names:()=>[{name:'Test Database Server',vendor:'Example vendor',rule:'ORG-004'}]});
 try{libNamesPanel();assert.match(e.libNameChips.innerHTML,/Databases <b>1<\/b>/);click({libdomain:'Databases'});assert.match(e.libNameRows.innerHTML,/Test Database Server<\/td><td>Example vendor<\/td><td>Databases/);assert.equal(e.libNameMore.textContent,'1 name');click({libdomain:'Databases'})}finally{NAME_CATALOGS.pop();libNamesPanel()}
 assert.equal(String(e.libCountNames.textContent),'753');
 e.libNameSearch.value='Bedrock';e.libNameSearch.oninput();assert.match(e.libNameRows.innerHTML,/Amazon Bedrock/);assert(!e.libNameRows.innerHTML.includes('Azure'));
 click({libvendor:'Azure'});assert.match(e.libNameRows.innerHTML,/No names match/);click({libvendor:'Azure'});e.libNameSearch.value='';
 click({librule:'ORG-007'});assert.equal(e.libRules.hidden,false);assert.equal(state('libSelected'),'ORG-007');
 click({libtab:'other'});assert.equal(e.libOther.hidden,false);e.libGoCoverage.onclick();assert.equal(state('currentRoute'),'coverage');showRoute('rules');click({libtab:'rules'});

 // Keyboard: / searches the rule library while it is open.
 e.libSearch.focused=false;workspaceKey({key:'/',target:{tagName:'BODY'},preventDefault(){}});assert.equal(e.libSearch.focused,true);

 // Catalog export: every rule with its style guide, fix type, examples, and evidence.
 e.libCsv.onclick();let file=downloads.findLast(d=>d.name==='docstylelens-rules.csv');const csv=(await file.blob.text()).trim().split('\r\n');
 assert.equal(csv.length,983);assert(csv[0].includes('"license"'));assert(csv.some(r=>r.includes('GDSG-WORD-0098')&&r.includes('CC BY 4.0')));assert(csv[0].startsWith('"guide","id","title","topic","severity","fix"'));assert(csv.some(r=>r.startsWith('"Microsoft Writing Style Guide","MSWSG-WORD-0142","website","Word list","Minor","One-click fix"')));
 e.libJson.onclick();file=downloads.findLast(d=>d.name==='docstylelens-rules.json');const catalog=JSON.parse(await file.blob.text());
 assert.equal(catalog.rules.length,982);assert.deepEqual(catalog.styleGuides.map(g=>[g.id,g.rules]),[['msft',235],['team',11],['google',638],['apple',0],['openapi',82],['structure',16]]);
 assert.equal(catalog.rules.find(r=>r.id==='MSWSG-RULE-0005').evidence,'SRC-0957 · page 1112');assert(catalog.rules.every(r=>r.checkLimits));assert(csv[0].endsWith('"evidence","checkLimits"'));

 // Multi-guide structure: a rule from a later guide joins by its ID prefix, stays separate, and compares with Microsoft.
 db.rules['GDSG-TEST-0001']={id:'GDSG-TEST-0001',title:'Heading capitalization',guidance:'Test rule for a second guide.',severity:'Minor',tests:{flag:'',accept:''},related:[{id:'MSWSG-RULE-0005',relation:'differs'}]};
 try{
  libGuidesOn=new Set(['msft','team','google']);rulesPanel();
  assert.equal(guideOf('GDSG-TEST-0001').id,'google');assert.match(e.libStats.innerHTML,/rules from 5 sources/);assert.match(e.libGuideFilter.innerHTML,/data-libguide="google" aria-pressed="true"><span class=lib-check aria-hidden=true>✓/);
  assert.match(e.libRows.innerHTML,/class="lib-row is-off" data-librule="GDSG-TEST-0001"/);
  click({librule:'GDSG-TEST-0001'});assert.match(e.libDetail.innerHTML,/isn’t one of your selected style guides, so this rule isn’t checked/);assert.match(e.libDetail.innerHTML,/Not checked with your current settings/);
  click({librule:'MSWSG-RULE-0005'});assert.match(e.libDetail.innerHTML,/data-librule="GDSG-TEST-0001">.*Differs/);
  click({libtab:'compare'});assert.match(e.libCompare.innerHTML,/Guides differ/);assert.match(e.libCompare.innerHTML,/Microsoft · selected/);
  click({libdiff:''});assert.match(e.libCompare.innerHTML,/Only differences <b>10<\/b>/);click({libdiff:''});
 }finally{delete db.rules['GDSG-TEST-0001'];libGuidesOn=new Set();click({libtab:'rules'})}
 assert.match(e.libStats.innerHTML,/<b>982<\/b> rules from 5 sources/);
 console.log('Rule library browsing, search, filters, detail, fix types, profile states, links, tabs, catalog export, and style guide registry checks passed');
})().catch(err=>{console.error(err);process.exitCode=1});
