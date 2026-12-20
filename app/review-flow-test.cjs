'use strict';
// Review redesign: typing keeps findings, combined filters, plain change lines, Ignore rule confirmation, the done panel, and document menus.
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
const F=()=>state('result').findings,idx=id=>F().findIndex(f=>f.id===id),card=i=>{const h=e.cards.innerHTML,k=h.indexOf('data-f="'+i+'"');return h.slice(h.lastIndexOf('<article',k),h.indexOf('</article>',k))};
const chip=k=>e.findingFilters.onclick({target:{dataset:{filter:k}}});

// Positive: plain change lines describe punctuation and spacing in words, and each suggestion appears once.
assert.match(e.cards.innerHTML,/>Remove the period after <b>migration<\/b><\/button>/);
assert.match(e.cards.innerHTML,/>Use one space after the period<\/button>/);
assert.match(e.cards.innerHTML,/>Replace the colon with a period<\/button>/);
assert.match(e.cards.innerHTML,/>Remove the ellipsis after <b>Status<\/b><\/button>/);
assert(!card(idx('MSWSG-WORD-0117')).includes('Suggestion'));assert.match(card(idx('ORG-005')),/Suggestion/);
// The rule line shows the title, ID, source, and a guidance link; confidence moves into Exceptions.
assert.match(card(idx('MSWSG-RULE-0017')),/<p class=meta>Heading periods · <button class=link-button data-openrule="MSWSG-RULE-0017" title="Open this rule in the rule library">MSWSG-RULE-0017<\/button> · Microsoft Writing Style Guide · <a [^>]*rel="noopener noreferrer"[^>]*>Guidance ↗<\/a><\/p>/);
assert.match(card(idx('ORG-007')),/Team convention/);assert.match(card(idx('MSWSG-RULE-0017')),/<details><summary>Exceptions<\/summary>.*Needs review · Minor/);
// Severity has a shape as well as a color: each dot names its severity.
assert.match(e.cards.innerHTML,/class="dot sev-Major" role=img aria-label="Major"/);assert.match(e.cards.innerHTML,/class="dot sev-Suggestion" role=img aria-label="Suggestion"/);
// Cards start collapsed, and the header keeps count, progress, and Accept all together.
assert.equal(state('activeKey'),'');assert.equal(e.bulkAccept.textContent,'Accept all (15)');assert.match(e.progressText.textContent,/17 open/);

// Positive: filter chips combine. OR inside a group, AND across groups, plus search.
chip('sev:Minor');chip('src:Team');assert.match(e.notice.textContent,/^2 shown/);
chip('sev:Major');assert.match(e.notice.textContent,/^3 shown/);assert.equal(e.clearSearch.hidden,false);
assert.match(e.findingFilters.innerHTML,/data-filter="sev:Major" aria-pressed="true"/);assert.match(e.findingFilters.innerHTML,/data-filter="sev:Suggestion" aria-pressed="false"/);
e.findingSearch.value='VMWare';e.findingSearch.oninput();assert.match(e.notice.textContent,/^1 shown/);
// Negative: an empty filtered view offers Clear filters, not the done panel.
e.findingSearch.value='nothing matches this';e.findingSearch.oninput();assert.match(e.cards.innerHTML,/data-next=clear/);assert(!e.cards.innerHTML.includes('All findings handled'));
e.cards.onclick({target:{dataset:{next:'clear'}}});assert.equal(e.findingSearch.value,'');assert.equal(state('findingFilter').size,0);assert.equal(e.clearSearch.hidden,true);assert.match(e.notice.textContent,/^17 shown/);
// Filters stay through a re-run; a filter that no longer matches anything is dropped.
chip('src:Team');e.run.onclick();assert.deepEqual([...state('findingFilter')],['src:Team']);
setFindingFilter('src:Team','origin:AI suggestion');e.run.onclick();assert.deepEqual([...state('findingFilter')],['src:Team']);
chip('src:Team');e.whatChecked.onclick();assert.equal(state('currentRoute'),'coverage');goRoute('review');

// Ignore rule asks first and names the count. Cancel keeps both findings.
const org1=idx('ORG-001');e.cards.onclick({target:{dataset:{askrule:String(org1)}}});
assert.match(e.cards.innerHTML,/Ignore all 2 findings for/);assert.match(e.progressText.textContent,/0 ignored/);
e.cards.onclick({target:{dataset:{cancelrule:''}}});assert(!e.cards.innerHTML.includes('Ignore all 2 findings for'));assert.match(e.progressText.textContent,/0 ignored/);
e.cards.onclick({target:{dataset:{askrule:String(org1)}}});e.cards.onclick({target:{dataset:{ignorerule:String(org1)}}});assert.match(e.progressText.textContent,/2 ignored/);undoLast();assert.match(e.progressText.textContent,/0 ignored/);

