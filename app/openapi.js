"use strict";
// Reviews OpenAPI files. Titles, summaries, and descriptions are reviewed as text with the selected style guides, and each
// finding points to its place in the file. The OpenAPI checks (OAS- rules) look for missing documentation.
// The file is data: nothing in it is run, and references to other files aren't opened.
const OpenApi=(()=>{
 const yaml=()=>typeof SourceYaml==='object'?SourceYaml:require('./yaml');
 const fixes=()=>typeof literalSuggestion==='function'?literalSuggestion:require('./changes').literalSuggestion;
 const prefix='OAS-',owns=id=>id.startsWith(prefix),oid=n=>'OAS-RULE-'+String(n).padStart(4,'0');
 const spec=()=>typeof OpenApiSpec==='object'?OpenApiSpec:require('./openapi-spec'),conform=()=>typeof OpenApiCheck==='object'?OpenApiCheck:require('./openapi-check'),style=()=>typeof OpenApiStyle==='object'?OpenApiStyle:require('./openapi-style'),adder=()=>typeof OpenApiAdd==='object'?OpenApiAdd:require('./openapi-add');
 // Maps in version 2.0 whose names the writer chooses. A name that starts with x- isn't an extension there.
 const NAMED=/^(?:Headers|(?:Parameters |Responses |Security )?Definitions|Security Requirement)$/;
 const TEXT=/^(?:summary|description)$/,TITLED={Info:1,Schema:1},SIMPLE=/^(?:string|boolean|number|integer|any)$/;
 // Shorter names for the checks of the documentation.
 const KIND={Root:'root',Info:'info','External Documentation':'docs',Server:'server','Server Variable':'variable',Tag:'tag','Path Item':'pathItem',Operation:'operation',Parameter:'parameter',Header:'header','Request Body':'requestBody',Response:'response','Media Type':'mediaType',Schema:'schema','Security Scheme':'security'};
 const NAMES={Parameter:'Parameter',Header:'Header',Response:'Response',Schema:'Schema','Request Body':'Request body','Media Type':'Content','Security Scheme':'Security scheme',Tag:'Tag',Server:'Server',Example:'Example',Link:'Link',Callback:'Callback','Server Variable':'Server variable','OAuth Flow':'Flow',Contact:'Contact',License:'License',Encoding:'Encoding'};
 const value=(d,n,name)=>{const v=yaml().get(n,name);return v?.type==='scalar'&&v.style!=='alias'?d.text(v).trim():''};
 const LATEST=['3.2','3.1','3.0','2.0'];
 // Visits each object that the specification defines, in file order, and each text field in it. A field that belongs to another
 // version is visited too, so that its text is still reviewed. An alias is visited where its anchor is.
 function walk(d,{object=()=>{},text=()=>{}}){
  const S=spec(),v=d.feature,Y=yaml();
  const typeFor=(owner,name)=>owner==='Schema'?S.schema[v][name]||S.schema['3.1'][name]||S.schema['3.0'][name]:S.fields[owner]?.[name]?.[v]||S.patterns[owner]?.[v]||LATEST.map(k=>S.fields[owner]?.[name]?.[k]).find(Boolean);
  const go=(n,type,where,key,parent,field,name,refs)=>{
   if(n?.type==='scalar'&&type==='Schema'&&n.style!=='alias')return;if(n?.type!=='map')return;
   const ref=!!Y.get(n,'$ref'),me={node:n,type,kind:KIND[type]||type,where,key,parent,field,name,ref,refs};object(me);
   for(const x of n.items){
    const name=x.name;if(name==='<<'||name.startsWith('x-')&&!NAMED.test(type))continue;
    const full=typeFor(type,name);if(!full)continue;
    if((TEXT.test(name)||name==='title'&&TITLED[type])&&full.startsWith('string')){if(x.value.type==='scalar')text({node:x.value,name,where});continue}
    if(type==='Scopes'){if(x.value.type==='scalar')text({node:x.value,name,where:join(where,'Scope '+name)});continue}
    if(type==='OAuth Flow'&&name==='scopes'){if(x.value.type==='map')for(const s of x.value.items)if(s.value.type==='scalar')text({node:s.value,name:s.name,where:join(where,'Scope '+s.name)});continue}
    // More than one choice, such as a schema or true: the shape of the value decides.
    for(const part of full.replace(/[!?]$/,'').split('|')){
     const refs=part.endsWith('&'),t=part.replace(/&$/,''),list=t.startsWith('[]'),map=t.startsWith('{}'),to=t.replace(/^(?:\[\]|\{\})/,'');if(SIMPLE.test(to)||/^[[{]/.test(to))continue;
     if(list){if(x.value.type==='seq')x.value.items.forEach((i,k)=>go(i,to,label(where,to,value(d,i,to==='Server'?'url':'name'),name),null,me,name,'',refs))}
     else if(map){if(x.value.type==='map')for(const i of x.value.items)go(i.value,to,label(where,to,i.name,name),i.key,me,name,i.name,refs)}
     else if(S.patterns[type])go(x.value,to,to==='Path Item'?(type==='Callback'?join(where,name):name):label(where,to,name,name),x.key,me,name,name,refs);
     else go(x.value,to,to==='Operation'?name.toUpperCase()+' '+where:to==='Info'?'API information':to==='Schema'||S.patterns[to]||/^(?:External|Components|Discriminator|XML|OAuth Flows)/.test(to)?where:to==='OAuth Flow'?join(where,'Flow '+name):label(where,to,'',name),x.key,me,name,'',refs);
    }
   }
  };
  const join=(where,part)=>where?where+' · '+part:part;
  function label(where,type,name,from){
   if(type==='Path Item')return from==='webhooks'?'Webhook '+name:from==='pathItems'?'Path item '+name:name;
   if(type==='Operation')return name+' '+where;
   if(type==='Schema'&&(from==='properties'||from==='patternProperties'))return join(where,'Property '+name);
   if(!NAMES[type]||type==='Schema'&&!name)return where;
   return join(where,NAMES[type]+(name?' '+name:''));
  }
  go(d.root,'Root','',null,null,'','',false);
 }
 function open(source){
  const d=yaml().parse(source),version=value(d,d.root,'openapi')||value(d,d.root,'swagger');
  if(d.root.type!=='map'||!yaml().get(d.root,'openapi')&&!yaml().get(d.root,'swagger'))throw Error('This file isn’t an OpenAPI description, because it has no “openapi” or “swagger” field. Open the main file of the API description.');
  if(!/^(?:2\.0|3\.\d+(?:\.\d+)?(?:[-+].*)?)$/.test(version))throw Error('OpenAPI version “'+version.slice(0,30)+'” isn’t supported. Use version 2.0 or 3.x.');
  return Object.assign(d,{version,source,feature:version.startsWith('2')?'2.0':/^3\.0/.test(version)?'3.0':/^3\.1/.test(version)?'3.1':'3.2'});
 }
 // One parsed copy is kept, because a review and each check of a change read the same text.
 let last=null;
 const read=source=>last?.source===source?last:last=open(source);
 // True for text that starts like an OpenAPI file, such as pasted text that has no file name.
 const looksLike=source=>/^\ufeff?(?:[ \t]*#[^\n]*\n|---[^\n]*\n|[ \t]*\n)*(?:(?:openapi|swagger|"openapi"|"swagger"|'openapi'|'swagger')\s*:\s*["']?[23]\.\d|\s*\{\s*"(?:openapi|swagger)"\s*:\s*"[23]\.\d)/.test(source);
 const fileName=name=>/\.(?:ya?ml|json)$/i.test(name||'');

 // ---------- OpenAPI checks ----------
 const REPLACEMENT=/\b(?:use|instead|replac\w*|migrat\w*|supersed\w*|remov\w*|sunset\w*|alternative|switch|no longer)\b/i;
 const FORMATS=/\b(?:json|xml|yaml|x-www-form-urlencoded)\b|\+(?:json|xml)/i;
 const plain=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const count=(n,one,many=one+'s')=>n+' '+(n===1?one:many);
 function structure(d,db,add){
  const Y=yaml(),has=(n,name)=>!!Y.get(n,name),seen=new Map(),tried=new Set();
  const old=d.version.startsWith('2'),loose=/^3\.(?:[2-9]|\d\d)/.test(d.version);
  const missing=(n,name)=>{const v=Y.get(n,name);return !v||v.type==='scalar'&&v.style!=='alias'&&(!d.text(v).trim()||adder().placeholder(d.text(v)))};
  // Something to add: the message names the field and the object, and the steps say what to put where.
  const target=o=>{const last=o.kind==='info'?'info':o.where.split(' · ').at(-1);return last.replace(/^(Parameter|Header|Response|Schema|Property|Request body|Content|Tag|Server)\b ?(.*)$/,(_,t,name)=>'the '+t.toLowerCase()+(name?' “'+name+'”':''))};
  const need=(n,at,o,field,value,hint,more={})=>flag(n,at,o.where,(has(o.node,field)?'Fill in “':'Add “')+field+'” '+(has(o.node,field)?'in ':'to ')+target(o)+'. '+hint,{add:[{into:o.node,field,value}],...more});
  const flag=(n,at,where,change,more={})=>add({id:oid(n),node:at,where,change,...more}),checked=n=>tried.add(oid(n));
  // The rules of the specification. A broken requirement is certain, and advice needs the writer's judgment.
  const sure=n=>db.rules[oid(n)]?.severity==='Major';
  const {outside}=conform().run(d,walk,(n,at,where,change,more={})=>flag(n,at,where,change,{confidence:(more.severity?more.severity==='Major':sure(n))?'High':'Review',...more}),checked);
  const resolve=n=>{
   for(let i=0;i<20;i++){
    const ref=value(d,n,'$ref');if(!ref)return n;if(!ref.startsWith('#/'))return null;
    let at=d.root;for(const part of ref.slice(2).split('/')){let key;try{key=decodeURIComponent(part)}catch{key=part}at=Y.get(at,key.replace(/~1/g,'/').replace(/~0/g,'~'))}
    if(!at)return null;n=at;
   }
   return null;
  };
  // null means that the answer is in another file.
  const cache=new Map();
  function example(schema){
   const n=resolve(schema);if(!n)return null;if(cache.has(n))return cache.get(n);cache.set(n,false);
   let out=['example','examples','x-example','const'].some(k=>has(n,k));
   if(!out)for(const c of [Y.get(n,'items'),...['allOf','anyOf','oneOf'].flatMap(k=>Y.get(n,k)?.items||[]),...(Y.get(n,'properties')?.items||[]).map(p=>p.value)]){if(c?.type!=='map')continue;const r=example(c);if(r){out=true;break}if(r===null)out=null}
   cache.set(n,out);return out;
  }
  const declared=new Set((Y.get(d.root,'tags')?.items||[]).map(t=>value(d,t,'name'))),noted=new Set(),servers=Y.get(d.root,'servers')?.items?.length||0;
  const visit=o=>{
   const n=o.node,key=o.key||n;if(o.ref&&o.kind!=='pathItem'&&!(o.kind==='schema'&&!old&&!/^3\.0/.test(d.version)))return;
   if(o.kind==='info'){checked(1);if(missing(n,'description'))need(1,key,o,'description','<What the API does and who it is for>','Say what the API does, who it’s for, and what readers need before they start.')}
   if(o.kind==='operation'){
    const summary=value(d,n,'summary'),description=value(d,n,'description'),id=Y.get(n,'operationId'),name=value(d,n,'operationId');
    checked(2);if(missing(n,'summary'))need(2,key,o,'summary','<Verb and object, such as List orders>','Say what the operation does in a few words.');
    checked(3);if(missing(n,'description'))need(3,key,o,'description','<What the operation does, its limits, and its side effects>','Explain the behavior, limits, and side effects.');
    if(summary&&description){checked(14);if(plain(summary)===plain(description))flag(14,Y.pair(n,'description').key,o.where,'Say more than the summary does, such as conditions, limits, or side effects.')}
    checked(11);if(missing(n,'operationId'))need(11,key,o,'operationId','<uniqueOperationName>','Use a name that no other operation in the API has.');
    else{checked(12);if(seen.has(name))flag(12,id,o.where,'Use a different operationId. '+seen.get(name)+' already uses “'+name+'”.',{confidence:'High'});else seen.set(name,o.where)}
    for(const t of Y.get(n,'tags')?.items||[]){
     if(t.type!=='scalar'||t.style==='alias')continue;const tag=d.text(t).trim();if(!tag)continue;checked(10);
     if(!declared.has(tag)&&!noted.has(tag)){noted.add(tag);flag(10,t,o.where,'Add “'+tag+'” to the tags list at the top level of the file, and describe it there.',{add:[{into:d.root,field:'tags',item:{name:tag,description:'<What the operations with this tag do>'}}]})}
    }
    const responses=Y.get(n,'responses');
    if(responses?.type==='map'&&responses.items.length&&!has(responses,'$ref')){checked(15);if(!responses.items.some(r=>/^(?:[45]|default$)/i.test(r.name)))flag(15,Y.pair(n,'responses').key,o.where,'Add a response to “responses” in '+o.where+' for each error that callers can expect, such as 400 or 404.',{add:[{into:responses,field:'400',value:{description:'<When this error is returned>'}}]})}
   }
   if((o.kind==='operation'||o.kind==='parameter'||o.kind==='header'||o.kind==='schema')&&value(d,n,'deprecated')==='true'){
    checked(13);if(!REPLACEMENT.test(value(d,n,'description')+' '+value(d,n,'summary'))){const at=Y.pair(n,'deprecated').key,hint='Tell readers what to use instead, or when it will be removed.';if(missing(n,'description'))need(13,at,o,'description','<What to use instead, and when this will be removed>',hint);else flag(13,at,o.where,'Change “description” in '+target(o)+'. '+hint)};
   }
   if(o.kind==='parameter'||o.kind==='header'){checked(4);if(missing(n,'description'))need(4,o.key||Y.get(n,'name')||n,o,'description','<What the value controls, its format, and its default>','Say what the value controls, its format, and its default.')}
   if(o.kind==='requestBody'){checked(5);if(missing(n,'description'))need(5,key,o,'description','<What the request body contains>','Say what the request body contains.')}
   if(o.kind==='response'){checked(6);if(missing(n,'description')&&!(loose&&!missing(n,'summary')))need(6,key,o,'description','<When this response is returned>','Say what the response means and when it’s returned.',loose?{severity:'Minor'}:{confidence:'High'})}
   if(o.kind==='schema'){
    const all=(Y.get(n,'properties')?.items||[]).filter(p=>p.value.type==='map'&&!has(p.value,'$ref')&&!['allOf','anyOf','oneOf'].some(k=>(Y.get(p.value,k)?.items||[]).some(x=>has(x,'$ref'))));
    if(all.length){
     checked(7);const open=all.filter(p=>missing(p.value,'description')),none=open.map(p=>p.name);
     if(none.length)flag(7,Y.pair(n,'properties').key,o.where,'Add “description” to '+(none.length===1?'this property: ':'these '+none.length+' properties: ')+none.slice(0,8).join(', ')+(none.length>8?', and '+(none.length-8)+' more':'')+'. Say what each value means.',{add:open.map(p=>({into:p.value,field:'description',value:'<What this property holds>'}))});
    }
   }
   if(o.kind==='mediaType'&&o.parent.kind!=='parameter'&&o.parent.kind!=='header'&&o.key&&FORMATS.test(d.text(o.key))){
    const s=Y.get(n,'schema')||Y.get(n,'itemSchema');if(Y.get(s,'properties')?.items?.length===0)return;
    const left=adder().find(d,Y.get(n,'example')),found=!left&&(has(n,'example')||has(n,'examples')||(s?example(s):false));
    if(found!==null){checked(8);if(!found){const v=s?adder().sample(d,s,resolve):undefined;flag(8,key,o.where,(left?'Fill in “example” in ':'Add “example” to ')+target(o)+'. Show realistic values.',left||v!==undefined?{add:[{into:n,field:'example',value:v}]}:{})}}
   }
   if(old&&(o.kind==='response'||o.kind==='parameter')&&has(n,'schema')){
    const found=has(n,'examples')||has(n,'x-example')||example(Y.get(n,'schema'));
    if(found!==null){checked(8);if(!found)flag(8,Y.pair(n,'schema').key,o.where,'Add an example to '+target(o)+', or to its schema. Show realistic values.')}
   }
   if(o.kind==='tag'){checked(9);if(missing(n,'description'))need(9,Y.get(n,'name')||n,o,'description','<What the operations with this tag do>','Say which operations the tag groups.')}
   if(o.kind==='server'&&o.parent.kind==='root'&&servers>1){checked(16);if(missing(n,'description'))need(16,Y.get(n,'url')||n,o,'description','<When to use this server>','Say when to use it, such as for production or testing.')}
  };
  walk(d,{object:visit});return {tried,outside};
 }

 // How many objects of each kind the file has, apart from references.
 function counts(d){const out={};walk(d,{object:o=>{if(!o.ref||o.type==='Path Item'||o.type==='Schema'&&d.feature>'3.0')out[o.type]=(out[o.type]||0)+1}});return out}

 // ---------- Review ----------
 const encode=(s,style)=>style==='double'?s.replace(/[\\"]/g,'\\$&'):style==='single'?s.replace(/'/g,"''"):s;
 const RANK={Failed:4,'Requires verification':3,Passed:2,'Not evaluated':1,'Not applicable':0};
 // Reviews of unchanged text are reused, so a review after a small edit is quick.
 let memory={key:'',db:null,texts:new Map()};
 function review(source,db,{prose,checks=true,google=false,names=[],key=''}){
  const d=read(source),lines=source.split('\n'),starts=[0];for(const l of lines)starts.push(starts.at(-1)+l.length+1);
  const lineAt=at=>{let a=0,b=lines.length-1;while(a<b){const m=(a+b+1)>>1;if(starts[m]<=at)a=m;else b=m-1}return a};
  const safe=lines.map(l=>new Array(l.length).fill(' ')),base=prose(''),rows=new Map(base.execution.map(x=>[x.id,{...x}])),findings=[],warnings=[],fresh=new Map(),fixed=fixes();
  const kept=key&&memory.key===key&&memory.db===db?memory.texts:new Map();let fields=0;
  walk(d,{text({node,name,where}){
   if(node.style==='alias')return;const {text,at}=d.mapped(node);if(!text.trim())return;fields++;
   let report=fresh.get(text)||kept.get(text);if(!report)report=prose(text);fresh.set(text,report);
   const offsets=[0];for(const l of report.reviewText)offsets.push(offsets.at(-1)+l.length+1);
   const place=where+(where?' · ':'')+name,physical=n=>lineAt(at[offsets[n-1]])+1;
   for(const f of report.findings){
    const from=offsets[f.line-1]+f.column-1,start=at[from],end=at[from+f.before.length],line=lineAt(start),change=fixed(f)===f.before?f.change:encode(f.change,node.style);
    if(end<=start||end>starts[line]+lines[line].length)continue;
    findings.push({...f,line:line+1,column:start-starts[line]+1,before:source.slice(start,end),context:lines[line],change,location:place,...(f.relatedLines?{relatedLines:[...new Set(f.relatedLines.map(physical))]}:{})});
   }
   report.reviewText.forEach((l,n)=>{for(let k=0;k<l.length;k++)if(l[k]!==' '){const from=at[offsets[n]+k];if(source[from]===l[k]){const line=lineAt(from);safe[line][from-starts[line]]=l[k]}}});
   for(const w of report.parseWarnings||[])if(warnings.length<20)warnings.push(place+': '+w);
   for(const x of report.execution){
    const row=rows.get(x.id),total=row.count+x.count;if(fields===1||RANK[x.status]>RANK[row.status]){row.status=x.status;row.reason=x.reason}row.count=total;
   }
  }});
  memory={key,db,texts:fresh};
  for(const row of rows.values())if(row.reason==='Missing layout observations'){row.status='Not applicable';row.reason='Layout in an API file'}
  // The checks of the file itself: the OpenAPI rules, and the Google rules for API reference text when Google is selected.
  const own=Object.keys(db.rules).filter(id=>checks&&owns(id)||google&&db.rules[id].api).sort();
  let other=0;if(own.length){
   const found=[],tried=new Set();
   if(checks){const done=structure(d,db,x=>found.push(x));other=done.outside;for(const id of done.tried)tried.add(id)}
   style().run(d,walk,{google,advice:checks,names,checked:id=>tried.add(id),flag:(id,node,where,change,more={})=>found.push({id,node,where,change,...more})});
   // Code, names, and quotation marks are protected. A fix that would cut through a protected passage becomes advice.
   const masked=(l,c)=>/\S/.test(lines[l][c]||' ')&&safe[l][c]!==lines[l][c];
   const cuts=(l,a,b)=>{let p=a-1,n=b;while(p>=0&&/[ \t]/.test(lines[l][p]))p--;while(/[ \t]/.test(lines[l][n]||''))n++;return masked(l,a)&&masked(l,p)||masked(l,b-1)&&masked(l,n)};
   for(const x of found){
    const start=x.node.start,line=lineAt(start),end=Math.max(start+1,Math.min(x.node.end,starts[line]+lines[line].length)),r=db.rules[x.id];
    if(x.literal&&cuts(line,start-starts[line],end-starts[line])){x.literal=false;x.change='Change this to '+x.change}
    const f={line:line+1,column:start-starts[line]+1,id:x.id,authority:owns(x.id)?'OpenAPI':'Google',origin:'Pattern',severity:x.severity||r.severity,confidence:x.confidence||'Review',before:source.slice(start,end),change:x.change,why:r.guidance,context:lines[line],reference:owns(x.id)?reference(r,d.feature):r.reference,location:x.where,...(x.literal===undefined?{}:{literal:x.literal})};
    // What to add is worked out when the finding is opened. It isn't part of the exported report.
    if(x.add)Object.defineProperty(f,'add',{value:{d,steps:x.add}});findings.push(f);
   }
   const hitsOf=new Map();for(const f of findings)if(hitsOf.has(f.id))hitsOf.get(f.id).push(f);else hitsOf.set(f.id,[f]);
   for(const id of own){
    const hits=hitsOf.get(id)||[];
    rows.set(id,{id,status:hits.some(f=>f.confidence==='High')?'Failed':hits.length?'Requires verification':tried.has(id)?'Passed':'Not applicable',reason:hits.length?'Inspect finding':tried.has(id)?'No match in scanned content':'Nothing of this kind in the API file',count:hits.length});
   }
  }
  findings.sort((a,b)=>a.line-b.line||a.column-b.column);
  const report={...base,findings,execution:[...rows.values()],checks:[...base.checks,...own],blocks:[],parseWarnings:warnings,tableLines:[],skips:[],lines:lines.length,
   document:{format:'OpenAPI',warnings:[],sections:[],tables:[],images:[]},openapi:{version:d.version,textFields:fields,otherFiles:other,objects:counts(d)},scope:'Titles, summaries, and descriptions are reviewed as text. Names, values, examples, and code are not reviewed. References to other files are not opened.'};
  Object.defineProperty(report,'reviewText',{value:safe.map(l=>l.join(''))});return report;
 }
 // The section of the specification, in the version that the file uses.
 const reference=(r,version)=>{const id=r.anchors?.[version]||String(r.reference).split('#')[1];return 'https://spec.openapis.org/oas/v'+spec().versions[version]+'.html#'+id};

 // ---------- Changes ----------
 // A change may touch only the words of one text field. The file is read again, and every part must keep its name and place.
 function checkChange(source,start,end,after){
  const refuse=()=>{throw Error('This change would break the API file, because the new text has characters that mean something in YAML or JSON. Use other words, or put the whole value in quotation marks in Edit mode.')};
  const before=read(source),next=source.slice(0,start)+after+source.slice(end),delta=after.length-(end-start);let now;
  try{now=open(next)}catch{refuse()}
  const texts=new Set();walk(before,{text:x=>texts.add(x.node)});
  const moved=(a,b)=>{const want=a>=end?a+delta:a;return want===b||want>b&&!next.slice(b,want).trim()};
  const same=(a,b)=>{
   if(a.type!==b.type||a.style!==b.style||!(a.start<=start?a.start===b.start:moved(a.start,b.start))||!moved(a.end,b.end))refuse();
   if(a.type==='map'){if(a.items.length!==b.items.length)refuse();a.items.forEach((x,i)=>{if(x.name!==b.items[i].name)refuse();same(x.value,b.items[i].value)})}
   else if(a.type==='seq'){if(a.items.length!==b.items.length)refuse();a.items.forEach((x,i)=>same(x,b.items[i]))}
   else if(a.style!=='alias'){
    const changed=before.text(a)!==now.text(b);if(changed&&!texts.has(a))refuse();
    if(changed&&b.style==='plain'&&/^(?:~|null|true|false|yes|no|on|off|[-+]?[\d.][\d.eE+-]*)$/i.test(now.text(b).trim()))refuse();
   }
  };
  same(before.root,now.root);
 }
 // The text to add for a finding, or null when only the writer can choose it or when it would break the file.
 function addition(f){
  if(!f.add)return null;const p=adder().plan(f.add);if(!p)return null;p.next=adder().apply(f.add.d.source,p.edits);
  try{open(p.next)}catch{return null}return p;
 }
 return {review,open,addition,looksLike,fileName,checkChange,owns,walk};
})();
if(typeof module!=='undefined')module.exports=OpenApi;
