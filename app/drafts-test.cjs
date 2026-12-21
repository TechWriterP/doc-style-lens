'use strict';
// Suggested drafts for findings without a fixed replacement: generator scenarios and the change editor flow.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const Drafts=require('./drafts.js');
const at=(text,before,extra={})=>{const start=text.indexOf(before);return [{id:extra.id,before,change:extra.change||'',origin:extra.origin||'Pattern'},text,{start,end:start+before.length}]};
const draft=(id,text,before,change)=>Drafts.suggest(...(([f,t,r])=>[{...f,id},t,r])(at(text,before,{change})));

// Positive: rule-specific drafts.
assert.equal(draft('ORG-005','The following table lists the migration statuses:\n\n| Status | Action |\n|---|---|\n| Ready | Start |','The following table lists the migration statuses:').after,'Use the following table to find the action for each migration status:');
assert.equal(draft('ORG-005','| Region | Endpoint | Owner |\n|---|---|---|','| Region | Endpoint | Owner |').after,'Use the following table to find the endpoint and owner for each region.\n\n| Region | Endpoint | Owner |');
assert.equal(draft('ORG-006','The following list shows the migration prerequisites.\n\n- Account\n- Role','The following list shows the migration prerequisites.').after,'Before you continue, review the following migration prerequisites.');
const missing=draft('MSWSG-RULE-0043','| Pending | — |','| Pending | — |');
assert.equal(missing.after,'| Pending | Not applicable |');assert.deepEqual(missing.options,['| Pending | Not applicable |','| Pending | None |']);assert.match(missing.note,/Never enter a guessed value/);
assert.equal(draft('MSWSG-RULE-0005','# Configure Project Settings','# Configure Project Settings').after,'# Configure project settings');
assert.equal(draft('MSWSG-RULE-0003','## Deleting a job','## Deleting a job').after,'## Delete a job');
assert.equal(draft('MSWSG-RULE-0019','- Adding users','- Adding users').after,'- Add users');
assert.equal(draft('MSWSG-RULE-0015','Collect logs, events and alerts.','logs, events and alerts').after,'logs, events, and alerts');
assert.equal(draft('MSWSG-RULE-0013','Click the Save button','Click the Save button').after,'Click **Save**');
assert.equal(draft('MSWSG-RULE-0014','Click **Export…**.','Click **Export…**.').after,'Click **Export**.');
assert.equal(draft('MSWSG-RULE-0064','Check it’s status.','it’s ').after,'its ');
assert.equal(draft('MSWSG-RULE-0068','He said “done”.','”.').after,'.”');
assert.equal(draft('MSWSG-RULE-0058','The page will show results.','will show').after,'shows');
assert.equal(draft('MSWSG-RULE-0050','| Migration Job Status | Action |','| Migration Job Status | Action |').after,'| Migration job status | Action |');
// Positive: term, conditional, and instruction-with-example drafts use the rule's recommendation.
assert.equal(draft('MSWSG-WORD-0048','Open the data base.','data base','database').after,'database');
const conditional=draft('MSWSG-WORD-0085','Offices in the Far East.','Far East','East Asia, if geographically accurate');
assert.equal(conditional.after,'East Asia');assert.equal(conditional.note,'Use this only if geographically accurate.');
const toggle=draft('MSWSG-RULE-0070','Toggle the option.','Toggle','If the required state is checked, use Select. Confirm the intended state.');
assert.equal(toggle.after,'Select');assert.match(toggle.note,/only if the required state is checked\. Confirm the intended state\./);
assert.equal(draft('MSWSG-WORD-0094','This obsoletes the API.','obsoletes','Use a verb phrase such as makes obsolete.').after,'makes obsolete');
// Positive: drafts match the case of their position.
assert.equal(draft('MSWSG-WORD-0113','CDN caching is on.','CDN','content delivery network').after,'Content delivery network');
assert.equal(draft('MSWSG-WORD-0001','Then click OK.','click','Select').after,'select');

// Negative: no draft for open-ended advice, unknown spellings, AI suggestions, or a mismatched passage.
assert.equal(draft('MSWSG-WORD-0091','The insecure port.','insecure','Describe what is not secure.'),null);
assert.equal(draft('MSWSG-RULE-0006','The neighbour.','neighbour','Check the US spelling.'),null);
assert.equal(Drafts.suggest({id:'MSWSG-WORD-0048',before:'data base',change:'database',origin:'AI suggestion'},'data base',{start:0,end:9}),null);
assert.equal(Drafts.suggest({id:'MSWSG-WORD-0048',before:'data base',change:'database',origin:'Pattern'},'database now',{start:0,end:9}),null);
assert.equal(draft('MSWSG-RULE-0018','The job ended.','The job ended.'),null);
// Negative: a missing value is never invented; filled cells produce no draft.
assert.equal(draft('MSWSG-RULE-0043','| Pending | Waiting |','| Pending | Waiting |'),null);
// Exception: a one-column table has no headings to describe, and a failing helper returns no draft.
assert.equal(draft('ORG-005','| State |\n|---|','| State |'),null);
assert.equal(Drafts.suggest({id:'MSWSG-RULE-0005',before:'x',change:'',origin:'Pattern'},'x',{start:0,end:1}),null);
assert.equal(Drafts.suggest(null,'x',{start:0,end:1}),null);

