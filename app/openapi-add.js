"use strict";
// Works out what to add to an API file when something is missing: the exact text, in the format and the indentation of the
// file around it, and the place for it. Nothing changes until the writer asks for it.
const OpenApiAdd=(()=>{
 const yaml=()=>typeof SourceYaml==='object'?SourceYaml:require('./yaml');
 // Text such as <What the operation does> stands for text that the writer still has to enter, so it counts as missing.
 const placeholder=t=>/^<[^<>/:]{3,}>$/.test(t.trim());
 const find=(d,n)=>n?.type==='scalar'?n.style!=='alias'&&placeholder(d.text(n))?n:null:n?.items?.reduce((hit,x)=>hit||find(d,x.value&&x.key?x.value:x),null)||null;
 // A new field goes after the last of these fields that the object has. A description or a summary otherwise comes first.
 const AFTER={description:['name','in','title','summary','url','type'],summary:['tags'],operationId:['tags','summary','description'],required:['name','in'],parameters:['tags','summary','description','operationId'],in:['name','type'],items:['type'],schema:['name','in','required','description']},FIRST=/^(?:description|summary|operationId|parameters)$/;
 const plain=t=>/^[A-Za-z<][^\n]*$/.test(t)&&!/: |:$| #|\s$/.test(t)&&!/^(?:true|false|null|yes|no|on|off|y|n)$/i.test(t)||/^\d+\.\d+\.\d+$/.test(t);
 const word=v=>typeof v!=='string'?String(v):plain(v)?v:"'"+v.replace(/'/g,"''")+"'",empty=v=>typeof v==='object'&&!Object.keys(v).length;
 const flow=(v,json)=>Array.isArray(v)?'['+v.map(x=>flow(x,json)).join(', ')+']':typeof v==='object'?'{'+Object.entries(v).map(([k,x])=>name(k,json)+': '+flow(x,json)).join(', ')+'}':typeof v!=='string'?String(v):json||/[,[\]{}]/.test(v)||!plain(v)?JSON.stringify(v):v;
 const name=(k,json)=>json?JSON.stringify(k):plain(k)&&!/[,[\]{}]/.test(k)?k:"'"+k+"'";
 // A field and its value in block style, as lines without the indentation of the object.
 const block=(k,v)=>{const head=name(k)+':';return typeof v!=='object'?[head+' '+word(v)]:empty(v)?[head+' '+(Array.isArray(v)?'[]':'{}')]:[head,...(Array.isArray(v)?v.flatMap(item):Object.entries(v).flatMap(([a,b])=>block(a,b))).map(l=>'  '+l)]};
 const item=v=>typeof v!=='object'?['- '+word(v)]:Object.entries(v).flatMap(([a,b])=>block(a,b)).map((l,i)=>(i?'  ':'- ')+l);

 // One edit: the text for [from, to) in the file. A step is {into, field, value}, or {into, field, item} for a list.
 function edit(d,{into,field,value,item:entry,replace}){
  const Y=yaml(),s=d.source,start=at=>s.lastIndexOf('\n',at-1)+1,column=at=>at-start(at),nl='\n';
  const eol=at=>{const n=s.indexOf('\n',at);return n<0?s.length:n};
  if(into?.type!=='map')return null;
  const json=s[into.start]==='{'&&(into.items[0]?into.items[0].key.style==='double':/^\s*\{/.test(s)),lines=(list,indent)=>list.map(l=>nl+' '.repeat(indent)+l).join('');
  const old=Y.pair(into,field)?.value;
  if(old){
   if(old.style==='alias')return null;
   const left=find(d,old);if(left)return {from:left.start,to:left.end,text:s.slice(left.start,left.end)};
   if(entry!==undefined){
    if(old.type!=='seq')return null;const last=old.items.at(-1);
    if(s[old.start]==='[')return last?{from:last.end,to:last.end,text:', '+flow(entry,json||/^\s*\{/.test(s))}:{from:old.start+1,to:old.start+1,text:flow(entry,json||/^\s*\{/.test(s))};
    const at=eol(last.end);return {from:at,to:at,text:lines(item(entry),column(old.start))};
   }
   if(typeof value==='object'||!replace&&(old.type!=='scalar'||d.text(old).trim()))return null;
   if(old.type!=='scalar'||old.lines)return null;
   const text=s[into.start]==='{'?flow(value,json):word(value);return {from:old.start,to:old.end,text:(s[old.start-1]===':'?' ':'')+text};
  }
  const v=entry===undefined?value:[entry],after=into.items.filter(x=>AFTER[field]?.includes(x.name)).at(-1),first=into.items[0],lead=!after&&FIRST.test(field);
  if(s[into.start]==='{'){
   const text=name(field,json)+': '+flow(v,json);if(!first)return {from:into.start+1,to:into.start+1,text};
   // In a file such as formatted JSON, each field is on its own line.
   const tall=s.slice(into.start,first.key.start).includes('\n'),gap=tall?nl+s.slice(start(first.key.start),first.key.start):' ';
   if(lead)return {from:first.key.start,to:first.key.start,text:text+','+gap};
   const at=(after||into.items.at(-1)).value.end;return {from:at,to:at,text:','+gap+text};
  }
  if(!first)return null;
  const indent=column(first.key.start),own=!s.slice(start(first.key.start),first.key.start).trim(),list=block(field,v);
  if(lead&&own){const at=start(first.key.start);return {from:at,to:at,text:list.map(l=>' '.repeat(indent)+l+nl).join('')}}
  const at=eol((lead?first:after||into.items.at(-1)).value.end);return {from:at,to:at,text:lines(list,indent)};
 }
 // The edits in file order, and the part of the first one to select: a placeholder, or the new value.
 function plan({d,steps}){
  const edits=steps.map(x=>edit(d,x));if(!edits.length||edits.some(x=>!x))return null;
  edits.sort((a,b)=>a.from-b.from);
  const e=edits[0],m=/<[^<>/:]{3,}>/.exec(e.text)||/(?<=: ?["']?)[^\s"'{][^"',}\n]*(?=["']?[},\s]*$)/.exec(e.text),skip=/^\s*/.exec(e.text)[0].length;
  return {edits,select:m?[e.from+m.index,e.from+m.index+m[0].length]:[e.from+skip,e.from+e.text.trimEnd().length]};
 }
 const apply=(source,edits)=>edits.reduceRight((s,e)=>s.slice(0,e.from)+e.text+s.slice(e.to),source);
 // What the file looks like around one edit: the line before, the new lines, and the line after. Each part says whether it's new.
 function preview(source,e,shift=0){
  const from=source.lastIndexOf('\n',e.from-1)+1,lead=e.text[0]==='\n',before=lead?from:e.from===from&&from?source.lastIndexOf('\n',from-2)+1:from;
  let stop=source.indexOf('\n',e.to);if(stop<0)stop=source.length;if(lead){const n=source.indexOf('\n',stop+1);stop=n<0?source.length:n}
  const parts=[[source.slice(before,e.from),false],[e.text,true],[source.slice(e.to,stop),false]],out=[[]];
  for(const [text,isNew] of parts)text.split('\n').forEach((t,i)=>{if(i)out.push([]);if(t)out.at(-1).push([t,isNew])});
  let line=1+shift;for(let p=source.indexOf('\n');p>=0&&p<before;p=source.indexOf('\n',p+1))line++;
  const rows=out.map((parts,i)=>({line:line+i,parts,isNew:parts.some(p=>p[1]&&p[0].trim())})).filter(r=>r.parts.length),pad=Math.min(...rows.map(r=>/^ */.exec(r.parts.map(p=>p[0]).join(''))[0].length));
  for(const r of rows){let cut=pad;r.parts=r.parts.map(([t,n])=>{const k=Math.min(cut,t.length);cut-=k;return [t.slice(k),n]}).filter(p=>p[0])}
  return rows;
 }

 // ---------- Values to start from ----------
 const FIELD={title:'<Name of the API>',version:'1.0.0',info:{title:'<Name of the API>',version:'1.0.0'},paths:{},description:'<What this is for>',url:'https://example.com',responses:{200:{description:'<What a successful call returns>'}},content:{'application/json':{schema:{type:'object'}}},scopes:{},propertyName:'<Name of the property that tells the schemas apart>',default:'<Default value>',
  scheme:'bearer',schema:{type:'string'},items:{type:'string'},type:'string',authorizationUrl:'https://example.com/oauth/authorize',tokenUrl:'https://example.com/oauth/token',deviceAuthorizationUrl:'https://example.com/oauth/device',openIdConnectUrl:'https://example.com/.well-known/openid-configuration',flows:{clientCredentials:{tokenUrl:'https://example.com/oauth/token',scopes:{}}}};
 const NAMED={Tag:'<Name of the tag>',Parameter:'<Name of the parameter>',License:'<Name of the license>','Security Scheme':'<Name of the header, query parameter, or cookie>'};
 // A value for a required field, or undefined when only the writer can choose the shape.
 const start=(type,field)=>field==='name'?NAMED[type]||'<Name>':field==='in'?(type==='Security Scheme'?'header':'query'):field==='type'&&type==='Security Scheme'?undefined:FIELD[field];
 // An example that fits a schema. Text is a placeholder, unless the schema names a value.
 function sample(d,schema,resolve,depth=0,label='value'){
  const Y=yaml(),n=resolve(schema),val=k=>{const v=Y.get(n,k);return v?.type==='scalar'&&v.style!=='alias'?v:null},raw=v=>{const t=d.text(v),k=d.kind(v);return k==='integer'||k==='number'?Number(t):k==='boolean'?t.toLowerCase()==='true':k==='null'?undefined:t};
  if(!n||n.type!=='map')return undefined;
  for(const v of [val('example'),val('const'),val('default'),Y.get(n,'examples')?.items?.[0],Y.get(n,'enum')?.items?.[0]])if(v?.type==='scalar'&&v.style!=='alias')return raw(v);
  const t=Y.get(n,'type'),type=t?.type==='seq'?d.text(t.items[0]||{type:'scalar',style:'empty'}):t?d.text(t):Y.get(n,'properties')?'object':'';
  if(type==='object'||Y.get(n,'allOf')){
   if(depth>2)return {};const out={};
   for(const p of [n,...(Y.get(n,'allOf')?.items||[]).map(resolve)])for(const x of Y.get(p,'properties')?.items||[]){if(Object.keys(out).length>=12)break;const v=sample(d,x.value,resolve,depth+1,x.name);if(v!==undefined)out[x.name]=v}
   return out;
  }
  if(type==='array'){const v=depth>2?undefined:sample(d,Y.get(n,'items'),resolve,depth+1,label);return v===undefined?[]:[v]}
  if(type==='integer'||type==='number'){const m=val('minimum');return m?Number(d.text(m)):1}
  if(type==='boolean')return true;if(type!=='string')return undefined;
  const f=val('format')&&d.text(val('format'));
  return f==='date'?'2026-01-31':f==='date-time'?'2026-01-31T09:30:00Z':f==='uuid'?'123e4567-e89b-12d3-a456-426614174000':f==='email'?'user@example.com':f==='uri'||f==='url'?'https://example.com':'<'+(label.replace(/[<>/:]/g,' ')+' value')+'>';
 }
 return {placeholder,find,plan,apply,preview,start,sample};
})();
if(typeof module!=='undefined')module.exports=OpenApiAdd;
