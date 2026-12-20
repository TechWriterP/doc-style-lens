'use strict';
// Accept all: review list, eligible findings, protection, overlap and stale handling, batch undo, and logging.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),elements={},downloads=[],blobs=new Map();
const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
global.document={getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,focus(){},setSelectionRange(start,end){this.selectionStart=start;this.selectionEnd=end}}:null,createElement:()=>({click(){downloads.push({name:this.download,blob:blobs.get(this.href)})}})};
global.confirm=()=>true;URL.createObjectURL=blob=>{const id='blob:'+blobs.size;blobs.set(id,blob);return id};URL.revokeObjectURL=()=>{};
vm.runInThisContext(html.split('<script>')[1].split('</script>')[0]);
// The app opens empty; these checks start from the sample document.
vm.runInThisContext("$('sample').onclick()");
const e=elements,state=name=>vm.runInThisContext(name),findings=()=>state('result').findings;
const input=text=>{e.source.value=text;e.source.oninput();e.run.onclick()};
const sample=e.source.value;

// Positive: the button counts the visible literal replacements; the dialog lists them all, selected.
assert.equal(e.bulkAccept.textContent,'Accept all (15)');assert.equal(e.bulkAccept.disabled,false);
e.bulkAccept.onclick();
assert.equal((e.bulkList.innerHTML.match(/data-bulk=/g)||[]).length,15);
assert.match(e.bulkSummary.textContent,/^15 of 15 suggested changes selected/);assert.match(e.bulkSummary.textContent,/2 findings need your judgment/);
assert.equal(e.bulkApply.textContent,'Apply 15 changes');
assert(e.bulkList.innerHTML.includes('<del>web site</del>'));assert(!e.bulkList.innerHTML.includes('List and table introductions'));
// Nothing changes until Apply.
assert.equal(e.source.value,sample);
e.bulkApply.onclick();
assert.equal(e.heading.textContent,'2 findings');assert.deepEqual(findings().map(f=>f.id).sort(),['MSWSG-RULE-0043','ORG-005']);
assert.match(e.toastMessage.textContent,/^Applied 15 changes\.$/);assert.equal(e.toastUndo.hidden,false);
assert(e.source.value.includes('To start, open the website. Click **Save**.'));assert(e.source.value.includes('Use Amazon EC2 and VMware for this example.'));
// Protected code, inline code, and link destinations are unchanged.
assert(e.source.value.includes('echo "AWS EC2 and multi-cloud"'));assert(e.source.value.includes('Keep `SAAS` and [this link](https://example.org/SAAS) intact.'));
assert.match(e.progressText.textContent,/^15 approved/);assert.equal(e.bulkAccept.disabled,true);
// Each change is logged separately with its approval method, and offsets replay to the same result.
(async()=>{
 const log={changes:state('changeEvents')};
 assert.equal(log.changes.length,15);assert(log.changes.every(c=>c.approval==='Accept all'&&c.status==='Applied'&&c.rule));
 let replay=sample;for(const c of log.changes){assert.equal(replay.slice(c.start,c.end),c.before);replay=replay.slice(0,c.start)+c.after+replay.slice(c.end)}
 assert.equal(replay,e.source.value);
 // One undo reverses the whole set.
 undoLast();assert.equal(e.source.value,sample);assert.equal(e.heading.textContent,'17 findings');assert.match(e.toastMessage.textContent,/Undid 15 changes/);
 assert.equal(state('changeHistory').length,0);assert(state('changeEvents').every(c=>c.status==='Undone'));
 assert.equal(undoLast(),false);

 // Positive: cleared items are not applied, and the selection controls work.
 e.bulkAccept.onclick();e.bulkSelectNone.onclick();assert.equal(e.bulkApply.disabled,true);assert.equal(e.bulkApply.textContent,'Apply 0 changes');
 e.bulkApply.onclick();assert.equal(e.source.value,sample);
 e.bulkSelectAll.onclick();assert.equal(e.bulkApply.textContent,'Apply 15 changes');
 e.bulkSelectNone.onclick();e.bulkList.onchange({target:{dataset:{bulk:'3'},checked:true}});assert.equal(e.bulkApply.textContent,'Apply 1 change');
 e.bulkApply.onclick();assert(e.source.value.includes('open the website.'));assert.equal(e.heading.textContent,'16 findings');undoLast();assert.equal(e.source.value,sample);

 // Positive: the list respects filters, so writers can accept a subset.
 e.findingFilters.onclick({target:{dataset:{filter:'src:Team'}}});assert.equal(e.bulkAccept.textContent,'Accept all (5)');
 e.bulkAccept.onclick();e.bulkApply.onclick();assert(!findings().some(f=>f.authority==='Team'&&quickReplacement(f)!==null));assert(findings().some(f=>f.id==='MSWSG-WORD-0142'));
 undoLast();assert.equal(e.source.value,sample);
 e.findingFilters.onclick({target:{dataset:{filter:'src:Team'}}});assert.equal(e.bulkAccept.textContent,'Accept all (15)');

 // Negative: ignored findings, editorial advice, and AI suggestions are never included.
 e.cards.onclick({target:{dataset:{ignore:'0'}}});assert.equal(e.bulkAccept.textContent,'Accept all (14)');
 e.bulkAccept.onclick();assert(!e.bulkList.innerHTML.includes('<del>multi-cloud</del>'));e.bulkApply.onclick();assert(e.source.value.includes('multi-cloud migration'));undoLast();undoLast();
 e.findingFilters.onclick({target:{dataset:{filter:'sev:Major'}}});assert.equal(e.bulkAccept.disabled,true);assert.equal(e.bulkAccept.textContent,'Accept all');
 e.findingFilters.onclick({target:{dataset:{filter:'sev:Major'}}});
 input('This service provides the ability to test.');showPacket(0);
 e.reply.value=JSON.stringify({findings:[{id:'MSWSG-RULE-0008',line:1,before:'provides the ability to',change:'lets you',why:'Shorter wording.'}]});e.merge.onclick();
 assert.equal(e.bulkAccept.disabled,true);const ai=findings().find(f=>f.origin==='AI suggestion');
 let outcome=acceptAll([ai]);assert.equal(outcome.applied.length,0);assert.match(outcome.skipped[0].reason,/judgment/);assert.equal(e.source.value,'This service provides the ability to test.');

 // Exceptions: stale findings, protected text, and overlapping ranges are skipped without partial edits.
 input('Use web site and multi-cloud.');const stale=findings().slice();e.source.value='Use the web site and multi-cloud.';
 outcome=acceptAll(stale);assert.equal(outcome.applied.length,0);assert.equal(outcome.skipped.length,2);assert(outcome.skipped.every(s=>/out of date/.test(s.reason)));assert.equal(e.source.value,'Use the web site and multi-cloud.');assert.match(e.toastMessage.textContent,/No changes applied/);
 input('Use web site and multi-cloud.');const [first]=findings();
 const overlap={...first,id:'MSWSG-WORD-0117',before:'web',column:first.column,change:'net'};
 outcome=acceptAll([first,overlap]);assert.equal(outcome.applied.length,1);assert.equal(outcome.skipped.length,1);assert.match(outcome.skipped[0].reason,/Overlaps/);assert.equal(e.source.value,'Use website and multi-cloud.');
 input('Select **Region** and web site.');const fake={...findings()[0],id:'ORG-002',before:'Select **Region**',column:1,change:'Choose **Area**'};fake.context=e.source.value;
 outcome=acceptAll([fake,...findings()]);assert(outcome.skipped.some(s=>/protected/i.test(s.reason)));assert(e.source.value.includes('**Region**'));assert(e.source.value.includes('website'));
 // A manual edit after Accept all prevents batch undo and keeps the source.
 input(sample);e.bulkAccept.onclick();e.bulkApply.onclick();e.source.value+='\nManual.';e.source.oninput();
 assert.equal(undoLast(),false);assert(e.source.value.endsWith('Manual.'));

 // Word: Accept all edits are ordinary approved changes; unsupported tracked edits are refused, comments still export.
 const bytes=fs.readFileSync('fixture.docx');
 await e.file.onchange({target:{files:[{name:'fixture.docx',size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length)}]}});
 assert.equal(e.heading.textContent,'10 findings');assert.equal(e.bulkAccept.textContent,'Accept all (8)');
 e.bulkAccept.onclick();e.bulkApply.onclick();assert.equal(e.heading.textContent,'2 findings');
 e.wordTracked.checked=true;e.wordComments.checked=true;// Changes that Word cannot track become comments; Don't export stops instead.
 assert.equal(await e.exportWord.onclick(),true,e.wordReport.innerHTML);assert.match(e.wordReport.innerHTML,/Added as a comment instead/);
 e.wordFallbackStop.checked=true;e.wordFallbackStop.onchange();assert.equal(await e.exportWord.onclick(),false);assert.match(e.wordReport.innerHTML,/Word copy not exported/);e.wordFallbackStop.checked=false;
 e.wordTracked.checked=false;e.wordTracked.onchange();assert.equal(await e.exportWord.onclick(),true,e.wordReport.innerHTML);assert.match(e.wordReport.innerHTML,/not revised/);
 assert(html.includes('<dialog id=bulkDialog'));
 console.log('Accept all review list, filters, exclusions, protection, overlap, stale, batch undo, change record, and Word checks passed');
})().catch(err=>{console.error(err);process.exitCode=1});
