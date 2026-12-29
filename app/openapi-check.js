"use strict";
// Checks an OpenAPI file against the rules of the version that it uses: fields, types, required values, references, and the
// relations between objects. The field tables are in openapi-spec.js. The rules are in baseline/openapi-rules.json, and the
// rule book in docs/development/openapi says which statement of the specification each one covers.
const OpenApiCheck=(()=>{
 const spec=()=>typeof OpenApiSpec==='object'?OpenApiSpec:require('./openapi-spec'),yaml=()=>typeof SourceYaml==='object'?SourceYaml:require('./yaml');
 const list=a=>a.length<3?a.join(' or '):a.slice(0,-1).join(', ')+', or '+a.at(-1),quote=s=>'“'+String(s).slice(0,60)+'”';
 const METHODS=['get','put','post','delete','options','head','patch','trace','query'];
 const A=x=>(/^[aeiou]/i.test(x)?'an ':'a ')+x;
 const VALUES={
  'Parameter.in':{'2.0':['query','header','path','formData','body'],'3.0':['query','header','path','cookie'],'3.1':['query','header','path','cookie'],'3.2':['query','querystring','header','path','cookie']},
  'Parameter.type':{'2.0':['string','number','integer','boolean','array','file']},'Items.type':{'2.0':['string','number','integer','boolean','array']},'Header.type':{'2.0':['string','number','integer','boolean','array']},
  'Items.collectionFormat':{'2.0':['csv','ssv','tsv','pipes']},'Header.collectionFormat':{'2.0':['csv','ssv','tsv','pipes']},'Parameter.collectionFormat':{'2.0':['csv','ssv','tsv','pipes','multi']},
  'Root.schemes':{'2.0':['http','https','ws','wss']},'Operation.schemes':{'2.0':['http','https','ws','wss']},
  'Security Scheme.type':{'2.0':['basic','apiKey','oauth2'],'3.0':['apiKey','http','oauth2','openIdConnect'],'3.1':['apiKey','http','mutualTLS','oauth2','openIdConnect'],'3.2':['apiKey','http','mutualTLS','oauth2','openIdConnect']},
  'Security Scheme.in':{'2.0':['query','header'],'3.0':['query','header','cookie'],'3.1':['query','header','cookie'],'3.2':['query','header','cookie']},
  'Security Scheme.flow':{'2.0':['implicit','password','application','accessCode']},'XML.nodeType':{'3.2':['element','attribute','text','cdata','none']},
  'Schema.type':{'2.0':['string','number','integer','boolean','array','object','file'],'3.0':['string','number','integer','boolean','array','object'],'3.1':['string','number','integer','boolean','array','object','null'],'3.2':['string','number','integer','boolean','array','object','null']}
 };
 const STYLES={path:['matrix','label','simple'],query:['form','spaceDelimited','pipeDelimited','deepObject'],header:['simple'],cookie:['form']};
 const URLS={Info:['termsOfService'],Contact:['url'],License:['url'],'External Documentation':['url'],'OAuth Flow':['authorizationUrl','tokenUrl','refreshUrl','deviceAuthorizationUrl'],'Security Scheme':['authorizationUrl','tokenUrl','openIdConnectUrl','oauth2MetadataUrl'],Root:['jsonSchemaDialect','$self'],Example:['externalValue']};
 // Registered HTTP status codes and authentication schemes (IANA).
 const STATUS=new Set('100 101 102 103 104 200 201 202 203 204 205 206 207 208 226 300 301 302 303 304 305 307 308 400 401 402 403 404 405 406 407 408 409 410 411 412 413 414 415 416 417 421 422 423 424 425 426 428 429 431 451 500 501 502 503 504 505 506 507 508 510 511'.split(' '));
 const AUTH=new Set('basic bearer concealed digest dpop gnap hoba mutual negotiate oauth privatetoken scram-sha-1 scram-sha-256 vapid'.split(' '));
 const COMPONENTS={schemas:'Schema',responses:'Response',parameters:'Parameter',examples:'Example',requestBodies:'Request Body',headers:'Header',securitySchemes:'Security Scheme',links:'Link',callbacks:'Callback',pathItems:'Path Item',mediaTypes:'Media Type'};

 // d is a parsed file from openapi.js, and walk visits its objects. add(rule, node, where, change, more) reports a finding.
 function run(d,walk,add,did){
  const Add=typeof OpenApiAdd==='object'?OpenApiAdd:require('./openapi-add'),put=(into,field,value,more={})=>value===undefined?{}:{add:[{into,field,value,...more}]};
  const Y=yaml(),S=spec(),v=d.feature,old=v==='2.0',late=v==='3.1'||v==='3.2',now=v==='3.2',root=d.root;
  const get=(n,name)=>n?.type==='map'?d.target(Y.get(n,name)):undefined,has=(n,name)=>!!Y.get(n,name),key=(n,name)=>Y.pair(n,name)?.key||n,items=n=>n?.type==='seq'?n.items.map(d.target).filter(Boolean):[],pairs=n=>n?.type==='map'?n.items:[];
  const str=n=>n?.type==='scalar'?d.text(n).trim():'',val=(n,name)=>str(get(n,name)),yes=(n,name)=>val(n,name)==='true'&&d.kind(get(n,name))==='boolean',merged=n=>has(n,'<<');
  const kinds=new Map(),refs=[],used=new Set(),ops=new Map(),opsAt=[];let outside=0;
  const pointer=ref=>{
   if(ref==='#')return root;if(!ref.startsWith('#/'))return null;let at=root;
   for(const part of ref.slice(2).split('/')){let k;try{k=decodeURIComponent(part)}catch{k=part}k=k.replace(/~1/g,'/').replace(/~0/g,'~');at=at?.type==='seq'?d.target(at.items[/^\d+$/.test(k)?Number(k):-1]):get(at,k)}
   return at||undefined;
  };
  // Follows local references. null means that the target is in another file or doesn't exist.
  const resolve=n=>{n=d.target(n);for(let i=0;i<20;i++){if(n?.type!=='map')return n||null;const ref=val(n,'$ref');if(!ref)return n;n=pointer(ref);if(!n)return null}return null};

  // ---------- Values ----------
  const plain=n=>{n=d.target(n);if(!n)return null;const k=d.kind(n);if(k==='object')return Object.fromEntries(n.items.map(x=>[x.name,plain(x.value)]));if(k==='array')return n.items.map(plain);const t=d.text(n);return k==='null'?null:k==='boolean'?/^t/i.test(t):k==='integer'||k==='number'?Number(t):t};
  const equal=(a,b)=>JSON.stringify(plain(a))===JSON.stringify(plain(b));
  const matches=(n,type)=>{const k=d.kind(n);return k===type||type==='number'&&k==='integer'||type==='integer'&&k==='number'&&Number.isInteger(Number(d.text(n)))||type==='file'};
  // Why a value doesn't match a schema, or an empty string. Parts that need another file, and formats, are left out.
  function mismatch(s,n,depth=0,parts=true){
   n=d.target(n);if(depth>12||!n)return '';s=d.target(s);if(!s)return '';if(d.kind(s)==='boolean')return str(s)==='false'?'no value is allowed here':'';
   if(late&&s.type==='map'&&has(s,'$ref')){const t=pointer(val(s,'$ref')),m=t?mismatch(t,n,depth+1):'';if(m)return m}else s=resolve(s);
   if(s?.type!=='map')return '';const k=d.kind(n),t=get(s,'type'),types=t?.type==='seq'?items(t).map(str):t?[str(t)]:[];
   if(k==='null'&&(yes(s,'nullable')||types.includes('null')))return '';
   if(types.length&&!types.some(x=>matches(n,x)))return 'it’s '+A(k==='null'?'null value':k)+', and the schema asks for '+list(types.map(A));
   if(!parts)return '';
   const choices=get(s,'enum');if(choices?.type==='seq'&&choices.items.length&&!choices.items.some(x=>equal(x,n)))return 'it isn’t one of the values in enum';
   if(has(s,'const')&&!equal(get(s,'const'),n))return 'it differs from const';
   const num=name=>{const x=get(s,name);return x&&/^(?:integer|number)$/.test(d.kind(x))?Number(d.text(x)):null},limit=(name,test,text)=>{const x=num(name);return x!==null&&test(x)?text+' '+x:''};
   if(k==='integer'||k==='number'){const x=Number(d.text(n)),m=limit('minimum',a=>x<a||x===a&&yes(s,'exclusiveMinimum'),'it’s below the limit of')||limit('maximum',a=>x>a||x===a&&yes(s,'exclusiveMaximum'),'it’s above the limit of')||limit('exclusiveMinimum',a=>x<=a,'it isn’t above')||limit('exclusiveMaximum',a=>x>=a,'it isn’t below');if(m)return m}
   if(k==='string'){const x=[...d.text(n)].length,m=limit('minLength',a=>x<a,'it’s shorter than')||limit('maxLength',a=>x>a,'it’s longer than');if(m)return m;const p=val(s,'pattern');if(p&&p.length<200&&d.text(n).length<200&&!/[+*}]\)?[+*{]/.test(p)&&!/\([^)]*[+*][^)]*\)[+*{]/.test(p)){let re=null;try{re=new RegExp(p,'u')}catch{}if(re&&!re.test(d.text(n)))return 'it doesn’t match pattern'}}
   if(k==='array'){const m=limit('minItems',a=>n.items.length<a,'it has fewer items than')||limit('maxItems',a=>n.items.length>a,'it has more items than');if(m)return m;const each=get(s,'items'),skip=items(get(s,'prefixItems')).length;if(each)for(const x of n.items.slice(skip,skip+20)){const e=mismatch(each,x,depth+1);if(e)return 'in an item, '+e}}
   if(k==='object'){
    const props=get(s,'properties');
    for(const r of items(get(s,'required'))){const name=str(r);if(has(n,name))continue;const p=resolve(get(props,name)||root);if(p&&(yes(p,'readOnly')||yes(p,'writeOnly')))continue;return 'the required property '+quote(name)+' is missing'}
    for(const x of n.items){const p=get(props,x.name);if(p){const e=mismatch(p,x.value,depth+1);if(e)return 'in '+quote(x.name)+', '+e}else if(val(s,'additionalProperties')==='false'&&!has(s,'patternProperties')&&!merged(n))return 'the schema doesn’t allow the property '+quote(x.name)}
   }
   for(const c of items(get(s,'allOf'))){const e=mismatch(c,n,depth+1);if(e)return e}
   for(const any of ['oneOf','anyOf']){const all=items(get(s,any));if(all.length&&all.every(c=>mismatch(c,n,depth+1)))return 'it matches none of the schemas in '+any}
   return '';
  }
  // Every property that a schema defines, through allOf. open is true when other properties are possible or a part is in another file.
  function shape(s,seen=new Set()){
   const out={props:new Map(),required:new Set(),open:false};s=resolve(s);if(!s||seen.has(s))return {...out,open:!s};seen.add(s);if(s.type!=='map')return {...out,open:true};
   for(const p of pairs(get(s,'properties')))out.props.set(p.name,p.value);for(const r of items(get(s,'required')))out.required.add(str(r));
   if(has(s,'additionalProperties')&&val(s,'additionalProperties')!=='false'||has(s,'patternProperties')||has(s,'oneOf')||has(s,'anyOf')||late&&has(s,'$ref'))out.open=true;
   for(const c of items(get(s,'allOf'))){const x=shape(c,seen);x.props.forEach((a,b)=>out.props.set(b,a));x.required.forEach(a=>out.required.add(a));out.open||=x.open}
   return out;
  }

  // ---------- Fields and types ----------
  const nameOf={object:'an object',array:'a list',null:'empty',boolean:'true or false',string:'text',integer:'a number',number:'a number',alias:'an alias'};
  const wanted=t=>t.split('|').map(x=>x.startsWith('[]')?'a list':x.startsWith('{}')?'a map':{string:'text',integer:'a whole number',number:'a number',boolean:'true or false'}[x]||'an object').filter((x,i,a)=>a.indexOf(x)===i).join(' or ');
  function fits(n,type){
   const k=d.kind(n);return type.split('|').some(t=>t==='any'||(t.startsWith('[]')?k==='array':t.startsWith('{}')?k==='object':['string','boolean','number','integer'].includes(t)?matches(n,t):k==='object'||t==='Schema'&&late&&k==='boolean'));
  }
  const typed=(n,type,at,where,name)=>{
   did(19);const t=d.target(n);if(!t){add(19,at,where,'The alias in '+quote(name)+' has no matching anchor.');return false}
   if(!fits(t,type)){const text=type==='string'&&/^(?:integer|number|boolean|null)$/.test(d.kind(t))&&t.style==='plain';add(19,at,where,quote(name)+' must be '+wanted(type)+', but it’s '+nameOf[d.kind(t)]+'.'+(text?' Put the value in quotation marks.':''));return false}
   for(const part of type.split('|'))if(t.type==='seq'&&part.startsWith('[]')&&!type.includes('any')||t.type==='map'&&part.startsWith('{}')){const inner=part.slice(2);if(inner==='any'||inner.includes('any'))continue;for(const x of t.type==='seq'?t.items:t.items.map(i=>i.value)){const y=d.target(x);if(y&&!fits(y,inner)){add(19,t.type==='seq'?x:t.items.find(i=>i.value===x).key,where,'Each value in '+quote(name)+' must be '+wanted(inner)+', but this one is '+nameOf[d.kind(y)]+'.');break}}}
   return true;
  };
  const address=(n,where,name,{absolute=false}={})=>{
   did(21);const t=str(n);if(!t)return;
   if(/[\s<>"{}|\\^`]/.test(t)||/%(?![\da-f]{2})/i.test(t))add(21,n,where,quote(name)+' isn’t a valid URL, because it has a character that a URL can’t contain.');
   else if(/^www\./i.test(t))add(21,n,where,'Start the URL in '+quote(name)+' with https://.');
   else if(absolute&&!/^[a-z][a-z\d+.-]*:/i.test(t))add(21,n,where,quote(name)+' must be a complete URI, such as https://example.com/schema.');
  };
  const allowed=(n,id,where)=>{const set=VALUES[id]?.[v];if(!set||!n)return;did(20);for(const x of n.type==='seq'?n.items:[n]){const t=d.target(x);if(t?.type==='scalar'&&d.kind(t)==='string'&&!set.includes(str(t)))add(20,x,where,quote(str(t))+' isn’t allowed here in version '+v+'. Use '+list(set)+'.')}};

  // ---------- Objects ----------
  const schemes=get(old?root:get(root,'components'),old?'securityDefinitions':'securitySchemes');
  const scoped=s=>new Set((old?pairs(get(s,'scopes')):pairs(get(s,'flows')).flatMap(f=>pairs(get(f.value,'scopes')))).map(x=>x.name));
  function security(n,where){
   for(const r of items(n))for(const x of pairs(r)){
    did(58);const s=get(schemes,x.name);used.add('securitySchemes/'+x.name);
    if(!s){if(!(now&&/[/#:.]/.test(x.name)))add(58,x.key,where,'Define the security scheme '+quote(x.name)+' in '+(old?'securityDefinitions':'components/securitySchemes')+', or fix its name.');continue}
    const full=resolve(s),type=val(full,'type'),scopes=items(d.target(x.value));if(!full)continue;did(59);
    if(type==='oauth2'){const known=scoped(full);for(const c of scopes)if(!known.has(str(c)))add(59,c,where,'The scope '+quote(str(c))+' isn’t defined in the security scheme '+quote(x.name)+'.',{severity:'Minor',confidence:'Review'})}
    else if(!late&&scopes.length&&type!=='openIdConnect')add(59,x.key,where,'Leave this list empty. Only OAuth 2.0 '+(old?'':'and OpenID Connect ')+'schemes have scopes.');
   }
  }
  // Parameters of an operation, with the ones from its path. null marks a parameter that's in another file.
  const params=n=>items(get(n,'parameters')).map(p=>{const r=resolve(p);return r?{node:p,full:r,name:val(r,'name'),in:val(r,'in')}:null});
  const at=p=>p.full===p.node?get(p.node,'name')||p.node:key(p.node,'$ref');
  function parameters(n,where){
   const all=params(n).filter(Boolean),seen=new Set();if(!has(n,'parameters'))return;did(34);
   for(const p of all){const id=p.in+' '+(p.in==='header'?p.name.toLowerCase():p.name);if(p.name&&seen.has(id))add(34,at(p),where,'Remove the second '+p.in+' parameter '+quote(p.name)+'. A name and a location can appear together only once.');seen.add(id)}
   if(old){did(40);const body=all.filter(p=>p.in==='body'),form=all.filter(p=>p.in==='formData');if(body.length>1)add(40,at(body[1]),where,'An operation can have only one body parameter.');if(body.length&&form.length)add(40,at(form[0]),where,'Use a body parameter or form parameters, but not both.')}
  }
  function paths(o){
   const seen=new Map();
   for(const x of pairs(o.node)){
    if(x.name.startsWith('x-')||x.name==='<<')continue;did(30);did(31);
    if(!x.name.startsWith('/')){add(30,x.key,x.name,'Start the path with a slash (/).');continue}
    const same=x.name.replace(/\{[^}]*\}/g,'{}');if(seen.has(same)&&seen.get(same)!==x.name)add(31,x.key,x.name,'This path is the same as '+seen.get(same)+', because only the names of the parameters differ.');else seen.set(same,x.name);
    const item=d.target(x.value),names=[...x.name.matchAll(/\{([^{}]*)\}/g)].map(m=>m[1]);if(item?.type!=='map'||has(item,'$ref')||merged(item))continue;did(32);
    const twice=names.find((a,i)=>names.indexOf(a)!==i);if(twice!==undefined)add(32,x.key,x.name,'The path has {'+twice+'} more than once.');
    if((x.name.match(/[{}]/g)||[]).length!==names.length*2)add(32,x.key,x.name,'The braces in this path don’t match.');
    const shared=params(item);for(const p of shared)if(p&&p.in==='path'&&p.name&&!names.includes(p.name))add(32,at(p),x.name,'The path doesn’t have {'+p.name+'}. Add it to the path, or remove the parameter.');
    for(const m of [...METHODS.filter(m=>m!=='query'||now).map(m=>[m,item]),...pairs(get(item,'additionalOperations')).map(p=>[p.name,get(item,'additionalOperations')])]){
     const op=get(m[1],m[0]);if(op?.type!=='map'||has(op,'$ref'))continue;const where=m[0].toUpperCase()+' '+x.name,own=params(op),all=[...own,...shared];
     for(const p of own)if(p&&p.in==='path'&&p.name&&!names.includes(p.name))add(32,at(p),where,'The path doesn’t have {'+p.name+'}. Add it to the path, or remove the parameter.');
     if(!all.includes(null)&&!merged(op))for(const name of new Set(names))if(!all.some(p=>p.in==='path'&&p.name===name))add(32,key(m[1],m[0]),where,'Add a path parameter for {'+name+'} to “parameters” in '+where+'.',{add:[{into:op,field:'parameters',item:{name,in:'path',required:true,description:'<What the value identifies>',...(old?{type:'string'}:{schema:{type:'string'}})}}]});
     if(now){did(41);const q=all.filter(p=>p?.in==='querystring');if(q.length>1)add(41,at(q[1]),where,'An operation can have only one querystring parameter.');if(q.length&&all.some(p=>p?.in==='query'))add(41,at(q[0]),where,'Don’t use a querystring parameter together with query parameters.')}
     if(old){const produces=get(op,'consumes')||get(root,'consumes');for(const p of all)if(p&&val(p.full,'type')==='file'){did(40);if(p.in!=='formData')add(40,at(p),where,'A file parameter must be in formData.');else if(!items(produces).some(c=>/^(?:multipart\/form-data|application\/x-www-form-urlencoded)$/.test(str(c))))add(40,at(p),where,'Add multipart/form-data to consumes, because the operation has a file parameter.')}}
    }
   }
  }
  function responses(o){
   const n=o.node,codes=pairs(n).filter(x=>!x.name.startsWith('x-')&&x.name!=='<<');if(merged(n))return;did(44);did(67);
   if(!codes.some(x=>x.name!=='default')&&!codes.length){add(44,o.key||n,o.where,'Add at least one response to '+o.where+'.',put(n,'200',{description:'<What a successful call returns>'}));return}
   for(const x of codes)if(x.name!=='default'){
    if(!(old?/^[1-5]\d\d$/:/^[1-5](?:\d\d|XX)$/).test(x.name))add(44,x.key,o.where,quote(x.name)+' isn’t a status code. Use a code such as 200'+(old?'':', a range such as 4XX,')+' or default.');
    else if(/^\d+$/.test(x.name)&&!STATUS.has(x.name))add(67,x.key,o.where,'The status code '+x.name+' isn’t registered.');
   }
   const bare=codes.find(x=>x.key.style==='plain'&&/^\d+$/.test(x.name));if(!old&&bare)add(44,bare.key,o.where,'Put the status code in quotation marks: \''+bare.name+'\'.'+(codes.filter(x=>x.key.style==='plain'&&/^\d+$/.test(x.name)).length>1?' The other codes here need them too.':''));
   if(codes.length===1){did(64);if(/^[45]/.test(codes[0].name))add(64,codes[0].key,o.where,'Add the response for a successful call to “responses” in '+o.where+'.',put(o.node,'200',{description:'<What a successful call returns>'}))}
  }
  const expression=t=>/^\$(?:url|method|statusCode|(?:request|response)\.(?:header\.[\w!#$%&'*+.^`|~-]+|(?:query|path)\..+|body(?:#(?:\/.*)?)?))$/.test(t);
  function encoding(o,media){
   const e=get(o.node,'encoding'),form=/^application\/x-www-form-urlencoded\b/i.test(media),multi=/^multipart\//i.test(media);
   for(const f of ['encoding','prefixEncoding','itemEncoding'])if(has(o.node,f)){did(56);if(!(multi||form&&f==='encoding'))add(56,key(o.node,f),o.where,quote(f)+' has no effect here. It applies only to '+(f==='encoding'?'multipart and form content.':'multipart content.'),{severity:'Minor'});if(f!=='encoding'&&e)add(56,key(o.node,f),o.where,'Don’t use '+quote(f)+' together with “encoding”.')}
   if(multi&&!/^multipart\/form-data\b/i.test(media))for(const x of pairs(e))for(const f of ['style','explode','allowReserved'])if(has(d.target(x.value),f))add(56,key(d.target(x.value),f),o.where,quote(f)+' has no effect here. It applies only to multipart/form-data and form content.',{severity:'Minor'});
   if(!e||!has(o.node,'schema')||!(multi||form))return;const s=shape(get(o.node,'schema'));
   if(!s.open)for(const x of pairs(e))if(!s.props.has(x.name)&&!x.name.startsWith('x-'))add(56,x.key,o.where,'The schema has no property '+quote(x.name)+'.',now?{severity:'Minor'}:{});
   for(const x of pairs(e))if(form&&has(d.target(x.value),'headers'))add(56,key(d.target(x.value),'headers'),o.where,'“headers” has no effect here. It applies only to multipart content.',{severity:'Minor'});
  }
  // Values that show an example: example, and the value in each entry of examples.
  function shown(o,s){
   const n=o.node,both=has(n,'example')&&has(n,'examples');if(!old){did(38);if(both)add(38,key(n,'example'),o.where,'Use “example” or “examples”, but not both.')}
   if(!s)return;const list=has(n,'example')?[[key(n,'example'),get(n,'example')]]:[];
   for(const x of pairs(get(n,'examples'))){const e=resolve(x.value);for(const f of ['value','dataValue'])if(e?.type==='map'&&has(e,f))list.push([x.key,get(e,f)])}
   for(const [k,x] of list){did(51);const m=mismatch(s,x);if(m)add(51,k,o.where,'The example doesn’t match the schema: '+m+'.')}
  }
  const ALLOW={
   Root(o){
    const n=o.node;if(!old&&d.kind(get(n,'openapi')||n)==='string'&&!/^\d+\.\d+\.\d+/.test(val(n,'openapi'))){did(20);add(20,get(n,'openapi'),'','Write the full version, such as '+S.versions[v]+'.')}
    if(late){did(26);if(!['paths','components','webhooks'].some(k=>has(n,k)))add(26,key(n,'openapi'),'','Add at least one of paths, components, or webhooks.')}
    if(old){did(28);const host=val(n,'host'),base=val(n,'basePath');if(host&&/\/|\s/.test(host))add(28,get(n,'host'),'','The host can’t include a scheme or a path. Use “schemes” and “basePath”.');if(/[{}]/.test(host+base))add(28,get(n,/[{}]/.test(host)?'host':'basePath'),'','The host and the base path can’t have {templates}.');if(base&&!base.startsWith('/'))add(28,get(n,'basePath'),'','Start the base path with a slash (/).')}
    security(get(n,'security'),'');if(old){types(n,'consumes','');types(n,'produces','')}
    const tags=items(get(n,'tags')),names=new Map();for(const t of tags){const name=val(t,'name');if(!name)continue;did(61);if(names.has(name))add(61,get(t,'name'),'Tag '+name,'The tag '+quote(name)+' is already declared. Remove one of them.');names.set(name,t)}
    if(now)for(const t of tags){const p=val(t,'parent');if(!p)continue;did(62);const w='Tag '+val(t,'name');if(!names.has(p)){add(62,get(t,'parent'),w,'Declare the parent tag '+quote(p)+', or fix its name.');continue}const seen=new Set();let x=t;while(x&&!seen.has(x)){seen.add(x);x=names.get(val(x,'parent'))}if(x===t)add(62,get(t,'parent'),w,'The parent tags go in a circle.')}
   },
   Contact(o){const m=get(o.node,'email');if(m){did(21);if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str(m)))add(21,m,o.where,'Enter a complete email address.')}},
   License(o){if(late)did(65);if(late&&has(o.node,'identifier')&&has(o.node,'url'))add(65,key(o.node,'identifier'),o.where,'Use “identifier” or “url”, but not both.')},
   Server(o){
    const n=o.node,url=val(n,'url'),names=[...url.matchAll(/\{([^{}]*)\}/g)].map(m=>m[1]),vars=get(n,'variables'),u=get(n,'url')||o.key||n;did(27);did(28);
    if(late&&/[?#]/.test(url.replace(/\{[^}]*\}/g,'')))add(28,u,o.where,'The server URL can’t have a query or a fragment.');
    for(const x of new Set(names))if(!has(vars,x))add(27,u,o.where,'Define the variable {'+x+'} in “variables”, and give it a default.',vars?put(vars,x,{default:'<Default value>'}):put(o.node,'variables',{[x]:{default:'<Default value>'}}));
    for(const x of pairs(vars))if(url&&!names.includes(x.name)&&!x.name.startsWith('x-'))add(27,x.key,o.where,'The URL doesn’t use this variable.',{severity:'Minor',confidence:'Review'});
    const twice=names.find((a,i)=>names.indexOf(a)!==i);if(now&&twice!==undefined)add(27,u,o.where,'The URL has {'+twice+'} more than once.');
   },
   'Server Variable'(o){const n=o.node,e=get(n,'enum'),x=get(n,'default');if(!e)return;did(29);if(e.type==='seq'&&!e.items.length)add(29,key(n,'enum'),o.where,'The list of values can’t be empty.',late?{}:{severity:'Minor'});else if(x&&!items(e).some(a=>str(a)===str(x)))add(29,x,o.where,'The default must be one of the values in enum.')},
   Paths:paths,Responses:responses,
   'Path Item'(o){parameters(o.node,o.where);const extra=get(o.node,'additionalOperations');if(now&&extra){did(43);for(const x of pairs(extra))if(METHODS.includes(x.name.toLowerCase()))add(43,x.key,o.where,'Use the field “'+x.name.toLowerCase()+'” for this method.')}},
   Operation(o){
    parameters(o.node,o.where);security(get(o.node,'security'),o.where);const id=val(o.node,'operationId');if(id)ops.set(id,o);opsAt.push(o.node);
    if(old){types(o.node,'consumes',o.where);types(o.node,'produces',o.where);const t=get(o.node,'summary');did(69);if(t&&str(t).length>=120)add(69,t,o.where,'Shorten the summary to fewer than 120 characters. It has '+str(t).length+'.')}
    const m=o.field;if(!old&&has(o.node,'requestBody')){did(42);if(['get','head','delete'].includes(m))add(42,key(o.node,'requestBody'),o.where,(late?'A request body has no defined meaning for ':'Clients ignore the request body of ')+m.toUpperCase()+'. Use another method, or parameters.')}
   },
   Parameter(o){
    const n=o.node,where=val(n,'in'),name=val(n,'name');
    if(where==='path'){did(33);if(!yes(n,'required')&&!merged(n))add(33,has(n,'required')?key(n,'required'):get(n,'name')||o.key||n,o.where,'Set “required: true”. A path parameter is always required.',put(n,'required',true,{replace:true}))}
    if(old){
     if(where==='body'){did(18);if(!has(n,'schema')&&!merged(n))add(18,get(n,'name')||o.key||n,o.where,'Add “schema”. A body parameter requires it.',put(n,'schema',{type:'object'}))}else if(where){did(18);if(!has(n,'type')&&!merged(n))add(18,get(n,'name')||o.key||n,o.where,'Add “type” to say what kind of value it is, such as string or integer.',put(n,'type','string'))}
     did(37);if(val(n,'collectionFormat')==='multi'&&!/^(?:query|formData)$/.test(where))add(37,get(n,'collectionFormat'),o.where,'“multi” is allowed only for query and form parameters.');simple(o);
    }else{
     content(o);did(36);if(where==='header'&&/^(?:accept|content-type|authorization)$/i.test(name))add(36,get(n,'name'),o.where,'Tools ignore a header parameter named '+name+'. Describe it with '+(/^auth/i.test(name)?'a security scheme.':'the content types.'));
     style(o,where);if(has(n,'schema'))shown(o,get(n,'schema'));else shown(o);
     if(now&&where==='querystring'){did(41);if(!has(n,'content'))add(41,get(n,'name')||n,o.where,'A querystring parameter must use “content”.');for(const f of ['style','explode','allowReserved','schema'])if(has(n,f)&&f!=='schema')add(41,key(n,f),o.where,'Don’t use '+quote(f)+' with a querystring parameter.')}
    }
    did(39);if(has(n,'allowEmptyValue')){if(old?!/^(?:query|formData)$/.test(where):where!=='query')add(39,key(n,'allowEmptyValue'),o.where,'“allowEmptyValue” works only for '+(old?'query and form':'query')+' parameters.',{severity:'Minor'});else if(!old)add(39,key(n,'allowEmptyValue'),o.where,'Avoid “allowEmptyValue”. A later version is likely to remove it.')}
   },
   Header(o){if(old){simple(o);return}content(o);style(o,'header');shown(o,get(o.node,'schema'))},
   Items(o){simple(o)},
   'Media Type'(o){
    const media=o.name||'';did(57);if(media&&!MEDIA.test(media)&&o.parent?.type!=='Components')add(57,o.key,o.where,quote(media)+' isn’t a media type. Use a form such as application/json.');
    if(/^multipart\/form-data\b/i.test(media)&&o.parent?.type==='Request Body'&&!merged(o.node)&&!now){did(56);if(!has(o.node,'schema'))add(56,o.key,o.where,'Add “schema” to describe the parts of the form.')}
    encoding(o,media);shown(o,/\bjson\b|\+json/i.test(media)&&!/seq|ndjson|jsonl|jsonlines/i.test(media)?get(o.node,'schema'):null);
   },
   'Request Body'(o){if(late&&has(o.node,'content')){did(71);if(!pairs(get(o.node,'content')).length)add(71,key(o.node,'content'),o.where,'Add at least one content type.')}},
   Encoding(o){for(const x of ['prefixEncoding','itemEncoding'])if(has(o.node,'encoding')&&has(o.node,x)){did(56);add(56,key(o.node,x),o.where,'Don’t use '+quote(x)+' together with “encoding”.')}ignoredHeader(o)},
   Response(o){ignoredHeader(o);const call=o.parent?.type==='Responses'?o.parent.parent?.node:null,list=call&&(get(call,'produces')||get(root,'produces')),made=list?items(list).map(str):null;if(old)for(const x of pairs(get(o.node,'examples'))){did(57);if(!/^[^\s/]+\/[^\s/]/.test(x.name)&&!x.name.startsWith('x-'))add(57,x.key,o.where,'The name of an example must be a media type, such as application/json.');else if(made&&!made.includes(x.name))add(57,x.key,o.where,'Add '+quote(x.name)+' to “produces”, or remove this example.');else if(/\bjson\b/.test(x.name)&&has(o.node,'schema')){did(51);const m=mismatch(get(o.node,'schema'),x.value);if(m)add(51,x.key,o.where,'The example doesn’t match the schema: '+m+'.')}}},
   Example(o){if(old)return;const n=o.node,f=['value','externalValue','dataValue','serializedValue'].filter(k=>has(n,k));did(38);const bad=has(n,'value')&&f.length>1?f.find(k=>k!=='value'):has(n,'externalValue')&&has(n,'serializedValue')?'serializedValue':'';if(bad)add(38,key(n,bad),o.where,'Don’t use '+quote(bad)+' together with '+quote(bad==='serializedValue'&&!has(n,'value')?'externalValue':'value')+'.')},
   Link(o){const n=o.node,id=has(n,'operationId'),ref=has(n,'operationRef');did(45);if(id&&ref)add(45,key(n,'operationRef'),o.where,'Use “operationId” or “operationRef”, but not both.');else if(!id&&!ref&&!merged(n))add(45,o.key||n,o.where,'Name the linked operation with “operationId” or “operationRef”.');else if(id)later.push(()=>{if(!ops.has(val(n,'operationId'))&&!outside)add(45,get(n,'operationId'),o.where,'No operation in this file has the operationId '+quote(val(n,'operationId'))+'.')});else later.push(()=>{const r=val(n,'operationRef');if(r.startsWith('#')&&!opsAt.includes(pointer(r)))add(45,get(n,'operationRef'),o.where,'The reference doesn’t lead to an operation.')});
    const call=o.parent?.parent?.parent,all=call?.type==='Operation'?[...params(call.node),...(call.parent?.type==='Path Item'?params(call.parent.node):[])]:null,known=all&&!all.includes(null)?all:null;
    for(const x of [...pairs(get(n,'parameters')).map(p=>p.value),get(n,'requestBody')])if(x?.type==='scalar'&&str(x).startsWith('$')){did(66);if(!expression(str(x)))add(66,x,o.where,quote(str(x))+' isn’t a valid runtime expression.');else if(known){const m=/^\$request\.(path|query|header)\.(.+)$/.exec(str(x));if(m&&!known.some(p=>p.in===m[1]&&(m[1]==='header'?p.name.toLowerCase()===m[2].toLowerCase():p.name===m[2])))add(66,x,o.where,'The operation has no '+m[1]+' parameter '+quote(m[2])+'.')}}},
   Callback(o){for(const x of pairs(o.node))if(!x.name.startsWith('x-')){did(66);const parts=x.name.startsWith('$')?[x.name]:[...x.name.matchAll(/\{(\$[^{}]*)\}/g)].map(m=>m[1]);if(parts.some(p=>!expression(p)))add(66,x.key,o.where,'The URL has a runtime expression that isn’t valid.')}},
   Components(o){for(const [f,type] of Object.entries(COMPONENTS))for(const x of pairs(get(o.node,f))){did(46);if(!/^[\w.-]+$/.test(x.name)||/[^\x00-\x7f]/.test(x.name))add(46,x.key,type+' '+x.name,'Use only letters A to Z, digits, periods, hyphens, and underscores in the name.')}},
   'Security Scheme'(o){
    const n=o.node,t=val(n,'type'),f=val(n,'flow'),need={apiKey:['name','in'],http:['scheme'],openIdConnect:['openIdConnectUrl'],oauth2:old?['flow','scopes',...(/^(?:implicit|accessCode)$/.test(f)?['authorizationUrl']:[]),...(/^(?:password|application|accessCode)$/.test(f)?['tokenUrl']:[])]:['flows']}[t]||[];did(60);
    if(!merged(n))for(const x of need)if(!has(n,x))add(60,get(n,'type')||o.key||n,o.where,'Add '+quote(x)+'. '+(f?'The '+f+' flow':'The type '+t)+' requires it.',put(n,x,Add.start('Security Scheme',x)));
    const s=val(n,'scheme');if(t==='http'&&s){did(68);if(!AUTH.has(s.toLowerCase()))add(68,get(n,'scheme'),o.where,quote(s)+' isn’t a registered authentication scheme. Common ones are basic and bearer.')}
    if(t==='http'&&/^bearer$/i.test(s)===false&&has(n,'bearerFormat')){add(60,key(n,'bearerFormat'),o.where,'“bearerFormat” applies only to the bearer scheme.',{severity:'Minor'})}
   },
   'OAuth Flow'(o){const need={implicit:['authorizationUrl'],password:['tokenUrl'],clientCredentials:['tokenUrl'],authorizationCode:['authorizationUrl','tokenUrl'],deviceAuthorization:['deviceAuthorizationUrl','tokenUrl']}[o.field]||[];did(60);if(!merged(o.node))for(const x of need)if(!has(o.node,x))add(60,o.key||o.node,o.where,'Add '+quote(x)+'. The '+o.field+' flow requires it.',put(o.node,x,Add.start(o.type,x)))},
   Discriminator(o){
    const s=o.parent?.node,name=val(o.node,'propertyName');if(!s||!name)return;did(52);discriminating(s,name,o,now&&has(o.node,'defaultMapping'));
    for(const x of [...pairs(get(o.node,'mapping')).map(m=>m.value),...(has(o.node,'defaultMapping')?[get(o.node,'defaultMapping')]:[])]){const t=str(x);if(!t)continue;const local=get(get(get(root,'components'),'schemas'),t);if(local){used.add('schemas/'+t);continue}if(t.startsWith('#')){if(pointer(t)){used.add(t.replace(/^#\/components\//,''));continue}}else if(/[/.:]/.test(t))continue;add(52,x,o.where,'The mapping leads to '+quote(t)+', which isn’t a schema in this file.')}
   },
   XML(o){
    const n=o.node,s=o.parent?.node;did(55);address2(n,'namespace',o);
    if(yes(n,'wrapped')&&val(s,'type')&&val(s,'type')!=='array')add(55,key(n,'wrapped'),o.where,'“wrapped” applies only to an array.',{severity:'Minor'});
    if(now&&has(n,'name')&&/^(?:text|cdata|none)$/.test(val(n,'nodeType')))add(55,key(n,'name'),o.where,'“name” has no effect with the node type '+val(n,'nodeType')+'.',{severity:'Minor'});
    if(now)for(const f of ['attribute','wrapped'])if(has(n,f)){if(has(n,'nodeType'))add(55,key(n,f),o.where,'Don’t use '+quote(f)+' together with “nodeType”.');else{did(63);add(63,key(n,f),o.where,quote(f)+' is deprecated in version 3.2. Use “nodeType”.')}}
   },
   Schema(o){
    const n=o.node;if(n.type!=='map'||merged(n))return;const t=get(n,'type'),types=t?.type==='seq'?items(t).map(str):t?[str(t)]:[],where=o.where;
    if(!late&&types.includes('array')){did(48);if(!has(n,'items')&&!has(n,'$ref'))add(48,get(n,'type'),where,'Add “items” to describe what the array contains.',put(n,'items',{type:'string'}))}
    if(yes(n,'readOnly')&&yes(n,'writeOnly')){did(49);add(49,key(n,'writeOnly'),where,'Use “readOnly” or “writeOnly”, but not both.')}else if(has(n,'readOnly')||has(n,'writeOnly'))did(49);
    if(v==='3.0'&&yes(n,'nullable')){did(65);if(!t)add(65,key(n,'nullable'),where,'“nullable” has no effect without “type” in the same schema.',{severity:'Minor'})}
    if(late)did(63);if(late&&has(n,'example')){add(63,key(n,'example'),where,'“example” is deprecated in schemas from version 3.1. Use “examples”, which is a list.')}
    const p=get(n,'pattern');if(p){did(54);let ok=false;for(const flag of ['u',''])try{new RegExp(str(p),flag);ok=true;break}catch{}if(!ok)add(54,p,where,'The pattern isn’t a valid regular expression.')}
    if(has(n,'default')){did(50);const m=mismatch(n,get(n,'default'),0,false)||mismatch(n,get(n,'default'));if(m)add(50,key(n,'default'),where,'The default doesn’t match the schema: '+m+'.',late?{severity:'Minor'}:{})}
    const e=get(n,'enum');if(e?.type==='seq'){did(50);if(types.length)for(const x of e.items){const m=mismatch(n,x,0,false);if(m&&!(d.kind(d.target(x)||x)==='null')){add(50,x,where,'This value doesn’t match the type of the schema: '+m+'.',{severity:'Minor'});break}}if(!e.items.length)add(50,key(n,'enum'),where,'The list of values is empty, so no value is valid.',{severity:'Minor'})}
    for(const [k,x] of [...(has(n,'example')?[[key(n,'example'),get(n,'example')]]:[]),...(late?items(get(n,'examples')).map(x=>[x,x]):[])]){did(51);const m=mismatch(n,x);if(m)add(51,k,where,'The example doesn’t match the schema: '+m+'.')}
    const r=get(n,'required');if(r?.type==='seq'&&has(n,'properties')){did(53);const s=shape(n),parent=/\ballOf\b/.test(o.field||'');if(!s.open&&!parent)for(const x of items(r))if(!s.props.has(str(x)))add(53,x,where,'The schema requires '+quote(str(x))+' but doesn’t describe it in properties.');
     if(old)for(const x of items(r)){const q=resolve(get(get(n,'properties'),str(x))||root);if(q!==root&&yes(q,'readOnly')){did(49);add(49,x,where,quote(str(x))+' is read-only, so it shouldn’t be required.',{severity:'Minor'})}}}
    if(old&&val(n,'discriminator')){did(52);discriminating(n,val(n,'discriminator'),{node:n,key:key(n,'discriminator'),where},false)}
   }
  };
  const address2=(n,name,o)=>{const x=get(n,name);if(x)address(x,o.where,name,{absolute:!old})};
  function discriminating(s,name,o,optional){
   const test=(x,label)=>{const a=shape(x);if(a.props.has(name)?!optional&&!a.required.has(name):!a.open&&a.props.size)add(52,o.key||o.node,o.where,a.props.has(name)?'Make '+quote(name)+' a required property'+label+(now?', or add “defaultMapping”.':'.'):'Add the property '+quote(name)+label+'.',old?{}:{severity:'Minor',confidence:'Review'})};
   const parts=[...items(get(s,'oneOf')),...items(get(s,'anyOf'))];
   if(has(s,'properties'))test(s,'');else for(const x of parts.slice(0,50)){const name=val(x,'$ref').split('/').pop();test(x,name?' of '+name:'')}
  }
  function simple(o){
   const n=o.node,t=val(n,'type');if(merged(n)||!t)return;did(48);if(t==='array'&&!has(n,'items'))add(48,get(n,'type'),o.where,'Add “items” to describe what the array contains.',put(n,'items',{type:'string'}));
   if(has(n,'default')){did(50);const m=mismatch(n,get(n,'default'));if(m)add(50,key(n,'default'),o.where,'The default doesn’t match the type: '+m.replace('schema','definition')+'.')}
  }
  function content(o){
   const n=o.node,c=get(n,'content'),s=has(n,'schema');if(merged(n))return;did(35);
   if(c&&s)add(35,key(n,'content'),o.where,'Use “schema” or “content”, but not both.');else if(!c&&!s&&val(n,'in')!=='querystring')add(35,get(n,'name')||o.key||n,o.where,'Add “schema” or “content” to define the type of the value.',put(n,'schema',{type:'string'}));
   if(c?.type==='map'&&c.items.length!==1)add(35,key(n,'content'),o.where,'“content” must have exactly one media type here.');
  }
  function style(o,where){
   const x=get(o.node,'style');if(!x||!STYLES[where])return;did(37);const set=now&&where==='cookie'?[...STYLES.cookie,'cookie']:STYLES[where];
   if(!set.includes(str(x)))add(37,x,o.where,'The style '+quote(str(x))+' isn’t allowed for a '+where+' parameter. Use '+list(set)+'.'.replace('parameter',''));
  }
  function ignoredHeader(o){if(old)return;for(const x of pairs(get(o.node,'headers'))){did(36);if(/^content-type$/i.test(x.name))add(36,x.key,o.where,'Tools ignore a Content-Type header here. The content types already describe it.')}}
  const later=[];
  const MEDIA=/^[\w!#$&^.+*-]+\/[\w!#$&^.+*-]+(?:\s*;\s*[\w!#$&^.+*-]+=(?:"[^"]*"|[^\s;]+))*$/;
  const types=(n,name,where)=>{for(const x of items(get(n,name))){did(57);if(x.type==='scalar'&&!MEDIA.test(str(x)))add(57,x,where,quote(str(x))+' isn’t a media type. Use a form such as application/json.')}};

  // ---------- Visit every object ----------
  walk(d,{object(o){
   const n=o.node,where=o.where;
   if(o.ref){
    // A reference stands in for the object, except in a schema from version 3.1, where $ref is one keyword among others.
    did(23);const r=get(n,'$ref'),ref=str(r);if(r&&d.kind(r)!=='string'){did(19);add(19,r,where,'“$ref” must be text.');return}refs.push({ref,node:r,type:o.type,where});
    if(o.type==='Path Item'||o.type==='Schema'&&late){}
    else{
     did(24);did(25);const more=n.items.filter(x=>x.name!=='$ref'&&!(late&&/^(?:summary|description)$/.test(x.name))).map(x=>x.name);
     if(!o.refs&&o.type!=='Schema'){add(24,key(n,'$ref'),where,'A reference isn’t allowed here. Write '+A(o.type)+' in this place.')}
     else if(more.length)add(25,Y.pair(n,more[0]).key,where,'Tools ignore '+list(more.slice(0,4).map(quote)).replace(' or ',' and ').replace(', or ',', and ')+' next to a reference.');
     return;
    }
   }
   kinds.set(n,o.type);
   const table=o.type==='Schema'?S.schema[v]:null,fields=S.fields[o.type],pattern=S.patterns[o.type]?.[v];
   if(n.type==='map')for(const x of n.items){
    const name=x.name;if(name==='<<'||name.startsWith('x-')&&!/^(?:Headers|(?:Parameters |Responses |Security )?Definitions|Security Requirement)$/.test(o.type))continue;
    const type=table?table[name]:fields?.[name]?.[v]||pattern;
    if(!type){
     if(table&&late){if(S.schema['3.0'][name]||!/^\$/.test(name)&&!where.includes('$defs')){did(17);add(17,x.key,where,S.schema['3.0'][name]?quote(name)+' was removed in version 3.1.'+(name==='nullable'?' Add "null" to “type” instead.':''):quote(name)+' isn’t a keyword of JSON Schema. Check the spelling, or start the name with x-.',{severity:'Minor',confidence:'Review'})}continue}
     did(17);const other=Object.keys(S.versions).filter(k=>k!==v&&(table?S.schema[k][name]:fields?.[name]?.[k])),near=Object.keys(table||Object.fromEntries(Object.entries(fields||{}).filter(([,a])=>a[v]))).find(k=>k.toLowerCase()===name.toLowerCase()||close(k,name));
     add(17,x.key,where,quote(name)+' isn’t a field of '+A(o.type==='Root'?'OpenAPI file':o.type+' Object')+' in version '+v+'.'+(near?' Did you mean '+quote(near)+'?':other.length?' It belongs to version '+list(other).replace(' or ',' and ').replace(', or ',', and ')+'.':' Check the spelling, or start the name with x-.'));continue;
    }
    if(typed(x.value,type.replace(/[!?&]$/,''),x.key,where,name)){const t=d.target(x.value);allowed(t,o.type+'.'+name,where);if(table&&t.type==='seq'&&!t.items.length&&/^(?:allOf|anyOf|oneOf|prefixItems|type)$/.test(name))add(19,x.key,where,quote(name)+' must have at least one item.');if(URLS[o.type]?.includes(name))address(t,where,name)}
   }
   did(17);
   if(fields&&!merged(n)&&!(o.type==='Path Item'&&o.ref)){const need=Object.entries(fields).filter(([,a])=>a[v]?.endsWith('!')).map(([k])=>k);if(need.length)did(18);for(const k of need)if((!has(n,k)||Y.get(n,k).type==='scalar'&&Add.placeholder(str(Y.get(n,k))))&&!(o.type==='Response'&&k==='description'))add(18,o.key||(n.type==='map'&&n.items[0]?.key)||n,where,'Add '+quote(k)+'. It’s required in '+A(o.type==='Root'?'OpenAPI file':o.type+' Object')+'.',put(n,k,k==='name'||k==='in'||typeof S.fields[o.type]?.[k]!=='undefined'?Add.start(o.type,k):undefined))}
   ALLOW[o.type]?.(o);
  }});
  for(const r of refs){
   if(!r.ref){add(23,r.node,r.where,'The reference is empty.');continue}
   address(r.node,r.where,'$ref');
   if(!r.ref.startsWith('#')){if(r.type==='Schema'&&old===false&&late&&/^[\w-]+$/.test(r.ref))continue;outside++;continue}
   if(!r.ref.startsWith('#/')&&r.ref!=='#')continue;
   const t=pointer(r.ref);if(!t){add(23,r.node,r.where,'Nothing in this file is at '+quote(r.ref)+'.');continue}
   const k=kinds.get(t);if(k&&k!==r.type)add(23,r.node,r.where,'The reference leads to '+A(k)+', but '+A(r.type)+' belongs here.');
   used.add(r.ref.replace(/^#\/(?:components\/)?/,'').replace(/~1/g,'/').split('/').slice(0,2).join('/'));
  }
  later.forEach(f=>f());
  // YAML that has no equal in JSON.
  const ALIKE=/^!?$|^!!(?:str|int|float|bool|null|map|seq)$|^tag:yaml\.org,2002:(?:str|int|float|bool|null|map|seq)$/;
  const foreign=n=>{if(!n)return;if(!old){did(70);if(n.tag&&!ALIKE.test(n.tag))add(70,n,'','Remove the tag '+quote(n.tag)+'. JSON has no such type.');if(n.type==='scalar'&&n.style==='plain'&&/^(?:\.nan|[-+]?\.inf)$/i.test(str(n)))add(70,n,'',quote(str(n))+' has no equal in JSON.')}
   if(n.type==='map')for(const x of n.items){if(!old&&x.name==='<<'&&x.key.style==='plain')add(70,x.key,'','Avoid the merge key (<<). It isn’t part of YAML 1.2, so many tools don’t read it.');foreign(x.value)}else if(n.type==='seq')n.items.forEach(foreign)};foreign(root);
  // Repeated keys, anywhere in the file.
  const keys=n=>{if(n.type==='map'){const seen=new Set();for(const x of n.items){did(22);if(seen.has(x.name)&&x.name!=='<<')add(22,x.key,'',quote(x.name)+' appears twice in the same object, so tools keep only one of them.');seen.add(x.name);keys(x.value)}}else if(n.type==='seq')n.items.forEach(keys)};keys(root);
  // Components that nothing refers to. A file with components only is a library for other files, so it's left alone.
  if(has(root,'paths')&&pairs(get(root,'paths')).length||has(root,'webhooks')){
   const parts=old?{definitions:'Schema',parameters:'Parameter',responses:'Response',securityDefinitions:'Security Scheme'}:COMPONENTS,home=old?root:get(root,'components');
   for(const [f,type] of Object.entries(parts))for(const x of pairs(get(home,f))){if(x.name.startsWith('x-'))continue;did(47);const id=(f==='securityDefinitions'?'securitySchemes':f)+'/'+x.name;if(used.has(id)||type==='Schema'&&items(get(d.target(x.value),'allOf')).some(c=>has(c,'$ref')&&has(resolve(c),'discriminator')))continue;add(47,x.key,type+' '+x.name,'Nothing in this file uses this component. Use it, or remove it.')}
  }
  return {outside};
 }
 // One letter added, removed, changed, or swapped.
 function close(a,b){
  if(Math.abs(a.length-b.length)>1||a.length<4)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);
  return x.slice(1)===y||x===y.slice(1)||x.slice(1)===y.slice(1)||x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2);
 }
 return {run};
})();
if(typeof module!=='undefined')module.exports=OpenApiCheck;
