const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),elements={},downloads=[],blobs=new Map();
const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
global.document={getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,focus(){},setSelectionRange(start,end){this.selectionStart=start;this.selectionEnd=end}}:null,createElement:()=>({click(){downloads.push({name:this.download,blob:blobs.get(this.href)})}})};
global.confirm=()=>true;URL.createObjectURL=blob=>{const id='blob:'+blobs.size;blobs.set(id,blob);return id};URL.revokeObjectURL=()=>{};
vm.runInThisContext(html.split('<script>')[1].split('</script>')[0]);
// The app opens empty; these checks start from the sample document.
vm.runInThisContext("$('sample').onclick()");
const e=elements,input=text=>{e.source.value=text;e.source.oninput();e.run.onclick()};
const sample=fs.readFileSync('context-sample.md','utf8');
(async()=>{
 const report=async()=>{e.json.onclick();return JSON.parse(await downloads.findLast(x=>x.name==='docstylelens-report.json').blob.text())};
 // Startup: the sample is reviewed with context checks. The Context view and the sign-off are gone.
 assert.equal(e.heading.textContent,'17 findings');assert(e.runContext.hidden);
 for(const id of ['viewContext','navContext','signoffPane','panelSignoff','signoffBadge','signoffDialog','editorialAssessments'])assert.equal(document.getElementById(id),null,id+' should be removed');
 // Automatic context checks (default): candidates join the Findings list with every review.
 input(sample);assert(e.runContext.disabled&&e.runContext.hidden);assert.match(e.contextStatus.textContent,/4 context findings added to the Findings list/);assert.match(e.contextChecks.innerHTML,/Procedure introductions<\/span><span class="cov-tag is-found">1 finding</);
 const automatic=e.heading.textContent;assert.equal(automatic,'5 findings');
 e.source.value=sample+'\n';e.source.oninput();assert.match(e.contextStatus.textContent,/run with every review/);e.run.onclick();assert.equal(e.heading.textContent,automatic);
 e.findingFilters.onclick({target:{dataset:{filter:'origin:Context pattern'}}});assert(e.cards.innerHTML.includes('Context pattern'));assert(e.cards.innerHTML.includes('Supporting lines: 1, 2'));
 e.cards.onclick({target:{dataset:{change:'1'}}});assert.equal(e.replacement.value,'');assert.equal(e.draftTitle.textContent,'Suggested draft');e.cancelChange.onclick();
 e.cards.onclick({target:{dataset:{related:'0'}}});assert.equal(e.source.value.slice(e.source.selectionStart,e.source.selectionEnd),'## Create a backup\nThis procedure explains how to create a backup.');
 // Exports: JSON keeps the context checks; CSV keeps context provenance.
 let r=await report();assert.equal(r.editorialReview.checks.length,4);assert.equal(r.editorialReview.patterns,true);assert(r.editorialReview.assessments.every(a=>a.state==='Not reviewed'));
 e.csv.onclick();const csv=await downloads.findLast(x=>x.name==='docstylelens-report.csv').blob.text();assert(csv.includes('editorialCheck'));assert(csv.includes('Context pattern'));assert(csv.includes('procedure-introduction'));
 // Context findings start from a suggested draft that still requires preview and approval.
 e.cards.onclick({target:{dataset:{change:'0'}}});assert.equal(e.replacement.value,'');assert.equal(e.source.value,sample+'\n');
 e.draftOptions.onclick({target:{dataset:{original:'true'}}});assert.equal(e.replacement.value,'This procedure explains how to create a backup.\n');assert(e.applyChange.disabled);
 e.replacement.value='';e.replacement.oninput();e.previewChange.onclick();assert(!e.applyChange.disabled);e.applyChange.onclick();assert(!e.source.value.includes('This procedure explains'));assert.match(e.contextStatus.textContent,/3 context findings added/);
 undoLastChange();assert.equal(e.source.value,sample+'\n');
 // Negative: a document without context patterns reports none.
 input('# Title\n\nThe service stores the settings.\n');assert.match(e.contextStatus.textContent,/No context findings/);
 // Exception: with the Settings toggle off, context patterns wait for the manual button in Coverage.
 e.contextAuto.checked=false;e.contextAuto.onchange({target:e.contextAuto});assert(!e.runContext.hidden);assert.match(e.contextStatus.textContent,/off in Settings/);
 input(sample);assert.equal(e.heading.textContent,'1 finding');assert(!e.runContext.disabled);assert.match(e.contextChecks.innerHTML,/Off in Settings/);
 const baseline=e.heading.textContent;e.runContext.onclick();assert(e.runContext.disabled);assert.match(e.contextStatus.textContent,/4 context findings added/);assert.equal(e.source.value,sample);
 const first=e.heading.textContent;e.runContext.onclick();assert.equal(e.heading.textContent,first);
 e.contextAuto.checked=true;e.contextAuto.onchange({target:e.contextAuto});
 // Profiles: Microsoft only excludes the team convention question from the JSON report.
 e.profile.selectedIndex=1;e.profile.onchange();e.run.onclick();const microsoft=await report();assert.equal(microsoft.editorialReview.assessments.length,6);assert(!microsoft.editorialReview.assessments.some(x=>x.rules.some(id=>id.startsWith('ORG-'))));
 e.source.value+='\nNew context.';e.source.oninput();assert(e.runContext.disabled);assert(e.json.disabled);
 // Prepared Word bytes are invalidated even if context changes only the findings. The Word copy has no sign-off comments.
 e.profile.selectedIndex=0;const bytes=fs.readFileSync('fixture.docx');
 await e.file.onchange({target:{files:[{name:'fixture.docx',size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length)}]}});
 e.contextAuto.checked=false;e.contextAuto.onchange({target:e.contextAuto});e.run.onclick();
 e.wordTracked.checked=true;e.wordComments.checked=true;assert.equal(await e.exportWord.onclick(),true,e.wordReport.innerHTML);
 e.runContext.onclick();assert.equal(e.wordReport.hidden,true);assert.equal(await e.exportWord.onclick(),true,e.wordReport.innerHTML);
 showPacket(0);e.reply.value=JSON.stringify({findings:[{id:'MSWSG-RULE-0008',line:2,before:'Configure',change:'Set up',why:'Check the action wording in this context.',relatedLines:[1,2]}]});e.merge.onclick();assert.match(e.aiResults.innerHTML,/1 suggestion added/);assert.equal(e.aiResults.hidden,false);assert.equal(e.wordReport.hidden,true);
 assert.equal(await e.exportWord.onclick(),true,e.wordReport.innerHTML);
 const word=await downloads.findLast(x=>x.name==='fixture-reviewed.docx').blob.arrayBuffer(),pkg=new (require('./zip'))(word),comments=await pkg.read('word/comments.xml');assert(comments.includes('AI suggestion'));assert(comments.includes('Supporting review-copy lines: 1, 2'));assert(!comments.includes('sign-off'));
 // Both the visible request and the source snapshot are reset on source edits.
 e.source.value+='\nUpdated.';e.source.oninput();assert.equal(e.request.value,'');assert.equal(e.reply.value,'');assert.equal(e.wordReport.hidden,true);assert(e.exportWord.disabled);
 assert.notEqual(baseline,first);assert.equal(first,automatic);console.log('Context checks, Coverage status, drafts, JSON/CSV exports, approval/undo, Settings toggle, profile separation, and Word invalidation checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
