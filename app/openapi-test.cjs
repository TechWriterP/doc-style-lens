'use strict';
// The YAML and JSON reader, the review of OpenAPI files, the OpenAPI checks, safe changes, the page, and the CLI.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');
const Y=require('./yaml'),O=require('./openapi'),P=require('./profiles'),C=require('./changes'),{importFile}=require('./formats'),db=require('./inventory.json');
let checks=0;const test=(name,fn)=>{try{fn();checks++}catch(e){e.message=name+': '+e.message;throw e}};

// ---------- Reader ----------
const plain=s=>{const d=Y.parse(s),v=n=>n.type==='map'?Object.fromEntries(n.items.map(x=>[x.name,v(x.value)])):n.type==='seq'?n.items.map(v):n.style==='alias'?'*':d.text(n);return v(d.root)};
for(const [name,source,want] of [
 ['maps and lists','a: 1\nb:\n  c: x y\n  d:\n  - 1\n  - e: 2\n    f: 3\n  -\n    - n\n',{a:'1',b:{c:'x y',d:['1',{e:'2',f:'3'},['n']]}}],
 ['comments and blank lines','# top\n\na: 1 # one\n# mid\nb: x#y\n\n',{a:'1',b:'x#y'}],
 ['quotes',"a: 'it''s # fine: yes'\nb: \"q \\\" \\u00e9 \\\\ \\x41\\n2\"\n\"c d\": 3\n",{a:'it\'s # fine: yes',b:'q " é \\ A\n2','c d':'3'}],
 ['block text','a: |\n  one\n    two # kept\n\n  three\nb: >-\n  fold\n  ed\nc: 1\n',{a:'one\n  two # kept\n\nthree',b:'fold\ned',c:'1'}],
 ['block text with an indentation number','a: |2\n    two\n  zero\nb: 1\n',{a:'  two\nzero',b:'1'}],
 ['plain text on several lines','a: one\n  two\n\n  three\nb: 1\n',{a:'one\ntwo\n\nthree',b:'1'}],
 ['flow','a: {b: 1, "c":[x, \'y, z\', {d: }], e: http://h:8/p}\nf: []\ng: [\n  1,\n  2,\n]\n',{a:{b:'1',c:['x','y, z',{d:''}],e:'http://h:8/p'},f:[],g:['1','2']}],
 ['JSON','{\n\t"a": {"b": [1, true, null, "x\\/y"]},\n\t"c": ""\n}\n',{a:{b:['1','true','null','x/y']},c:''}],
 ['anchors, aliases, and tags','a: &x\n  b: 1\nc: *x\nd: !!str 12\ne: &y text\n',{a:{b:'1'},c:'*',d:'12',e:'text'}],
 ['document markers','%YAML 1.2\n---\na: 1\n...\n',{a:'1'}],
 ['no final line break','a: |\n  x',{a:'x'}]
])test(name,()=>assert.deepEqual(plain(source),want));
for(const [name,source,line] of [
 ['tab indentation','a:\n\tb: 1\n',2],['colon in plain text','a: 1\nb: use this: that\n',2],['open quotation mark','a: 1\nb: "x\n',2],['open list','a: [1, 2\n',1],['bad indentation','a:\n    b: 1\n  c: 2\n',3],
 ['missing colon','a: 1\nb\nc: 2\n',2],['two documents','a: 1\n---\nb: 2\n',2],['bad escape','a: "\\q"\n',1],['text after a value','a: "x" y\n',1],['complex key','? a\n: b\n',1],['missing comma','{"a": 1\n "b": 2}',2],['too deep','['.repeat(500),1]
])test('error: '+name,()=>assert.throws(()=>plain(source),new RegExp('^Error: Line '+line+': ')));
test('names never reach object prototypes',()=>{const d=Y.parse('__proto__:\n  polluted: 1\nconstructor: 2\n');assert.equal(Y.get(d.root,'constructor').type,'scalar');assert.equal({}.polluted,undefined);assert.equal(Y.get(d.root,'toString'),undefined)});
test('aliases are not expanded',()=>{let s='a0: &a0 [x]\n';for(let i=1;i<60;i++)s+='a'+i+': &a'+i+' ['+('*a'+(i-1)+' ,').repeat(9)+'*a0 ]\n';const t=Date.now();Y.parse(s);assert(Date.now()-t<500)});
test('every character maps to its place',()=>{const s=fs.readFileSync('openapi-sample.yaml','utf8'),d=Y.parse(s);let n=0;const w=x=>{if(x.type==='map')x.items.forEach(i=>w(i.value));else if(x.type==='seq')x.items.forEach(w);else{const {text,at}=d.mapped(x);assert.equal(at.length,text.length+1);for(let i=0;i<text.length;i++){n++;assert(at[i]<at[i+1]);assert(s[at[i]]===text[i]||s[at[i]]==='\\')}}};w(d.root);assert(n>500)});

