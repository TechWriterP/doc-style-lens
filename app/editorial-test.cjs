const assert=require('node:assert/strict'),fs=require('node:fs'),review=require('./engine'),db=require('./inventory'),Editorial=require('./editorial'),{contextPacket,mergeContext}=require('./context');
let count=0;
function test(name,fn){fn();count++}
function scan(text,opt={},doc=null){return Editorial.scan(review(text,db,opt),db,text,doc)}
const contextual=r=>r.findings.filter(f=>f.origin==='Context pattern');
const has=(text,key,opt={})=>contextual(scan(text,opt)).some(f=>f.editorialCheck===key);
test('redundant introduction',()=>assert(has('## Create a backup\nThis procedure explains how to create a backup.','procedure-introduction')));
test('useful introduction is retained',()=>assert(!has('## Create a backup\nThis procedure explains how to create a backup before an upgrade.','procedure-introduction')));
test('prerequisite exception',()=>assert(!has('## Create a backup\nBefore you begin, verify the backup destination.','procedure-introduction')));
test('Setext heading',()=>assert(has('Create a backup\n---------------\nThis topic shows how to create a backup.','procedure-introduction')));
test('protected heading cannot be compared through its masked gaps',()=>assert(!has('## Create **Backup A**\nThis procedure explains how to create **Backup B**.','procedure-introduction')));
test('repeated adjacent steps',()=>assert(has('1. Open Settings.\n2. Open Settings.','repeated-step')));
test('different literal labels are distinct actions',()=>assert(!has('1. Click **Save**.\n2. Click **Apply**.','repeated-step')));
test('required repetition exception',()=>assert(!has('Repeat these steps for each account:\n1. Open Settings.\n2. Open Settings.','repeated-step')));
test('intervening actions prevent duplicate-step inference',()=>assert(!has('1. Open Settings.\n   - Check the state.\n2. Open Settings.','repeated-step')));
test('protected entire action is excluded',()=>assert(!has('1. Open Settings.\n2. Open Settings.','repeated-step',{protectedTerms:['Open Settings']})));
test('sibling actions mixed with system statements',()=>assert(has('- Create an account.\n- The service stores the settings.','sibling-phrasing')));
test('parallel action list',()=>assert(!has('- Create an account.\n- Configure the account.','sibling-phrasing')));
test('intentional action and result exception',()=>assert(!has('Actions and expected results:\n- Create an account.\n- The service stores the settings.','sibling-phrasing')));
test('nested items are not compared with parents',()=>assert(!has('- Create an account.\n  - The service stores the settings.\n- Configure the account.','sibling-phrasing')));
const locations='1. In the Settings pane, enter a name.\n   On the Overview page, click Save.\n2. Close the window.';
test('actions in different locations',()=>assert(has(locations,'action-locations')));
test('short actions in the same location',()=>assert(!has(locations.replace('Overview page','Settings pane'),'action-locations')));
test('same-location reference exception',()=>assert(!has(locations.replace('Overview page','same pane'),'action-locations')));
test('masked code and MDX never become contextual instructions',()=>{
 for(const text of ['```md\n1. Open Settings.\n2. Open Settings.\n```','<script>\n1. Open Settings.\n2. Open Settings.\n</script>','import { x } from "module";'])assert.equal(contextual(scan(text)).length,0);
});
test('no deduplication changes to existing pattern findings',()=>{
 const text='## Create a backup\nThis procedure explains how to create a backup.';const base=review(text,db),before=JSON.stringify(base.findings);scan(text);assert.equal(JSON.stringify(base.findings),before);
});
test('idempotent review and stable supporting coordinates',()=>{
 const text='1. Open Settings.\n2. Open Settings.',r=scan(text),before=JSON.stringify(r);Editorial.scan(r,db,text);assert.equal(JSON.stringify(r),before);
 const f=contextual(r)[0];assert.deepEqual(f.relatedLines,[1,2]);assert.equal(text.split('\n')[f.line-1].slice(f.column-1,f.column-1+f.before.length),f.before);assert.equal(f.confidence,'Review');assert.equal(r.execution.find(x=>x.id===f.id).status,'Requires verification');
});
test('writer decisions are separate from automated statuses',()=>{
 const r=scan('1. Open Settings.\n2. Open Settings.'),execution=JSON.stringify(r.execution);
 Editorial.assess(r,'completion','Verified by writer','Product saves automatically.');assert.equal(JSON.stringify(r.execution),execution);assert.equal(r.editorialReview.assessments.find(a=>a.key==='completion').origin,'Writer assessment');
 assert.throws(()=>Editorial.assess(r,'completion','Passed'),/assessment/);assert.throws(()=>Editorial.assess(r,'completion','Not reviewed','x'.repeat(2001)),/assessment/);
});
test('Microsoft-only assessments exclude team conventions',()=>{
 const r=scan('Use this content.',{team:false});assert.equal(r.editorialReview.assessments.length,6);assert(!r.editorialReview.assessments.some(a=>a.rules.some(id=>id.startsWith('ORG-'))));
 assert.equal(scan('Use this content.').editorialReview.assessments.length,7);
});
test('Word story boundaries are retained',()=>{
 const text='## Create a backup\nThis procedure explains how to create a backup.',doc={locations:[{section:'Body',location:'Body · Paragraph 1'},{section:'header1',location:'header1 · Paragraph 1'}]};assert.equal(contextual(scan(text,{},doc)).length,0);
});
test('bound AI request rejects changes elsewhere in the source',()=>{
 const text='This service provides the ability to test.\nKeep the current behavior.',r=review(text,db),p=contextPacket(r,db,0,null,text);
 assert.throws(()=>mergeContext(r,db,p,{findings:[]},text.replace('current','planned')),/out of date/);
});
test('bound AI request rejects packet or profile mutation',()=>{
 const text='Use this content.',r=review(text,db),p=contextPacket(r,db,0,null,text);p.instruction+=' Changed.';assert.throws(()=>mergeContext(r,db,p,{findings:[]},text),/out of date/);
 const r2=review(text,db),p2=contextPacket(r2,db,0,null,text);r2.profile='Microsoft';assert.throws(()=>mergeContext(r2,db,p2,{findings:[]},text),/out of date/);
});
test('AI boundary context is read-only and supporting lines are validated',()=>{
 const text=[...Array.from({length:6},(_,i)=>'Background '+i+' '+('word '.repeat(82))), 'Previous instruction.', '## Continue the task','This service provides the ability to test.'].join('\n'),r=review(text,db),p=contextPacket(r,db,1,null,text);
 assert(p.nearbyContext.some(x=>x.text==='Previous instruction.'));assert(p.structure.length);assert(p.headings.length);
 const f={line:9,id:'MSWSG-RULE-0008',before:'provides the ability to',change:'lets you',why:'Shorter wording.',relatedLines:[7,9]};
 assert.equal(mergeContext(r,db,p,{findings:[{...f,line:7,before:'Previous instruction.',change:'Continue.'}]},text).accepted,0);
 assert.equal(mergeContext(r,db,p,{findings:[{...f,relatedLines:[999]}]},text).accepted,0);
 assert.equal(mergeContext(r,db,p,{findings:[f]},text).accepted,1);assert.deepEqual(r.findings.find(x=>x.origin==='AI suggestion').relatedLines,[7,9]);
});
test('long lines are omitted and explicitly recorded',()=>{
 const text='x'.repeat(4300)+'\nThis service provides the ability to test.',r=review(text,db),p=contextPacket(r,db,0,null,text);assert.deepEqual(p.omittedLines,[1]);assert.equal(p.lines.length,1);
 mergeContext(r,db,p,{findings:[]},text);assert.match(r.aiStatus,/1 long lines were omitted/);
});
test('no reviewable AI input never counts as a received review',()=>{
 const text='```\nSecret data.\n```',r=review(text,db),p=contextPacket(r,db,0,null,text);assert.equal(p.lines.length,0);assert.throws(()=>mergeContext(r,db,p,{findings:[]},text),/No reviewable/);
});
test('CLI context is opt-in and respects the Microsoft profile',()=>{
 const {execFileSync}=require('node:child_process'),text='1. Open Settings.\n2. Open Settings.';
 const run=args=>JSON.parse(execFileSync(process.execPath,['cli.js','-',...args],{input:text,encoding:'utf8'}));
 assert(!run([]).editorialReview);const r=run(['--context','--microsoft']);assert.equal(contextual(r).length,1);assert.equal(r.editorialReview.assessments.length,6);
});
(async()=>{
 const ZIP=require('./zip'),wordImport=require('./docx'),WordExport=require('./word-export'),pkg=new ZIP(fs.readFileSync('fixture.docx'));
 const bytes=pkg.write({'word/document.xml':'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>1. Open Settings.</w:t></w:r></w:p><w:p><w:r><w:t>2. Open Settings.</w:t></w:r></w:p></w:body></w:document>'}),doc=await wordImport(bytes),r=Editorial.scan(review(doc.text,db,{documentInfo:doc}),db,doc.text,doc);
 const candidate=contextual(r)[0];assert.equal(candidate.location,'Body · Paragraph 2');
 const output=await WordExport.prepare({bytes,doc},[],doc.text,[candidate],{comments:true,author:'Test Reviewer'}),comments=await new ZIP(output.bytes).read('word/comments.xml');
 assert(comments.includes('Context pattern'));assert(comments.includes('Supporting review-copy lines: 1, 2'));assert.equal((await wordImport(output.bytes)).text,doc.text);count++;
 // Sign-off passages and hints.
 const lines=(r,key)=>r.editorialReview.assessments.find(a=>a.key===key).passages.map(p=>[p.line,p.end]),hint=(r,key)=>r.editorialReview.assessments.find(a=>a.key===key).hint;
 test('passages: procedures, lists, tables, introductions, actors',()=>{
  const text='## Deploy the app\nUse this procedure when the build passes.\n\n1. Open **Pipelines**.\n2. Select the build, and then select **Deploy**.\n3. Close the window.\n\n## Regions\n\nThe following table lists the regions:\n\n| Region | Endpoint |\n|---|---|\n| East | e.example |\n\n- Alpha\n- Beta',r=scan(text);
  assert.deepEqual(lines(r,'starting-context'),[[4,4]]);assert.deepEqual(lines(r,'completion'),[[5,5]]);assert.deepEqual(lines(r,'action-grouping'),[[5,5]]);
  assert.deepEqual(lines(r,'list-meaning'),[[4,6],[16,17]]);assert.deepEqual(lines(r,'table-meaning'),[[12,12]]);assert.deepEqual(lines(r,'team-introductions'),[[2,2],[10,10]]);assert.deepEqual(lines(r,'actors'),[[2,2]]);
  assert.equal(r.editorialReview.assessments[0].passages[0].label,'Deploy the app, step 1');assert.equal(hint(r,'table-meaning'),'');assert.equal(r.editorialReview.patterns,true);
 });
 test('passages: hints when a question cannot apply',()=>{
  const r=scan('Plain paragraph only.');for(const key of ['starting-context','completion','action-grouping','list-meaning','table-meaning'])assert.deepEqual(lines(r,key),[]);
  assert.equal(hint(r,'starting-context'),'No numbered procedures found in this document.');assert.equal(hint(r,'list-meaning'),'No lists found in this document.');assert.equal(hint(r,'table-meaning'),'No tables found in this document.');assert.equal(hint(r,'actors'),'');
 });
 test('passages: last step when no step completes the task, and protected code is excluded',()=>{
  const r=scan('1. Open Settings.\n2. Review the list.\n\n```\nwhen the service starts\n```');assert.deepEqual(lines(r,'completion'),[[2,2]]);assert.deepEqual(lines(r,'actors'),[]);
 });
 test('patterns off builds the sign-off without context findings',()=>{
  const text='1. Open Settings.\n2. Open Settings.',r=Editorial.scan(review(text,db,{}),db,text,null,{patterns:false});
  assert.equal(contextual(r).length,0);assert.equal(r.editorialReview.patterns,false);assert(r.editorialReview.checks.every(c=>c.status==='Off in Settings'&&!c.candidates));assert.equal(r.editorialReview.assessments.length,7);
 });
 console.log(count+' contextual pattern, assessment, AI boundary, CLI, and Word integration scenarios passed');
})().catch(e=>{console.error(e);process.exitCode=1});
