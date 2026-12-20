'use strict';
// Coverage view: plain answer, Check these yourself, rule table, context checks, Not reviewed, and consistency.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),elements={};
const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
global.document={getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,focus(){},setSelectionRange(){}}:null,createElement:()=>({click(){}})};
global.confirm=()=>true;
vm.runInThisContext(html.split('<script>')[1].split('</script>')[0]);
// The app opens empty; these checks start from the sample document.
vm.runInThisContext("$('sample').onclick()");
const e=elements,state=name=>vm.runInThisContext(name);
const input=text=>{e.source.value=text;e.source.oninput();e.run.onclick();showRoute('coverage')};
const click=data=>e.viewCoverage.onclick({target:{closest:()=>({dataset:data,tagName:'BUTTON',closest:()=>null})}});
const rows=()=>(e.ruleTable.innerHTML.match(/<tr><td>/g)||[]).length;
const row=id=>e.ruleTable.innerHTML.split('<tr>').find(r=>r.includes('data-openrule="'+id+'"'))||'';
const sample=fs.readFileSync('sample.md','utf8'),procedure=fs.readFileSync('context-sample.md','utf8');

// Markup: the old status lists and the fixed judgment list are gone.
assert(!html.includes('judgment-list'));assert(!html.includes('What the prototype checks'));assert(!html.includes('id=coverage '));
assert(html.includes('Limits of this review'));assert(html.includes('What this review covered'));

// Empty state before a review.
e.docClear.onclick();e.source.value='Draft text.';e.source.oninput();
assert.equal(e.coverageEmpty.hidden,false);assert.equal(e.summary.hidden,true);assert.equal(e.rulesCard.hidden,true);assert.equal(e.selfCard.hidden,true);

// Sample: a plain answer with four groups.
input(sample);
assert.equal(e.coverageEmpty.hidden,true);assert.equal(e.summary.hidden,false);
assert.match(e.summary.innerHTML,/<b>245 rules checked<\/b>/);
assert.match(e.summary.innerHTML,/16 rules found 17 issues · 199 found nothing · 30 not checked: 3 need your input, 27 don’t apply/);
assert.match(e.summary.innerHTML,/17 findings · 2 high confidence/);
assert.match(e.summary.innerHTML,/AI second opinion: <b>not used<\/b> for this review/);
assert(!/Failed|Requires verification|Not evaluated/.test(e.summary.innerHTML));

// Check these yourself: only items that apply to a document with a table and no lists.
assert.equal(e.selfCard.hidden,false);
assert.match(e.layoutInputs.innerHTML,/Table layout<\/b> <span class="cov-tag is-input">Needs your input/);
assert.match(e.layoutInputs.innerHTML,/Table at lines 9–12/);
assert.equal((e.layoutInputs.innerHTML.match(/value="Unknown"[^>]* checked/g)||[]).length,3);
assert.match(e.layoutInputs.innerHTML,/value="Short table"/);
assert.match(e.selfChecks.innerHTML,/Table meaning/);assert.match(e.selfChecks.innerHTML,/Actors and timing/);
assert(!e.selfChecks.innerHTML.includes('Starting context'));assert(!e.selfChecks.innerHTML.includes('Completion behavior'));
assert.match(e.notShown.textContent,/Not shown, because they don’t apply to this document or are turned off: Starting context, Completion behavior, Action grouping/);

// One answer per rule: a judgment rule that applies says Also check yourself; one that doesn't apply never appears in the checklist.
assert.match(row('MSWSG-RULE-0042'),/No issues found<\/span><span class="cov-tag is-self">Also check yourself/);
assert.match(row('MSWSG-RULE-0009'),/Doesn’t apply/);assert.match(row('MSWSG-RULE-0009'),/This document has no lists or numbered steps\./);assert(!row('MSWSG-RULE-0009').includes('Also check yourself'));
for(const id of ['MSWSG-RULE-0009','MSWSG-RULE-0010','MSWSG-RULE-0002'])assert(!e.selfChecks.innerHTML.includes(id));

