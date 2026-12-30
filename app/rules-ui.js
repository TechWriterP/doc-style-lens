// Rule library: every rule the app can check, grouped by style guide and topic, with examples and evidence.
// It reads db.rules and the product name catalogs (db.cloud today) and never changes them. Detection, profiles, and reports are unchanged.
// Style guides are a registry, so a later guide adds an entry and its rules without renaming existing IDs.

// ---------- Style guide registry ----------
// role: base (a style guide that a review can use), team (applied on top of every guide), planned (no rules yet).
const STYLE_GUIDES=[
 {id:'msft',name:'Microsoft Writing Style Guide',short:'Microsoft',prefixes:['MSWSG-'],publisher:'Microsoft',role:'base',url:'https://learn.microsoft.com/en-us/style-guide/welcome/',source:'Rules cite pages of the guide and link to its web pages.',tag:'auth-ms'},
 {id:'team',name:'Team conventions',short:'Team',prefixes:['ORG-'],publisher:'Your organization',role:'team',url:'',source:'Approved software conventions, the built-in team profile, and any profile you import.',tag:'auth-team'},
 {id:'google',name:'Google developer documentation style guide',short:'Google',prefixes:['GDSG-'],publisher:'Google',role:'base',url:'https://developers.google.com/style',source:'Word list entries and topic rules, selected and shortened from the guide. Rules that need a person’s judgment aren’t included. Rules for API reference text apply on the API files page.',license:'Based on work by Google, used under CC BY 4.0',licenseUrl:'https://creativecommons.org/licenses/by/4.0/',tag:'auth-google'},
 {id:'apple',name:'Apple Style Guide',short:'Apple',prefixes:['ASG-'],publisher:'Apple',role:'planned',url:'https://support.apple.com/guide/applestyleguide/welcome/web',tag:'auth-apple'},
 {id:'openapi',name:'OpenAPI Specification',short:'OpenAPI',prefixes:['OAS-'],publisher:'OpenAPI Initiative',role:'base',url:'https://spec.openapis.org/oas/latest.html',source:'Checks for API files, on the API files page. They cover every object in versions 2.0, 3.0, 3.1, and 3.2 of the specification, and add advice from this tool about descriptions, summaries, and names.',tag:'auth-openapi'},
 {id:'structure',name:'Topic structure',short:'Structure',prefixes:['STR-'],publisher:'Doc Style Lens, from Microsoft Learn templates',role:'base',url:'https://github.com/MicrosoftDocs/content-templates/tree/main/templates',source:'Checks for the sections of a topic, on the Structure tab of the Review page. They follow the public templates of Microsoft Learn for how-to, concept, quickstart, and tutorial topics, and common practice on Microsoft Learn for reference and troubleshooting topics. They aren’t part of the Microsoft Writing Style Guide.',tag:'auth-structure'}
];
const guideById=id=>STYLE_GUIDES.find(g=>g.id===id);
// The guide that wins when guides disagree, and the sources of the current review settings.
const GUIDE_IDS={Microsoft:'msft',Google:'google',OpenAPI:'openapi'};
const baseGuide=()=>GUIDE_IDS[preferredGuide()];
const reviewGuides=()=>[...guidesOn.map(g=>GUIDE_IDS[g]),'team'];
function guideOf(ruleId){return STYLE_GUIDES.find(g=>g.prefixes.some(p=>ruleId.startsWith(p)))||{id:'other',name:'Other rules',short:'Other',prefixes:[],role:'planned',tag:'auth-ms'}}

// ---------- Shared topics ----------
// A rule can name its own topic; otherwise the topic comes from the section of the guide that the rule links to.
const LIB_TOPICS=[['all','All topics'],['words','Word list'],['scannable','Lists, tables, and headings'],['procedures','Procedures and instructions'],['punctuation','Punctuation'],['choice','Word choice'],['caps','Capitalization'],['grammar','Grammar'],['format','Formatting and accessibility'],['other','Other'],['api','API files'],['structure','Topic structure'],['team','Team conventions']];
const LIB_SECTIONS={'a-z-word-list-term-collections':'words','scannable-content':'scannable','procedures-instructions':'procedures','punctuation':'punctuation','word-choice':'choice','capitalization':'caps','grammar':'grammar','text-formatting':'format','accessibility':'format'};
function ruleTopic(r){
 if(r.topic)return r.topic;if(guideOf(r.id).id==='team')return 'team';
 const m=String(r.reference||'').match(/style-guide\/([^/]+)/);return LIB_SECTIONS[m?.[1]]||'other';
}
const LIB_FIX={oneclick:['One-click fix','Accept applies the suggested wording.'],draft:['Suggested draft','Opens a draft for you to edit and approve.'],judgment:['Needs your judgment','Flags the passage; you decide the wording.']};

let libTab='rules',libTopic='all',libLetter='',libFilter=new Set(),libGuidesOn=new Set(),libGuidesBase='',libSelected='',libNameDomains=new Set(),libNameVendors=new Set(),libOnlyDiff=false,libFixes=null,libFixJob=null;

