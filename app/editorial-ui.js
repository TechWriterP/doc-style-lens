// Context checks run with every review unless they are turned off in Settings. Their status is in Coverage.
// The scan also builds writer assessment questions for the JSON report; the browser does not ask or record answers.
// The removed sign-off feature is preserved in archive/history/signoff-implementation.
let contextChecks=true;
// True when the current review used the Microsoft guide, whatever the settings are now.
const reviewedMicrosoft=()=>result.checks.some(id=>id.startsWith('MSWSG-'));
const contextUnused=()=>'Context checks use Microsoft rules, so they run only when Microsoft is one of your style guides.';
function autoContext(){
 if(!result)return;
 if(!reviewedMicrosoft()){$('contextStatus').textContent=contextUnused();return}
 try{Editorial.scan(result,db,src.value,imported,{patterns:contextChecks})}catch(e){$('contextStatus').textContent=e.message}
}
$('contextAuto').onchange=e=>{contextChecks=e.target.checked!==false;settingsChanged('Context checks turned '+(contextChecks?'on':'off'));editorialControls()};
function clearEditorial(){
 $('runContext').disabled=true;$('contextChecks').textContent='';
 $('contextStatus').textContent=!usesGuide('Microsoft')?contextUnused():contextChecks?'Context checks run with every review. Click Review content to see them.':'Context checks are off in Settings. Review content, and then click Run context checks.';
}
function editorialControls(){
 const r=result?.editorialReview;
 $('runContext').hidden=contextChecks||!!result&&!reviewedMicrosoft();$('runContext').disabled=!r||r.patterns||reviewOutdated();
 if(!settingsStale&&r&&textStale())$('contextStatus').textContent=contextChecks?'Text changed. Context checks run with every review. Re-run the review to update them.':'Text changed. Re-run the review, and then click Run context checks.';
 else if(settingsStale&&r)$('contextStatus').textContent=contextChecks?'Context checks are on. Re-run the review to include them.':'Context checks are off in Settings. Re-run the review to remove their findings.';
 $('showContextFindings').disabled=!r?.checks.some(c=>c.candidates);$('showContextFindings').title=$('showContextFindings').disabled?'No context findings in this review':'Show context findings in Review';
}
function editorialPanel(){
 const r=result?.editorialReview;if(!r)return;
 // Plain-language results. Not applicable names what the document lacks.
 const missing={'Procedure introductions':'No procedure introductions in this document','Repeated adjacent actions':'No numbered steps in this document','Sibling list phrasing':'No lists in this document','Actions across UI locations':'No numbered steps in this document'};
 $('contextChecks').innerHTML=r.checks.map(c=>{
  const [text,cls]=c.status==='Off in Settings'?['Off in Settings','is-na']:c.status==='Not applicable'?[missing[c.label]||'Doesn’t apply to this document','is-na']:c.candidates?[c.candidates+(c.candidates===1?' finding':' findings')+(c.alreadyReported?' · '+c.alreadyReported+' already found by rules':''),'is-found']:['Checked, no issues'+(c.alreadyReported?' · '+c.alreadyReported+' already found by rules':''),'is-ok'];
  return '<li><span>'+esc(c.label)+'</span><span class="cov-tag '+cls+'">'+esc(text)+'</span></li>';
 }).join('');
 const added=r.checks.reduce((n,c)=>n+c.candidates,0);
 $('contextStatus').textContent=!r.patterns?'Context checks are off in Settings. Click Run context checks to run them for this review.':added?added+' context '+(added===1?'finding':'findings')+' added to the Findings list.':'No context findings in this document.';
}
$('runContext').onclick=()=>{
 try{
  if(!result)throw Error('Review the current text first.');
  if(result.editorialReview?.patterns)return;
  // Rebuild the contextual review with patterns.
  delete result.editorialReview;Editorial.scan(result,db,src.value,imported,{patterns:true});
  reviewRevision++;invalidateWriter();invalidateWordExport();render();editorialPanel();editorialControls();
 }catch(e){$('contextStatus').textContent=e.message}
};
