'use strict';
// Structure tab in the standalone build: the findings stay as they are, reports, undo, dismissals, and Word files.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),elements={},copied=[];
const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
global.document={getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,focus(){},setSelectionRange(a,b){this.selectionStart=a;this.selectionEnd=b}}:null,createElement:()=>({click(){}})};
global.confirm=()=>true;Object.defineProperty(globalThis,'navigator',{value:{clipboard:{writeText:t=>copied.push(t)}},configurable:true});
vm.runInThisContext(html.split('<script>')[1].split('</script>')[0]);
const run=code=>vm.runInThisContext(code),e=elements,panel=()=>e.structurePanel.innerHTML,click=(str,id='',line='')=>e.structurePanel.onclick({target:{dataset:{str,id,line}}});
const DOC='# Create a report\n\nCreate a multi-cloud report to see how your team uses storage.\n\n## Choose the data\n\n1. Select **New report**.\n2. Select **Save**.\n';
const load=t=>{global.nextDocument=t;run('replaceText(nextDocument)')},report=(json,ignored=false)=>run('reportText(result,result.findings,'+json+','+ignored+',structureReport())');

// Until the writer confirms a type, reports and the Findings tab are the same as without the feature.
load(DOC);const findings=JSON.stringify(run('result.findings')),count=e.heading.textContent,bulk=e.bulkAccept.textContent,json=report(true),csv=report(false);
assert.equal(json,run('reportText(result,result.findings,true,false)'));assert(!('structure' in JSON.parse(json)));assert(!csv.includes('STR-'));
e.resultStructure.onclick();assert.match(panel(),/What kind of topic is this\?/);assert.match(panel(),/value="how-to" checked/);assert.equal(report(true),json);
click('confirm');assert.match(panel(),/2 things to decide/);assert.match(panel(),/Prerequisites/);assert.match(panel(),/docs-how-to-article\.md/);
assert.equal(JSON.stringify(run('result.findings')),findings);assert.equal(e.heading.textContent,count);assert.equal(e.bulkAccept.textContent,bulk);assert.equal(e.structureCount.textContent,2);
// After that, JSON has a structure part, and CSV has a row for each open item in the same columns.
const s=JSON.parse(report(true)).structure;assert.equal(s.type,'how-to');assert.equal(s.open,2);assert.deepEqual(s.items.filter(x=>x.status==='Missing').map(x=>[x.id,x.line]),[['STR-RULE-0004',5],['STR-RULE-0012',10]]);
const rows=report(false).split('\r\n'),old=csv.split('\r\n');assert.deepEqual(rows.slice(0,old.length),old);assert.equal(rows.length,old.length+2);assert.match(rows.at(-1),/"Structure","STR-RULE-0012","Structure","Suggestion"/);
// Dismissed items leave the CSV, unless ignored findings are included, and stay in JSON.
click('dismiss','STR-RULE-0004');assert.match(panel(),/Dismissed/);assert.equal(report(false).split('\r\n').length,old.length+1);assert.match(report(false,true),/"STR-RULE-0004"[^\r]*"true"/);assert.equal(JSON.parse(report(true)).structure.items.find(x=>x.id==='STR-RULE-0004').status,'Dismissed');
run('undoLast()');assert.match(panel(),/2 things to decide/);
// Add is one approved change that Undo takes back exactly. Accept all never adds a section.
click('add','STR-RULE-0004');assert.match(e.source.value,/uses storage\.\n\n## Prerequisites\n\n- <Role, license, or item that’s needed>\n\n## Choose the data/);assert.equal(run('changeEvents.at(-1).rule'),'STR-RULE-0004');assert.equal(e.source.value.slice(e.source.selectionStart,e.source.selectionEnd),'<Role, license, or item that’s needed>');
run('undoLast()');assert.equal(e.source.value,DOC);
run('acceptAll(result.findings)');assert(!e.source.value.includes('Prerequisites'));assert(e.source.value.includes('multicloud'));
// Change type, Other, and a concept with steps.
click('change');click('confirm');load('# Retention\n\nA policy controls how long reports are kept, such as 30 days.\n\n1. Open **Settings**.\n2. Select **Save**.\n');click('confirm');
assert.match(panel(),/Change to How-to/);click('type','STR-RULE-0013');assert.equal(run('structure.type'),'how-to');run('undoLast()');assert.equal(run('structure.type'),'concept');
run("structure.type='other';structureUpdate()");assert.match(panel(),/Structure isn’t checked/);assert.equal(JSON.parse(report(true)).structure.checked,false);
// Text that isn't a topic: empty, plain text, and an API file.
run('clearDocument()');assert.match(panel(),/Add a document first/);assert.equal(run('structure.type'),'');
run("replaceText('Some plain text.',{text:'Some plain text.',format:'TXT',warnings:[]},'a.txt')");assert.match(panel(),/This text has no headings/);
load('openapi: 3.1.0\ninfo:\n  title: A\n  version: "1"\npaths: {}\n');assert.match(panel(),/Structure is for documents/);
load(DOC+'\n# Share the report\n\nSelect **Share**.\n');assert.match(panel(),/2 topics/);click('single');assert.match(panel(),/What kind of topic/);click('confirm');assert.match(panel(),/2 things to decide/);
// A Word file gets the text to copy. Nothing is added to the review copy.
load(DOC);run('wordSession={bytes:new Uint8Array(),doc:{text:src.value}}');click('confirm');assert.match(panel(),/Copy text/);assert(!panel().includes('data-str=add'));
click('copy','STR-RULE-0004');assert.deepEqual(copied,['## Prerequisites\n\n- <Role, license, or item that’s needed>']);assert.equal(e.source.value,DOC);run('wordSession=null');
// Going to a finding shows the Findings tab; the pane button keeps the tab.
e.tabFindings.onclick();assert.equal(run('resultTab'),'structure');run("showPane('findings')");assert.equal(run('resultTab'),'findings');assert.equal(e.structurePanel.hidden,true);
// The rule library opens the rules of the tab.
run("openRule('STR-RULE-0004')");assert.match(e.libDetail.innerHTML,/checked on the <b>Structure<\/b> tab/);
console.log('Structure tab: findings, reports, changes, undo, Word files, and other states passed');