function libraryRules(){
 return Object.values(db.rules).map(r=>({id:r.id,title:r.title||r.id,guidance:r.guidance||'',exception:r.exception||'',flag:r.tests?.flag||'',accept:r.tests?.accept||r.example||'',
  severity:r.severity||'Suggestion',scope:r.scope||'',reference:r.reference||r.url||'',evidence:r.evidence||[],sources:r.sources||[],page:r.page,guide:guideOf(r.id).id,api:!!r.api||guideOf(r.id).id==='openapi',advice:!!r.advice,basis:r.basis||'',topic:ruleTopic(r),related:r.related||[]}))
  .sort((a,b)=>a.topic==='words'&&b.topic==='words'?a.title.localeCompare(b.title,undefined,{sensitivity:'base'}):a.id.localeCompare(b.id));
}
const libGuidesWithRules=rules=>STYLE_GUIDES.filter(g=>rules.some(r=>r.guide===g.id));
// A team convention is checked only when the profile includes team conventions and the convention is on.
function libInProfile(r){
 if(r.id===OrganizationProfiles.PRODUCT_RULE)return allProducts().length>0;
 if(r.guide==='team')return organizationActive().enabledRules.includes(r.id);
 return r.guide==='openapi'||r.guide==='structure'||reviewGuides().includes(r.guide);
}
function libProfileNote(r){
 if(libInProfile(r))return '';
 if(r.id===OrganizationProfiles.PRODUCT_RULE)return 'Add your product names in Settings to use this check.';
 if(r.guide==='team')return 'This convention is turned off in Settings.';
 return guideById(r.guide).short+' isn’t one of your selected style guides, so this rule isn’t checked.';
}
// OpenAPI rules apply on the API files page, whatever the review settings are.
function libApiHtml(r){
 const v=db.rules[r.id].versions.join(', '),n=api.report&&!api.stale?api.report.findings.filter(f=>f.id===r.id&&!apiIgnored(f)).length:0;
 return n?'<p class=lib-doc><span><b>'+n+(n===1?' finding':' findings')+'</b> in '+esc(apiName())+'</span><button data-libapi="'+esc(r.id)+'">Show in API files →</button></p>':'<p class="lib-doc is-none">'+(api.report?'No findings in the open file.':'Open an API file on the API files page to check it.')+' This rule covers version '+v+'.</p>';
}
// Structure rules apply to one topic type or more, and only on the Structure tab.
function libStructureHtml(r){return '<p class="lib-doc is-none"><span>This rule isn’t part of the findings. It’s checked on the <b>Structure</b> tab.</span><button data-libstructure>Open Structure →</button></p>'}
function libFoundCounts(){
 const counts=new Map();if(!result||reviewOutdated())return null;
 for(const f of result.findings)for(const x of [f,...(f.also||[])])counts.set(x.id,(counts.get(x.id)||0)+1);return counts;
}
// Related rules in other guides, in both directions. A relation is agrees or differs.
function libRelations(r,rules){
 const out=r.related.map(x=>[x.id,x.relation]);
 for(const o of rules)for(const x of o.related)if(x.id===r.id&&!out.some(([id])=>id===o.id))out.push([o.id,x.relation]);
 return out.filter(([id])=>rules.some(o=>o.id===id));
}

// ---------- Fix types ----------
// The fix type comes from the app's own logic: each rule's flagged example is reviewed in a few common
// document shapes, and the finding is classified as Accept would treat it. Nothing here changes the document.
const LIB_SHAPES=[t=>t,t=>'# '+t,t=>t+'\n\n| Name | State |\n|---|---|\n| One | Ready |',t=>'| Name | State |\n|---|---|\n| '+t+' | Ready |',t=>'| '+t+' | State |\n|---|---|\n| One | Ready |',t=>'- '+t+'\n- Two items.',t=>'1. '+t+'\n2. Click Save.',t=>'To start:\n\n'+t];
function libFixType(rule,profile){
 const flag=rule.tests?.flag,guide=guideOf(rule.id).id==='google'?'google':'microsoft';let best='';
 // Only the writer can supply missing documentation.
 if(rule.api||['openapi','structure'].includes(guideOf(rule.id).id))return rule.fix?'oneclick':'judgment';
 if(!flag)return 'judgment';
 for(const shape of LIB_SHAPES)for(const audience of ['technical','general']){
  const text=shape(flag);let f;
  try{f=OrganizationProfiles.run(text,db,{organizationProfile:profile,audience,team:true,guide,provider:'All',history:false,productTerms:rule.id===OrganizationProfiles.PRODUCT_RULE?[{name:rule.example,avoid:[]}]:[]}).findings.find(x=>x.id===rule.id)}catch{f=null}
  if(!f)continue;
  if(quickReplacement(f)!==null)return 'oneclick';
  let d=null;try{d=Drafts.suggest(f,text,findingRange(text,f))}catch{d=null}
  if(d&&(d.after!=null||d.options?.length))best='draft';else best=best||'judgment';
  // Word list findings don’t depend on the shape of the document.
  if(best==='draft'||guide==='google')return best;
 }
 return best||'judgment';
}
function libFixesNow(){
 const profile=OrganizationProfiles.defaults(db);libFixes=new Map();
 for(const r of Object.values(db.rules))libFixes.set(r.id,libFixType(r,profile));
 libFixJob=null;return libFixes;
}
// In the browser, fix types are worked out in small batches so the page stays responsive.
function libStartFixes(){
 if(libFixes||libFixJob)return;
 const ids=Object.keys(db.rules),profile=OrganizationProfiles.defaults(db),found=new Map();let at=0;
 const step=()=>{
  if(libFixJob!==step)return;
  for(const end=Math.min(ids.length,at+12);at<end;at++)found.set(ids[at],libFixType(db.rules[ids[at]],profile));
  if(at<ids.length){setTimeout(step,0);return}
  libFixes=found;libFixJob=null;if(currentRoute==='rules'){rulesPanel();if(tourActive())tourPlace()}
 };
 libFixJob=step;setTimeout(step,0);
}

