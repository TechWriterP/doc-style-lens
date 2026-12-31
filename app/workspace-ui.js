// Workspace presentation: views, annotated document, compact findings, shortcuts, and feedback.
// Nothing here changes detection, rule data, profiles, or the approval checks in changes.js.
// DOM methods are optional-chained because the automated suites run this script against plain objects.

// ---------- Views (hash routes inside the single offline file) ----------
const routes={
 review:['navWorkspace','viewReview','Document review'],
 api:['navApi','viewApi','API files'],
 create:['navCreate','viewCreate','Create documentation'],
 export:['navWord','viewExport','Export'],
 ai:['navAI','viewAI','AI assistance'],
 coverage:['navCoverage','viewCoverage','Rule coverage'],
 rules:['navRules','viewRules','Rule library'],
 quiz:['navQuiz','viewQuiz','Check your knowledge'],
 settings:['navSettings','viewSettings','Settings'],
 help:['navHelp','viewHelp','Help']
};
// Help for this view: the guide page and topic that the top bar's help link opens for each view. Help itself has none.
const VIEW_HELP={review:'review-a-document',api:'review-an-api-file',create:'create-documentation',export:'save-and-export',ai:'go-further/ask-ai-for-a-second-opinion',
 coverage:'go-further/see-what-was-checked',rules:'go-further/browse-the-rule-library',quiz:'go-further/check-your-knowledge',settings:'customize-reviews'};
function contextHelp(name){
 const link=$('contextHelp'),path=VIEW_HELP[name];if(!link)return;
 link.hidden=!path;if(!path)return;
 const [page,topic]=path.split('/'),p=Help.pages.find(x=>x.slug===page),t=topic&&p&&Help.topics(p).find(x=>x.id===topic);
 link.setAttribute?.('href','#help/'+path);link.setAttribute?.('aria-label','Help for this view: '+(t?.title||p?.title||'user guide'));
}
let currentRoute='review';
function showRoute(name,focus=true){
 // The Context and Changes views were removed; old links open the Review view, and #changes opens Compare.
 if(name==='context')return showRoute('review',focus);
 if(name==='changes'){showRoute('review',focus);setDocMode('compare');return true}
 // Help addresses carry a page and a topic: #help/<page>/<topic>.
 const helpPath=String(name).startsWith('help/')?String(name).split('/').slice(1):[];
 if(helpPath.length)name='help';
 if(!routes[name])return false;
 currentRoute=name;if(name!=='review')$('toast').hidden=true;
 for(const [key,[nav,view]] of Object.entries(routes)){
  const on=key===name;$(view).hidden=!on;$(nav).className=on?'nav-current':'';$(nav).setAttribute?.('aria-current',on?'page':'false');
 }
 document.title=routes[name][2]+' · Doc Style Lens';contextHelp(name);
 if(name==='review')paneLayout();
 if(name==='api')apiEnter();
 if(name==='ai')aiRefresh();
 if(name==='coverage')statusPanel();
 if(name==='rules')rulesPanel();
 if(name==='quiz')quizHome();
 if(name==='help')Help.show(helpPath,focus);
 if(focus&&name!=='review'&&!(name==='help'&&helpPath.length))$(routes[name][1]).focus?.({preventScroll:true});
 // A link to one part of a view moves there once the view is shown.
 if(afterRoute){const then=afterRoute;afterRoute=null;then()}
 return true;
}
let afterRoute=null;
function goRoute(name,then=null){afterRoute=then;
 if(typeof location!=='undefined'&&location.hash!=='#'+name){location.hash=name;return}
 showRoute(name);
}
function startRouting(){
 globalThis.addEventListener?.('hashchange',()=>showRoute(location.hash.slice(1)));
 if(typeof location!=='undefined')showRoute(location.hash.slice(1),false);
 document.addEventListener?.('keydown',workspaceKey);
}
for(const [key,[nav]] of Object.entries(routes))$(nav).onclick=()=>goRoute(key);
$('showContextFindings').onclick=()=>{setFindingFilter('origin:Context pattern');goRoute('review');showPane('findings');render()};

// ---------- Review panes, document mode, and theme ----------
let docMode='edit';
function showPane(pane,keep=false){
 // Going to a finding shows the Findings tab. The pane button keeps the tab that the writer chose.
 if(pane==='findings'&&!keep)showResults('findings');
 $('viewReview').dataset.tab=pane;
 $('tabDocument').setAttribute?.('aria-selected',String(pane==='document'));$('tabFindings').setAttribute?.('aria-selected',String(pane==='findings'));
 if(pane==='document')paneLayout();
}
$('tabDocument').onclick=()=>showPane('document');
$('tabFindings').onclick=()=>showPane('findings',true);
// Preview is independent of the mode: Review shows formatted text with findings, Edit shows the editor beside a
// live formatted preview, and Compare shows the formatted comparison.
let previewOn=false,previewTimer=0;
function setDocMode(mode){
 const places=editorPlaces(),was=docMode;
 docMode=['review','compare'].includes(mode)?mode:'edit';
 if(docMode==='edit'&&was!=='edit')editorTab='write';
 const view=$('viewReview');view.dataset.mode=docMode;view.dataset.preview=String(previewOn);
 $('annotated').hidden=docMode!=='review'||previewOn;$('preview').hidden=!previewOn||docMode==='compare';$('compare').hidden=docMode!=='compare';src.hidden=docMode!=='edit';
 paneLayout();
 if(docMode!=='compare')closeComparePopover();
 for(const [id,name] of [['modeReview','review'],['modeEdit','edit'],['modeCompare','compare']])$(id).setAttribute?.('aria-pressed',String(docMode===name));
 $('previewToggle').setAttribute?.('aria-pressed',String(previewOn));
 if(docMode==='review')renderAnnotated();
 renderPreview(true);
 if(docMode==='compare')renderCompare();
 paperScroll();restorePlaces(places);
}
// When only one pane fits, turning Preview on opens the Preview tab.
function setPreview(on,tab='preview'){previewOn=!!on;editorTab=tab;setDocMode(docMode)}
// An API file has no Markdown layout of its own, so it’s shown as plain text.
const previewFormat=()=>/\.txt$/i.test(filename)||imported?.format==='TXT'?'TXT':'Markdown';
// Finding ranges for the formatted Review: the same quoted-text check as the annotated view, without overlaps.
function previewFindingRanges(){
 const lines=src.value.split('\n'),starts=lineStarts(),keys=ignoreKeys(),list=[];
 (result?.findings||[]).forEach((f,n)=>{
  const line=(lines[f.line-1]??'').replace(/\r$/,''),s=f.column-1;
  if(!f.before||line.slice(s,s+f.before.length)!==f.before)return;
  list.push({start:starts[f.line-1]+s,end:starts[f.line-1]+s+f.before.length,f,n,ignored:ignoredFindings.has(keys.get(f))});
 });
 list.sort((a,b)=>a.start-b.start||(b.end-b.start)-(a.end-a.start));
 let end=-1;return list.filter(r=>r.start>=end&&(end=r.end,true));
}
function renderPreview(now=false){
 // Formatted, read-only view of the review copy. It never executes source content or loads remote files.
 if(!previewOn||docMode==='compare')return;
 if(docMode==='edit'&&!now){clearTimeout(previewTimer);previewTimer=setTimeout(()=>renderPreview(true),150);return}
 const format=previewFormat(),review=docMode==='review';
 const note=(format==='TXT'?'Plain text is shown without Markdown formatting.':(imported?.format==='DOCX'?'Preview of the Markdown review copy, not the Word page layout. ':'')+'Raw HTML and MDX appear as code. Remote images and relative links are not opened.')+(review?' Underlines show findings; turn off Preview to select text to rewrite.':' Updates as you type.');
 const render=t=>Preview.render(t,{format});
 const body=review&&result?Compare.markdown(src.value,previewFindingRanges(),render,(r,run)=>'<mark data-f="'+r.n+'" class="'+sevClass(r.f.severity)+(r.ignored?' is-ignored':'')+(findingKey(r.f)===activeKey?' is-active':'')+'" title="'+esc((db.rules[r.f.id]||{title:r.f.id}).title+': '+r.f.change)+'">'+run+'</mark>'):render(src.value);
 $('preview').innerHTML='<p class=preview-note>'+note+'</p>'+body;keyboardScroll($('preview'));previewUpdated();
}
// Code blocks and wide tables in Preview scroll inside their own box. When one overflows, it becomes a Tab stop so
// keyboard users can scroll it with the arrow keys (WCAG 2.1.1). Boxes that fit get no extra Tab stop.
// A box marked data-scroll-box, such as the AI request preview, is itself the scroll area; it keeps its own role and
// name and only gains or loses the Tab stop.
const boxScrolls=box=>getComputedStyle(box).overflowY!=='visible'&&(box.scrollHeight>box.clientHeight+1||box.scrollWidth>box.clientWidth+1);
// The document pane scrolls Review, Preview, and Compare. In Edit mode the text box scrolls and is already a Tab stop.
function paperScroll(){
 const paper=$('documentPaper');if(!paper?.hasAttribute)return;
 if(docMode!=='edit'&&boxScrolls(paper)){paper.tabIndex=0;paper.setAttribute('role','group');paper.setAttribute('aria-label','Document text, scrollable')}
 else for(const name of ['tabindex','role','aria-label'])paper.removeAttribute(name);
}
function keyboardScroll(box){
 if(box?.hasAttribute?.('data-scroll-box')){if(boxScrolls(box))box.tabIndex=0;else box.removeAttribute('tabindex')}
 for(const el of box?.querySelectorAll?.('pre,table')||[]){
  const scrolls=el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1,pre=el.tagName==='PRE';
  if(scrolls){el.tabIndex=0;if(pre)el.setAttribute('role','region');el.setAttribute('aria-label',pre?'Code block, scrollable':'Table, scrollable')}
  else if(el.hasAttribute('tabindex')){el.removeAttribute('tabindex');el.removeAttribute('aria-label');if(pre)el.removeAttribute('role')}
 }
}
// Recheck when a preview becomes visible or its width changes, such as a window resize or the narrow layout.
if(typeof ResizeObserver==='function'){const watch=new ResizeObserver(entries=>{for(const e of entries)keyboardScroll(e.target);paperScroll()});for(const id of ['documentPaper','annotated','preview','compareBody','aiPreview'])if(typeof Element==='function'&&$(id) instanceof Element)watch.observe($(id))}
$('previewToggle').onclick=()=>setPreview(!previewOn);
$('modeCompare').onclick=()=>setDocMode('compare');
$('modeReview').onclick=()=>{if(!result&&src.value.trim())run();setDocMode('review')};
$('modeEdit').onclick=()=>{
 setDocMode('edit');focusSource();
 const f=activeFinding();if(!f)return;
 const pos=lineStarts()[f.line-1]+f.column-1;src.setSelectionRange?.(pos,pos+f.before.length);
};
$('themeToggle').onclick=()=>{
 const root=document.documentElement;if(!root)return;
 const dark=root.dataset.theme?root.dataset.theme==='dark':!!globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches;
 root.dataset.theme=dark?'light':'dark';saveSettings();
};