// Context findings: drafts per context check. They can cover the line's newline or the step's continuation lines.
const ctxText=fs.readFileSync('context-sample.md','utf8'),ctxLines=ctxText.split('\n');
const ctx=(check,line,related,text=ctxText)=>{const L=text.split('\n');let start=0;for(let i=0;i<line-1;i++)start+=L[i].length+1;return Drafts.suggest({origin:'Context pattern',editorialCheck:check,line,relatedLines:related,before:L[line-1]},text,{start,end:start+L[line-1].length})};
// Positive: each context check has a draft.
const ci=ctx('procedure-introduction',2,[1]);assert.equal(ci.after,'');assert.equal(ci.before,ctxLines[1]+'\n');
const cr=ctx('repeated-step',5,[4,5]);assert.equal(cr.after,'');assert.equal(cr.before,'2. Open Settings.\n');assert.match(cr.note,/Renumber/);
assert.equal(ctx('sibling-phrasing',9,[8,9]).after,'  The service stores the settings.');
const ca=ctx('action-locations',12,[12,13]);assert.equal(ca.after,'1. In the Settings pane, enter a name.\n2. On the Overview page, click Save.');assert.equal(ca.before,'1. In the Settings pane, enter a name.\n   On the Overview page, click Save.');
assert.equal(ctx('action-locations',1,[1],'3) In the Jobs pane, select a job. On the Details page, select Stop.').after,'3) In the Jobs pane, select a job.\n4) On the Details page, select Stop.');
// Negative: no draft when the pattern is not in the expected form.
assert.equal(ctx('procedure-introduction',1,[1],'Backups protect your data.'),null);
assert.equal(ctx('sibling-phrasing',1,[1],'- The service stores the settings.'),null);
assert.equal(ctx('action-locations',1,[1,2],'1. In the Settings pane, enter a name.\n2. On the Overview page, click Save.'),null);
assert.equal(ctx('action-locations',1,[1],'1. In the Settings pane, enter a name and click Save.'),null);
assert.equal(ctx('unknown-check',2,[1]),null);
// Exception: an introduction that shares its line with other text keeps that text.
assert.equal(ctx('procedure-introduction',1,[1],'This procedure explains how to create a backup. You need the Backup Operator role.').after,'You need the Backup Operator role.');

// “Please”: the draft covers the next word, or the comma before a closing “, please”, so the sentence stays correct.
const plead=(text,word='Please')=>{const d=draft('MSWSG-WORD-0004',text,word,'Omit “please” for a routine request.');return d&&text.slice(0,d.range.start)+d.after+text.slice(d.range.end)};
assert.equal(plead('Please type a name.'),'Type a name.');
assert.equal(plead('1. Please don’t share it.'),'1. Don’t share it.');
assert.equal(plead('To continue, please provide a name.','please'),'To continue, provide a name.');
assert.equal(plead('Could you please forward it?','please'),'Could you forward it?');
assert.equal(plead('Open Settings, please.','please'),'Open Settings.');
assert.equal(plead('Please Contoso.'),'Contoso.');assert.equal(plead('PLEASE READ THIS.','PLEASE'),'READ THIS.');
// Negative and exception: no draft when the word stands alone or the next text is code.
assert.equal(plead('Yes please','please'),null);assert.equal(plead('Please `run` it.'),null);

