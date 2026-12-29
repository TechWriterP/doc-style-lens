'use strict';
// Style checks for API files: a flagged and an accepted case and exceptions for each rule, one-click fixes that keep the file
// valid, and the settings that turn the Google rules on.
const assert=require('node:assert/strict'),O=require('./openapi'),T=require('./openapi-style'),P=require('./profiles'),C=require('./changes'),db=require('./inventory.json');
let passed=0;const test=(name,fn)=>{try{fn();passed++}catch(e){e.message=name+': '+e.message;throw e}};
const run=(text,options={})=>P.run(text,db,{guides:['Google','OpenAPI'],team:false,documentType:'api',documentInfo:{format:'OpenAPI'},...options});
const id=n=>(n<500?'OAS-RULE-':'GDSG-RULE-')+String(n).padStart(4,'0'),hits=(text,n,options)=>run(text,options).findings.filter(f=>f.id===id(n));
const top=(s,v='openapi: 3.1.0')=>v+'\n'+s+'\n',ind=(s,n)=>s.replace(/^(?=.)/gm,' '.repeat(n));
// One operation, one parameter, and one property, each with the given fields.
const op=s=>top('paths:\n  /orders:\n    get:\n'+ind(s,6)),param=(s,name='limit')=>op('parameters:\n- name: '+name+'\n  in: query\n'+ind(s,2)),prop=(s,name='paid')=>top('components:\n  schemas:\n    Order:\n      properties:\n        '+name+':\n'+ind(s,10));
const ops=(...list)=>top('paths:\n'+list.map((s,i)=>'  /a'+i+':\n    get: {summary: '+s+'}').join('\n')),paths=(...l)=>top('paths:\n'+l.map(x=>'  '+x+': {}').join('\n')),ids=(...l)=>top('paths:\n'+l.map((x,i)=>'  /a'+i+':\n    get: {operationId: '+x+'}').join('\n'));
const params=(...l)=>op('parameters:\n'+l.map(x=>'- {name: '+x+', in: query}').join('\n')),props=(...l)=>top('components:\n  schemas:\n    Order:\n      properties:\n'+l.map(x=>'        '+x+': {type: string}').join('\n')),schemas=(...l)=>top('components:\n  schemas:\n'+l.map(x=>'    '+x+': {type: object}').join('\n'));
const bool=s=>prop('type: boolean\ndescription: '+s),reply=s=>op("responses:\n  '200':\n    description: "+s+'\n    content: {application/json: {}}');