// ---------- Session view state: selection and Ignore ----------
// Ignore hides a finding in this session only. Counts in the heading and rule status keep every finding. Exports leave it out, unless the writer includes ignored findings in reports.
let activeKey='',activePos=0,lastVisible=[],findingFilter=new Set(),showIgnored=false,ignoredFindings=new Set(),undoStack=[];
// Filter chips: severity, source, and origin. Chips in one group widen the list; chips in different groups narrow it.
// The style guide or team that a finding comes from, with its label color and its full name.
const SOURCES={Microsoft:['auth-ms','Microsoft Writing Style Guide'],Google:['auth-google','Google developer documentation style guide'],OpenAPI:['auth-openapi','OpenAPI check'],Team:['auth-team','Team convention']};
const sourceOf=f=>Object.hasOwn(SOURCES,f.authority)?f.authority:'Microsoft';
// A finding that several sources share lists each of them once.
const sourcesOf=f=>[...new Set([sourceOf(f),...(f.also||[]).map(sourceOf)])];
const sourceTag=name=>'<span class="auth '+SOURCES[name][0]+'">'+name+'</span>';
const filterGroups=[['sev',f=>f.severity],['src',f=>sourcesOf(f)],['origin',f=>f.origin]];
function setFindingFilter(...keys){findingFilter=new Set(keys)}
function pruneFindingFilter(){const keys=new Set(result.findings.flatMap(f=>filterGroups.flatMap(([group,value])=>[].concat(value(f)).map(v=>group+':'+v))));for(const k of [...findingFilter])if(!keys.has(k))findingFilter.delete(k)}
function filterMatch(f){return filterGroups.every(([group,value])=>{const on=[...findingFilter].filter(k=>k.startsWith(group+':'));return !on.length||[].concat(value(f)).some(v=>on.includes(group+':'+v))})}
const findingKey=f=>[f.id,f.line,f.column,f.before].join('\u0001');
const sevClass=s=>'sev-'+String(s).replace(/[^A-Za-z]/g,'');
function ignoreKeys(){
 // Key by rule, quoted text, line content, and occurrence so unrelated approvals do not shift the key.
 const seen=new Map(),keys=new Map();
 for(const f of result?.findings||[]){const base=[f.id,f.before,f.context].join('\u0001'),n=(seen.get(base)||0)+1;seen.set(base,n);keys.set(f,base+'\u0001'+n)}
 return keys;
}
const isIgnored=(f,keys=ignoreKeys())=>ignoredFindings.has(keys.get(f));
function clearIgnored(){structureReset();aiSendAsIs.clear();ignoredFindings.clear();undoStack=[];findingFilter=new Set();showIgnored=false;activeKey='';activePos=0}
function visibleFindings(matched){
 const keys=ignoreKeys();
 return matched.filter(f=>showIgnored||!ignoredFindings.has(keys.get(f)));
}
function activeFinding(){return lastVisible.find(f=>findingKey(f)===activeKey)}
function ignoreFindings(list){
 const keys=ignoreKeys(),added=list.map(f=>keys.get(f)).filter(k=>k&&!ignoredFindings.has(k));
 if(!added.length)return;
 added.forEach(k=>ignoredFindings.add(k));rememberUndo({kind:'ignore',keys:added});render();
 toast(added.length===1?'Finding ignored in this session. Reports leave it out, unless you include ignored findings.':added.length+' findings ignored in this session. Reports leave them out, unless you include ignored findings.',true);
}
function restoreFindings(list){const keys=ignoreKeys();list.forEach(f=>ignoredFindings.delete(keys.get(f)));render()}
function rememberUndo(entry){undoStack.push(entry);if(undoStack.length>100)undoStack.shift()}
function undoLast(){
 while(undoStack.length){
  const entry=undoStack.pop();
  if(entry.kind==='structure'){structureRestore(entry);toast('Undone.');return true}
  if(entry.kind==='ignore'){entry.keys.forEach(k=>ignoredFindings.delete(k));render();toast('Ignore undone.');return true}
  if(entry.kind==='batch'){const tail=changeHistory.slice(-entry.events.length);if(tail.length===entry.events.length&&tail.every((h,i)=>h.event===entry.events[i])&&src.value===changeHistory.at(-1).afterSource)return undoBatch(entry.events);continue}
  const last=changeHistory.at(-1);
  if(entry.kind==='change'&&last?.event===entry.event&&src.value===last.afterSource){return undoLastChange()}
 }
 toast('Nothing to undo.');return false;
}

