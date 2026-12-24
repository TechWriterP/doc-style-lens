// Compare mode: the review copy against the original text, showing approved changes and typed edits.
// An approved change can be undone on its own; a typed edit can be restored to the original text.
// DOM methods are optional-chained because the automated suites run this script against plain objects.
let comparison=null,compareLayout='inline',compareOnly=false,compareHunks=[],compareAt=-1,compareCard=null;
function syncComparison(){if(comparison&&comparison.text!==src.value)Compare.typed(comparison,src.value)}
// Undo of the last approval or an Accept all set: restore the labels that the approval replaced.
function unapproveComparison(h){
 if(!comparison)return;const e=h.event;
 Compare.edit(comparison,e.start,e.start+e.after.length,e.before,h.replaced||[{kind:'typed',len:e.before.length}],e.sequence);
}
const compareLookup=seq=>{const e=changeEvents.find(x=>x.sequence===seq&&x.status==='Applied');return e?{before:e.before,after:e.after}:null};
function renderCompare(){
 compareHunks=comparison?(syncComparison(),Compare.hunks(comparison,compareLookup)):[];
 const n=compareHunks.length;$('compareCount').textContent=n?String(n):'';$('compareCount').hidden=!n;
 // Without a label, the count joins the button name as "Compare14".
 if(n)$('modeCompare').setAttribute?.('aria-label','Compare, '+n+(n===1?' change':' changes'));else $('modeCompare').removeAttribute?.('aria-label');
 $('modeCompare').title='Compare with the original text (C)'+(n?' · '+n+(n===1?' change':' changes'):'');
 if(docMode!=='compare')return;
 if(!comparison){$('compareSummary').textContent='Nothing to compare yet. Review content first.';$('compareBody').innerHTML='';$('comparePos').textContent='';return}
 const approved=compareHunks.filter(h=>h.kind==='approved').length,typed=compareHunks.filter(h=>h.kind==='typed').length,mixed=n-approved-typed;
 $('compareSummary').textContent=n?n+(n===1?' change':' changes')+' · '+approved+' approved · '+typed+' typed'+(mixed?' · '+mixed+' combined':'')+' · compared with the original text':'No changes from the original text.';
 if(previewOn){
  // Formatted comparison: both sides go through the same safe Markdown renderer as Preview mode.
  const format=/\.txt$/i.test(filename)||imported?.format==='TXT'?'TXT':'Markdown';
  $('compareBody').innerHTML=Compare.formatted(comparison,compareHunks,t=>Preview.render(t,{format}));
  if(typeof keyboardScroll==='function')keyboardScroll($('compareBody'));
 }else $('compareBody').innerHTML=Compare.render(comparison,compareHunks,{layout:compareLayout,only:compareOnly});
 $('compareOnly').disabled=previewOn;$('compareOnly').title=previewOn?'Not available in Preview: formatted text is shown in full.':'';
 for(const [id,layout] of Object.entries(compareLayouts)){$(id).disabled=previewOn;$(id).title=previewOn?'Preview shows the formatted comparison side by side. Turn off Preview to choose a layout.':''}
 compareAt=Math.min(compareAt,n-1);markChange();
}
function markChange(){
 const n=compareHunks.length;$('comparePos').textContent=n?(compareAt>=0?'Change '+(compareAt+1)+' of '+n:n+(n===1?' change':' changes')):'';
 $('comparePrev').disabled=$('compareNext').disabled=!n;
 for(const el of document.querySelectorAll?.('#compareBody .is-current')||[])el.classList.remove('is-current');
 for(const el of document.querySelectorAll?.('#compareBody [data-hunk="'+compareAt+'"]')||[])el.classList.add('is-current');
}
function moveChange(step){
 const n=compareHunks.length;if(!n)return;
 compareAt=compareAt<0?(step>0?0:n-1):(compareAt+step+n)%n;closeComparePopover();markChange();
 const el=document.querySelector?.('#compareBody [data-hunk="'+compareAt+'"]');el?.scrollIntoView?.({block:'center',behavior:'smooth'});el?.focus?.({preventScroll:true});
}
// ---------- Change card ----------
function compareEvent(h){return h.kind==='approved'?changeEvents.find(x=>x.sequence===h.seq)||null:null}
function undoBlocked(h,e){
 if(!e||e.status!=='Applied'||!changeHistory.some(x=>x.event===e))return 'This change is no longer in the approval history.';
 if(h.ins!==e.after)return 'This change was edited later. Edit the passage in Edit mode.';
 return '';
}
function openCompareCard(i,anchor){
 const h=compareHunks[i];if(!h)return;
 compareAt=i;markChange();compareCard={h,anchor};
 const e=compareEvent(h),rule=e?.rule?db.rules[e.rule]:null,visible=t=>esc(t).replace(/ {2,}/g,m=>'·'.repeat(m.length)).replaceAll('\n','↵');
 $('compareCardTitle').textContent=h.kind==='typed'?'Typed edit':h.kind==='mixed'?'Combined change':rule?rule.title:e?.kind==='Rewrite'?'Passage rewrite':'Approved change';
 $('compareCardMeta').textContent=h.kind==='typed'?'Typed in Edit mode · not linked to a rule':h.kind==='mixed'?'Approved changes and typing in the same passage':[e?.rule,e?.rule?(e.rule.startsWith('ORG-')?'Team':rule?.authority):'',e?'Approved with '+(e.approval==='Preview and approve'?'preview and approve':e.approval||'approval'):''].filter(Boolean).join(' · ');
 $('compareCardSwap').className='compare-swap'+(h.kind==='approved'?'':' cmp-'+h.kind);$('compareCardSwap').innerHTML='<del>'+(h.del?visible(h.del):'∅')+'</del> → <ins>'+(h.ins?visible(h.ins):'[removed]')+'</ins>';
 $('compareCardWhy').textContent=h.kind==='approved'?rule?.guidance||'':h.kind==='typed'&&wordSession?'Typed edits cannot become Word tracked changes.':'';
 let label='Undo this change',note='',blocked='';
 if(h.kind==='typed'){label='Restore original text';note='Restoring replaces your typing with the original text.'}
 else if(h.kind==='mixed')blocked='This passage has approved changes and typing. Edit it in Edit mode.';
 else{blocked=undoBlocked(h,e);if(!blocked&&e.before!==h.del)note='Undo restores “'+e.before+'”, the text before this change.'}
 $('compareUndo').textContent=label;$('compareUndo').disabled=!!blocked;$('compareCardNote').textContent=blocked||note;
 const r=anchor?.getBoundingClientRect?.(),pop=$('comparePopover');
 if(r&&pop.style){pop.style.left=Math.max(8,Math.min(r.left,(globalThis.innerWidth||1200)-360))+'px';pop.style.top=Math.min(r.bottom+8,(globalThis.innerHeight||800)-260)+'px'}
 pop.hidden=false;$(blocked?'compareClose':'compareUndo').focus?.();
}
function closeComparePopover(returnFocus=false){
 if($('comparePopover').hidden===false){$('comparePopover').hidden=true;if(returnFocus)compareCard?.anchor?.focus?.()}
 compareCard=null;
}
// Remove one approval from the history. Later approvals keep their text; their offsets shift when they follow
// the undone change, and their snapshots are rebuilt while the history is an unbroken chain, so Word tracked
// changes stay exact.
function removeApproval(idx){
 const removed=changeHistory[idx],k=removed.event,delta=k.before.length-k.after.length,later=changeHistory.slice(idx+1);
 let rs=k.start,re=k.start+k.after.length;
 const moves=later.map(h=>{const j=h.event;if(j.end<=rs){const d=j.after.length-(j.end-j.start);rs+=d;re+=d;return [j.start,j.end]}if(j.start>=re)return [j.start+delta,j.end+delta];return null});
 if(moves.includes(null))throw Error('A later approved change overlaps this one. Undo that change first.');
 const continuous=later.every((h,i)=>h.beforeSource===(i?later[i-1].afterSource:removed.afterSource));
 let text=removed.beforeSource;
 later.forEach((h,i)=>{
  h.event.start=moves[i][0];h.event.end=moves[i][1];
  if(continuous){h.beforeSource=text;text=text.slice(0,h.event.start)+h.event.after+text.slice(h.event.end);h.afterSource=text}
 });
 changeHistory.splice(idx,1);
}
function undoCompareChange(){
 const h=compareCard?.h;if(!h)return false;
 try{
  syncComparison();
  if(h.kind==='typed'){
   Compare.edit(comparison,h.start,h.end,h.del,h.del?[{kind:'base',base:h.delStart,len:h.del.length}]:[]);
   closeComparePopover();src.value=comparison.text;run();toast('Original text restored. Findings refreshed.');
  }else{
   const e=compareEvent(h),blocked=h.kind==='mixed'?'Edit this passage in Edit mode.':undoBlocked(h,e);if(blocked)throw Error(blocked);
   const idx=changeHistory.findIndex(x=>x.event===e),entry=changeHistory[idx];
   removeApproval(idx);
   Compare.edit(comparison,h.start,h.end,e.before,entry.replaced||[{kind:'typed',len:e.before.length}],e.sequence);
   e.status='Undone';closeComparePopover();src.value=comparison.text;run();writerStatus();wordStatus();toast('Change undone. Findings refreshed.');
  }
  setDocMode('compare');
  const next=Math.min(h.index,compareHunks.length-1);if(next>=0){compareAt=next;markChange();document.querySelector?.('#compareBody [data-hunk="'+next+'"]')?.focus?.({preventScroll:true})}
  return true;
 }catch(err){$('compareCardNote').textContent=err.message;return false}
}
$('compareUndo').onclick=undoCompareChange;
$('compareClose').onclick=()=>closeComparePopover(true);
$('compareBody').onclick=e=>{const el=e.target.closest?.('[data-hunk]')||(e.target.dataset?.hunk!==undefined?e.target:null);if(el)openCompareCard(Number(el.dataset.hunk),el)};
$('compareBody').onkeydown=e=>{const el=e.target.closest?.('[data-hunk]');if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault?.();openCompareCard(Number(el.dataset.hunk),el)}};
document.addEventListener?.('click',e=>{if($('comparePopover').hidden===false&&!e.target.closest?.('#comparePopover,[data-hunk]'))closeComparePopover()});
// Layouts: Inline and Side by side show the source text. With Preview on, the comparison is formatted Markdown, side by side.
const compareLayouts={compareInline:'inline',compareSide:'side'};
$('compareInline').onclick=$('compareSide').onclick=e=>{
 compareLayout=compareLayouts[e.target.closest?.('button')?.id||e.target.id]||'inline';
 for(const [id,layout] of Object.entries(compareLayouts))$(id).setAttribute?.('aria-pressed',String(compareLayout===layout));
 closeComparePopover();renderCompare();
};
$('compareOnly').onchange=e=>{compareOnly=!!e.target.checked;closeComparePopover();renderCompare()};
$('comparePrev').onclick=()=>moveChange(-1);
$('compareNext').onclick=()=>moveChange(1);