// ---------- Files ----------
const sample=fs.readFileSync('openapi-sample.yaml','utf8'),info={format:'OpenAPI'},all=['Microsoft','Google','OpenAPI'];
const run=(text,options={})=>P.run(text,db,{guides:all,documentType:'api',documentInfo:info,organizationProfile:P.defaults(db),...options});
const imported=[];
(async()=>{
 for(const [name,text,version] of [['a.yaml',sample,'3.1.0'],['a.YML',sample,'3.1.0'],['a.json','{"swagger":"2.0","paths":{}}','2.0']]){const d=await importFile(name,Buffer.from(text));assert.deepEqual([d.format,d.version],['OpenAPI',version]);imported.push(name)}
 for(const [name,text,why] of [['a.json','{"name":"x"}',/isn’t an OpenAPI description/],['a.yaml','openapi: 4.0.0\n',/version “4\.0\.0” isn’t supported/],['a.yaml','openapi: 3.1.0\ninfo:\n\tx: 1\n',/^Error: Line 3: A tab/],['a.yaml','- 1\n',/isn’t an OpenAPI/],['a.xml','<a/>',/Choose a Word, Markdown/]])await assert.rejects(()=>importFile(name,Buffer.from(text)),why);
 checks+=8;
 test('pasted text',()=>{for(const [s,want] of [[sample,true],['{\n  "openapi": "3.0.0"}',true],['---\nswagger: "2.0"\n',true],['# openapi: 3.0\n\nText',false],['Use openapi: 3.0.',false],['openapi: yes',false],['{"a":{"openapi":"3.0.0"}}',false],['\n'.repeat(5000)+'x',false]])assert.equal(O.looksLike(s),want,s.slice(0,30))});

 // ---------- Wording ----------
 const r=run(sample),at=f=>sample.split('\n')[f.line-1].slice(f.column-1,f.column-1+f.before.length);
 test('findings point to the file',()=>{assert(r.findings.length>10);for(const f of r.findings){assert.equal(at(f),f.before);assert.equal(f.context,sample.split('\n')[f.line-1]);assert(f.location);C.findingRange(sample,f)}});
 const wording=r.findings.filter(f=>!O.owns(f.id));
 test('titles, summaries, and descriptions are reviewed',()=>{for(const [word,where] of [['In order to','API information · description'],['e.g.','GET /orders · description'],['e.g.','GET /orders · Response 200 · description']])assert(wording.some(f=>f.before===word&&f.location===where),word+' '+where)});
 test('code, values, and names are not reviewed',()=>assert(!wording.some(f=>/enum|this code/.test(f.context))&&wording.filter(f=>f.context.includes('customer')&&f.before==='e.g.').length===1));
 test('the report names the guides and the file',()=>{assert.equal(r.profile,'Microsoft + Google + OpenAPI + Team');assert.deepEqual(r.guides,all);assert.equal(r.preferredGuide,'Microsoft');assert.equal(r.openapi.version,'3.1.0');assert.equal(r.execution.length,Object.keys(db.rules).filter(id=>!id.startsWith('STR-')).length);for(const x of r.execution)assert.equal(x.count,r.findings.filter(f=>f.id===x.id||(f.also||[]).some(a=>a.id===x.id&&false)).length+(r.findings.filter(f=>(f.also||[]).some(a=>a.id===x.id)).length),x.id)});
 test('one wording guide, or none',()=>{const g=run(sample,{guides:['Google']});assert(!g.findings.some(f=>/^(?:MSWSG|OAS)/.test(f.id))&&g.findings.some(f=>f.id.startsWith('GDSG')));const o=run(sample,{guides:['OpenAPI'],team:false});assert(o.findings.length&&o.findings.every(f=>O.owns(f.id)));assert.equal(o.preferredGuide,null)});
 test('team conventions apply',()=>{const t=sample.replace('List orders','List AWS EC2 orders');assert(run(t,{guides:['OpenAPI']}).findings.some(f=>f.id==='ORG-007'&&f.location==='GET /orders · summary'));assert(!run(t,{team:false}).findings.some(f=>f.authority==='Team'))});
 test('protected names',()=>{const t=sample.replace('List orders','List the e-mail orders');assert(run(t).findings.some(f=>f.before==='e-mail'));assert(!run(t,{protectedTerms:['e-mail']}).findings.some(f=>f.before==='e-mail'))});
 test('other files skip the OpenAPI checks',()=>{const m=P.run('Please click on e.g. this.',db,{guides:all});const rows=m.execution.filter(x=>O.owns(x.id));assert.equal(rows.length,82);assert(rows.every(x=>x.status==='Not applicable'&&x.reason==='Not an OpenAPI file'));assert(!m.findings.some(f=>O.owns(f.id)));assert(!P.run('Text.',db,{}).execution.some(x=>O.owns(x.id)))});
 test('rules that need a list or a table don’t apply without one',()=>{const row=(t,id)=>run(t).execution.find(x=>x.id===id);assert.equal(row(sample,'MSWSG-RULE-0002').status,'Not applicable');assert.equal(row(sample,'MSWSG-RULE-0008').count,1);assert.equal(row(sample.replace('A note for the driver.','"1. Open it.\\n2. Save it."'),'MSWSG-RULE-0002').status,'Passed')});
 test('a repeated review gives the same result',()=>assert.deepEqual(JSON.stringify(run(sample)),JSON.stringify(r)));

 // ---------- OpenAPI checks: a flagged and an accepted case, and exceptions ----------
 const op=(body,rest='')=>'openapi: 3.1.0\ninfo: {title: T, version: "1", description: D}\npaths:\n  /a:\n    get:\n'+body.replace(/^/gm,'      ')+'\n'+rest,ok="responses: {'200': {description: Done.}, '404': {description: Missing.}}";
 const hits=(text,n)=>run(text,{guides:['OpenAPI'],team:false}).findings.filter(f=>f.id==='OAS-RULE-'+String(n).padStart(4,'0'));
 const top=s=>'openapi: 3.1.0\n'+s+'\n',schema=s=>top('components:\n  schemas:\n    A:\n'+s.replace(/^/gm,'      ')),media=s=>op("responses:\n  '200':\n    description: Done.\n    content:\n"+s.replace(/^/gm,'      '));
 for(const [n,bad,good,exceptions] of [
  [1,top('info: {title: T}'),top('info: {title: T, description: D}'),[]],
  [2,op(ok),op('summary: List\n'+ok),[top("paths: {/a: {get: {$ref: 'x.yaml'}}}")]],
  [3,op(ok),op('description: Lists it.\n'+ok),[]],
  [4,op('parameters: [{name: a, in: query}]\n'+ok),op('parameters: [{name: a, in: query, description: D}]\n'+ok),[op("parameters: [{$ref: '#/components/parameters/A'}]\n"+ok)]],
  [5,op('requestBody: {content: {}}\n'+ok),op('requestBody: {description: D}\n'+ok),[op("requestBody: {$ref: '#/x'}\n"+ok)]],
  [6,op("responses: {'200': {content: {}}}"),op(ok),[op("responses: {'200': {summary: Done.}}").replace('3.1.0','3.2.0'),op("responses: {'200': {$ref: '#/x'}}")]],
  [7,schema('properties: {a: {type: string}}'),schema('properties: {a: {type: string, description: D}}'),[schema("properties: {a: {$ref: '#/x'}, b: {allOf: [{$ref: '#/x'}]}}")]],
  [8,media('application/json: {schema: {type: object}}'),media('application/json: {example: {a: 1}}'),[media('image/png: {}'),media("application/json: {schema: {$ref: 'x.yaml'}}"),media('application/json: {schema: {type: array, items: {properties: {a: {examples: [1]}}}}}')]],
  [9,top('tags: [{name: a}]'),top('tags: [{name: a, description: D}]'),[]],
  [10,op('tags: [a]\n'+ok),op('tags: [a]\n'+ok,'tags: [{name: a}]\n'),[]],
  [11,op(ok),op('operationId: a\n'+ok),[]],
  [12,op('operationId: a\n'+ok,'    put: {operationId: a}\n'),op('operationId: a\n'+ok,'    put: {operationId: A}\n'),[]],
  [13,op('deprecated: true\n'+ok),op('deprecated: true\ndescription: Use GET /b instead.\n'+ok),[op('deprecated: false\n'+ok)]],
  [14,op('summary: List it\ndescription: List it.\n'+ok),op('summary: List it\ndescription: Lists it in order.\n'+ok),[op('summary: List it\n'+ok)]],
  [15,op("responses: {'200': {description: D}}"),op(ok),[op('responses: {default: {description: D}}'),op('responses: {4XX: {description: D}}')]],
  [16,top('servers: [{url: a}, {url: b}]'),top('servers: [{url: a, description: A}, {url: b, description: B}]'),[top('servers: [{url: a}]')]]
 ])test('OAS-RULE-'+n,()=>{const f=hits(bad,n);assert(f.length,'flag');assert.equal(C.literalSuggestion(f[0]),f[0].before);assert.equal(hits(good,n).length,0,'accept');exceptions.forEach((x,i)=>assert.equal(hits(x,n).length,0,'exception '+(i+1)))});
 test('empty text counts as missing',()=>assert.equal(hits(op("summary: ''\n"+ok),2).length,1));
 test('severity follows the version',()=>{const t=op("responses: {'200': {content: {}}}");assert.deepEqual([hits(t,6)[0].severity,hits(t,6)[0].confidence],['Major','High']);const n=hits(t.replace('3.1.0','3.2.0'),6)[0];assert.deepEqual([n.severity,n.confidence],['Minor','Review']);assert.match(n.reference,/v3\.2\.1\.html#response-object$/)});
 test('version 2.0',()=>{const t='swagger: "2.0"\npaths:\n  /a:\n    post:\n      parameters: [{name: b, in: body, schema: {type: object}}]\n      responses: {200: {description: D, schema: {$ref: "#/definitions/A"}}}\ndefinitions:\n  A: {properties: {x: {type: string}}}\n';assert.equal(hits(t,4).length,1);assert.equal(hits(t,7)[0].location,'Schema A');assert.equal(hits(t,8).length,2);assert.match(hits(t,8)[0].reference,/v2\.0\.html#response-object$/);assert.equal(hits(t.replace('x: {','x: {example: 1, '),8).length,1)});
 test('webhooks, callbacks, and extensions',()=>{const t=top('webhooks: {new: {post: {}}}\nx-info: {paths: {/z: {get: {}}}}');assert.deepEqual(hits(t,2).map(f=>f.location),['POST Webhook new']);assert.equal(hits(op('callbacks: {done: {"{$url}": {post: {}}}}\nsummary: S\n'+ok),2).length,1)});
 test('references that go in circles',()=>{const t=media("application/json: {schema: {$ref: '#/components/schemas/A'}}")+"components: {schemas: {A: {properties: {a: {$ref: '#/components/schemas/A'}}}, B: {$ref: '#/components/schemas/B'}}}\n";assert.equal(hits(t,8).length,1)});
 test('the rule examples show the problem',()=>{for(const x of Object.values(db.rules).filter(x=>O.owns(x.id))){assert(x.tests.flag&&x.tests.accept&&x.exception);assert.match(x.reference,/^https:\/\/spec\.openapis\.org\/oas\/v(?:3\.1\.2|3\.2\.1|3\.0\.4|2\.0)\.html#[a-z-]+$/);Y.parse(x.tests.flag);Y.parse(x.tests.accept)}});

 // ---------- Changes ----------
 const edit=(text,report,find,after)=>{const start=text.indexOf(find);return C.applyChange(text,C.planChange(text,start,start+find.length,after,report))};
 test('every one-click fix keeps the file valid',()=>{let n=0;for(const f of r.findings){const after=C.literalSuggestion(f);if(after===f.before)continue;const {start,end}=C.findingRange(sample,f);run(C.applyChange(sample,C.planChange(sample,start,end,after,r)));n++}assert(n>=3)});
 test('a fix is written for its quotation marks',()=>{const t=top("info: {title: T, description: 'He logs in, or can not.'}"),rep=run(t);const enc=run(top('info:\n  description: "Use filename x."\n'));assert(rep&&enc);const one=edit(t,rep,'can not',"can''t");assert(run(one))});
 test('changes that break the file are refused',()=>{const bad=/would break the API file/;
  const t=top('info:\n  title: Orders\n  description: Lists the orders\n  version: "1"'),rep=run(t);
  for(const after of ['Lists: the','Lists #the','Lists\nthe','- Lists: the','"Lists the','[Lists the'])assert.throws(()=>edit(t,rep,'Lists the',after),bad,after);
  assert.throws(()=>edit(t,rep,'Orders','true'),bad);assert.throws(()=>edit(t,rep,'title: Orders','title: Orders\n  x: 1'),/Keep protected names|break/);assert.match(edit(t,rep,'Lists the','Returns the'),/description: Returns the orders\n/)});
 test('names, values, and escapes are protected',()=>{for(const [find,after] of [['listOrders','getOrders'],['\\"filename\\" of','“file name” of'],['`e.g.` filter','filter']])assert.throws(()=>edit(sample,r,find,after),/protected/)});

 // ---------- CLI ----------
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dsl-')),cli=(args,input)=>spawnSync(process.execPath,['cli.js',...args],{encoding:'utf8',input,maxBuffer:1e8});
 test('CLI',()=>{
  const out=cli(['openapi-sample.yaml','--api','--guides=microsoft,openapi']);assert.equal(out.status,0,out.stderr);const j=JSON.parse(out.stdout);assert.equal(j.profile,'Microsoft + OpenAPI + Team');assert.equal(j.document.format,'OpenAPI');assert(j.findings.some(f=>f.id==='OAS-RULE-0012'));
  assert.equal(JSON.parse(cli(['-','--guides=openapi'],sample).stdout).openapi.version,'3.1.0');
  fs.writeFileSync(path.join(tmp,'x.json'),'{"a":1}');const no=cli([path.join(tmp,'x.json')]);assert.equal(no.status,1);assert.match(no.stderr,/isn’t an OpenAPI description/);
  assert.equal(JSON.parse(cli(['openapi-sample.yaml']).stdout).profile,'Microsoft + OpenAPI + Team');assert.equal(JSON.parse(cli(['openapi-sample.yaml','--guides=microsoft']).stdout).profile,'Software documentation');
  const c=cli(['openapi-sample.yaml','--context']);assert.equal(c.status,1);assert.match(c.stderr,/don’t cover OpenAPI files/);assert.equal(cli(['openapi-sample.yaml','--guides=openapi','--first=openapi']).status,2)});
 test('reports of a file on one line',()=>{
  const o={openapi:'3.0.3',info:{title:'T',version:'1'},paths:{}};for(let i=0;i<200;i++)o.paths['/a'+i]={get:{summary:'Get the e-mail '+i,responses:{200:{description:'OK'}}}};
  const line=JSON.stringify(o),file=path.join(tmp,'line.json');fs.writeFileSync(file,line);
  const out=cli([file]);assert.equal(out.status,0,out.stderr);const found=JSON.parse(out.stdout).findings;assert(found.length>=200);assert(out.stdout.length<2e6,'report size '+out.stdout.length);
  for(const f of found){assert(f.context.length<=f.before.length+402);assert(f.context.includes(f.before));assert(line.includes(f.context.replace(/^…|…$/g,'')))}
  // Negative: an ordinary line is quoted in full. Exception: 1,000 characters are kept, and the parts at both ends have one ellipsis.
  const {shortContext}=require('./formats'),at=(context,column)=>shortContext({context,column,before:'x'}).context;
  assert.equal(at('x'.repeat(1000),1).length,1000);assert.match(at('x'.repeat(1001),1),/^x{201}…$/);assert.match(at('x'.repeat(1001),1001),/^…x{201}$/)});
 fs.rmSync(tmp,{recursive:true});

 // ---------- Page, with simulated page objects ----------
 const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),data=new Map(),blobs=[],store={getItem:k=>data.has(k)?data.get(k):null,setItem(k,v){data.set(k,String(v))},removeItem(k){data.delete(k)}};
 const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
 function load(){
  const elements={},document={documentElement:{dataset:{}},getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,focus(){},setSelectionRange(a,b){this.selectionStart=a;this.selectionEnd=b}}:null,createElement:()=>({click(){blobs.push(this.download)}}),querySelector:()=>null};
  const ctx=vm.createContext({document,confirm:()=>true,console,setTimeout,clearTimeout,TextEncoder,TextDecoder,URL:{createObjectURL:()=>'blob:x',revokeObjectURL(){}},Blob,structuredClone,queueMicrotask,atob,btoa,location:{protocol:'file:',hash:''},navigator:{},addEventListener(){},localStorage:store});
  vm.runInContext(html.split('<script>')[1].split('</script>')[0],ctx);
  return {e:new Proxy({},{get:(_,k)=>document.getElementById(k)}),q:code=>{const v=vm.runInContext(code,ctx);return v&&typeof v==='object'?JSON.parse(JSON.stringify(v)):v}};
 }
 const {e,q}=load(),open=(name,text)=>{const b=Buffer.from(text);return e.file.onchange({target:{files:[{name,size:b.length,arrayBuffer:async()=>b}],value:''}})};
 // OpenAPI isn't a style guide on the Review page. A saved choice from an earlier version is left out.
 assert(!ids.has('guideOpenAPI')&&!ids.has('setGuideOpenAPI'));q("setGuide('OpenAPI',true)");assert.deepEqual(q('guidesOn'),['Microsoft']);assert.equal(q("chooseGuides(['OpenAPI'])"),false);assert.deepEqual(q('guidesOn'),['Microsoft']);
 // An API file that's opened on the Review page goes to its own page. The document on Review stays.
 e.source.value='Please wait.';await open('orders.yaml',sample);assert.equal(q('api.name'),'orders.yaml');assert.equal(q('currentRoute')==='api'||/^#?api$/.test(q('location.hash')),true);assert.equal(e.source.value,'Please wait.');q("showRoute('api')");
 assert.equal(e.apiVersion.textContent,'OpenAPI 3.1.0');assert.equal(q('api.mode'),'review');assert(q("api.report.findings.some(f=>f.authority==='OpenAPI')&&api.report.findings.some(f=>f.authority==='Microsoft')"));assert.match(e.apiChips.innerHTML,/src:OpenAPI/);
 // Components: every part is listed, and the counts of the parts add up.
 assert.deepEqual(q("api.parts.filter(p=>!p.parent).map(p=>p.label)"),['General settings','API information','Servers','Tags','Paths','Parameters','Schemas']);
 assert.equal(q("api.parts.filter(p=>!p.parent).reduce((n,p)=>n+p.total,0)"),q('api.report.findings.length'));
 assert.equal(q("api.report.findings.every(f=>{const p=api.parts.find(x=>x.id===api.places.get(f).at(0)),at=api.starts[f.line-1]+f.column-1;return p.id==='general'||p.from<=at&&at<Math.max(p.to,p.from+1)})"),true);
 q("apiChoose('paths//orders/get')");assert.match(e.apiHeading.textContent,/ in GET \/orders$/);assert(q("apiRows.length>0&&apiRows.every(f=>/^GET \\/orders( |$)/.test(f.location))"));assert.match(e.apiParts.innerHTML,/data-part="paths\/\/orders\/get" aria-current=true/);
 q("apiChoose('schemas')");assert(q("apiRows.every(f=>f.location.startsWith('Schema'))"));q("apiChoose('')");
 // A finding opens with what to do, and Edit here goes to the place without changing the text.
 q("apiActivate(apiRows.find(f=>f.id==='OAS-RULE-0004'))");assert.match(e.apiCards.innerHTML,/What to do/);assert.match(e.apiCards.innerHTML,/spec\.openapis\.org\/oas\/v3\.1\.2\.html/);assert.match(e.apiCode.innerHTML,/is-active/);
 // The card shows the field, its place, and an example. The button adds it, selects the placeholder, and can be undone.
 q("apiActivate(apiRows.find(f=>f.id==='OAS-RULE-0002'))");assert.match(e.apiCards.innerHTML,/Add “summary” to POST \/orders/);assert.match(e.apiCards.innerHTML,/Add this on line \d+/);assert.match(e.apiCards.innerHTML,/>Missing summary</);assert.match(e.apiCards.innerHTML,/&lt;Verb and object/);assert.match(e.apiCards.innerHTML,/For example<\/b> <code>summary: List orders/);assert.match(e.apiCards.innerHTML,/data-add="\d+">Add summary</);
 {const count=q('api.report.findings.length');q("apiAdd(api.active)");assert.equal(q('api.mode'),'edit');assert.equal(e.apiSource.value,q('api.source'));assert.equal(e.apiSource.value.slice(e.apiSource.selectionStart,e.apiSource.selectionEnd),'<Verb and object, such as List orders>');assert.match(e.apiState.textContent,/^Line \d+: Type your text over/);assert.equal(q('api.report.findings.length'),count);
  q("apiMode('review');apiActivate(apiRows.find(f=>f.id==='OAS-RULE-0002'))");assert.match(e.apiCards.innerHTML,/Fill in summary</);e.apiUndo.onclick();assert.equal(q('api.source'),sample)}
 q("apiActivate(apiRows.find(f=>f.id==='OAS-RULE-0004'))");q("apiEditHere(api.active)");assert.equal(q('api.mode'),'edit');assert.equal(e.apiSource.value,sample);assert.equal(sample.slice(e.apiSource.selectionStart,e.apiSource.selectionEnd),'limit');q("apiMode('review')");
 // Accept, accept all, ignore, and undo.
 const n0=q('api.report.findings.length');q("apiAccept(api.report.findings.find(f=>f.id.startsWith('MSWSG')&&literalSuggestion(f)!==f.before))");assert.equal(q('api.report.findings.length'),n0-1);O.open(q('api.source'));e.apiUndo.onclick();assert.equal(q('api.source'),sample);assert.equal(q('api.report.findings.length'),n0);
 const two=sample.replace('The order ID.','In order to find it, use the ID.');assert.equal(e.apiAcceptAll.hidden,true,'one replacement has its own button');q("apiLoad("+JSON.stringify(two)+",'orders.yaml')");assert.equal(q('apiQuick(apiRows).length'),2);assert.equal(e.apiAcceptAll.hidden,false);e.apiAcceptAll.onclick();O.open(q('api.source'));assert.match(q('api.source'),/To call the API/);assert.match(q('api.source'),/To find it/);assert.match(e.apiState.textContent,/2 changes accepted/);e.apiUndo.onclick();assert.equal(q('api.source'),two);assert.equal(e.apiUndo.disabled,true);q("apiLoad("+JSON.stringify(sample)+",'orders.yaml')");
 q("apiIgnore([apiRows[0]])");assert.equal(q('apiVisible().length'),n0-1);assert.match(e.apiChips.innerHTML,/Show ignored/);q("apiSetSource(api.source)");assert.equal(q('apiVisible().length'),n0-1,'an ignored finding stays ignored after a new review');e.apiUndo.onclick();assert.equal(q('apiVisible().length'),n0);
 // Accept all never changes the structure: a replacement that breaks YAML is left out.
 q("apiLoad("+JSON.stringify(top('info:\n  title: T\n  version: "1"\n  description: In order to start, wait. In order to stop, wait.\npaths: {}'))+")");q("literalSuggestion=(old=>f=>f.column>40&&f.id.startsWith('MSWSG')?'To: x':old(f))(literalSuggestion)");e.apiAcceptAll.onclick();O.open(q('api.source'));assert.match(q('api.source'),/description: To start, wait\. In order to stop/);assert.match(e.apiState.textContent,/1 change accepted\. 1 was left out/);
 // The writing checks can be off. The OpenAPI checks always run.
 q("apiLoad("+JSON.stringify(sample)+",'orders.yaml')");e.apiWording.onchange({target:{checked:false}});assert(q("api.report.findings.length>0&&api.report.findings.every(f=>f.authority==='OpenAPI')"));e.apiWording.onchange({target:{checked:true}});
 // A change in Settings refreshes the review when the page opens.
 q("setGuide('Google',true);showRoute('api')");assert(q("api.report.checks.some(id=>id.startsWith('GDSG-'))"));q("setGuide('Google',false);showRoute('api')");assert(!q("api.report.checks.some(id=>id.startsWith('GDSG-'))"));
 // Checks: every rule is in one group, and the page names the version.
 e.apiChecksTab.onclick();assert.equal((e.apiCards.innerHTML.match(/data-rule=/g)||[]).length,82);assert.match(e.apiCards.innerHTML,/version 3\.1<\/b> \(release 3\.1\.2\)/);assert.match(e.apiCards.innerHTML,/Not part of version 3\.1 <b>\d/);assert.match(e.apiCards.innerHTML,/To add Google’s rules for API reference text/);
 // With Google, the list also has its 11 rules for API reference text. The advice of this tool is marked as advice.
 q("setGuide('Google',true);showRoute('api')");assert.equal((e.apiCards.innerHTML.match(/data-rule=/g)||[]).length,93);assert.match(e.apiCards.innerHTML,/also checked against Google’s rules/);q("setGuide('Google',false);showRoute('api')");
 e.apiFindingsTab.onclick();q("apiLoad("+JSON.stringify(sample.replace('summary: List orders','summary: List orders.'))+",'orders.yaml');apiActivate(apiRows.find(f=>f.id==='OAS-RULE-0076'))");assert.match(e.apiCards.innerHTML,/Advice, not a requirement/);assert.match(e.apiCards.innerHTML,/data-accept=/);q("apiAccept(api.active)");assert.equal(q('api.source'),sample);q("apiLoad("+JSON.stringify(sample)+",'orders.yaml')");
 // Exports keep the file type, and leave out ignored findings.
 e.apiExportFile.onclick();assert.equal(blobs.at(-1),'orders.yaml');q("apiSetSource(api.source+'\\n# note\\n')");e.apiExportFile.onclick();assert.equal(blobs.at(-1),'orders-reviewed.yaml');e.apiExportCsv.onclick();assert.equal(blobs.at(-1),'docstylelens-api-report.csv');e.apiExportJson.onclick();assert.equal(blobs.at(-1),'docstylelens-api-report.json');
 // An error names the line, keeps the text, and opens the editor. Reports wait for a review.
 e.apiSource.value=sample.replace('summary: List orders','summary: List: orders');e.apiSource.oninput();assert.match(e.apiState.textContent,/text changed/);assert.equal(e.apiExportCsv.disabled,true);e.apiRun.onclick();assert.match(e.apiError.textContent,/^Line 19:/);assert.equal(q('api.mode'),'edit');assert(e.apiSource.value.includes('List: orders'));
 const before=q('api.source'),b=Buffer.from('{"a":1}');await e.apiFile.onchange({target:{files:[{name:'bad.json',size:7,arrayBuffer:async()=>b}],value:''}});assert.match(e.apiError.textContent,/isn’t an OpenAPI description/);assert.equal(q('api.source'),before);
 // Text from a file is never treated as markup.
 q("apiLoad("+JSON.stringify(top('info: {title: "<img src=x>", version: "1"}\npaths: {"/<b>x": {get: {summary: "<i>", tags: ["<u>"]}}}\ntags: [{name: "<s>"}]'))+",'<em>.yaml')");q("api.open.add('paths');apiTree();apiActivate(apiRows[0])");for(const id of ['apiParts','apiCards','apiCode','apiChips'])assert(!/<(?:img|b>x|i>|u>|s>|em>)/.test(e[id].innerHTML),id);
 // API text that's pasted on the Review page isn't reviewed there. A button moves it.
 q("replaceText("+JSON.stringify(sample)+")");assert.equal(q('result'),null);assert.match(e.apiNote.innerHTML,/API files page/);e.apiNote.onclick({target:{id:'apiMove'}});assert.equal(q('api.source'),sample);
 q("replaceText('Please click on the link.')");assert(q('!!result'));assert.equal(e.apiNote.hidden,true);
 // The keys of the Review page.
 q("showRoute('api');apiKey({key:'j',preventDefault(){}})");assert.equal(q('apiRows.indexOf(api.active)'),0);q("apiKey({key:'i',preventDefault(){}})");assert.equal(q('api.ignored.size'),1);q("apiKey({key:'z',metaKey:true,preventDefault(){}})");assert.equal(q('api.ignored.size'),0);
 // The sample opens with findings from the specification.
 q('apiLoad(apiExample)');assert.equal(q('api.error'),'');assert(q("['0017','0021','0023','0027','0032','0033','0050','0051','0060'].every(n=>api.report.findings.some(f=>f.id==='OAS-RULE-'+n))"));
 // The library lists the rules, and the choice is remembered.
 q("showRoute('rules')");e.viewRules.onclick({target:{dataset:{librule:'OAS-RULE-0006'}}});assert.match(e.libDetail.innerHTML,/Response description/);assert.equal(q("[...libFixesNow()].filter(([id,k])=>OpenApi.owns(id)&&k==='judgment').length"),80);
 q("goRoute=(r,then)=>{showRoute(r);then?.()}");e.viewRules.onclick({target:{dataset:{libapi:'OAS-RULE-0060'}}});assert.equal(q('currentRoute'),'api');assert(q("apiRows.length===1&&apiRows[0].id==='OAS-RULE-0060'"));
 checks+=22;
 console.log(checks+' OpenAPI checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