// ---------- Findings list ----------
// Change lines name punctuation and spacing fixes in words, so "Remove the period after migration" replaces a struck-out dot.
const PUNCTUATION={'.':'period',',':'comma',':':'colon',';':'semicolon','…':'ellipsis','!':'exclamation mark','?':'question mark'};
const DASHES={'-':'a hyphen','--':'a double hyphen','–':'an en dash','—':'an em dash'};
function swapHtml(f,after){
 const before=f.before,prev=(f.context.slice(0,f.column-1).match(/(\S+)\s*$/)||['',''])[1],word=prev.replace(/[^\p{L}\p{N}-]+$/u,'')||prev;
 if(/^\s+$/.test(before)&&/^ ?$/.test(after)){const p=PUNCTUATION[prev.slice(-1)];return (after?'Use one space':'Remove the space')+' after '+(p?'the '+p:'<b>'+esc(prev)+'</b>')}
 if(PUNCTUATION[before]&&after==='')return 'Remove the '+PUNCTUATION[before]+(word?' after <b>'+esc(word)+'</b>':'');
 if(PUNCTUATION[before]&&PUNCTUATION[after]){const p=PUNCTUATION[after];return 'Replace the '+PUNCTUATION[before]+' with '+(/^[aeiou]/.test(p)?'an ':'a ')+p}
 if(DASHES[before.trim()]&&(DASHES[after]||PUNCTUATION[after.trim()]))return DASHES[before.trim()]===DASHES[after]?'Remove the spaces around the '+DASHES[after].replace(/^an? /,''):'Replace the '+DASHES[before.trim()].replace(/^an? /,'')+(word?' after <b>'+esc(word.replace(/^\*+/,''))+'</b>':'')+' with '+(DASHES[after]||'a '+PUNCTUATION[after.trim()]);
 const lead=before.length<=2?(f.context.slice(0,f.column-1).match(/\S{1,24}$/)||[''])[0]:'',show=s=>esc(/^\s+$/.test(s)?s.replace(/ /g,'␣'):s);
 if(after==='')return '<span class=swap-label>Remove</span> '+esc(lead)+'<del>'+show(before)+'</del>';
 return esc(lead)+'<del>'+show(before)+'</del><span class=arrow aria-label=" to "> → </span>'+esc(lead)+'<ins>'+show(after)+'</ins>';
}
let askRuleKey='';
function findingRow(f,i,keys,index){
 const r=db.rules[f.id]||{title:f.id},k=f.column-1,quick=quickReplacement(f),ignored=ignoredFindings.has(keys.get(f)),active=findingKey(f)===activeKey,changed=changedFindings.has(f),draft=quick===null&&active&&!changed?findingDraft(f):null;
 const source=sourceOf(f),summary=quick===null?esc(r.title):swapHtml(f,quick),held=changed?' disabled title="The text on this line changed. Re-run the review first."':'';
 const vendor=f.id.startsWith('ORG-0')&&Number(f.id.slice(-3))>=7&&f.id!==OrganizationProfiles.PRODUCT_RULE;
 let actions;
 if(ignored)actions='<button data-restore="'+i+'">Restore</button>';
 else if(askRuleKey===findingKey(f)){const n=result.findings.filter(x=>x.id===f.id&&!ignoredFindings.has(keys.get(x))).length;
  actions='<span class=confirm-rule>Ignore all '+n+(n===1?' finding':' findings')+' for '+esc(r.title)+' in this session?</span><button class=primary data-ignorerule="'+i+'">Ignore '+n+'</button><button data-cancelrule="'+i+'">Cancel</button>'}
 else actions=(quick!==null?'<button class=primary data-accept="'+i+'"'+held+'>Accept</button><button data-change="'+i+'"'+held+'>Edit…</button>':'<button class=primary data-change="'+i+'"'+held+'>'+(f.origin==='AI suggestion'?'Review AI suggestion':draft?'Review draft…':'Write a fix…')+'</button>')+
  '<button class=quiet data-ignore="'+i+'">Ignore</button><details class=more-actions><summary aria-label="More actions for this finding" title="More actions">⋯</summary><div class=more-list><button data-askrule="'+i+'">Ignore rule…<small>Every finding for '+esc(r.title)+'</small></button><button data-copyid="'+i+'">Copy rule ID</button></div></details>';
 const label=r.title+', '+f.severity+', line '+f.line+(quick===null?'':quick===''?': remove “'+f.before+'”':': “'+f.before+'” to “'+quick+'”');
 return '<article tabindex=-1 aria-label="'+esc(label)+'" class="finding '+sevClass(f.severity)+(active?' is-active':'')+(ignored?' is-ignored':'')+(changed?' is-changed':'')+'" data-pick="'+i+'" data-f="'+index+'"'+(active?' data-drafted=1':'')+'>'+
  '<div class=finding-line><span class="dot '+sevClass(f.severity)+'" role=img aria-label="'+esc(f.severity)+'" title="'+esc(f.severity)+'"></span><button class=finding-summary data-pick="'+i+'" aria-expanded="'+active+'">'+summary+'</button><button class=loc data-i="'+i+'" title="Show line '+f.line+' in the document">Ln '+f.line+'</button></div>'+
  '<div class=finding-sub>'+sourcesOf(f).map(sourceTag).join('')+esc(r.title)+(f.origin!=='Pattern'?' · '+esc(f.origin):'')+(ignored?' · Ignored':'')+(changed?' <span class=changed-tag>Text changed</span>':'')+'</div>'+
  '<div class=finding-detail>'+(changed?'<p class=changed-note>You edited this line after the review. Re-run the review to check it again.</p>':'<div class=context>'+esc(f.context.slice(0,k))+'<mark>'+esc(f.before)+'</mark>'+esc(f.context.slice(k+f.before.length))+'</div>')+
  (quick===null?'<p class=suggest><b>Suggestion</b> '+esc(f.change)+'</p>':'')+(draft?draftHtml(draft):'')+'<p>'+esc(f.why)+'</p>'+
  (f.origin==='AI suggestion'?'<p class=ai-rule-note>Rule chosen by the AI: '+esc(r.title)+' <span class=ai-tag>AI-assigned rule</span>'+(f.ruleFit==='uncertain'&&db.rules[f.closerRule]?' <span class=ai-warn>May not fit: the reason sounds like '+esc(db.rules[f.closerRule].title)+'</span>':'')+'</p>':'')+
  (f.relatedLines?.length>1?'<p class=muted>Supporting lines: '+f.relatedLines.join(', ')+'</p><button class=quiet data-related="'+i+'">View supporting passage</button>':'')+
  '<p class=meta>'+(f.location?esc(f.location)+' · ':'')+esc(r.title)+' · <button class=link-button data-openrule="'+esc(f.id)+'" title="Open this rule in the rule library">'+esc(f.id)+'</button> · '+SOURCES[source][1]+(f.also||[]).map(x=>' · also <button class=link-button data-openrule="'+esc(x.id)+'" title="Open this rule in the rule library">'+esc(x.id)+'</button>').join('')+' · <a target="_blank" rel="noopener noreferrer" href="'+esc(f.reference)+'">'+(vendor?'Vendor reference':'Guidance')+' ↗</a></p>'+
  '<details><summary>Exceptions</summary><p>'+esc(r.exception||'Confirm the intended action and preserve literal labels.')+'</p><p>'+esc(f.confidence==='High'?'High confidence':'Needs review')+' · '+esc(f.severity)+'</p></details>'+
  '<div class=actions>'+actions+'</div></div></article>';
}
// What is left once every finding is approved or ignored: checks a pattern can't make, then Compare and Export.
function doneHtml(approved,ignored){
 const checks=typeof selfCheckCount==='function'?selfCheckCount():0;
 return '<div class=findings-done><h3>'+(approved||ignored?'All findings handled':'No findings')+'</h3><p>'+(approved||ignored?approved+' approved · '+ignored+' ignored. ':'')+'Before you publish:</p><ol>'+
  (checks?'<li><button class=link-button data-next=coverage>Check '+checks+(checks===1?' item':' items')+' yourself</button> in Coverage, such as table layout.</li>':'<li><button class=link-button data-next=coverage>Review what was checked</button> in Coverage.</li>')+
  (approved?'<li><button class=link-button data-next=compare>Compare</button> to see every change.</li>':'')+
  '<li><button class=link-button data-next=export>Export</button> your review copy.</li></ol>'+(ignored?'<p><button class=link-button data-next=ignored>Show ignored findings</button></p>':'')+'</div>';
}
function renderFindings(a,matched){
 reviewDue(!result||reviewOutdated());reviewStaleBar();
 const keys=ignoreKeys(),index=new Map((result?.findings||[]).map((f,n)=>[f,n]));
 const open=result.findings.filter(f=>!ignoredFindings.has(keys.get(f))),ignoredHere=matched.filter(f=>ignoredFindings.has(keys.get(f))).length;
 const chip=(key,label,n,mark)=>n||findingFilter.has(key)?'<button class=chip-filter data-filter="'+esc(key)+'" aria-pressed="'+findingFilter.has(key)+'">'+(mark?'<span class="dot '+sevClass(mark)+'" aria-hidden=true></span>':'')+esc(label)+' <b>'+n+'</b></button>':'';
 const severities=['Major','Minor','Suggestion',...new Set(open.map(f=>f.severity).filter(s=>!['Major','Minor','Suggestion'].includes(s)))];
 const sev=severities.map(s=>chip('sev:'+s,s,open.filter(f=>f.severity===s).length,s)).join(''),src=Object.keys(SOURCES).map(s=>chip('src:'+s,s,open.filter(f=>sourcesOf(f).includes(s)).length)).join('');
 const origin=[['AI suggestion','AI suggestions'],['Context pattern','Context checks']].map(([o,label])=>chip('origin:'+o,label,open.filter(f=>f.origin===o).length)).join('');
 $('findingFilters').innerHTML=[sev,src,origin,ignoredHere||showIgnored?'<button class=chip-filter data-ignored aria-pressed="'+showIgnored+'">Ignored <b>'+ignoredHere+'</b></button>':''].filter(Boolean).join('<span class=chip-sep aria-hidden=true></span>');
 const allIgnored=result.findings.length-open.length,approved=changeHistory.length,remaining=open.length;
 $('progressText').textContent=approved+' approved · '+allIgnored+' ignored · '+remaining+' open';
 $('progressBar').max=Math.max(1,approved+allIgnored+remaining);$('progressBar').value=approved+allIgnored;
 $('tabFindings').textContent='Results ('+remaining+')';
 selfLink();
 const bulk=bulkCandidates(a);$('bulkAccept').disabled=!bulk.length;$('bulkAccept').textContent=bulk.length?'Accept all ('+bulk.length+')':'Accept all';
 // Nothing is selected until the writer picks a finding. After a finding is resolved or hidden, the next one is selected.
 if(activeKey&&!a.some(f=>findingKey(f)===activeKey)){const next=a.slice(Math.min(activePos,a.length-1)).find(f=>!ignoredFindings.has(keys.get(f)))||a.find(f=>!ignoredFindings.has(keys.get(f)));activeKey=next?findingKey(next):''}
 activePos=Math.max(0,a.findIndex(f=>findingKey(f)===activeKey));lastVisible=a;
 const filtered=findingFilter.size||$('findingSearch').value.trim();
 setCards(!remaining&&!filtered&&!(showIgnored&&allIgnored)?doneHtml(approved,allIgnored):a.map((f,i)=>findingRow(f,i,keys,index.get(f))).join('')||'<p class=empty>'+(ignoredHere&&!showIgnored?'All findings in this view are ignored. Select Ignored to show them. ':'No findings in this view. ')+'Try another filter or search, or <button class=link-button data-next=clear>clear filters</button>.</p>');
 placeChangeEditor();
 if(!$('cards').querySelector?.('.change-editor'))$('cards').scrollTop=0;
 document.querySelector?.('#cards .is-active')?.scrollIntoView?.({block:'nearest'});
 restoreCardFocus();
 renderAnnotated();renderPreview();renderCompare();
}
// Drafts are computed only for the selected finding, so long reviews stay fast.
function draftHtml(draft){return '<p class=draft-line><b>Suggested draft</b><span>'+esc(draft.after||'[Remove this passage]')+'</span></p>'}
function fillDraft(card,f){
 if(card.dataset?.drafted)return;if(card.dataset)card.dataset.drafted='1';
 const draft=quickReplacement(f)===null?findingDraft(f):null;if(!draft)return;
 card.querySelector?.('.suggest')?.insertAdjacentHTML?.('afterend',draftHtml(draft));
 const button=card.querySelector?.('[data-change]');if(button&&button.textContent==='Write a fix…')button.textContent='Review draft…';
}
function selectFinding(f,{scrollDocument=false}={}){
 if(!f)return;
 activeKey=findingKey(f);activePos=Math.max(0,lastVisible.indexOf(f));
 const n=result?.findings.indexOf(f);
 for(const el of document.querySelectorAll?.('#cards .is-active,#annotated mark.is-active,#preview mark.is-active')||[])el.classList.remove('is-active');
 for(const el of document.querySelectorAll?.('#cards .finding-summary[aria-expanded="true"]')||[])el.setAttribute('aria-expanded','false');
 const card=document.querySelector?.('#cards [data-f="'+n+'"]');
 if(card){fillDraft(card,f);card.classList.add('is-active');card.querySelector('.finding-summary')?.setAttribute('aria-expanded','true');card.scrollIntoView?.({block:'nearest'})}
 for(const mark of document.querySelectorAll?.('#annotated mark[data-f="'+n+'"],#preview mark[data-f="'+n+'"]')||[])mark.classList.add('is-active');
 if(scrollDocument&&docMode==='review')document.querySelector?.((previewOn?'#preview':'#annotated')+' mark[data-f="'+n+'"]')?.scrollIntoView?.({block:'center',behavior:'smooth'});
}
function moveFinding(step){
 if(!lastVisible.length)return;
 const at=lastVisible.findIndex(f=>findingKey(f)===activeKey),next=lastVisible[Math.min(lastVisible.length-1,Math.max(0,at<0?0:at+step))];
 selectFinding(next,{scrollDocument:true});focusFindings();
}
// ---------- Typing keeps the findings ----------
// After a review, typing maps each finding to its new line. Findings on edited lines are marked "Text changed" and wait
// for a rerun; the others still apply. Accepting one of them reruns the review first, so every change is planned against
// current text and protection. Reports and the Word export wait for the rerun.
let reviewBase=null,changedLines=new Set(),changedFindings=new Set();
const textStale=()=>!!result&&!!reviewBase&&src.value!==reviewBase.text;
const reviewOutdated=()=>!!settingsStale||textStale();
const staleWhat=()=>settingsStale?'Settings changed.':'Text changed.';
function rememberReviewBase(){
 const places=new Map();
 for(const f of result?.findings||[])places.set(f,{line:f.line,related:f.relatedLines?.slice(),finding:true});
 for(const s of result?.skips||[])places.set(s,{line:s.line});
 reviewBase=result?{text:src.value,places}:null;changedLines=new Set();changedFindings=new Set();
}
function clearTextChanges(){reviewBase=null;changedLines=new Set();changedFindings=new Set();if($('reviewStale'))$('reviewStale').hidden=true}
function mapTextChanges(){
 const old=reviewBase.text.split('\n'),now=src.value.split('\n');let p=0,q=0;
 while(p<old.length&&p<now.length&&old[p]===now[p])p++;
 while(q<old.length-p&&q<now.length-p&&old[old.length-1-q]===now[now.length-1-q])q++;
 const delta=now.length-old.length,map=l=>l<=p?l:l>old.length-q?l+delta:null,active=activeFinding();
 changedLines=new Set();changedFindings=new Set();
 if(src.value!==reviewBase.text){for(let l=p+1;l<=now.length-q;l++)changedLines.add(l);if(!changedLines.size)changedLines.add(Math.max(1,Math.min(p+1,now.length)))}
 for(const [o,base] of reviewBase.places){
  const l=map(base.line);
  if(!base.finding){o.line=l??base.line;continue}
  const related=base.related?.map(map);
  if(l===null||related?.includes(null))changedFindings.add(o);
  o.line=l??Math.min(base.line,now.length);if(base.related)o.relatedLines=related.map((x,n)=>x??base.related[n]);
 }
 // Findings added after the review, such as AI suggestions, have no recorded line; treat those below the edit as changed.
 for(const f of result.findings)if(!reviewBase.places.has(f)&&f.line>p&&src.value!==reviewBase.text)changedFindings.add(f);
 activeKey=active?findingKey(active):activeKey;askRuleKey='';
}
function textEdited(){
 if(!result||!reviewBase){reset();return}
 syncComparison();
 if(imported&&src.value!==imported.text){imported=null;$('docState').textContent=editedNote()}
 if(sourceKey!==src.value){sourceKey=src.value;evidence={}}
 mapTextChanges();reviewRevision++;invalidateWriter();invalidateWordExport();clearAI();
 $('csv').disabled=$('json').disabled=$('audit').disabled=reviewOutdated();
 stats();render();editorialControls();settingsPanel();
}
// Accept and Edit… on an unchanged line rerun the review, then act on the same finding in the fresh results.
function freshFinding(f){
 if(!textStale())return f;
 mapTextChanges();
 if(changedFindings.has(f)){toast('The text on this line changed. Re-run the review first.');return null}
 const key=findingKey(f);run();
 const fresh=result?.findings.find(x=>findingKey(x)===key);
 if(!fresh){toast('This finding no longer applies after your edit. The review was updated.');return null}
 activeKey=key;return fresh;
}
function lineList(lines){
 const sorted=[...lines].sort((a,b)=>a-b);if(!sorted.length)return '';
 return sorted.length>1&&sorted.at(-1)-sorted[0]===sorted.length-1?sorted[0]+'–'+sorted.at(-1):sorted.slice(0,3).join(', ')+(sorted.length>3?', and more':'');
}
function reviewStaleBar(){
 const text=textStale(),n=changedLines.size;
 $('reviewStale').hidden=!text&&!settingsStale;
 $('reviewStaleText').innerHTML=text?'<b>Text changed on '+(n>1?'lines ':'line ')+esc(lineList(changedLines))+'.</b> Findings on changed lines are marked. Others still apply.':settingsStale?'<b>Settings changed.</b> '+esc(settingsStale)+'. Re-run the review to update the findings.':'';
}
function nextStep(step){
 if(step==='coverage')goRoute('coverage');
 else if(step==='compare')setDocMode('compare');
 else if(step==='export')goRoute('export');
 else if(step==='ignored'){showIgnored=true;render()}
 else if(step==='clear')$('clearSearch').onclick();
}
$('findingFilters').onclick=e=>{
 const b=e.target.closest?.('button')||e.target,d=b.dataset||{};
 if(d.filter!==undefined){findingFilter.has(d.filter)?findingFilter.delete(d.filter):findingFilter.add(d.filter);render()}
 else if(d.ignored!==undefined){showIgnored=!showIgnored;render()}
};
$('whatChecked').onclick=()=>goRoute('coverage');
// Checks that need the writer's judgment stay in view while findings are open, and lead to Coverage.
function selfLink(){
 const n=result&&typeof selfCheckCount==='function'?selfCheckCount():0;
 $('selfLinkWrap').hidden=!n;$('selfLink').textContent=n?'Check '+n+' yourself':'';
 $('selfLink').title=n?n+(n===1?' check depends':' checks depend')+' on your judgment. Answer '+(n===1?'it':'them')+' in Coverage.':'';
}
$('selfLink').onclick=()=>goRoute('coverage',()=>{const card=$('selfCard');card.scrollIntoView?.({block:'start'});const h=card.querySelector?.('h2');if(h){h.tabIndex=-1;h.focus?.({preventScroll:true})}});
$('rerunFromReview').onclick=()=>whileReviewing(()=>{run();if(result)toast('Review updated.')});
// The review runs in one step, so the page can't repaint until it ends. For a long document, show "Reviewing…" first.
const LONG_DOCUMENT=100000;let reviewing=false;
function whileReviewing(work){
 if(reviewing)return;
 if(src.value.length<LONG_DOCUMENT){work();return}
 const button=$('run'),label=button.textContent,heading=$('heading').textContent;
 reviewing=true;button.textContent='Reviewing…';button.setAttribute?.('aria-disabled','true');$('heading').textContent='Reviewing…';
 setTimeout(()=>{try{work()}finally{reviewing=false;button.textContent=label;button.removeAttribute?.('aria-disabled');if($('heading').textContent==='Reviewing…')$('heading').textContent=heading}},50);
}
function staleWorkspace(){
 reviewDue(true);lastVisible=[];$('bulkAccept').disabled=true;$('bulkAccept').textContent='Accept all';$('findingFilters').innerHTML='';$('progressText').textContent='';$('progressBar').value=0;$('tabFindings').textContent='Results';
 if(docMode==='review')renderAnnotated();
 renderPreview();renderCompare();
}

