// ---------- On-screen tour ----------
// Eight short steps that point out the main parts of the Review view. The tour is offered once, in the start panel of
// an empty document, and can be replayed from Help or the keyboard shortcuts list. It never starts by itself.
// When the document is empty, the tour loads the sample so that it can point at real findings, and it clears the sample
// again at the end. A document with content is never replaced: the tour shows it as it is and restores the view
// (route, mode, preview, pane, and selected finding) when it ends. The tour is a modal dialog, so the page can't be
// changed while it runs. Whether the tour was seen is remembered with the other settings (device-ui.js).
const TOUR_STEPS=[
 {title:'Find your way around',target:()=>['.rail'],
  text:'Use these icons to switch views. <b>Review</b> checks a document, <b>Create</b> is for writing a new draft, and <b>Export</b> saves your files and reports. <b>AI</b>, <b>Coverage</b>, <b>Rules</b>, <b>Quiz</b>, <b>Settings</b>, and <b>Help</b> are here too. Switching views doesn’t change your review.'},
 {title:'Bring in your content',target:()=>['.doc-tools','#run'],prepare:()=>showPane('document'),
  text:'Click <b>Open</b> to open a Word, Markdown, MDX, or text file, paste text, or load the sample. You can also type in the document. Then click <b>Review content</b>. Doc Style Lens works on a copy; your original file is never changed.'},
 {title:'Choose what to check',target:()=>['#settingsButton','.privacy-badge'],
  text:'The starting settings suit most documents. To choose another style guide or audience, click <b>Review settings</b>. <b>Private</b> means that reviews run in your browser. Your documents aren’t sent to any service.'},
 {title:'Read the findings',target:()=>tourFindings()?['#documentPaper mark[data-f]']:['#documentPaper'],prepare:()=>{showPane('document');if(tourFindings()&&docMode!=='review')setDocMode('review')},
  text:()=>tourFindings()?'Each underline is a finding, and its style shows the severity. Click an underline, or a finding in the list, to see what to change and why. Use the filter chips and search to narrow the list.':'After you click <b>Review content</b>, each finding is underlined here, and its style shows the severity. Click an underline, or a finding in the list, to see what to change and why.'},
 {title:'Fix or skip a finding',target:()=>tourFindings()?['#cards article.is-active']:['#findingsPanel'],prepare:()=>{showPane('findings');if(tourFindings()){selectFinding(lastVisible[0]||result.findings[0]);render()}},
  text:'<b>Accept</b> applies a suggested replacement. <b>Edit…</b> and <b>Write a fix…</b> let you preview your own wording before you click <b>Approve and apply</b>. <b>Ignore</b> hides the finding for this session. <b>Accept all</b> applies every suggested replacement in the list.'},
 {title:'Edit and compare',target:()=>['.doc-head .segmented','#previewToggle'],prepare:()=>showPane('document'),
  text:'Click <b>Edit</b> to type in the document, or <b>Compare</b> to see every change against the original text and undo any one of them. Turn on <b>Preview</b> to see the formatted document.'},
 {title:'Save your work',target:()=>['#exportShortcut'],
  text:'Export before you close the page: press Ctrl+S (Command+S on a Mac). A Word file exports as a copy with tracked changes and comments. Find CSV and JSON reports in the <b>Export</b> view.'},
 {title:'You’re ready',target:()=>[],
  text:()=>'That’s the basics. Press <b>?</b> in the Review view for keyboard shortcuts, or open <b>Help</b> for step-by-step guides. You can take this tour again from Help.'+(tourState?.sample?' The sample document closes when you finish.':' Your document is just as you left it.')}
];
// Show me: a guide link that opens the Review view and highlights one control with the tour's ring and a one-step card.
// It changes nothing, isn't counted as taking the tour, and returns to the same place in Help.
const SHOW_ME={
 settings:{title:'Review settings',target:()=>['#settingsButton'],text:'Click <b>Review settings</b> to choose the style guides, audience, and product-specific terms.'},
 open:{title:'Open',target:()=>['#openMenuButton'],prepare:()=>showPane('document'),text:'Click <b>Open</b> to open a Word, Markdown, MDX, or text file, paste text, or load the sample document.'},
 review:{title:'Review content',target:()=>['#run'],prepare:()=>showPane('document'),text:'Click <b>Review content</b> to check the current text.'},
 export:{title:'Export',target:()=>['#exportShortcut'],prepare:()=>showPane('document'),text:'Click <b>Export</b> to save the review copy or a Word copy, or to copy the text. CSV and JSON reports are in the <b>Export</b> view.'},
 compare:{title:'Review, Edit, and Compare',target:()=>['.doc-head .segmented'],prepare:()=>showPane('document'),text:'Click <b>Review</b> to read the findings, <b>Edit</b> to type in the document, or <b>Compare</b> to see every change against the original text.'},
 structure:{title:'Structure',target:()=>['#resultStructure'],prepare:()=>showPane('findings'),text:'Click <b>Structure</b> to see which sections the topic has and which ones it may need.'},
 preview:{title:'Preview',target:()=>['#previewToggle'],prepare:()=>showPane('document'),text:'Turn on <b>Preview</b> to see the formatted document.'}
};
// View tours: a few steps for each of the other views, started from the picker that the Tour button at the bottom of
// each view opens, or from View tours on Help home.
// Views that explain a review (AI and Coverage) use the sample for an empty document, as the main tour does, and
// clear it at the end. With a document that hasn't been reviewed, they say so in one step instead. Targets can be
// selectors or elements; a step whose targets aren't visible shows its card in the middle of the window.
const tourCardOf=sel=>document.querySelector?.(sel)?.closest?.('.view-card')||sel;
const VIEW_TOURS={
 api:{name:'API files',steps:[
  {title:'Open an API file',target:()=>['.api-actions'],
   text:'Click <b>Open file</b> to open an OpenAPI file (YAML or JSON), or <b>Load sample</b> to see how the page works. Versions 2.0, 3.0, 3.1, and 3.2 are supported. The file stays in this browser.'},
  {title:'Choose a component',target:()=>['.api-side'],prepare:()=>apiPane('parts'),
   text:'After the review, every part of the file is listed here with its number of findings: servers, tags, operations, schemas, and the other components. Select one to see only its findings.'},
  {title:'Read and edit the file',target:()=>['.api-main'],prepare:()=>apiPane('file'),
   text:'<b>Review</b> marks each finding in the file. <b>Edit</b> lets you type. <b>Check the writing</b> also reviews titles, summaries, and descriptions with your style guides.'},
  {title:'Work through the findings',target:()=>['.api-findings'],prepare:()=>apiPane('findings'),
   text:'Select a finding to see what to do. If a field is missing, the finding shows the lines to add, and one click adds them. <b>Edit here</b> opens the editor at the right place. <b>Checks</b> lists every check and its result.'}]},
 create:{name:'Create',steps:[
  {title:'Start or open a draft',target:()=>['.compose-actions'],
   text:'These icons are, in order, <b>New draft</b>, <b>Open Markdown…</b>, <b>Copy Markdown</b>, and <b>Export Markdown</b>. Point to an icon to see its name. Start a draft or open a Markdown, MDX, or text file, and copy or export it to save your work. The draft isn’t saved in the browser, so export it before you close the page.'},
  {title:'Format as you write',target:()=>['#composeToolbar'],
   text:'Add headings, bold, italic, code, lists, quotes, links, and tables. The toolbar acts on the editor that you used last. <b>Undo</b> and <b>Redo</b> work across both editors.'},
  {title:'Markdown and rich text',target:()=>['.compose-tabs','#composePanes'],
   text:'Type in either editor, and the other one follows. Blocks such as front matter, HTML, and MDX are labeled <b>Edit in Markdown</b>. The draft stays here when you switch views.'},
  {title:'Review the draft',target:()=>['#composeReview'],
   text:'Click <b>Review draft</b> to send a copy of the draft to <b>Review</b> and check it. Corrections that you approve there don’t change this draft.'}]},
 export:{name:'Export',steps:[
  {title:'Save the main copy',target:()=>['.export-stack'],
   text:'Save the review copy, with every approved change and your typing. For a Word file, export a Word copy instead: your changes become tracked changes, and open findings become comments. Your original file is never changed.'},
  {title:'Export reports',target:()=>['.export-reports'],
   text:'<b>Export CSV</b> saves one row per finding for a spreadsheet. <b>Export JSON</b> saves every finding, rule result, and setting in the same format as the command-line tool.'},
  {title:'Choose what reports include',target:()=>['.report-ignored'],
   text:'Ignored findings are left out of reports. Select <b>Include ignored findings</b> to add them.'}]},
 ai:{name:'AI',review:true,steps:[
  {title:'Choose a section',target:()=>['#aiSections','.ai-steps'],
   text:'Choose the section to ask about. The steps are always the same: check what will be sent, copy the request, and paste the reply. Doc Style Lens never connects to an AI service.'},
  {title:'Choose a focus',target:()=>['#aiFocusChips'],
   text:'Ask for the suggested checks, or focus on clarity, procedures, lists and tables, headings, or <b>One rule…</b>.'},
  {title:'Check what will be sent',target:()=>['#aiPreview','.ai-side'],
   text:'Read the section as the AI will see it. UI labels, code, links, and protected names are sent as placeholders, and possible secrets are hidden by default. Read the text yourself, too: the check can’t find every sensitive fact.'},
  {title:'Copy the request',target:()=>['#copy'],
   text:'Click <b>Copy request</b>, and paste it into an AI chat that your organization approves.'},
  {title:'Paste the reply',target:()=>[tourCardOf('#merge')],
   text:'Paste the whole reply, and click <b>Add suggestions</b>. Each suggestion becomes a finding that you preview and approve. None is accepted in one click.'}]},
 coverage:{name:'Coverage',review:true,steps:[
  {title:'What the review covered',target:()=>['#summary'],
   text:'The summary counts the rules that were checked, the rules that found issues, and the rules that weren’t checked, with the reason. A clean review doesn’t certify that the document follows the style guide.'},
  {title:'Check these yourself',target:()=>['#selfCard > h2','#selfCard > p.muted','#layoutInputs'],
   text:'No pattern can confirm these, because they depend on meaning, the published page, or how the product behaves. Only the items that apply to this document are listed.'},
  {title:'Every rule and its result',target:()=>['#rulesCard .cov-head','#ruleChips','#ruleSearch'],
   text:'<b>Rules</b> lists every rule with its result and a link to the guidance. Filter or search the list, and click <b>Export rule status</b> to save it.'},
  {title:'Context checks and skipped content',target:()=>['#contextCard','#skippedCard'],
   text:'Context checks compare related lines, such as an introduction and its heading. <b>Not reviewed</b> lists content that was skipped, such as code.'}]},
 rules:{name:'Rules',steps:[
  {title:'Rules, guides, and names',target:()=>['.lib-tabs'],
   text:'Use the tabs for the rules, the style guides, a comparison of guides, the product names, and other checks.'},
  {title:'Browse by guide and topic',target:()=>['.lib-side'],
   text:'Show the rules from the Microsoft guide, the Google guide, OpenAPI, or your team conventions, and choose a topic to narrow the list.'},
  {title:'Search and filter',target:()=>['.lib-tools'],
   text:'Search by title, ID, guidance, or example, or use the filter chips, such as severity, fix type, or <b>In this document</b>. Press <kbd>/</kbd> to search.'},
  {title:'Read a rule',target:()=>['#libRows'],
   text:'Select a rule to see its guidance, a flagged and a correct example, when it doesn’t apply, and what the check can miss. <b>Guidance ↗</b> opens the published guide.'},
  {title:'Download the catalog',target:()=>['#libDownload'],
   text:'<b>Download rule catalog</b> saves every rule as CSV or JSON.'}]},
 quiz:{name:'Quiz',steps:[
  {title:'Choose a level and a topic',target:()=>['#quizTopics'],
   text:'Select <b>Beginner</b> or <b>Advanced</b>, and then start a <b>quick check</b> of ten questions about general practices, the Microsoft guide, the Google guide, or OpenAPI. After each answer, you see the reason and a link to the rule. Questions that you haven’t answered yet come first.'},
  {title:'Learn from your document',target:()=>['#quizDocumentCard'],
   text:'After a review, answer questions about your own sentences. They’re made from the findings, and they’re never saved.'},
  {title:'Practice your mistakes',target:()=>['#quizMistakesCard'],
   text:'Questions that you miss wait here. Each one leaves the list when you answer it correctly.'},
  {title:'Your progress',target:()=>['.quiz-note'],
   text:'Your progress stays in this browser, and nobody else sees it. <b>Reset progress</b> appears here after your first answer. To keep nothing, turn off <b>Remember settings on this device</b> in <b>Settings</b>.'}]},
 settings:{name:'Settings',steps:[
  {title:'Review settings',target:()=>['.set-guides'],
   text:'Choose one or more style guides, the audience, and the product-specific terms. These are the same choices as <b>Review settings</b> in the top bar. Changing a setting marks the review out of date.'},
  {title:'Your product names',target:()=>['#productCard'],
   text:'Add your organization’s products and the forms to avoid, such as an old name. Every review finds the wrong forms and offers the correct name.'},
  {title:'Protected names',target:()=>[tourCardOf('#termInput')],
   text:'Add product names, UI labels, and other exact text that the review must never flag or change. Keep them for this session, or save them with a team profile.'},
  {title:'Team conventions',target:()=>['.set-convhead','#organization'],
   text:'Choose a team profile, and turn conventions on or off. Team conventions apply on top of every style guide: turning one off never changes a guide’s rule.'},
  {title:'Saved on this device',target:()=>['#deviceCard'],
   text:'<b>Remember settings on this device</b> keeps your settings and team profiles in this browser. Your documents and findings are never stored. Turn it off on a shared computer.'}]}
};
const tourNoReview=tour=>({title:'Review your document first',target:()=>[],
 text:'The '+tour.name+' view works with the last review, and this document hasn’t been reviewed. In the <b>Review</b> view, click <b>Review content</b>, and then take this tour again.'});
