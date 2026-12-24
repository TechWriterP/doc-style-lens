'use strict';
// Simulated UI checks cover draft lifecycle and review isolation. Browser tests cover DOM selection and conversion.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('docstylelens.html','utf8'),ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
const elements={},downloads=[],blobs=new Map(),handlers={},data=new Map();
const document={documentElement:{dataset:{}},getElementById:k=>ids.has(k)?elements[k]??={id:k,value:k==='vendor'?'All':'',dataset:{},attrs:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,setAttribute(n,v){this.attrs[n]=v},removeAttribute(n){delete this.attrs[n]},focus(){document.activeElement=this;this.onfocus?.()},select(){this.selectionStart=0;this.selectionEnd=this.value.length},setSelectionRange(a,b){this.selectionStart=a;this.selectionEnd=b}}:null,createElement:()=>({click(){downloads.push({name:this.download,blob:blobs.get(this.href)})}})};
class U extends URL{static createObjectURL(b){const key='blob:'+blobs.size;blobs.set(key,b);return key}static revokeObjectURL(){}}
const context=vm.createContext({document,confirm:()=>true,console,setTimeout,clearTimeout,performance,TextEncoder,TextDecoder,URL:U,Blob,Response,DecompressionStream,CompressionStream,structuredClone,queueMicrotask,atob,btoa,location:{protocol:'file:',hash:''},navigator:{},localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},addEventListener:(name,fn)=>(handlers[name]??=[]).push(fn)});
vm.runInContext(html.split('<script>')[1].split('</script>')[0],context);const run=code=>vm.runInContext(code,context),e=elements;
const asks=()=>{const event={prevented:false,preventDefault(){this.prevented=true}};handlers.beforeunload.forEach(fn=>fn(event));return event.prevented};
let n=0;const check=async(name,fn)=>{try{await fn();n++}catch(error){error.message=name+': '+error.message;throw error}};
const type=s=>{e.composeMarkdown.value=s;e.composeMarkdown.oninput()};
// The draft actions are icons with names and tooltips; Review draft, the main action, keeps its label.
{const bar=html.match(/<div class=compose-actions[^>]*>([\s\S]*?)<\/div>/)[1],buttons=[...bar.matchAll(/<button ([^>]*)>([\s\S]*?)<\/button>/g)];
 assert.deepEqual(buttons.map(b=>b[1].match(/aria-label="([^"]+)"/)?.[1]??b[2]),['New draft','Open Markdown…','Copy Markdown','Export Markdown','Review draft']);
 for(const [,attrs,body] of buttons.slice(0,4)){assert.match(attrs,/title="[^"]+"/);assert.equal(body.replace(/<svg[\s\S]*?<\/svg>/g,'').trim(),'',attrs)}}
// The formatting controls are icons: each button has an accessible name and a tooltip, and no visible word label.
{const bar=html.match(/<div id=composeToolbar[^>]*>([\s\S]*?)<\/div>/)[1],buttons=[...bar.matchAll(/<button ([^>]*)>([\s\S]*?)<\/button>/g)];
 assert.deepEqual(buttons.map(b=>b[1].match(/aria-label="([^"]+)"/)?.[1]),['Bold','Italic','Inline code','Code block','Bulleted list','Numbered list','Block quote','Link','Table','Undo','Redo']);
 for(const [,attrs,body] of buttons){assert.match(attrs,/title="[^"]+"/);assert.equal(body.replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<(b|i) aria-hidden=true>[BI]<\/\1>/,'').trim(),'',attrs)}}
(async()=>{
 await check('separate empty draft and route',()=>{run("showRoute('create')");assert.equal(e.viewCreate.hidden,false);assert.equal(e.composeReview.title,'Write or open a draft to review it');assert.equal(e.viewReview.hidden,true);assert.equal(e.composeMarkdown.value,'');assert.equal(e.composeReview.disabled,true);assert.equal(asks(),false)});
 await check('Markdown changes rich text without running review',()=>{type('# Title');run('composeFlush()');assert.match(e.composeRich.innerHTML,/<h1>Title<\/h1>/);assert.equal(e.source.value,'');assert.equal(run('result'),null);assert.equal(asks(),true)});
 await check('formatting acts on draft only',()=>{e.composeMarkdown.focus();e.composeMarkdown.setSelectionRange(2,7);run("composeFormat('bold')");assert.equal(e.composeMarkdown.value,'# **Title**');assert.equal(e.source.value,'');assert.equal(run('changeEvents.length'),0)});
 await check('undo and redo share draft history',()=>{e.composeUndo.onclick();assert.equal(e.composeMarkdown.value,'# Title');e.composeRedo.onclick();assert.equal(e.composeMarkdown.value,'# **Title**')});
 await check('undo and redo place the cursor at the change',()=>{
  const end=(a,b)=>run('composeChangeEnd('+JSON.stringify(a)+','+JSON.stringify(b)+')');
  for(const [a,b,want] of [['same','same',null],['','abc',3],['abc','',0],['One XTwo','One Two',4],['One Two','One XTwo',5],['aaa','aa',2],['One\nNew\nTwo','One\nTwo',3],['a\n\nb','a\nb',1],['\n\nb','\nb',0]])assert.equal(end(a,b),want,JSON.stringify([a,b]));
  e.composeUndo.onclick();assert.equal(e.composeMarkdown.selectionStart,run("composeChangeEnd('# **Title**','# Title')"));e.composeRedo.onclick();assert.equal(e.composeMarkdown.selectionStart,run("composeChangeEnd('# Title','# **Title**')"));
 });
 await check('toolbar buttons leave the editor focused but the heading list can open',()=>{const press=button=>{let stopped=false;e.composeToolbar.onmousedown({target:{closest:s=>s==='button'&&button?{}:null},preventDefault(){stopped=true}});return stopped};assert.equal(press(true),true);assert.equal(press(false),false)});
 await check('undo cancels a pending Markdown redraw',()=>{type('Pending edit');e.composeUndo.onclick();assert.equal(run('composeTimer'),0);assert.equal(e.composeMarkdown.value,'# **Title**')});
 await check('composition waits for commit',()=>{e.composeMarkdown.oncompositionstart();type('日本語');assert.equal(run('composeHistory[composeHistoryAt]'),'# **Title**');e.composeMarkdown.oncompositionend();assert.equal(run('composeHistory.at(-1)'),'日本語')});
 await check('native composition shortcuts are not intercepted',()=>{let prevented=false;e.composeMarkdown.onkeydown({key:'z',ctrlKey:true,isComposing:true,preventDefault(){prevented=true}});assert.equal(prevented,false)});
 await check('draft stays when navigating',()=>{run("showRoute('settings');showRoute('create')");assert.equal(e.composeMarkdown.value,'日本語')});
 await check('new draft cancellation keeps source and history',()=>{run('confirm=()=>false');e.composeNew.onclick();assert.equal(e.composeMarkdown.value,'日本語');assert.equal(asks(),true)});
 await check('blocked clipboard selects Markdown and retains dirty state',async()=>{await e.composeCopy.onclick();assert.equal(document.activeElement.id,'composeMarkdown');assert.equal(e.composeMarkdown.selectionEnd,e.composeMarkdown.value.length);assert.equal(asks(),true)});
 await check('exports exact Markdown and clears warning',async()=>{e.composeExport.onclick();assert.equal(downloads.at(-1).name,'document.md');assert.equal(await downloads.at(-1).blob.text(),'日本語');assert.equal(asks(),false)});
 await check('erasing exported content is still an unexported draft change',()=>{type('');assert.equal(asks(),true)});
 await check('new draft resets only draft',()=>{run('confirm=()=>true');e.sample.onclick();const review=e.source.value;e.composeNew.onclick();assert.equal(e.composeMarkdown.value,'');assert.equal(e.source.value,review);assert.equal(asks(),false)});
 await check('review handoff can be declined',()=>{e.source.value='Existing review document';e.source.oninput();type('A new web site.');assert.equal(e.composeReview.disabled,false);assert.equal(e.composeReview.title,'Send a copy of the draft to Review');run('confirm=()=>false');e.composeReview.onclick();assert.notEqual(e.source.value,e.composeMarkdown.value);assert.equal(asks(),true)});
 await check('review handoff makes a copy without marking it exported',()=>{run('confirm=()=>true');e.composeReview.onclick();assert.equal(e.source.value,'A new web site.');assert.equal(e.composeMarkdown.value,'A new web site.');assert.equal(asks(),true);assert.equal(run('result.findings.length'),1)});
 await check('review edits do not replace creation draft',()=>{e.source.value='Review edit';e.source.oninput();assert.equal(e.composeMarkdown.value,'A new web site.')});
 await check('invalid import does not alter draft',async()=>{await e.composeFile.onchange({target:{files:[{name:'bad.html',size:20}],value:'x'}});assert.equal(e.composeMarkdown.value,'A new web site.');assert.match(e.composeStatus.textContent,/Choose a Markdown/) });
 await check('stale async import does not overwrite typing',async()=>{let resolve;const reading=new Promise(r=>resolve=r),pending=e.composeFile.onchange({target:{files:[{name:'new.md',size:20,text:()=>reading}],value:'x'}});type('Typed during import');resolve('Imported');await pending;assert.equal(e.composeMarkdown.value,'Typed during import');assert.match(e.composeStatus.textContent,/changed while/) });
 await check('import normalizes line endings and resets history',async()=>{await e.composeFile.onchange({target:{files:[{name:'new.mdx',size:20,text:async()=>'# Imported\r\nText'}],value:'x'}});assert.equal(e.composeMarkdown.value,'# Imported\nText');assert.equal(run('composeName'),'new.mdx');assert.equal(run('composeHistory.length'),1)});
 await check('export keeps a Markdown or MDX file name and gives other drafts .md',()=>{const saved=run('[$("composeMarkdown").value,composeName]');for(const [name,want] of [['a.mdx','a.mdx'],['A.MDX','A.MDX'],['a.md','a.md'],['a.markdown','a.markdown'],['a.txt','a.md'],['notes.v2.txt','notes.v2.md'],['a','a.md']]){run('composeSet("x",'+JSON.stringify(name)+')');e.composeExport.onclick();assert.equal(downloads.at(-1).name,want)}run('composeSet("x")');e.composeExport.onclick();assert.equal(downloads.at(-1).name,'document.md');run('composeSet('+JSON.stringify(saved[0])+','+JSON.stringify(saved[1])+')')});
 await check('Create save shortcut exports draft',()=>{run("showRoute('create')");type('# Saved');let prevented=false;run("workspaceKey({key:'s',ctrlKey:true,target:{tagName:'TEXTAREA'},preventDefault(){}})");assert.equal(downloads.at(-1).name,'new.mdx');assert.equal(run('composeDirty()'),false)});
 await check('draft content is absent from remembered settings',()=>{run('saveSettings()');for(const value of data.values())assert(!value.includes('Imported')&&!value.includes('# Saved'))});
 await check('a long rich text draft waits for a pause but every action uses the newest text',async()=>{
  run("confirm=()=>true;globalThis.savedRead=Compose.read;globalThis.richText='';Compose.read=()=>richText");
  const long='Open the web site. '.repeat(1200),rich=s=>{context.richText=s;e.composeRich.oninput()},shown=()=>e.composeMarkdown.value;
  run('composeSet('+JSON.stringify(long)+')');rich(long+'A');assert.equal(shown(),long);assert.equal(run('composeText()'),long+'A');assert.equal(run('composeDirty()'),true);assert.match(e.composeStatus.textContent,/unexported/);
  await new Promise(r=>setTimeout(r,400));assert.equal(shown(),long+'A');assert.equal(run('composeWaiting'),null);
  rich(long+'AB');e.composeExport.onclick();assert.equal(await downloads.at(-1).blob.text(),long+'AB');assert.equal(run('composeDirty()'),false);
  rich(long+'ABC');e.composeUndo.onclick();assert.equal(shown(),long+'AB');await new Promise(r=>setTimeout(r,400));assert.equal(shown(),long+'AB','a canceled update must not come back');
  e.composeRedo.onclick();assert.equal(shown(),long+'ABC');
  rich(long+'D');e.composeMarkdown.focus();assert.equal(shown(),long+'D');
  rich(long+'E');e.composeReview.onclick();assert.equal(e.source.value,long+'E');
  rich(long+'F');run("composeSet('New')");await new Promise(r=>setTimeout(r,400));assert.equal(shown(),'New');
  Object.defineProperty(e.composeMarkdown,'offsetHeight',{configurable:true,get(){const end=performance.now()+120;while(performance.now()<end);return 0}});
  run('composeSet('+JSON.stringify(long)+')');rich(long+'G');await new Promise(r=>setTimeout(r,500));assert.equal(shown(),long+'G');assert(run('composePause')>=480&&run('composePause')<=3000,'a slow update lengthens the pause');delete e.composeMarkdown.offsetHeight;
  rich('Short');assert.equal(shown(),'Short');run('Compose.read=savedRead');
 });
 run('composeFlush()');console.log(n+' creation draft lifecycle, review isolation, and export simulations passed');
})().catch(error=>{console.error(error);process.exitCode=1});