// [rule, flagged, accepted, exceptions, the text after the one-click fix, or null for advice]
const CASES=[
 [535,op('description: Return the orders.'),op('description: Returns the orders.'),[op('description: List of orders.'),op('description: Request body limits apply.'),op('description: Orders of the customer.')],'description: Returns the orders.'],
 [535,op('description: Create and track an order.'),op('description: Creates and tracks an order.'),[],null],
 [535,op('description: Retry the payment.'),op('description: Retries the payment.'),[],'description: Retries the payment.'],
 [741,op('description: This endpoint returns the orders.'),op('description: Returns the orders.'),[op('description: Returns the orders. This endpoint has a limit.')],'description: Returns the orders.'],
 [741,op('description: Use this endpoint to get the orders.'),op('description: Gets the orders.'),[op('description: The orders of the customer.')],null],
 [733,schemas('Order').replace('{type: object}','{description: This object contains an order.}'),schemas('Order').replace('{type: object}','{description: An order from one customer.}'),[schemas('Order').replace('{type: object}','{description: The type of credit.}')],null],
 [745,param('description: the number of orders.'),param('description: The number of orders.'),[param('description: "`limit` sets the number."'),param('description: iPhone models.')],'description: The number of orders.'],
 [745,param('description: The number of orders'),param('description: The number of orders.'),[param('description: |\n  One of these:\n\n  - a\n  - b'),param('description: "Is it paid?"'),param('description: |\n  Example.\n\n  ```\n  a\n  ```')],'description: The number of orders.'],
 [745,param('description: amount'),param('description: The amount.'),[],'description: Amount.'],
 [745,param('description: "The value of `size`"'),param('description: "The value of `size`."'),[],null],
 [745,param('description: The value of `size`'),param('description: The value of `size`.'),[],'description: The value of `size`.'],
 [746,param('description: Number of orders.'),param('description: The number of orders.'),[param('description: An order.'),bool('True if it’s paid, and false otherwise.')],null],
 [747,bool('Customer notification.'),bool('If true, sends an email. If false, sends nothing.'),[bool('Whether the order is paid.'),prop('type: string\ndescription: Customer notification.')],null],
 [747,bool('If true, sends an email.'),bool('If true, sends an email. Otherwise, sends nothing.'),[],null],
 [748,bool('True if the order is paid.'),bool('True if the order is paid, and false otherwise.'),[bool('If true, the order is paid.')],null],
 [749,bool('"`true` if paid, and `false` otherwise."'),bool('True if paid, and false otherwise.'),[prop('type: string\ndescription: "The text `true`."')],null],
 [750,param('description: The number of orders.\nschema: {type: integer, default: 20}'),param('description: "The number of orders. Default: 20."\nschema: {type: integer, default: 20}'),[param('description: The number of orders.\nschema: {type: integer}'),param('schema: {type: integer, default: 20}')],null],
 [751,reply('OK'),reply('The orders.'),[op("responses:\n  '204':\n    description: Deleted."),op("responses:\n  '404':\n    description: No order.\n    content: {application/json: {}}")],null],
 [754,op('deprecated: true\ndescription: Returns the orders. Call GET /v2/orders instead.'),op('deprecated: true\ndescription: Use GET /v2/orders instead. Returns the orders.'),[op('description: Returns the orders. Call GET /v2/orders instead.'),op('deprecated: true\ndescription: Returns the orders.')],null],
 [72,param('description: The account ID.','account_id'),param('description: The account that the order belongs to.','account_id'),[param('description: The account ID that the order belongs to.','account_id')],null],
 [72,param('description: accountId parameter','accountId'),param('description: The account to use.','accountId'),[],null],
 [73,ops('This endpoint lists orders'),ops('List orders'),[ops('Order history'),ops('API keys')],null],
 [74,ops('List orders','Get an order','Creates an order'),ops('List orders','Get an order','Create an order'),[ops('Creates an order'),ops('List orders','Order history')],'summary: Create an order'],
 [74,ops('Lists orders','Gets an order','Create an order'),ops('Lists orders','Gets an order','Creates an order'),[],'summary: Creates an order'],
 [75,ops('List '+'the orders and '.repeat(6)+'more'),ops('List orders'),[ops('List '+'a'.repeat(75))],null],
 [76,ops('List orders.'),ops('List orders'),[ops('List orders in the U.S.'),ops('List orders, etc.')],'summary: List orders}'],
 [76,ops('List orders. Beta only.'),ops('List orders'),[],null],
 [77,ops('List Customer Orders'),ops('List customer orders'),[ops('List GitHub orders'),ops('Get Octocat'),ops('Get the API URL')],null],
 [78,paths('/order-items','/price-lists','/gift-cards','/taxRates'),paths('/order-items','/price-lists','/gift-cards','/tax-rates'),[paths('/order-items','/taxRates'),paths('/order-items','/price-lists','/gift-cards','/{orderId}/v1/a.b')],null],
 [79,params('page_size','page_token','sort_order','createdAfter'),params('page_size','page_token','sort_order','limit'),[params('page_size','page_token','sort_order','"filter[createdAfter]"')],null],
 [80,props('order_id','created_at','unit_price','taxRate'),props('order_id','created_at','unit_price','total'),[props('order_id','taxRate')],null],
 [81,schemas('Order','NewOrder','Invoice','price'),schemas('Order','NewOrder','Invoice','Price'),[],null],
 [82,ids('listOrders','getOrder','createOrder','delete_order'),ids('listOrders','getOrder','createOrder','deleteOrder'),[ids('listOrders','getOrder','createOrder','orders/delete')],null]
];
for(const [n,bad,good,exceptions,fixed] of CASES)test(id(n),()=>{
 const report=run(bad),f=report.findings.find(x=>x.id===id(n));assert(f,'flag');
 assert.equal(f.authority,n<500?'OpenAPI':'Google');assert.equal(f.confidence,'Review');assert(f.location||n===78);
 assert.equal(hits(good,n).length,0,'accept');exceptions.forEach((x,i)=>assert.equal(hits(x,n).length,0,'exception '+(i+1)));
 const after=C.literalSuggestion(f);
 if(fixed===null)assert.equal(after,f.before,'advice has no fix');
 else{const at=C.findingRange(bad,f),next=C.applyChange(bad,C.planChange(bad,at.start,at.end,after,report));O.open(next);assert(next.includes(fixed),next);assert.equal(hits(next,n).length,0,'fixed')}
});
test('every rule has a case, a record, and the fix that its record names',()=>{
 const rules=Object.values(db.rules).filter(r=>r.api||r.advice);assert.equal(rules.length,22);
 for(const r of rules){const mine=CASES.filter(c=>id(c[0])===r.id);assert(mine.length,r.id);assert.equal(mine.some(c=>c[4]!==null),r.fix,r.id);assert(r.tests.flag&&r.tests.accept&&r.exception&&r.versions.length===4);
  if(r.api)assert.match(r.reference,/^https:\/\/developers\.google\.com\/style\/(?:reference-verbs|api-reference-comments)/);else assert.match(r.guidance,/advice from Doc Style Lens/)}
});
test('the Google rules need Google, and the advice needs the OpenAPI checks',()=>{
 const text=param('description: number of orders').replace('get:','get:\n      summary: List orders.');
 const has=options=>{const r=run(text,options);return [r.findings.some(f=>f.id===id(745)),r.checks.includes(id(745)),r.findings.some(f=>f.id===id(76)),r.checks.includes(id(76))]};
 assert.deepEqual(has({}),[true,true,true,true]);assert.deepEqual(has({guides:['Google']}),[true,true,false,false]);assert.deepEqual(has({guides:['Microsoft','OpenAPI']}),[false,false,true,true]);assert.deepEqual(has({guides:undefined}),[false,false,false,false]);
});
test('a document review doesn’t list the rules for API files',()=>{const r=P.run('This endpoint returns the orders.',db,{guides:['Google']});assert(!r.execution.some(x=>db.rules[x.id].api));assert(!r.findings.some(f=>db.rules[f.id].api))});
test('one finding counts the whole file',()=>{const f=hits(op('parameters:\n- {name: a, in: query, description: Size of it.}\n- {name: b, in: query, description: Name of it.}\n- {name: c, in: query, description: The date.}'),746);assert.equal(f.length,1);assert.match(f[0].change,/^2 of 3 descriptions/)});
test('a mixed file gets one finding about names',()=>{const f=hits(props('order_id','created_at','unitPrice','taxRate'),80);assert.equal(f.length,1);assert.match(f[0].change,/snake_case for 2, camelCase for 2/)});
test('each name is flagged once, with the name in the main style',()=>{const t=paths('/order-items','/price-lists','/gift-cards','/taxRates/a','/taxRates/b'),f=hits(t,78);assert.equal(f.length,1);assert.equal(f[0].before,'taxRates');assert.match(f[0].change,/“tax-rates\.”/)});
test('names convert between styles',()=>{for(const [name,style,want] of [['orderID','snake','order_id'],['HTTPServer','kebab','http-server'],['order_item','Pascal','OrderItem'],['order-item','camel','orderItem']])assert.equal(T.convert(name,style),want)});
test('protected names and product names keep their capitals',()=>{const t=ops('Get Report');assert.equal(hits(t,77).length,1);assert.equal(hits(t,77,{protectedTerms:['Report']}).length,0);assert.equal(hits(t,77,{productTerms:[{name:'Contoso Report',avoid:[]}]}).length,0)});
test('references, extensions, and version 2.0',()=>{
 assert.equal(hits(op("parameters:\n- {$ref: '#/components/parameters/A', description: number}"),745).length,0);assert.equal(hits(top('x-a: {paths: {/a: {get: {summary: List orders.}}}}'),76).length,0);
 const old=top('paths:\n  /a:\n    get:\n      summary: '+'List orders and more '.repeat(6)+'\n      parameters: [{name: limit, in: query, type: integer, default: 5, description: number of orders}]\ndefinitions:\n  Order: {description: This object is an order.}','swagger: "2.0"');
 assert.equal(hits(old,745).length,2);assert.equal(hits(old,750).length,1);assert.equal(hits(old,733).length,1);assert.equal(hits(old,75).length,0);assert.equal(hits(old,69).length,1);
});
test('text in every YAML style, and in JSON, is fixed in place',()=>{
 for(const [text,want] of [[param("description: 'the customer''s order'"),"'The customer''s order.'"],[param('description: >-\n  the number\n  of orders'),'The number\n'],[param('description: |\n  the number\n  of orders\n'),'of orders.\n'],['{"openapi":"3.1.0","paths":{"/a":{"get":{"parameters":[{"name":"b","in":"query","description":"the \\"c\\" order"}]}}}}','"The \\"c\\" order."']]){
  let next=text;for(let i=0;i<4;i++){const r=run(next),f=r.findings.find(x=>x.id===id(745));if(!f)break;const at=C.findingRange(next,f);next=C.applyChange(next,C.planChange(next,at.start,at.end,C.literalSuggestion(f),r));O.open(next)}
  assert(next.includes(want),next);assert.equal(hits(next,745).length,0)}
});
test('text from the file never becomes a pattern or a fix that breaks it',()=>{for(const s of ['"(((a"','"[x](y"','"`a"','"$& $1"','"."','"é"',"'🎉 party'"]){const t=param('description: '+s),r=run(t);for(const f of r.findings){assert.equal(t.split('\n')[f.line-1].slice(f.column-1,f.column-1+f.before.length),f.before)}}});
test('a large file stays quick',()=>{const t=top('paths:\n'+Array.from({length:4000},(_,i)=>'  /order-items'+i+':\n    get:\n      summary: List orders.\n      description: Return order '+i+'\n      parameters: [{name: a_b, in: query, description: number of orders}]').join('\n')),d=O.open(t),at=Date.now();let n=0;T.run(d,O.walk,{google:true,advice:true,checked(){},flag(){n++}});assert(n>10000);assert(Date.now()-at<3000,'took '+(Date.now()-at)+' ms')});
console.log(passed+' API style checks passed');
