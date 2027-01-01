// ---------- Quiz view: check your knowledge ----------
// Quick checks of ten questions on one topic, and a list of missed questions to try again. The questions are in quiz.js.
// Questions from the writer's own document come from quiz-document.js. They're never saved or added to the mistakes.
// Progress is only two lists of question IDs and the level, kept in this browser while Remember settings on this device is on. It has
// its own key, so another tab that saves a setting can't replace it. Stored values are untrusted and are checked.
const QUIZ_KEY='docstylelens.quiz',QUIZ_LENGTH=10;
const QUIZ_KINDS={choose:'Choose the best answer',find:'Find the problem',judge:'Exception or error?',repair:'Repair the API file',wording:'Choose the better wording',advice:'Choose the advice that applies'};
const quizById=new Map(QUIZ_QUESTIONS.map(q=>[q.id,q])),quizTopic=id=>QUIZ_TOPICS.find(t=>t.id===id);
let quizRight=new Set(),quizMissed=new Set(),quizLevel='beginner',quizRun=null,quizSource=null;
function quizLoad(){
 quizRight=new Set();quizMissed=new Set();
 try{
  const v=JSON.parse(storeArea().getItem(QUIZ_KEY)),ids=x=>new Set(Array.isArray(x)?x.filter(id=>quizById.has(id)):[]);
  if(storeOn&&v?.version===1){quizMissed=ids(v.missed);quizRight=ids(v.right);for(const id of quizMissed)quizRight.delete(id);quizLevel=v.level==='advanced'?'advanced':'beginner'}
 }catch{}
}
// Saves the progress, or removes it when settings aren't remembered. A blocked or full store keeps it for this session.
function quizSave(){
 try{
  const area=storeArea();
  if(storeOn&&(quizRight.size||quizMissed.size))area.setItem(QUIZ_KEY,JSON.stringify({version:1,right:[...quizRight],missed:[...quizMissed],level:quizLevel}));else area.removeItem(QUIZ_KEY);
 }catch{}
}
globalThis.addEventListener?.('storage',e=>{if(e.key===QUIZ_KEY&&storeOn){quizLoad();quizHome()}});

const quizText=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`(.+?)`/g,'<code>$1</code>').replace(/\[\[(.+?)\]\]/g,'<u>$1</u>');
const quizShuffle=list=>{list=[...list];for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list};
const quizName=()=>quizRun.what==='mistakes'?'Practice my mistakes':quizRun.what==='document'?'Learn from my document · '+$('documentLabel').textContent:quizTopic(quizRun.what).name;
const quizPlace=f=>f.location||'Line '+f.line;
const quizRule=q=>q.rule?'<button type=button class=link-button data-quizrule="'+q.rule+'">'+esc(db.rules[q.rule].title)+' ('+q.rule+')</button>':'';
function quizShow(part){for(const id of ['quizHome','quizQuestion','quizResults'])$(id).hidden=id!==part}
function quizFocus(id){$('workspace').scrollTop=0;$(id).focus?.({preventScroll:true})}

