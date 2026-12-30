// Structure tab: which sections the topic has, and which ones it may need.
// The results stay out of the findings, their count, and Accept all. Nothing is added until the writer asks for it.
// DOM methods are optional-chained because the automated suites run this script against plain objects.
let resultTab='findings',structure={type:'',off:new Set(),open:null,single:false},structureTimer=0;
const STRUCTURE_LEVEL={finding:'Finding',suggestion:'Suggestion',question:'Question'};
const STRUCTURE_DISMISS={'STR-RULE-0004':'None needed','STR-RULE-0009':'Cause isn’t known','STR-RULE-0011':'Not needed'};
const structureFormat=()=>previewFormat();
const structureWord=()=>!!wordSession;
function structureReset(){structure={type:'',off:new Set(),open:null,single:false}}
const structureSnapshot=()=>({kind:'structure',was:{...structure,off:new Set(structure.off)}});
function structureRestore(entry){structure={...entry.was,off:new Set(entry.was.off)};structureUpdate();structureFocus()}
function structureReview(){return DocStructure.review(src.value,{type:structure.type,format:structureFormat(),dismissed:structure.off,single:structure.single})}

// ---------- Tabs ----------
function showResults(tab){
 const on=tab==='structure';if(resultTab===(on?'structure':'findings'))return;
 resultTab=on?'structure':'findings';$('findingsPanel').dataset.panel=resultTab;$('structurePanel').hidden=!on;
 for(const [id,sel] of [['resultFindings',!on],['resultStructure',on]]){$(id).setAttribute?.('aria-selected',String(sel));$(id).tabIndex=sel?0:-1}
 if(on)structureUpdate();
}
$('resultFindings').onclick=()=>showResults('findings');
$('resultStructure').onclick=()=>showResults('structure');
$('resultTabs').onkeydown=e=>{
 const at=resultTab==='structure',to={ArrowLeft:!at,ArrowRight:!at,Home:false,End:true}[e.key];if(to===undefined)return;
 e.preventDefault?.();showResults(to?'structure':'findings');$(to?'resultStructure':'resultFindings').focus?.();
};

