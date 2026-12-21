// Edit mode: the Markdown and Preview panes, the formatting toolbar, and synchronized scrolling.
// The text box holds the review copy. The toolbar changes it as typing does, so Compare, findings, proposals, AI requests,
// Word export, and the question about unexported changes all treat a formatting change as a typed edit.
// DOM methods are optional-chained because the automated suites run this script against plain objects.
const PANE_MIN=220,PANES_MIN=560,SPLIT_LIMIT=20;
let editorTab='write',onlyOnePane=false,splitPercent=50,syncOn=false,syncMap=null,syncMoved=null;
const splitShown=()=>previewOn&&docMode==='edit'&&!onlyOnePane;

// ---------- Panes ----------
// The panes are side by side when both fit. Otherwise Write and Preview are tabs. A hidden view has no width, so the
// layout stays as it was until the view is shown.
function paneLayout(){
 const paper=$('documentPaper');if(!paper)return;
 const edit=docMode==='edit',both=edit&&previewOn,panel=$('documentPanel'),room=paper.clientWidth?panel.clientWidth-parseFloat(getComputedStyle(panel).paddingLeft)*2:0,tabsBefore=onlyOnePane;
 if(room)onlyOnePane=room<PANES_MIN||globalThis.innerWidth<=900;
 // When the page gets too narrow for both, keep the pane that the writer is using.
 if(both&&onlyOnePane&&!tabsBefore)editorTab=$('preview').contains?.(document.activeElement)?'preview':'write';
 const tabs=both&&onlyOnePane,split=both&&!onlyOnePane,text=previewFormat()==='TXT';
 paper.className='paper'+(split?' is-split':tabs?' is-tabs':'');
 $('markdownPane').hidden=tabs&&editorTab==='preview';$('previewPane').hidden=$('preview').hidden||tabs&&editorTab==='write';
 $('paneTabs').hidden=!tabs;$('splitDivider').hidden=$('markdownLabel').hidden=$('previewLabel').hidden=!split;
 $('markdownLabel').textContent=text?'Text':'Markdown';
 // Markdown markers would be literal characters in a plain-text file, so the toolbar is for Markdown only.
 $('formatBar').hidden=!edit||text||tabs&&editorTab==='preview';
 for(const [tab,pane,name] of [['tabWrite','markdownPane','write'],['tabPreview','previewPane','preview']]){
  $(tab).setAttribute?.('aria-selected',String(editorTab===name));$(tab).tabIndex=editorTab===name?0:-1;
  if(tabs){$(pane).setAttribute?.('role','tabpanel');$(pane).setAttribute?.('aria-labelledby',tab)}else{$(pane).removeAttribute?.('role');$(pane).removeAttribute?.('aria-labelledby')}
 }
 if(split)showSplit();
 syncMap=null;
}
function showEditorTab(name){if(editorTab===name)return;editorTab=name;setDocMode('edit')}
// Moves to the text box, and opens the Write tab first when the Preview tab hides it.
function focusSource(){if(docMode==='edit'&&$('markdownPane').hidden)showEditorTab('write');src.focus?.()}
$('tabWrite').onclick=()=>showEditorTab('write');
$('tabPreview').onclick=()=>showEditorTab('preview');
$('paneTabs').onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault?.();
 const next=e.key==='Home'?'write':e.key==='End'?'preview':editorTab==='write'?'preview':'write';
 showEditorTab(next);$(next==='write'?'tabWrite':'tabPreview').focus?.();
};
// By the time a resize is reported, the text has wrapped again, so the place comes from the layout before it.
globalThis.addEventListener?.('resize',()=>{if(docMode==='edit'&&currentRoute==='review'){const places=editorPlaces(sourceLook);paneLayout();restorePlaces(places)}});

// ---------- Divider ----------
// The writer's choice is kept in splitPercent. On a smaller page, each pane still keeps its minimum width.
function splitBounds(){const width=$('documentPaper').clientWidth||0,least=width?Math.min(50,Math.max(SPLIT_LIMIT,Math.ceil(PANE_MIN/width*100))):SPLIT_LIMIT;return [least,100-least]}
function showSplit(){
 const [min,max]=splitBounds(),now=Math.round(Math.max(min,Math.min(max,splitPercent))),divider=$('splitDivider');
 $('documentPaper').style?.setProperty('--split',now+'%');
 for(const [name,value] of [['valuemin',min],['valuemax',max],['valuenow',now],['valuetext','Markdown '+now+'%, Preview '+(100-now)+'%']])divider.setAttribute?.('aria-'+name,String(value));
 return now;
}
function setSplit(percent,places=editorPlaces()){
 const [min,max]=splitBounds();splitPercent=Math.max(min,Math.min(max,percent));showSplit();syncMap=null;restorePlaces(places);
}
let dragging=null;
$('splitDivider').onpointerdown=e=>{
 if(e.button)return;
 $('splitDivider').setPointerCapture?.(e.pointerId);dragging=editorPlaces();$('splitDivider').classList?.add('is-dragging');
};
$('splitDivider').onpointermove=e=>{
 if(!dragging)return;const box=$('documentPaper').getBoundingClientRect();
 if(box.width)setSplit((e.clientX-box.left)/box.width*100,dragging);
};
$('splitDivider').onpointerup=$('splitDivider').onpointercancel=()=>{if(!dragging)return;dragging=null;$('splitDivider').classList?.remove('is-dragging');saveSettings()};
$('splitDivider').ondblclick=()=>{setSplit(50);saveSettings()};
$('splitDivider').onkeydown=e=>{
 const [min,max]=splitBounds(),now=Math.max(min,Math.min(max,splitPercent)),to={ArrowLeft:now-2,ArrowRight:now+2,PageDown:now-10,PageUp:now+10,Home:min,End:max}[e.key];
 if(to===undefined||e.metaKey||e.ctrlKey||e.altKey)return;
 e.preventDefault?.();setSplit(to);saveSettings();
};

