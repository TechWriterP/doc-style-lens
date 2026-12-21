'use strict';
// AI second opinion: placeholders, local sensitive-item masking, focus themes, rule fit, reply parsing, sections, and the AI view.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const db=require('./inventory'),review=require('./engine'),C=require('./context');
const packetFor=(text,focus=null,options={},section=0)=>{const r=review(text,db);return {r,p:C.contextPacket(r,db,section,focus,text,options)}};
const reply=(...findings)=>({findings});
let count=0;const test=(name,fn)=>{fn();count++};

test('protected text becomes placeholders and maps back',()=>{
 const text='In the dialog, select **Save as** and keep `AWS EC2` in [docs](https://example.org/a).',{r,p}=packetFor(text);
 assert.equal(p.lines[0].text,'In the dialog, select UI-1 and keep CODE-1 in [docs]LINK-1.');
 assert(!JSON.stringify(p).includes('Save as'));assert(!JSON.stringify(p).includes('AWS EC2'));assert(!JSON.stringify(p).includes('example.org'));
 assert.match(p.instruction,/Keep every placeholder unchanged/);
 assert.deepEqual(C.contextPlaceholders(p),['UI-1','CODE-1','LINK-1']);
 const out=C.mergeContext(r,db,p,reply({line:1,id:'MSWSG-RULE-0008',before:'In the dialog, select UI-1',change:'Select UI-1',why:'Shorter wording.'}),text);
 assert.equal(out.accepted,1);assert.equal(out.added[0].before,'In the dialog, select **Save as**');assert.equal(out.added[0].change,'Select **Save as**');assert.equal(out.added[0].column,1);
 assert.equal(r.findings.find(f=>f.origin==='AI suggestion').context,text);
});
test('changed, reordered, or cut placeholders are rejected',()=>{
 const text='Select **Save** and then **Close** now.',{r,p}=packetFor(text);
 const base={line:1,id:'MSWSG-RULE-0008',why:'Shorter wording.'};
 const out=C.mergeContext(r,db,p,reply({...base,before:'Select UI-1',change:'Select Save'},{...base,before:'UI-1 and then UI-2',change:'UI-2 and UI-1'},{...base,before:'Select UI',change:'Choose UI'},{...base,before:'and then UI-2',change:'and UI-2'}),text);
 assert.equal(out.accepted,1);assert.equal(out.added[0].change,'and **Close**');
 assert.match(out.rejected[0],/changes, moves, or removes a placeholder/);assert.match(out.rejected[1],/changes, moves, or removes a placeholder/);assert.match(out.rejected[2],/cuts through a placeholder/);
});
test('text that already looks like a placeholder stays text',()=>{
 const text='See UI-1 in the guide and select **Save**.',{r,p}=packetFor(text);
 assert.equal(p.lines[0].text,'See UI-1 in the guide and select UI-2.');
 const out=C.mergeContext(r,db,p,reply({line:1,id:'MSWSG-RULE-0008',before:'See UI-1 in the guide',change:'See UI-1',why:'Shorter wording.'}),text);
 assert.equal(out.accepted,1);assert.equal(out.added[0].before,'See UI-1 in the guide');
});
test('sensitive items are found locally and masked on request',()=>{
 const text='Connect to 10.20.4.15 on build01.contoso.local with key AKIAABCDEFGHIJKLMNOP.\nSet password=Hunter22 for tenant 3f2504e0-4f89-11d3-9a0c-0305e82c3301.';
 let {p}=packetFor(text);
 assert.deepEqual(C.contextSensitive(p).map(x=>x.kind+' '+x.value+' '+x.masked),['IP 10.20.4.15 false','HOST build01.contoso.local false','KEY AKIAABCDEFGHIJKLMNOP false','KEY Hunter22 false','ID 3f2504e0-4f89-11d3-9a0c-0305e82c3301 false']);
 assert(JSON.stringify(p).includes('10.20.4.15'));
 ({p}=packetFor(text,null,{mask:['10.20.4.15']}));assert(!JSON.stringify(p).includes('10.20.4.15'));assert(JSON.stringify(p).includes('IP-1'));assert(JSON.stringify(p).includes('Hunter22'));
 const all=packetFor(text,null,{mask:true});for(const v of ['10.20.4.15','build01','AKIA','Hunter22','3f2504e0'])assert(!JSON.stringify(all.p).includes(v),v);
 assert(C.contextSensitive(all.p).every(x=>x.masked));
 const some=packetFor(text,null,{mask:true,show:['10.20.4.15']});assert(JSON.stringify(some.p).includes('10.20.4.15'));assert(!JSON.stringify(some.p).includes('Hunter22'));
 const out=C.mergeContext(all.r,db,all.p,reply({line:1,id:'MSWSG-RULE-0008',before:'Connect to IP-1 on HOST-1',change:'Connect to IP-1',why:'Shorter wording.'}),text);
 assert.equal(out.accepted,0);assert.match(out.rejected[0],/placeholder/);
 const ok=C.mergeContext(all.r,db,all.p,reply({line:1,id:'MSWSG-RULE-0008',before:'Connect to IP-1',change:'Connect to server IP-1',why:'Shorter wording.'}),text);
 assert.equal(ok.added[0].before,'Connect to 10.20.4.15');assert.equal(ok.added[0].change,'Connect to server 10.20.4.15');
});
test('ordinary text has no sensitive items, and protected text is not listed twice',()=>{
 assert.deepEqual(C.contextSensitive(packetFor('Install version 1.2.3 of Node.js and open config.json in VS Code.').p),[]);
 const {p}=packetFor('Run `ping 10.0.0.1` first.');assert.deepEqual(C.contextSensitive(p),[]);assert.equal(p.lines[0].text,'Run CODE-1 first.');
});
test('focus themes limit the rules, and unknown themes are refused',()=>{
 const text='This service provides the ability to test.';
 assert.deepEqual(Object.keys(packetFor(text,'theme:clarity').p.rules).sort(),['MSWSG-RULE-0008','MSWSG-RULE-0058','MSWSG-RULE-0059','MSWSG-RULE-0060','MSWSG-RULE-0061','ORG-006']);
 const ms=review(text,db,{team:false});assert(!Object.keys(C.contextPacket(ms,db,0,'theme:clarity',text).rules).includes('ORG-006'));
 assert.throws(()=>packetFor(text,'theme:everything'),/Unsupported focus/);
 assert.deepEqual(Object.keys(packetFor(text,'MSWSG-RULE-0008').p.rules),['MSWSG-RULE-0008']);
});
test('the AI rule choice is checked against the reason',()=>{
 const text='If it fails, restart the job. In order to start, open the portal.',{r,p}=packetFor(text);
 const out=C.mergeContext(r,db,p,reply(
  {line:1,id:'MSWSG-RULE-0072',before:'If it fails',change:'If the migration fails',why:'"It" could mean the portal or the job.'},
  {line:1,id:'MSWSG-RULE-0008',before:'restart the job',change:'restart',why:'Shorter wording.'},
  {line:1,id:'MSWSG-RULE-0072',before:'open the portal',change:'open the migration portal',why:'Name the task.'}),text);
 assert.equal(out.accepted,3);
 const [mismatch,fits,unknown]=out.added;
 assert.equal(mismatch.ruleFit,'uncertain');assert.equal(mismatch.closerRule,'MSWSG-RULE-0061');
 assert.equal(fits.ruleFit,undefined);assert.equal(unknown.ruleFit,undefined);
});
test('replies with surrounding text are read, and problems are explained plainly',()=>{
 const text='This service provides the ability to test.\nIt works.',{r,p}=packetFor(text);
 const base={id:'MSWSG-RULE-0008',why:'Shorter wording.'};
 const answer='Here are my findings:\n```json\n'+JSON.stringify(reply({...base,line:1,before:'provides the ability to',change:'lets you'},{...base,line:9,before:'x',change:'y'},{...base,line:1,id:'ORG-099',before:'test',change:'try'},{...base,line:1,before:'missing words',change:'x'},{...base,line:2,before:'It works.',change:'It works.'}))+'\n```\nLet me know.';
 const out=C.mergeContext(r,db,p,answer,text);
 assert.equal(out.accepted,1);
 assert.deepEqual(out.rejected,['Line 9 isn’t one of the lines to review in this section.','Line 1: the rule ORG-099 isn’t one of the rules in the request.','Line 1: the quoted text “missing words” isn’t on line 1.','Line 2: the suggestion doesn’t change the text.']);
 assert.equal(C.mergeContext(r,db,p,JSON.stringify(reply({...base,line:1,before:'provides the ability to',change:'lets you'})),text).rejected[0],'Line 1: this suggestion is already in the findings.');
 assert.throws(()=>C.mergeContext(r,db,p,'I found nothing to change.',text),/no JSON object/);
 assert.throws(()=>C.mergeContext(r,db,p,'{"findings":[',text),/no JSON object|incomplete or invalid/);
 assert.throws(()=>C.mergeContext(r,db,p,{findings:Array(13).fill({})},text),/more than 12/);
});
test('sections are listed with their headings',()=>{
 const long='Configure the service carefully before you continue with the next task. '.repeat(32);
 const text='# First task\n\n'+long+'\n\n## Second task\n\nRun the job.';
 assert.deepEqual(C.contextSections(review(text,db)),[{section:1,first:1,last:3,lines:2,headingLine:1},{section:2,first:5,last:7,lines:2,headingLine:5}]);
});

