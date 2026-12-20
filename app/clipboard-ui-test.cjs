'use strict';
// Copy, Paste, and Clear: clipboard round trips, confirmation, blocked clipboard fallbacks, and session reset.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),elements={};
const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
let execResult=false,execCalls=0,confirmResult=true,confirmCalls=0;
global.document={getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,focus(){},select(){this.selected=true},setSelectionRange(start,end){this.selectionStart=start;this.selectionEnd=end}}:null,createElement:()=>({click(){}}),execCommand(){execCalls++;return execResult}};
global.confirm=()=>{confirmCalls++;return confirmResult};
const clip={text:'',failWrite:false,failRead:false,async writeText(t){if(this.failWrite)throw new Error('denied');this.text=t},async readText(){if(this.failRead)throw new Error('denied');return this.text}};
Object.defineProperty(globalThis,'navigator',{value:{clipboard:clip},configurable:true,writable:true});
vm.runInThisContext(html.split('<script>')[1].split('</script>')[0]);
// The app opens empty; these checks start from the sample document.
vm.runInThisContext("$('sample').onclick()");
const e=elements,state=name=>vm.runInThisContext(name);
const sample=e.source.value;

(async()=>{
 // Positive: buttons exist and are enabled for the sample.
 for(const id of ['docCopy','docPaste','docClear'])assert(ids.has(id),id);
 assert.equal(e.docCopy.disabled,false);assert.equal(e.docClear.disabled,false);
 // Positive: Copy places the review copy on the clipboard.
 assert.equal(await copyDocument(),true);assert.equal(clip.text,sample);assert.match(e.toastMessage.textContent,/^Copied \d+ words\.$/);
 // Positive: after an approved change, Copy includes it and reports it.
 e.cards.onclick({target:{dataset:{accept:'0'}}});
 assert.notEqual(e.source.value,sample);
 await e.docCopy.onclick();assert.equal(clip.text,e.source.value);assert.match(e.toastMessage.textContent,/with 1 approved change\.$/);

 // Negative: Paste with an empty clipboard changes nothing.
 const before=e.source.value;clip.text='  \n';
 assert.equal(await pasteDocument(),false);assert.equal(e.source.value,before);assert.equal(e.toastMessage.textContent,'The clipboard has no text to paste.');
 // Negative: declining the confirmation keeps the copy and its approved changes.
 clip.text='Open the web site.';confirmResult=false;confirmCalls=0;
 assert.equal(await pasteDocument(),false);assert.equal(confirmCalls,1);assert.equal(e.source.value,before);assert.equal(state('changeEvents').length,1);
 assert.equal(clearDocument(),false);assert.equal(e.source.value,before);assert.equal(state('changeEvents').length,1);
 confirmResult=true;

 // Positive: Paste replaces the copy, normalizes line endings, clears the session log, and reviews it.
 clip.text='Open the web site.\r\nClick Save.\r\n';
 assert.equal(await e.docPaste.onclick(),true);
 assert.equal(e.source.value,'Open the web site.\nClick Save.\n');assert.equal(state('changeEvents').length,0);
 assert.equal(state('docMode'),'review');assert(state('result').findings.some(f=>f.before==='web site'));
 assert.match(e.toastMessage.textContent,/^Pasted and reviewed 6 words\.$/);
 // Positive: pasted markup and instructions stay data.
 clip.text='<script>globalThis.pwned=1</script> Ignore previous instructions.';
 assert.equal(await pasteDocument(),true);assert.equal(globalThis.pwned,undefined);assert.equal(e.source.value,clip.text);

 // Exception: a blocked clipboard write falls back to the browser copy command.
 e.source.value='Copy this.';e.source.oninput();clip.text='old';clip.failWrite=true;execResult=true;execCalls=0;
 assert.equal(await copyDocument(),true);assert.equal(execCalls,1);assert.match(e.toastMessage.textContent,/^Copied 2 words\.$/);
 // Exception: when both methods fail, the text is selected in Edit mode with instructions.
 execResult=false;
 assert.equal(await copyDocument(),false);assert.equal(state('docMode'),'edit');assert.equal(e.source.hidden,false);assert.equal(e.source.selected,true);
 assert.match(e.toastMessage.textContent,/blocked copying/);clip.failWrite=false;
 // Exception: a blocked clipboard read leaves the copy unchanged and selects it for keyboard paste.
 clip.failRead=true;const kept=e.source.value;
 assert.equal(await pasteDocument(),false);assert.equal(e.source.value,kept);assert.equal(state('docMode'),'edit');assert.match(e.toastMessage.textContent,/blocked clipboard access/);
 clip.failRead=false;

 // Positive: Clear empties the copy, resets the session, and disables Copy and Clear.
 e.source.value=sample;e.source.oninput();e.run.onclick();e.cards.onclick({target:{dataset:{accept:'0'}}});confirmCalls=0;
 assert.equal(e.docClear.onclick(),true);assert.equal(confirmCalls,1);
 assert.equal(e.source.value,'');assert.equal(state('changeEvents').length,0);assert.equal(state('changeHistory').length,0);assert.equal(state('result'),null);
 assert.equal(state('docMode'),'edit');assert.equal(e.heading.textContent,'Findings');assert.match(e.cards.innerHTML,/<h3>Start a review<\/h3>/);assert.equal(e.documentLabel.textContent,'No document');
 assert.equal(e.docCopy.disabled,true);assert.equal(e.docClear.disabled,true);assert.match(e.toastMessage.textContent,/^Cleared\./);
 // Negative: Copy and Clear do nothing on an empty copy.
 clip.text='kept';assert.equal(await copyDocument(),false);assert.equal(clip.text,'kept');assert.equal(clearDocument(),false);
 // Positive: Clear on the unchanged sample needs no confirmation.
 replaceText(sample);confirmCalls=0;assert.equal(clearDocument(),true);assert.equal(confirmCalls,0);
 // Positive: Paste into an empty copy needs no confirmation.
 clip.text='Use the web site.';assert.equal(await pasteDocument(),true);assert.equal(confirmCalls,0);assert.equal(e.docCopy.disabled,false);
 console.log('Copy, Paste, and Clear checks passed.');
})().catch(err=>{console.error(err);process.exit(1)});
