// The API files page: opens an OpenAPI file, lists its components, and checks each one against the version that it uses.
// It has its own document, findings, and undo steps, so a document on the Review page stays as it is.
const API_LINE=20,API_LIST=100,API_TREE=200;
let api=null,apiWording=true;
const apiBlank=()=>({source:'',name:'',start:'',report:null,parts:[],pick:'',mode:'edit',tab:'findings',ignored:new Set(),undo:[],active:null,filter:new Set(),showIgnored:false,limit:API_LIST,open:new Set(),all:new Set(),error:'',starts:[0],stale:false});

// ---------- Components ----------
const API_GROUPS={info:'API information',servers:'Servers',tags:'Tags',paths:'Paths',webhooks:'Webhooks',security:'Security requirements',externalDocs:'External documentation',
 schemas:'Schemas',responses:'Responses',parameters:'Parameters',examples:'Examples',requestBodies:'Request bodies',headers:'Headers',securitySchemes:'Security schemes',links:'Links',callbacks:'Callbacks',pathItems:'Path items',mediaTypes:'Media types',definitions:'Schemas',securityDefinitions:'Security schemes'};
// Each part of the file that a writer can choose: a group, a component in it, and an operation in a path.
function apiParts(d){
 const Y=SourceYaml,parts=[],add=(id,parent,label,from,to,extra={})=>{parts.push({id,parent,label,from,to,total:0,...extra});return id};
 const method=/^(?:get|put|post|delete|options|head|patch|trace|query)$/;
 const group=(name,x,parent='')=>{
  const id=add(name,parent,API_GROUPS[name]||'General settings',x.key.start,x.value.end),v=x.value;
  if(name==='paths'||name==='webhooks'||name==='pathItems')for(const p of v.type==='map'?v.items:[]){
   if(name==='paths'&&!p.name.startsWith('/'))continue;
   const path=add(name+'/'+p.name,id,p.name,p.key.start,p.value.end);
   for(const m of p.value.type==='map'?p.value.items:[]){if(method.test(m.name))add(path+'/'+m.name,path,m.name.toUpperCase(),m.key.start,m.value.end,{method:m.name});
    else if(m.name==='additionalOperations'&&m.value.type==='map')for(const o of m.value.items)add(path+'/+'+o.name,path,o.name,o.key.start,o.value.end,{method:'other'})}
  }else if(v.type==='seq')v.items.forEach((n,k)=>{const at=Y.get(n,name==='tags'?'name':'url'),first=n.type==='map'&&n.items[0]?n.items[0].key.name||n.items[0].name:'';add(name+'/'+k,id,(at?.type==='scalar'?d.text(at):'')||first||'Item '+(k+1),n.start,n.end)});
  else if(v.type==='map'&&!['info','externalDocs'].includes(name))for(const p of v.items)add(name+'/'+p.name,id,p.name,p.key.start,p.value.end);
 };
 const general=[];
 for(const x of d.root.items){
  if(x.name==='components'){for(const c of x.value.type==='map'?x.value.items:[])if(API_GROUPS[c.name])group(c.name,c)}
  else if(API_GROUPS[x.name])group(x.name,x);else general.push(x);
 }
 if(general.length)parts.unshift({id:'general',parent:'',label:'General settings',from:general[0].key.start,to:general[0].value.end,total:0,ranges:general.map(x=>[x.key.start,x.value.end])});
 return parts;
}
// Gives each finding to the smallest part that contains it, and counts it there and in the parts around it.
function apiPlace(){
 const byId=new Map(api.parts.map(p=>[p.id,p])),flat=api.parts.filter(p=>!p.ranges).sort((a,b)=>a.from-b.from||b.to-a.to);
 for(const p of api.parts)p.total=0;api.places=new Map();
 for(const f of api.report.findings){
  const at=(api.starts[f.line-1]||0)+f.column-1;let lo=0,hi=flat.length;while(lo<hi){const m=lo+hi>>1;if(flat[m].from<=at)lo=m+1;else hi=m}
  let p=flat[lo-1];while(p&&at>=Math.max(p.to,p.from+1))p=byId.get(p.parent);
  p??=byId.get('general');const chain=[];for(let x=p;x;x=byId.get(x.parent)){chain.push(x.id);if(!apiIgnored(f))x.total++}
  api.places.set(f,chain);
 }
}

