'use strict';
// What to add when something is missing in an API file: the exact text in each file style, the place, and the placeholder.
const assert=require('node:assert/strict'),fs=require('node:fs'),O=require('./openapi'),D=require('./openapi-add'),Y=require('./yaml'),P=require('./profiles'),db=require('./inventory.json');
let passed=0;const test=(name,fn)=>{try{fn();passed++}catch(e){e.message=name+': '+e.message;throw e}};
const run=text=>P.run(text,db,{guides:['OpenAPI'],team:false,documentInfo:{format:'OpenAPI'}}),id=n=>'OAS-RULE-'+String(n).padStart(4,'0');
const add=(text,n,where)=>{const f=run(text).findings.find(f=>f.id===id(n)&&(!where||f.location===where));assert(f,'finding '+n);const p=O.addition(f);assert(p,'addition '+n);return {f,p,next:p.next,chosen:p.next.slice(...p.select)}};
const yaml='openapi: 3.1.0\ninfo:\n  title: T # name\n  version: "1"\npaths:\n  /orders:\n    post:\n      tags: [Orders]\n      summary: Create an order\n      parameters:\n        - name: limit\n          in: query\n          schema: {type: integer}\n      responses:\n        "200": {content: {}}\n';

test('the message names the field and the object',()=>{const {f}=add(yaml,3);assert.equal(f.change,'Add “description” to POST /orders. Explain the behavior, limits, and side effects.');assert.match(add(yaml,4).f.change,/^Add “description” to the parameter “limit”\./);assert.match(add(yaml,1).f.change,/^Add “description” to info\./)});
test('YAML: after the summary, the title, and the name, with the same indentation',()=>{
 assert(add(yaml,3).next.includes('      summary: Create an order\n      description: <What the operation does, its limits, and its side effects>\n      parameters:'));
 assert(add(yaml,1).next.includes('  title: T # name\n  description: <What the API does and who it is for>\n  version:'));
 assert(add(yaml,4).next.includes('          in: query\n          description: <What the value controls, its format, and its default>\n          schema:'))});
test('YAML: first in the object when there is nothing to follow, and flow style on one line',()=>{const t=yaml.replace('      tags: [Orders]\n      summary: Create an order\n','');assert(add(t,3).next.includes('    post:\n      description: <'));assert(add(yaml,6).next.includes(`"200": {description: '`)||add(yaml,6).next.includes('"200": {description: <When this response is returned>, content: {}}'))});
test('JSON: on its own line, in quotation marks, and with commas',()=>{
 const t=JSON.stringify({openapi:'3.1.0',info:{title:'T',version:'1'},paths:{'/orders':{post:{summary:'Create',responses:{200:{description:'D'}}}}}},null,2),{next}=add(t,3);JSON.parse(next);
 assert(next.includes('"summary": "Create",\n        "description": "<What the operation does, its limits, and its side effects>",\n        "responses"'));
 const small=add(JSON.stringify(JSON.parse(t)),2+1).next;JSON.parse(small);assert(small.includes('"summary":"Create", "description": "<'))});
test('a file without a last line break',()=>{const t='openapi: 3.1.0\ninfo:\n  version: "1"\n  title: T';assert(add(t,1).next.endsWith('  title: T\n  description: <What the API does and who it is for>'))});
test('the placeholder is selected, and it still counts as missing',()=>{
 const one=add(yaml,3);assert.equal(one.chosen,'<What the operation does, its limits, and its side effects>');
 const two=add(one.next,3);assert.match(two.f.change,/^Fill in “description” in POST \/orders/);assert.equal(two.next,one.next);assert.equal(two.chosen,one.chosen);
 assert(!run(one.next.replace(one.chosen,'Creates an order.')).findings.some(f=>f.id===id(3)));
 for(const [t,want] of [['<description text>',true],['<uniqueName>',true],['<b>Bold</b> text',false],['<https://example.com>',false],['a < b > c',false]])assert.equal(D.placeholder(t),want,t)});
