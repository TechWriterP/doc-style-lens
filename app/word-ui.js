// Export: the Word copy, the review copy, and reports. The Export view and the header Export menu put the main
// export for the open file first: the Word copy for an imported Word file, the review copy otherwise.
let wordSession=null;
function invalidateWordExport(){$('wordReport').innerHTML='';$('wordReport').hidden=true;wordStatus()}
const fileStem=()=>(filename||'docstylelens').replace(/^.*[\\/]/,'').replace(/\.[^.]*$/,'');
// Text files keep their type. Other files become a Markdown review copy.
const copyExtension=()=>/\.txt$/i.test(filename)?'txt':'md';
const copyName=()=>fileStem()+'-reviewed.'+copyExtension();
const wordName=()=>fileStem()+'-reviewed.docx';
// The ignore keys cover the whole review, so build them once for the list.
const openFindings=()=>{const keys=ignoreKeys();return (result?.findings||[]).filter(f=>!isIgnored(f,keys))};
// Current changes against the original Word text, from Compare: approved changes, typed edits, and both combined.
function wordChanges(){
 syncComparison();
 return comparison?Compare.hunks(comparison,compareLookup):[];
}
function wordStatus(){
 const docx=!!wordSession,changes=docx?wordChanges():[],approved=changes.filter(h=>h.kind==='approved').length,typed=changes.length-approved,open=openFindings().length;
 $('viewExport').dataset.source=docx?'docx':'text';
 $('exportWordCard').hidden=!docx;$('exportWordSlim').hidden=docx;
 $('copyCard').className='export-card'+(docx?' is-slim':' is-main');
 $('copyTitle').textContent=docx?'Markdown review copy':'Review copy';
 $('copyDescription').textContent=docx?'The revised text without Word formatting.':'Your revised text with every approved change and your typing. To see what changed, use Compare in the Review view.';
 $('saveCopy').className=docx?'':'primary';$('exportCopyText').hidden=docx;
 $('copyFileName').textContent=copyName();$('wordFileName').textContent=docx?wordName():'';
 $('wordTrackedHint').textContent=!changes.length?'No changes yet':[approved?approved+(approved===1?' approved change':' approved changes'):'',typed?typed+(typed===1?' typed edit':' typed edits'):''].filter(Boolean).join(' and ');
 $('wordCommentsHint').textContent=result?open+(open===1?' finding, on its paragraph':' findings, each on its paragraph'):'Review content to include findings';
 $('exportWord').disabled=!docx||!result||reviewOutdated();
 $('wordState').textContent=!docx?'':!result?'Click Review content first. The Word copy uses the current findings.':reviewOutdated()?staleWhat()+' Click Review content first. The Word copy uses the current findings.':'';
 // Header menu: the main export for the open file carries the Command+S or Ctrl+S hint.
 $('exportMenuWord').hidden=!docx;$('exportMenuWordName').textContent=docx?'Tracked changes and comments · '+wordName():'';
 $('exportMenuCopyName').textContent=(docx?'Markdown · ':'')+copyName();
 $('exportMenuWordKey').hidden=!docx;$('exportMenuCopyKey').hidden=docx;
 const ignored=(result?.findings||[]).length-open;$('ignoredCount').textContent=String(ignored);
 $('reportScope').textContent=!result?'Review content to export reports.':$('reportIgnored').checked?'Reports contain all '+result.findings.length+' findings'+(ignored?', including '+ignored+' you ignored, marked as ignored.':'.'):'Reports contain the '+open+' findings you haven’t ignored.';
}
// Plain-language reasons for changes that Word cannot track.
function wordReason(reason){
 const plain=[[/character formatting/,'the text mixes different formatting in Word'],[/crosses paragraphs|no supported Word anchor/,'the change spans more than one Word paragraph'],[/Multiline/,'the change adds or removes line breaks'],[/generated Markdown|unmapped characters/,'the change touches Markdown that isn’t in the Word file'],[/overlap/,'it overlaps another change in Word'],[/fields, hyperlinks|structured content/,'the paragraph has fields, links, comments, or other special content'],[/mapped exactly/,'the paragraph can’t be matched exactly in Word']];
 return (plain.find(([re])=>re.test(reason))||[0,reason.replace(/\.$/,'').toLowerCase()])[1];
}
// Build an approval chain from the Compare changes, in order, against the original Word text. A pure insertion
// also covers the neighboring word, because Word tracks a replacement of existing text.
function wordHistory(changes){
 if(!comparison||comparison.baseline!==wordSession.doc.text)throw Error('The original text no longer matches the Word file. Open the Word file again.');
 const base=comparison.baseline,history=[];let text=base;
 changes.forEach((h,i)=>{
  let start=h.start,before=h.del,after=h.ins;
  if(!before){
   const lo=i?changes[i-1].delStart+changes[i-1].del.length:0,hi=i<changes.length-1?changes[i+1].delStart:base.length;
   let k=h.delStart,e=h.delStart;while(k>lo&&!/\s/.test(base[k-1]))k--;
   if(k===h.delStart)while(e<hi&&!/\s/.test(base[e]))e++;
   if(k===h.delStart&&e===h.delStart){if(k>lo)k--;else if(e<hi)e++}
   before=base.slice(k,e);after=base.slice(k,h.delStart)+after+base.slice(h.delStart,e);start-=h.delStart-k;
  }
  const approval=h.kind==='approved'?changeEvents.find(x=>x.sequence===h.seq):null,label={typed:'Typed edit',mixed:'Combined change'}[h.kind];
  const event={sequence:i+1,status:'Applied',start,end:start+before.length,before,after,kind:approval?.kind||label,rule:approval?.rule,authority:approval?.authority,origin:approval?.origin,reference:approval?.reference,approval:approval?.approval,label};
  const beforeSource=text;text=text.slice(0,start)+after+text.slice(start+before.length);history.push({beforeSource,afterSource:text,event});
 });
 if(text!==src.value)throw Error('The changes could not be matched to the review copy. Open the Word file again.');
 return history;
}
async function exportWordCopy(){
 const session=wordSession,source=src.value,findings=openFindings();
 if(!session||!result||reviewOutdated()){$('wordState').textContent=!session?'Open a Word file first.':reviewOutdated()?staleWhat()+' Click Review content first. The Word copy uses the current findings.':'Click Review content first. The Word copy uses the current findings.';return false}
 const stop=$('wordFallbackStop').checked,tracked=$('wordTracked').checked,author=$('wordAuthor').value||'Doc Style Lens';
 $('exportWord').disabled=true;$('wordReport').hidden=false;$('wordReport').innerHTML='<p>Preparing the Word copy…</p>';
 try{
  const changes=wordChanges(),history=wordHistory(changes);
  const output=await WordExport.prepare(session,history,source,findings,{tracked,comments:$('wordComments').checked,author,fallback:'comment'});
  if(session!==wordSession||source!==src.value)throw Error('The review changed while the Word copy was being prepared. Export it again.');
  const r=output.report,line=n=>{const h=changes[n-1];return h?source.slice(0,h.start).split('\n').length:0};
  const item=x=>{const h=changes[x.sequence-1];return '<li>Line '+line(x.sequence)+' · <del>'+esc(h?.del||'∅')+'</del> → <ins>'+esc(h?.ins||'[removed]')+'</ins> · <span class=word-reason>'+esc(wordReason(x.reason))+'</span></li>'};
  if(stop&&r.fallbackEdits.length){
   $('wordReport').innerHTML='<p><b>Word copy not exported.</b> '+r.fallbackEdits.length+(r.fallbackEdits.length===1?' change can’t':' changes can’t')+' be tracked in Word:</p><ul class=word-fallbacks>'+r.fallbackEdits.map(item).join('')+'</ul><p class=muted>Choose <b>Add it as a comment instead</b>, or undo the change in Compare.</p>';
   return false;
  }
  downloadWriter(output.bytes,'application/vnd.openxmlformats-officedocument.wordprocessingml.document',wordName());
  const kinds=r.trackedSequences.map(n=>changes[n-1]?.kind),approvedTracked=kinds.filter(k=>k==='approved').length,typedTracked=kinds.length-approvedTracked;
  const stat=(n,label)=>'<span><strong>'+n+'</strong>'+label+'</span>';
  $('wordReport').innerHTML='<p><b class=word-ok>Exported '+esc(wordName())+'</b> <span class=muted>· reviewer “'+esc(author)+'”</span></p><div class=word-stats>'+
   (tracked?stat(approvedTracked,approvedTracked===1?'approved change tracked':'approved changes tracked')+stat(typedTracked,typedTracked===1?'typed edit tracked':'typed edits tracked'):'')+
   stat(r.findingComments,r.findingComments===1?'finding comment':'finding comments')+'</div>'+
   (r.fallbackEdits.length?'<div class=word-fallback><b>Added as a comment instead ('+r.fallbackEdits.length+')</b><ul class=word-fallbacks>'+r.fallbackEdits.map(item).join('')+'</ul></div>':'')+
   '<p class=muted>'+(!tracked&&changes.length?'Your changes are listed as comments; the Word text is not revised. ':'')+(r.unmappedFindings.filter(x=>x.rule).length?r.unmappedFindings.filter(x=>x.rule).length+' findings could not be placed on a Word paragraph and were left out. ':'All findings were placed on their paragraphs. ')+'Your original file is unchanged.</p>';
  keepText(source);toast('Exported '+wordName()+'.');
  return true;
 }catch(e){$('wordReport').innerHTML='<p><b>Word copy not exported.</b> '+esc(e.message)+'</p>';return false}
 finally{$('exportWord').disabled=!wordSession||!result}
}
$('exportWord').onclick=exportWordCopy;
for(const id of ['wordTracked','wordComments','wordFallbackComment','wordFallbackStop'])$(id).onchange=invalidateWordExport;
$('wordAuthor').oninput=invalidateWordExport;
$('reportIgnored').onchange=wordStatus;
$('exportCopyText').onclick=()=>copyDocument();
$('openWordFile').onclick=()=>$('file').click();
// The main export for the open file: Command+S or Ctrl+S, and the first item in the Export menu.
function mainExport(){
 if(wordSession&&(!result||reviewOutdated())){toast((reviewOutdated()?staleWhat()+' ':'')+'Click Review content, then export the Word copy.');return false}
 if(wordSession)return exportWordCopy();
 $('saveCopy').onclick();return true;
}
$('exportMenuWord').onclick=()=>{closePopovers();exportWordCopy()};
$('exportMenuCopy').onclick=()=>{closePopovers();$('saveCopy').onclick()};
$('exportMenuText').onclick=()=>{closePopovers();copyDocument()};
$('exportMenuMore').onclick=()=>{closePopovers();goRoute('export')};