// ---------- Open, review, and change ----------
function apiKeys(){const seen=new Map();api.keys=new Map(api.report.findings.map(f=>{const k=[f.id,f.location,f.before,f.change].join('\u0001'),n=(seen.get(k)||0)+1;seen.set(k,n);return [f,k+'\u0001'+n]}))}
const apiIgnored=f=>api.ignored.has(api.keys.get(f));
const apiLines=text=>{const out=[0];for(let i=text.indexOf('\n');i>=0;i=text.indexOf('\n',i+1))out.push(i+1);return out};
const apiGuides=()=>[...(apiWording?guidesOn.filter(g=>OrganizationProfiles.WORDING.includes(g)):[]),'OpenAPI'];
function apiReview(){
 api.error='';api.stale=false;api.report=null;api.parts=[];api.active=null;api.starts=apiLines(api.source);
 if(!api.source.trim())return;
 try{
  const team=apiWording&&conventionsOn();
  api.report=OrganizationProfiles.run(api.source,db,{organizationProfile:team?organizationActive():undefined,documentInfo:{format:'OpenAPI'},audience:$('audience').value||'technical',team,guides:apiGuides(),preferred:preferredGuide(),documentType:'api',provider:$('vendor').value,history:$('historyMode').checked,
   protectedTerms:conventionsOn()?sessionTerms:[...sessionTerms,...organizationDraft.protectedTerms],
   productTerms:!apiWording?[]:conventionsOn()?sessionProducts:allProducts()});
  api.parts=apiParts(OpenApi.open(api.source));api.settings=apiSettings();apiKeys();apiPlace();
  if(api.pick&&!api.parts.some(p=>p.id===api.pick))api.pick='';
 }catch(e){api.error=e.message}
}
const apiSettings=()=>JSON.stringify([writerSettings(),apiWording]);
function apiLoad(text,name=''){
 const mode=api.mode;api={...apiBlank(),source:text,start:text,name,mode:text?'review':'edit'};
 apiReview();if(api.error||!text)api.mode='edit';if(!text&&mode==='review')api.mode='edit';
 $('apiSource').value=text;apiShow();$('apiCode').scrollTop=0;
}
const apiKeep=()=>api.source===api.start||!api.source.trim()||confirm('Replace the API file on this page? Its changes are cleared. Export the file first if you need them.');
function apiOpen(text,name=''){if(!apiKeep())return false;apiLoad(text,name);return true}
async function apiRead(file){
 if(!file)return;api.error='';
 try{
  if(file.size>33554432)throw Error('Choose a file smaller than 32 MiB.');
  if(!OpenApi.fileName(file.name))throw Error('Choose a .yaml, .yml, or .json file.');
  const doc=await importFile(file.name,await file.arrayBuffer(),{});apiOpen(doc.text,file.name);
 }catch(e){api.error=e.message;apiMessage()}
}
function apiSetSource(text){api.source=text;$('apiSource').value=text;apiReview();if(api.error)api.mode='edit';apiShow()}
function apiAccept(f){
 try{const {start,end}=findingRange(api.source,f),after=literalSuggestion(f),next=applyChange(api.source,planChange(api.source,start,end,after,api.report,{}));
  api.undo.push({source:api.source});const top=$('apiCode').scrollTop;apiSetSource(next);$('apiCode').scrollTop=top;apiCode();
 }catch(e){api.error=e.message;apiMessage()}
}
// What must stay the same when only the words of a description change: names, order, and every other value.
function apiShape(text){const d=OpenApi.open(text),words=new Set(),out=[];OpenApi.walk(d,{text:x=>words.add(x.node)});
 const go=n=>{if(n.type==='map')for(const x of n.items){out.push('{'+x.name);go(x.value)}else if(n.type==='seq')for(const x of n.items){out.push('[');go(x)}else out.push(words.has(n)?'text':d.text(n))};go(d.root);return out.join('\u0001')}
const apiQuick=list=>list.filter(f=>!apiIgnored(f)&&literalSuggestion(f)!==f.before);
// Applies every suggested replacement in the list as one step. Overlapping, protected, and unsafe changes are left out.
function apiAcceptAll(){
 const loose=Object.create(api.report,{openapi:{value:null}}),plans=[];let last=-1,left=0;
 for(const f of apiQuick(apiRows)){try{const {start,end}=findingRange(api.source,f);if(start<last)throw Error();plans.push(planChange(api.source,start,end,literalSuggestion(f),loose,{}));last=end}catch{left++}}
 const join=list=>{let out='',at=0;for(const p of list){out+=api.source.slice(at,p.start)+p.after;at=p.end}return out+api.source.slice(at)},before=apiShape(api.source),same=text=>{try{return apiShape(text)===before}catch{return false}};
 let use=plans;if(!same(join(use))){use=plans.filter(p=>same(join([p])));left+=plans.length-use.length;if(!same(join(use)))use=[]}
 if(use.length){api.undo.push({source:api.source});apiSetSource(join(use))}
 $('apiState').textContent=use.length+(use.length===1?' change':' changes')+' accepted.'+(left?' '+left+(left===1?' was':' were')+' left out, because the change isn’t safe to make automatically.':'')+(use.length?' To take the set back, click Undo.':'');
}
function apiIgnore(list){api.undo.push({ignored:new Set(api.ignored)});for(const f of list)api.ignored.add(api.keys.get(f));api.active=null;apiPlace();apiShow()}
function apiUndo(){const u=api.undo.pop();if(!u)return;if(u.ignored){api.ignored=u.ignored;apiPlace();apiShow()}else{
 // Text that was typed after an addition goes too, so the writer decides.
 if(u.after!==undefined&&api.source!==u.after&&!confirm('Undo also removes the text that you typed after adding the field. Continue?')){api.undo.push(u);return}
 apiSetSource(u.source)}}
