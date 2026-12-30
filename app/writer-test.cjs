const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),elements={},downloads=[],blobs=new Map();
const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
global.document={getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,focus(){},setSelectionRange(start,end){this.selectionStart=start;this.selectionEnd=end}}:null,createElement:()=>({click(){downloads.push({name:this.download,blob:blobs.get(this.href)})}})};
global.confirm=()=>true;
URL.createObjectURL=blob=>{const id='blob:'+blobs.size;blobs.set(id,blob);return id};URL.revokeObjectURL=()=>{};
vm.runInThisContext(html.split('<script>')[1].split('</script>')[0]);
// The app opens empty; these checks start from the sample document.
vm.runInThisContext("$('sample').onclick()");
const e=elements,state=name=>vm.runInThisContext(name);
const input=text=>{e.source.value=text;e.source.oninput();e.run.onclick()};
const finding=index=>e.cards.onclick({target:{dataset:{change:String(index)}}});
const previewApply=()=>{e.previewChange.onclick();assert.equal(e.applyChange.disabled,false,e.writerMessage.textContent);e.applyChange.onclick()};
assert.equal(e.heading.textContent,'17 findings');
const sample=e.source.value;
finding(0);assert.equal(e.replacement.value,'multicloud');assert.equal(e.source.value,sample);assert(e.applyChange.disabled);
previewApply();assert(e.source.value.includes('# Configure a multicloud migration.'));assert.equal(e.heading.textContent,'16 findings');
assert.equal(undoLastChange(),true);assert.equal(e.source.value,sample);assert.equal(e.heading.textContent,'17 findings');assert(state('changeEvents').some(c=>c.status==='Undone'));
input('Use web site and multi-cloud.');finding(0);previewApply();finding(0);previewApply();assert.equal(e.source.value,'Use website and multicloud.');
undoLastChange();assert.equal(e.source.value,'Use website and multi-cloud.');assert.equal(state('changeHistory').length,1);
undoLastChange();assert.equal(e.source.value,'Use web site and multi-cloud.');
input(sample);
// Cancel, stale text, and changed options cannot approve a prior preview.
finding(0);e.previewChange.onclick();e.cancelChange.onclick();e.applyChange.onclick();assert.equal(e.source.value,sample);
finding(0);e.previewChange.onclick();e.source.value+='\nManual edit.';e.applyChange.onclick();assert.match(e.writerMessage.textContent,/out of date/);assert(e.source.value.endsWith('Manual edit.'));
input('Select **Save**.');finding(0);e.previewChange.onclick();organizationDraft.enabledRules=[];e.applyChange.onclick();assert.match(e.writerMessage.textContent,/again/);assert.equal(e.source.value,'Select **Save**.');setAllConventions(false);e.run.onclick();assert(!e.cards.innerHTML.includes('ORG-001'));
// Writer rewrites preserve protected labels and require a fresh preview after edits.
setAllConventions(true);input('In order to continue, click **Save**.');
e.source.selectionStart=0;e.source.selectionEnd=e.source.value.length;e.rewriteSelection.onclick();
e.replacement.value='Continue with **Apply**.';e.replacement.oninput();e.previewChange.onclick();assert(e.applyChange.disabled);assert.match(e.writerMessage.textContent,/protected/);
e.replacement.value='Click **Save** to continue.';e.replacement.oninput();e.previewChange.onclick();assert(!e.applyChange.disabled);
e.replacement.value='To continue, click **Save**.';e.replacement.oninput();assert(e.applyChange.disabled);previewApply();assert.equal(e.source.value,'To continue, click **Save**.');
// Only the occurrence represented by a filtered card is changed.
input('Select **Save**.\nUse web site.');setFindingFilter('src:Team');render();finding(0);assert.equal(e.changeBefore.textContent,'Select');previewApply();assert.equal(e.source.value,'Click **Save**.\nUse web site.');
// Open-ended editorial advice starts with the original text, never the instruction.
input('The following table lists values:\n| State | Action |\n|---|---|\n| Ready | Start |');setFindingFilter('src:Team');render();finding(0);assert.equal(e.replacement.value,'Use the following table to find the action for each value:');assert.equal(e.draftPanel.hidden,false);assert.equal(e.draftTitle.textContent,'Suggested draft');assert.equal(e.applyChange.disabled,false);
// Starting from the original text leaves nothing to approve.
e.draftOptions.onclick({target:{dataset:{original:'true'}}});assert.equal(e.replacement.value,'The following table lists values:');assert(e.applyChange.disabled);
// Imported AI suggestions pass through the same preview and writer approval.
input('This service provides the ability to test.');showPacket(0);e.reply.value=JSON.stringify({findings:[{id:'MSWSG-RULE-0008',line:1,before:'provides the ability to',change:'lets you',why:'Shorter wording.'}]});e.merge.onclick();finding(0);assert.equal(e.replacement.value,'lets you');assert.match(e.writerMessage.textContent,/AI suggestion/);previewApply();assert.equal(e.source.value,'This service lets you test.');
// Deletion is explicit in the preview, and untrusted replacement text stays escaped.
input('# Start.');finding(0);e.previewChange.onclick();assert.equal(e.changeAfter.textContent,'[Remove selected text]');e.applyChange.onclick();assert.equal(e.source.value,'# Start');
input('Use web site.');finding(0);e.replacement.value='<img src=x onerror=alert(1)> $&';e.replacement.oninput();previewApply();setDocMode('compare');assert(!e.compareBody.innerHTML.includes('<img'));assert(e.compareBody.innerHTML.includes('&lt;img'));setDocMode('review');
// Intervening manual changes disable undo; loading a new sample starts a new session.
e.source.value+=' Changed.';e.source.oninput();assert.equal(undoLastChange(),false);assert(e.source.value.endsWith(' Changed.'));
global.confirm=()=>false;e.sample.onclick();assert(e.source.value.endsWith(' Changed.'));assert(state('changeEvents').length);
global.confirm=()=>true;e.sample.onclick();assert.equal(state('changeEvents').length,0);assert.equal(e.compareCount.hidden,true);
(async()=>{
 const bytes=fs.readFileSync('fixture.docx'),original=Buffer.from(bytes);
 await e.file.onchange({target:{files:[{name:'fixture.docx',size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length)}]}});
 assert.equal(e.heading.textContent,'10 findings');const wordCopy=e.source.value;
 e.wordTracked.checked=true;e.wordComments.checked=true;
 // One click exports the Word copy and summarizes it.
 assert.equal(e.exportWordCard.hidden,false);assert.equal(e.exportWordSlim.hidden,true);assert.equal(e.viewExport.dataset.source,'docx');
 assert.equal(await e.exportWord.onclick(),true);assert.match(e.wordReport.innerHTML,/Exported fixture-reviewed\.docx/);assert.match(e.wordReport.innerHTML,/<strong>10<\/strong>finding comments/);
 let wordDownload=downloads.findLast(d=>d.name==='fixture-reviewed.docx');assert(wordDownload);assert.equal((await require('./docx')(await wordDownload.blob.arrayBuffer())).text,wordCopy);
 e.historyMode.onchange();assert(e.exportWord.disabled);assert.equal(e.wordReport.hidden,true);e.run.onclick();assert(!e.exportWord.disabled);
 finding(0);e.replacement.value='Configure project settings';e.replacement.oninput();previewApply();
 assert(!e.cards.innerHTML.includes('Body · Paragraph'));assert.match(e.docState.textContent,/Edited copy/);assert(bytes.equals(original));
 // Positive: a change that Word cannot track becomes a comment, and the summary lists it with its line.
 assert.equal(await e.exportWord.onclick(),true);assert.match(e.wordReport.innerHTML,/Added as a comment instead \(1\)/);assert.match(e.wordReport.innerHTML,/<li>Line 1 · /);
 wordDownload=downloads.findLast(d=>d.name==='fixture-reviewed.docx');assert.equal((await require('./docx')(await wordDownload.blob.arrayBuffer())).text,wordCopy);
 // Negative: with Don't export, nothing is downloaded and the change is listed.
 const beforeStop=downloads.length;e.wordFallbackStop.checked=true;e.wordFallbackStop.onchange();assert.equal(await e.exportWord.onclick(),false);
 assert.match(e.wordReport.innerHTML,/Word copy not exported\.<\/b> 1 change can’t be tracked in Word/);assert.equal(downloads.length,beforeStop);e.wordFallbackStop.checked=false;
 e.wordTracked.checked=false;e.wordTracked.onchange();assert.equal(await e.exportWord.onclick(),true);assert.match(e.wordReport.innerHTML,/not revised/);
 wordDownload=downloads.findLast(d=>d.name==='fixture-reviewed.docx');assert.equal((await require('./docx')(await wordDownload.blob.arrayBuffer())).text,wordCopy);
 e.saveCopy.onclick();
 const copy=downloads.findLast(d=>d.name==='fixture-reviewed.md');assert(copy);assert.equal(await copy.blob.text(),e.source.value);
 const log={changes:state('changeEvents')};assert.equal(log.changes.length,1);assert.equal(log.changes[0].status,'Applied');
 undoLastChange();assert.equal(e.source.value,wordCopy);assert(!e.cards.innerHTML.includes('Body · Paragraph'));
 const textBytes=Buffer.from('Use web site.');
 await e.file.onchange({target:{files:[{name:'notes.txt',size:textBytes.length,arrayBuffer:async()=>textBytes.buffer.slice(textBytes.byteOffset,textBytes.byteOffset+textBytes.length)}]}});
 finding(0);previewApply();e.saveCopy.onclick();
 assert(e.exportWord.disabled);assert.equal(e.exportWordCard.hidden,true);assert.equal(e.exportWordSlim.hidden,false);assert.equal(e.viewExport.dataset.source,'text');
 assert.equal(await downloads.findLast(d=>d.name==='notes-reviewed.txt').blob.text(),'Use website.');
 // Pasted text has no file name, so the review copy uses the product name.
 e.docClear.onclick();e.source.value='Paste a note.';e.source.oninput();e.saveCopy.onclick();
 assert.equal(await downloads.findLast(d=>d.name==='docstylelens-reviewed.md').blob.text(),'Paste a note.');assert(!downloads.some(d=>d.name.startsWith('mswsg')));
 console.log('Writer UI approval, rewrite, protection, stale preview, undo, AI, Word, and downloaded artifact checks passed');
})().catch(err=>{console.error(err);process.exitCode=1});