// ---------- The list ----------
// The list follows the text. In a long document, it waits for a pause in typing.
function structureUpdate(){
 clearTimeout(structureTimer);
 if(resultTab!=='structure'&&!structure.type){structureBadge(0);return}
 if(docMode==='edit'&&src.value.length>30000){structureTimer=setTimeout(structureRender,300);structureTimer?.unref?.()}else structureRender();
}
function structureBadge(n){$('structureCount').hidden=!n;$('structureCount').textContent=n||'';$('resultStructure').setAttribute?.('aria-label',n?'Structure, '+n+' to decide':'Structure')}
const structurePad=(title,body)=>'<div class=str-pad><h2 id=structureHeading tabindex=-1>'+title+'</h2>'+body+'</div>';
function structureTypes(){
 const guess=DocStructure.detect(src.value,structureFormat());
 return '<div class=str-pad><fieldset class=str-types><legend>What kind of topic is this?</legend><p>It looks like <b>'+DocStructure.TYPES[guess.type][0]+'</b>, because '+esc(guess.reason)+'. Confirm the type to see its sections.</p>'+
  Object.entries(DocStructure.TYPES).map(([k,[name,what]])=>'<label><input type=radio name=structureType value="'+k+'"'+(k===guess.type?' checked':'')+'><span><b>'+name+'</b>'+(k===guess.type?' <em>Suggested</em>':'')+'<small>'+what+'</small></span></label>').join('')+
  '</fieldset><button class=primary data-str=confirm>Confirm type</button></div>';
}
function structureRender(){
 clearTimeout(structureTimer);
 const box=$('structurePanel');let html='',n=0;
 if(!src.value.trim())html=structurePad('Add a document first','<p>Open a file, or paste your text. This tab then shows which sections the topic has and which it may need.</p>');
 else if(apiFile())html=structurePad('Structure is for documents','<p>This text is an API file. Review it on the <b>API files</b> page.</p>');
 else if(structureFormat()==='TXT'&&!DocStructure.hasHeadings(src.value))html=structurePad('This text has no headings','<p>Structure uses headings to find the sections of a topic. Open a Word or Markdown version of the document, or paste the text with Markdown headings, such as <code># Title</code>.</p>');
 else{
  const r=structureReview(),several=r.topics.length>1?r.topics:DocStructure.review(src.value,{type:'concept',format:structureFormat(),single:structure.single}).topics;
  if(several.length>1)html=structurePad('This document has '+several.length+' topics','<p>Structure checks one topic at a time, because each topic needs its own sections. To check a topic, open it as its own document. If these are the sections of one topic, check them together.</p><p><button data-str=single>Check as one topic</button></p><ul class=str-topics>'+several.slice(0,30).map(t=>'<li><button class=link-button data-str=go data-line="'+t.line+'">'+esc(t.title)+'</button> <span class=muted>Ln '+t.line+'</span></li>').join('')+'</ul>'+(several.length>30?'<p class=muted>And '+(several.length-30)+' more.</p>':''));
  else if(!structure.type)html=structureTypes();
  else if(structure.type==='other')html=structurePad('Structure isn’t checked','<p>You chose <b>Other</b>, so no sections are suggested.</p><button data-str=change>Change type</button>');
  else{html=structureList(r);n=r.items.filter(DocStructure.open).length}
 }
 structureBadge(n);
 if(resultTab!=='structure')return;
 // Typing redraws the list. Keep the type that the writer picked but hasn't confirmed, the scroll position, and the focus.
 const picked=box.querySelector?.('input[name=structureType]:checked')?.value,top=box.scrollTop,focus=box.contains?.(document.activeElement)?structureFocusKey(document.activeElement):'';
 if(box.dataset.html===undefined||structureRender.last!==html){box.innerHTML=html;structureRender.last=html;box.dataset.html='1';if(picked){const same=box.querySelector?.('input[name=structureType][value="'+picked+'"]');if(same)same.checked=true}box.scrollTop=top}
 if(focus)box.querySelector?.(focus)?.focus?.({preventScroll:true});
}
const structureFocusKey=el=>el.dataset?.str?'[data-str="'+el.dataset.str+'"]'+(el.dataset.id?'[data-id="'+el.dataset.id+'"]':''):el.name==='structureType'?'input[name=structureType][value="'+el.value+'"]':'';
function structureFocus(id=''){
 const box=$('structurePanel');if(resultTab!=='structure')return;
 (id&&box.querySelector?.('[data-str=row][data-id="'+id+'"]')||box.querySelector?.('#structureHeading')||box.querySelector?.('input:checked'))?.focus?.({preventScroll:false});
}
function structureList(r){
 const active=r.items.filter(DocStructure.open),n=active.length;
 if(structure.open===null||structure.open!=='-'&&!active.some(x=>x.id===structure.open))structure.open=active[0]?.id||'-';
 return '<div class=str-head><h2 id=structureHeading tabindex=-1>'+(n?n+(n===1?' thing':' things')+' to decide':'Nothing left to decide')+'</h2><p class=muted>Topic type: <b>'+DocStructure.TYPES[r.type][0]+'</b> · <button class=link-button data-str=change>Change type</button></p></div>'+
  '<ol class=str-list>'+r.items.map(x=>structureRow(x,r)).join('')+'</ol><p class=str-note>This tab checks whether sections exist, not whether their content is right. Read the topic yourself, too.</p>';
}
function structureRow(x,r){
 const rule=db.rules[x.id],bad=DocStructure.open(x),open=bad&&structure.open===x.id,cls=x.state==='ok'?'ok':x.state==='dismissed'?'off':x.state==='todo'?'todo':rule.level;
 const mark={ok:'✓',off:'–',todo:'…',finding:'!',question:'?',suggestion:x.state==='problem'?'i':'+'}[cls],label=x.state==='ok'?'Ln '+x.line:x.state==='dismissed'?'Dismissed':x.state==='todo'?'Needs your text':STRUCTURE_LEVEL[rule.level];
 const head='<span class=str-mark aria-hidden=true>'+mark+'</span><span class=str-name>'+esc(rule.title)+'</span><small>'+(x.state==='ok'?'<span class=visually-hidden>Present, </span>':x.state==='missing'?'<span class=visually-hidden>Missing, </span>':'')+label+'</small>';
 if(x.state==='dismissed')return '<li class="is-off"><div class=str-row>'+head+'</div><button class="link-button str-restore" data-str=restore data-id="'+x.id+'">Restore<span class=visually-hidden> '+esc(rule.title)+'</span></button></li>';
 return '<li class="is-'+cls+(open?' is-open':'')+'"><button class=str-row data-str=row data-id="'+x.id+'"'+(bad?' aria-expanded='+open:' title="Show line '+x.line+' in the document"')+'>'+head+'</button>'+(open?structureDetail(x,rule,r):'')+'</li>';
}
function structureDetail(x,rule,r){
 const button=(act,label,kind='')=>'<button'+(kind?' class='+kind:'')+' data-str='+act+' data-id="'+x.id+'">'+label+'</button>',skip=button('dismiss',STRUCTURE_DISMISS[x.id]||(x.state==='problem'||rule.level==='finding'?'Ignore':'Not needed'));
 const url=rule.references[r.type],source='<p class=str-source>'+(url?'Source: <a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">Microsoft Learn '+DocStructure.TYPES[r.type][0].toLowerCase()+' template ↗</a>':esc(rule.basis||''))+' · <button class=link-button data-str=rule data-id="'+x.id+'" title="Open this rule in the rule library">'+x.id+'</button></p>';
 let body='';
 if(x.state==='todo')body='<p>'+(x.empty?'This section is empty. Add your text.':'Replace the placeholder with your own text.')+' Until then, the section counts as missing.</p><div class=actions>'+button('fill',x.empty?'Go to the section':'Go to the placeholder','primary')+skip+'</div>';
 else if(x.state==='problem')body='<p>'+esc(rule.guidance)+'</p>'+source+'<div class=actions>'+(x.change?button('type','Change to '+DocStructure.TYPES[x.change][0],'primary'):'')+'<button data-str=go data-line="'+x.line+'">Show line '+x.line+'</button>'+skip+'</div>';
 else{
  const a=x.add,row=(no,text,isNew)=>'<div class="api-add-line'+(isNew?' is-new':'')+'"><span class=api-add-number>'+no+'</span><span class=api-add-sign aria-hidden=true>'+(isNew?'+':'')+'</span><code>'+(isNew?'<ins>':'')+esc(text.length>90?text.slice(0,90)+'…':text)+(isNew?'</ins>':'')+'</code></div>';
  body='<p>'+esc(rule.guidance)+'</p><p class=api-add-title>'+(structureWord()?'Add this to your Word document':a.next?'Add this on line '+a.line:'Add this at the end, on line '+a.line)+'</p><div class=api-add role=group aria-label="Lines to add">'+
   (a.before?row(a.before.line,a.before.text):'')+a.lines.map((t,i)=>t?row(a.line+i,t,true):'').join('')+(a.next?row(a.next.line+a.after.split('\n').length-1,a.next.text):'')+'</div>'+source+
   (structureWord()?'<p class=muted>Sections can’t be added to a Word file here yet. Copy the text, and paste it into the document in Word.</p>':'')+
   '<div class=actions>'+(structureWord()?button('copy','Copy text','primary'):button('add',rule.title==='Title'||rule.title==='Introduction'?'Add '+rule.title.toLowerCase():'Add section','primary'))+skip+'</div>';
 }
 return '<div class=str-detail>'+body+'</div>';
}