let tourStep=-1,tourState=null,tourFrame=0,tourSteps=TOUR_STEPS;
const tourActive=()=>tourStep>=0;
const tourFindings=()=>!!result?.findings?.length&&!reviewOutdated?.();
// Starts the main tour, or with a view name, that view's tour. Review's tour is the main tour.
function startTour(view){
 const tour=view===undefined||view==='review'?null:Object.hasOwn(VIEW_TOURS,view)&&VIEW_TOURS[view];
 if(tourActive()||tour===false)return false;
 closePopovers?.();closeTourMenu();$('shortcutHelp').close?.();
 tourState={...tourSnapshot(document.activeElement),view:tour?view:''};tourSteps=tour?tour.steps:TOUR_STEPS;
 // An empty document gets the sample, so the steps can point at real findings. Nothing else is ever replaced.
 if((!tour||tour.review)&&!src.value.trim()&&!changeEvents.length&&replaceText(example))tourState.sample=true;
 if(tour?.review&&!(result&&!reviewOutdated?.()))tourSteps=[tourNoReview(tour)];
 showRoute(tour?view:'review',false);
 tourStep=0;$('tourDialog').showModal?.();tourShow();
 $('tourNext').focus?.();
 return true;
}
const tourSnapshot=focus=>({hash:typeof location!=='undefined'?location.hash:'',route:currentRoute==='help'&&Help.current?'help/'+Help.current.slug:currentRoute,mode:docMode,preview:previewOn,editorTab,pane:$('viewReview').dataset.tab,active:activeKey,focus,sample:false,
 scroll:[$('workspace').scrollTop||0,globalThis.scrollY||0]});
