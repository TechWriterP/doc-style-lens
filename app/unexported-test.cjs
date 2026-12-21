'use strict';
// Unexported changes: the page asks before it closes only when the review copy differs from text that exists elsewhere.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),elements={},handlers={};
const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
global.document={getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,focus(){},select(){},setSelectionRange(){},click(){}}:null,createElement:()=>({click(){}})};
global.addEventListener=(name,fn)=>{(handlers[name]??=[]).push(fn)};
global.confirm=()=>true;URL.createObjectURL=()=>'blob:1';URL.revokeObjectURL=()=>{};
const clip={blocked:false,async writeText(){if(this.blocked)throw Error('denied')},async readText(){return 'Pasted text.'}};
Object.defineProperty(globalThis,'navigator',{value:{clipboard:clip},configurable:true,writable:true});
vm.runInThisContext(html.split('<script>')[1].split('</script>')[0]);
const e=elements;let count=0;
const asks=(expected,why)=>{const ev={prevented:false,preventDefault(){this.prevented=true}};for(const fn of handlers.beforeunload)fn(ev);assert.equal(ev.prevented,expected,why);count++};
const type=text=>{e.source.value=text;e.source.oninput()};
const accept=()=>{const i=vm.runInThisContext('result').findings.findIndex(f=>f.id==='MSWSG-RULE-0008');e.cards.onclick({target:{dataset:{change:String(i)}}});e.previewChange.onclick();e.applyChange.onclick()};
(async()=>{
 // Negative: nothing to lose.
 asks(false,'empty start');type('   \n');asks(false,'blank text');type('');
 e.sample.onclick();asks(false,'unchanged sample');
 // Positive: an approved change, until it is undone.
 accept();asks(true,'approved change');vm.runInThisContext('undoLastChange()');asks(false,'undone change');
 // Export review copy and Copy keep the text; the next change asks again.
 accept();e.saveCopy.onclick();asks(false,'exported');type(e.source.value+' More.');asks(true,'typed after export');
 assert.equal(await e.docCopy.onclick(),true);asks(false,'copied');
 // Exception: a blocked copy and the CSV and JSON reports don't keep the text.
 type(e.source.value+' Again.');clip.blocked=true;await e.docCopy.onclick();clip.blocked=false;asks(true,'blocked copy');
 e.run.onclick();e.csv.onclick();e.json.onclick();asks(true,'reports only');
 // Clear, and text typed from nothing.
 e.docClear.onclick();asks(false,'cleared');type('New draft.');asks(true,'typed text');
 // Paste with the button, and paste with the keyboard over the whole document or into part of it.
 await e.docPaste.onclick();asks(false,'pasted with the button');
 e.source.selectionStart=0;e.source.selectionEnd=e.source.value.length;e.source.onpaste();type('Replaced by keyboard.');asks(false,'pasted over everything');
 e.source.selectionStart=e.source.selectionEnd=3;e.source.onpaste();type('Repinserted text');asks(true,'pasted into part');
 // Word: opening is not a change; an approved change is; the Word copy keeps it.
 const bytes=fs.readFileSync('fixture.docx');await e.file.onchange({target:{files:[{name:'fixture.docx',size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length)}]}});asks(false,'opened Word file');
 type(e.source.value+'\nTyped line.');e.run.onclick();asks(true,'changed Word text');
 e.wordTracked.checked=e.wordComments.checked=true;assert.equal(await e.exportWord.onclick(),true,e.wordReport.innerHTML);asks(false,'exported Word copy');
 console.log(count+' unexported-change scenarios passed');
})().catch(err=>{console.error(err);process.exitCode=1});
