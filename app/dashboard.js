// Coverage: what the review checked, what it couldn't check, and what to check yourself.
let evidence={},sourceKey='',ruleFilter='all';
const layoutFields={balancedWidths:'Column widths suit their content',distinctHeader:'Headers are visually distinct',persistentHeader:'Headers stay visible on long tables'};
const coverageRule=n=>typeof n==='string'?n:'MSWSG-RULE-'+String(n).padStart(4,'0');
// Guidance that depends on meaning or product behavior. Each item appears only when one of its rules applies to the document.
const judgmentChecks=[
 {title:'Starting context',rules:[9],block:'list',text:'The reader can tell where each procedure starts, such as the page or pane.'},
 {title:'Completion behavior',rules:[10],block:'list',text:'Save and similar steps match what the product does.'},
 {title:'Action grouping',rules:[2],block:'list',text:'Actions on different screens are separate steps.'},
 {title:'List structure and purpose',rules:[19,27],block:'list',text:'List items are comparable, and the introduction says what the list is for.'},
 {title:'Table meaning',rules:[42,47],block:'table',text:'Headers name the type of data, and the entries help the reader compare.'},
 {title:'Actors and timing',rules:[60,61],block:null,text:'It’s clear who does each action, and when.'},
 {title:'Useful introductions',rules:['ORG-005','ORG-006'],block:null,text:'Introductions add context beyond the heading. This is an organization convention.'}
];
const coverageGroups={found:['Found issues','is-found'],input:['Needs your input','is-input'],na:['Doesn’t apply','is-na'],ok:['No issues found','is-ok']};
const plainReasons={
 'No supported list':'This document has no lists or numbered steps.',
 'No supported table':'This document has no tables.',
 'No Markdown image':'This document has no images.',
 'Profile or provider excluded':'Turned off by the profile or by Product-specific terms in Review settings.',
 'No product names added':'You haven’t added product names of your own in Settings.',
 'Different audience or profile':'Turned off for the selected audience or because of a team convention.',
 'Different file type':'Applies only to Markdown, and this is another type of file.',
 'Preferred guide differs':'Your preferred guide or a team convention asks for something else here.',
 'Organization profile excluded':'Turned off in the team profile.',
 'No reviewable content':'There’s no text to review.',
 'Missing layout observations':'Needs your answers about the published table, in Check these yourself.',
 'Not an OpenAPI file':'OpenAPI checks need an OpenAPI file (YAML or JSON).',
 'Nothing of this kind in the API file':'This API file has nothing of this kind to check.',
 'Layout in an API file':'Table layout isn’t checked in API files.',
 'No match in scanned content':'No issues found in the reviewed text.'
};
function coverageGroup(x){return x.count>0?'found':x.status==='Not evaluated'&&x.reason==='Missing layout observations'?'input':x.status==='Passed'?'ok':'na'}
function coverageReason(x){
 if(x.count>0){
  const what=x.count+' '+(x.count===1?'issue':'issues');
  if(x.reason==='AI suggestion awaiting confirmation')return 'Found '+what+', including AI suggestions to review.';
  if(x.reason==='Context pattern awaiting editorial verification')return 'A context check found '+what+' to review.';
  return x.status==='Failed'?'Found '+what+' with high confidence.':'Found '+what+' to review.';
 }
 return plainReasons[x.reason]||x.reason;
}
function coverageLines(type){return (result.blocks||[]).filter(b=>b.type===type)}
function coverageRange(b){return b.line===b.end?'line '+b.line:'lines '+b.line+'–'+b.end}
function coverageClear(){
 $('summary').hidden=true;$('summary').innerHTML='';$('coverageLive').textContent='';$('coverageEmpty').hidden=false;$('coverageEmpty').innerHTML='Click <b>Review content</b> to see what the review covered.';
 for(const id of ['selfCard','rulesCard','skippedCard'])$(id).hidden=true;
 $('layoutInputs').innerHTML='';$('selfChecks').innerHTML='';$('ruleTable').innerHTML='';$('skippedList').innerHTML='';
}
// Table layout questions: one item for each table, next to the other checks.
function layoutForm(){
 const pane=$('layoutInputs');
 if(!result?.tableLines.length){pane.innerHTML='';return}
 const lines=src.value.split('\n'),tables=coverageLines('table');
 pane.innerHTML=result.tableLines.map(line=>{
  const rec=evidence[line]||{},block=tables.find(b=>b.line===line)||{line,end:line};
  const value=key=>key==='persistentHeader'&&rec.long===false?'Short table':typeof rec[key]==='boolean'?rec[key]?'Yes':'No':'Unknown';
  const open=Object.keys(layoutFields).some(k=>value(k)==='Unknown');
  return '<li class=cov-check><div class=cov-check-head><b>Table layout</b> <span class="cov-tag '+(open?'is-input':'is-ok')+'">'+(open?'Needs your input':'Answered')+'</span><span class=grow></span><span class=cov-where>Table at '+coverageRange(block)+' · <button class=link data-show="'+block.line+'-'+block.end+'">Show</button></span></div>'+
   '<p>Look at the published page. Your answers let three table rules give a result.</p><span class=cov-ids>MSWSG-RULE-0045 · 0046 · 0049</span><div class=cov-quote>'+esc(lines[line-1]||'')+'</div>'+
   '<div class=cov-qa>'+Object.entries(layoutFields).map(([key,name])=>'<span id="layout-'+line+'-'+key+'">'+name+'</span><span class=cov-seg role=radiogroup aria-labelledby="layout-'+line+'-'+key+'">'+['Yes','No',...(key==='persistentHeader'?['Short table']:[]),'Unknown'].map(v=>'<label><input type=radio name="layout-'+line+'-'+key+'" value="'+v+'" data-line="'+line+'" data-key="'+key+'"'+(v===value(key)?' checked':'')+'><span>'+(v==='Unknown'?'Not sure':v)+'</span></label>').join('')+'</span>').join('')+'</div></li>';
 }).join('');
 pane.onchange=e=>{
  const {line,key}=e.target.dataset,v=e.target.value;if(!line||!key)return;
  const rec=evidence[line]??={};
  if(key==='persistentHeader')delete rec.long;
  if(v==='Unknown'||v==='Short table'){delete rec[key];if(v==='Short table')rec.long=false}else rec[key]=v==='Yes';
  run();
  // The review reruns and redraws the questions; keep keyboard focus on the answer.
  document.querySelector?.('#layoutInputs input[name="layout-'+line+'-'+key+'"]:checked')?.focus?.()
 }
}
// The number of checks a pattern can't make for this document, also shown when every finding is handled.
function selfCheckCount(){
 if(!result)return 0;const status=new Map(result.execution.map(x=>[x.id,x]));
 return judgmentChecks.filter(c=>c.rules.map(coverageRule).some(id=>status.has(id)&&status.get(id).status!=='Not applicable')).length+(result.tableLines?.length||0);
}
function selfChecks(){
 const status=new Map(result.execution.map(x=>[x.id,x])),lines=src.value.split('\n');
 const applies=c=>c.rules.map(coverageRule).some(id=>status.has(id)&&status.get(id).status!=='Not applicable');
 const shown=judgmentChecks.filter(applies),hidden=judgmentChecks.filter(c=>!applies(c));
 $('selfChecks').innerHTML=shown.map(c=>{
  const blocks=c.block?coverageLines(c.block):[],first=blocks[0];
  const where=first?(blocks.length>1?(c.block==='table'?'Tables':'Lists')+' at lines '+blocks.slice(0,3).map(b=>b.line===b.end?b.line:b.line+'–'+b.end).join(', ')+(blocks.length>3?', and more':''):(c.block==='table'?'Table':'List')+' at '+coverageRange(first)):'Throughout the document';
  return '<li class=cov-check><div class=cov-check-head><b>'+esc(c.title)+'</b> <span class="cov-tag is-self">Also check yourself</span><span class=grow></span><span class=cov-where>'+esc(where)+(first?' · <button class=link data-show="'+first.line+'-'+first.end+'">Show</button>':'')+'</span></div>'+
   '<p>'+esc(c.text)+'</p><span class=cov-ids>'+c.rules.map(coverageRule).join(' · ')+'</span>'+(first?'<div class=cov-quote>'+esc(lines[first.line-1]||'')+'</div>':'')+'</li>';
 }).join('');
 $('notShown').textContent=hidden.length?'Not shown, because they don’t apply to this document or are turned off: '+hidden.map(c=>c.title).join(', ')+'.':'';
 const count=shown.length+(result.tableLines?.length||0);
 $('selfCount').textContent=count+(count===1?' check':' checks')+' for this document';$('selfCard').hidden=!count&&!hidden.length;
 return {shown,count};
}
function ruleTable(){
 const q=$('ruleSearch').value.trim().toLowerCase(),self=new Set(judgmentChecks.filter(c=>c.rules.map(coverageRule).some(id=>result.execution.find(x=>x.id===id)?.status!=='Not applicable')).flatMap(c=>c.rules.map(coverageRule)));
 const order={found:0,input:1,na:2,ok:3},rows=result.execution.map(x=>({...x,group:coverageGroup(x)})).sort((a,b)=>order[a.group]-order[b.group]||(b.status==='Failed')-(a.status==='Failed')||a.id.localeCompare(b.id));
 const counts={all:rows.length};for(const r of rows)counts[r.group]=(counts[r.group]||0)+1;
 $('ruleChips').innerHTML=[['all','All'],...Object.entries(coverageGroups).map(([k,[l]])=>[k,l])].map(([k,l])=>'<button data-group="'+k+'" aria-pressed="'+(ruleFilter===k)+'">'+l+' '+(counts[k]||0)+'</button>').join('');
 const shown=rows.filter(r=>(ruleFilter==='all'||r.group===ruleFilter)&&(!q||(db.rules[r.id].title+' '+r.id).toLowerCase().includes(q)));
 $('ruleTable').innerHTML=shown.length?'<table><thead><tr><th>Rule</th><th class=cov-wide>Source</th><th>Result</th><th class=cov-wide>Why</th><th class=cov-num>Findings</th></tr></thead><tbody>'+shown.map(r=>{
  const rule=db.rules[r.id],[label,cls]=coverageGroups[r.group];
  return '<tr><td><b>'+esc(rule.title)+'</b><span class=cov-ids><button class=link-button data-openrule="'+esc(r.id)+'" title="Open this rule in the rule library">'+esc(r.id)+'</button>'+(rule.reference?' · <a target="_blank" rel="noopener noreferrer" href="'+esc(rule.reference)+'">Guidance</a>':'')+'</span></td>'+
   '<td class=cov-wide>'+sourceTag(r.id.startsWith('ORG')?'Team':GoogleStyle.owns(r.id)?'Google':'Microsoft')+'</td>'+
   '<td><span class="cov-tag '+cls+'">'+label+'</span>'+(r.status==='Failed'?'<small class=muted>High confidence</small>':'')+(r.group==='ok'&&self.has(r.id)?'<span class="cov-tag is-self">Also check yourself</span>':'')+'</td>'+
   '<td class=cov-wide>'+esc(coverageReason(r))+'</td><td class=cov-num>'+(r.count?'<button class=link data-rule="'+esc(r.id)+'" title="Show these findings in Review">'+r.count+' →</button>':'<span class=muted>0</span>')+'</td></tr>';
 }).join('')+'</tbody></table>':'<p class=muted>No rules match.</p>';
 return counts;
}
function skippedContent(){
 const rows=[],skips=result.skips||[];
 for(const s of skips){const last=rows.at(-1);if(last&&last.reason===s.reason&&last.to===s.line-1)last.to=s.line;else rows.push({from:s.line,to:s.line,reason:s.reason})}
 const skipped=new Set(skips.map(s=>s.line)),partial=src.value.split('\n').map((l,i)=>/`[^`]+`|\]\([^)\s]+\)/.test(l)&&!skipped.has(i+1)?i+1:0).filter(Boolean);
 const html=rows.map(r=>'<li><span>'+(r.from===r.to?'Line '+r.from:'Lines '+r.from+'–'+r.to)+' · '+esc(r.reason)+'</span><button class=link data-show="'+r.from+'-'+r.to+'">Show</button></li>').join('')+
  (partial.length?'<li><span>'+(partial.length===1?'Line ':'Lines ')+partial.slice(0,8).join(', ')+(partial.length>8?', and more':'')+' · Inline code and link targets aren’t reviewed</span><button class=link data-show="'+partial[0]+'-'+partial[0]+'">Show</button></li>':'')+
  (result.parseWarnings||[]).map(x=>'<li><span>'+esc(x)+'</span><span></span></li>').join('')+
  (imported?.warnings||[]).map(x=>'<li><span>Word import: '+esc(x)+'</span><span></span></li>').join('');
 $('skippedList').innerHTML=html;$('skippedCard').hidden=!html;
}
function statusPanel(){
 if(!result)return;
 // Coverage describes the reviewed text. After an edit it waits for the next review.
 if(textStale()){coverageClear();$('coverageEmpty').innerHTML='The text changed after the review. Click <b>Re-run review</b> in Review to see what the review covers.';return}
 $('coverageEmpty').hidden=true;$('summary').hidden=false;$('rulesCard').hidden=false;
 layoutForm();selfChecks();const counts=ruleTable();skippedContent();
 const total=counts.all,found=counts.found||0,input=counts.input||0,na=counts.na||0,ok=counts.ok||0,high=result.execution.filter(x=>x.status==='Failed').length,findings=result.findings.length;
 const replied=new Set((result.contextReview||[]).map(x=>x.section)).size,sections=contextSections(result).length;
 const sub={found:findings+(findings===1?' finding':' findings')+(high?' · '+high+' high confidence':''),input:input?(input===1?'Rule that uses':'Rules that use')+' your answers in Check these yourself':'Nothing needed',na:'Wrong content type, audience, or settings',ok:'No match in the reviewed text'};
 const n={found,input,na,ok};
 // Screen readers hear one sentence, not the whole summary card.
 $('coverageLive').textContent=total+' rules checked. '+findings+(findings===1?' finding':' findings')+'. '+(input?input+(input===1?' rule needs':' rules need')+' your input.':'Nothing needs your input.');
 $('summary').innerHTML='<p class=cov-answer-line><b>'+total+' rules checked</b> <span>· '+found+(found===1?' rule':' rules')+' found '+findings+(findings===1?' issue':' issues')+' · '+ok+' found nothing · '+(input+na)+' not checked'+(input+na?(input?': '+input+' need your input, '+na+' don’t apply':': they don’t apply to this document'):'')+'</span></p>'+
  '<div class=cov-bar aria-hidden=true>'+Object.keys(n).map(k=>n[k]?'<i class="'+coverageGroups[k][1]+'" style="width:'+(n[k]/total*100).toFixed(2)+'%"></i>':'').join('')+'</div>'+
  '<div class=cov-groups role=group aria-label="Filter rules by result">'+Object.entries(coverageGroups).map(([k,[label,cls]])=>'<button data-group="'+k+'"><strong>'+n[k]+'</strong><b><span class="cov-swatch '+cls+'"></span>'+label+'</b><small>'+sub[k]+'</small></button>').join('')+'</div>'+
  (result.checks.some(GoogleStyle.owns)?'<p class=cov-scope><b>For Google, this review checks '+result.checks.filter(id=>id.startsWith('GDSG-WORD-')).length+' word list entries and '+result.checks.filter(id=>GoogleStyle.owns(id)&&!id.startsWith('GDSG-WORD-')).length+' rules from other topics.</b> The guide has more rules. The others need a person’s judgment, or are about code samples and site design. Check them yourself in the <a target="_blank" rel="noopener noreferrer" href="https://developers.google.com/style">published guide ↗</a>.</p>':'')+
  (!reviewedMicrosoft()?'':'<p class=cov-ai>AI second opinion: <b>'+(replied?replied+' of '+sections+(sections===1?' section':' sections'):'not used')+'</b>'+(replied?'':' for this review')+' · <button class=link data-route=ai>Open AI</button></p>');
}
function coverageClick(e){
 const t=e.target.closest?.('button,a');if(!t||t.tagName==='A')return;
 const d=t.dataset||{};
 if(d.group!==undefined){ruleFilter=d.group;ruleTable();if(t.closest?.('#summary'))$('rulesCard').scrollIntoView?.({behavior:'smooth',block:'start'});return}
 if(d.route){goRoute(d.route);return}
 if(d.openrule){openRule(d.openrule);return}
 if(d.rule){setFindingFilter();$('findingSearch').value=d.rule;showRoute('review');goRoute('review');showPane('findings');render();return}
 if(d.show){const [from,to]=d.show.split('-').map(Number);showRoute('review');goRoute('review');showRelated([from,to])}
}
$('viewCoverage').onclick=coverageClick;
$('ruleSearch').oninput=()=>{if(result)ruleTable()};
$('audit').onclick=()=>{
 if(!result)return;
 let rows=[['Rule ID','Title','Status','Reason','Findings','Reference'],...result.execution.map(x=>[x.id,db.rules[x.id].title,x.status,x.reason,x.count,db.rules[x.id].reference])];
 let csv=rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='review-status.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
