let proposal=null,preview=null,changeHistory=[],changeEvents=[],changeSequence=0;
const writerSettings=()=>JSON.stringify([organizationSettings(),docType,guidesOn,preferredGuide(),...['audience','vendor','historyMode'].map(id=>[$(id).value,$(id).selectedIndex,$(id).checked])]);
function invalidateWriter(){
 proposal=null;preview=null;editorFindingKey='';$('changeEditor').hidden=true;$('draftPanel').hidden=true;currentDraft=null;$('applyChange').disabled=true;$('previewChange').disabled=true;
 $('changeBefore').textContent='Select a finding or a passage to prepare a change.';
 $('replacement').value='';$('changeAfter').textContent='';$('writerMessage').textContent='';writerStatus();
}
// Approved changes are listed in Compare mode; the session keeps them only for undo, highlights, and Word export.
function writerStatus(){$('saveCopy').disabled=!src.value.trim()}
function startProposal(start,end,after,metadata){
 if(!result)throw Error('Review the current text first.');
 $('draftPanel').hidden=true;currentDraft=null;
 proposal={source:src.value,start,end,settings:writerSettings(),metadata:{...metadata,approval:'Preview and approve',organizationProfile:result.organizationProfile?JSON.parse(JSON.stringify(result.organizationProfile)):null}};preview=null;
 showChangeEditor();$('changeBefore').textContent=src.value.slice(start,end);
 $('replacement').value=after;$('changeAfter').textContent='';$('applyChange').disabled=true;$('previewChange').disabled=false;
 $('writerMessage').textContent=metadata.origin==='AI suggestion'?'AI suggestion: verify the wording, facts, and technical meaning before approval.':'Edit the replacement, then preview it. Empty replacement text removes the selected passage.';
 $('replacement').focus();
}
// Findings without a fixed replacement start from a suggested draft when a rule can produce one.
// The draft is only a starting point: it is previewed automatically but still needs the writer's approval.
let currentDraft=null;
function findingDraft(f,range){
 if(!f||!['Pattern','Context pattern'].includes(f.origin)||quickReplacement(f)!==null||typeof Drafts==='undefined')return null;
 try{return Drafts.suggest(f,src.value,range||findingRange(src.value,f))}catch{return null}
}
function proposeFinding(f){
 f=freshFinding(f);if(!f)return;
 try{
  editorFindingKey=activeKey=findingKey(f);
  const range=findingRange(src.value,f),literal=f.origin==='Context pattern'?f.before:literalSuggestion(f),advice=literal===f.before&&f.origin!=='AI suggestion',draft=advice?findingDraft(f,range):null;
  const target=draft?.range||range;
  startProposal(target.start,target.end,draft?draft.after:literal,{kind:'Correction',rule:f.id,authority:f.authority,origin:f.origin,reference:f.reference,...(draft?{draft:draft.after}:{})});
  if(advice)showDraft(f,draft);
  if(draft)$('previewChange').onclick();
 }
 catch(e){writerNotice(e.message)}
}
function showDraft(f,draft){
 currentDraft=draft?{...draft,before:draft.before??f.before}:null;$('draftPanel').hidden=false;$('draftPanel').className='draft-panel'+(draft?'':' no-draft');
 $('draftTitle').textContent=draft?'Suggested draft':'No automatic draft for this rule';
 $('draftNote').textContent=draft?draft.note+' Edit the replacement if needed, then approve it.':f.change+' Write your fix in the replacement text, or prepare a request in the AI view.';
 $('draftOptions').innerHTML=draft?(draft.options?.length>1?draft.options.map((o,i)=>'<button class=draft-option data-option="'+i+'" aria-pressed="'+(o===draft.after)+'">'+esc(o||'[Remove this passage]')+'</button>').join(''):'')+'<button class="quiet draft-original" data-original=true>Start from the original text</button>':'';
}
$('draftOptions').onclick=e=>{
 const d=e.target?.closest?.('button')?.dataset||e.target?.dataset||{};if(!currentDraft)return;
 const value=d.original?currentDraft.before:d.option!==undefined?currentDraft.options?.[Number(d.option)]:null;if(value==null)return;
 $('replacement').value=value;$('replacement').oninput();
 // Mark the chosen option; starting from the original clears the choice.
 $('draftOptions').innerHTML=$('draftOptions').innerHTML.replace(/aria-pressed="true"/g,'aria-pressed="false"').replace('data-option="'+d.option+'" aria-pressed="false"','data-option="'+d.option+'" aria-pressed="true"');
 $('previewChange').onclick();
};
// One-click acceptance is limited to known literal replacements from rule patterns.
// It uses the same exact-range, protection, and logging path as a previewed approval.
function quickReplacement(f){
 if(!f||f.origin==='AI suggestion'||f.origin==='Context pattern'||f.origin==='Writer assessment')return null;
 const after=literalSuggestion(f);return after===f.before?null:after;
}
function acceptFinding(f){
 f=freshFinding(f);if(!f)return;
 try{
  const after=quickReplacement(f);if(after===null){proposeFinding(f);return}
  if(!result)throw Error('Review the current text first.');
  const range=findingRange(src.value,f);
  commitPlan(planChange(src.value,range.start,range.end,after,result,{kind:'Correction',rule:f.id,authority:f.authority,origin:f.origin,reference:f.reference,approval:'One-click accept',organizationProfile:result.organizationProfile?JSON.parse(JSON.stringify(result.organizationProfile)):null}),'Accepted “'+f.before+'” → “'+(after||'[Removed]')+'”.');
 }catch(e){writerNotice(e.message)}
}
// Accept all plans every change against the same reviewed text, so each keeps the full exact-range and protection
// checks. Kept changes are applied from the end of the document backward; logged offsets stay valid in sequence.
function acceptAll(findings){
 if(!result)throw Error('Review the current text first.');
 syncComparison();
 const text=src.value,planned=[],skipped=[],profile=result.organizationProfile?JSON.parse(JSON.stringify(result.organizationProfile)):null;
 for(const f of findings){
  const after=quickReplacement(f);
  if(after===null){skipped.push({finding:f,reason:'Needs your judgment.'});continue}
  try{const range=findingRange(text,f);planned.push({finding:f,plan:planChange(text,range.start,range.end,after,result,{kind:'Correction',rule:f.id,authority:f.authority,origin:f.origin,reference:f.reference,approval:'Accept all',organizationProfile:profile})})}
  catch(e){skipped.push({finding:f,reason:e.message})}
 }
 planned.sort((a,b)=>a.plan.start-b.plan.start);
 const kept=[];
 for(const p of planned){if(kept.length&&p.plan.start<kept.at(-1).plan.end)skipped.push({finding:p.finding,reason:'Overlaps another selected change.'});else kept.push(p)}
 let current=text;const events=[];
 for(const {plan} of kept.reverse()){
  const step={...plan,source:current},afterSource=applyChange(current,step);
  const event={sequence:++changeSequence,status:'Applied',...step.metadata,start:step.start,end:step.end,before:step.before,after:step.after};
  const replaced=comparison?Compare.approve(comparison,step.start,step.end,step.after,event.sequence):null;
  changeEvents.push(event);changeHistory.push({beforeSource:current,afterSource,event,replaced});events.push(event);current=afterSource;
 }
 if(events.length){
  src.value=current;run();writerStatus();wordStatus();rememberUndo({kind:'batch',events});
  $('writerMessage').textContent=events.length+' approved changes applied to the review copy. Findings have been refreshed.';
 }
 toast(events.length?'Applied '+events.length+' change'+(events.length===1?'':'s')+'.'+(skipped.length?' '+skipped.length+' skipped.':''):'No changes applied. '+(skipped[0]?.reason||''),events.length>0);
 return {applied:events,skipped};
}
function undoBatch(events){
 // Undo a whole Accept all set only while the review copy still matches the end of its approval chain.
 const tail=changeHistory.slice(-events.length);
 if(tail.length!==events.length||tail.some((h,i)=>h.event!==events[i])||src.value!==changeHistory.at(-1).afterSource){writerNotice('Undo is unavailable after you typed in the document. Use Compare to undo a specific change.');return false}
 for(const h of [...tail].reverse())unapproveComparison(h);
 changeHistory.splice(-events.length);events.forEach(e=>e.status='Undone');src.value=tail[0].beforeSource;run();
 $('writerMessage').textContent=events.length+' approved changes undone. Findings have been refreshed.';writerStatus();wordStatus();toast('Undid '+events.length+' change'+(events.length===1?'':'s')+'.');
 return true;
}
function commitPlan(plan,notice){
 syncComparison();
 const afterSource=applyChange(src.value,plan),beforeSource=src.value;
 const event={sequence:++changeSequence,status:'Applied',...plan.metadata,start:plan.start,end:plan.end,before:plan.before,after:plan.after};
 const replaced=comparison?Compare.approve(comparison,plan.start,plan.end,plan.after,event.sequence):null;
 changeEvents.push(event);changeHistory.push({beforeSource,afterSource,event,replaced});src.value=afterSource;run();
 $('writerMessage').textContent='Approved change applied to the review copy. Findings have been refreshed.';writerStatus();wordStatus();
 rememberUndo({kind:'change',event});toast(notice||'Approved change applied to the review copy.',true);
}
$('rewriteSelection').onclick=()=>{
 try{if(docMode==='compare'||(docMode==='review'&&previewOn))throw Error(docMode==='compare'?'Switch to Review or Edit to select a passage.':'Turn off Preview, or switch to Edit, to select a passage.');const picked=docMode==='review'?annotatedSelection():null,start=picked?picked.start:src.selectionStart,end=picked?picked.end:src.selectionEnd;if(start===end)throw Error('Select a passage in the document first.');editorFindingKey='';startProposal(start,end,src.value.slice(start,end),{kind:'Rewrite',origin:'Writer'})}
 catch(e){writerNotice(e.message)}
};
$('replacement').oninput=()=>{preview=null;$('applyChange').disabled=true;$('changeAfter').textContent='';$('writerMessage').textContent='Preview the replacement before approving it.'};
$('previewChange').onclick=()=>{
 try{
  if(!proposal||proposal.source!==src.value||proposal.settings!==writerSettings())throw Error('The proposal is out of date. Prepare the change again.');
  preview=planChange(src.value,proposal.start,proposal.end,$('replacement').value,result,proposal.metadata);
  $('changeAfter').textContent=preview.after||'[Remove selected text]';$('applyChange').disabled=false;
  $('writerMessage').textContent='Check the before and after text. Approve and apply changes only the review copy.';
 }catch(e){preview=null;$('applyChange').disabled=true;$('writerMessage').textContent=e.message}
};
$('applyChange').onclick=()=>{
 try{
  if(!proposal||proposal.settings!==writerSettings()||!preview||preview.after!==$('replacement').value)throw Error('Prepare and preview the change again.');
  commitPlan(preview);focusFindings();
 }catch(e){$('writerMessage').textContent=e.message}
};
$('cancelChange').onclick=()=>{invalidateWriter();focusFindings()};
function undoLastChange(){
 const last=changeHistory.at(-1);
 if(!last||src.value!==last.afterSource){writerNotice('Undo is unavailable after you typed in the document. Use Compare to undo a specific change.');return false}
 unapproveComparison(last);changeHistory.pop();last.event.status='Undone';src.value=last.beforeSource;run();
 $('writerMessage').textContent='Last approved change undone. Findings have been refreshed.';writerStatus();wordStatus();toast('Last approved change undone.');
 return true;
}
function downloadWriter(text,type,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
$('saveCopy').onclick=()=>{
 if(!src.value.trim())return;
 const stem=(filename||'docstylelens').replace(/^.*[\\/]/,'').replace(/\.[^.]*$/,'');
 const extension=/\.txt$/i.test(filename)?'txt':'md';
 downloadWriter(src.value,'text/plain;charset=utf-8',stem+'-reviewed.'+extension);keepText();toast('Exported '+stem+'-reviewed.'+extension+'.');
};