// Change editor flow in the standalone page.
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),elements={},downloads=[],blobs=new Map();
const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
global.document={getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,focus(){},setSelectionRange(){}}:null,createElement:()=>({click(){downloads.push({name:this.download,blob:blobs.get(this.href)})}})};
global.confirm=()=>true;URL.createObjectURL=blob=>{const id='blob:'+blobs.size;blobs.set(id,blob);return id};URL.revokeObjectURL=()=>{};
vm.runInThisContext(html.split('<script>')[1].split('</script>')[0]);
// The app opens empty; these checks start from the sample document.
vm.runInThisContext("$('sample').onclick()");
const e=elements,state=n=>vm.runInThisContext(n),findings=()=>state('result').findings,sample=e.source.value;
(async()=>{
 // Positive: the selected advice finding shows its draft and offers Review draft.
 const intro=findings().findIndex(f=>f.id==='ORG-005');
 e.cards.onclick({target:{dataset:{pick:String(intro)}}});render();
 assert(e.cards.innerHTML.includes('Suggested draft'));assert(e.cards.innerHTML.includes('Use the following table to find the action for each migration status:'));assert(e.cards.innerHTML.includes('Review draft…'));
 // Positive: opening it fills the editor and previews it, but changes nothing until approval.
 e.cards.onclick({target:{dataset:{change:String(intro)}}});
 assert.equal(e.draftPanel.hidden,false);assert.equal(e.draftTitle.textContent,'Suggested draft');assert.equal(e.changeAfter.textContent,e.replacement.value);assert.equal(e.applyChange.disabled,false);assert.equal(e.source.value,sample);
 e.applyChange.onclick();assert(e.source.value.includes('Use the following table to find the action for each migration status:'));
 // Positive: the change record keeps the draft that the writer approved.
 const log={changes:state('changeEvents')};
 assert.equal(log.changes.at(-1).draft,'Use the following table to find the action for each migration status:');assert.equal(log.changes.at(-1).approval,'Preview and approve');
 // Positive: choices switch the draft and preview it again.
 const cell=findings().findIndex(f=>f.id==='MSWSG-RULE-0043');
 e.cards.onclick({target:{dataset:{change:String(cell)}}});assert.equal(e.replacement.value,'| Pending | Not applicable |');assert.match(e.draftOptions.innerHTML,/\| Pending \| None \|/);
 e.draftOptions.onclick({target:{dataset:{option:'1'}}});assert.equal(e.replacement.value,'| Pending | None |');assert.equal(e.changeAfter.textContent,'| Pending | None |');assert.match(e.draftOptions.innerHTML,/data-option="1" aria-pressed="true"/);
 e.cancelChange.onclick();assert.equal(e.draftPanel.hidden,true);
 // Positive: context findings come with every review and open their drafts; a split step replaces its continuation line.
 e.source.value=ctxText;e.source.oninput();e.run.onclick();
 const split=findings().findIndex(f=>f.editorialCheck==='action-locations');assert(split>=0);
 e.cards.onclick({target:{dataset:{change:String(split)}}});assert.equal(e.draftTitle.textContent,'Suggested draft');assert.equal(e.replacement.value,ca.after);assert.equal(e.source.value,ctxText);
 e.draftOptions.onclick({target:{dataset:{original:'true'}}});assert.equal(e.replacement.value,ca.before);
 e.draftOptions.onclick({target:{dataset:{option:'0'}}});
 e.cards.onclick({target:{dataset:{change:String(split)}}});e.applyChange.onclick();assert(e.source.value.includes(ca.after+'\n2. Close the window.'));assert(!e.source.value.includes('   On the Overview'));
 undoLastChange();assert.equal(e.source.value,ctxText);e.run.onclick();
 const repeated=findings().findIndex(f=>f.editorialCheck==='repeated-step');e.cards.onclick({target:{dataset:{change:String(repeated)}}});e.applyChange.onclick();
 assert(e.source.value.includes('1. Open Settings.\n\n## Set up'));undoLastChange();
 // Negative: literal replacements keep one-click Accept and show no draft panel; Accept all still excludes drafts.
 e.source.value=sample;e.source.oninput();e.run.onclick();
 assert.equal(e.bulkAccept.textContent,'Accept all (15)');
 e.cards.onclick({target:{dataset:{change:'0'}}});assert.equal(e.draftPanel.hidden,true);e.cancelChange.onclick();
 // Negative: a rule without a draft says so and shows the guidance.
 e.source.value='Avoid an insecure connection.';e.source.oninput();e.run.onclick();
 const open=findings().findIndex(f=>f.id==='MSWSG-WORD-0091');assert(open>=0);
 e.cards.onclick({target:{dataset:{change:String(open)}}});assert.equal(e.draftTitle.textContent,'No automatic draft for this rule');assert.match(e.draftNote.textContent,/Describe what is not secure\./);assert.equal(e.replacement.value,'insecure');assert(e.applyChange.disabled);
 // Positive: approving the “please” draft leaves a correct sentence, and Undo restores the text.
 e.source.value='Please type a name.';e.source.oninput();e.run.onclick();const asked=findings().findIndex(f=>f.id==='MSWSG-WORD-0004');
 e.cards.onclick({target:{dataset:{change:String(asked)}}});assert.equal(e.replacement.value,'Type');e.applyChange.onclick();assert.equal(e.source.value,'Type a name.');
 undoLastChange();assert.equal(e.source.value,'Please type a name.');e.source.value='Avoid an insecure connection.';e.source.oninput();e.run.onclick();
 // Exception: a finding from an earlier review opens no draft and changes nothing.
 const stale=findings().find(f=>f.id==='MSWSG-WORD-0091');e.source.value='Avoid an insecure connection now.';e.source.oninput();
 proposeFinding(stale);assert.equal(e.source.value,'Avoid an insecure connection now.');assert.equal(e.applyChange.disabled,true);
 console.log('Suggested draft generator and change editor checks passed.');
})().catch(err=>{console.error(err);process.exit(1)});
