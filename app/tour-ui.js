// ---------- On-screen tour ----------
// Eight short steps that point out the main parts of the Review view. The tour is offered once, in the start panel of
// an empty document, and can be replayed from Help or the keyboard shortcuts list. It never starts by itself.
// When the document is empty, the tour loads the sample so that it can point at real findings, and it clears the sample
// again at the end. A document with content is never replaced: the tour shows it as it is and restores the view
// (route, mode, preview, pane, and selected finding) when it ends. The tour is a modal dialog, so the page can't be
// changed while it runs. Whether the tour was seen is remembered with the other settings (device-ui.js).
const TOUR_STEPS=[
 {title:'Find your way around',target:()=>['.rail'],
  text:'Use these icons to switch views. <b>Review</b> checks a document, <b>Create</b> is for writing a new draft, and <b>Export</b> saves your files and reports. <b>AI</b>, <b>Coverage</b>, <b>Rules</b>, <b>Settings</b>, and <b>Help</b> are here too. Switching views doesn’t change your review.'},
 {title:'Bring in your content',target:()=>['.doc-tools','#run'],prepare:()=>showPane('document'),
  text:'Click <b>Open</b> to open a Word, Markdown, MDX, or text file, paste text, or load the sample. You can also type in the document. Then click <b>Review content</b>. Doc Style Lens works on a copy; your original file is never changed.'},
 {title:'Choose what to check',target:()=>['#settingsButton','.privacy-badge'],
  text:'Click <b>Review settings</b> to choose Software documentation or Microsoft only, the audience, and the cloud provider. <b>Private</b> means that reviews run in your browser. Your documents aren’t sent to any service.'},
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
 settings:{title:'Review settings',target:()=>['#settingsButton'],text:'Click <b>Review settings</b> to choose the profile, audience, and cloud provider.'},
 open:{title:'Open',target:()=>['#openMenuButton'],prepare:()=>showPane('document'),text:'Click <b>Open</b> to open a Word, Markdown, MDX, or text file, paste text, or load the sample document.'},
 review:{title:'Review content',target:()=>['#run'],prepare:()=>showPane('document'),text:'Click <b>Review content</b> to check the current text.'},
 export:{title:'Export',target:()=>['#exportShortcut'],prepare:()=>showPane('document'),text:'Click <b>Export</b> to save the review copy or a Word copy, or to copy the text. CSV and JSON reports are in the <b>Export</b> view.'},
 compare:{title:'Review, Edit, and Compare',target:()=>['.doc-head .segmented'],prepare:()=>showPane('document'),text:'Click <b>Review</b> to read the findings, <b>Edit</b> to type in the document, or <b>Compare</b> to see every change against the original text.'},
 preview:{title:'Preview',target:()=>['#previewToggle'],prepare:()=>showPane('document'),text:'Turn on <b>Preview</b> to see the formatted document.'}
};
let tourStep=-1,tourState=null,tourFrame=0,tourSteps=TOUR_STEPS;
const tourActive=()=>tourStep>=0;
const tourFindings=()=>!!result?.findings?.length&&!reviewOutdated?.();
function startTour(){
 if(tourActive())return false;
 closePopovers?.();$('shortcutHelp').close?.();
 tourState=tourSnapshot(document.activeElement);tourSteps=TOUR_STEPS;
 showRoute('review',false);
 // An empty document gets the sample, so the steps can point at real findings. Nothing else is ever replaced.
 if(!src.value.trim()&&!changeEvents.length&&replaceText(example))tourState.sample=true;
 tourStep=0;$('tourDialog').showModal?.();tourShow();
 $('tourNext').focus?.();
 return true;
}
const tourSnapshot=focus=>({hash:typeof location!=='undefined'?location.hash:'',route:currentRoute==='help'&&Help.current?'help/'+Help.current.slug:currentRoute,mode:docMode,preview:previewOn,editorTab,pane:$('viewReview').dataset.tab,active:activeKey,focus,sample:false,
 scroll:[$('workspace').scrollTop||0,globalThis.scrollY||0]});
function showMe(name,from){
 const step=Object.hasOwn(SHOW_ME,name)&&SHOW_ME[name];if(!step||tourActive())return false;
 closePopovers?.();
 tourState={...tourSnapshot(from||document.activeElement),show:true};tourSteps=[step];
 showRoute('review',false);
 tourStep=0;$('tourDialog').showModal?.();tourShow();
 $('tourNext').focus?.();
 return true;
}
function tourShow(){
 const step=tourSteps[tourStep];if(!step)return;
 step.prepare?.();
 const show=!!tourState?.show,last=tourStep===tourSteps.length-1,text=typeof step.text==='function'?step.text():step.text;
 $('tourCount').textContent=show?'Show me':'Step '+(tourStep+1)+' of '+tourSteps.length;
 $('tourTitle').textContent=step.title;$('tourText').innerHTML=text;
 $('tourBack').disabled=tourStep===0;$('tourBack').hidden=show;$('tourNext').textContent=show?'Back to Help':last?'Done':'Next';$('tourHelp').hidden=show||!last;$('tourSkip').hidden=show||last;
 $('tourLive').textContent=show?'Showing '+step.title+'.':'Step '+(tourStep+1)+' of '+tourSteps.length+'. '+step.title+'.';
 const els=step.target().map(s=>document.querySelector?.(s)).filter(Boolean);
 els[0]?.scrollIntoView?.({block:'nearest',inline:'nearest'});
 tourPlace(els);
}
// Draws the highlight around the step's controls and places the card beside them, inside the window.
function tourPlace(els=tourSteps[tourStep]?.target().map(s=>document.querySelector?.(s)).filter(Boolean)||[]){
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
 tourSeen=true;saveSettings();
 if(state.sample&&src.value===example&&!changeEvents.length){clearDocument();$('toast').hidden=true}
 else{
  setDocMode(state.mode);if(previewOn!==state.preview)setPreview(state.preview,state.editorTab);showPane(state.pane||'document');
  if(result&&activeKey!==state.active){activeKey=state.active;render()}
 }
 if(then==='help'){goRoute('help');return}
 if(typeof location!=='undefined'&&location.hash!==state.hash)location.hash=state.hash;
 else showRoute(state.hash.slice(1)||state.route,false);
 if(state.route==='review'&&!state.sample)state.focus?.focus?.();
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
$('shortcutTour').onclick=()=>startTour();
