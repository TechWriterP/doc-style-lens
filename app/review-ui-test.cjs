'use strict';
// Annotated review, one-click accept, Ignore, shortcuts, and views in the standalone build.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),elements={},downloads=[],blobs=new Map();
const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
global.document={getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,focus(){},setSelectionRange(start,end){this.selectionStart=start;this.selectionEnd=end}}:null,createElement:()=>({click(){downloads.push({name:this.download,blob:blobs.get(this.href)})}})};
global.confirm=()=>true;URL.createObjectURL=blob=>{const id='blob:'+blobs.size;blobs.set(id,blob);return id};URL.revokeObjectURL=()=>{};
vm.runInThisContext(html.split('<script>')[1].split('</script>')[0]);
// The app opens empty; these checks start from the sample document.
vm.runInThisContext("$('sample').onclick()");
const e=elements,state=name=>vm.runInThisContext(name);
const input=text=>{e.source.value=text;e.source.oninput();e.run.onclick()};
const key=(k,tagName='BODY',extra={})=>workspaceKey({key:k,target:{tagName},preventDefault(){},...extra});
const sample=e.source.value;

// Startup opens the annotated review with one underline per finding and hatched protected lines.
assert.equal(e.heading.textContent,'17 findings');assert.equal(state('docMode'),'review');
assert.equal(e.annotated.hidden,false);assert.equal(e.source.hidden,true);
assert.equal((e.annotated.innerHTML.match(/<mark /g)||[]).length,17);
assert.equal((e.annotated.innerHTML.match(/class="ln is-skipped"/g)||[]).length,3);
assert.match(e.progressText.textContent,/0 approved · 0 ignored · 17 open/);
assert.match(e.findingFilters.innerHTML,/Major <b>1<\/b>/);assert.match(e.findingFilters.innerHTML,/Minor <b>12<\/b>/);assert.match(e.findingFilters.innerHTML,/Suggestion <b>4<\/b>/);
// Cards start collapsed: no finding is selected until the writer picks one.
assert.equal(state('activeKey'),'');assert(!e.cards.innerHTML.includes('is-active'));
// Edit mode shows the source field; Review mode returns to annotations.
e.modeEdit.onclick();assert.equal(e.source.hidden,false);assert.equal(e.annotated.hidden,true);e.modeReview.onclick();assert.equal(e.annotated.hidden,false);
// Untrusted text is escaped in the annotated view.
input('Use web site <img src=x onerror=alert(1)>.');e.modeReview.onclick();assert(!e.annotated.innerHTML.includes('<img'));assert(e.annotated.innerHTML.includes('&lt;img'));
input(sample);

