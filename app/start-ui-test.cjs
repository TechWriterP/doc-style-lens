'use strict';
// Startup: the app opens with an empty document in Edit mode and a Start a review panel. The panel's buttons open a
// file, paste from the clipboard, or load the sample. Review content on an empty document explains what to do.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),elements={};
const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
let fileClicks=0;
global.document={getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,focus(){},select(){},setSelectionRange(){},click(){if(k==='file')fileClicks++}}:null,createElement:()=>({click(){}})};
global.confirm=()=>true;
const clip={text:'',failRead:false,async readText(){if(this.failRead)throw new Error('denied');return this.text}};
Object.defineProperty(globalThis,'navigator',{value:{clipboard:clip},configurable:true,writable:true});
vm.runInThisContext(html.split('<script>')[1].split('</script>')[0]);
const e=elements,state=n=>vm.runInThisContext(n),start=kind=>e.cards.onclick({target:{dataset:{start:kind},closest:()=>({dataset:{start:kind}})}});

(async()=>{
 // The page holds no sample text, and the start is empty, in Edit mode, with nothing reviewed.
 assert.match(html,/<textarea id=source [^>]*><\/textarea>/);
 assert.equal(e.source.value,'');assert.equal(state('docMode'),'edit');assert.equal(state('result'),null);
 assert.match(e.cards.innerHTML,/<div class=start-empty><h3>Start a review<\/h3>/);
 for(const kind of ['open','paste','sample'])assert.match(e.cards.innerHTML,new RegExp('data-start='+kind+'>'));
 assert.equal(e.notice.textContent,'No content to review.');assert.equal(e.heading.textContent,'Findings');
 assert.equal(e.documentLabel.textContent,'No document');assert.equal(e.stats.textContent,'');
 assert.equal(e.run.className,'');assert.equal(e.run.dataset.due,'false');
 assert.equal(e.csv.disabled,true);assert.equal(e.json.disabled,true);assert.equal(e.boot.textContent,'Ready.');
 // Negative: Review content on an empty document reviews nothing and says why.
 e.run.onclick();assert.equal(state('result'),null);assert.equal(e.error.textContent,'Enter content first.');assert.equal(state('docMode'),'edit');
 // Open file… opens the file chooser.
 start('open');assert.equal(fileClicks,1);
 // Load sample document reviews the sample: Ready, 17 findings, in Review mode.
 start('sample');assert.equal(e.source.value,state('example'));assert.equal(state('result.findings.length'),17);assert.equal(state('docMode'),'review');
 assert.equal(e.documentLabel.textContent,'Sample document');assert.equal(e.stats.textContent,'92 words · 23 lines');
 // An edit keeps the sample's name while one of its lines remains. Negative: replacing every line makes it pasted text.
 e.source.value=state('example').replace('web site','website');e.source.oninput();assert.equal(e.documentLabel.textContent,'Sample document');
 e.source.value='Click **Save**.';e.source.oninput();assert.equal(e.documentLabel.textContent,'Pasted text');
 // Exception: emptying the document forgets the sample, so typed text afterward isn't called the sample.
 e.source.value='';e.source.oninput();assert.equal(e.documentLabel.textContent,'No document');
 e.source.value=state('example');e.source.oninput();assert.equal(e.documentLabel.textContent,'Pasted text');
 start('sample');
 // The judgment-check link appears with a review and stays after a re-run.
 assert.equal(e.selfLinkWrap.hidden,false);assert.match(e.selfLink.textContent,/^Check \d+ yourself$/);
 e.source.value=e.source.value+' ';e.source.oninput();e.run.onclick();assert.equal(e.selfLinkWrap.hidden,false);
 // Clear returns to the start panel.
 e.docClear.onclick();assert.equal(e.source.value,'');assert.match(e.cards.innerHTML,/Start a review/);assert.equal(state('docMode'),'edit');
 // Paste text reviews the clipboard text.
 clip.text='In order to start, open the web site.';await start('paste');
 assert.equal(e.source.value,clip.text);assert(state('result.findings.length')>0);assert.equal(e.documentLabel.textContent,'Pasted text');
 // Exception: a blocked clipboard leaves the document in Edit mode with a message.
 e.docClear.onclick();clip.failRead=true;await start('paste');assert.equal(e.source.value,'');assert.equal(state('docMode'),'edit');assert.match(e.toastMessage.textContent,/blocked clipboard access/);
 // Typing into the empty document and reviewing works without the start panel.
 e.source.value='Click **Save**.';e.source.oninput();assert.equal(e.run.className,'primary');e.run.onclick();assert.equal(state('docMode'),'review');assert(!e.cards.innerHTML.includes('Start a review'));
 console.log('Empty start, start panel, sample, paste, open, and empty review checks passed.');
})().catch(err=>{console.error(err);process.exit(1)});
