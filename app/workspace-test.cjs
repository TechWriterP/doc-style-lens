'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),elements={},downloads=[],blobs=new Map();
const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
global.document={getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,focus(){},setSelectionRange(start,end){this.selectionStart=start;this.selectionEnd=end}}:null,createElement:()=>({click(){downloads.push({name:this.download,blob:blobs.get(this.href)})}})};
global.confirm=()=>true;URL.createObjectURL=blob=>{const id='blob:'+blobs.size;blobs.set(id,blob);return id};URL.revokeObjectURL=()=>{};
vm.runInThisContext(html.split('<script>')[1].split('</script>')[0]);
// The app opens empty; these checks start from the sample document.
vm.runInThisContext("$('sample').onclick()");

const e=elements,state=name=>vm.runInThisContext(name);
assert.equal(e.heading.textContent,'17 findings');assert.match(e.boot.textContent,/Ready/);
// Each navigation button shows exactly one view; review state is unchanged.
const views={navWorkspace:'viewReview',navWord:'viewExport',navAI:'viewAI',navSettings:'viewSettings',navCoverage:'viewCoverage'};
for(const [button,view] of Object.entries(views)){
 e[button].onclick();assert.equal(e[view].hidden,false);assert.equal(e[button].className,'nav-current');
 for(const other of Object.values(views))if(other!==view)assert.equal(e[other].hidden,true,other+' should be hidden');
 assert.equal(e.heading.textContent,'17 findings');
}
e.navWorkspace.onclick();assert.equal(e.heading.textContent,'17 findings');
// The Context view was removed; old #context links open the Review view.
assert.equal(document.getElementById('navContext'),null);assert.equal(document.getElementById('viewContext'),null);
e.navCoverage.onclick();showRoute('context');assert.equal(e.viewReview.hidden,false);assert.equal(e.viewCoverage.hidden,true);
// The Changes view was removed; old #changes links open the review in Compare mode.
assert.equal(document.getElementById('navWriter'),null);assert.equal(document.getElementById('viewChanges'),null);assert.equal(document.getElementById('saveChanges'),null);
showRoute('changes');assert.equal(e.viewReview.hidden,false);assert.equal(e.compare.hidden,false);setDocMode('review');assert.equal(e.compare.hidden,true);
e.findingSearch.value='VMWare';e.findingSearch.oninput();assert(e.cards.innerHTML.includes('VMware terminology'));assert(!e.cards.innerHTML.includes('Heading periods'));assert.match(e.notice.textContent,/1 shown/);assert.equal(e.heading.textContent,'17 findings');
e.findingFilters.onclick({target:{dataset:{filter:'src:Microsoft'}}});assert.match(e.notice.textContent,/0 shown/);assert.match(e.cards.innerHTML,/Try another filter/);
e.clearSearch.onclick();assert.equal(e.findingSearch.value,'');assert(e.clearSearch.hidden);assert(e.cards.innerHTML.includes('Heading periods'));assert.equal(state('findingFilter').size,0);
e.findingSearch.value='ORG-007';e.findingSearch.oninput();e.cards.onclick({target:{dataset:{change:'0'}}});assert.equal(e.replacement.value,'Amazon EC2');
// Search changes the visible list, never the exported findings.
e.json.onclick();
(async()=>{
 const report=JSON.parse(await downloads.at(-1).blob.text());assert.equal(report.findings.length,17);
 e.findingSearch.value='<img src=x onerror=alert(1)>';e.findingSearch.oninput();assert(!e.cards.innerHTML.includes('<img'));
 e.source.value='Click **Save**.';e.source.oninput();assert(e.json.disabled);assert.equal(e.reviewStale.hidden,false);assert.match(e.reviewStaleText.innerHTML,/Text changed on line 1/);e.run.onclick();assert.equal(e.reviewStale.hidden,true);assert.equal(e.findingSearch.value,'<img src=x onerror=alert(1)>');assert.equal(e.heading.textContent,'0 findings');assert.match(e.documentLabel.textContent,/Pasted text/);
 assert(html.includes('class=skip-link'));assert(html.includes('prefers-reduced-motion'));assert(!html.includes('STYLES_CODE'));assert(!html.includes('WORKSPACE_UI_CODE'));
 console.log('Workspace navigation, finding search/filter, approval mapping, stale feedback, export scope, and startup checks passed');
})().catch(err=>{console.error(err);process.exitCode=1});