// Rule table: all rules, plain reasons, filters, search, and links.
assert.equal(rows(),245);assert.match(e.ruleChips.innerHTML,/All 245/);assert.match(e.ruleChips.innerHTML,/Found issues 16/);assert.match(e.ruleChips.innerHTML,/Needs your input 3/);assert.match(e.ruleChips.innerHTML,/Doesn’t apply 27/);assert.match(e.ruleChips.innerHTML,/No issues found 199/);
assert.match(row('MSWSG-RULE-0016'),/Found issues<\/span><small class=muted>High confidence/);assert.match(row('MSWSG-RULE-0016'),/Found 1 issue with high confidence\./);
assert.match(row('MSWSG-RULE-0045'),/Needs your answers about the published table/);
assert.match(row('MSWSG-RULE-0007'),/Turned off/);
assert.match(row('MSWSG-RULE-0016'),/href="https:\/\/learn\.microsoft\.com/);
assert(e.ruleTable.innerHTML.indexOf('MSWSG-RULE-0016')<e.ruleTable.innerHTML.indexOf('MSWSG-RULE-0008'),'high-confidence rules come first');
click({group:'found'});assert.equal(rows(),16);assert.match(e.ruleChips.innerHTML,/data-group="found" aria-pressed="true"/);
click({group:'input'});assert.equal(rows(),3);
e.ruleSearch.value='heading';e.ruleSearch.oninput();assert.equal(rows(),0);assert.match(e.ruleTable.innerHTML,/No rules match/);
click({group:'all'});assert(rows()>0&&rows()<245);assert(e.ruleTable.innerHTML.includes('Heading capitalization'));
e.ruleSearch.value='';e.ruleSearch.oninput();assert.equal(rows(),245);
click({rule:'MSWSG-RULE-0016'});
assert.equal(state('currentRoute'),'review');assert.equal(e.findingSearch.value,'MSWSG-RULE-0016');assert.equal(state('findingFilter').size,0);
assert.match(e.heading.textContent,/1 of 17|1 finding|17 findings/);assert(e.cards.innerHTML.includes('MSWSG-RULE-0016'));assert(!e.cards.innerHTML.includes('MSWSG-RULE-0008'));
e.findingSearch.value='';render();

// Context checks in plain words, and Not reviewed with lines.
showRoute('coverage');
assert.match(e.contextChecks.innerHTML,/Procedure introductions<\/span><span class="cov-tag is-ok">Checked, no issues/);
assert.match(e.contextChecks.innerHTML,/Repeated adjacent actions<\/span><span class="cov-tag is-na">No numbered steps in this document/);
assert(!/candidates/.test(e.contextChecks.innerHTML));
assert.equal(e.showContextFindings.title,'No context findings in this review');
assert.equal(e.skippedCard.hidden,false);
assert.match(e.skippedList.innerHTML,/Lines 18–20 · Fenced code<\/span><button class=link data-show="18-20">Show/);
assert.match(e.skippedList.innerHTML,/Line 22 · Inline code and link targets aren’t reviewed/);
click({show:'18-20'});assert.equal(state('currentRoute'),'review');

// Table answers rerun the review and update the counts.
showRoute('coverage');
const answer=(key,value)=>e.layoutInputs.onchange({target:{dataset:{line:'9',key},value}});
answer('balancedWidths','Yes');assert.match(e.summary.innerHTML,/2 need your input/);assert.match(e.layoutInputs.innerHTML,/value="Yes"[^>]*data-key="balancedWidths" checked/);
answer('distinctHeader','No');answer('persistentHeader','Short table');
assert.match(e.layoutInputs.innerHTML,/cov-tag is-ok">Answered/);assert(!/need your input/.test(e.summary.innerHTML));assert.match(e.ruleChips.innerHTML,/Needs your input 0/);
assert.match(e.summary.innerHTML,/Nothing needed/);

// A procedure with lists and no table: step checks appear, table checks don't.
input(procedure);
assert.equal(e.layoutInputs.innerHTML,'');
for(const t of ['Starting context','Completion behavior','Action grouping','List structure and purpose'])assert(e.selfChecks.innerHTML.includes(t),t);
assert(!e.selfChecks.innerHTML.includes('Table meaning'));assert.match(e.notShown.textContent,/Table meaning/);
assert.match(e.selfChecks.innerHTML,/Lists at lines 4–5, 8–9, 12–14/);
assert.match(e.contextChecks.innerHTML,/cov-tag is-found">1 finding/);
assert.match(e.summary.innerHTML,/they don’t apply to this document/);
assert.equal(e.skippedCard.hidden,true);

// Microsoft only turns off the organization convention in the checklist.
e.profile.selectedIndex=1;e.profile.onchange();e.run.onclick();showRoute('coverage');
assert(!e.selfChecks.innerHTML.includes('Useful introductions'));assert.match(e.notShown.textContent,/Useful introductions/);
e.profile.selectedIndex=0;e.profile.onchange();

// The AI status links to the AI view and counts sections with replies.
input('This service provides the ability to test.');
showPacket(0);e.reply.value=JSON.stringify({findings:[{id:'MSWSG-RULE-0008',line:1,before:'provides the ability to',change:'lets you',why:'Shorter wording.'}]});e.merge.onclick();
showRoute('coverage');assert.match(e.summary.innerHTML,/AI second opinion: <b>1 of 1 section<\/b>/);
assert.match(row('MSWSG-RULE-0008'),/including AI suggestions to review/);
click({route:'ai'});assert.equal(state('currentRoute'),'ai');

// Editing clears the view.
e.source.value+=' More.';e.source.oninput();
assert.equal(e.coverageEmpty.hidden,false);assert.match(e.coverageEmpty.innerHTML,/text changed after the review/);assert.equal(e.summary.hidden,true);assert.equal(e.rulesCard.hidden,true);assert.equal(e.ruleTable.innerHTML,'');
console.log('Coverage answer, checklist, rule table, context checks, Not reviewed, layout answers, and consistency checks passed');