test('an empty value is filled in',()=>{for(const v of ['',' ""'," ''"]){const {next}=add(yaml.replace('summary: Create an order','summary: Create an order\n      description:'+v),3);assert(next.includes('\n      description: <What the operation'),next);assert.equal(next.match(/description:/g).length,1)}});
test('several properties are filled in as one step',()=>{const {p,next}=add('openapi: 3.1.0\ncomponents:\n  schemas:\n    A:\n      properties:\n        a: {type: string}\n        b:\n          type: string\n        c: {type: string, description: D}\n',7);assert.equal(p.edits.length,2);assert(next.includes('b:\n          type: string\n          description: <What this property holds>\n'));assert(!run(next).findings.some(f=>f.id===id(17)))});
test('tags, error responses, path parameters, and security fields',()=>{
 const tag=add(yaml,10).next;assert(tag.trimEnd().endsWith('tags:\n  - name: Orders\n    description: <What the operations with this tag do>'));
 assert(add(yaml.replace('info:','tags:\n- name: A\ninfo:'),10).next.includes('- name: A\n- name: Orders\n  description:'));
 assert(add(yaml,15).next.includes("'400':\n          description: <When this error is returned>"));
 const path=add(yaml.replace('/orders:','/orders/{orderId}:'),32);assert(path.next.includes('        - name: orderId\n          in: path\n          required: true\n'));assert(!run(path.next).findings.some(f=>f.id===id(32)));
 const key=add('openapi: 3.1.0\ncomponents:\n  securitySchemes:\n    k:\n      type: apiKey\n      name: X-Key\n',60);assert(key.next.includes('      in: header'));assert.equal(key.chosen,'header');
 assert(add(yaml.replace('in: query','in: path\n          required: false'),33).next.includes('required: true'))});
test('an example follows the schema',()=>{const {next}=add('openapi: 3.1.0\npaths:\n  /a:\n    post:\n      requestBody:\n        content:\n          application/json:\n            schema: {$ref: "#/components/schemas/A"}\ncomponents:\n  schemas:\n    A:\n      type: object\n      properties:\n        id: {type: integer}\n        state: {type: string, enum: [new, old]}\n        note: {type: string}\n        self: {$ref: "#/components/schemas/A"}\n',8);
 assert(next.includes('            example:\n              id: 1\n              state: new\n              note: <note value>\n'));const left=run(next).findings.find(f=>f.id===id(8));assert.match(left.change,/^Fill in/);assert(!run(next).findings.some(f=>f.id===id(51)))});
test('names that need quotation marks',()=>{for(const name of ['a: b','yes','#x','1.0',"it's",'a, b'])for(const flow of [false,true]){const t=yaml.replace('[Orders]',JSON.stringify([name]))+(flow?'tags: []\n':''),{next}=add(t,10),d=Y.parse(next);assert.equal(d.text(Y.get(Y.get(d.root,'tags').items[0],'name')),name)}});
test('no addition when only the writer can choose, or for an alias',()=>{const f=run('openapi: 3.1.0\ninfo: {title: T, version: "1"}\ncomponents:\n  securitySchemes:\n    k: {name: a}\n').findings.find(f=>f.id===id(18));assert(f);assert.equal(O.addition(f),null);assert.equal(O.addition({}),null)});
test('the preview shows the line numbers and what is new',()=>{const {p,f}=add(yaml,3),rows=D.preview(yaml,p.edits[0]);assert.deepEqual(rows.map(r=>[r.line,r.isNew]),[[9,false],[10,true],[11,false]]);assert.equal(rows[1].parts.map(x=>x[0]).join(''),'description: <What the operation does, its limits, and its side effects>');assert.equal(f.line,7)});
test('exported reports don’t contain the additions',()=>{for(const f of run(yaml).findings)assert(!JSON.stringify(f).includes('"steps"'))});
test('every addition in the samples opens and adds no other problem',()=>{let n=0;for(const file of ['openapi-sample.yaml','api-sample.yaml'])for(const f of run(fs.readFileSync(file,'utf8')).findings){if(!f.add)continue;const p=O.addition(f);assert(p,f.id);const bad=t=>run(t).findings.filter(x=>/00(?:17|19|20|22)$/.test(x.id)).length;assert(bad(p.next)<=bad(f.add.d.source),f.id);n++}assert(n>15)});
console.log(passed+' API addition checks passed');
