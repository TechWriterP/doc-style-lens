// AI second opinion: a guided, manual round trip with an approved AI chat. Nothing is sent automatically.
let sectionNumber=0,packet=null,aiFocus='',aiStep=1;
// Sensitive items are masked unless the writer chooses to send them as written. Choices reset when another document opens.
const aiSendAsIs=new Set(),aiCopied=new Set();
const aiKinds={UI:'UI label',CODE:'code',LINK:'link target',TERM:'protected term',URL:'URL',EMAIL:'email address',IP:'IP address',HOST:'host name',KEY:'key or secret',ID:'ID'};
const aiPlural=(n,word)=>n+' '+word+(n===1?'':word.endsWith('s')?'es':'s');
function aiSetStep(n){
 aiStep=n;
 for(const i of [1,2,3])$('aiStep'+i).className=i===n?'is-on':i<n?'is-done':'';
}
const AI_EMPTY='Click <b>Review content</b> first. The request uses the current review.';
function clearAI(){
 packet=null;sectionNumber=0;aiCopied.clear();
 for(const id of ['request','reply'])$(id).value='';
 $('message').textContent='';$('aiResults').hidden=true;$('aiResults').innerHTML='';
 $('aiEmpty').innerHTML=AI_EMPTY;$('aiEmpty').hidden=false;$('aiFlow').hidden=true;$('aiSections').innerHTML='';$('aiPreview').innerHTML='';
}
// Called after each review: fill the rule search and refresh the view if it is open.
function aiReady(){
 $('aiRuleList').innerHTML=result.checks.filter(id=>!GoogleStyle.owns(id)&&!['MSWSG-RULE-0045','MSWSG-RULE-0046','MSWSG-RULE-0049'].includes(id)).sort().map(id=>'<option value="'+esc(id+' · '+db.rules[id].title)+'">').join('');
 for(const b of $('aiFocusChips').querySelectorAll?.('[data-focus^="theme:"]')||[]){const t=AI_THEMES[b.dataset.focus.slice(6)];b.disabled=!t.rules.some(n=>result.checks.includes(typeof n==='string'?n:'MSWSG-RULE-'+String(n).padStart(4,'0')))}
 if(currentRoute==='ai')aiRefresh();
}
function aiRefresh(){if(result&&!packet)showPacket(sectionNumber)}
function aiSectionTitle(s){
 const line=s.headingLine?src.value.split(/\r?\n/)[s.headingLine-1]||'':'',text=line.replace(/^ {0,3}#{1,6}\s+/,'').replace(/[*_`]/g,'').trim();
 return text?(text.length>60?text.slice(0,57)+'…':text):'Lines '+s.first+'–'+s.last;
}
function aiSections(){
 const sections=contextSections(result),replies=result.contextReview||[];
 $('aiSections').innerHTML=sections.map((s,i)=>{
  const got=replies.filter(r=>r.section===s.section),added=got.reduce((n,r)=>n+r.accepted,0);
  const state=got.length?['is-done','Reply added ('+added+')']:aiCopied.has(i)?['is-now','Copied']:i===sectionNumber?['is-now','In progress']:['','Not sent'];
  return '<button data-section="'+i+'" aria-pressed="'+(i===sectionNumber)+'"><b>'+s.section+' · '+esc(aiSectionTitle(s))+'</b><small>Lines '+s.first+'–'+s.last+' · '+aiPlural(s.lines,'line')+'</small><span class="ai-state '+state[0]+'">'+state[1]+'</span></button>';
 }).join('');
}
function aiRegex(values){return new RegExp(values.map(v=>v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).sort((a,b)=>b.length-a.length).join('|'),'g')}
function aiHighlight(text,names,risky){
 const parts=[...names,...risky];if(!parts.length)return esc(text);
 const pattern=aiRegex(parts);let html='',at=0;
 for(const m of text.matchAll(pattern)){
  const token=names.includes(m[0]);
  html+=esc(text.slice(at,m.index))+'<span class="ai-tok '+(token?'is-masked':'is-risk')+'" title="'+(token?'Placeholder: '+esc(aiKinds[m[0].replace(/-\d+$/,'')]||'masked text'):'May be sensitive')+'">'+esc(m[0])+'</span>';at=m.index+m[0].length;
 }
 return html+esc(text.slice(at));
}
function aiRender(){
 const names=contextPlaceholders(packet),sensitive=contextSensitive(packet),risky=sensitive.filter(x=>!x.masked).map(x=>x.value);
 const editable=new Set(packet.lines.map(x=>x.line)),rows=[...packet.headings,...packet.nearbyContext,...packet.lines].filter((r,i,a)=>a.findIndex(x=>x.line===r.line)===i).sort((a,b)=>a.line-b.line);
 const text=new Map(packet.lines.map(x=>[x.line,x.text]));
 let prev=0;
 $('aiPreview').innerHTML=rows.map(r=>{const gap=prev&&r.line>prev+1?'<div class=ai-gap></div>':'';prev=r.line;const ro=!editable.has(r.line);
  return gap+'<div class="ai-line'+(ro?' is-context':'')+'"><span>'+r.line+'</span><span>'+aiHighlight(text.get(r.line)??r.text,names,risky)+(ro?' <em>read-only</em>':'')+'</span></div>'}).join('');if(typeof keyboardScroll==='function')keyboardScroll($('aiPreview'));
 // Sensitive items, found on this computer.
 const open=sensitive.filter(x=>!x.masked).length,hidden=sensitive.length-open;
 $('aiRisk').className='ai-box'+(open?' is-warn':'');
 $('aiRisk').innerHTML=sensitive.length?'<h3>'+(open?aiPlural(open,'sensitive item')+' will be sent as written':aiPlural(hidden,'sensitive item')+' masked')+'</h3><p class=muted>'+(open?'Mask them unless your AI chat is approved for this content.':'Found on this computer and sent as placeholders. Suggestions come back with your text.')+' The check can’t find everything, so read the text before you copy it.</p>'+
  sensitive.map((x,i)=>'<div class=ai-risk><code>'+esc(x.value)+'</code><small>'+esc(aiKinds[x.kind])+' · '+(x.masked?'masked':'sent as written')+'</small><button data-mask="'+i+'" aria-label="'+esc((x.masked?'Send as written: ':'Mask: ')+x.value)+'">'+(x.masked?'Send as written':'Mask')+'</button></div>').join('')+
  (open>1?'<button id=aiMaskAll class=quiet>Mask all</button>':'')+(hidden>1?'<button id=aiShowAll class=quiet>Send all as written</button>':''):
  '<h3>No sensitive items found</h3><p class=muted>No IP addresses, host names, keys, or IDs were found. URLs and email addresses are always sent as placeholders. Still read the text before you copy it.</p>';
 const kinds={};for(const n of names){const k=n.replace(/-\d+$/,'');kinds[k]=(kinds[k]||0)+1}
 const masked=sensitive.filter(x=>x.masked).length,protectedCount=names.length-masked;
 $('aiProtected').hidden=!protectedCount;
 $('aiProtected').innerHTML='<h3>Protected text</h3><p>Sent as placeholders, so sentences still make sense: '+names.filter(n=>!/^(IP|HOST|KEY|ID)-/.test(n)).slice(0,4).map(n=>'<span class="ai-tok is-masked">'+esc(n)+'</span>').join(' ')+'. Suggestions come back with your text.</p><p class=muted>'+Object.entries(kinds).filter(([k])=>!['IP','HOST','KEY','ID'].includes(k)).map(([k,n])=>aiPlural(n,aiKinds[k])).join(', ')+'</p>';
 const context=new Set([...packet.headings,...packet.nearbyContext].map(x=>x.line).filter(n=>!editable.has(n))).size,rules=Object.keys(packet.rules).length;
 $('aiCounts').innerHTML='<dt>'+packet.lines.length+'</dt><dd>'+(packet.lines.length===1?'line':'lines')+' to review</dd><dt>'+context+'</dt><dd>read-only context '+(context===1?'line':'lines')+'</dd><dt>'+rules+'</dt><dd>'+(rules===1?'rule':'rules')+'</dd><dt>'+names.length+'</dt><dd>'+(names.length===1?'placeholder':'placeholders')+'</dd>';
 const theme=aiFocus.startsWith('theme:')?AI_THEMES[aiFocus.slice(6)]:null,list=Object.keys(packet.rules).map(id=>db.rules[id].title);
 $('aiFocusNote').textContent=theme?theme.label+' · '+aiPlural(rules,'rule')+': '+list.join(', '):aiFocus?'One rule: '+(list[0]||aiFocus):'Suggested for this section · '+aiPlural(rules,'rule');
 for(const b of $('aiFocusChips').querySelectorAll?.('[data-focus]')||[])b.setAttribute('aria-pressed',String(b.dataset.focus===aiFocus||b.dataset.focus==='rule'&&/^(MSWSG|ORG)/.test(aiFocus)));
 $('request').value=JSON.stringify(packet,null,2);
}
function showPacket(i){
 if(!result){$('message').textContent='Review content first.';return}
 // AI requests carry Microsoft rules, so a review without them has none to send.
 if(!reviewedMicrosoft()){$('aiEmpty').textContent='AI suggestions use Microsoft rules, so they’re available only when Microsoft is one of your style guides. To use them, select Microsoft in Settings, and then review the content again.';$('aiEmpty').hidden=false;$('aiFlow').hidden=true;return}
 $('aiEmpty').hidden=true;$('aiFlow').hidden=false;
 let next;
 try{next=contextPacket(result,db,i,aiFocus||null,src.value,{mask:true,show:aiSendAsIs})}catch(e){$('message').textContent=e.message;return}
 sectionNumber=i;packet=next;
 $('reply').value='';$('aiResults').hidden=true;$('aiResults').innerHTML='';
 if(!next.lines.length){packet=null;$('request').value='';$('aiPreview').innerHTML='';$('message').textContent='No reviewable lines are available for this AI request. Protected content and long lines are not sent.';aiSections();return}
 $('message').textContent='';$('aiCopyStatus').textContent='Copies the instructions and this section as one message.';$('aiCopyStatus').className='muted';
 aiSetStep(aiCopied.has(i)?3:1);aiRender();aiSections();
}
$('aiSections').onclick=e=>{const b=e.target.closest?.('[data-section]');if(b)showPacket(Number(b.dataset.section))};
$('aiFocusChips').onclick=e=>{
 const b=e.target.closest?.('[data-focus]');if(!b)return;
 if(b.dataset.focus==='rule'){$('aiRuleSearch').hidden=false;$('aiRuleSearch').focus();return}
 $('aiRuleSearch').hidden=true;aiFocus=b.dataset.focus;aiCopied.delete(sectionNumber);showPacket(sectionNumber);
};
function aiPickRule(value){
 const id=String(value||'').split(' · ')[0].trim();
 if(!result?.checks.includes(id)||GoogleStyle.owns(id)||['MSWSG-RULE-0045','MSWSG-RULE-0046','MSWSG-RULE-0049'].includes(id)){$('message').textContent='Choose a rule from the list.';return false}
 aiFocus=id;aiCopied.delete(sectionNumber);showPacket(sectionNumber);return true;
}
$('aiRuleSearch').onchange=()=>aiPickRule($('aiRuleSearch').value);
$('aiRisk').onclick=e=>{
 const b=e.target.closest?.('button');if(!b||!packet)return;
 const items=contextSensitive(packet);
 if(b.id==='aiMaskAll')items.forEach(x=>aiSendAsIs.delete(x.value));
 else if(b.id==='aiShowAll')items.forEach(x=>aiSendAsIs.add(x.value));
 else if(b.dataset.mask!==undefined){const x=items[Number(b.dataset.mask)];if(!x)return;if(x.masked)aiSendAsIs.add(x.value);else aiSendAsIs.delete(x.value)}
 else return;
 const spot=b.dataset.mask!==undefined?'[data-mask="'+b.dataset.mask+'"]':'button';
 aiCopied.delete(sectionNumber);showPacket(sectionNumber);
 // The list is redrawn; keep keyboard focus on the same item.
 $('aiRisk').querySelector?.(spot)?.focus?.();
};
$('copy').onclick=async()=>{
 if(!packet)return;
 const done=text=>{aiCopied.add(sectionNumber);aiSetStep(3);aiSections();$('aiCopyStatus').textContent=text;$('aiCopyStatus').className='ai-ok';$('reply').focus?.()};
 try{await navigator.clipboard.writeText($('request').value);done('Copied. Paste it into your approved AI chat, then paste the reply below.');toast('Copied the request for section '+packet.section+'.')}
 catch{$('request').closest?.('details')?.setAttribute('open','');$('request').select?.();done('Press Command+C or Ctrl+C to copy the selected request.')}
};
function aiShowResults(summary){
 const added=summary.added,rejected=summary.rejected,more=packet&&packet.section<packet.total;
 $('aiResults').innerHTML='<div class=ai-result-head><b class='+(added.length?'ai-ok':'')+'>'+(added.length?aiPlural(added.length,'suggestion')+' added':'No suggestions added')+'</b>'+(rejected.length?'<span class=muted>'+rejected.length+' not added</span>':'')+'<span class=grow></span>'+
  (added.length?'<button class=primary id=aiToReview>Review '+aiPlural(added.length,'suggestion')+'</button>':'')+(more?'<button id=aiNextSection>Next section →</button>':'')+'</div>'+
  (added.length?'<ul class=ai-sugs>'+added.map(f=>{const r=db.rules[f.id];return '<li><span class=muted>Line '+f.line+'</span> · <del>'+esc(f.before)+'</del> → <ins>'+esc(f.change)+'</ins><br><span class=muted>'+esc(r.title)+' · '+esc(f.id)+'</span> <span class=ai-tag>AI-assigned rule</span>'+(f.ruleFit==='uncertain'?' <span class=ai-warn>Rule may not fit: the reason sounds like '+esc(db.rules[f.closerRule].title)+'</span>':'')+'</li>'}).join('')+'</ul>':'')+
  (rejected.length?'<div class=ai-rejected><b>Not added ('+rejected.length+')</b><ul>'+rejected.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':'');
 $('aiResults').hidden=false;
}
$('aiResults').onclick=e=>{
 const b=e.target.closest?.('button');if(!b)return;
 if(b.id==='aiToReview'){setFindingFilter('origin:AI suggestion');goRoute('review');showPane('findings');render()}
 if(b.id==='aiNextSection'&&packet)showPacket(sectionNumber+1);
};
$('merge').onclick=()=>{
 if(!packet){$('message').textContent='Prepare the request first.';return}
 if(!$('reply').value.trim()){$('message').textContent='Paste the reply first.';return}
 try{
  const summary=mergeContext(result,db,packet,$('reply').value,src.value);
  $('message').textContent='';aiSetStep(4);
  reviewRevision++;invalidateWordExport();setFindingFilter('origin:AI suggestion');render();
  aiShowResults(summary);aiSections();
 }catch(e){$('message').textContent=e.message}
};