// ---------- Actions ----------
function structureGo(line,at=null){
 if(docMode==='compare')setDocMode('review');
 showPane('document');
 if(docMode==='review'&&!at&&!previewOn){
  for(const el of document.querySelectorAll?.('#annotated .is-related')||[])el.classList.remove('is-related');
  const row=document.querySelector?.('#annotated [data-line="'+line+'"]');row?.classList.add('is-related');row?.scrollIntoView?.({block:'center',behavior:'smooth'});return;
 }
 if(docMode!=='edit'){editorTab='write';setDocMode('edit')}
 const from=lineStarts()[line-1];focusSource();src.setSelectionRange?.(from+(at?.start??0),from+(at?.end??0));src.scrollTop=Math.max(0,(line-4)*24);
}
function structureAdd(x){
 const a=x.add,rule=db.rules[x.id];
 if(!comparison)comparison=Compare.create(src.value);
 commitPlan({source:src.value,start:a.start,end:a.start,before:'',after:a.after,metadata:{kind:'Section',rule:x.id,authority:'Structure',origin:'Structure',reference:rule.references[structure.type]||'',approval:'Add section'}},rule.title+' added. Replace the placeholder with your text.');
 const now=structureReview().items.find(y=>y.id===x.id);
 if(now?.at)structureGo(now.at.line,now.at);
}
$('structurePanel').onclick=e=>{
 const d=(e.target.closest?.('[data-str]')||e.target).dataset||{},act=d.str;if(!act)return;
 if(act==='go'){structureGo(Number(d.line));return}
 if(act==='single'){structure.single=true;structureUpdate();structureFocus();return}
 if(act==='rule'){openRule(d.id);return}
 if(act==='confirm'||act==='change'||act==='type'){
  const to=act==='confirm'?document.querySelector?.('input[name=structureType]:checked')?.value||DocStructure.detect(src.value,structureFormat()).type:act==='change'?'':'how-to';
  if(act==='type')rememberUndo(structureSnapshot());
  structure.type=to;structure.open=null;structureUpdate();structureFocus();
  if(act==='type')toast('Topic type changed to '+DocStructure.TYPES[to][0]+'.',true);
  return;
 }
 const x=structureReview().items.find(y=>y.id===d.id);if(!x)return;
 if(act==='row'){if(x.state==='ok')structureGo(x.line);else{structure.open=structure.open===x.id?'-':x.id;structureUpdate();structureFocus(x.id)}}
 else if(act==='add')structureAdd(x);
 else if(act==='copy'){
  const text=x.add.lines.join('\n'),done=()=>toast('Copied. Paste the text into your Word document.'),no=()=>toast('Your browser blocked copying. Select the lines in the list, and then copy them.');
  try{const p=navigator.clipboard.writeText(text);p?.then?p.then(done,no):done()}catch{no()}
 }
 else if(act==='fill')structureGo(x.at.line,x.at);
 else if(act==='dismiss'){rememberUndo(structureSnapshot());structure.off.add(x.id);structure.open=null;structureUpdate();structureFocus();toast(db.rules[x.id].title+' dismissed in this session.',true)}
 else if(act==='restore'){rememberUndo(structureSnapshot());structure.off.delete(x.id);structure.open=x.id;structureUpdate();structureFocus(x.id)}
};

// ---------- Reports ----------
// Reports have a structure part only after the writer confirms a type.
function structureReport(){return structure.type?DocStructure.report(src.value,db,{type:structure.type,format:structureFormat(),dismissed:structure.off,single:structure.single}):null}
function structureRows(report,withIgnored){
 return (report?.items||[]).filter(x=>x.status!=='Present'&&(withIgnored||x.status!=='Dismissed')).map(x=>({line:x.line,column:1,origin:'Structure',id:x.id,authority:'Structure',severity:db.rules[x.id].severity,confidence:'Needs review',before:'',change:x.change,why:x.why,reference:x.reference,context:'',ignored:x.status==='Dismissed'||''}));
}