// ---------- AI view in the standalone build ----------
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),elements={};
const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
global.document={getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,focus(){},setSelectionRange(){}}:null,createElement:()=>({click(){}})};
global.confirm=()=>true;
vm.runInThisContext(html.split('<script>')[1].split('</script>')[0]);
// The app opens empty; these checks start from the sample document.
vm.runInThisContext("$('sample').onclick()");
const e=elements,state=name=>vm.runInThisContext(name);
const click=(el,data)=>el.onclick({target:{closest:()=>({dataset:data,id:data.id})}});
let copied='';Object.defineProperty(globalThis,'navigator',{value:{clipboard:{writeText:async t=>{copied=t}}},configurable:true});
(async()=>{
 assert(!html.includes('id=prepare'));assert(!html.includes('id=prior'));assert(!html.includes('id=focus '));
 assert(html.includes('Ask AI for a second opinion'));assert(html.includes('Unclear references'));
 const long='Configure the service carefully before you continue with the next task. '.repeat(32);
 const text='# Configure the migration\n\nIn order to start, open the portal on 10.20.4.15 and select **Save**.\nIf it fails, restart the job.\n'+long+'\n\n## Check the status\n\nRun the status job.';
 e.source.value=text;e.source.oninput();
 assert.equal(e.aiEmpty.hidden,false);assert.equal(e.aiFlow.hidden,true);
 e.run.onclick();showRoute('ai');
 assert.equal(e.aiEmpty.hidden,true);assert.equal(e.aiFlow.hidden,false);
 assert.equal((e.aiSections.innerHTML.match(/data-section=/g)||[]).length,2);
 assert.match(e.aiSections.innerHTML,/1 · Configure the migration/);assert.match(e.aiSections.innerHTML,/2 · Check the status/);assert.match(e.aiSections.innerHTML,/In progress/);
 assert.equal(e.aiStep1.className,'is-on');
 // Sensitive items are masked before the writer does anything.
 assert(!e.request.value.includes('10.20.4.15'));assert(e.request.value.includes('IP-1'));assert(!e.aiPreview.innerHTML.includes('10.20.4.15'));assert.match(e.aiPreview.innerHTML,/is-masked[^>]*>IP-1/);assert.match(e.aiPreview.innerHTML,/is-masked[^>]*>UI-1/);assert(!e.aiPreview.innerHTML.includes('read-only'));
 assert.match(e.aiRisk.innerHTML,/1 sensitive item masked/);assert.match(e.aiRisk.innerHTML,/aria-label="Send as written: 10\.20\.4\.15">Send as written</);assert.equal(e.aiProtected.hidden,false);assert.match(e.aiProtected.innerHTML,/1 UI label/);
 assert.match(e.aiCounts.innerHTML,/<dt>4<\/dt><dd>lines to review/);
 // The writer can send an item as written, and mask it again. The choice survives a new review of the same document.
 click(e.aiRisk,{mask:'0'});
 assert(e.request.value.includes('10.20.4.15'));assert.match(e.aiRisk.innerHTML,/1 sensitive item will be sent as written/);assert.match(e.aiPreview.innerHTML,/is-risk[^>]*>10\.20\.4\.15/);
 run();showPacket(0);assert(e.request.value.includes('10.20.4.15'));
 click(e.aiRisk,{mask:'0'});
 assert(!e.request.value.includes('10.20.4.15'));assert(e.request.value.includes('IP-1'));assert.match(e.aiRisk.innerHTML,/1 sensitive item masked/);
 // Exception: opening another document masks everything again, even the same value.
 click(e.aiRisk,{mask:'0'});replaceText('Connect to 10.20.4.15 and build01.contoso.local.');showPacket(0);
 assert(!/10\.20\.4\.15|build01/.test(e.request.value));assert.match(e.aiRisk.innerHTML,/2 sensitive items masked/);
 e.aiRisk.onclick({target:{closest:()=>({id:'aiShowAll',dataset:{}})}});assert(/10\.20\.4\.15/.test(e.request.value)&&/build01/.test(e.request.value));assert.match(e.aiRisk.innerHTML,/2 sensitive items will be sent as written/);
 e.aiRisk.onclick({target:{closest:()=>({id:'aiMaskAll',dataset:{}})}});assert(!/10\.20\.4\.15|build01/.test(e.request.value));
 replaceText(text);showPacket(0);assert.match(e.aiPreview.innerHTML,/is-masked[^>]*>IP-1/);
 click(e.aiFocusChips,{focus:'theme:clarity'});assert.match(e.aiFocusNote.textContent,/^Clarity · 6 rules: Concise wording/);
 assert.equal(aiPickRule('nothing'),false);assert.match(e.message.textContent,/Choose a rule/);
 assert.equal(aiPickRule('MSWSG-RULE-0008 · Concise wording'),true);assert.equal(e.aiFocusNote.textContent,'One rule: Concise wording');
 click(e.aiFocusChips,{focus:'theme:clarity'});
 await e.copy.onclick();
 assert.equal(copied,e.request.value);assert(!copied.includes('10.20.4.15'));assert.equal(e.aiStep3.className,'is-on');assert.equal(e.aiStep1.className,'is-done');assert.match(e.aiSections.innerHTML,/Copied/);assert.match(e.aiCopyStatus.textContent,/^Copied/);
 e.reply.value='';e.merge.onclick();assert.equal(e.message.textContent,'Paste the reply first.');
 e.reply.value='Sure. Here is the JSON:\n'+JSON.stringify({findings:[
  {line:3,id:'MSWSG-RULE-0008',before:'open the portal on IP-1',change:'open IP-1',why:'Shorter wording.'},
  {line:4,id:'MSWSG-RULE-0058',before:'If it fails',change:'If the job fails',why:'"It" could mean the portal or the job.'},
  {line:3,id:'MSWSG-RULE-0008',before:'select the West region',change:'x',why:'y'}]});
 e.merge.onclick();
 assert.equal(e.message.textContent,'');assert.equal(e.aiResults.hidden,false);
 assert.match(e.aiResults.innerHTML,/2 suggestions added/);assert.match(e.aiResults.innerHTML,/1 not added/);assert.match(e.aiResults.innerHTML,/Not added \(1\)/);
 assert.match(e.aiResults.innerHTML,/<del>open the portal on 10\.20\.4\.15<\/del> → <ins>open 10\.20\.4\.15<\/ins>/);
 assert.match(e.aiResults.innerHTML,/AI-assigned rule/);assert.match(e.aiResults.innerHTML,/Rule may not fit: the reason sounds like When the implied actor is ambiguous/);
 assert.match(e.aiResults.innerHTML,/Review 2 suggestions/);assert.match(e.aiResults.innerHTML,/Next section/);
 assert.match(e.aiSections.innerHTML,/Reply added \(2\)/);assert.equal(e.aiStep3.className,'is-done');
 click(e.aiResults,{id:'aiNextSection'});assert.match(e.aiSections.innerHTML,/data-section="1" aria-pressed="true"/);assert.equal(e.aiResults.hidden,true);assert.match(e.aiPreview.innerHTML,/read-only/);assert.match(e.aiCounts.innerHTML,/<dt>1<\/dt><dd>read-only context line/);
 click(e.aiResults,{id:'aiToReview'});
 assert.equal(state('currentRoute'),'review');assert.deepEqual([...state('findingFilter')],['origin:AI suggestion']);assert.match(e.findingFilters.innerHTML,/data-filter="origin:AI suggestion" aria-pressed="true"/);
 assert.match(e.cards.innerHTML,/Review AI suggestion/);
 selectFinding(result.findings.find(f=>f.ruleFit==='uncertain'));assert.match(e.cards.innerHTML,/Rule chosen by the AI: For current behavior/);assert.match(e.cards.innerHTML,/May not fit: the reason sounds like When the implied actor is ambiguous/);
 // A stale request is refused, and an edit clears the view.
 showRoute('ai');const stale=state('packet');e.source.value+='\nMore.';assert.throws(()=>mergeContext(result,db,stale,'{"findings":[]}',e.source.value),/out of date/);
 e.source.oninput();assert.equal(e.aiEmpty.hidden,false);assert.equal(e.aiFlow.hidden,true);assert.equal(e.request.value,'');
 console.log(count+' AI context scenarios and AI view checks passed');
})().catch(err=>{console.error(err);process.exitCode=1});