// ---------- Accept all ----------
// Candidates are the visible, non-ignored findings with a known literal replacement, in list order.
let bulkItems=[],bulkSelected=new Set(),bulkLeft=[];
function bulkCandidates(list=lastVisible){const keys=ignoreKeys();return list.filter(f=>!ignoredFindings.has(keys.get(f))&&!changedFindings.has(f)&&quickReplacement(f)!==null)}
function openBulk(){
 if(textStale())run();
 if(!result)return;
 bulkItems=bulkCandidates();bulkSelected=new Set(bulkItems.map((_,i)=>i));
 const keys=ignoreKeys(),left=lastVisible.filter(f=>!ignoredFindings.has(keys.get(f))&&quickReplacement(f)===null),place=f=>'Ln '+f.line+' · '+esc((db.rules[f.id]||{title:f.id}).title)+' · '+sourceOf(f);
 $('bulkList').innerHTML=bulkItems.map((f,i)=>'<label class=bulk-row><input type=checkbox data-bulk="'+i+'" checked><span class="dot '+sevClass(f.severity)+'"></span><span class=bulk-swap>'+swapHtml(f,quickReplacement(f))+'</span><small>'+place(f)+'</small></label>').join('');
 // Findings that Accept all leaves out, collapsed. Each one opens in the findings list.
 bulkLeft=left;$('bulkLeft').hidden=!left.length;$('bulkLeft').open=false;$('bulkLeftSummary').textContent=left.length+(left.length===1?' finding':' findings')+' not included';
 $('bulkLeftList').innerHTML=left.map((f,i)=>'<button class=bulk-row data-left="'+i+'"><span class="dot '+sevClass(f.severity)+'" role=img aria-label="'+esc(f.severity)+'"></span><span class=bulk-swap>'+esc(f.before.trim()||(db.rules[f.id]||{title:f.id}).title)+'</span><small>'+place(f)+'</small></button>').join('');
 $('bulkList').dataset.excluded=left.length;bulkSummary();
 $('bulkDialog').showModal?.();
}
function bulkSummary(){
 const n=bulkSelected.size,excluded=Number($('bulkList').dataset.excluded||0);
 $('bulkSummary').textContent=n+' of '+bulkItems.length+' suggested changes selected from the current list.'+(excluded?' '+excluded+' finding'+(excluded===1?' needs':'s need')+' your judgment and '+(excluded===1?'is':'are')+' not included.':'')+' Ignored findings are not included.';
 $('bulkApply').disabled=!n;$('bulkApply').textContent='Apply '+n+' change'+(n===1?'':'s');
}
function setBulkAll(on){
 bulkSelected=new Set(on?bulkItems.map((_,i)=>i):[]);
 for(const box of document.querySelectorAll?.('#bulkList input[data-bulk]')||[])box.checked=on;
 bulkSummary();
}
$('bulkAccept').onclick=openBulk;
$('bulkList').onchange=e=>{const i=Number(e.target.dataset?.bulk);if(Number.isNaN(i))return;e.target.checked?bulkSelected.add(i):bulkSelected.delete(i);bulkSummary()};
$('bulkLeftList').onclick=e=>{
 const f=bulkLeft[Number((e.target.closest?.('[data-left]')||e.target).dataset?.left)];if(!f)return;
 $('bulkDialog').close?.();bulkItems=[];bulkSelected=new Set();selectFinding(f,{scrollDocument:true});focusFindings();
};
$('bulkSelectAll').onclick=()=>setBulkAll(true);
$('bulkSelectNone').onclick=()=>setBulkAll(false);
$('bulkCancel').onclick=()=>$('bulkDialog').close?.();
$('bulkApply').onclick=()=>{
 const chosen=bulkItems.filter((_,i)=>bulkSelected.has(i));$('bulkDialog').close?.();
 if(!chosen.length)return;
 try{acceptAll(chosen)}catch(e){writerNotice(e.message)}
 bulkItems=[];bulkSelected=new Set();
};