// The findings that are still open in Review, as possible questions. A review that's out of date has none.
function quizCandidates(){
 if(!result||reviewOutdated())return [];
 const keys=ignoreKeys();return QuizDocument.candidates(result.findings,{usable:f=>!isIgnored(f,keys),quick:quickReplacement});
}
function quizDocument(){
 const n=QuizDocument.count(quizCandidates()),open=!!src.value.trim(),ready=open&&result&&!reviewOutdated();
 $('quizDocumentText').innerHTML=!open?'Open a document in Review first. Then you can answer questions about your own sentences.':'<b>'+esc($('documentLabel').textContent)+'</b> · '+
  (!ready?'Review the document again in Review to get questions about the current text.':n?n+(n===1?' question':' questions')+' from the findings in your document. The document isn’t changed.':'No finding is left that makes a good question. Choose a topic above, or open another document in Review.');
 $('quizDocumentStart').hidden=!n;$('quizDocumentOpen').hidden=!!n;$('quizDocumentOpen').textContent=open?'Go to Review':'Open a document';
}
function quizHome(){
 // Another document is open, or the document was cleared, so its text leaves this view too.
 if(quizSource&&quizSource!==comparison){quizSource=null;if(!quizRun||quizRun.what==='document'){quizRun=null;$('quizBody').innerHTML=$('quizFeedback').innerHTML=$('quizResultBody').innerHTML='';quizShow('quizHome')}}
 quizDocument();
 const card=t=>{
  const all=QUIZ_QUESTIONS.filter(q=>q.t===t.id&&q.level===quizLevel),n=all.filter(q=>quizRight.has(q.id)).length,seen=n||all.some(q=>quizMissed.has(q.id));
  return '<article class="view-card quiz-topic is-'+t.id+'"><h3>'+esc(t.name)+'</h3><p>'+esc(t.text)+'</p><ul class=quiz-tags aria-label="Examples of what it covers">'+t.tags.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><span class=grow></span>'+
   '<p class=quiz-score><span>'+(seen?'Answered correctly':'Not started')+'</span><b>'+n+' of '+all.length+'</b></p><div class=quiz-bar aria-hidden=true><i style="width:'+n/all.length*100+'%"></i></div>'+
   '<button class=primary data-quiz='+t.id+' aria-label="Start a quick check: '+esc(t.name)+'">Start a quick check</button></article>';
 };
 $('quizTopics').innerHTML=[...new Set(QUIZ_TOPICS.map(t=>t.group))].map(g=>'<section class=quiz-group><h2>'+esc(g)+'</h2><div class=quiz-cards>'+QUIZ_TOPICS.filter(t=>t.group===g).map(card).join('')+'</div></section>').join('');
 for(const [id,level] of [['quizBeginner','beginner'],['quizAdvanced','advanced']])$(id).setAttribute?.('aria-pressed',quizLevel===level);
 const n=quizMissed.size;
 $('quizMistakesText').textContent=n?n+(n===1?' question':' questions')+' to try again, from all topics and both levels. A question leaves this list when you answer it correctly.':'Questions that you answer incorrectly wait here, so you can try them again.';
 $('quizMistakes').disabled=!n;
 $('quizKept').textContent=(remembering()?'Your progress is kept only in this browser.':'Your progress lasts until you close this page.');
 $('quizReset').hidden=!n&&!quizRight.size;
}
// New questions come first, then missed ones, and then the ones that were answered correctly.
function quizPick(what){
 if(what==='document')return QuizDocument.questions(quizCandidates(),quizShuffle);
 if(what==='mistakes')return quizShuffle([...quizMissed].map(id=>quizById.get(id))).slice(0,QUIZ_LENGTH);
 const rank=q=>quizRight.has(q.id)?2:quizMissed.has(q.id)?1:0;
 return quizShuffle(quizShuffle(QUIZ_QUESTIONS.filter(q=>q.t===what&&q.level===quizLevel)).sort((a,b)=>rank(a)-rank(b)).slice(0,QUIZ_LENGTH));
}
function quizStart(what){
 const list=what==='mistakes'||what==='document'||quizTopic(what)?quizPick(what):[];if(!list.length)return false;
 if(what==='document')quizSource=comparison;
 quizRun={what,i:0,pick:-1,done:false,results:[],list:list.map(q=>({q,choices:q.kind==='find'?q.parts:q.kind==='judge'?[...q.a].sort():quizShuffle(q.a)}))};
 quizAsk();return true;
}
const quizCorrect=({q,choices},i)=>q.kind==='find'?choices[i]?.startsWith('*')===true:choices[i]===q.a[0];
function quizAsk(){
 const {q}=quizRun.list[quizRun.i],n=quizRun.list.length;quizRun.pick=-1;quizRun.done=false;quizShow('quizQuestion');
 $('quizCount').textContent='Question '+(quizRun.i+1)+' of '+n;$('quizProgress').innerHTML='<i style="width:'+quizRun.i/n*100+'%"></i>';
 $('quizTopicName').textContent=q.finding?'Your document · '+quizPlace(q.finding):quizTopic(q.t).name+' · '+(q.level==='advanced'?'Advanced':'Beginner');$('quizPrompt').innerHTML=quizText(q.q);$('quizKind').textContent=QUIZ_KINDS[q.kind]+(q.version?' · OpenAPI '+q.version:q.finding?' · '+SOURCES[q.finding.authority][1]:'');
 $('quizFeedback').innerHTML='';$('quizNext').textContent='Check answer';$('quizNext').disabled=true;
 quizBody();quizFocus('quizPrompt');
}
// Draws the choices. After the answer is checked, the correct one and the chosen one are marked in words, not only in color.
function quizBody(){
 const item=quizRun.list[quizRun.i],{q,choices}=item,{pick,done}=quizRun;
 const state=i=>!done?'':quizCorrect(item,i)?' is-right':i===pick?' is-wrong':'';
 const mark=i=>!state(i)?'':'<span class=quiz-mark>'+(state(i)===' is-wrong'?'✗ Your answer':i===pick?'✓ Your answer':'✓ Correct answer')+'</span>';
 // A problem of several words has several correct parts. Only the chosen one, or else the first one, gets the label.
 const first=choices.findIndex((c,i)=>quizCorrect(item,i)),label=i=>i===pick||i===first&&!quizCorrect(item,pick)?mark(i):'';
 const sample=!q.sample?'':q.code?'<pre class=quiz-sample>'+esc(q.sample)+'</pre>':'<p class=quiz-sample>'+quizText(q.sample)+'</p>';
 $('quizBody').innerHTML=q.kind==='find'?
  '<div class="quiz-parts'+(q.lines?' is-lines':'')+(q.code?' is-code':'')+'" role=group aria-labelledby=quizPrompt>'+choices.map((p,i)=>'<button type=button class="quiz-part'+state(i)+'" data-quizpart='+i+' aria-pressed='+(i===pick)+(done?' disabled':'')+'><span>'+esc(p.replace(/^\*/,''))+'</span>'+label(i)+'</button>').join('')+'</div>':
  sample+'<fieldset class=quiz-choices aria-labelledby=quizPrompt>'+choices.map((c,i)=>'<label class="quiz-choice'+state(i)+'"><input type=radio name=quizChoice value='+i+(i===pick?' checked':'')+(done?' disabled':'')+'><span>'+(q.kind==='repair'?'<code>'+esc(c)+'</code>':quizText(c))+'</span>'+mark(i)+'</label>').join('')+'</fieldset>';
}
function quizChoose(i){if(!quizRun||quizRun.done)return;quizRun.pick=i;$('quizNext').disabled=false}
function quizCheck(){
 const item=quizRun.list[quizRun.i],{q}=item,ok=quizCorrect(item,quizRun.pick);
 quizRun.done=true;quizRun.results.push({q,ok});
 if(!q.finding){(ok?quizRight:quizMissed).add(q.id);(ok?quizMissed:quizRight).delete(q.id);quizSave();quizHome()}
 quizBody();
 $('quizFeedback').innerHTML='<div class="quiz-why'+(ok?' is-ok':'')+'"><h2 id=quizVerdict tabindex=-1>'+(ok?'Correct':'Not quite')+'</h2><p>'+quizText(q.why)+'</p><small>'+
  (q.rule?quizRule(q)+(db.rules[q.rule].reference?' · <a target="_blank" rel="noopener noreferrer" href="'+esc(q.finding?.reference||db.rules[q.rule].reference)+'">Published guidance ↗</a>':''):'General practice')+(q.finding?' · <button type=button class=link-button data-quizfinding='+quizRun.i+'>Show in Review</button>':'')+'</small></div>'+
  (q.finding?'<label class=quiz-skip><input type=checkbox name=quizSkip> This finding isn’t right for my text. Don’t count this question.</label>':'');
 $('quizNext').textContent=quizRun.i+1<quizRun.list.length?'Next question':'See results';
 // Focus moves to the verdict, so a screen reader reads it, and the next Tab stops are its links and the button.
 $('quizFeedback').querySelector?.('#quizVerdict')?.focus({preventScroll:true});$('quizNext').scrollIntoView?.({block:'nearest'});
}
function quizFinish(){
 const {results,what}=quizRun,own=what==='document',counted=results.filter(r=>!r.skip),n=counted.length,ok=counted.filter(r=>r.ok).length,missed=counted.filter(r=>!r.ok),left=results.length-n;quizShow('quizResults');
 const note=own?(left?left+(left===1?' question isn’t':' questions aren’t')+' counted, because you said that the finding isn’t right for your text. ':'')+'Your document isn’t changed. To fix these sentences, go to Review.':
  missed.length?'The questions that you missed are saved under Practice my mistakes.':'You answered every question correctly.';
 $('quizResultName').textContent=quizName();$('quizResultTitle').textContent=!n?'No questions counted':ok===n?'All correct':ok>=n*.6?'Good work':'A good start';
 $('quizResultBody').innerHTML='<section class="view-card quiz-row"><span class=quiz-total>'+ok+' of '+n+'</span><p>'+note+'</p></section>'+
  (missed.length?'<section class=view-card><h2>What to study next</h2><ul class=quiz-list>'+missed.map(({q})=>'<li><span>'+quizText(own?q.fix:q.why)+(q.rule?'<br>'+quizRule(q):'')+'</span>'+(own?'<span class=muted>'+esc(quizPlace(q.finding))+'</span>':'')+'</li>').join('')+'</ul></section>':'')+
  '<section class=view-card><h2>Your answers</h2><ul class=quiz-list>'+results.map(({q,ok,skip})=>'<li><span class='+(skip?'muted':ok?'quiz-yes':'quiz-no')+' aria-hidden=true>'+(skip?'–':ok?'✓':'✗')+'</span><span>'+quizText(own?q.show:q.q)+(q.rule?'<br><small class=muted>'+(own?esc(quizPlace(q.finding))+' · ':'')+esc(db.rules[q.rule].title)+'</small>':'')+'</span><span class=muted>'+(skip?'Not counted':ok?'Correct':'Missed')+'</span></li>').join('')+'</ul></section>'+
  '<p class=tools>'+(own?'<button class=primary data-quizreview>Fix these in Review</button><button data-quiz=document>Try again</button>':(quizMissed.size?'<button class=primary data-quiz=mistakes>Practice my mistakes</button>':'')+(what==='mistakes'?'':'<button data-quiz='+what+'>Check this topic again</button>'))+'<button data-quizhome>Choose a topic</button></p>'+
  (own?'<p class=quiz-note>These questions and answers aren’t saved, because they contain text from your document.</p>':'');
 quizRun=null;quizFocus('quizResultTitle');
}
// Opens Review, at one finding when it's still there. The question stays open, so the writer can come back to it.
function quizReview(f){
 goRoute('review',()=>{
  if(!src.value.trim())return;
  showPane('findings');const all=f&&result?.findings||[],now=all.find(x=>findingKey(x)===findingKey(f))||all.find(x=>x.id===f.id&&x.before===f.before&&x.context===f.context);
  if(now){findingFilter=new Set();$('findingSearch').value='';if(docMode!=='review')setDocMode('review');render();selectFinding(now,{scrollDocument:true});focusFindings()}
  else if(f)toast('This finding is no longer in the review. The text changed, or the finding was fixed.');
 });
}
function quizClose(){quizRun=null;quizHome();quizShow('quizHome');quizFocus('quizTitle')}
$('quizForm').onsubmit=e=>{
 e.preventDefault();if(!quizRun||quizRun.pick<0)return;
 if(!quizRun.done)quizCheck();else if(++quizRun.i<quizRun.list.length)quizAsk();else quizFinish();
};
$('quizBody').onchange=e=>{if(e.target.name==='quizChoice')quizChoose(Number(e.target.value))};
$('quizFeedback').onchange=e=>{if(e.target.name==='quizSkip'&&quizRun?.done)quizRun.results.at(-1).skip=e.target.checked};
$('viewQuiz').onclick=e=>{
 const b=e.target.closest?.('button')||e.target,d=b.dataset||{};
 if(d.quiz){if(!quizStart(d.quiz)&&d.quiz==='document'){quizClose();toast('Your document has no more questions. Review it again, or choose a topic.')}}
 else if(d.quizreview!==undefined)quizReview();
 else if(d.quizfinding!==undefined)quizReview(quizRun?.list[Number(d.quizfinding)]?.q.finding);
 else if(d.quizpart!==undefined){quizChoose(Number(d.quizpart));$('quizBody').querySelectorAll?.('[data-quizpart]').forEach(x=>x.setAttribute('aria-pressed',x===b))}
 else if(d.quizlevel){quizLevel=d.quizlevel;quizSave();quizHome()}
 else if(d.quizrule)openRule(d.quizrule);
 else if(d.quizhome!==undefined)quizClose();
};
$('quizReset').onclick=()=>{
 if(!confirm('Reset your progress? Your scores and your list of mistakes are deleted.'))return;
 quizRight.clear();quizMissed.clear();quizSave();quizClose();toast('Progress reset.');
};
quizLoad();quizHome();