// ---------- Scroll positions ----------
// Where each given source line starts in the text box, in pixels. A text box doesn't report this, so the text is laid out
// in a hidden copy with the same font and width.
const LOOK=['font','letterSpacing','tabSize','padding'];
function lookOf(){const style=getComputedStyle(src),look={width:src.clientWidth,top:src.scrollTop};for(const name of LOOK)look[name]=style[name];return look}
function sourceTops(lines,look=lookOf()){
 const starts=lineStarts(),mirror=document.createElement('div'),marks=[];
 mirror.className='source-mirror';mirror.setAttribute('aria-hidden','true');
 for(const name of LOOK)mirror.style[name]=look[name];
 mirror.style.width=look.width+'px';
 let at=0;
 for(const line of lines){const start=starts[line]??src.value.length;mirror.append(src.value.slice(at,start));const mark=document.createElement('span');mirror.append(mark);marks.push(mark);at=start}
 // The character after the last mark decides which row it is on.
 mirror.append(src.value.slice(at,starts[(lines.at(-1)??0)+1]??src.value.length)||'\u200b');
 document.body.append(mirror);
 const top=mirror.getBoundingClientRect().top+parseFloat(look.padding),tops=marks.map(m=>m.getBoundingClientRect().top-top);
 mirror.remove();return tops;
}
// The source line at the top of the text box. It keeps the writer's place when the width, and so the wrapping, changes.
// sourceLook is the layout and scroll position that the text box had last.
let sourcePlace={line:0,part:0},previewTop=0,sourceLook=null;
function editorPlaces(look=null){
 if(src.clientHeight){
  look=look?.width?look:lookOf();
  if(!look.top)sourcePlace={line:0,part:0};
  else{
   const count=lineStarts().length,tops=sourceTops([...Array(count+1).keys()],look);let a=0,b=count-1;
   while(a<b){const m=(a+b+1)>>1;if(tops[m]<=look.top+1)a=m;else b=m-1}
   sourcePlace={line:a,part:Math.max(0,(look.top-tops[a])/Math.max(1,tops[a+1]-tops[a]||src.scrollHeight)),width:look.width,top:look.top};
  }
 }
 if(docMode==='edit'&&$('preview').clientHeight)previewTop=$('preview').scrollTop||0;
 return {source:sourcePlace,preview:previewTop};
}
function restorePlaces({source,preview}){
 if(docMode!=='edit')return;
 if(src.clientHeight){
  let top=0;
  if(source.width===src.clientWidth&&source.top!==undefined)top=source.top;
  else if(source.line||source.part){const [a,b]=sourceTops([source.line,source.line+1]);top=a+source.part*Math.max(0,b-a)}
  if(Math.abs(src.scrollTop-top)>1){src.scrollTop=top;sourceMoved()}
  sourceLook=lookOf();
 }
 if($('preview').clientHeight){if(syncOn&&splitShown())syncFrom(src);else $('preview').scrollTop=preview}
}
// A scroll that the app makes to keep the writer's place must not scroll the preview when it reports back.
function sourceMoved(){syncMoved={el:src,top:src.scrollTop}}