// Positive: one-click accept applies a known literal replacement through the logged approval path.
assert.equal(quickReplacement(state('result').findings[0]),'multicloud');
e.cards.onclick({target:{dataset:{accept:'0'}}});
assert(e.source.value.includes('# Configure a multicloud migration.'));assert.equal(e.heading.textContent,'16 findings');
assert.match(e.toastMessage.textContent,/Accepted “multi-cloud” → “multicloud”/);assert.equal(e.toastUndo.hidden,false);
assert(e.annotated.innerHTML.includes('<ins title="Approved change. Previous text: multi-cloud">multicloud</ins>'));
assert.match(e.progressText.textContent,/1 approved/);assert.equal(state('changeEvents').at(-1).approval,'One-click accept');assert.equal(e.compareCount.textContent,'1');
// Ctrl/Cmd+Z undoes the approval; typing in a field does not trigger shortcuts.
key('z','BODY',{metaKey:true});assert.equal(e.source.value,sample);assert.equal(e.heading.textContent,'17 findings');
key('a','TEXTAREA');assert.equal(e.source.value,sample);
// Keyboard accept follows the active finding, then selection moves to the next one.
key('j');assert.equal(state('activeKey').split('\u0001')[0],'MSWSG-WORD-0117');key('j');key('j');assert.equal(state('activeKey').split('\u0001')[0],'MSWSG-RULE-0008');key('k');key('j');key('a');assert(e.source.value.includes('To start, open the web site.'));assert.equal(e.heading.textContent,'16 findings');
undoLastChange();assert.equal(e.source.value,sample);
// The change record keeps how each change was approved.
e.cards.onclick({target:{dataset:{accept:'0'}}});e.cards.onclick({target:{dataset:{change:'0'}}});e.previewChange.onclick();e.applyChange.onclick();
(async()=>{
 const log={changes:state('changeEvents')};
 assert.deepEqual(log.changes.filter(c=>c.status==='Applied').map(c=>c.approval),['One-click accept','Preview and approve']);assert.deepEqual(log.changes.filter(c=>c.status==='Undone').map(c=>c.approval),['One-click accept','One-click accept']);
 input(sample);

 // Negative: open-ended advice, context patterns, and AI suggestions never offer one-click accept.
 const findings=state('result').findings,advice=findings.findIndex(f=>f.id==='ORG-005');
 assert.equal(quickReplacement(findings[advice]),null);
 assert(!e.cards.innerHTML.includes('data-accept="'+advice+'"'));assert(e.cards.innerHTML.includes('Write a fix…'));
 acceptFinding(findings[advice]);assert.equal(e.source.value,sample);assert.equal(e.changeEditor.hidden,false);assert.equal(e.replacement.value,'Use the following table to find the action for each migration status:');assert.equal(e.source.value,sample);
 e.cancelChange.onclick();assert.equal(e.changeEditor.hidden,true);
 input('This service provides the ability to test.');showPacket(0);
 e.reply.value=JSON.stringify({findings:[{id:'MSWSG-RULE-0008',line:1,before:'provides the ability to',change:'lets you',why:'Shorter wording.'}]});e.merge.onclick();
 assert(e.cards.innerHTML.includes('Review AI suggestion'));assert(!e.cards.innerHTML.includes('data-accept'));
 const ai=state('result').findings.find(f=>f.origin==='AI suggestion');assert.equal(quickReplacement(ai),null);
 acceptFinding(ai);assert.equal(e.source.value,'This service provides the ability to test.');assert.match(e.writerMessage.textContent,/AI suggestion/);
 assert.equal(quickReplacement({origin:'Context pattern',id:'MSWSG-RULE-0008',before:'x',change:'y'}),null);

 // Exception: a stale finding or protected text cannot be accepted, and the source stays unchanged.
 input('Use web site.');const stale=state('result').findings[0];e.source.value='Use the web site.';
 acceptFinding(stale);assert.equal(e.source.value,'Use the web site.');assert.match(e.toastMessage.textContent,/text on this line changed/);
 input('Click **Save**, then select **Region**.');const before=e.source.value;
 for(const f of state('result').findings)if(quickReplacement(f)!==null&&f.before.includes('**'))acceptFinding(f);
 assert.equal(e.source.value,before);

 // Ignore hides findings in this session only. Reports leave ignored findings out unless the writer includes them.
 input(sample);e.cards.onclick({target:{dataset:{ignore:'0'}}});
 assert.match(e.toastMessage.textContent,/Reports leave it out, unless you include ignored findings/);
 assert.equal(e.heading.textContent,'17 findings');assert.match(e.notice.textContent,/^16 shown/);assert.match(e.progressText.textContent,/1 ignored · 16 open/);
 assert.match(e.findingFilters.innerHTML,/Ignored <b>1<\/b>/);assert.match(e.annotated.innerHTML,/class="sev-Minor is-ignored/);
 e.json.onclick();e.csv.onclick();
 let report=JSON.parse(await downloads.findLast(d=>d.name==='docstylelens-report.json').blob.text());assert.equal(report.findings.length,16);assert.equal(report.ignoredFindings,'excluded');
 assert.equal((await downloads.findLast(d=>d.name==='docstylelens-report.csv').blob.text()).trim().split('\r\n').length,17);assert.equal(e.ignoredCount.textContent,'1');assert.match(e.reportScope.textContent,/16 findings you haven’t ignored/);
 e.reportIgnored.checked=true;e.reportIgnored.onchange();assert.match(e.reportScope.textContent,/all 17 findings, including 1 you ignored/);e.json.onclick();e.csv.onclick();
 report=JSON.parse(await downloads.findLast(d=>d.name==='docstylelens-report.json').blob.text());assert.equal(report.findings.length,17);assert.equal(report.findings.filter(f=>f.ignored).length,1);
 const csvRows=(await downloads.findLast(d=>d.name==='docstylelens-report.csv').blob.text()).trim().split('\r\n');assert.equal(csvRows.length,18);assert(csvRows[0].endsWith(',"ignored"'));assert.equal(csvRows.filter(r=>r.endsWith(',"true"')).length,1);
 e.reportIgnored.checked=false;e.reportIgnored.onchange();
 undoLast();assert.match(e.notice.textContent,/^17 shown/);
 // Ignore rule covers every finding for that rule; the Ignored chip reveals them for Restore.
 const org1=state('result').findings.map((f,i)=>f.id==='ORG-001'?i:-1).filter(i=>i>=0);assert.equal(org1.length,2);
 e.cards.onclick({target:{dataset:{ignorerule:String(org1[0])}}});assert.match(e.notice.textContent,/^15 shown/);
 e.findingFilters.onclick({target:{dataset:{ignored:''}}});assert.match(e.notice.textContent,/^17 shown/);assert(e.cards.innerHTML.includes('data-restore'));
 e.findingFilters.onclick({target:{dataset:{ignored:''}}});
 // Approvals keep unrelated ignores; loading the sample clears session state.
 e.cards.onclick({target:{dataset:{accept:'0'}}});assert.match(e.progressText.textContent,/ approved · 2 ignored · 14 open/);assert.equal(e.heading.textContent,'16 findings');
 e.sample.onclick();assert.match(e.progressText.textContent,/0 approved · 0 ignored · 17 open/);
 // Severity chips filter the list without changing the heading.
 e.findingFilters.onclick({target:{dataset:{filter:'sev:Major'}}});assert.match(e.notice.textContent,/^1 shown/);assert.equal(e.heading.textContent,'17 findings');
 e.findingFilters.onclick({target:{dataset:{filter:'sev:Major'}}});assert.match(e.notice.textContent,/^17 shown/);
 key('i');assert.match(e.progressText.textContent,/0 ignored/);assert.notEqual(state('activeKey'),'');key('i');assert.match(e.progressText.textContent,/1 ignored/);key('i','INPUT');assert.match(e.progressText.textContent,/1 ignored/);undoLast();assert.match(e.progressText.textContent,/0 ignored/);

 // Views: unknown routes are refused, and the change editor returns to the review view.
 assert.equal(showRoute('missing'),false);assert.equal(showRoute('export'),true);assert.equal(e.viewExport.hidden,false);assert.equal(e.viewReview.hidden,true);
 assert.equal(document.title,'Export · Doc Style Lens');
 e.cards.onclick({target:{dataset:{change:'1'}}});assert.equal(e.viewReview.hidden,false);assert.equal(e.changeEditor.hidden,false);assert.equal(e.viewReview.dataset.tab,'findings');
 e.cancelChange.onclick();
 e.showContextFindings.onclick();assert.deepEqual([...state('findingFilter')],['origin:Context pattern']);assert.match(e.cards.innerHTML,/Try another filter/);
 assert(html.includes('<dialog id=shortcutHelp'));assert(html.includes('prefers-color-scheme:dark'));
 // Preview is an independent toggle, not a mode: Review shows formatted text with clickable findings.
 assert.equal(document.getElementById('modePreview'),null);assert.equal(document.getElementById('compareFormatted'),null);
 showRoute('review');input(sample);setDocMode('review');e.previewToggle.onclick();
 assert.equal(state('docMode'),'review');assert.equal(state('previewOn'),true);assert.equal(e.previewToggle.attrs?.['aria-pressed']??'true','true');
 assert.equal(e.preview.hidden,false);assert.equal(e.annotated.hidden,true);assert.equal(e.source.hidden,true);assert.equal(e.viewReview.dataset.preview,'true');
 assert.match(e.preview.innerHTML,/<h1>Configure a <mark data-f="\d+" class="sev-[A-Za-z]+[^"]*" title="[^"]*">multi-cloud<\/mark> migration/);assert.match(e.preview.innerHTML,/<table>/);
 assert.match(e.preview.innerHTML,/Underlines show findings/);assert.equal(e.heading.textContent,'17 findings');
 const previewMarks=new Set([...e.preview.innerHTML.matchAll(/<mark data-f="(\d+)"/g)].map(m=>m[1])).size;assert(previewMarks>=12&&previewMarks<=17,String(previewMarks));
 assert(!/[\uE000\uE001]/.test(e.preview.innerHTML));
 // Positive: approvals refresh the formatted text and keep Preview on.
 e.cards.onclick({target:{dataset:{accept:'0'}}});assert.equal(state('previewOn'),true);assert.match(e.preview.innerHTML,/<h1>Configure a multicloud migration/);
 // Negative: a passage cannot be selected in formatted Review; Edit with Preview can.
 e.rewriteSelection.onclick();assert.match(e.writerMessage.textContent,/Turn off Preview, or switch to Edit/);
 // Positive: selecting a finding keeps Review with Preview.
 e.cards.onclick({target:{dataset:{i:'0'}}});assert.equal(state('docMode'),'review');assert.equal(e.preview.hidden,false);
 // Positive: Edit with Preview shows the editor beside a live formatted preview.
 e.modeEdit.onclick();assert.equal(state('previewOn'),true);assert.equal(e.source.hidden,false);assert.equal(e.preview.hidden,false);assert.equal(e.documentPaper.className,'paper is-split');
 assert.match(e.preview.innerHTML,/Updates as you type/);assert(!e.preview.innerHTML.includes('<mark'));
 e.source.value='# Live title';e.source.oninput();await new Promise(r=>setTimeout(r,200));assert.match(e.preview.innerHTML,/<h1>Live title<\/h1>/);
 // Positive: Compare with Preview shows the formatted comparison, and the layout buttons wait for Preview to turn off.
 e.modeCompare.onclick();assert.equal(e.preview.hidden,true);assert.equal(e.compare.hidden,false);assert.match(e.compareBody.innerHTML,/cmp-formatted/);assert.equal(e.compareSide.disabled,true);assert.equal(e.compareOnly.disabled,true);
 // P toggles Preview in any mode; typing in a field does not.
 key('p');assert.equal(state('previewOn'),false);assert.equal(e.compareSide.disabled,false);assert(!e.compareBody.innerHTML.includes('cmp-formatted'));
 key('p','TEXTAREA');assert.equal(state('previewOn'),false);
 e.modeEdit.onclick();assert.equal(e.preview.hidden,true);assert.equal(e.documentPaper.className,'paper');
 e.modeReview.onclick();assert.equal(e.annotated.hidden,false);key('p');assert.equal(e.annotated.hidden,true);assert.equal(e.preview.hidden,false);
 // Exception: related lines need the line-numbered review, so Preview turns off for them.
 showRelated([1,2]);assert.equal(state('previewOn'),false);assert.equal(e.annotated.hidden,false);
 setPreview(true);
 input('Use web site <script>alert(1)</script> [x](javascript:alert(1)) ![i](https://example.com/i.png)');setDocMode('review');
 assert(!/<script|<a |<img/i.test(e.preview.innerHTML.replace(/<p class=preview-note>.*?<\/p>/,'')));assert(e.preview.innerHTML.includes('<mark'));
 const txt=Buffer.from('# Plain <b>text</b>');
 await e.file.onchange({target:{files:[{name:'notes.txt',size:txt.length,arrayBuffer:async()=>txt.buffer.slice(txt.byteOffset,txt.byteOffset+txt.length)}]}});
 setDocMode('review');assert.match(e.preview.innerHTML,/Plain text is shown without Markdown formatting/);assert.match(e.preview.innerHTML,/<pre class="preview-text"># Plain &lt;b&gt;text&lt;\/b&gt;<\/pre>/);setPreview(false);
 console.log('Annotated review, one-click accept, Ignore, severity filters, shortcuts, views, preview, and export scope checks passed');
})().catch(err=>{console.error(err);process.exitCode=1});