// Opens the editor at the finding, because only the writer knows the missing text.
function apiEditHere(f){
 const at=api.starts[f.line-1]+f.column-1;apiMode('edit');apiPane('file');
 const box=$('apiSource');box.focus?.();box.setSelectionRange?.(at,at+f.before.length);box.scrollTop=Math.max(0,(f.line-5)*API_LINE);
 $('apiState').textContent='Line '+f.line+': '+f.change;
}
// What to add for a finding about something missing. It's worked out once for each open finding.
const apiAdditions=new WeakMap();
function apiAddition(f){if(!f.add)return null;if(!apiAdditions.has(f))apiAdditions.set(f,OpenApi.addition(f));return apiAdditions.get(f)}
// The title of a finding says what's wrong when a field is missing.
function apiTitle(f){const x=f.add?.steps;return x&&!x[0].item&&/^(?:Add|Fill in) “/.test(f.change)?(f.change.startsWith('Add')?'Missing ':'Placeholder in ')+x[0].field+(x.length>1?'s':''):db.rules[f.id].title}
const apiFills=p=>p.edits.every(e=>e.to>e.from);
function apiAddLabel(f,p){const {steps}=f.add,x=steps[0];return steps.length>1?(apiFills(p)?'Fill in ':'Add ')+steps.length+' fields':(apiFills(p)?'Fill in ':x.item?'Add to ':'Add ')+x.field}
// The new lines as they'll look in the file, with their line numbers and the lines around them.
function apiAddHtml(f,p){
 const blocks=[];let shift=0;
 for(const e of p.edits.slice(0,3)){const rows=OpenApiAdd.preview(f.add.d.source,e,shift),cut=rows.length>16;shift+=e.text.split('\n').length-1;
  blocks.push((cut?rows.slice(0,15):rows).map(r=>'<div class="api-add-line'+(r.isNew?' is-new':'')+'"><span class=api-add-number>'+r.line+'</span><span class=api-add-sign aria-hidden=true>'+(r.isNew?'+':'')+'</span><code>'+r.parts.map(([t,n])=>{const text=t.length>160?t.slice(0,160)+'…':t;return n?'<ins>'+esc(text)+'</ins>':esc(text)}).join('')+'</code></div>').join('')+(cut?'<div class="api-add-line"><span class=api-add-number></span><span class=api-add-sign></span><code>…</code></div>':''))}
 const first=OpenApiAdd.preview(f.add.d.source,p.edits[0]).find(r=>r.isNew)?.line,left=p.edits.length-3,r=db.rules[f.id],text=/^OAS-RULE-00(?:0[1-69]|1[136])$/.test(f.id)&&r.tests.accept.split('\n').map(l=>l.trim()).find(l=>l.startsWith(f.add.steps[0].field+':'));
 return '<p class=api-add-title>'+(apiFills(p)?'Replace the highlighted text on line ':'Add this on line ')+first+'</p><div class=api-add role=group aria-label="'+(apiFills(p)?'Text to replace':'Lines to add')+'">'+blocks.join('<div class=api-add-gap></div>')+'</div>'+(left>0?'<p class=muted>And '+left+' more in the same way.</p>':'')+
  (text?'<p class=api-add-example><b>For example</b> <code>'+esc(text)+'</code></p>':'');
}
// Adds the lines and selects the placeholder in the editor, so that the writer types over it.
function apiAdd(f){
 const p=apiAddition(f);if(!p||api.stale||f.add.d.source!==api.source)return;
 if(p.next!==api.source){api.undo.push({source:api.source,after:p.next});api.source=p.next;$('apiSource').value=p.next;apiReview()}
 apiMode('edit');apiPane('file');
 const box=$('apiSource'),[a,b]=p.select,line=api.source.slice(0,a).split('\n').length,typed=OpenApiAdd.placeholder(api.source.slice(a,b));
 box.focus?.();box.setSelectionRange?.(a,b);box.scrollTop=Math.max(0,(line-5)*API_LINE);box.scrollLeft=0;
 $('apiState').textContent='Line '+line+': '+(typed?'Type your text over the selected placeholder':'Check the selected value')+', and then click Review file.';
}
function apiMode(mode){
 if(mode==='review'&&api.stale)apiReview();if(mode==='review'&&(api.error||!api.report))mode='edit';
 api.mode=mode;apiShow();
}
function apiPane(name){$('viewApi').dataset.tab=name;for(const [id,pane] of [['apiTabParts','parts'],['apiTabFile','file'],['apiTabFindings','findings']])$(id).setAttribute?.('aria-selected',String(pane===name));if(name==='file')apiCode()}