// ---------- Synchronized scrolling ----------
// Matching points in both panes: the start and end of each block, and the start of each list item and table row.
// Between two points, the position is estimated, so long wrapped paragraphs and code can be a few lines apart.
function buildSyncMap(){
 const pane=$('preview'),blocks=Preview.blocks(src.value,{format:previewFormat()}),nodes=[...pane.children].filter(x=>!x.matches('.preview-note')),pairs=[];
 const base=pane.getBoundingClientRect().top-pane.scrollTop+parseFloat(getComputedStyle(pane).paddingTop),y=box=>box-base;
 if(blocks.length===nodes.length)blocks.forEach((block,i)=>{
  const node=nodes[i],box=node.getBoundingClientRect();pairs.push([block.line,y(box.top)]);
  const rows=block.rows.length?[...node.tagName==='TABLE'?node.querySelectorAll('tr'):node.children]:[];
  if(rows.length===block.rows.length)rows.forEach((row,n)=>{if(n)pairs.push([block.rows[n],y(row.getBoundingClientRect().top)])});
  pairs.push([block.end,y(box.bottom)]);
 });
 const tops=sourceTops(pairs.map(p=>p[0])),maxSource=Math.max(0,src.scrollHeight-src.clientHeight),maxPreview=Math.max(0,pane.scrollHeight-pane.clientHeight),points=[[0,0]];
 // Points only move forward, and both panes reach their ends together.
 pairs.forEach(([,b],i)=>{const a=tops[i],last=points.at(-1);if(a>last[0]&&b>last[1]&&a<maxSource&&b<maxPreview)points.push([a,b])});
 points.push([maxSource,maxPreview]);return points;
}
function syncTarget(points,from,value){
 const to=1-from;let i=1;while(i<points.length-1&&points[i][from]<value)i++;
 const a=points[i-1],b=points[i],size=b[from]-a[from];
 return size>0?a[to]+Math.max(0,Math.min(1,(value-a[from])/size))*(b[to]-a[to]):a[to];
}
// Scrolls the other pane to the same place. It changes scroll positions only, never the focus or the selection.
function syncFrom(el){
 const other=el===src?$('preview'):src;syncMap??=buildSyncMap();
 const before=other.scrollTop;other.scrollTop=syncTarget(syncMap,el===src?0:1,el.scrollTop);
 // The browser reports this scroll later. Remember it, so that it isn't taken for the writer's own scroll.
 if(other.scrollTop!==before)syncMoved={el:other,top:other.scrollTop};
}
function paneScrolled(el){
 const own=syncMoved?.el===el&&Math.abs(syncMoved.top-el.scrollTop)<=1;if(syncMoved?.el===el)syncMoved=null;
 if(!own&&syncOn&&splitShown())syncFrom(el);
}
src.onscroll=()=>{if(sourceLook)sourceLook.top=src.scrollTop;paneScrolled(src)};
$('preview').onscroll=()=>paneScrolled($('preview'));
$('preview').addEventListener?.('load',()=>{syncMap=null},true);
function previewUpdated(){syncMap=null;if(syncOn&&splitShown()&&src.clientHeight)syncFrom(src)}
$('syncScroll').onchange=e=>{syncOn=!!e.target.checked;if(syncOn&&splitShown()&&src.clientHeight)syncFrom(src);saveSettings()};

// ---------- Formatting toolbar ----------
// The browser's own insert command keeps the text box's undo history and reports the change as typing.
function replaceInSource({start,end,text}){
 const next=src.value.slice(0,start)+text+src.value.slice(end),top=src.scrollTop,selected=src.selectionStart!==src.selectionEnd;
 src.setSelectionRange?.(start,end);
 let done=false;try{done=!!document.execCommand?.(text?'insertText':'delete',false,text)}catch{}
 if(!done||src.value!==next){src.value=next;src.oninput()}
 if(selected)src.scrollTop=top;
}
function formatText(action){
 if(docMode!=='edit'||previewFormat()==='TXT')return;
 focusSource();
 const edit=MarkdownEdit.apply(action,src.value,src.selectionStart,src.selectionEnd);
 if(edit.text!==undefined)replaceInSource(edit);
 src.setSelectionRange?.(edit.selStart,edit.selEnd);
 if(edit.message)toast(edit.message);
}
$('formatBar').onclick=e=>{const button=e.target.closest?.('[data-format]')||e.target,action=button.dataset?.format;if(!action)return;closePopovers();formatText(action)};
// One Tab stop for the toolbar; the arrow keys move between its buttons.
const formatButtons=()=>[...($('formatBar').querySelectorAll?.('#headingButton,button[data-format]:not([role])')||[])];
function formatStop(button){for(const b of formatButtons())b.tabIndex=b===button?0:-1}
formatStop(formatButtons()[0]);
$('formatBar').addEventListener?.('focusin',e=>{if(formatButtons().includes(e.target))formatStop(e.target)});
$('formatBar').onkeydown=e=>{
 const buttons=formatButtons(),at=buttons.indexOf(e.target);if(at<0)return;
 if(e.key==='ArrowDown'&&e.target.id==='headingButton'){e.preventDefault();if($('headingMenu').hidden)togglePopover('headingButton','headingMenu');return}
 const to={ArrowRight:(at+1)%buttons.length,ArrowLeft:(at-1+buttons.length)%buttons.length,Home:0,End:buttons.length-1}[e.key];
 if(to===undefined||e.metaKey||e.ctrlKey||e.altKey)return;e.preventDefault();buttons[to].focus();
};
// Shortcuts in the text box. Keys that belong to an input method, such as for Japanese, are left alone.
function editorKey(e){
 if(e.isComposing||e.keyCode===229||!(e.metaKey||e.ctrlKey)||e.altKey||e.shiftKey)return;
 const action={b:'bold',i:'italic'}[String(e.key).toLowerCase()];
 if(!action||docMode!=='edit'||previewFormat()==='TXT')return;
 e.preventDefault?.();formatText(action);
}