// Positive: typing keeps the findings. Lines below an added line move down; findings on the edited line are marked.
const sample14=idx('ORG-007');
e.source.value=sample.replace('open the web site.','open the website.');e.source.oninput();
assert.equal(e.heading.textContent,'17 findings');assert.equal(e.reviewStale.hidden,false);assert.match(e.reviewStaleText.innerHTML,/Text changed on line 3\./);
assert(e.csv.disabled&&e.json.disabled);assert.match(e.annotated.innerHTML,/class="ln[^"]*is-changed/);
const web=idx('MSWSG-WORD-0142');assert.match(card(web),/changed-tag/);assert.match(card(web),/data-accept="\d+" disabled/);assert(!/changed-tag/.test(card(sample14)));
// Negative: a finding on a changed line cannot be accepted, and the text stays as typed.
const typed=e.source.value;acceptFinding(F()[web]);assert.equal(e.source.value,typed);assert.match(e.toastMessage.textContent,/text on this line changed/);
// Positive: a finding on an unchanged line still applies; the review refreshes first and keeps the typed edit.
acceptFinding(F()[sample14]);assert(e.source.value.includes('Amazon EC2'));assert(e.source.value.includes('open the website.'));assert.equal(e.reviewStale.hidden,true);
assert(!F().some(f=>f.id==='MSWSG-WORD-0142'));undoLast();
// Line mapping: a new first line moves later findings down by one and marks nothing below it as changed.
input(sample);const before=F().find(f=>f.id==='ORG-010').line;
e.source.value='New first line.\n'+sample;e.source.oninput();assert.equal(F().find(f=>f.id==='ORG-010').line,before+1);
assert.match(e.reviewStaleText.innerHTML,/line 1\./);assert(!/changed-tag/.test(card(idx('ORG-010'))));
// Exception: typing the text back to what was reviewed clears the changed state and enables reports again.
e.source.value=sample;e.source.oninput();assert.equal(e.reviewStale.hidden,true);assert.equal(e.csv.disabled,false);assert.equal(F().find(f=>f.id==='ORG-010').line,before);
// Re-run review from the bar updates the findings.
e.source.value=sample.replace('VMWare','VMware');e.source.oninput();e.rerunFromReview.onclick();assert.equal(e.heading.textContent,'16 findings');assert.match(e.toastMessage.textContent,/Review updated/);assert.equal(e.reviewStale.hidden,true);

// The done panel appears when every finding is handled and offers next steps.
input('Use web site.');e.cards.onclick({target:{dataset:{accept:'0'}}});
assert.match(e.cards.innerHTML,/All findings handled/);for(const step of ['coverage','compare','export'])assert.match(e.cards.innerHTML,new RegExp('data-next="?'+step));
e.cards.onclick({target:{dataset:{next:'coverage'}}});assert.equal(state('currentRoute'),'coverage');goRoute('review');
e.cards.onclick({target:{dataset:{next:'export'}}});assert.equal(state('currentRoute'),'export');goRoute('review');
// Negative: a clean document says No findings instead.
e.docClear.onclick();input('Click **Save**.');assert.match(e.cards.innerHTML,/No findings/);assert(!e.cards.innerHTML.includes('All findings handled'));

// Keyboard: with no finding selected, A and I select the first finding instead of acting.
input(sample);assert.equal(state('activeKey'),'');key('a');assert.equal(e.source.value,sample);assert.notEqual(state('activeKey'),'');

// Document menus open and close, and their items run the action.
e.openMenuButton.onclick({stopPropagation(){}});assert.equal(e.openMenu.hidden,false);
key('Escape');assert.equal(e.openMenu.hidden,true);
e.moreMenuButton.onclick({stopPropagation(){}});assert.equal(e.moreMenu.hidden,false);assert.equal(e.openMenu.hidden,true);
key('Escape');assert.equal(e.moreMenu.hidden,true);
e.source.value='Draft.';e.source.oninput();e.openMenuButton.onclick({stopPropagation(){}});e.sample.onclick();assert.equal(e.source.value,sample);assert.equal(e.heading.textContent,'17 findings');
// Regression (reported with a Markdown file): the change editor sits inside a finding card while it is open. Replacing the
// findings list with the editor inside deletes it from the page, and every later review then fails. Each list update
// must park the editor first. This fake list deletes the editor if it is still inside when the list is replaced.
{
 const script=html.split('<script>')[1].split('</script>')[0];
 assert.equal(script.split("$('cards').innerHTML=").length-1,1,'Only setCards writes the findings list');
 const ed=document.getElementById('changeEditor'),cards=document.getElementById('cards'),panel=document.getElementById('findingsPanel');
 let inCards=false,list=cards.innerHTML;
 ed.closest=sel=>sel==='#cards'&&inCards?cards:null;panel.querySelector=()=>null;panel.insertBefore=node=>{if(node===ed)inCards=false};
 Object.defineProperty(cards,'innerHTML',{configurable:true,get:()=>list,set:v=>{if(inCards){ids.delete('changeEditor');delete elements.changeEditor}list=v}});
 const steps=[['Review content',()=>e.run.onclick()],['typing after a review',()=>{e.source.value+='\nOpen the web site.';e.source.oninput()}],
  ['a settings change',()=>{e.audience.value='general';e.audience.onchange()}],['Clear document',()=>e.docClear.onclick()],['Load sample document',()=>e.sample.onclick()],
  ['a settings change before a review',()=>{e.docClear.onclick();e.audience.value='technical';e.audience.onchange()}]];
 for(const [name,step] of steps){inCards=true;step();assert(ids.has('changeEditor'),'The change editor was deleted by '+name);assert.equal(inCards,false,name+' did not park the editor')}
 e.sample.onclick();e.run.onclick();assert.equal(e.heading.textContent,'17 findings');assert.equal(e.bulkAccept.disabled,false);
 Object.defineProperty(cards,'innerHTML',{configurable:true,writable:true,value:list});
}
console.log('Typing keeps findings, combined filters, plain change lines, Ignore rule confirmation, done panel, keyboard selection, and document menu checks passed');
