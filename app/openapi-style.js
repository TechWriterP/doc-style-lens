"use strict";
// Style checks for API files: how descriptions and summaries are worded, and whether names follow one style.
// The GDSG- rules come from the API reference pages of the Google guide and run only when Google is a selected guide.
// The OAS- rules here are advice from this tool. Their records have advice:true, and the page says so.
const OpenApiStyle=(()=>{
 const yaml=()=>typeof SourceYaml==='object'?SourceYaml:require('./yaml');
 const G=n=>'GDSG-RULE-'+String(n).padStart(4,'0'),A=n=>'OAS-RULE-'+String(n).padStart(4,'0');

 // ---------- Verbs ----------
 const VERBS='accept activate add allow apply approve archive assign attach authenticate authorize block build calculate cancel capture change check clear clone close compare complete compute configure confirm connect convert copy count create deactivate decline define delete deploy describe detach disable disconnect dismiss download duplicate edit enable end enroll execute expire export fetch filter find generate get grant import initiate insert install invite invoke issue join launch link list load lock log mark merge modify move notify open pause perform ping place post preview process provide publish query read receive refresh refund register reject release remove rename renew replace report request reset resolve restart restore resume retrieve retry return revoke rotate run save schedule search send set share show start stop store submit subscribe suspend swap sync synchronize test track transfer trigger unassign unblock uninstall unlink unlock unpublish unsubscribe update upgrade upload validate verify view void watch withdraw'.split(' ');
 const third=v=>/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ies':/(?:s|sh|ch|x|z|o)$/.test(v)?v+'es':v+'s';
 const BASE=new Set(VERBS),THIRD=new Map(VERBS.map(v=>[third(v),v]));
 // These words are often nouns, as in “List of orders” or “Request body,” so the next word decides.
 const NOUN=/^(?:block|build|change|check|copy|count|download|edit|end|export|filter|import|invite|issue|launch|link|list|load|lock|log|mark|merge|move|open|ping|place|post|preview|process|query|refund|release|report|request|reset|return|search|set|share|show|start|stop|store|sync|test|track|transfer|trigger|update|upgrade|upload|view|watch)s?$/;
 const AFTER_VERB=/^(?:a|an|the|all|any|one|each|every|this|these|your|our|its|their|new|existing|multiple|several|up|both|whether|if|or|and|to(?=\s)|information|details?)$/;
 const AFTER_NOUN=/^(?:of|for|that|which|is|are|was|contain(?:s|ing)?|in|on|with|from|by|containing|returned|used|body|ids?|names?|types?|status|results?|parameters?|objects?|items?|endpoint|response|url|uri|key|date|time|number|value)$/;
 // The verb that a text starts with, in either form, or null.
 function opening(text){
  const m=/^([A-Za-z]+)(?:(,?)\s+(\S+))?/.exec(text);if(!m)return null;
  const word=m[1].toLowerCase(),form=BASE.has(word)?'base':THIRD.has(word)?'third':'';if(!form||!m[3])return null;
  const next=m[3].toLowerCase().replace(/[^a-z]+$/,'');
  if(NOUN.test(word)&&!AFTER_VERB.test(next)&&AFTER_NOUN.test(next))return null;
  const verb=form==='base'?word:THIRD.get(word);
  // “Create and track orders” has a second verb that must change too, so the writer makes that change.
  const first=sentence(text),other=form==='base'?BASE:THIRD;
  const compound=[...first.matchAll(/(?:,|\band|\bor|\bthen)\s+([A-Za-z]+)/g)].some(x=>other.has(x[1].toLowerCase()));
  const change=form==='base'?third(verb):verb;
  return {word:m[1],form,compound,change:/^[A-Z]/.test(m[1])?change[0].toUpperCase()+change.slice(1):change};
 }
 const sentence=text=>{const m=/[.!?](?=\s|$)/.exec(text);return m?text.slice(0,m.index+1):text};

 // ---------- Names ----------
 const STYLES={snake:'snake_case',kebab:'kebab-case',camel:'camelCase',Pascal:'PascalCase'};
 // A single lowercase word fits every style except PascalCase, so it doesn't decide the style of a file.
 // A name with other characters, such as filter[status] or repos/list, isn't judged.
 const styleOf=s=>/^[a-z][a-z0-9]*$/.test(s)?'word':/^[a-z][a-z0-9]*(?:_[a-z0-9]+)+$/.test(s)?'snake':/^[a-z][a-z0-9]*(?:-[a-z0-9]+)+$/.test(s)?'kebab':/^[a-z][A-Za-z0-9]*$/.test(s)?'camel':/^[A-Z][A-Za-z0-9]*$/.test(s)&&/[a-z]/.test(s)?'Pascal':'';
 const words=s=>s.replace(/([a-z0-9])([A-Z])/g,'$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g,'$1 $2').split(/[\s_-]+/).filter(Boolean).map(w=>w.toLowerCase());
 const upper=w=>w[0].toUpperCase()+w.slice(1);
 const convert=(s,style)=>{const w=words(s);return style==='snake'?w.join('_'):style==='kebab'?w.join('-'):style==='Pascal'?w.map(upper).join(''):w[0]+w.slice(1).map(upper).join('')};

 const REPLACEMENT=/\b(?:use|instead|replac\w*|migrat\w*|supersed\w*|remov\w*|sunset\w*|alternative|switch|no longer)\b/i;
 const INSTEAD=/\binstead\b|\breplaced (?:by|with)\b|\bmigrat(?:e|ion)\b|\bsupersed\w+|\bswitch to\b/i;
 const SMALL=/^(?:a|an|the|of|for|to|in|by|and|or|with|from|on|at|as|per|via|into|if)$/i;
 const ORDINARY=new Set('account accounts address comment comments customer customers detail details event events file files group groups id invoice invoices item items key keys list message messages order orders page pages payment payments pet pets product products profile project projects report reports request requests role roles setting settings status subscription subscriptions tag tags task tasks team teams token tokens user users webhook webhooks'.split(' '));
 // Text that starts or ends with a list, table, heading, code block, or HTML isn't a plain sentence there.
 const BLOCK=/^\s*(?:[-*+>]\s|\d+[.)]\s|\||#{1,6}\s|```|~~~|<|!\[)/;
 const GENERIC=/(?:^| )(?:object|parameter|field|property|value|schema|model|resource|attribute)$/;
 const flat=s=>s.replace(/([a-z0-9])([A-Z])/g,'$1 $2').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();

 function run(d,walk,{flag,checked,google,advice,names=[]}){
  const Y=yaml(),source=d.source,plain=n=>n?.type==='scalar'&&n.style!=='alias'&&n.style!=='empty';
  const str=(n,name)=>{const v=Y.get(n,name);return plain(v)?d.text(v).trim():''};
  // Text of a field with the place of each character. Spaces around it are left out.
  const field=(n,name)=>{const v=Y.get(n,name);if(!plain(v))return null;const m=d.mapped(v),skip=/^\s*/.exec(m.text)[0].length,text=m.text.trim();return text?{node:v,text,at:m.at.slice(skip)}:null};
  const place=(f,from,to)=>({start:f.at[from],end:Math.max(f.at[to-1]+1,f.at[from]+1)});
  const oneLine=p=>!/\n/.test(source.slice(p.start,p.end));
  const g=(n,at,where,change,more)=>google&&flag(G(n),at,where,change,more),a=(n,at,where,change,more)=>advice&&flag(A(n),at,where,change,more);
  const did=(n,mine)=>{if(mine===G?google:advice)checked(mine(n))};
  // A problem that a file usually has everywhere is one finding, at the first place, with a count.
  const tallies=new Map(),tally=(n,hit,f,where)=>{did(n,G);const t=tallies.get(n)||{total:0,hits:0};t.total++;if(hit){t.hits++;t.first??={f,where}}tallies.set(n,t)};
  const summaries=[],lower=new Set(),named=Object.fromEntries(['path','parameter','property','schema','operation'].map(k=>[k,new Map()]));
  const own=new Set(names.flatMap(x=>x.split(/\s+/)).map(x=>x.toLowerCase()));
  const note=(kind,name,node,where)=>{if(name&&!named[kind].has(name))named[kind].set(name,{node,where})};
  const typed=(n,type)=>{const s=Y.get(n,'schema')||n,t=Y.get(s,'type');return t?.type==='seq'?t.items.some(x=>plain(x)&&d.text(x)===type):!!t&&plain(t)&&d.text(t)===type};

  function value(o,name,title){
   const n=o.node,f=field(n,'description');if(!f)return;const {text}=f,bool=typed(n,'boolean'),where=o.where;
   if(name){did(72,A);const want=flat(name),got=flat(text).replace(/^(?:the|a|an|this) /,'');if(want&&got&&(got===want||got.replace(GENERIC,'').trim()===want))a(72,place(f,0,sentence(text).length),where,'Say something that the name doesn’t, such as what the value controls, its format, or where it comes from.')}
   if(!title)return;
   if(!BLOCK.test(text)){
    did(745,G);
    const last=text.split('\n').at(-1),first=/^\S+/.exec(text)[0],final=/\S+$/.exec(text),end=/[.!?…:]["”’')\]*_`]*$/.test(text)||BLOCK.test(last)||/^(?:\s{4}|\t)/.test(last);
    const low=/^[a-z][a-z’',]*$/.test(first)&&first!==name,url=/^<|https?:|www\./.test(final[0]);
    if(low&&!end&&first===text)g(745,place(f,0,text.length),where,upper(text)+'.',{literal:true});
    else{
     if(low){const p=place(f,0,first.length);g(745,p,where,upper(source.slice(p.start,p.end)),{literal:oneLine(p)})}
     if(!end){const p=place(f,final.index,text.length),raw=source.slice(p.start,p.end),odd=(raw.match(/`/g)||[]).length%2||url;g(745,p,where,odd?'End the description with a period.':raw+'.',{literal:!odd})}
    }
    if(!bool&&!/^(?:true|whether|if|when)\b/i.test(text))tally(746,!/^(?:the|an?)\b/i.test(text),f,where);
   }
   if(bool){
    did(747,G);did(748,G);const other=/\b(?:false|otherwise|unless)\b/i.test(text);
    if(/^`?["“]?true["”]?`? (?:if|when)\b/i.test(text)){if(!other)g(748,place(f,0,sentence(text).length),where,'Say when the value is false too, as in “True if the order is paid, and false otherwise.”')}
    else if(!/\b(?:true|false|whether|if|when|indicat\w+|enabl\w+|disabl\w+)\b/i.test(text))g(747,place(f,0,sentence(text).length),where,'Say what happens if the value is true and if it’s false.');
    else if(/\bif (?:it’s |it's |set to )?[`"“]?true\b/i.test(text)&&!other)g(747,place(f,0,sentence(text).length),where,'Say what happens if the value is false too.');
    if(/\b(?:true|false)\b/i.test(text))tally(749,/[`"“](?:true|false)[`"”]/i.test(text),f,where);
   }
   const s=Y.get(n,'schema')||n,def=Y.get(s,'default');
   if(def){did(750,G);if(plain(def)&&d.text(def).trim()&&!/\bdefault/i.test(text)){const v=d.text(def).trim();g(750,place(f,0,sentence(text).length),where,'Explain what happens by default, and end with the value: Default: '+(v.length>40?v.slice(0,40)+'…':v)+'.')}}
  }
  function operation(o){
   const n=o.node,f=field(n,'description'),s=field(n,'summary');
   note('operation',str(n,'operationId'),Y.get(n,'operationId'),o.where);
   if(f&&!BLOCK.test(f.text)){
    const verb=opening(f.text);did(535,G);did(741,G);
    if(verb?.form==='base'){const p=place(f,0,verb.word.length);g(535,p,o.where,verb.compound?'Say what the operation does, and change each verb: '+verb.change+', not '+verb.word+'.':verb.change,{literal:!verb.compound})}
    else if(!verb){
     const m=/^(?:this|the) (?:(?:api|rest|http) )?(?:endpoint|method|operation|call|api|route|request|function)(?: (?:will|can|is used to))? /i.exec(f.text),next=m&&/^[A-Za-z]+/.exec(f.text.slice(m[0].length))?.[0].toLowerCase();
     if(m&&THIRD.has(next)){const p=place(f,0,m[0].length+next.length);oneLine(p)?g(741,p,o.where,upper(next),{literal:true}):g(741,p,o.where,'Start with the verb: '+upper(next)+'.')}
     else if(m||/^(?:use (?:this|the) (?:endpoint|method|operation|call|api|route)|(?:endpoint|api|method|operation) (?:to|for|that|which))\b/i.test(f.text))g(741,place(f,0,/^\S+(?: \S+)?/.exec(f.text)[0].length),o.where,'Start with a verb that says what the operation does, such as Returns, Creates, or Deletes.');
    }
   }
   if(s)summaries.push({s,where:o.where,verb:opening(s.text)});
  }
  function summary({s,where}){
   const {text}=s;did(73,A);did(75,A);did(76,A);did(77,A);
   if(/^(?:the|an?|this|endpoint|used to|allows? (?:you|users?|clients?)|use (?:this|the) (?:endpoint|method|operation|api)|(?:api|method|operation) (?:to|for|that|which))\b/i.test(text))a(73,place(s,0,/^\S+/.exec(text)[0].length),where,'Start the summary with a verb, such as List, Get, Create, Update, or Delete.');
   // Version 2.0 has its own limit of 120 characters, OAS-RULE-0069.
   if(text.length>80&&!(d.feature==='2.0'&&text.length>=120))a(75,place(s,0,/^\S+/.exec(text)[0].length),where,'Shorten the summary to 80 characters or fewer, and move the details to the description. It has '+text.length+'.');
   if(/[^.]\.$/.test(text)&&!/(?:\b[A-Za-z]\.){2}$|\betc\.$/.test(text)){
    const more=sentence(text)!==text,at=/\S+$/.exec(text).index,p=place(s,at,text.length);
    a(76,p,where,more?'Keep the summary to one phrase without a period, and move the rest to the description.':source.slice(p.start,p.end).replace(/\.$/,''),{literal:!more});
   }
   const list=[...text.matchAll(/[A-Za-z][A-Za-z’'-]*/g)].slice(1).map(x=>x[0]).filter(w=>!SMALL.test(w)&&!/[A-Z].*[A-Z]/.test(w)&&!own.has(w.toLowerCase()));
   const common=list.filter(w=>/^[A-Z]/.test(w)&&(lower.has(w.toLowerCase())||ORDINARY.has(w.toLowerCase())));
   if(common.length&&list.every(w=>/^[A-Z]/.test(w)))a(77,place(s,0,text.length),where,'Use sentence case. Use lowercase for '+common.map(w=>'“'+w+'”').join(', ')+(common.length===1?', unless it’s a name.':', unless they’re names.'));
  }

  walk(d,{text({node}){if(plain(node))for(const m of d.text(node).matchAll(/(?<=[a-z,;] )[a-z]{2,}/g))lower.add(m[0])},object(o){
   const n=o.node;if(o.type==='Path Item'){if(o.parent?.type==='Paths'&&o.key)for(const m of o.name.matchAll(/(?<=\/)[^/{}?#]+(?=\/|$)/g)){if(named.path.has(m[0]))continue;const k=d.mapped(o.key);note('path',m[0],{start:k.at[m.index],end:k.at[m.index+m[0].length-1]+1},o.where)}return}
   if(o.type==='Schema'){
    if(o.field==='properties'&&o.key)note('property',o.name,o.key,o.where);
    else if(o.key&&(o.field==='schemas'||o.parent?.type==='Definitions'||o.field==='definitions'))note('schema',o.name,o.key,o.where);
   }
   // Before version 3.1, tools ignore fields next to a reference.
   if(o.ref&&!(o.type==='Schema'&&d.feature>'3.0'))return;
   if(o.type==='Operation')operation(o);
   if(o.type==='Parameter'){const name=str(n,'name'),at=str(n,'in');if((at==='query'||at==='path'||at==='formData'))note('parameter',name,Y.get(n,'name'),o.where);value(o,name,true)}
   if(o.type==='Header')value(o,o.name,true);
   if(o.type==='Schema'){
    const property=o.field==='properties',component=o.key&&(o.field==='schemas'||o.parent?.type==='Definitions'||o.field==='definitions');
    if(property)value(o,o.name,true);else if(component)value(o,o.name,false);
    const f=!property&&field(n,'description');
    if(f){did(733,G);const m=/^(?:this (?:json )?(?:schema|object|class|model|type|resource|structure|entity|payload)\b|the (?:json )?(?:schema|object|class|model|resource|structure|entity|payload)(?= (?:is|represents|describes|contains|defines|holds|has|that|which|will|used|returned)\b))/i.exec(f.text);if(m)g(733,place(f,0,m[0].length),o.where,'Start with what the object is or holds, as in “An order from one customer.”')}
   }
   if(o.type==='Response'&&/^2/.test(o.name)&&(Y.get(n,'content')||Y.get(n,'schema'))){const f=field(n,'description');if(f&&!BLOCK.test(f.text))tally(751,!/^(?:the|an?|true)\b/i.test(f.text),f,o.where)}
   if((o.type==='Operation'||o.type==='Parameter'||o.type==='Header'||o.type==='Schema')&&str(n,'deprecated')==='true'){
    const f=field(n,'description');if(f&&!BLOCK.test(f.text)&&INSTEAD.test(f.text)){did(754,G);const first=sentence(f.text);if(!REPLACEMENT.test(first))g(754,place(f,0,first.length),o.where,'Put what to use instead in the first sentence, because lists and search results often show only that sentence.')}
   }
  }});
  summaries.forEach(summary);

  // Summaries: the verb form that most of them use. A tie goes to the base form, as in “List orders.”
  const verbs=summaries.filter(x=>x.verb);
  if(verbs.length>1){
   did(74,A);const base=verbs.filter(x=>x.verb.form==='base').length,main=base*2>=verbs.length?'base':'third',sample=main==='base'?'List orders':'Lists orders';
   for(const x of verbs)if(x.verb.form!==main)a(74,place(x.s,0,x.verb.word.length),x.where,x.verb.compound?'Use the same verb form as the other summaries, as in “'+sample+'.” Change each verb.':x.verb.change,{literal:!x.verb.compound});
  }
  const phrase={746:t=>t.hits+' of '+t.total+' descriptions of parameters and properties don’t start with “The” or “A.” Start each one with an article, as in “The number of orders to return.”',
   749:t=>t.hits+' of '+t.total+' descriptions of true or false values put true or false in code font or quotation marks. Google’s guide leaves both out in these descriptions.',
   751:t=>t.hits+' of '+t.total+' descriptions of successful responses don’t start with “The” or “A.” Say what the response holds, as in “The orders of the customer.”'};
  for(const [n,t] of tallies)if(t.hits)g(n,place(t.first.f,0,/^\S+/.exec(t.first.f.text)[0].length),t.first.where,phrase[n](t));

  // Names: the style that most names of a kind use. Three names are the fewest that show a style.
  const KINDS={path:[78,'path segments'],parameter:[79,'parameters'],property:[80,'properties'],schema:[81,'schemas'],operation:[82,'operation IDs']};
  for(const [kind,[n,many]] of Object.entries(KINDS)){
   const all=[...named[kind]].map(([name,x])=>({name,...x,style:styleOf(name)})).filter(x=>x.style),counts={};for(const x of all)if(x.style!=='word')counts[x.style]=(counts[x.style]||0)+1;
   const order=Object.entries(counts).sort((x,y)=>y[1]-x[1]),total=order.reduce((s,x)=>s+x[1],0);if(total<3)continue;
   did(n,A);const [main,most]=order[0];
   if(most/total<.6){const x=all.find(x=>x.style!=='word');a(n,x.node,x.where,'Use one style for '+many+'. This file uses '+order.map(([k,c])=>STYLES[k]+' for '+c).join(', ')+'.');continue}
   for(const x of all)if(x.style!==main&&(x.style!=='word'||main==='Pascal'))a(n,x.node,x.where,'Most '+many+' in this file use '+STYLES[main]+'. In that style, this name is “'+convert(x.name,main)+'.” Changing a published name breaks the code that uses it.');
  }
 }
 return {run,opening,styleOf,convert};
})();
if(typeof module!=='undefined')module.exports=OpenApiStyle;