// ---------- Show ----------
const apiName=()=>api.name||(api.source?'Pasted API file':'No file open');
const apiExtension=()=>/\.(ya?ml|json)$/i.exec(api.name)?.[1].toLowerCase()||(/^\s*\{/.test(api.source)?'json':'yaml');
function apiMessage(){$('apiError').textContent=api.error;$('apiError').hidden=!api.error}
function apiShow(){
 const r=api.report,edit=api.mode==='edit';
 $('apiName').textContent=apiName();$('apiVersion').textContent=r?'OpenAPI '+r.openapi.version:'';$('apiVersion').hidden=!r;
 $('apiModeReview').setAttribute?.('aria-pressed',String(!edit));$('apiModeEdit').setAttribute?.('aria-pressed',String(edit));$('apiModeReview').disabled=!api.source.trim();
 $('apiSource').hidden=!edit;$('apiCode').hidden=edit;$('apiRun').disabled=!api.source.trim();$('apiUndo').disabled=!api.undo.length;
 for(const id of ['apiExportFile','apiExportCsv','apiExportJson'])$(id).disabled=id==='apiExportFile'?!api.source.trim():!r||api.stale;
 $('apiWording').checked=apiWording;$('apiGuides').textContent=apiWording?guidesOn.filter(g=>g!=='OpenAPI').join(' + ')+(conventionsOn()?' + Team':''):'Off';
 const lines=api.source?api.starts.length:0;$('apiStats').textContent=lines?lines.toLocaleString('en-US')+(lines===1?' line':' lines')+(r?' · '+api.parts.filter(p=>p.method).length+' operations':''):'';
 $('apiState').textContent=api.stale?'The text or the settings changed. Click Review file to check it again.':r?.openapi.otherFiles?r.openapi.otherFiles+(r.openapi.otherFiles===1?' reference leads to another file, which wasn’t':' references lead to other files, which weren’t')+' opened.':'';
 apiMessage();apiTree();apiFindings();apiCode();
}
const apiCount=n=>n?'<span class=api-count>'+n.toLocaleString('en-US')+'</span>':'';
function apiTree(){
 const query=$('apiFind').value.trim().toLowerCase(),kids=new Map();for(const p of api.parts){if(!kids.has(p.parent))kids.set(p.parent,[]);kids.get(p.parent).push(p)}
 if(!api.report){$('apiParts').innerHTML='<p class=muted>The components of the file appear here after the review.</p>';return}
 const hit=p=>!query||p.label.toLowerCase().includes(query)||(kids.get(p.id)||[]).some(hit);
 const item=p=>'<button class="api-part'+(p.method?' is-method':'')+'" data-part="'+esc(p.id)+'"'+(api.pick===p.id?' aria-current=true':'')+' title="'+esc(p.label)+'"><span>'+(p.method?'<b class="api-method m-'+p.method+'">'+esc(p.label)+'</b>':esc(p.label))+'</span>'+apiCount(p.total)+'</button>';
 const branch=p=>'<li>'+item(p)+((kids.get(p.id)||[]).length?'<ul>'+kids.get(p.id).map(k=>'<li>'+item(k)+'</li>').join('')+'</ul>':'')+'</li>';
 let html='<button class="api-part is-all" data-part=""'+(api.pick?'':' aria-current=true')+'><span>All components</span>'+apiCount(api.report.findings.filter(f=>!apiIgnored(f)).length)+'</button>',found=false;
 for(const g of kids.get('')||[]){
  const all=kids.get(g.id)||[],list=query&&!g.label.toLowerCase().includes(query)?all.filter(hit):all;if(query&&!list.length&&!hit(g))continue;found=true;
  if(!all.length){html+='<div class=api-group>'+item(g)+'</div>';continue}
  const open=!!query||api.open.has(g.id),cap=api.all.has(g.id)?list.length:API_TREE;
  html+='<div class=api-group><div class=api-group-head><button class=api-fold data-fold="'+esc(g.id)+'" aria-expanded='+open+' aria-label="'+esc(g.label)+', '+all.length+(all.length===1?' item':' items')+'">'+(open?'▾':'▸')+'</button>'+item(g)+'</div>'+
   (open?'<ul>'+list.slice(0,cap).map(branch).join('')+'</ul>'+(list.length>cap?'<button class=link-button data-more="'+esc(g.id)+'">Show all '+list.length.toLocaleString('en-US')+'</button>':''):'')+'</div>';
 }
 $('apiParts').innerHTML=html+(query&&!found?'<p class=muted>No component has this name.</p>':'');
}
const apiFilters=[['sev',f=>f.severity],['src',f=>sourceOf(f)]];
const apiInPart=f=>!api.pick||api.places.get(f)?.includes(api.pick);
function apiMatch(f,skip=''){return apiFilters.every(([g,value])=>{if(g===skip)return true;const on=[...api.filter].filter(k=>k.startsWith(g+':'));return !on.length||on.includes(g+':'+value(f))})}
function apiVisible(){
 const q=$('apiSearch').value.trim().toLowerCase();
 return api.report?api.report.findings.filter(f=>apiInPart(f)&&(api.showIgnored||!apiIgnored(f))&&apiMatch(f)&&(!q||[db.rules[f.id].title,f.id,f.location,f.before,f.change].some(v=>String(v||'').toLowerCase().includes(q)))):[];
}
function apiRow(f,i){
 const r=db.rules[f.id],literal=literalSuggestion(f),quick=literal===f.before?null:literal,active=api.active===f,ignored=apiIgnored(f),add=active&&quick===null?apiAddition(f):null,k=f.column-1,near=Math.max(0,k-60),held=api.stale?' disabled title="Review the file again first."':'';
 return '<article class="finding '+sevClass(f.severity)+(active?' is-active':'')+(ignored?' is-ignored':'')+'" data-row="'+i+'">'+
  '<div class=finding-line><span class="dot '+sevClass(f.severity)+'" role=img aria-label="'+esc(f.severity)+'" title="'+esc(f.severity)+'"></span><button class=finding-summary data-row="'+i+'" aria-expanded="'+active+'">'+(quick===null?esc(apiTitle(f)):swapHtml(f,quick))+'</button><button class=loc data-line="'+i+'" title="Show line '+f.line+' in the file">Ln '+f.line+'</button></div>'+
  '<div class=finding-sub>'+sourceTag(sourceOf(f))+esc(f.location||r.title)+(ignored?' · Ignored':'')+'</div>'+
  (active?'<div class=finding-detail>'+(add?'':'<div class=context>'+(near?'…':'')+esc(f.context.slice(near,k))+'<mark>'+esc(f.before)+'</mark>'+esc(f.context.slice(k+f.before.length,k+f.before.length+120))+'</div>')+(quick===null?'<p class=suggest><b>'+(f.authority==='OpenAPI'?'What to do':'Suggestion')+'</b> '+esc(f.change)+'</p>':'')+(add?apiAddHtml(f,add)+'<details><summary>Why this matters</summary><p>'+esc(f.why)+'</p></details>':'<p>'+esc(f.why)+'</p>')+
   '<p class=meta>'+esc(r.title)+' · <button class=link-button data-rule="'+esc(f.id)+'" title="Open this rule in the rule library">'+esc(f.id)+'</button> · <a target="_blank" rel="noopener noreferrer" href="'+esc(f.reference)+'">'+(f.authority==='OpenAPI'?'Specification':'Guidance')+' ↗</a>'+(r.advice?' · Advice, not a requirement':'')+'</p>'+
   '<details><summary>Exceptions</summary><p>'+esc(r.exception||'Confirm the intended meaning.')+'</p></details>'+
   '<div class=actions>'+(ignored?'<button data-restore="'+i+'">Restore</button>':(quick!==null?'<button class=primary data-accept="'+i+'"'+held+'>Accept</button><button data-edit="'+i+'"'+held+'>Edit here</button>':add?'<button class=primary data-add="'+i+'"'+held+'>'+esc(apiAddLabel(f,add))+'</button><button data-edit="'+i+'"'+held+'>Edit here</button>':'<button class=primary data-edit="'+i+'"'+held+'>Edit here</button>')+'<button class=quiet data-ignore="'+i+'"'+held+'>Ignore</button><button class=quiet data-ignorerule="'+i+'"'+held+'>Ignore all of this rule</button>')+'</div></div>':'')+'</article>';
}
let apiRows=[];
function apiFindings(){
 const r=api.report,checks=api.tab==='checks';$('apiFindingsTab').setAttribute?.('aria-selected',String(!checks));$('apiChecksTab').setAttribute?.('aria-selected',String(checks));
 $('apiFilterBox').hidden=checks||!r;
 if(!r){$('apiCards').innerHTML='<div class=api-start><h3>'+(api.source.trim()?'This file hasn’t been reviewed':'Review an API file')+'</h3><p>'+(api.error?'Fix the problem in the file, and then click <b>Review file</b>.':api.source.trim()?'Click <b>Review file</b> to check it.':'Open an OpenAPI file, version 2.0, 3.0, 3.1, or 3.2, or paste its text. Every component is checked against the rules of the version that the file uses.')+'</p></div>';return}
 if(checks){$('apiCards').innerHTML=apiChecks();return}
 apiRows=apiVisible();const inPart=r.findings.filter(f=>apiInPart(f)&&(api.showIgnored||!apiIgnored(f))),part=api.parts.find(p=>p.id===api.pick),parent=part?.method&&api.parts.find(p=>p.id===part.parent);
 $('apiHeading').textContent=apiRows.length.toLocaleString('en-US')+(apiRows.length===1?' finding':' findings')+(part?' in '+part.label+(parent?' '+parent.label:''):'');
 const quick=apiQuick(apiRows).length;$('apiAcceptAll').hidden=quick<2||api.stale;$('apiAcceptAll').textContent='Accept '+quick;
 const chip=(g,name)=>{const n=inPart.filter(f=>apiMatch(f,g)&&(g==='sev'?f.severity:sourceOf(f))===name).length,key=g+':'+name,on=api.filter.has(key);return n||on?'<button class=chip-filter data-chip="'+key+'" aria-pressed='+on+'>'+(g==='sev'?'<span class="dot '+sevClass(name)+'" aria-hidden=true></span>':'')+name+' <b>'+n.toLocaleString('en-US')+'</b></button>':''};
 $('apiChips').innerHTML=['Major','Minor','Suggestion'].map(s=>chip('sev',s)).join('')+(new Set(r.findings.map(sourceOf)).size>1?['OpenAPI','Microsoft','Google','Team'].map(s=>chip('src',s)).join(''):'')+(api.ignored.size?'<button class=chip-filter data-chip=ignored aria-pressed='+api.showIgnored+'>Show ignored</button>':'');
 $('apiCards').innerHTML=apiRows.slice(0,api.limit).map(apiRow).join('')+(apiRows.length>api.limit?'<p><button data-limit=1>Show '+Math.min(API_LIST,apiRows.length-api.limit)+' more</button> <span class=muted>'+(apiRows.length-api.limit).toLocaleString('en-US')+' left</span></p>':'')+
  (apiRows.length?'':'<div class=api-start><h3>No findings</h3><p>'+(inPart.length?'No finding matches the filters.':part?'The checks found no problems in this part.':'The checks found no problems. To see each check, select <b>Checks</b>.')+'</p></div>');
}
// Every check with its result for this file, and the objects that were checked.
function apiChecks(){
 const r=api.report,v=apiFeature(),rows=r.execution.filter(x=>OpenApi.owns(x.id)||db.rules[x.id].api).map(x=>({...x,rule:db.rules[x.id]})),mine=x=>x.rule.versions.includes(v);
 const groups=[['Problems found',rows.filter(x=>x.count),'is-found'],['Passed',rows.filter(x=>!x.count&&mine(x)&&x.status==='Passed'),'is-passed'],['Nothing to check in this file',rows.filter(x=>!x.count&&mine(x)&&x.status!=='Passed'),''],['Not part of version '+v,rows.filter(x=>!x.count&&!mine(x)),'']];
 const objects=Object.entries(r.openapi.objects).filter(([k])=>k!=='Root').sort((a,b)=>b[1]-a[1]);
 return '<div class=api-checks><p>This file uses OpenAPI '+esc(r.openapi.version)+', so it’s checked against the rules of <b>version '+v+'</b> (release '+OpenApiSpec.versions[v]+'). '+(r.guides?.includes('Google')?'It’s also checked against Google’s rules for API reference text.':'To add Google’s rules for API reference text, select <b>Google</b> in <a href="#settings">Settings</a>'+(apiWording?'.':', and turn on <b>Check the writing</b>.'))+'</p>'+
  groups.map(([name,list,look],i)=>list.length?'<details'+(i<1?' open':'')+'><summary>'+esc(name)+' <b>'+list.length+'</b></summary><ul>'+list.map(x=>'<li class="'+look+'"><button class=link-button data-rule="'+x.id+'">'+esc(x.rule.title)+'</button>'+(x.count?' <button class=link-button data-only="'+x.id+'">'+x.count.toLocaleString('en-US')+(x.count===1?' finding':' findings')+'</button>':'')+'</li>').join('')+'</ul></details>':'').join('')+
  '<details open><summary>Objects checked <b>'+objects.reduce((n,x)=>n+x[1],0).toLocaleString('en-US')+'</b></summary><ul class=api-objects>'+objects.map(([k,n])=>'<li><span>'+esc(k)+'</span><b>'+n.toLocaleString('en-US')+'</b></li>').join('')+'</ul></details>'+
  '<p class=muted>The checks don’t open other files, call the server, or tell whether a description is true. Fields that start with x- aren’t checked.</p></div>';
}
const apiFeature=()=>{const v=api.report.openapi.version;return v.startsWith('2')?'2.0':/^3\.[01]/.test(v)?v.slice(0,3):'3.2'};
// The file with line numbers. Only the lines in view are drawn, so that large files stay quick.
let apiMarks=null;
function apiCode(){
 const box=$('apiCode');if(box.hidden||!api.report){if(!api.report)box.innerHTML='';return}
 if(apiMarks?.report!==api.report||apiMarks.ignored!==api.ignored.size){const at=new Map();for(const f of api.report.findings)if(!apiIgnored(f)){if(!at.has(f.line))at.set(f.line,[]);at.get(f.line).push(f)}apiMarks={report:api.report,ignored:api.ignored.size,at}}
 const total=api.starts.length,first=Math.max(0,Math.floor((box.scrollTop||0)/API_LINE)-20),last=Math.min(total,first+Math.ceil((box.clientHeight||600)/API_LINE)+40),part=api.parts.find(p=>p.id===api.pick);
 const inside=n=>{if(!part)return false;const a=api.starts[n],b=api.starts[n+1]??Infinity;return (part.ranges||[[part.from,part.to]]).some(([f,t])=>a<Math.max(t,f+1)&&b>f)};
 let html='';
 for(let n=first;n<last;n++){
  const line=api.source.slice(api.starts[n],n+1<total?api.starts[n+1]-1:undefined).replace(/\r$/,''),marks=(apiMarks.at.get(n+1)||[]).slice().sort((a,b)=>a.column-b.column),worst=['Major','Minor','Suggestion'].find(s=>marks.some(f=>f.severity===s));
  let text='',at=0;for(const f of marks){const from=f.column-1;if(from<at)continue;text+=esc(line.slice(at,from))+'<mark class="'+sevClass(f.severity)+(api.active===f?' is-active':'')+'" data-mark="'+api.report.findings.indexOf(f)+'">'+esc(line.slice(from,from+f.before.length)||' ')+'</mark>';at=from+f.before.length}
  html+='<div class="api-line'+(inside(n)?' is-part':'')+(api.active&&api.active.line===n+1?' is-active':'')+'"><span class="api-no'+(worst?' '+sevClass(worst):'')+'">'+(n+1)+'</span><code>'+text+esc(line.slice(at,at+4000))+'</code></div>';
 }
 box.innerHTML='<div class=api-lines style="height:'+total*API_LINE+'px"><div style="transform:translateY('+first*API_LINE+'px)">'+html+'</div></div>';
}
function apiReveal(line){if(api.mode==='edit')return;const box=$('apiCode'),want=(line-1)*API_LINE,h=box.clientHeight||600;if(want<box.scrollTop+40||want>box.scrollTop+h-80)box.scrollTop=Math.max(0,want-h/3);apiCode()}
const apiLineAt=at=>{let lo=0,hi=api.starts.length;while(lo<hi){const m=lo+hi>>1;if(api.starts[m]<=at)lo=m+1;else hi=m}return lo};
function apiChoose(id){
 api.pick=id;api.limit=API_LIST;api.active=null;const part=api.parts.find(p=>p.id===id);
 // Opens the group of the part, so that the choice is visible in the list.
 for(let p=part;p;p=api.parts.find(x=>x.id===p.parent))if(!p.parent&&api.parts.some(x=>x.parent===p.id))api.open.add(p.id);
 apiTree();if(api.tab==='checks')api.tab='findings';apiFindings();if(part)apiReveal(apiLineAt(part.from));else apiCode();
}
function apiActivate(f,scroll=true){
 api.active=api.active===f?null:f;const i=apiRows.indexOf(f);if(i>=api.limit)api.limit=i+1;apiFindings();if(scroll&&api.active)apiReveal(f.line);else apiCode();
 const row=document.querySelector?.('#apiCards .finding.is-active');row?.scrollIntoView?.({block:'nearest'});row?.querySelector?.('.finding-summary')?.focus?.({preventScroll:true});
}
function apiRuleOnly(id){api.pick='';api.tab='findings';api.filter=new Set();api.limit=API_LIST;$('apiSearch').value=id;apiTree();apiFindings();apiCode()}
// Called when the page opens. Settings can change on another page, so the review may need a refresh.
function apiEnter(){if(api.report&&api.settings!==apiSettings()){api.stale=false;apiReview()}apiShow()}
function apiDownload(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
const apiBase=()=>(api.name.replace(/\.[^.]*$/,'')||'openapi');

// The keys of the Review page work here too: J and K move, A accepts, and I ignores.
function apiKey(e){
 const key=e.key.toLowerCase();if(e.altKey||openPopover())return;
 if(e.metaKey||e.ctrlKey){if(key==='z'&&!e.shiftKey){e.preventDefault?.();apiUndo()}return}
 if(!api.report||api.stale||api.tab!=='findings')return;const i=apiRows.indexOf(api.active);
 if(key==='j'||key==='k'){const f=apiRows[key==='j'?i+1:Math.max(0,i-1)];if(f&&f!==api.active){e.preventDefault?.();apiActivate(f)}}
 else if(key==='a'&&i>=0&&literalSuggestion(api.active)!==api.active.before){e.preventDefault?.();apiAccept(api.active)}
 else if(key==='i'&&i>=0){e.preventDefault?.();apiIgnore([api.active])}
}

api=apiBlank();
$('apiOpen').onclick=()=>$('apiFile').click();
$('apiFile').onchange=e=>{const f=e.target.files[0];e.target.value='';return apiRead(f)};
$('apiSample').onclick=()=>apiOpen(apiExample,'orders-sample.yaml');
$('apiRun').onclick=()=>{apiReview();api.mode=api.error?'edit':'review';apiShow()};
$('apiUndo').onclick=apiUndo;$('apiAcceptAll').onclick=apiAcceptAll;
$('apiModeReview').onclick=()=>apiMode('review');$('apiModeEdit').onclick=()=>apiMode('edit');
$('apiSource').oninput=()=>{
 // The first text on an empty page is a new document, not a change to one.
 const fresh=!api.start&&!api.name;api.source=$('apiSource').value;if(fresh)api.start=api.source;api.starts=apiLines(api.source);
 if(api.report&&!api.stale){api.stale=true;apiFindings()}
 $('apiState').textContent=api.report?'The text changed. Click Review file to check it again.':'';$('apiRun').disabled=$('apiModeReview').disabled=$('apiExportFile').disabled=!api.source.trim();$('apiExportCsv').disabled=$('apiExportJson').disabled=true;$('apiName').textContent=apiName();
};
$('apiSource').onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();$('apiRun').onclick()}};
$('apiWording').onchange=e=>{apiWording=e.target.checked;if(api.report)apiReview();apiShow()};
$('apiFind').oninput=apiTree;$('apiSearch').oninput=()=>{api.limit=API_LIST;apiFindings()};
$('apiCode').onscroll=apiCode;
$('apiCode').onclick=e=>{const m=e.target.closest?.('[data-mark]');if(!m)return;const f=api.report.findings[Number(m.dataset.mark)];if(!apiVisible().includes(f)){api.pick='';api.filter=new Set();$('apiSearch').value='';apiTree()}api.tab='findings';api.active=null;apiRows=apiVisible();apiActivate(f,false);apiPane('findings')};
$('apiParts').onclick=e=>{const d=(e.target.closest?.('[data-part],[data-fold],[data-more]')||e.target).dataset||{};
 if(d.fold!==undefined){api.open.has(d.fold)?api.open.delete(d.fold):api.open.add(d.fold);apiTree();return}
 if(d.more!==undefined){api.all.add(d.more);apiTree();return}
 if(d.part!==undefined)apiChoose(d.part)};
