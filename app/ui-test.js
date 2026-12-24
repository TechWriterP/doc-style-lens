const assert=require('node:assert/strict'),html=require('node:fs').readFileSync(process.argv[2]||'docstylelens.html','utf8');
const elements={},downloads=[];
const markup=html.split('<script>')[0];
const ids=[...markup.matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]);
assert.equal(new Set(ids).size,ids.length,'HTML IDs must be unique');
const declared=new Set(ids);
global.document={getElementById:k=>declared.has(k)?(elements[k]??={dataset:{},value:k==='vendor'?'All':'',selectedIndex:0,checked:false}):null,createElement:()=>({click(){downloads.push(this.download)}})};
global.confirm=()=>true;
require('node:vm').runInThisContext(html.split('<script>')[1].split('</script>')[0]);
// The app opens empty; these checks start from the sample document.
require('node:vm').runInThisContext("$('sample').onclick()");
assert.equal(elements.heading.textContent,'17 findings');assert.match(elements.boot.textContent,/Ready/);elements.sample.onclick();assert.equal(elements.heading.textContent,'17 findings');
elements.csv.onclick();elements.json.onclick();assert.deepEqual(downloads,['docstylelens-report.csv','docstylelens-report.json']);
elements.source.value='Click **Save**.';elements.source.oninput();assert(elements.csv.disabled);elements.run.onclick();assert.equal(elements.heading.textContent,'0 findings');
elements.profile.selectedIndex=1;elements.profile.onchange();elements.run.onclick();assert.equal(elements.heading.textContent,'1 finding');
elements.source.value='In order to check <img src=x onerror=alert(1)>';elements.run.onclick();assert(!elements.cards.innerHTML.includes('<img'));
console.log('UI handler smoke tests passed');
elements.profile.selectedIndex=0;elements.source.value='This service provides the ability to test.';elements.run.onclick();showPacket(0);
assert.equal(JSON.parse(elements.request.value).lines.length,1);
elements.reply.value=JSON.stringify({findings:[{id:'MSWSG-RULE-0008',line:1,before:'provides the ability to',change:'lets you',why:'Shorter wording.'}]});
elements.merge.onclick();assert(elements.cards.innerHTML.includes('lets you'));assert(elements.cards.innerHTML.includes('AI suggestion'));
elements.source.oninput();assert.equal(elements.request.value,'');assert.equal(elements.reply.value,'');
console.log('AI panel events passed');
elements.source.value='Use the table:\n| Job | State |\n|---|---|\n| One | Ready |';
elements.run.onclick();assert(elements.ruleChips.innerHTML.includes('Needs your input 3'));assert(elements.summary.innerHTML.includes('3 need your input'));assert(elements.summary.innerHTML.includes('Rules that use your answers in Check these yourself'));assert.match(elements.selfCount.textContent,/^\d+ checks? for this document$/);assert.match(elements.coverageLive.textContent,/^\d+ rules checked\. \d+ findings?\. 3 rules need your input\.$/);
elements.layoutInputs.onchange({target:{dataset:{line:'2',key:'distinctHeader'},value:'No'}});
assert(elements.ruleChips.innerHTML.includes('Needs your input 2'));assert(elements.cards.innerHTML.includes('MSWSG-RULE-0046'));
elements.audit.onclick();assert(downloads.includes('review-status.csv'));
aiPickRule('MSWSG-RULE-0029 · Table introduction punctuation');assert.deepEqual(Object.keys(JSON.parse(elements.request.value).rules),['MSWSG-RULE-0029']);
elements.source.value='New text';elements.source.oninput();assert(elements.audit.disabled);assert.equal(elements.reviewStale.hidden,false);assert.match(elements.reviewStaleText.innerHTML,/Text changed on line 1/);console.log('Status, focus, export and layout events passed')
;(async()=>{
 const bytes=require('node:fs').readFileSync('fixture.docx');
 const f={name:'fixture.docx',size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length)}
 await elements.file.onchange({target:{files:[f]}});
 assert.equal(elements.error.textContent,'');assert.equal(elements.heading.textContent,'10 findings');
 assert(elements.cards.innerHTML.includes('Table 1 · Row 2 · Column 2'));
 elements.source.value+='\nUpdated.';elements.source.oninput();elements.run.onclick();
 assert(!elements.cards.innerHTML.includes('Table 1 · Row 2 · Column 2'));
 console.log('Standalone Word import and stale location protection passed')
})().catch(e=>{console.error(e);process.exitCode=1})
