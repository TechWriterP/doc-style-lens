// The creation draft is separate from the review copy and never persisted or sent to a service.
let composeRecords=[],composeTimer=0,composeComposing=false,composeActive='markdown',composeKept='',composeName='document.md';
let composeHistory=[''],composeHistoryAt=0;
// Replacing the text of a long text box can take a browser hundreds of milliseconds, too slow for every key. While the
// writer types in rich text, a long draft waits here and the Markdown editor catches up at the next pause.
// Read the draft with composeText(), which is always current.
let composeWaiting=null,composeWriteTimer=0,composePause=300;
const COMPOSE_LONG=20000;
const composeText=()=>composeWaiting??$('composeMarkdown').value;
function composeWrite(text=composeWaiting){
 clearTimeout(composeWriteTimer);composeWriteTimer=0;composeWaiting=null;if(text!==null&&text!==$('composeMarkdown').value)$('composeMarkdown').value=text;
}
// If a browser is slow to lay out the new text, wait for a longer pause before the next update.
function composeCatchUp(){
 const start=performance.now();composeWrite();void $('composeMarkdown').offsetHeight;
 composePause=Math.max(300,Math.min(3000,(performance.now()-start)*4));
}
const composeDirty=()=>composeText()!==composeKept;
function composeStatus(message=''){
 const text=composeText(),count=text.trim()?text.trim().split(/\s+/u).length:0;
 $('composeStatus').textContent=message||(count+' '+(count===1?'word':'words')+' · '+(composeDirty()?'Draft has unexported changes':'Draft ready'));
 $('composeUndo').disabled=composeHistoryAt===0;$('composeRedo').disabled=composeHistoryAt===composeHistory.length-1;
 $('composeReview').disabled=!text.trim();$('composeReview').title=text.trim()?'Send a copy of the draft to Review':'Write or open a draft to review it';
}
function composeRemember(){
 const text=composeText();if(text!==composeHistory[composeHistoryAt]){composeHistory.splice(composeHistoryAt+1);composeHistory.push(text);if(composeHistory.length>200)composeHistory.shift();composeHistoryAt=composeHistory.length-1}
 composeStatus();
}
function composeRender(){
 clearTimeout(composeTimer);composeTimer=0;const view=Compose.render($('composeMarkdown').value);composeRecords=view.records;
 $('composeRich').innerHTML=view.html;Compose.snapshot($('composeRich'),composeRecords);
}
function composeFlush(){composeWrite();if(composeTimer){composeRender();composeTimer=0}}
function composeFromMarkdown(){
 if(composeComposing)return;composeRemember();clearTimeout(composeTimer);composeTimer=setTimeout(()=>{composeRender();composeTimer=0},150);
}
function composeFromRich(){
 if(composeComposing)return;
 const text=Compose.read($('composeRich'),composeRecords);
 if(text.length<COMPOSE_LONG)composeWrite(text);
 else{composeWaiting=text;clearTimeout(composeWriteTimer);composeWriteTimer=setTimeout(composeCatchUp,composePause)}
 composeRemember();
}
// Undo and redo replace the text, which would leave the cursor at the start or end of the draft. These helpers put it
// where the text changed. Returns the end of the changed part of the new text, or null if both texts are the same.
function composeChangeEnd(before,after){
 if(before===after)return null;
 const most=Math.min(before.length,after.length);let start=0,tail=0;
 while(start<most&&before[start]===after[start])start++;
 while(tail<most-start&&before[before.length-1-tail]===after[after.length-1-tail])tail++;
 let at=after.length-tail,from=before.length-tail;
 // After a removed line, prefer the end of the line before it to the start of the line after it.
 if(at===start)while(at&&after[at-1]==='\n'&&before[from-1]==='\n'){at--;from--}
 return at;
}
// The rich text as one string, with a line break between blocks, and where each text node starts in it.
function composeRichText(){
 const rich=$('composeRich'),walker=document.createTreeWalker(rich,4),parts=[];let text='',last=null;
 for(let node;node=walker.nextNode();){
  if(!node.data||/^\s*\n\s*$/.test(node.data)&&!node.parentElement.closest('pre'))continue;
  const block=node.parentElement.closest('p,li,h1,h2,h3,h4,h5,h6,td,th,pre,blockquote,div');
  if(last&&block!==last)text+='\n';last=block;
  parts.push({node,start:text.length,end:text.length+node.data.length});text+=node.data;
 }
 return {text:text.replaceAll('\u00a0',' '),parts}; // Browsers use both kinds of space for typed spaces.
}
function composeRichOffset(parts,node,offset){
 const own=parts.find(p=>p.node===node);if(own)return own.start+offset;
 const point=document.createRange();point.setStart(node,offset);
 return parts.filter(p=>point.comparePoint(p.node,p.node.data.length)<=0).at(-1)?.end??0;
}
function composeRichSelect(parts,start,end){
 const rich=$('composeRich'),open=parts.filter(p=>!p.node.parentElement.closest('[contenteditable="false"]')),range=document.createRange();
 const place=at=>{
  let best=null,distance=Infinity;for(const p of open){const near=Math.max(p.start,Math.min(p.end,at));if(Math.abs(near-at)<distance){best=[p.node,near-p.start];distance=Math.abs(near-at)}}
  return best||[rich.querySelector('p')||rich,0];
 };
 range.setStart(...place(start));range.setEnd(...place(end));
 const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
}
function composeRestore(step){
 const at=composeHistoryAt+step;if(at<0||at>=composeHistory.length)return;
 const md=$('composeMarkdown'),rich=$('composeRich'),before=composeText(),scroll=[md.scrollTop,rich.scrollTop];
 const selection=document.activeElement===rich?globalThis.getSelection?.():null,kept=selection?.rangeCount?selection.getRangeAt(0):null;
 const old=kept&&composeRichText(),start=old&&composeRichOffset(old.parts,kept.startContainer,kept.startOffset),end=old&&composeRichOffset(old.parts,kept.endContainer,kept.endOffset);
 composeHistoryAt=at;composeWrite(composeHistory[at]);composeRender();composeStatus();
 const caret=composeChangeEnd(before,md.value);md.setSelectionRange?.(caret,caret);
 if(old){const now=composeRichText(),changed=composeChangeEnd(old.text,now.text);composeRichSelect(now.parts,changed??start,changed??end)}
 [md.scrollTop,rich.scrollTop]=scroll;
}
function composeTab(name,focus=false){
 composeFlush();composeActive=name;$('composePanes').dataset.editor=name;
 for(const [id,key] of [['composeMarkdownTab','markdown'],['composeRichTab','rich']]){$(id).setAttribute?.('aria-selected',String(key===name));$(id).tabIndex=key===name?0:-1}
 if(focus)$(name==='markdown'?'composeMarkdown':'composeRich').focus?.();
}
function composeSet(text,name='document.md'){
 clearTimeout(composeTimer);composeTimer=0;composeWrite(String(text).replace(/\r\n?/g,'\n'));composeName=/\.(?:mdx?|markdown)$/i.test(name)?name:name.replace(/\.txt$/i,'')+'.md';
 composeKept=$('composeMarkdown').value;composeHistory=[composeKept];composeHistoryAt=0;composeRender();composeStatus();
}
function composeExport(){
 composeFlush();downloadWriter($('composeMarkdown').value,'text/markdown;charset=utf-8',composeName);composeKept=$('composeMarkdown').value;composeStatus('Exported '+composeName+'.');
}
function composeFormat(action){
 if(composeComposing)return;
 const md=$('composeMarkdown'),rich=$('composeRich');
 if(composeActive==='markdown'){
  composeWrite();md.focus?.();const edit=MarkdownEdit.apply(action,md.value,md.selectionStart,md.selectionEnd);
  if(edit.text!==undefined){md.value=md.value.slice(0,edit.start)+edit.text+md.value.slice(edit.end);composeFromMarkdown()}
  md.setSelectionRange?.(edit.selStart,edit.selEnd);if(edit.message)composeStatus(edit.message);return;
 }
 composeFlush();rich.focus?.();
 const selection=globalThis.getSelection?.();
 if(!selection?.rangeCount||!rich.contains?.(selection.anchorNode)||!rich.contains?.(selection.focusNode)){composeStatus('Select text or place the cursor in the rich text editor first.');return}
 const parent=selection.anchorNode.nodeType===1?selection.anchorNode:selection.anchorNode.parentElement;
 if(parent?.closest?.('[contenteditable="false"]')){composeStatus('Edit this block in Markdown.');return}
 const commands={bold:'bold',italic:'italic',bullet:'insertUnorderedList',number:'insertOrderedList'};
 if(commands[action])document.execCommand(commands[action],false);
 else if(/^heading[0-6]$/.test(action))document.execCommand('formatBlock',false,action==='heading0'?'p':'h'+action.at(-1));
 else if(action==='quote'||action==='codeblock')document.execCommand('formatBlock',false,action==='quote'?'blockquote':'pre');
 else if(action==='link'){
  const href=globalThis.prompt('Link address (https://, http://, or mailto:)', 'https://');if(href===null)return;
  if(!Compose.safeURL(href)){composeStatus('Enter a web or email address.');return}document.execCommand('createLink',false,href);
 }else if(action==='code'){
  const range=selection.getRangeAt(0),code=document.createElement('code');code.append(range.extractContents());if(!code.textContent)code.textContent='code';range.insertNode(code);range.selectNodeContents(code);selection.removeAllRanges();selection.addRange(range);
 }else if(action==='table')document.execCommand('insertHTML',false,'<table><thead><tr><th>Column 1</th><th>Column 2</th></tr></thead><tbody><tr><td>Value</td><td>Value</td></tr></tbody></table><p><br></p>');
 composeFromRich();
}
$('composeMarkdown').oninput=composeFromMarkdown;
$('composeRich').oninput=composeFromRich;
$('composeRich').onpointerdown=composeFlush;$('composeMarkdown').onpointerdown=()=>composeWrite();
for(const id of ['composeMarkdown','composeRich']){
 const el=$(id);el.onfocus=()=>{if(id==='composeRich')composeFlush();else composeWrite();composeActive=id==='composeMarkdown'?'markdown':'rich'};
 el.oncompositionstart=()=>{composeComposing=true;clearTimeout(composeTimer);composeTimer=0};el.oncompositionend=()=>{composeComposing=false;if(id==='composeMarkdown')composeFromMarkdown();else composeFromRich()};
 el.onkeydown=e=>{
  if(e.isComposing||composeComposing||e.keyCode===229||!(e.ctrlKey||e.metaKey)||e.altKey)return;
  const key=String(e.key).toLowerCase();
  if(key==='z'||key==='y'){e.preventDefault?.();composeRestore(key==='y'||e.shiftKey?1:-1)}
  else if(!e.shiftKey&&['b','i'].includes(key)){e.preventDefault?.();composeFormat(key==='b'?'bold':'italic')}
 };
}
// Text typed at the end of a link belongs after it. A bare web address is different: more characters extend the address.
$('composeRich').addEventListener?.('beforeinput',e=>{
 if(e.inputType!=='insertText'||!e.data||e.isComposing||composeComposing)return;
 const selection=getSelection();if(!selection.isCollapsed||!selection.anchorNode)return;
 const at=selection.anchorNode,link=(at.nodeType===1?at:at.parentElement)?.closest('a:not([data-compose-self]),.preview-link');if(!link||!$('composeRich').contains(link))return;
 const rest=document.createRange();rest.selectNodeContents(link);rest.setStart(at,selection.anchorOffset);if(rest.toString())return;
 e.preventDefault();
 const next=link.nextSibling,text=next?.nodeType===3?next:document.createTextNode('');if(text!==next)link.after(text);
 // At the end of a line, only a nonbreaking space is visible. Compose.read() writes it as an ordinary space once text follows.
 text.insertData(0,e.data===' '&&(!text.data||/^\s/.test(text.data))?'\u00a0':e.data);if(!link.textContent)link.remove();
 selection.collapse(text,e.data.length);composeFromRich();
});
// Never attach pasted HTML or files to the live DOM. Plain text is inserted through the browser's editing command.
$('composeRich').onpaste=e=>{
 e.preventDefault();const text=e.clipboardData?.getData('text/plain')||'';if(!text)return;
 document.execCommand('insertText',false,text);composeFromRich();
};
$('composeRich').ondrop=e=>{e.preventDefault();composeStatus('Paste text here, or use Open Markdown to open a file.')};
$('composeRich').ondragover=e=>e.preventDefault();
$('composeRich').onclick=e=>{if(e.target.closest?.('a'))e.preventDefault()};
$('composeToolbar').onmousedown=e=>{if(e.target.closest?.('button'))e.preventDefault()};
$('composeToolbar').onclick=e=>{const action=e.target.closest?.('[data-compose]')?.dataset.compose||e.target.dataset?.compose;if(action)composeFormat(action)};
$('composeHeading').onchange=e=>composeFormat('heading'+e.target.value);
$('composeUndo').onclick=()=>composeRestore(-1);$('composeRedo').onclick=()=>composeRestore(1);
$('composeMarkdownTab').onclick=()=>composeTab('markdown',true);$('composeRichTab').onclick=()=>composeTab('rich',true);
for(const id of ['composeMarkdownTab','composeRichTab'])$(id).onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const name=e.key==='Home'?'markdown':e.key==='End'?'rich':composeActive==='markdown'?'rich':'markdown';composeTab(name);$(name==='markdown'?'composeMarkdownTab':'composeRichTab').focus?.()};
$('composeNew').onclick=()=>{if(composeDirty()&&!confirm('Discard the unexported draft and create a new document? Export or copy it first if you need it.'))return;composeSet('');composeTab('markdown',true)};
$('composeOpen').onclick=()=>$('composeFile').click();
$('composeFile').onchange=async e=>{
 const file=e.target.files?.[0];e.target.value='';if(!file)return;
 if(!/\.(md|markdown|mdx|txt)$/i.test(file.name)||file.size>33554432){composeStatus('Choose a Markdown or text file smaller than 32 MiB.');return}
 const before=composeText();
 try{const text=await file.text();if(before!==composeText()){composeStatus('The draft changed while the file was read. Open the file again.');return}
  if(composeDirty()&&!confirm('Replace the unexported draft? Export or copy it first if you need it.'))return;composeSet(text,file.name);
 }catch{composeStatus('The file could not be read. Your draft is unchanged.')}
};
$('composeCopy').onclick=async()=>{
 composeFlush();const text=$('composeMarkdown').value;
 try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(text);composeKept=text;composeStatus('Markdown copied.')}
 catch{composeTab('markdown',true);$('composeMarkdown').select?.();composeStatus('Copy was unavailable. The Markdown is selected; press Command+C or Ctrl+C.')}
};
$('composeExport').onclick=composeExport;
$('composeReview').onclick=()=>{composeFlush();const text=$('composeMarkdown').value;if(!text.trim())return;if(replaceText(text,null,composeName)){composeStatus('A copy of the draft is open in Review.');goRoute('review')}};
composeRender();composeStatus();