$('apiChips').onclick=e=>{const k=(e.target.closest?.('[data-chip]')||e.target).dataset?.chip;if(!k)return;if(k==='ignored')api.showIgnored=!api.showIgnored;else api.filter.has(k)?api.filter.delete(k):api.filter.add(k);api.limit=API_LIST;apiFindings()};
$('apiCards').onclick=e=>{const d=(e.target.closest?.('[data-line],[data-accept],[data-add],[data-edit],[data-ignore],[data-ignorerule],[data-restore],[data-rule],[data-only],[data-limit],summary,a,[data-row]')||e.target).dataset||{},at=k=>apiRows[Number(d[k])];
 if(d.rule!==undefined)openRule(d.rule);
 else if(d.only!==undefined)apiRuleOnly(d.only);
 else if(d.limit!==undefined){api.limit+=API_LIST;apiFindings()}
 else if(d.accept!==undefined)apiAccept(at('accept'));
 else if(d.add!==undefined)apiAdd(at('add'));
 else if(d.edit!==undefined)apiEditHere(at('edit'));
 else if(d.ignore!==undefined)apiIgnore([at('ignore')]);
 else if(d.ignorerule!==undefined){const id=at('ignorerule').id;apiIgnore(api.report.findings.filter(f=>f.id===id&&!apiIgnored(f)))}
 else if(d.restore!==undefined){api.ignored=new Set(api.ignored);api.ignored.delete(api.keys.get(at('restore')));api.active=null;apiPlace();apiShow()}
 else if(d.line!==undefined){const f=at('line');if(api.mode==='edit'){apiEditHere(f);return}api.active=null;apiActivate(f);apiPane('file');apiReveal(f.line)}
 else if(d.row!==undefined)apiActivate(at('row'))};
$('apiFindingsTab').onclick=()=>{api.tab='findings';apiFindings()};$('apiChecksTab').onclick=()=>{api.tab='checks';apiFindings()};
$('apiTabParts').onclick=()=>apiPane('parts');$('apiTabFile').onclick=()=>apiPane('file');$('apiTabFindings').onclick=()=>apiPane('findings');
$('apiExportFile').onclick=()=>apiDownload(apiBase()+(api.source===api.start?'':'-reviewed')+'.'+apiExtension(),api.source,'text/plain;charset=utf-8');
const apiReport=json=>{if(api.report&&!api.stale)apiDownload('docstylelens-api-report.'+(json?'json':'csv'),reportText(api.report,api.report.findings.filter(f=>!apiIgnored(f)),json,false),json?'application/json':'text/csv;charset=utf-8')};
$('apiExportCsv').onclick=()=>apiReport(false);$('apiExportJson').onclick=()=>apiReport(true);
globalThis.addEventListener?.('resize',()=>{if(currentRoute==='api')apiCode()});
apiPane('file');apiShow();