// ---------- Annotated document ----------
function lineStarts(text=src.value){const starts=[0];for(let i=0;i<text.length;i++)if(text[i]==='\n')starts.push(i+1);return starts}
function approvedSpans(){
 // Highlight approved insertions while the review copy still matches the approval chain.
 const last=changeHistory.at(-1);if(!last||src.value!==last.afterSource)return [];
 let spans=[];
 changeHistory.forEach((h,n)=>{
  if(n&&h.beforeSource!==changeHistory[n-1].afterSource)spans=[];
  const e=h.event,delta=e.after.length-(e.end-e.start);
  spans=spans.flatMap(s=>s.end<=e.start?[s]:s.start>=e.end?[{...s,start:s.start+delta,end:s.end+delta}]:[]);
  if(e.after.length)spans.push({start:e.start,end:e.start+e.after.length,before:e.before});
 });
 return spans;
}
function renderAnnotated(){
 if(docMode!=='review')return;
 const lines=src.value.split('\n'),starts=lineStarts(),keys=ignoreKeys(),byLine=new Map(),spans=approvedSpans();
 (result?.findings||[]).forEach((f,n)=>{
  const line=(lines[f.line-1]??'').replace(/\r$/,''),s=f.column-1;
  if(!f.before||line.slice(s,s+f.before.length)!==f.before)return;
  if(!byLine.has(f.line))byLine.set(f.line,[]);
  byLine.get(f.line).push({s,e:s+f.before.length,f,n,ignored:ignoredFindings.has(keys.get(f))});
 });
 const skipped=new Map((result?.skips||[]).map(x=>[x.line,x.reason]));
 $('annotated').innerHTML=lines.map((raw,i)=>{
  const no=i+1,line=raw.replace(/\r$/,''),marks=byLine.get(no)||[],start=starts[i];
  const inserted=spans.filter(x=>x.start<start+line.length&&x.end>start).map(x=>({s:Math.max(0,x.start-start),e:Math.min(line.length,x.end-start),before:x.before}));
  let body='';
  if(!marks.length&&!inserted.length)body=esc(line);
  else{
   const owner=new Array(line.length).fill(null),ins=new Array(line.length).fill(null);
   marks.slice().sort((x,y)=>(y.e-y.s)-(x.e-x.s)).forEach(m=>{for(let c=m.s;c<m.e;c++)owner[c]=m});
   inserted.forEach(x=>{for(let c=x.s;c<x.e;c++)ins[c]=x});
   for(let c=0;c<line.length;){
    let e=c+1;while(e<line.length&&owner[e]===owner[c]&&ins[e]===ins[c])e++;
    let chunk=esc(line.slice(c,e));const m=owner[c],x=ins[c];
    if(x)chunk='<ins title="Approved change. Previous text: '+esc(x.before||'[none]')+'">'+chunk+'</ins>';
    if(m)chunk='<mark data-f="'+m.n+'" class="'+sevClass(m.f.severity)+(m.ignored?' is-ignored':'')+(findingKey(m.f)===activeKey?' is-active':'')+'" title="'+esc((db.rules[m.f.id]||{title:m.f.id}).title+': '+m.f.change)+'">'+chunk+'</mark>';
    body+=chunk;c=e;
   }
  }
  const skip=skipped.get(no);
  return '<div class="ln'+(marks.some(m=>!m.ignored)?' has-findings':'')+(skip?' is-skipped':'')+(changedLines.has(no)?' is-changed':'')+'" data-line="'+no+'"'+(skip?' title="Not reviewed: '+esc(skip)+'"':'')+'><span class=ln-no aria-hidden=true>'+no+'</span><span class=ln-text>'+body+'</span></div>';
 }).join('');
}
$('annotated').onclick=$('preview').onclick=e=>{
 const mark=e.target.closest?.('mark[data-f]');if(!mark||globalThis.getSelection?.()?.isCollapsed===false)return;
 const f=result?.findings[Number(mark.dataset.f)];if(!f)return;
 if(!lastVisible.includes(f)){setFindingFilter();$('findingSearch').value='';if(isIgnored(f))showIgnored=true;activeKey=findingKey(f);render()}
 showPane('findings');selectFinding(f);
};
function showRelated(lineNumbers){
 // Related lines are shown in the line-numbered review, so Preview turns off.
 if(docMode==='compare'||previewOn){previewOn=false;setDocMode('review')}
 if(docMode!=='review')return;
 for(const el of document.querySelectorAll?.('#annotated .is-related')||[])el.classList.remove('is-related');
 const from=Math.min(...lineNumbers),to=Math.max(...lineNumbers);
 for(let n=from;n<=to;n++)document.querySelector?.('#annotated [data-line="'+n+'"]')?.classList.add('is-related');
 document.querySelector?.('#annotated [data-line="'+from+'"]')?.scrollIntoView?.({block:'center',behavior:'smooth'});
 showPane('document');
}
function annotatedSelection(){
 // Map a selection in the annotated view to review-copy offsets. Line text is rendered verbatim.
 const sel=globalThis.getSelection?.();if(!sel||sel.isCollapsed||!sel.rangeCount)return null;
 const range=sel.getRangeAt(0),starts=lineStarts(),lines=src.value.split('\n');
 const point=(node,offset)=>{
  const el=node.nodeType===1?node:node.parentElement,row=el?.closest?.('#annotated .ln');if(!row)return null;
  const no=Number(row.dataset.line),text=row.querySelector('.ln-text'),length=(lines[no-1]||'').replace(/\r$/,'').length;let column;
  if(text.contains(node)){const before=document.createRange();before.selectNodeContents(text);before.setEnd(node,offset);column=before.toString().length}
  else column=row.querySelector('.ln-no').contains(node)||offset===0?0:length;
  return starts[no-1]+Math.min(column,length);
 };
 const a=point(range.startContainer,range.startOffset),b=point(range.endContainer,range.endOffset);
 return a===null||b===null||a===b?null:{start:Math.min(a,b),end:Math.max(a,b)};
}

