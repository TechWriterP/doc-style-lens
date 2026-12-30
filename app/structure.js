'use strict';
// Topic structure. It checks whether a document has the sections that its topic type usually has.
// The writer chooses the type; detect() only suggests one. Rule records are in baseline/structure-rules.json (STR-).
// These results never join the findings of a review. Plain data in and out: no DOM, and the text is never run.
const DocStructure=(()=>{
 const info=typeof markdownInfo==='function'?markdownInfo:require('./formats').markdownInfo;
 const TYPES={
  'how-to':['How-to','Steps to complete one task'],concept:['Concept','What something is, and why it matters'],
  reference:['Reference','Facts to look up, such as settings or limits'],troubleshooting:['Troubleshooting','A problem and how to fix it'],
  quickstart:['Quickstart','A fast first result for new users'],tutorial:['Tutorial','A guided lesson that teaches a skill'],
  other:['Other','Don’t check the structure']};
 const id=n=>'STR-RULE-'+String(n).padStart(4,'0'),owns=x=>x.startsWith('STR-');
 const VERBS='select|open|go to|enter|choose|click|sign in|create|add|type|turn|set|copy|paste|save|download|install|run|use|navigate|review|configure|drag|right-click|double-click|clear|remove|delete|edit|start|close|expand|find|search|provide|specify|repeat|connect|check|verify|make sure|launch|press|switch|publish|upload|tap|hover|scroll|assign|update|name|rename|enable|disable|continue|follow|define|view|insert|move|change|replace|register|test';
 const ACTION=new RegExp('^(?:'+VERBS+'|share|manage|build|deploy|migrate|import|export|restore|back up|monitor|schedule|get|send|restart|sign (?:up|out)|handle|compare|prepare|restrict|personalize|customize|capture|replicate|validate|implement|load|convert|transfer|upgrade|uninstall|reset|print|generate|apply|adjust|filter|sort|group|format|merge|split|track|block|allow|request|approve|invite|join|leave|link|map|pair|plan|archive|unlock|lock|recover|integrate|automate)\\b','i');
 // These words are also nouns, as in “Change log,” so a title needs steps or an article after the word.
 const NOUN=/^(?:change|filter|format|group|plan|map|link|request|schedule|view|test|update|load|report|search|track|block|print|transfer|upgrade|export|import|copy|name|type|register|set|share|open|find|start|install|monitor|drag|press|switch|reset|archive|lock|split|sort)\b(?! (?:an?|the|your)\b)/i;
 const STEP=new RegExp('^(?:optional:?\\s*|\\(optional\\)\\s*)?(?:'+VERBS+'|restart|on the|in the|from the|under|at the|if)\\b','i');
 const SENTENCE=/(?:^|[.:;,]\s+|\bthen\s+)(?:select|open|go to|enter|choose|click|sign in|turn on|turn off|run|drag|navigate to|copy|install|download|use the)\b/i;
 const PRE=/(?:prereq|before you (?:begin|start)|what (?:do )?you need|^requirements|^(?:required )?(?:permissions|roles|licenses?)|(?:license|permission|system) requirements)/i;
 const PRE_TEXT=/(?:you (?:must|need|have to|should) (?:have|be |an? |the |at least |one |to (?:have|be))|you['’]ll need|requires? (?:an?|the|that|at least)|before you (?:begin|start)|make sure (?:that )?you (?:have|are)|only (?:admins|administrators)|must be (?:an?|assigned)|prerequisite|to (?:use|do|perform|complete) .{0,60}you (?:need|must))/i;
 const RELATED=/^(?:related|see also|more information|learn more|more resources|additional (?:information|resources)|resources$)/i,NEXT=/^(?:next steps?|what['’]?s next)/i;
 const SUMMARY=/^(?:summary|overview|introduction)\b/i,CLEAN=/clean ?up|\bdelete\b|\bremove\b/i;
 const PROBLEM=/symptom|problem|issue|error|scenario/i,PROBLEM_TEXT=/error|can['’]t|cannot|doesn['’]t|don['’]t|isn['’]t|aren['’]t|won['’]t|fail|\bnot |unable|missing|issue|problem|troubleshoot/i;
 const FIX=/resol|solution|workaround|fix|mitigat|troubleshoot|recommend|suggested actions?/i,FIX_TEXT=/(?:recommendation|suggested actions?|resolution|solution|workaround|to (?:fix|resolve|work around))\b/i,CHECK=/^(?:check|verify|make sure|ask|contact|update|restart)\b/i;
 const CAUSE=/\bcauses?\b|because|due to|occurs (?:if|when)|happens (?:if|when)|reason/i,EXAMPLE=/for example|for instance|such as|\bexamples?\b|scenario/i;
 const MAKES=/(?:create|deploy|provision) (?:an?|the|your) (?:[\w-]+ ){0,2}(?:resource group|virtual machine|storage account|workspace|cluster|server|environment|subscription|database)/i;
 const LEARN=/you(?:['’]ll)? (?:will )?learn|learn how to|in this tutorial/i;
 // Nouns that end in -ing and often start a title.
 const ING=/^(?!(?:billing|pricing|networking|troubleshooting|string|using|nothing|something|everything|building blocks?|setting|bring|ring|spring|thing)\b)[a-z]+ing\b/i;

 // Text to add. A placeholder in angle brackets still counts as missing.
 const ADD={
  1:['# <Title of the topic>'],2:['<What this topic covers, and why it’s useful>'],
  3:['In this tutorial, you learn how to:','','- <First skill, such as create a workspace>'],
  4:['## Prerequisites','','- <Role, license, or item that’s needed>'],
  5:['## <Action, such as Create a report>','','1. <First step>'],
  6:['## Example','','<An example that shows the idea in use>'],
  7:['| Name | Description |','| --- | --- |','| <Name of the item> | <What it does> |'],
  8:['## Symptoms','','<What readers see, or the exact error message>'],
  9:['## Cause','','<Why the problem happens>'],
  10:['## Resolution','','1. <First step>'],
  11:['## Clean up resources','','1. <How to delete what readers created>'],
  12:['## Related content','','- <Link to a related topic>']};
 const OWN=new Set(Object.values(ADD).flat().flatMap(l=>l.match(/<[^>]+>/g)||[]));
 const HOLD=/<[A-Z][^<>\n]*>/g;
 // The first placeholder on a line: one that this tool added, or one that is the whole line.
 function placeholder(line){
  for(const m of line.matchAll(HOLD))if(OWN.has(m[0]))return {start:m.index,end:m.index+m[0].length};
  const m=line.match(/^(\s*(?:#{1,6} +|[-*+] +|\d+[.)] +)?)(<[A-Z][\w’'-]*,? [a-z][^<>=\n]*[^<>=/\n]>)\s*$/);
  return m?{start:m[1].length,end:m[1].length+m[2].length}:null;
 }
 const plain=s=>s.replace(/!\[[^\]]*\](?:\([^)]*\)|\[[^\]]*\])/g,'').replace(/\[([^\]]*)\](?:\([^)]*\)|\[[^\]]*\])/g,'$1').replace(/<[^>\n]*>/g,' ').replace(/[*`]/g,'').replace(/\s+/g,' ').trim();

 // Section names. A level 1 heading with one of these is a section of the topic, not another topic.
 const SECTION=/^(?:prerequisites?|before you (?:begin|start)|overview|introduction|summary|symptoms?|causes?|resolution|solution|workaround|clean ?up(?: resources)?|next steps?|what['’]?s next|related (?:content|links|topics|information|articles)|see also)$/i;
 function parse(text,format='Markdown',single=false){
  // Comments hold instructions for writers in many templates, so they don't count as text.
  const lines=text.split('\n').map(l=>l.replace(/\r$/,'')),clean=text.replace(/<!--[\s\S]*?(?:-->|$)/g,x=>x.replace(/[^\n]/g,' ')).split('\n').map(l=>l.replace(/\r$/,''));
  const md=info(clean,format),heads=[],blocks=[];let front=null,start=0,group=0,code=false;
  clean.forEach((raw,i)=>{
   const why=md.skip.get(i);
   if(why==='Front matter'){start=i+1;const t=raw.match(/^title:\s*["']?(.*?)["']?\s*$/i);if(t&&t[1].trim())front={level:1,text:t[1].trim(),line:i,front:true};return}
   if(why==='Fenced code'||why==='Code block'){if(!code)blocks.push({kind:'code',text:'',line:i});code=true;return}
   code=false;
   if(why==='Setext underline'||why==='Admonition marker'||why==='Reference definition'||why==='MDX import or export'||why==='Component attributes')return;
   const s=raw.replace(/^(?: {0,3}>[ \t]?)+/,'');if(!s.trim())return;
   const quote=s!==raw,h=!quote&&(s.match(/^ {0,3}(#{1,6})[ \t]+(.*?)[ \t]*#*[ \t]*$/)||s.match(/^\s*<h([1-6])\b[^>]*>(.*?)<\/h\1>/i));
   if(h){heads.push({level:h[1].startsWith('#')?h[1].length:Number(h[1]),text:h[2].replace(/[ \t]*\{#[^}]*\}$/,''),line:i});group++;return}
   if(!quote&&md.setext.has(i)){heads.push({level:/^\s*=/.test(clean[i+1])?1:2,text:s.trim(),line:i});group++;return}
   if(/!\[[^\]]*\][([]|<img\b/i.test(s))blocks.push({kind:'image',text:'',line:i});
   if(/^\s*\|/.test(s)||/^\s*\|?\s*:?-{3,}:?\s*\|/.test(s)||/<table\b/i.test(s)){blocks.push({kind:'table',text:plain(s.replace(/\|/g,' ')),line:i});return}
   const o=s.match(/^(\s*)\d+[.)]\s+(.*)/),u=!o&&s.match(/^\s*[-*+]\s+(.*)/),t=plain(o?o[2]:u?u[1]:s);
   if(!t&&!placeholder(s))return;
   blocks.push({kind:o?'ol':u?'ul':'p',text:t,line:i,...(o?{group:group+':'+o[1].length}:{}),...(quote?{quote}:{})});
  });
  for(const h of heads)h.name=plain(h.text)||h.text;
  // In Word, the title and the main sections often both become level 1. The first heading is then the title.
  const flat=heads.filter(h=>h.level===1).length>1&&(single||heads.some((h,i)=>i&&h.level===1&&SECTION.test(h.name)));
  if(flat){const first=heads.find(h=>h.level===1);for(const h of heads)if(h.line>first.line)h.level++}
  for(const h of heads){h.end=heads.find(x=>x.line>h.line&&x.level<=h.level)?.line??lines.length}
  return {lines,clean,skip:md.skip,heads,blocks,front,start,format,flat};
 }
 function facts(d){
  const tops=d.heads.filter(h=>h.level===1),title=tops[0]||d.front,subs=d.heads.filter(h=>h!==title&&(!title||h.line>title.line)),first=subs[0],cut=first?.line??d.lines.length,from=title?title.line:-1;
  const intro=d.blocks.filter(b=>b.line>from&&b.line<cut),paras=intro.filter(b=>b.kind==='p'&&!b.quote),words=paras.map(b=>b.text).join(' ').split(' ').filter(Boolean).length;
  const groups=new Map();for(const b of d.blocks)if(b.kind==='ol'){if(!groups.has(b.group))groups.set(b.group,[]);groups.get(b.group).push(b)}
  // A numbered list counts as steps only when at least half of its items start with an action.
  const lists=[...groups.values()].filter(g=>g.length>1&&g.filter(b=>STEP.test(b.text)).length*2>=g.length);
  const step=lists[0]?.[0]||d.blocks.find(b=>b.kind==='ol'&&STEP.test(b.text)),sentence=d.blocks.find(b=>['p','ul','ol'].includes(b.kind)&&SENTENCE.test(b.text));
  const find=r=>subs.find(h=>h.level<4&&r.test(h.name)),closing=r=>subs.filter(h=>h.level===2&&r.test(h.name)).at(-1)||null;
  return {tops,title,subs,first,cut,intro,paras,words,lists,step,sentence,find,closing,introText:intro.map(b=>b.text).join(' '),all:[title?.name||title?.text||'',...d.heads.map(h=>h.name),...d.blocks.map(b=>b.text)].join('\n'),has:(r,kinds)=>d.blocks.find(b=>(!kinds||kinds.includes(b.kind))&&r.test(b.text))};
 }
 // Suggests a type, with the reason in words. The writer decides.
 function detect(text,format){
  const d=typeof text==='string'?parse(text,format):text,f=facts(d),t=f.title?.name||f.title?.text||'',steps=f.lists.length>0;
  const tables=d.blocks.filter(b=>b.kind==='table').length,facts_=tables*2>d.blocks.length;
  if(/^quickstart\b/i.test(t))return {type:'quickstart',reason:'the title starts with “Quickstart”'};
  if(/\btutorial\b/i.test(t))return {type:'tutorial',reason:'the title says “Tutorial”'};
  if(/in this tutorial/i.test(f.introText))return {type:'tutorial',reason:'the introduction says “In this tutorial”'};
  if(/in this quickstart/i.test(f.introText))return {type:'quickstart',reason:'the introduction says “In this quickstart”'};
  if(/^troubleshoot|:\s*troubleshoot|troubleshooting guide$/i.test(t)||/^(?:fix|resolve|solve)\b.*\b(?:issues?|problems?|errors?)\b/i.test(t)||f.find(/^(?:symptoms?|resolution)\b/i)||!facts_&&/\berror\b|n['’]t\b|\bfails?\b|\bcannot\b/i.test(t))return {type:'troubleshooting',reason:'it describes a problem and its solution'};
  if(/^(?:reference\b|.*\breference$)/i.test(t)||facts_&&!steps)return {type:'reference',reason:facts_?'it’s mostly tables, with no steps':'the title says “Reference”'};
  if(ACTION.test(t)&&(steps||!NOUN.test(t))||/^how to\b/i.test(t)||ING.test(t)&&steps)return {type:'how-to',reason:steps?'the title names an action, and it has numbered steps':'the title names an action'};
  return {type:'concept',reason:t?'the title doesn’t start with an action':'it has no title and no sign of another type'};
 }
 const blankAt=(d,i)=>!(d.lines[i]??'').trim();
 // The exact insertion that puts a section before line index `at`, with one blank line on each side.
 function insertion(d,text,at,block){
  while(at>=d.lines.length&&at>0&&blankAt(d,at-1))at--;
  const n=Math.min(at,d.lines.length),seg=[...(n>0&&!blankAt(d,n-1)?['']:[]),...block,...(n<d.lines.length&&!blankAt(d,n)?['']:[])];
  let start=0;for(let i=0;i<n;i++){const e=text.indexOf('\n',start);start=e<0?text.length:e+1}
  const last=n===d.lines.length,after=last?(text?'\n':'')+seg.join('\n'):seg.join('\n')+'\n',lead=seg[0]===''?1:0;
  return {start,after,line:n+1+lead,lines:block,before:contextLine(d,n-1,-1),next:contextLine(d,n,1)};
 }
 function contextLine(d,i,step){for(let n=0;n<3&&i>=0&&i<d.lines.length;n++,i+=step)if(d.lines[i].trim())return {line:i+1,text:d.lines[i]};return null}

 function review(text,{type,format='Markdown',dismissed=[],single=false}={}){
  const d=parse(text,format,single),f=facts(d),off=new Set(dismissed),topics=f.tops.map(h=>({title:h.name,line:h.line+1})),out={type,items:[],topics};
  if(!Object.hasOwn(TYPES,type)||type==='other')return out;
  if(topics.length>1)return out;
  const task=/^(?:how-to|quickstart|tutorial)$/.test(type),links=task||type==='concept',end=d.lines.length;
  const next=links||type==='troubleshooting'||type==='reference'?f.closing(NEXT):null,rel=f.closing(RELATED),clean=f.find(CLEAN),tail=Math.min(next?.line??end,rel?.line??end),beforeClean=clean&&/clean ?up/i.test(clean.name)?Math.min(clean.line,tail):tail;
  // Where the introduction ends: before the first section, or before the first list and the sentence that introduces it.
  const lead=()=>{
   if(f.first)return f.first.line;
   const b=f.lists[0]?.[0]||f.step;if(!b)return end;
   const i=d.blocks.indexOf(b),p=d.blocks[i-1];return p&&p.kind==='p'&&/:$/.test(p.text)&&p!==f.paras[0]?p.line:b.line;
  };
  const top=f.title?f.title.line+1+(d.skip.get(f.title.line+1)==='Setext underline'?1:0):d.start,afterTitle=f.title?.front?d.start:top;
  const state=hit=>{
   if(!hit)return {state:'missing'};
   const isHead=hit.level!==undefined,title=hit===f.title;
   if(title){const p=placeholder(d.lines[hit.line]);return p?{state:'todo',at:{line:hit.line+1,...p}}:{state:'ok'}}
   const to=isHead?hit.end:hit.line+1;let words=false;
   for(let i=hit.line;i<to;i++){
    if(d.skip.get(i)==='Fenced code'){words=true;continue}
    const p=placeholder(d.lines[i]);if(p)return {state:'todo',at:{line:i+1,...p}};
    if(i>hit.line&&(d.clean[i]||'').trim())words=true;
   }
   return isHead&&!words?{state:'todo',empty:true,at:{line:hit.line+1,start:d.lines[hit.line].length,end:d.lines[hit.line].length}}:{state:'ok'};
  };
  const put=(n,hit,at)=>{const s=state(hit);out.items.push({id:id(n),...s,line:hit?hit.line+1:0,...(s.state==='missing'?{add:insertion(d,text,at,d.flat?ADD[n].map(l=>l.replace(/^## /,'# ')):ADD[n])}:{})})};
  const note=(n,line,extra={})=>out.items.push({id:id(n),state:'problem',line,...extra});
  const held=(from,to)=>d.blocks.find(b=>b.line>=from&&b.line<to&&placeholder(d.lines[b.line])&&b.kind!=='table');

  put(1,f.title,d.start);
  if(task&&f.title&&ING.test(f.title.name||f.title.text)&&!/^\w+$/.test(f.title.name||f.title.text))note(16,f.title.line+1);
  put(2,f.words>=5?f.paras.find(b=>placeholder(d.lines[b.line]))||f.paras[0]:f.first&&SUMMARY.test(f.first.name)?f.first:held(afterTitle,f.cut),afterTitle);
  if(type==='tutorial'){const list=f.intro.find(b=>b.kind==='ul');put(3,LEARN.test(f.introText)&&list?list:null,lead())}
  if(task){
   const heading=f.find(PRE),said=f.intro.find(b=>PRE_TEXT.test(b.text)&&!(f.lists.length&&b.line>=f.lists[0][0].line));
   put(4,heading||said,lead());
   if(heading&&!said&&f.lists.length&&heading.line>f.lists[0][0].line)note(15,heading.line+1);
   const code=d.blocks.find(b=>b.kind==='code'),own=d.blocks.find(b=>b.kind==='ol'&&placeholder(d.lines[b.line])&&!(clean&&b.line>clean.line&&b.line<clean.end));
   put(5,f.step||f.sentence||code||own,beforeClean);
  }
  if(type==='concept'){
   if(f.lists.length)note(13,f.lists[0][0].line+1,{change:'how-to'});
   put(6,d.blocks.find(b=>b.kind==='image')||f.has(EXAMPLE)||f.find(/\bexamples?\b|scenario/i)||null,tail);
   const ex=f.find(/^examples?$/i),own=out.items.at(-1);if(ex&&own.state==='ok'&&own.line>=ex.line+1&&own.line<=ex.end){const s=state(ex);if(s.state==='todo')Object.assign(own,s,{line:ex.line+1})}
  }
  if(type==='reference'){
   const list=d.blocks.find(b=>['table','ul','ol'].includes(b.kind)),sections=f.subs.filter(h=>h.level===2);
   const rows=d.blocks.filter(b=>b.kind==='table').find(b=>placeholder(d.lines[b.line]));put(7,rows||list||(sections.length>2?{line:sections[0].line}:null),tail);
  }
  if(type==='troubleshooting'){
   const fix=f.subs.find(h=>h.level<4&&FIX.test(h.name)),named=f.title&&PROBLEM_TEXT.test(f.title.name||f.title.text)?f.title:null;
   const symptom=f.find(PROBLEM);put(8,symptom||named||f.intro.find(b=>PROBLEM_TEXT.test(b.text)),lead());
   const cause=f.find(/\bcauses?\b|reason/i);put(9,cause||f.has(CAUSE),fix?fix.line:tail);
   put(10,fix||(f.lists.length?f.lists[0][0]:null)||f.sentence||f.has(FIX_TEXT)||d.blocks.find(b=>b.kind!=='table'&&CHECK.test(b.text)),tail);
  }
  if(type==='quickstart'||type==='tutorial'){if(clean||MAKES.test(f.all))put(11,clean,tail)}
  if(links){put(12,next||rel,end);if(next&&rel)note(14,Math.max(next.line,rel.line)+1)}
  for(const x of out.items)if(x.state!=='ok'&&off.has(x.id))x.state='dismissed';
  return out;
 }
 const open=x=>x.state==='missing'||x.state==='todo'||x.state==='problem';
 // What a report says about one item.
 function message(item,rule){
  if(item.state==='todo')return item.empty?'Add text to this section. It’s empty.':'Replace the placeholder with your own text.';
  if(item.state==='problem')return rule.guidance;
  return item.state==='ok'?'Present':'Add this section: '+rule.title+'.';
 }
 // The structure part of a JSON report. Rule details come from the inventory.
 function report(text,db,opts){
  const r=review(text,opts),items=r.items.map(x=>{const rule=db.rules[x.id];return {id:x.id,title:rule.title,level:rule.level,status:{ok:'Present',missing:'Missing',todo:'Needs text',problem:'Check',dismissed:'Dismissed'}[x.state],...(x.line||x.add?{line:x.line||x.add.line}:{}),change:message(x,rule),why:rule.guidance,reference:rule.references[r.type]||'',...(rule.basis?{basis:rule.basis}:{})}});
  return {type:r.type,typeName:TYPES[r.type][0],...(opts.suggested?{suggestedBecause:opts.suggested}:{}),topics:r.topics,checked:r.type!=='other'&&r.topics.length<2,open:r.items.filter(open).length,items,note:'These checks show whether sections exist, not whether their content is right.'};
 }
 return {TYPES,owns,detect,review,report,message,open,placeholder,hasHeadings:(t,f)=>parse(t,f).heads.length>0};
})();
if(typeof module!=='undefined')module.exports=DocStructure;