function showMe(name,from){
 const step=Object.hasOwn(SHOW_ME,name)&&SHOW_ME[name];if(!step||tourActive())return false;
 closePopovers?.();closeTourMenu();
 tourState={...tourSnapshot(from||document.activeElement),show:true};tourSteps=[step];
 showRoute('review',false);
 tourStep=0;$('tourDialog').showModal?.();tourShow();
 $('tourNext').focus?.();
 return true;
}
function tourShow(){
 const step=tourSteps[tourStep];if(!step)return;
 step.prepare?.();
 const show=!!tourState?.show,view=VIEW_TOURS[tourState?.view]?.name,last=tourStep===tourSteps.length-1,text=typeof step.text==='function'?step.text():step.text;
 $('tourCount').textContent=show?'Show me':(view?view+' · ':'')+'Step '+(tourStep+1)+' of '+tourSteps.length;
 $('tourTitle').textContent=step.title;$('tourText').innerHTML=text;
 $('tourBack').disabled=tourStep===0;$('tourBack').hidden=show;$('tourNext').textContent=show?'Back to Help':last?'Done':'Next';$('tourHelp').hidden=show||!!view||!last;$('tourSkip').hidden=show||last;
 $('tourLive').textContent=show?'Showing '+step.title+'.':(view?view+' tour. ':'')+'Step '+(tourStep+1)+' of '+tourSteps.length+'. '+step.title+'.';
 const els=tourTargets(step);
 els[0]?.scrollIntoView?.({block:'nearest',inline:'nearest'});
 tourPlace(els);
}
// Draws the highlight around the step's controls and places the card beside them, inside the window.
function tourTargets(step){return (step?.target()||[]).map(s=>typeof s==='string'?document.querySelector?.(s):s).filter(Boolean)}
function tourPlace(els=tourTargets(tourSteps[tourStep])){
 const ring=$('tourRing'),card=$('tourCard');if(!ring?.style||!card?.style)return;
 const w=globalThis.innerWidth||1024,h=globalThis.innerHeight||768,gap=12,pad=6;
 const rects=els.map(e=>e.getBoundingClientRect?.()).filter(r=>r&&r.width>0&&r.height>0&&r.bottom>0&&r.top<h);
 if(!rects.length){
  ring.hidden=true;$('tourDialog').classList?.add('tour-center');
  card.style.left='';card.style.top='';return;
 }
 $('tourDialog').classList?.remove('tour-center');
 const box={left:Math.max(4,Math.min(...rects.map(r=>r.left))-pad),top:Math.max(4,Math.min(...rects.map(r=>r.top))-pad)};
 box.right=Math.min(w-4,Math.max(...rects.map(r=>r.right))+pad);box.bottom=Math.min(h-4,Math.max(...rects.map(r=>r.bottom))+pad);
 ring.hidden=false;Object.assign(ring.style,{left:box.left+'px',top:box.top+'px',width:(box.right-box.left)+'px',height:(box.bottom-box.top)+'px'});
 const c=card.getBoundingClientRect?.()||{width:360,height:200},cw=c.width,ch=c.height,clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
 let left,top;
 if(box.bottom+gap+ch<=h-8){top=box.bottom+gap;left=box.left}
 else if(box.top-gap-ch>=8){top=box.top-gap-ch;left=box.left}
 else if(box.right+gap+cw<=w-8){left=box.right+gap;top=box.top}
 else if(box.left-gap-cw>=8){left=box.left-gap-cw;top=box.top}
 else{left=(w-cw)/2;top=h-ch-16}
 card.style.left=clamp(left,8,w-cw-8)+'px';card.style.top=clamp(top,8,h-ch-8)+'px';
}
function tourGo(delta){
 const next=tourStep+delta;if(!tourActive()||next<0)return;
 if(next>=tourSteps.length){tourClose();return}
 tourStep=next;tourShow();
}
function tourClose(then){
 if(!tourActive())return;
 const state=tourState;tourStep=-1;tourState=null;tourSteps=TOUR_STEPS;
 $('tourDialog').close?.();$('tourRing').hidden=true;
 if(state.show){
  // Show me returns to the same place in Help, with focus back on its button.
  setDocMode(state.mode);if(previewOn!==state.preview)setPreview(state.preview,state.editorTab);showPane(state.pane||'document');
  if(typeof location!=='undefined'&&location.hash!==state.hash)location.hash=state.hash;
  showRoute(state.hash.slice(1)||state.route,false);
  $('workspace').scrollTop=state.scroll[0];globalThis.scrollTo?.(0,state.scroll[1]);
  state.focus?.focus?.({preventScroll:true});
  return;
 }
 if(!state.view){tourSeen=true;saveSettings()}
 if(state.sample&&src.value===example&&!changeEvents.length){clearDocument();$('toast').hidden=true}
 else{
  setDocMode(state.mode);if(previewOn!==state.preview)setPreview(state.preview,state.editorTab);showPane(state.pane||'document');
  if(result&&activeKey!==state.active){activeKey=state.active;render()}
 }
 if(then==='help'){goRoute('help');return}
 if(typeof location!=='undefined'&&location.hash!==state.hash)location.hash=state.hash;
 else showRoute(state.hash.slice(1)||state.route,false);
 if(state.view){state.focus?.focus?.({preventScroll:true});return}
 // Focus returns to the button that started the tour, unless the sample it pointed into was cleared.
 if(state.route!=='review'||!state.sample)state.focus?.focus?.({preventScroll:state.route!=='review'});
 toast('Tour finished. You can take it again from Help.');
}
$('tourNext').onclick=()=>tourGo(1);
$('tourBack').onclick=()=>tourGo(-1);
$('tourSkip').onclick=()=>tourClose();
$('tourHelp').onclick=()=>tourClose('help');
$('tourDialog').addEventListener?.('close',()=>tourClose());
$('tourDialog').addEventListener?.('keydown',e=>{
 if(e.key==='ArrowRight'){e.preventDefault?.();tourGo(1)}
 else if(e.key==='ArrowLeft'){e.preventDefault?.();tourGo(-1)}
});
// Keep the highlight on its controls when the window changes size or a pane scrolls.
const tourReflow=()=>{if(!tourActive())return;globalThis.cancelAnimationFrame?.(tourFrame);tourFrame=globalThis.requestAnimationFrame?.(()=>tourPlace())};
globalThis.addEventListener?.('resize',tourReflow);
document.addEventListener?.('scroll',tourReflow,true);
$('helpTour').onclick=()=>startTour();
// View tours on the Help home page starts a tour directly.
document.addEventListener?.('click',e=>{const b=e.target?.closest?.('button[data-view-tour]');if(b)startTour(b.dataset.viewTour)});
// The Tour button at the bottom of each view opens the tour picker with that view's tour chosen. Start tour takes the chosen
// tour; Cancel, Esc, a click elsewhere, or moving focus out of the picker closes it without starting one.
let tourMenuFrom=null;
const tourMenuOpen=()=>$('tourMenu').hidden===false;
function openTourMenu(button){
 const view=button?.dataset?.tourMenu,menu=$('tourMenu');
 if(tourActive()||!(view==='review'||Object.hasOwn(VIEW_TOURS,view)))return false;
 closePopovers?.();closeTourMenu();
 const radios=[...menu.querySelectorAll?.('input[name=tourView]')||[]];
 for(const r of radios)r.checked=r.value===view;
 menu.hidden=false;tourMenuFrom=button;button.setAttribute?.('aria-expanded','true');
 placeTourMenu();radios.find(r=>r.checked)?.focus?.({preventScroll:true});
 return true;
}
function closeTourMenu(focus=false){
 if(!tourMenuOpen())return;
 $('tourMenu').hidden=true;const from=tourMenuFrom;tourMenuFrom=null;
 from?.setAttribute?.('aria-expanded','false');if(focus)from?.focus?.();
}
// Below the button when it fits, otherwise above it (Review's button is at the bottom of the window). A button in the
// right half of the window, as every Tour button is, lines up with the picker's right edge.
function placeTourMenu(){
 const menu=$('tourMenu'),r=tourMenuFrom?.getBoundingClientRect?.();if(!r||!menu.style)return;
 const w=menu.offsetWidth||220,h=menu.offsetHeight||0,W=globalThis.innerWidth||0,H=globalThis.innerHeight||0;
 const below=r.bottom+6,above=r.top-6-h;
 menu.style.left=Math.max(8,Math.min(r.left+r.right>W?r.right-w:r.left,W-w-8))+'px';
 menu.style.top=Math.max(8,below+h<=H-8||above<8?Math.min(below,H-h-8):above)+'px';
}
document.addEventListener?.('click',e=>{
 const b=e.target?.closest?.('button[data-tour-menu]');
 if(b){if(tourMenuFrom===b)closeTourMenu(true);else openTourMenu(b);return}
 if(tourMenuOpen()&&!e.target?.closest?.('#tourMenu'))closeTourMenu();
});
$('tourMenuForm').onsubmit=e=>{
 e?.preventDefault?.();
 const view=[...$('tourMenu').querySelectorAll?.('input[name=tourView]')||[]].find(r=>r.checked)?.value;
 // Focus goes back to the Tour button first, so the tour returns there when it ends.
 closeTourMenu(true);if(view)startTour(view);
};
$('tourMenuCancel').onclick=()=>closeTourMenu(true);
$('tourMenu').addEventListener?.('keydown',e=>{if(e.key==='Escape'){e.preventDefault?.();e.stopPropagation?.();closeTourMenu(true)}});
$('tourMenu').addEventListener?.('focusout',e=>{if(e.relatedTarget&&!$('tourMenu').contains?.(e.relatedTarget))closeTourMenu()});
// The picker follows its button when the window changes size or the page scrolls.
const tourMenuReflow=()=>{if(tourMenuOpen())placeTourMenu()};
globalThis.addEventListener?.('resize',tourMenuReflow);
document.addEventListener?.('scroll',tourMenuReflow,true);
$('shortcutTour').onclick=()=>startTour();