// ---------- Rendering ----------
const libTag=g=>'<span class="auth '+(guideById(g)?.tag||'auth-ms')+'">'+esc(guideById(g)?.short||g)+'</span>';
const libFirst=r=>(r.title.match(/[a-z]/i)||['#'])[0].toUpperCase();
const libGroups=(found)=>[['sev',r=>r.severity],['fix',r=>libFixes?.get(r.id)||''],['prof',r=>libInProfile(r)?'yes':'no'],['doc',r=>found?.get(r.id)?'yes':'no']];
function libMatch(r,groups,skip){return groups.every(([g,v])=>{if(g===skip)return true;const on=[...libFilter].filter(k=>k.startsWith(g+':'));return !on.length||on.includes(g+':'+v(r))})}
function libSearchHit(r,q){return !q||[r.title,r.id,r.guidance,r.flag,r.accept,r.exception,r.scope,guideById(r.guide)?.short].join(' ').toLowerCase().includes(q)}

function libStartGuides(){if(!libGuidesOn.size||libGuidesBase!==guideNames()){libGuidesOn=new Set(reviewGuides());libGuidesBase=guideNames()}}
function rulesPanel(){
 const rules=libraryRules(),found=libFoundCounts(),withRules=libGuidesWithRules(rules);
 // The list starts with the guides in Review settings. Other guides can be added in the Style guides list.
 libStartGuides();
 if(!libSelected||!rules.some(r=>r.id===libSelected))libSelected=rules.find(r=>r.id==='MSWSG-RULE-0005')?.id||rules[0]?.id||'';
 libStartFixes();
 $('libStats').innerHTML='<span><b>'+rules.length+'</b> rules from '+withRules.length+(withRules.length===1?' source':' sources')+'</span>'+withRules.map(g=>'<span>'+libTag(g.id)+' '+rules.filter(r=>r.guide===g.id).length+'</span>').join('')+
  (found?'<span class=muted>·</span><span>Last review: '+result.findings.length+(result.findings.length===1?' finding':' findings')+' from '+found.size+(found.size===1?' rule':' rules')+'</span>':'<span class=muted>·</span><span class=muted>'+(result?'Re-run the review to see which rules found issues.':'Review a document to see which rules found issues.')+'</span>');
 $('libProfile').innerHTML='<span class=muted>Your reviews check</span> '+guidesOn.map(g=>'<b>'+esc(guideById(GUIDE_IDS[g]).name)+'</b>').join(' <span class=muted>+</span> ')+(conventionsOn()?' <span class=muted>+</span> <b>Team conventions</b>':'')+'<span class=muted>. API files also check</span> <b>OpenAPI</b> <button class=link-button data-libsettings>Change in Settings</button>';
 $('libCountRules').textContent=rules.length;$('libCountGuides').textContent=STYLE_GUIDES.length;$('libCountNames').textContent=libProductNames().length;
 for(const b of document.querySelectorAll?.('[data-libtab]')||[])b.setAttribute('aria-selected',String(b.dataset.libtab===libTab));
 for(const [tab,id] of [['rules','libRules'],['guides','libGuides'],['compare','libCompare'],['names','libNames'],['other','libOther']])$(id).hidden=libTab!==tab;
 if(libTab==='guides')libGuidesPanel(rules);
 else if(libTab==='compare')libComparePanel(rules);
 else if(libTab==='names')libNamesPanel();
 else if(libTab==='rules')libRulesPanel(rules,found,withRules);
}
let libShownIds=new Set();
function libRulesPanel(rules,found,withRules){
 const q=$('libSearch').value.trim().toLowerCase(),groups=libGroups(found);
 $('libGuideFilter').innerHTML=STYLE_GUIDES.map(g=>{const n=rules.filter(r=>r.guide===g.id).length,on=!!n&&libGuidesOn.has(g.id);
  return '<button class=lib-guide data-libguide="'+g.id+'" aria-pressed="'+on+'"'+(n?'':' disabled title="Planned. No rules yet."')+'><span class=lib-check aria-hidden=true>'+(on?'✓':'')+'</span><span class="lib-swatch '+g.id+'" aria-hidden=true></span><span>'+esc(g.short)+'</span><small>'+(n||'Planned')+'</small></button>'}).join('');
 const pool=rules.filter(r=>libGuidesOn.has(r.guide));
 $('libTopics').innerHTML=LIB_TOPICS.map(([k,l])=>{const n=k==='all'?pool.length:pool.filter(r=>r.topic===k).length;return n||k==='all'||libTopic===k?(k==='team'?'<hr>':'')+'<button class=lib-topic data-libtopic="'+k+'" aria-pressed="'+(libTopic===k)+'"><span>'+l+'</span><small>'+n+'</small></button>':''}).join('');
 const base=pool.filter(r=>(libTopic==='all'||r.topic===libTopic)&&libSearchHit(r,q)&&(!libLetter||libTopic!=='words'||libFirst(r)===libLetter));
 const count=(g,val)=>base.filter(r=>libMatch(r,groups,g)&&groups.find(x=>x[0]===g)[1](r)===val).length;
 const chip=(key,label,n,mark,off)=>'<button class=chip-filter data-libfilter="'+key+'" aria-pressed="'+libFilter.has(key)+'"'+(off?' disabled title="'+off+'"':'')+'>'+(mark?'<span class="dot '+sevClass(mark)+'" aria-hidden=true></span>':'')+esc(label)+' <b>'+n+'</b></button>';
 const sep='<span class=chip-sep aria-hidden=true></span>';
 $('libChips').innerHTML=['Major','Minor','Suggestion'].map(s=>chip('sev:'+s,s,count('sev',s),s)).join('')+sep+
  (libFixes?Object.entries(LIB_FIX).map(([k,[l]])=>chip('fix:'+k,l,count('fix',k))).join(''):'<span class=lib-working>Working out fix types…</span>')+sep+
  chip('prof:yes','In my profile',count('prof','yes'))+chip('doc:yes','In this document',found?count('doc','yes'):0,'',found?'':'Review the current text first');
 $('libAz').hidden=libTopic!=='words';
 if(libTopic==='words'){const have=new Set(pool.filter(r=>r.topic==='words'&&libSearchHit(r,q)).map(libFirst));
  $('libAz').innerHTML='<button data-libletter="" aria-pressed="'+!libLetter+'" class=lib-az-all>All</button>'+[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l=>'<button data-libletter="'+l+'" aria-pressed="'+(libLetter===l)+'"'+(have.has(l)?'':' disabled')+'>'+l+'</button>').join('')}
 const shown=base.filter(r=>libMatch(r,groups));libShownIds=new Set(shown.map(r=>r.id));
 // The detail panel always shows a listed rule: the selected one, or the first match when a search or filter hides it.
 if(!libShownIds.has(libSelected))libSelected=shown[0]?.id||'';
 $('libShown').textContent=shown.length+(shown.length===1?' rule':' rules')+' shown';
 $('libClear').hidden=!libFilter.size&&!q&&!libLetter&&libGuidesOn.size===reviewGuides().length&&reviewGuides().every(g=>libGuidesOn.has(g));
 let last='';
 $('libRows').innerHTML=shown.map(r=>{let h='';if(libTopic==='words'&&!libLetter&&!q){const l=libFirst(r);if(l!==last){last=l;h='<li class=lib-letter aria-hidden=true>'+l+'</li>'}}
  const n=found?.get(r.id)||0,on=libInProfile(r);
  return h+'<li><button class="lib-row'+(on?'':' is-off')+'" data-librule="'+esc(r.id)+'" aria-current="'+(r.id===libSelected)+'"><span class="dot '+sevClass(r.severity)+'" role=img aria-label="'+r.severity+'" title="'+r.severity+'"></span><span class=lib-name><b>'+esc(r.title)+'</b> <code>'+esc(r.id)+'</code></span><span class=lib-tags>'+(on?'':'<span class=lib-off>Not in your profile</span>')+(n?'<span class=lib-count>'+n+(n===1?' finding':' findings')+'</span>':'')+libTag(r.guide)+'</span><span class=lib-sum>'+esc(r.guidance)+'</span></button></li>'}).join('')||'<li class=lib-empty>No rules match. <button class=link-button data-libclear>Clear filters</button></li>';
 libDetail(rules,found);
}
function libEvidence(r){
 const ev=r.evidence.length?r.evidence.map(e=>[e.source,[...new Set(e.pages||[])].join('–')]):r.sources.map(s=>[s,r.page?String(r.page):'']);
 return ev.filter(e=>e[0]).map(([s,p])=>esc(s)+(p?' · '+(p.includes('–')?'pages '+esc(p).replace('–',' to '):'page '+esc(p)):'')).join('; ');
}
// Screen readers hear one sentence when the shown rule changes, not the whole panel, and nothing while a search keeps the same rule.
let libAnnounced='';
function libAnnounce(text){if(text===libAnnounced)return;libAnnounced=text;$('libLive').textContent=text}
function libDetail(rules,found){
 const r=rules.find(x=>x.id===libSelected),box=$('libDetail');
 libAnnounce(r?'Showing '+r.title+', '+r.id+'.':libShownIds.size?'':'No rule matches the current search and filters.');
 if(!r){box.innerHTML='<p class=lib-empty>'+(libShownIds.size?'Select a rule to see what it checks.':'No rule matches the current search and filters.')+'</p>';return}
 const g=guideById(r.guide),n=found?.get(r.id)||0,fix=libFixes?.get(r.id),rel=libRelations(r,rules),topic=(LIB_TOPICS.find(t=>t[0]===r.topic)||['',''])[1],note=libProfileNote(r),pages=libEvidence(r),limit=ruleLimit(r.id);
 const sentence=s=>s.charAt(0).toUpperCase()+s.slice(1);
 box.innerHTML='<div class=lib-dhead><p class=eyebrow>'+esc(topic)+'</p><h2><span class="dot '+sevClass(r.severity)+'" role=img aria-label="'+r.severity+'"></span>'+esc(r.title)+'</h2><p class=lib-ids><code>'+esc(r.id)+'</code>'+libTag(r.guide)+'<span>'+r.severity+'</span></p></div>'+
  '<div class=lib-dbody>'+
  (note?'<p class=lib-note>'+esc(note)+' <button class=link-button data-libsettings>Change in Settings</button></p>':'')+
  '<section><h3>What it asks</h3><p class=lib-guidance>'+esc(r.guidance)+'</p></section>'+
  (r.flag||r.accept?'<section><h3>Example</h3><div class=lib-ex>'+(r.flag?'<div class=is-bad><span aria-label="Flagged">✗</span><code>'+esc(r.flag)+'</code></div>':'')+(r.accept?'<div class=is-good><span aria-label="Correct">✓</span><code>'+esc(r.accept)+'</code></div>':'')+'</div></section>':'')+
  (r.exception?'<section><h3>When it doesn’t apply</h3><p>'+esc(r.exception)+'</p></section>':'')+
  '<section><h3>What this check can miss</h3><p>'+esc(limit.text)+'</p>'+(limit.misses.length?'<p class=lib-miss-label>Not flagged, for example:</p><div class=lib-ex>'+limit.misses.map(x=>'<div class=is-miss><span aria-hidden=true>–</span><code>'+esc(x)+'</code></div>').join('')+'</div>':'')+'</section>'+
  (r.guide!=='team'?'<section><h3>In other guides</h3>'+(rel.length?'<div class=lib-rel>'+rel.map(([id,how])=>{const o=rules.find(x=>x.id===id);return '<button data-librule="'+esc(id)+'">'+libTag(o.guide)+'<span>'+esc(o.title)+'<small>'+esc(o.guidance)+'</small></span><span class="lib-'+(how==='differs'?'differ">Differs':'agree">Agrees')+'</span></button>'}).join('')+'</div>':'<p class=muted>'+(libGuidesWithRules(rules).filter(x=>x.id!=='team').length>1?'No matching rule in the other guides.':'Only one style guide has rules. Matching rules from other guides will appear here when guides are added.')+'</p>')+'</section>':'')+
  '<section><h3>Details</h3><dl class=lib-facts><dt>Style guide</dt><dd>'+esc(g.name)+(r.advice?'<br><span class=muted>Advice from Doc Style Lens, not a requirement of the specification</span>':'')+(r.basis?'<br><span class=muted>'+esc(r.basis)+'</span>':'')+(g.license?'<br><span class=muted>'+esc(g.license)+', shortened</span>':'')+'</dd><dt>Severity</dt><dd>'+r.severity+'</dd>'+(r.scope?'<dt>Applies to</dt><dd>'+esc(sentence(r.scope))+'</dd>':'')+
  '<dt>Fix</dt><dd>'+(fix?'<b class="lib-fix is-'+fix+'">'+LIB_FIX[fix][0]+'</b><br><span class=muted>'+LIB_FIX[fix][1]+'</span>':'<span class=muted>Working it out…</span>')+'</dd>'+
  (r.guide==='team'?'<dt>Status</dt><dd>'+(r.id===OrganizationProfiles.PRODUCT_RULE?(libInProfile(r)?'On, with '+productTotal():'Off until you add product names'):(libInProfile(r)?'On':'Off')+' in '+esc(organizationActive().name))+'</dd>':'')+
  (pages?'<dt>Evidence</dt><dd>'+pages+'</dd>':'')+'</dl></section>'+
  '<section><h3>'+(r.api?'In your API file':'In this document')+'</h3>'+(r.guide==='structure'?libStructureHtml(r):r.api&&libInProfile(r)?libApiHtml(r):!libInProfile(r)?'<p class="lib-doc is-none">Not checked with your current settings.</p>':found?(n?'<p class=lib-doc><span><b>'+n+(n===1?' finding':' findings')+'</b> in this review</span><button data-libshow="'+esc(r.id)+'">Show in Review →</button></p>':'<p class="lib-doc is-none">No findings in this review.</p>'):'<p class="lib-doc is-none">'+(result?'Re-run the review to see findings for this rule.':'Review a document to see findings for this rule.')+'</p>')+'</section>'+
  '<p class=lib-actions>'+(r.reference?'<a target="_blank" rel="noopener noreferrer" href="'+esc(r.reference)+'">'+(r.guide==='team'&&r.id!==OrganizationProfiles.PRODUCT_RULE?'Vendor reference ↗':'Guidance ↗')+'</a>':'')+'<span class=grow></span><button data-libcopy="'+esc(r.id)+'">Copy rule ID</button>'+(r.guide==='team'?'<button data-libsettings>'+(libInProfile(r)&&r.id!==OrganizationProfiles.PRODUCT_RULE?'Turn off in Settings…':'Open Settings…')+'</button>':'')+'</p>'+
  '</div>';
}
function libGuidesPanel(rules){
 const bars=list=>{const tp=LIB_TOPICS.filter(([k])=>k!=='all'&&k!=='team').map(([k,l])=>[l,list.filter(r=>r.topic===k).length]).filter(x=>x[1]),max=Math.max(1,...tp.map(x=>x[1]));
  return tp.length?'<div class=lib-bars>'+tp.map(([l,c])=>'<div><span>'+esc(l)+'</span><span class=lib-bar><i style="width:'+Math.round(c/max*100)+'%"></i></span><span>'+c+'</span></div>').join('')+'</div>':''};
 $('libGuides').innerHTML='<div class=lib-gcards>'+STYLE_GUIDES.map(g=>{const list=rules.filter(r=>r.guide===g.id);
  const status=g.id==='structure'?'Used on the Structure tab':g.role==='team'?(conventionsOn()?'Applied with every review':'Turned off in Settings'):!list.length?'Planned':!reviewGuides().includes(g.id)?'Available · not selected':severalGuides()&&g.id===baseGuide()?'Selected · wins when guides disagree':'Selected',look=!list.length?'planned':reviewGuides().includes(g.id)?g.role:'available';
  return '<article class="view-card lib-gcard '+g.id+'"><span class="lib-status is-'+look+'">'+status+'</span><h2>'+esc(g.name)+'</h2>'+
   '<dl class=lib-facts><dt>Publisher</dt><dd>'+esc(g.publisher)+'</dd><dt>Rule IDs</dt><dd><code>'+g.prefixes.map(esc).join(', ')+'…</code></dd><dt>Rules</dt><dd>'+(list.length||'None yet')+'</dd>'+(g.source?'<dt>Source</dt><dd>'+esc(g.source)+'</dd>':'')+(g.license?'<dt>License</dt><dd><a target="_blank" rel="noopener noreferrer" href="'+esc(g.licenseUrl)+'">'+esc(g.license)+' ↗</a></dd>':'')+'</dl>'+
   (g.role!=='team'?bars(list):'')+
   (list.length?'':'<p class=muted>Not added yet. Its rules will be taken from the published guide with links and evidence, tested with positive, negative, and exception cases, and kept separate from the other guides.</p>')+
   '<p class=lib-actions>'+(list.length?'<button data-libbrowse="'+g.id+'">Browse rules</button>':'')+(g.url?'<a target="_blank" rel="noopener noreferrer" href="'+esc(g.url)+'">Guide ↗</a>':'')+'</p></article>'}).join('')+
  '<article class="view-card lib-gcard is-add"><h2>Adding a style guide</h2><p class=muted>A later version can import a guide’s rules as a rule pack: a data file with the guide’s details, rules, examples, and evidence links. A pack is treated as data and checked before use; nothing in it runs. Each imported guide keeps its own ID prefix.</p></article></div>'+
  '<div class="view-card lib-how"><h2>How style guides work together</h2><ol>'+
  '<li>A review uses one or more style guides that you select. Their rules produce findings, and a finding that several guides share is shown once.</li>'+
  '<li>Team conventions apply on top of every guide. When they conflict with a guide, the team convention wins.</li>'+
  '<li>When the selected guides disagree, the one you prefer wins, and the other guide’s conflicting finding is left out.</li>'+
  '<li>Guides that you don’t select are for reference and comparison.</li>'+
  '<li>Every rule keeps its guide, its ID prefix, and its evidence. Findings, Coverage, and reports show the rule ID.</li>'+
  '<li>Adding a guide adds rules. It never renames or changes existing rule IDs, so saved reports stay valid.</li></ol>'+
  '<p class=lib-notice>Doc Style Lens is independent and isn’t affiliated with or endorsed by the publishers of these guides. Microsoft rules are summarized in this tool’s own words. Google rules are selected and shortened from the guide, which Google shares under the Creative Commons Attribution 4.0 License. OpenAPI rules are written for this tool and link to the OpenAPI Specification. Structure rules are written for this tool and link to the public templates of Microsoft Learn. Rules link to each published guide, which remains the authoritative source. For trademark notices, see <a href="#settings">About Doc Style Lens in Settings</a>.</p></div>';
}
function libComparePanel(rules){
 // OpenAPI rules are about missing documentation, so they have nothing to compare with rules about wording.
 const guides=libGuidesWithRules(rules).filter(g=>g.id!=='team'&&g.id!=='openapi'&&g.id!=='structure');
 if(guides.length<2){$('libCompare').innerHTML='<div class=lib-empty-big><h2>Only one style guide has rules</h2><p>When another guide is added, such as Google or Apple, this tab shows topic by topic where the guides agree and where they differ, next to your team conventions.</p></div>';return}
 const cols=[...guides.map(g=>g.id),'team'],rows=new Map();
 for(const r of rules.filter(x=>x.guide==='msft'))for(const [id,how] of libRelations(r,rules)){const o=rules.find(x=>x.id===id);if(!rows.has(r.id))rows.set(r.id,{msft:r,differ:false});const row=rows.get(r.id);row[o.guide]=o;if(how==='differs')row.differ=true;
  // A convention that covers the same point as the other guide’s rule joins the row.
  for(const [teamId] of o.guide==='team'?[]:libRelations(o,rules)){const c=rules.find(x=>x.id===teamId);if(c.guide==='team')row.team??=c}}
 const list=[...rows.values()].filter(x=>!libOnlyDiff||x.differ);
 const cell=r=>r?'<button class=link-button data-librule="'+esc(r.id)+'">'+esc(r.title)+'</button><small>'+esc(r.guidance)+'</small><code>'+esc(r.id)+'</code>':'<span class=muted>No matching rule</span>';
 $('libCompare').innerHTML='<p class=lib-meta><span class=muted>Rules that cover the same point in different guides. '+(severalGuides()?'When they differ, '+esc(guideById(baseGuide()).short)+' wins in your reviews.':'Your selected guide decides in your reviews.')+'</span><button class=chip-filter data-libdiff aria-pressed="'+libOnlyDiff+'">Only differences <b>'+[...rows.values()].filter(x=>x.differ).length+'</b></button></p>'+
  '<div class=lib-table><table><thead><tr><th>Topic</th>'+cols.map(c=>'<th'+(c===baseGuide()?' class=is-base':'')+'>'+esc(guideById(c).short)+(reviewGuides().includes(c)&&c!=='team'?' · selected':'')+'</th>').join('')+'</tr></thead><tbody>'+
  list.map(x=>'<tr><td><b>'+esc(x.msft.title)+'</b><br><span class="lib-'+(x.differ?'differ">Guides differ':'agree">Guides agree')+'</span></td>'+cols.map(c=>'<td'+(c===baseGuide()?' class=is-base':'')+'><div class=lib-cell>'+cell(x[c])+'</div></td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
// Product name catalogs, one per domain. A later domain, such as security or databases, adds a catalog here.
// Each name has a vendor and the naming convention that checks it.
const NAME_CATALOGS=[
 {domain:'Cloud services',names:()=>db.cloud.map(c=>({name:c.title,vendor:c.provider,rule:c.rule}))},
 {domain:'Your products',names:()=>allProducts().map(p=>({name:p.name,vendor:'Your organization',rule:OrganizationProfiles.PRODUCT_RULE}))}
];
function libProductNames(){return NAME_CATALOGS.flatMap(c=>c.names().map(n=>({...n,domain:c.domain})))}
function libNamesPanel(){
 const q=$('libNameSearch').value.trim().toLowerCase(),all=libProductNames(),domains=[...new Set(all.map(n=>n.domain))];
 const base=all.filter(n=>!q||n.name.toLowerCase().includes(q)||n.vendor.toLowerCase().includes(q));
 const pick=(set,key)=>n=>!set.size||set.has(n[key]);
 const chip=(kind,value,n,on)=>'<button class=chip-filter data-lib'+kind+'="'+esc(value)+'" aria-pressed="'+on+'">'+esc(value)+' <b>'+n+'</b></button>';
 $('libNameChips').innerHTML=domains.map(d=>chip('domain',d,base.filter(n=>n.domain===d).length,libNameDomains.has(d))).join('')+'<span class=chip-sep aria-hidden=true></span>'+
  [...new Set(all.map(n=>n.vendor))].map(v=>chip('vendor',v,base.filter(pick(libNameDomains,'domain')).filter(n=>n.vendor===v).length,libNameVendors.has(v))).join('');
 const shown=base.filter(pick(libNameDomains,'domain')).filter(pick(libNameVendors,'vendor'));
 $('libNameRows').innerHTML=shown.slice(0,200).map(n=>'<tr><td>'+esc(n.name)+'</td><td>'+esc(n.vendor)+'</td><td>'+esc(n.domain)+'</td><td><button class=link-button data-librule="'+esc(n.rule)+'">'+esc(n.rule)+'</button> <span class=muted>'+esc(db.rules[n.rule]?.title||'')+'</span></td></tr>').join('')||'<tr><td colspan=4 class=muted>No names match.</td></tr>';
 $('libNameMore').textContent=shown.length>200?'Showing 200 of '+shown.length+' names. Search to narrow the list.':shown.length+(shown.length===1?' name':' names');
}

// ---------- Opening rules and exporting the catalog ----------
function openRule(id){
 if(!db.rules[id])return false;
 const r=libraryRules().find(x=>x.id===id);libTab='rules';libSelected=id;
 // Set the starting guides first, so that the guide of this rule stays added when the view opens.
 libStartGuides();
 if(!libGuidesOn.has(r.guide))libGuidesOn.add(r.guide);
 if(libTopic!=='all'&&libTopic!==r.topic)libTopic='all';
 libLetter='';libFilter=new Set();$('libSearch').value='';
 if(currentRoute==='rules')rulesPanel();else goRoute('rules');
 return true;
}
function libCatalog(){
 const rules=libraryRules(),fixes=libFixes||libFixesNow();
 return rules.map(r=>({guide:guideById(r.guide).name,id:r.id,title:r.title,topic:(LIB_TOPICS.find(t=>t[0]===r.topic)||['',''])[1],severity:r.severity,fix:LIB_FIX[fixes.get(r.id)]?.[0]||'',guidance:r.guidance,exception:r.exception,flaggedExample:r.flag,correctExample:r.accept,appliesTo:r.scope,reference:r.reference,license:guideById(r.guide).license||'',evidence:libEvidence(r).replace(/&amp;/g,'&'),checkLimits:ruleLimit(r.id).text}));
}
function libDownload(kind){
 const rows=libCatalog();
 if(kind==='json')downloadWriter(JSON.stringify({catalog:'Doc Style Lens rule catalog',styleGuides:STYLE_GUIDES.map(g=>({id:g.id,name:g.name,publisher:g.publisher,idPrefixes:g.prefixes,role:g.role,rules:rows.filter(r=>r.guide===g.name).length,url:g.url,license:g.license||''})),rules:rows},null,2),'application/json','docstylelens-rules.json');
 else{const keys=Object.keys(rows[0]),cell=v=>'"'+String(v??'').replace(/"/g,'""')+'"';downloadWriter([keys.map(cell).join(','),...rows.map(r=>keys.map(k=>cell(r[k])).join(','))].join('\r\n')+'\r\n','text/csv','docstylelens-rules.csv')}
 closePopovers();toast('Downloaded docstylelens-rules.'+kind+'.');
}

// ---------- Events ----------
const libQuote=v=>String(v).replace(/["\\]/g,'\\$&');
$('viewRules').onclick=e=>{
 const t=e.target.closest?.('button,a')||e.target,d=t.dataset||{};
 if(d.libtab!==undefined){libTab=d.libtab;rulesPanel();return}
 if(d.libguide!==undefined){if(t.disabled)return;libGuidesOn.has(d.libguide)?libGuidesOn.delete(d.libguide):libGuidesOn.add(d.libguide);rulesPanel();return}
 if(d.libtopic!==undefined){libTopic=d.libtopic;libLetter='';rulesPanel();return}
 if(d.libfilter!==undefined){if(t.disabled)return;libFilter.has(d.libfilter)?libFilter.delete(d.libfilter):libFilter.add(d.libfilter);rulesPanel();return}
 if(d.libletter!==undefined){if(t.disabled)return;libLetter=d.libletter;rulesPanel();return}
 // A rule that the search or filters hide, such as a related rule or one from Product names: clear them first.
 if(d.librule!==undefined&&!libShownIds.has(d.librule))openRule(d.librule);
 if(d.librule!==undefined){libTab='rules';libSelected=d.librule;const r=libraryRules().find(x=>x.id===d.librule);if(r&&!libGuidesOn.has(r.guide))libGuidesOn.add(r.guide);rulesPanel();
  if(globalThis.innerWidth<=1250)$('libDetail').scrollIntoView?.({block:'start'});else $('libRows').querySelector?.('[data-librule="'+libQuote(d.librule)+'"]')?.focus?.();return}
 if(d.libclear!==undefined){$('libClear').onclick();return}
 if(d.libbrowse!==undefined){libGuidesOn=new Set([d.libbrowse]);libTopic='all';libFilter=new Set();libTab='rules';rulesPanel();return}
 if(d.libshow!==undefined){setFindingFilter();$('findingSearch').value=d.libshow;showRoute('review');goRoute('review');showPane('findings');render();return}
 if(d.libapi!==undefined){goRoute('api',()=>apiRuleOnly(d.libapi));return}
 if(d.libcopy!==undefined){navigator.clipboard?.writeText(d.libcopy)?.catch?.(()=>{});toast('Copied '+d.libcopy+'.');return}
 if(d.libstructure!==undefined){goRoute('review',()=>{showPane('findings',true);showResults('structure');$('resultStructure').focus?.()});return}
 if(d.libsettings!==undefined){goRoute('settings');return}
 if(d.libdiff!==undefined){libOnlyDiff=!libOnlyDiff;rulesPanel();return}
 for(const [key,set] of [['libdomain',libNameDomains],['libvendor',libNameVendors]])if(d[key]!==undefined){set.has(d[key])?set.delete(d[key]):set.add(d[key]);libNamesPanel();return}
};
$('libRows').onkeydown=e=>{
 if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
 const rows=[...$('libRows').querySelectorAll?.('.lib-row')||[]],at=rows.indexOf(document.activeElement),next=rows[Math.max(0,Math.min(rows.length-1,at+(e.key==='ArrowDown'?1:-1)))];
 if(next){e.preventDefault?.();libSelected=next.dataset.librule;rulesPanel();$('libRows').querySelector?.('[data-librule="'+libQuote(libSelected)+'"]')?.focus?.()}
};
$('libSearch').oninput=()=>{libLetter='';rulesPanel()};
$('libNameSearch').oninput=libNamesPanel;
$('libClear').onclick=()=>{libFilter=new Set();libLetter='';$('libSearch').value='';libGuidesOn=new Set();rulesPanel()};
$('libCsv').onclick=()=>libDownload('csv');
$('libJson').onclick=()=>libDownload('json');
$('libGoCoverage').onclick=()=>goRoute('coverage');
$('libGoAI').onclick=()=>goRoute('ai');