// ---------- Change editor, notices, and shortcuts ----------
// A change for a finding opens inside that finding's card; a selected-passage rewrite opens above the list.
let editorFindingKey='';
// The change editor can sit inside a finding card. Every write to the findings list goes through setCards, which first
// moves the editor back above the list; replacing the list with the editor inside would delete it from the page.
let cardsHadFocus=false;
function setCards(html){if($('cards').contains?.(document.activeElement))cardsHadFocus=true;parkChangeEditor();$('cards').innerHTML=html}
function parkChangeEditor(){
 const ed=$('changeEditor');if(!ed?.closest?.('#cards'))return;
 ed.closest('.finding')?.classList?.remove('has-editor');$('findingsPanel').insertBefore?.(ed,$('findingsPanel').querySelector('.findings-head'));
}
function placeChangeEditor(){
 const ed=$('changeEditor');if(ed.hidden||!editorFindingKey||editorFindingKey!==activeKey)return;
 const detail=document.querySelector?.('#cards .finding.is-active .finding-detail');if(!detail)return;
 detail.closest('.finding').classList.add('has-editor');detail.appendChild(ed);
}
function showChangeEditor(){
 parkChangeEditor();$('changeEditor').hidden=false;if(currentRoute!=='review')goRoute('review');showPane('findings');placeChangeEditor();
 // Keep Approve and apply in view: the editor's action row is sticky inside the findings list.
 ($('changeEditor').querySelector?.('.tools')||$('changeEditor')).scrollIntoView?.({block:'nearest'});
}
// Keyboard focus follows the selected finding, so Tab reaches its own buttons and screen readers announce it.
function focusFindings(){(document.querySelector?.('#cards .finding.is-active')||$('cards')).focus?.({preventScroll:true})}
// Redrawing the list removes the focused card. If the list had focus, move it to the finding that is selected now.
function restoreCardFocus(){
 const lost=cardsHadFocus&&(!document.activeElement||document.activeElement===document.body);
 cardsHadFocus=false;if(lost)focusFindings();
}
// ---------- Unexported changes ----------
// The browser asks before the page closes or reloads when the text differs from the text that was last opened, pasted,
// exported, or copied. Reports and settings don't count, because they don't hold the review copy.
let keptText='',pastingAll=false;
function keepText(text=src.value){keptText=text}
const hasUnexported=()=>!!src.value.trim()&&src.value!==keptText;
// Text pasted over the whole document still exists where it came from, so it counts as kept until it changes.
src.onpaste=()=>{pastingAll=src.selectionStart===0&&src.selectionEnd===src.value.length};
src.oninput=()=>{textEdited();if(pastingAll)keepText();pastingAll=false};
globalThis.addEventListener?.('beforeunload',e=>{if(!hasUnexported()&&!composeDirty()&&api.source===api.start)return;e.preventDefault();e.returnValue=true});
// ---------- Copy, paste, and clear the review copy ----------
// Copy exports the current review copy, including approved changes. Paste and Clear replace it, so they use the same confirmation as opening a file.
function selectSource(){const pane=$('markdownPane'),was=[src.hidden,pane.hidden];src.hidden=pane.hidden=false;src.focus?.();src.select?.();return was}
async function copyDocument(){
 const text=src.value;if(!text){toast('There is no text to copy.');return false}
 let copied=false;
 try{await navigator.clipboard.writeText(text);copied=true}
 catch{const was=selectSource();try{copied=!!document.execCommand?.('copy')}catch{}[src.hidden,$('markdownPane').hidden]=was;if(!copied){editorTab='write';setDocMode('edit');selectSource()}}
 if(copied)keepText(text);
 const applied=changeEvents.filter(e=>e.status==='Applied').length,words=text.trim()?text.trim().split(/\s+/).length:0;
 toast(copied?'Copied '+words+' words'+(applied?' with '+applied+' approved change'+(applied===1?'':'s'):'')+'.':'Your browser blocked copying. The text is selected. Press ⌘C or Ctrl+C.');
 return copied;
}
async function pasteDocument(){
 let text=null;
 try{text=await navigator.clipboard.readText()}catch{}
 if(typeof text!=='string'){editorTab='write';setDocMode('edit');selectSource();toast('Your browser blocked clipboard access. The text is selected. Press ⌘V or Ctrl+V to replace it.');return false}
 text=text.replace(/\r\n?/g,'\n');
 if(!text.trim()){toast('The clipboard has no text to paste.');return false}
 if(!replaceText(text))return false;
 toast('Pasted and reviewed '+text.trim().split(/\s+/).length+' words.');return true;
}
// Empty document: Edit mode with the text box ready, and a start panel in place of the findings.
// The sample keeps its name through approved changes and edits, until none of its lines of 20 or more characters remain.
const sampleLines=new Set(example.split('\n').filter(l=>l.trim().length>=20));
const fromSample=()=>docOrigin==='sample'&&src.value.split('\n').some(l=>sampleLines.has(l));
const docLabel=()=>!src.value?'No document':fromSample()?'Sample document':'Pasted text';
function showEmptyDocument(){
 setDocMode('edit');
 setCards('<div class=start-empty><h3>Start a review</h3><p>Paste or type your content in the document, then click <b>Review content</b>. To see the formatted page while you write Markdown, use the live preview.</p>'+
  '<p class=start-actions><button data-start=write>Write with live preview</button></p><p>You can also:</p>'+
  '<p class=start-actions><button data-start=open>Open file…</button><button data-start=paste>Paste text</button><button class=quiet data-start=sample>Load sample document</button></p>'+
  '<p class=muted>Word, Markdown, MDX, and text files are supported. OpenAPI files open on the API files page. Reviews run in your browser.</p>'+
  // Offered once. Not now, or finishing the tour, hides it; Help and the shortcuts list can still start the tour.
  (tourSeen?'':'<div class=tour-offer><p><b>New to Doc Style Lens?</b> Take a two-minute tour of the main features. You can take it again from Help.</p>'+
  '<p class=start-actions><button class=primary data-start=tour>Take the tour</button><button class=quiet data-start=notour>Not now</button></p></div>')+'</div>');
 $('notice').textContent='No content to review.';$('heading').textContent='Findings';
 // The findings list sets its own click handler when it renders, so the start panel sets one too.
 $('cards').onclick=e=>{const t=e.target.closest?.('[data-start]')||e.target,kind=t.dataset?.start;if(kind)return startAction(kind)};
}
function startAction(kind){
 if(kind==='write'){showPane('document');setPreview(true,'write');focusSource();return}
 if(kind==='open')return $('openFile').onclick();
 if(kind==='paste')return pasteDocument();
 if(kind==='sample')return replaceText(example);
 if(kind==='tour')return startTour();
 if(kind==='notour'){tourSeen=true;saveSettings();showEmptyDocument();$('cards').focus?.();return true}
}
function clearDocument(){
 if(!src.value&&!imported)return false;
 if((changeEvents.length||src.value!==example&&src.value.trim())&&!confirm('Clear the review copy? Its approved changes and comparison with the original are cleared. Copy or export the text first if you need it.'))return false;
 wordSession=null;changeHistory=[];changeEvents=[];changeSequence=0;clearIgnored();
 src.value='';keepText();comparison=null;imported=null;filename='';docOrigin='';sourceKey='';showDocument();reset();showEmptyDocument();
 focusSource();toast('Cleared. Paste or type content, or open a file.');return true;
}
$('docCopy').onclick=()=>copyDocument();
$('docPaste').onclick=()=>{closePopovers();return pasteDocument()};
$('docClear').onclick=()=>{closePopovers();return clearDocument()};
// ---------- Top bar menus and review state ----------
// Review content is the primary action only when the findings are out of date; otherwise it is a quiet secondary button.
// An empty document has nothing to review, so the button stays quiet until there is text.
function reviewDue(due){const b=$('run');due=due&&!!src.value.trim();if(b){b.className=due?'primary':'';b.dataset.due=String(due)}}
function settingsSummary(){
 const audience=$('audience').value==='general'?'General':'Technical',cloud=productLabel();
 const text=[guideNames(),usesGuide('Microsoft')?audience:'',cloud].filter(Boolean).join(' · ');
 // The button names the style guides, and then only the choices that differ from the starting settings. Its tooltip lists them all.
 $('settingsSummary').textContent=[guideNames(),usesGuide('Microsoft')&&audience==='General'?'General audience':'',cloud==='All products'?'':cloud].filter(Boolean).join(' · ');$('settingsButton').title='Review settings: '+text;return text;
}
const popovers=[['settingsButton','settingsPanel'],['openMenuButton','openMenu'],['exportShortcut','exportMenu'],['moreMenuButton','moreMenu'],['libDownload','libDownloadMenu'],['headingButton','headingMenu']];
function openPopover(){return popovers.find(([,panel])=>$(panel).hidden===false)}
function closePopovers(focusButton=false){
 for(const [button,panel] of popovers)if($(panel).hidden===false){$(panel).hidden=true;$(button).setAttribute?.('aria-expanded','false');if(focusButton)$(button).focus?.()}
}
function togglePopover(button,panel){
 const opening=$(panel).hidden!==false;closePopovers();
 if(opening){$(panel).hidden=false;$(button).setAttribute?.('aria-expanded','true');$(panel).querySelector?.('fieldset:not([hidden]) input:checked,button:not([hidden])')?.focus?.()}
}
for(const [button,panel] of popovers)$(button).onclick=e=>{e?.stopPropagation?.();togglePopover(button,panel)};
document.addEventListener?.('click',e=>{if(openPopover()&&!e.target?.closest?.('.menu-wrap'))closePopovers()});
$('settingsLink').onclick=$('settingsApi').onclick=()=>closePopovers();
// Opens Settings at the list of product names, ready for typing.
$('vendorOwnLink').onclick=e=>{e?.preventDefault?.();closePopovers();goRoute('settings');setTimeout(()=>{$('productCard').scrollIntoView?.({block:'start'});$('productName').focus?.({preventScroll:true})},0)};
// Done closes the panel. When a change made the findings out of date, the same button reviews again.
$('settingsDone').onclick=()=>{const again=result&&settingsStale;closePopovers(true);if(again)$('rerunReview').onclick()};
// Arrow keys move through the items of each document menu; choosing an item closes its menu.
for(const id of ['openMenu','exportMenu','moreMenu','libDownloadMenu','headingMenu']){
 $(id).onkeydown=e=>{
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;e.preventDefault?.();
  const items=[...($(id).querySelectorAll?.('button:not([hidden])')||[])],at=items.indexOf(document.activeElement);
  items[(at+(e.key==='ArrowDown'?1:-1)+items.length)%items.length]?.focus?.();
 };
}
for(const id of ['openMenu','moreMenu','libDownloadMenu'])$(id).addEventListener?.('click',e=>{if(e.target.closest?.('[role=menuitem]'))closePopovers()});
let toastTimer=null;
function toast(message,undoable=false){
 $('toastMessage').textContent=message;$('toastUndo').hidden=!undoable;$('toast').hidden=false;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$('toast').hidden=true},undoable?7000:4000);toastTimer?.unref?.();
}
function writerNotice(message){$('writerMessage').textContent=message;toast(message)}
$('toastUndo').onclick=()=>{$('toast').hidden=true;undoLast()};
$('showShortcuts').onclick=()=>$('shortcutHelp').showModal?.();
$('closeShortcuts').onclick=()=>$('shortcutHelp').close?.();
function workspaceKey(e){
 const target=e.target||{},tag=target.tagName||'',typing=/^(INPUT|TEXTAREA|SELECT)$/.test(tag)||target.isContentEditable;
 // The tour is modal: its dialog handles its own keys, and page shortcuts wait until it closes.
 if(tourActive()){if((e.metaKey||e.ctrlKey)&&/^[sz]$/i.test(e.key))e.preventDefault?.();return}
 if(e.key==='Escape'&&openPopover()){e.preventDefault?.();closePopovers(true);return}
 if(e.key==='Escape'&&$('comparePopover').hidden===false){e.preventDefault?.();closeComparePopover(true);return}
 // Escape in a search box clears the text and its results together. Browsers differ: Chrome clears only the text, and Safari clears nothing.
 if(e.key==='Escape'){if(target.type==='search'&&target.value){e.preventDefault?.();target.value='';target.oninput?.()}if(typing)target.blur?.();return}
 if((e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='s'){e.preventDefault?.();closePopovers();if(currentRoute==='create')composeExport();else if(currentRoute==='api')$('apiExportFile').onclick();else mainExport();return}
 if(typing)return;
 if(currentRoute==='create')return;
 if(currentRoute==='api'){apiKey(e);return}
 if((e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='z'){e.preventDefault?.();undoLast();return}
 if(currentRoute==='rules'&&e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!openPopover()){e.preventDefault?.();if(libTab!=='rules'){libTab='rules';rulesPanel()}$('libSearch').focus?.();return}
 if(e.metaKey||e.ctrlKey||e.altKey||currentRoute!=='review'||openPopover()||$('shortcutHelp').open||$('bulkDialog').open)return;
 const key=e.key.length===1?e.key.toLowerCase():e.key,f=activeFinding();
 // The keys that act on findings do nothing while the Structure tab hides the list.
 if(resultTab==='structure'&&['j','k','a','i','Enter'].includes(key))return;
 if(key==='j'||key==='k'){e.preventDefault?.();moveFinding(key==='j'?1:-1)}
 else if(e.key==='A'&&!$('bulkAccept').disabled){e.preventDefault?.();openBulk()}
 else if((key==='a'||key==='i')&&!f){e.preventDefault?.();moveFinding(1)}
 else if(key==='a'&&f&&!isIgnored(f)){e.preventDefault?.();acceptFinding(f)}
 else if(key==='i'&&f){e.preventDefault?.();isIgnored(f)?restoreFindings([f]):ignoreFindings([f])}
 else if(key==='Enter'&&f&&!/^(BUTTON|A|SUMMARY)$/.test(tag)){e.preventDefault?.();proposeFinding(f)}
 else if(key==='/'){e.preventDefault?.();showPane('findings');$('findingSearch').focus?.()}
 else if(key==='?'){e.preventDefault?.();$('shortcutHelp').showModal?.()}
 else if(key==='e'){e.preventDefault?.();$(docMode==='review'?'modeEdit':'modeReview').onclick()}
 else if(key==='p'){e.preventDefault?.();setPreview(!previewOn)}
 else if(key==='c'){e.preventDefault?.();$(docMode==='compare'?'modeReview':'modeCompare').onclick()}
 else if(key==='n'&&docMode==='compare'){e.preventDefault?.();moveChange(e.shiftKey?-1:1)}
}
$('findingSearch').oninput=render;
$('clearSearch').onclick=()=>{$('findingSearch').value='';findingFilter=new Set();render();$('findingSearch').focus?.()};
