'use strict';
const OrganizationProfiles=(()=>{
 const version=1,defaultName='Approved software conventions';
 // ORG-011 checks the organization's own product names. It runs whenever a review has names, so it isn't a convention to turn on or off.
 const PRODUCT_RULE='ORG-011',textOK=t=>typeof t==='string'&&!!t.trim()&&t.trim().length<=120&&!/[\x00-\x1f\x7f]/.test(t);
 // Each entry has the correct name and, optionally, the forms to avoid. A form can lead to only one name.
 function products(value){
  const fail=text=>{throw Error(text)};
  if(!Array.isArray(value)||value.some(p=>!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).some(k=>k!=='name'&&k!=='avoid')||p.avoid!==undefined&&!Array.isArray(p.avoid)))fail('Invalid product names. Give each product a name and, optionally, a list of forms to avoid.');
  if(value.length>100)fail('Keep at most 100 product names.');
  const list=value.map(p=>{
   const forms=p.avoid||[];
   if(![p.name,...forms].every(textOK)||p.name.trim().length<2||forms.some(t=>t.trim().length<2))fail('Use 2 to 120 characters on one line for each product name and each form to avoid.');
   if(forms.length>20)fail('Keep at most 20 forms to avoid for each product name.');
   const name=p.name.trim(),seen=new Set([name.toLowerCase()]);
   // Every other capitalization of the name is already checked, so it isn't kept as a form.
   return {name,avoid:forms.map(t=>t.trim()).filter(t=>!seen.has(t.toLowerCase())&&seen.add(t.toLowerCase()))};
  }),owner=new Map();
  for(const p of list){const k=p.name.toLowerCase();if(owner.has(k))fail('“'+p.name+'” is listed more than once.');owner.set(k,p.name)}
  for(const p of list)for(const t of p.avoid){const k=t.toLowerCase();if(owner.has(k))fail('“'+t+'” can’t be a form to avoid for “'+p.name+'”, because it’s already used for “'+owner.get(k)+'”.');owner.set(k,p.name)}
  return list;
 }
 // Joins the names for this session with those in the team profile. When they disagree, the first list wins.
 function joinProducts(first=[],second=[]){
  const list=products(first),taken=new Set(list.flatMap(p=>[p.name,...p.avoid]).map(t=>t.toLowerCase()));
  for(const p of products(second)){
   const same=list.find(x=>x.name===p.name);if(!same&&taken.has(p.name.toLowerCase()))continue;
   taken.add(p.name.toLowerCase());const avoid=p.avoid.filter(t=>!taken.has(t.toLowerCase()));avoid.forEach(t=>taken.add(t.toLowerCase()));
   same?same.avoid.push(...avoid):list.push({name:p.name,avoid});
  }
  return list;
 }
 function validate(value,db){
  const fail=()=>{throw Error('Invalid organization profile. Use version 1, a name, enabledRules, protectedTerms, and, optionally, productTerms only.')};
  if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).filter(k=>k!=='productTerms').sort().join(',')!=='enabledRules,name,protectedTerms,version'||value.version!==version)fail();
  if(typeof value.name!=='string'||!value.name.trim()||value.name.length>80||/[\x00-\x1f\x7f]/.test(value.name))fail();
  if(!Array.isArray(value.enabledRules)||value.enabledRules.length>10||value.enabledRules.some(id=>typeof id!=='string'||!/^ORG-\d{3}$/.test(id)||!Object.hasOwn(db.rules,id)||id===PRODUCT_RULE)||new Set(value.enabledRules).size!==value.enabledRules.length)fail();
  if(!Array.isArray(value.protectedTerms)||value.protectedTerms.length>100||value.protectedTerms.some(t=>typeof t!=='string'||!t.trim()||t.length>120||/[\x00-\x1f\x7f]/.test(t)))fail();
  const profile={version,name:value.name.trim(),enabledRules:[...value.enabledRules].sort(),protectedTerms:[...new Set(value.protectedTerms.map(t=>t.trim()))]};
  // A profile without product names keeps the four original properties, so earlier versions can still open it.
  const own=value.productTerms===undefined?[]:products(value.productTerms);if(own.length)profile.productTerms=own;
  if(new TextEncoder().encode(JSON.stringify(profile,null,2)).length>32768)throw Error('Keep the exported profile within 32 KiB.');
  return profile;
 }
 function defaults(db){return validate({version,name:defaultName,enabledRules:Object.keys(db.rules).filter(id=>id.startsWith('ORG-')&&id!==PRODUCT_RULE),protectedTerms:[]},db)}
 function parse(text,db){if(typeof text!=='string'||new TextEncoder().encode(text).length>32768)throw Error('Choose a profile JSON file no larger than 32 KiB.');let value;try{value=JSON.parse(text)}catch{throw Error('The profile file isn’t valid JSON. Export the profile again, or fix the file in a text editor.')}return validate(value,db)}
 // ---------- Several style guides in one review ----------
 // Microsoft rules and team conventions run together in one pass, and Google rules in another. The passes are then joined.
 // Team conventions win over every guide. Between guides, the preferred one wins, so a fix never leads to a finding that asks to undo it.
 // OpenAPI checks only API files. Its rules are about missing documentation, so they never disagree with a guide about wording.
 const GUIDES=['Microsoft','Google','OpenAPI'],WORDING=['Microsoft','Google'];
 const literalChange=f=>{const after=(typeof literalSuggestion==='function'?literalSuggestion:require('./changes').literalSuggestion)(f);return after===f.before?null:after};
 const overlaps=(a,b)=>a.line===b.line&&a.column<b.column+b.before.length&&b.column<a.column+a.before.length;
 const applied=(f,after)=>f.context.slice(0,f.column-1)+after+f.context.slice(f.column-1+f.before.length);
 function join(base,google,db,preferred,check){
  const rank=f=>f.authority==='Team'?0:f.authority===preferred?1:2,rows=new Map([...base.execution,...google.execution].map(x=>[x.id,x])),seen=new Map();
  const drop=f=>{const row=rows.get(f.id);if(row&&--row.count===0){row.status='Not applicable';row.reason='Preferred guide differs'}};
  const differs=(a,b)=>[[a,b],[b,a]].some(([x,y])=>(db.rules[x]?.related||[]).some(r=>r?.id===y&&r.relation==='differs'));
  // A weaker finding is left out when a stronger source would flag its replacement, or has a rule that says otherwise.
  const contradicted=(f,strong)=>{
   const after=literalChange(f);
   if(after===null)return strong.checks.some(id=>rank({authority:id.startsWith('ORG')?'Team':id.startsWith('GDSG-')?'Google':'Microsoft'})<rank(f)&&differs(f.id,id));
   const key=[f.id,f.before,after].join('\u0001');if(seen.has(key))return seen.get(key);
   const part={line:1,column:f.column,before:after||' '},hits=text=>check(strong===google,text).filter(x=>rank(x)<rank(f));
   const old={...f,line:1},bad=hits(applied(f,after)).some(x=>overlaps(x,part))&&!hits(f.context).some(x=>overlaps(x,old));
   seen.set(key,bad);return bad;
  };
  const keep=(list,strong)=>list.filter(f=>{if(rank(f)===0||!contradicted(f,strong))return true;drop(f);return false});
  let mine=keep(base.findings,google),theirs=keep(google.findings,base);
  // Findings that mark the same words, or ask for the same result, become one finding that names every source.
  const same=(a,b)=>{const x=literalChange(a),y=literalChange(b);return a.column===b.column&&a.before===b.before||x!==null&&y!==null&&applied(a,x)===applied(b,y)};
  theirs=theirs.filter(g=>{
   const at=mine.findIndex(b=>overlaps(b,g)&&same(b,g));if(at<0)return true;
   const b=mine[at],literal=literalChange(b)===null&&literalChange(g)!==null,[win,lose]=b.authority==='Team'||rank(b)<rank(g)&&!literal||literalChange(g)===null&&literalChange(b)!==null?[b,g]:[g,b];
   mine[at]={...win,also:[...(win.also||[]),{id:lose.id,authority:lose.authority}]};return false;
  });
  base.findings=[...mine,...theirs].sort((a,b)=>a.line-b.line||a.column-b.column);
  base.execution=[...base.execution,...google.execution];base.checks=[...base.checks,...google.checks];base.inactive=[...base.inactive,...google.inactive];
  return base;
 }
 function run(input,db,options={}){
  const {guides,documentType,...rest}=options,apiFile=rest.documentInfo?.format==='OpenAPI';
  if(guides!==undefined&&(!Array.isArray(guides)||!guides.length||guides.some(g=>!GUIDES.includes(g))))throw Error('Choose at least one style guide: Microsoft, Google, or OpenAPI.');
  const openapi=!!guides?.includes('OpenAPI');
  if(!apiFile){
   const report=guides===undefined?runMicrosoft(input,db,rest):runWording(input,db,options);
   if(openapi)for(const id of Object.keys(db.rules).filter(id=>id.startsWith('OAS-'))){report.execution.push({id,status:'Not applicable',reason:'Not an OpenAPI file',count:0});report.inactive.push(id)}
   return report;
  }
  // Each title, summary, and description is reviewed on its own, as Markdown.
  const api=typeof OpenApi==='object'?OpenApi:require('./openapi'),text={...options,documentInfo:null,layout:{}};
  const own=rest.organizationProfile&&rest.team!==false?validate(rest.organizationProfile,db):null;
  const names=[...(rest.protectedTerms||[]),...(own?.protectedTerms||[]),...joinProducts(rest.productTerms,own?.productTerms||[]).map(p=>p.name)];
  return api.review(input,db,{checks:openapi,google:!!guides?.includes('Google'),names,key:JSON.stringify(text),prose:t=>guides===undefined?runMicrosoft(t,db,{...rest,documentInfo:null,layout:{}}):runWording(t,db,text)});
 }
 function runWording(input,db,options){
  const {guides,preferred,documentType,...rest}=options;
  const all=GUIDES.filter(g=>guides.includes(g)),on=WORDING.filter(g=>guides.includes(g)),team=rest.team!==false,first=on.includes(preferred)?preferred:on[0],microsoft=on.includes('Microsoft');
  const engine=typeof review==='function'?review:require('./engine'),own=rest.organizationProfile;
  const base=runMicrosoft(input,db,rest),{organizationProfile,...plain}=rest;
  const terms=[...(rest.protectedTerms||[]),...(team&&own?validate(own,db).protectedTerms:[])],names=joinProducts(rest.productTerms,team&&own?validate(own,db).productTerms:[]);
  if(!microsoft){
   // Team conventions stay, and Microsoft rules and their questions leave the report.
   const ours=id=>id.startsWith('ORG-')&&team||id===PRODUCT_RULE&&names.length>0;
   base.findings=base.findings.filter(f=>ours(f.id));base.execution=base.execution.filter(x=>ours(x.id));base.checks=base.checks.filter(ours);base.inactive=base.inactive.filter(ours);base.tableLines=[];
  }
  let report=base;
  if(on.includes('Google')){
   const google=engine(input,db,{...plain,protectedTerms:terms,productTerms:names,guide:'google'});
   const check=(googleRules,text)=>googleRules?engine(text,db,{...plain,documentInfo:null,layout:{},protectedTerms:terms,productTerms:names,guide:'google'}).findings:
    runMicrosoft(text,db,{...rest,documentInfo:null,layout:{}}).findings.filter(f=>microsoft||f.authority==='Team');
   report=join(base,google,db,first,check);
  }
  const conventions=team&&report.checks.some(id=>id.startsWith('ORG-'));
  if(all.length>1||!microsoft)report.profile=[...all,...(conventions?['Team']:[])].join(' + ');
  return Object.assign(report,{guides:all,preferredGuide:first||null,...(documentType?{documentType:documentType==='api'?'API Documentation':'User Documentation'}:{})});
 }
 function runMicrosoft(input,db,options={}){
  const {organizationProfile,...rest}=options;
  const config=organizationProfile===undefined?null:validate(organizationProfile,db);
  const enabled=rest.team!==false&&config;
  const engine=typeof review==='function'?review:require('./engine');
  const report=engine(input,db,{...rest,protectedTerms:[...(rest.protectedTerms||[]),...(enabled?config.protectedTerms:[])],productTerms:joinProducts(rest.productTerms,enabled?config.productTerms:[])});
  if(enabled){
   const excluded=id=>id.startsWith('ORG-')&&id!==PRODUCT_RULE&&!config.enabledRules.includes(id);
   report.findings=report.findings.filter(f=>!excluded(f.id));
   report.checks=report.checks.filter(id=>!excluded(id));report.inactive=report.execution.map(x=>x.id).filter(id=>!report.checks.includes(id));
   for(const row of report.execution)if(excluded(row.id)){row.status='Not applicable';row.reason='Organization profile excluded';row.count=0}
   report.organizationProfile={...config,applied:true};
  }else if(config)report.organizationProfile={...config,applied:false};
  return report;
 }
 return {validate,products,joinProducts,PRODUCT_RULE,defaults,parse,run,defaultName,GUIDES,WORDING};
})();
if(typeof module!=='undefined')module.exports=OrganizationProfiles;
