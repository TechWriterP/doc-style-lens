'use strict';
// The Markdown editor with simulated page objects: toolbar changes follow the same path as typing, Preview stays safe,
// and approvals, exports, Word files, and stored settings keep their behavior. Layout and scrolling need a real browser.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),Preview=require('./preview');
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
function load(saved){
 const elements={},downloads=[],blobs=new Map(),handlers={},data=new Map(saved?[['docstylelens.settings',JSON.stringify(saved)]]:[]);
 const document={documentElement:{dataset:{}},getElementById:k=>ids.has(k)?elements[k]??={id:k,value:k==='vendor'?'All':'',dataset:{},attrs:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,setAttribute(n,v){this.attrs[n]=v},getAttribute(n){return this.attrs[n]},removeAttribute(n){delete this.attrs[n]},focus(){document.activeElement=this},select(){},setSelectionRange(a,b){this.selectionStart=a;this.selectionEnd=b}}:null,
  createElement:()=>({click(){downloads.push({name:this.download,blob:blobs.get(this.href)})}})};
 class U extends URL{static createObjectURL(b){const k='blob:'+blobs.size;blobs.set(k,b);return k}static revokeObjectURL(){}}
 const box={document,confirm:()=>true,console,setTimeout,clearTimeout,TextEncoder,TextDecoder,URL:U,Blob,Response,DecompressionStream,CompressionStream,structuredClone,queueMicrotask,atob,btoa,location:{protocol:'file:',hash:''},navigator:{},localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},addEventListener:(n,f)=>(handlers[n]??=[]).push(f)};
 const ctx=vm.createContext(box);vm.runInContext(html.split('<script>')[1].split('</script>')[0],ctx);
 return {e:elements,downloads,data,document,run:c=>vm.runInContext(c,ctx),asks:()=>{const ev={p:false,preventDefault(){this.p=true}};handlers.beforeunload.forEach(f=>f(ev));return ev.p}};
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let n=0;const check=async(name,fn)=>{try{await fn()}catch(err){err.message=name+': '+err.message;throw err}n++};
(async()=>{
 const p=load(),{e,run}=p,type=t=>{e.source.value=t;e.source.oninput()},press=a=>e.formatBar.onclick({target:{dataset:{format:a}}}),pick=s=>{const a=e.source.value.indexOf(s);e.source.setSelectionRange(a,a+s.length)};
 const key=(k,x={})=>{let stopped=false;e.source.onkeydown({key:k,preventDefault(){stopped=true},...x});return stopped};

 // Positive
 await check('start panel opens the live preview',()=>{
  assert.match(e.cards.innerHTML,/<button data-start=write>Write with live preview<\/button>/);assert.equal(e.formatBar.hidden,false);assert.equal(e.previewPane.hidden,true);
  e.cards.onclick({target:{dataset:{start:'write'}}});assert.equal(e.documentPaper.className,'paper is-split');assert.equal(e.previewPane.hidden,false);assert.equal(e.splitDivider.hidden,false);assert.equal(e.markdownLabel.textContent,'Markdown');assert.equal(p.document.activeElement.id,'source');assert.match(e.preview.innerHTML,/Nothing to preview/)});
 await check('typing updates the preview after a short wait, without a review',async()=>{type('# Title');assert(!e.preview.innerHTML.includes('<h1>'));await wait(200);assert.match(e.preview.innerHTML,/<h1>Title<\/h1>/);assert.equal(run('result'),null)});
 await check('toolbar changes the text, selects it, and returns focus',async()=>{e.tabPreview.focus();pick('Title');press('bold');assert.equal(e.source.value,'# **Title**');assert.deepEqual([e.source.selectionStart,e.source.selectionEnd],[4,9]);assert.equal(p.document.activeElement.id,'source');await wait(200);assert.match(e.preview.innerHTML,/<strong>Title<\/strong>/)});
 await check('shortcuts',()=>{assert.equal(key('b',{ctrlKey:true}),true);assert.equal(e.source.value,'# Title');assert.equal(key('I',{metaKey:true}),true);assert.equal(e.source.value,'# *Title*');key('i',{metaKey:true})});
 await check('typed in Compare, not approved, and unexported',()=>{e.sample.onclick();assert.equal(p.asks(),false);e.modeEdit.onclick();pick('web site');press('italic');assert.equal(run('changeEvents.length'),0);assert.equal(e.compareCount.textContent,'2');assert.equal(p.asks(),true);e.modeCompare.onclick();assert.match(e.compareSummary.textContent,/2 changes · 0 approved · 2 typed/);assert.match(e.compareBody.innerHTML,/cmp-typed/);e.modeEdit.onclick()});
 await check('findings are marked for a new review, and reports wait',()=>{assert.equal(e.reviewStale.hidden,false);assert.match(e.reviewStaleText.innerHTML,/Text changed on line 3/);assert.equal(e.csv.disabled,true);assert.equal(e.heading.textContent,'17 findings');e.run.onclick();assert.equal(e.csv.disabled,false);e.modeEdit.onclick()});
 await check('exported Markdown has the formatting',async()=>{e.saveCopy.onclick();const d=p.downloads.at(-1);assert.match(d.name,/-reviewed\.md$/);assert.match(await d.blob.text(),/open the \*web site\*/);assert.equal(p.asks(),false)});
 await check('approval and Undo keep working after formatting',async()=>{const before=e.source.value,i=run('result.findings.findIndex(f=>quickReplacement(f)!==null)');run('acceptFinding(result.findings['+i+'])');assert.notEqual(e.source.value,before);assert.equal(run('changeEvents.length'),1);await wait(200);assert(e.preview.innerHTML.includes('multicloud'));run('undoLast()');assert.equal(e.source.value,before);await wait(200);assert(e.preview.innerHTML.includes('multi-cloud'));
  run('acceptFinding(result.findings['+i+'])');press('bold');assert.equal(run('undoLastChange()'),false,'Undo of an approval waits when text was typed later')});
 await check('a formatting change cancels a pending proposal and an AI request',()=>{e.sample.onclick();run('showPacket(0)');assert.notEqual(e.request.value,'');run("proposeFinding(result.findings.find(f=>f.id==='ORG-005'))");assert.equal(e.changeEditor.hidden,false);e.modeEdit.onclick();pick('West');press('code');assert.equal(run('proposal'),null);assert.equal(e.changeEditor.hidden,true);assert.equal(e.request.value,'')});
 await check('source blocks match the preview elements',()=>{
  const text='---\ntitle: X\n---\n# A\n\nText\nmore\n\n- a\n\n  b\n- c\n\n[r]: https://a.example\n\n| a |\n|---|\n| 1 |\n\n```\nx\ny\n```\n<div>raw</div>\n\n> q\n\n***\n';
  assert.deepEqual(Preview.blocks(text).map(b=>[b.line,b.end,...b.rows]),[[0,3],[3,4],[5,7],[8,12,8,11],[15,18,15,17],[19,23],[23,24],[25,26],[27,28]]);
  assert.deepEqual(Preview.blocks('a\nb',{format:'TXT'}),[{line:0,end:2,rows:[]}]);assert.deepEqual(Preview.blocks(' \n'),[])});

 // Negative
 await check('a composition, other modifiers, and other keys are left alone',()=>{type('word');pick('word');for(const x of [{ctrlKey:true,isComposing:true},{ctrlKey:true,keyCode:229},{ctrlKey:true,shiftKey:true},{metaKey:true,altKey:true},{}])assert.equal(key('b',x),false);assert.equal(key('u',{ctrlKey:true}),false);assert.equal(e.source.value,'word')});
 await check('a command that changes nothing leaves the review current',()=>{type('| A |\n| --- |\n| 1 |');e.run.onclick();e.modeEdit.onclick();press('table');assert.match(e.toastMessage.textContent,/already in a table/);assert.equal(e.reviewStale.hidden,true)});
 await check('the toolbar and the shortcuts work only in Edit mode',()=>{e.modeReview.onclick();assert.equal(e.formatBar.hidden,true);const t=e.source.value;press('bold');key('b',{ctrlKey:true});assert.equal(e.source.value,t);e.modeEdit.onclick()});
 await check('scripts, handlers, links, images, and MDX stay inactive',async()=>{type('<script>x</script>\n\n<b onclick="x()">b</b> [x](javascript:x) ![r](https://r.example/a.png)\n\n<Card onOpen={x}/>\n\n- [ ] t');await wait(200);const h=e.preview.innerHTML;assert(!/<(script|img|b |Card|a )/i.test(h));assert.match(h,/preview-image/);assert.match(h,/disabled=""/)});

 // Exceptions
 await check('incomplete Markdown and text the parser refuses',()=>{for(const t of ['**','[a](','| a |\n|-','```','- [ ]','\\','<','~~~\n**','&#','![','👩‍💻 **ü'])assert.equal(typeof Preview.render(t),'string');const deep='> '.repeat(20000)+'<b>x';const out=Preview.render(deep);assert(out.includes('&lt;b&gt;x'));assert(!out.includes('<b>'))});
 await check('text files keep a plain preview and have no toolbar',async()=>{const f=t=>({name:'notes.txt',size:t.length,arrayBuffer:async()=>new TextEncoder().encode(t).buffer});await e.file.onchange({target:{files:[f('# not a heading')]}});e.modeEdit.onclick();assert.equal(e.formatBar.hidden,true);assert.equal(e.markdownLabel.textContent,'Text');assert.match(e.preview.innerHTML,/<pre class="preview-text"># not a heading<\/pre>/);assert.equal(key('b',{ctrlKey:true}),false);assert.equal(e.source.value,'# not a heading')});
 await check('MDX files show components as code',async()=>{const t='# Hi\n\n<Tabs>x</Tabs>';await e.file.onchange({target:{files:[{name:'a.mdx',size:t.length,arrayBuffer:async()=>new TextEncoder().encode(t).buffer}]}});e.modeEdit.onclick();assert.equal(e.formatBar.hidden,false);assert.match(e.preview.innerHTML,/<h1>Hi<\/h1>/);assert.match(e.preview.innerHTML,/&lt;Tabs&gt;/)});
 await check('Word: the preview says what it shows, and formatting removes locations and the prepared copy',async()=>{
  const b=fs.readFileSync('fixture.docx');await e.file.onchange({target:{files:[{name:'fixture.docx',size:b.length,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}]}});assert.equal(e.error.textContent,'');assert.equal(e.heading.textContent,'10 findings');
  e.modeEdit.onclick();assert.match(e.preview.innerHTML,/Markdown review copy, not the Word page layout/);assert.match(e.cards.innerHTML,/Table 1 · Row 2/);
  const revision=run('reviewRevision'),word=/[A-Za-z]{6,}/.exec(e.source.value)[0];pick(word);press('italic');assert.equal(run('imported'),null);assert(run('reviewRevision')>revision);e.run.onclick();assert.doesNotMatch(e.cards.innerHTML,/Table 1 · Row 2/)});
 await check('Clear returns to an empty editor',()=>{e.docClear.onclick();assert.equal(e.source.value,'');assert.equal(e.formatBar.hidden,false);assert.match(e.cards.innerHTML,/data-start=write/)});

 // Stored layout: only valid values are used, and nothing is stored when the writer turns the setting off.
 await check('layout is remembered without document text',()=>{type('Secret draft');e.syncScroll.onchange({target:{checked:true}});run('setSplit(62.4);saveSettings()');const s=JSON.parse(p.data.get('docstylelens.settings'));assert.deepEqual([s.syncScrolling,s.splitPercent],[true,62]);assert(!JSON.stringify(s).includes('Secret'));
  const q=load(s);assert.equal(q.run('splitPercent'),62);assert.equal(q.e.syncScroll.checked,true);assert.equal(q.run('previewOn'),false);
  for(const [split,sync] of [[5,'yes'],[95,1],['62',null],[50.5,{}],[null,undefined]]){const r=load({...s,splitPercent:split,syncScrolling:sync});assert.equal(r.run('splitPercent'),50);assert.equal(r.run('syncOn'),false)}
  e.rememberSettings.onchange({target:{checked:false}});assert.deepEqual(JSON.parse(p.data.get('docstylelens.settings')),{version:1,remember:false})});
 console.log(n+' Markdown editor scenarios passed: toolbar, shortcuts, preview, Compare, approvals, exports, file types, and stored layout');
})().catch(err=>{console.error(err);process.exit(1)});
