"use strict";
// Google topic rules that need the structure of a document: headings, lists, tables, links, images, and sentences.
// Rules that only match wording are data in baseline/google-rules.json, and google.js matches them. Each check here
// reports a rule by its catalog number. A one-click fix is offered only when the changed words aren't protected text.
const GoogleTopics=(()=>{
 const id=n=>'GDSG-RULE-'+String(n).padStart(4,'0');
 const VERBS='add|adjust|allow|apply|assign|attach|back up|build|change|check|choose|clear|click|close|configure|connect|copy|create|define|delete|deploy|disable|download|drag|edit|enable|enter|export|find|follow|go|grant|import|install|move|note|open|paste|press|provide|remove|rename|replace|restart|review|run|save|scroll|search|select|send|set|sign|specify|start|stop|submit|tap|test|turn|type|update|upload|use|verify|view|wait'.split('|');
 const VERB=new RegExp('^(?:'+VERBS.join('|')+')\\b','i'),ACT='(?:Click|Select|Choose|Tap|Press|Enter|Type|Clear|Open|Drag|Set)';
 // Words that start an ordinary sentence, so a capital after a colon isn't part of a name.
 const PLAIN='The|This|These|That|Those|A|An|It|You|Your|We|They|There|If|When|To|For|Each|All|Any|Some|Every|In|On|By|With|Only|How|What|Where|Whether|One|Two|Both|No|Not|Use|Add|Create|Choose|Select|Enter|Set|Open|Make|Check|Run|Save|Specifies|Shows|Displays|Lists|Contains|Controls|Lets|Provides|Returns|Defines|Describes|Stores|Sends|Creates';
 // Abbreviations that readers of technical documents usually know, so they need no spelled-out form.
 const KNOWN=new Set('AI AM PM API APIS ASCII ATM AWS BIOS CD CDN CI CLI CPU CPUS CRM CSS CSV CVE DB DDL DHCP DML DNS DOM DVD EC2 EOF ETL EU FAQ FAQS FTP GB GCP GIF GIT GMT GNU GPS GPU GPUS GUI HDD HTML HTTP HTTPS IBM ID IDE IDES IDS IE IIS IMAP IP ISO IT JAR JDK JPEG JPG JS JSON JSX JVM JWT KB LAN LDAP LED LLM LLMS MAC MB MD MDX MFA MIT ML MP3 MP4 MS NFS NIC OAUTH OK OS OSS PC PCS PDF PDFS PHP PNG PR PRS QA RAM README REPL REST RFC ROM RPC RSS SAP SDK SDKS SFTP SHA SLA SMS SMTP SOAP SQL SSD SSH SSL SSO STDIN SVG TB TCP TCP/IP TLS TOML TSV TTL TV TXT UDP UI UK UNIX URI URL URLS US USA USB UTC UTF UUID UX VAT VCPU VM VMS VPC VPN VS WAN WASM WWW XML XSS YAML ZIP AND OR NOT NULL TRUE FALSE GET POST PUT PATCH HEAD NOTE TIP TODO WARNING MUST SHOULD MAY YES NO ON OFF ALL ANY NEW IF THE A I III II IV VI ESC CTRL ALT TAB DEL END HOME PST EST ET PT CET USD EUR GBP INR LICENSE CONTRIBUTING CHANGELOG LLC DOCX GUID AAAA IPV4 IPV6'.split(' '));
 const HTML=/^\/?(?:a|b|i|p|u|br|hr|h[1-6]|li|ol|ul|dl|dt|dd|td|th|tr|em|div|img|pre|sub|sup|svg|nav|code|span|body|head|html|link|meta|main|form|input|table|thead|tbody|style|title|video|audio|label|button|canvas|script|select|option|header|footer|section|article|iframe|strong|details|summary|textarea|template|slot|picture|source)$/;
 const COLON=new RegExp('(?<=\\p{Ll}{2}): ('+PLAIN+')(?= \\p{Ll})','gu');
 const ING={adding:'add',adjusting:'adjust',analyzing:'analyze',applying:'apply',assigning:'assign',attaching:'attach',authenticating:'authenticate',authorizing:'authorize',building:'build',calling:'call',changing:'change',checking:'check',choosing:'choose',cleaning:'clean',comparing:'compare',configuring:'configure',connecting:'connect',controlling:'control',converting:'convert',copying:'copy',creating:'create',customizing:'customize',defining:'define',deleting:'delete',deploying:'deploy',designing:'design',disabling:'disable',downloading:'download',editing:'edit',enabling:'enable',exporting:'export',finding:'find',fixing:'fix',formatting:'format',generating:'generate',getting:'get',granting:'grant',handling:'handle',importing:'import',installing:'install',integrating:'integrate',launching:'launch',listing:'list',loading:'load',making:'make',managing:'manage',migrating:'migrate',modifying:'modify',monitoring:'monitor',moving:'move',opening:'open',optimizing:'optimize',organizing:'organize',performing:'perform',planning:'plan',preparing:'prepare',protecting:'protect',publishing:'publish',reading:'read',removing:'remove',renaming:'rename',replacing:'replace',resolving:'resolve',restoring:'restore',retrieving:'retrieve',reviewing:'review',running:'run',saving:'save',scheduling:'schedule',searching:'search',securing:'secure',selecting:'select',sending:'send',setting:'set',sharing:'share',specifying:'specify',starting:'start',stopping:'stop',storing:'store',testing:'test',tracking:'track',troubleshooting:'troubleshoot',understanding:'understand',updating:'update',upgrading:'upgrade',uploading:'upload',using:'use',validating:'validate',verifying:'verify',viewing:'view',working:'work',writing:'write'};
 const blank=s=>' '.repeat(s.length),fill=s=>'x'.repeat(s.length);
 // Same length as the line: code and URLs become one word, and link targets, tags, and Markdown marks become spaces.
 const noCode=s=>s.replace(/\{\{.*?\}\}/g,blank).replace(/(`+)(?!`).*?(?<!`)\1(?!`)/g,m=>'\u0001'.repeat(m.length)),
  reading=s=>noCode(s).replace(/\u0001+/g,fill).replace(/!\[[^\]]*\]\([^)]*\)/g,blank).replace(/\]\((?:[^()]|\([^)]*\))*\)/g,blank).replace(/<[^>]+>/g,blank).replace(/https?:\/\/[^\s)]+/g,fill).replace(/\*\*|__|[[\]]/g,blank);
 const MARK=/^(\s*(?:>\s*)*)([-*+]|\d+[.)])(\s+)(?=\S)/;
 const cut=s=>{const out=[];let at=0;for(const c of s.replace(/\\\|/g,'  ').split('|')){out.push({at,text:c});at+=c.length+1}return out};
 const cells=s=>{const c=cut(s);if(!c[0].text.trim())c.shift();if(c.length&&!c.at(-1).text.trim())c.pop();return c.map(x=>{const lead=x.text.match(/^\s*/)[0].length;return {at:x.at+lead,text:x.text.trim()}})};
 const divider=s=>!!s&&s.includes('|')&&/^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/.test(s);

 // The shape of the document: what each line is, and its headings, lists, tables, and paragraphs.
 function outline({lines,safe,parsed,skips}){
  const why=new Map(skips.map(x=>[x.line-1,x.reason])),off=i=>why.has(i)&&why.get(i)!=='Protected inline content',code=i=>/^(?:Fenced code|Code block)$/.test(why.get(i)||'');
  const kind=lines.map(()=>''),read=lines.map((s,i)=>off(i)?blank(s):reading(s)),heads=[],tables=[],lists=[],paras=[];
  for(let i=0;i<lines.length;i++){
   // An indented line that isn't reviewed can continue a list item, so the end of that item isn't known.
   if(off(i)&&lines[i].trim()&&/^\s/.test(lines[i])&&['item','lazy'].includes(kind[i-1])){const l=lists.filter(l=>l.open).at(-1);if(l)l.items.at(-1).cut=true}
   if(off(i)||!lines[i].trim())continue;
   const h=lines[i].match(/^( {0,3})(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/);
   if(h){kind[i]='heading';const text=h[3]||'';heads.push({i,level:h[2].length,at:text?lines[i].indexOf(text,h[1].length+h[2].length):0,text});continue}
   if(parsed.setext.has(i)){kind[i]='heading';heads.push({i,level:/^\s*=/.test(lines[i+1])?1:2,at:lines[i].search(/\S/),text:lines[i].trim()});continue}
   if(lines[i].includes('|')&&!off(i+1)&&divider(lines[i+1])){
    const t={i,rows:[]};kind[i]=kind[i+1]='table';let k=i+2;while(k<lines.length&&!off(k)&&lines[k].includes('|')){kind[k]='table';t.rows.push(k);k++}
    tables.push(t);i=k-1;continue
   }
   if(/^\s*(?:[-*_]\s*){3,}$/.test(lines[i])){kind[i]='rule';continue}
   const m=lines[i].match(MARK);kind[i]=m?'item':/^\s*\[\^[^\]]+\]:/.test(lines[i])?'footnote':'text';
   if(kind[i]==='text'&&i&&['item','lazy'].includes(kind[i-1]))kind[i]='lazy';
   else if(kind[i]==='text'&&/^\s{2,}/.test(lines[i])&&lists.some(l=>l.open))kind[i]='lazy';
   if(m){
    const indent=m[1].length,number=/\d/.test(m[2]);for(const l of lists)if(l.open&&l.indent>indent)l.open=false;
    let list=lists.find(l=>l.open&&l.indent===indent);if(list&&list.number!==number){list.open=false;list=null}
    if(!list)lists.push(list={indent,number,open:true,items:[],nested:lists.some(l=>l.open)});
    list.items.push({i,end:i,at:m[0].length});
   }else if(kind[i]==='lazy'){const l=lists.filter(l=>l.open).at(-1);if(l)l.items.at(-1).end=i}
   else for(const l of lists)l.open=false;
   if(kind[i]!=='item'&&kind[i]!=='lazy')for(const l of lists)l.open=false;
  }
  for(const l of lists)l.start=l.items[0].i;
  for(let i=0;i<lines.length;i++)if(kind[i]==='text'){const from=i;while(kind[i+1]==='text')i++;paras.push({from,to:i})}
  return {off,code,kind,read,heads,tables,lists,paras};
 }

 function scan(env){
  const {lines,safe,db,flag,format}=env,doc=env.outline||outline(env),{off,code,kind,read,heads,tables,lists,paras}=doc;
  const markdown=format!=='DOCX'&&format!=='TXT',titleCase=typeof headingTitleCase==='function'?headingTitleCase:require('./extended').headingTitleCase;
  const has=n=>Object.hasOwn(db.rules,id(n));
  // Advice, or a one-click fix when a replacement is given and the words can be edited.
  const say=(n,i,at,len,advice)=>{if(has(n)&&len>0)flag(i,id(n),at,len,advice,false)};
  const fix=(n,i,at,len,after,advice)=>{if(has(n)&&len>0)lines[i].slice(at,at+len)===safe[i].slice(at,at+len)?flag(i,id(n),at,len,after,true):flag(i,id(n),at,len,advice,false)};
  const each=(re,use,on=i=>true)=>lines.forEach((s,i)=>{if(off(i)||!s.trim()||!on(i))return;const t=noCode(s);for(const m of t.matchAll(re))use(i,m,s)});
  const next=i=>{let k=i+1;while(k<lines.length&&!lines[k].trim())k++;return k<lines.length?k:-1},prev=i=>{let k=i-1;while(k>=0&&!lines[k].trim())k--;return k};
  const lastWord=(i,from=lines)=>{const s=from[i].trimEnd(),m=s.match(/\S+$/);return {at:m.index,text:m[0]}};

  // ---------- Headings ----------
  heads.forEach((h,k)=>{
   const {i,level,at,text}=h,masked=safe[i].slice(at,at+text.length),before=heads[k-1];
   if(!text){say(53,i,0,lines[i].length,'Add heading text, or remove the heading.');return}
   if(before&&level>before.level+1)say(51,i,at,text.length,'Use a level-'+(before.level+1)+' heading, or add the level that’s missing.');
   const n=next(i+(env.parsed.setext.has(i)?1:0)),after=heads[k+1];
   if(n<0||after&&after.i===n&&after.level<=level)say(53,i,at,text.length,'Add content after the heading, or remove the heading.');
   if(level===1&&heads.slice(0,k).some(x=>x.level===1))say(218,i,at,text.length,'Use a level-2 heading. Keep one level-1 heading on a page.');
   else if(k&&heads[0].level===1&&heads[0].text.toLowerCase()===text.toLowerCase())say(219,i,at,text.length,'Use a heading that differs from the page title.');
   if(titleCase(masked,db))say(103,i,at,text.length,'Use sentence case: capitalize only the first word and names.');
   if(/[^.]\.$/.test(text)&&!/\b(?:etc|vs|Inc|Ltd|Corp|a\.m|p\.m|U\.S)\.$/i.test(text)){const w=lastWord(i);if(w.text.endsWith('.'))fix(104,i,w.at,w.text.length,w.text.slice(0,-1),'Remove the period.')}
   const opt=text.match(/^(.+?)[\s:–-]*\((?:optional)\)$/i);
   if(opt)fix(217,i,at,text.length,'Optional: '+opt[1],'Start the heading with “Optional:”.');
   const ing=text.match(/^(\p{L}+ing) (\p{L}+)/u),verb=ing&&Object.hasOwn(ING,ing[1].toLowerCase())&&ING[ing[1].toLowerCase()];
   if(verb&&!/^(?:getting started|working with|understanding|troubleshooting)/i.test(text)){
    const base=/^\p{Lu}/u.test(ing[1])?verb[0].toUpperCase()+verb.slice(1):verb;
    if(/^(?:a|an|the|your|multiple|new|custom|existing|this|these|all)$/i.test(ing[2]))fix(221,i,at,ing[1].length,base,'Start with '+base+' if the section describes a task.');
    else say(221,i,at,ing[1].length,'Start with '+base+' if the section describes a task.');
   }
   const num=text.match(/^(?:(?:Step|Part|Phase) \d+(?:[:.)–—-]| -)?|\d+[.)])(?=\s+\p{L})/iu);
   if(num)say(225,i,at,num[0].length,'Remove the number. Show the order with a numbered list, or in the text.');
   const t=noCode(text),span=t.match(/^\u0001+$|\u0001+$/);
   if(span)say(226,i,at+span.index,span[0].length,'Add a noun that says what the code is, or describe it in words.');
   const link=t.match(/(?<!!)\[[^\]]+\]\([^)]*\)/);if(link)say(227,i,at+link.index,link[0].length,'Move the link to the text below the heading.');
   const anchor=t.match(/\{#([^}\s]*[\p{Lu}_][^}\s]*)[^}]*\}/u);if(anchor)say(232,i,at+anchor.index,anchor[0].length,'Use lowercase letters and hyphens in the anchor.');
  });
  for(const p of paras){
   const s=lines[p.from].trim(),m=p.from===p.to&&s.match(/^(?:\*\*([^*]+)\*\*|__([^_]+)__)$/),text=m&&(m[1]||m[2]);
   if(text&&!/[.:!?,;]$/.test(text)&&text.split(/\s+/).length<=10&&p.from&&next(p.from)>p.from+1&&['text','item','table'].includes(kind[next(p.from)]))say(54,p.from,lines[p.from].indexOf(s),s.length,'If this line is a heading, use a heading style or #.');
  }

  // ---------- Sentences and paragraphs ----------
  const blocks=[...paras.map(p=>({...p,para:true})),...lists.flatMap(l=>l.items.map(x=>({from:x.i,to:x.end,skip:x.at})))];
  for(const b of blocks){
   let text='',map=[];for(let i=b.from;i<=b.to;i++){if(i===b.from&&b.skip){text+=read[i].slice(b.skip)+'\n';map.push([0,i,b.skip])}else{map.push([text.length,i,0]);text+=read[i]+'\n'}}
   const place=p=>{const [from,i,shift]=map.findLast(x=>x[0]<=p);return {i,at:p-from+shift}};
   const parts=[];let start=0;for(const m of text.matchAll(/(?<!\b(?:e\.g|i\.e|vs|etc|Dr|Mr|Ms|No))[.!?:]["”')\]]*\s+(?=["“(]?[\p{Lu}\p{N}x])/gu)){parts.push([start,m.index+m[0].trimEnd().length]);start=m.index+m[0].length}
   parts.push([start,text.trimEnd().length]);
   for(const [from,to] of parts){
    const lead=text.slice(from,to).match(/^\s*/)[0].length,body=text.slice(from+lead,to),count=(body.match(/[\p{L}\p{N}][^\s]*/gu)||[]).length;
    if(count<26)continue;const p=place(from+lead),end=Math.min(lines[p.i].trimEnd().length,p.at+body.length);
    say(44,p.i,p.at,end-p.at,'This sentence has '+count+' words. Aim for fewer than 26.');
   }
   if(b.para){
    const first=parts.map(([a,z])=>(text.slice(a,z).match(/^\s*(\p{Lu}[\p{L}’']*\s+[\p{L}\p{N}’'-]+)/u)||[])[1]?.replace(/\s+/g,' ').toLowerCase());
    const k=first.findIndex((w,k)=>w&&w===first[k+1]&&w===first[k+2]);
    if(k>=0){const at=parts[k+2][0]+text.slice(parts[k+2][0]).search(/\S/),p=place(at);say(609,p.i,p.at,Math.min(first[k].length,lines[p.i].length-p.at),'Start this sentence in a different way, or combine the sentences.')}
   }
   const full=parts.filter(([a,z])=>/[.!?]["”')\]]*$/.test(text.slice(a,z)));
   if(b.para&&full.length>6){const p=place(text.search(/\S/));say(390,p.i,p.at,lines[p.i].trimEnd().length-p.at,'This paragraph has '+full.length+' sentences. Consider splitting it.')}
  }
  if(markdown)lines.forEach((s,i)=>{
   if(off(i)||!['text','lazy','item'].includes(kind[i]))return;
   const m=noCode(s).match(/<br\s*\/?>/i);if(m)return say(39,i,m.index,m[0].length,'Remove the line break. Start a new paragraph or a list if you need one.');
   const t=s.match(/(?<=\S)(?: {2,}|\\)$/);if(t&&['text','lazy'].includes(kind[i+1]))say(39,i,Math.max(0,s.trimEnd().search(/\S+$/)),s.length-Math.max(0,s.trimEnd().search(/\S+$/)),'Remove the forced line break at the end of the line.');
  });

  // ---------- Commas and colons ----------
  lines.forEach((s,i)=>{
   if(off(i)||!s.trim())return;const t=safe[i],prose=['text','lazy','item'].includes(kind[i]);
   if(prose)for(const m of t.matchAll(COLON)){
    const lead=t.slice(0,m.index).split(/[.!?] /).pop().trim(),words=lead.replace(MARK,'').split(/\s+/).length;
    if(words>=4&&s.slice(0,m.index).trimEnd().endsWith(t.slice(0,m.index).trimEnd().slice(-3)))fix(107,i,m.index+2,m[1].length,m[1][0].toLowerCase()+m[1].slice(1),'Start with a lowercase letter.');
   }
   if(!kind[i])return;
   const W='[\\p{L}\\p{N}][\\p{L}\\p{N}’\'-]*';
   for(const m of t.matchAll(new RegExp('(?<!\\p{L})('+W+'(?: '+W+')?), ('+W+'(?: '+W+')?), ('+W+'(?: '+W+')?) (and|or) (?='+W+')','gu')))
    if(!/\b(?:and|or|which|who|you|it|they|we|is|are|if|when|then)\b/i.test(m[1]+' '+m[2]+' '+m[3])&&!(/^\p{Lu}/u.test(m[1])&&/^(?:In|On|After|Before|When|If|For|To|By|With|From|As|At|During|Once|Until|While|Since)\b/.test(m[1]))){const w=m[3].split(' ').pop(),pos=t.lastIndexOf(w+' '+m[4],m.index+m[0].length);fix(117,i,pos,w.length,w+',','Add a comma before '+m[4]+'.')}
   for(const m of t.matchAll(new RegExp('(?<!\\p{L})('+W+'), ('+W+') (and|or) ('+W+')(?=\\s*(?:[.;:)|]|$))','gu'))){
    const lead=t.slice(0,m.index).split(/[.!?:;|(]\s*/).pop().replace(MARK,'').trim();
    if(/,\s*$/.test(t.slice(0,m.index))||lead.split(/\s+/).filter(Boolean).length<(VERB.test(lead)?1:2)||/^(?:In|On|After|Before|When|If|For|To|By|With|From|As|At|During|Once|Until|While|Since|Because|Although|Where|Unless)\b/i.test(lead)||/\b(?:and|or|which|who|you|it|they|we|he|she|is|are|then|not|also|however)\b/i.test(m[1]+' '+m[2]+' '+m[4]))continue;
    fix(117,i,m.index+m[1].length+2,m[2].length,m[2]+',','Add a comma before '+m[3]+'.');
   }
  });

  // ---------- Abbreviations ----------
  if(has(11)){
   // A spelled-out form can come before or after the abbreviation, and only the first use needs it.
   const all=lines.filter((s,i)=>!off(i)).join('\n'),done=new Set();
   safe.forEach((s,i)=>{
    if(!['text','lazy','item'].includes(kind[i])||!/\p{Ll}/u.test(s))return;
    for(const m of s.matchAll(/(?<![\p{L}\p{N}_.\/&+#-])\p{Lu}{2,5}(?=s?(?![\p{L}\p{N}_\/&+#-]))(?!\.\p{L})/gu)){
     const a=m[0];if(done.has(a)||KNOWN.has(a)||lines[i].slice(m.index,m.index+a.length)!==a)continue;done.add(a);
     if(/\p{Lu}{2,}\s+$/u.test(s.slice(0,m.index))||/^\s+\p{Lu}{2,}/u.test(s.slice(m.index+a.length)))continue;
     if(all.includes('('+a)||new RegExp('(?<!\\p{L})'+a+'s? \\(\\p{L}+[ -]','u').test(all))continue;
     say(11,i,m.index,a.length,'Spell it out on first use, with the abbreviation in parentheses, unless readers know it.');
    }
   });
  }

  // ---------- Lists and procedures ----------
  for(const l of lists){
   const items=l.items.map(x=>({...x,raw:lines[x.i].slice(x.at),read:read[x.i].slice(x.at).trim(),last:read[x.end].trimEnd()}));
   if(items.length===1&&!l.nested){
    const x=items[0];if(l.number)say(477,x.i,x.at,x.raw.trimEnd().length,'Write one step as a sentence, or use a bullet.');
    else if(!VERB.test(x.read)&&!/^[\w-]+:/.test(x.raw))say(302,x.i,x.at,x.raw.trimEnd().length,'Write one item as a sentence.');
   }
   const p=l.start-1>=0&&lines[l.start-1].trim()?l.start-1:prev(l.start);
   if(!l.nested&&p>=0&&!off(p)&&kind[p]==='text'){
    const s=read[p].trimEnd(),raw=lines[p].trimEnd(),sentence=s.split(/(?<=[.!?])\s+/).pop().trim(),words=sentence.split(/\s+/).length;
    if(/[\p{L}\p{N}]$/u.test(raw)&&words>=3){const w=lastWord(p);fix(l.number?475:310,p,w.at,w.text.length,w.text+':','End the introduction with a colon.')}
    else if(/:$/.test(raw)&&(/^To [^,:]+:$/.test(sentence)||/\b(?:can|to|is|are|you|by|for|with|if|when|that|will|must|should|include|includes|either|be):$/i.test(sentence))){const at=read[p].lastIndexOf(sentence);say(l.number?476:311,p,at,sentence.length,l.number?'Use a complete sentence, such as To customize the buttons, follow these steps:':'Use a complete sentence, such as The app supports the following formats:')}
   }
   for(const x of items){
    const w=x.raw.match(/^\p{Ll}[\p{Ll}’'-]*(?=[\s.,:;]|$)/u);
    if(w&&/\s\S/.test(x.raw.trim())&&safe[x.i].slice(x.at,x.at+w[0].length)===w[0]&&!/^(?:[\w-]+:|(?:and|or)\b)/.test(x.raw))fix(112,x.i,x.at,w[0].length,w[0][0].toUpperCase()+w[0].slice(1),'Start the item with a capital letter.');
    const dash=noCode(x.raw).match(/^(?:\*\*[^*]+\*\*|__[^_]+__|\u0001+|\[[^\]]+\]\([^)]*\)|[\p{L}\p{N}][\p{L}\p{N}-]*(?: [\p{L}\p{N}][\p{L}\p{N}-]*){0,3})( +(?:-{1,2}|–|—) +|—)(?=\S)/u);
    if(dash&&!/\d$/.test(x.raw.slice(0,dash[0].length-dash[1].length)))fix(132,x.i,x.at+dash[0].length-dash[1].length,dash[1].length,': ','Use a colon.');
    const run=x.raw.match(new RegExp('^(?:\\*\\*[^*]+:\\*\\*|\\*\\*[^*]+\\*\\*:) +('+PLAIN+')(?= \\p{Ll})','u'));
    if(run)fix(323,x.i,x.at+run[0].length-run[1].length,run[1].length,run[1][0].toLowerCase()+run[1].slice(1),'Start with a lowercase letter.');
    const low=x.raw.match(/^(?:\*\*(\p{Ll}\p{Ll}[^*]*)[:.]\*\*|\*\*(\p{Ll}\p{Ll}[^*]*)\*\*:)/u);if(low)say(322,x.i,x.at,low[0].length,'Start the term with a capital letter.');
    if(l.number){
     const where=x.read.match(new RegExp('^'+ACT+'\\b[^.,]*?\\s(?:in|on|from) the (?:\\S+\\s+){0,4}(?:page|pane|panel|window|dialog|menu|tab|section|toolbar|screen)(?=\\s*(?:[.,]|$))','u'));
     if(where)say(489,x.i,x.at,Math.min(where[0].length,x.raw.length),'Say where first: In the pane, or On the page, and then the action.');
     else if(new RegExp('^'+ACT+'\\b[^.,:]*? to (?!the\\b|a\\b|an\\b|your\\b|this\\b|\\d)(?:'+VERBS.join('|')+'|see|finish|confirm|continue|show|display|get)\\b').test(x.read))say(492,x.i,x.at,x.raw.trimEnd().length,'State the goal first: To save the file, click.');
    }
   }
   const tail=items.at(-1);if(items.length>1&&/^(?:etc\.?|and so (?:on|forth)|and (?:more|others)|…|\.\.\.)[.!]?$/i.test(tail.read))say(328,tail.i,tail.at,tail.raw.trimEnd().length,'Remove this item, and say in the introduction that the list isn’t complete.');
   if(items.length>=3&&items.every(x=>!x.cut&&x.read.split(/\s+/).length>=4)){
    const ends=items.map(x=>/[.]["”')*_]*$/.test(x.last)?1:/[\p{L}\p{N}`)*_"”]$/u.test(x.last)?0:-1),yes=ends.filter(e=>e===1).length,no=ends.filter(e=>e===0).length;
    if(yes&&no&&yes+no===items.length){const k=ends.indexOf(yes>=no?0:1),x=items[k],w=lastWord(x.end,read);say(317,x.end,w.at,w.text.length,yes>=no?'End every item with a period, or none.':'Leave the period out, or end every item with one.')}
   }
  }
  lines.forEach((s,i)=>{
   if(off(i)||!['text','lazy','item'].includes(kind[i]))return;
   for(const m of read[i].matchAll(/(?<=^[\s>*+-]*|^\s*\d+[.)]\s+|[.!?:]\s+)(?:Click|Select|Choose|Tap|Press|Enter|Use|See|Run|Open|Add|Install|Delete|Restart|Contact|Skip|Set)\b[^.,;:!?]{3,}? (if you(?:’re|'re)? |unless you |when you )(?:want|need|have|don|are|use|see|get|can|prefer|must|run|not)?\b[^.!?]*/gu))
    say(545,i,m.index,m[0].trimEnd().length,'Put the condition first: If you want to, and then the action.');
  });

  // ---------- Code samples ----------
  if(markdown)for(let i=0;i<lines.length;i++){
   if(!code(i)||i&&code(i-1)||!/^\s*(?:>\s*)?(?:`{3,}|~{3,})/.test(lines[i]))continue;
   const p=prev(i);if(p<0)continue;
   if(kind[p]==='heading'){const h=heads.find(x=>x.i===p);if(h?.text)say(785,p,h.at,h.text.length,'Add a sentence that introduces the code sample.')}
   else if(['text','lazy'].includes(kind[p])&&/[\p{L}\p{N}]$/u.test(lines[p].trimEnd())&&read[p].trim().split(/\s+/).length>=4){const w=lastWord(p);fix(786,p,w.at,w.text.length,w.text+':','End the introduction with a colon.')}
  }

  // ---------- Tables ----------
  for(const t of tables){
   const head=cells(lines[t.i]),width=lines[t.i].trimEnd().length;
   if(head.length===1)say(555,t.i,0,width,'Use a list for one column.');
   else if(t.rows.length===1)say(554,t.i,0,width,'Use a list or a sentence for one row.');
   for(const c of head){
    if((read[t.i].slice(c.at,c.at+c.text.length).match(/[\p{L}\p{N}]\S*/gu)||[]).length>6)say(574,t.i,c.at,c.text.length,'Shorten the column heading to a few words.');
    const masked=safe[t.i].slice(c.at,c.at+c.text.length);
    if(titleCase(masked,db)||/^\p{Lu}\p{Ll}+ (?:Name|Value|Type|Description|Status|Date|Time|Number|Size|Level|Limit|Format|Field|Action|Message|Version|Code)$/u.test(masked))say(113,t.i,c.at,c.text.length,'Use sentence case: capitalize only the first word and names.');
    const end=c.text.match(/^(.*[^.:;,])[.:;,]$/);if(end)fix(575,t.i,c.at,c.text.length,end[1],'Remove the punctuation at the end.');
   }
   const p=prev(t.i);
   if(p<0||kind[p]==='heading'||kind[p]==='table')say(560,t.i,0,width,'Add a sentence that says what the table shows.');
   else if(kind[p]==='text'&&/[\p{L}\p{N}]$/u.test(lines[p].trimEnd())&&read[p].trim().split(/\s+/).length>=4){const w=lastWord(p);fix(560,p,w.at,w.text.length,w.text+'.','End the introduction with a period or a colon.')}
  }

  each(/^\s*(?:\*\*|__|_|\*)?(?:Table|Figure) \d+(?:\*\*|__|_|\*)?(?::| [-–—])/g,(i,m)=>say(565,i,m[0].match(/^\s*/)[0].length,m[0].trim().length,'End the label with a period, as in **Table 1.**, and then add the description.'));
  each(/<t[dh]\b[^>]*\b(?:col|row)span\s*=[^>]*>/gi,(i,m)=>say(569,i,m.index,m[0].length,'Split the cell so that each row and column has its own.'));

  // ---------- Links ----------
  const links=[];each(/(?<!!)\[((?:[^[\]]|\[[^\]]*\])+)\]\(\s*<?((?:[^()\s]|\([^)]*\))*)>?(?:\s+["'][^)]*["'])?\s*\)/g,(i,m,raw)=>links.push({i,at:m.index,len:m[0].length,text:raw.slice(m.index+1,m.index+1+m[1].length),url:m[2]}));
  const section=i=>heads.findLastIndex(h=>h.i<=i),targets=new Map(),names=new Map();
  links.forEach((l,k)=>{
   const {i,at,len,url}=l,text=l.text.trim(),plain=text.replace(/[*_`]/g,'').trim(),image=/^!\[/.test(text),before=links[k-1];
   if(image)return;
   const vague=/^(?:click here|here|this|link|this link|read more|more|learn more|more info(?:rmation)?|read this|details|see here|go|(?:this|the following) (?:document|article|page|topic|guide|section|post|site)|read this document)[.!]?$/i.test(plain);
   if(vague)say(57,i,at,len,'Use link text that says where the link goes, such as the page title.');
   if(before&&before.i===i&&!lines[i].slice(before.at+before.len,at).trim()&&!/^!\[/.test(before.text))say(59,i,at,len,'Put a word or a character between the links.');
   if(/^https?:\/\/|^www\./.test(plain))say(840,i,at,len,'Use the page title or a description as the link text.');
   else if(plain.split(/\s+/).length>12)say(837,i,at,len,'Shorten the link text to a few words.');
   if(/[^.][.,;:!]$|[^.]\?$/.test(plain)&&!/\b(?:etc|Inc|Ltd|Corp)\.$/.test(plain)&&/[.,;:]$/.test(plain)||/^["“].*["”]$/.test(plain))say(595,i,at,len,'Move the punctuation outside the link text.');
   const short=lines[i].slice(at+len).match(/^ \(\p{Lu}{2,}s?\)/u);if(short)say(841,i,at,len+short[0].length,'Put the abbreviation in the link text.');
   const file=url.match(/^mailto:|\.(pdf|zip|exe|dmg|msi|pkg|csv|xlsx?|docx?|pptx?|tar|gz|tgz|7z|rar|deb|rpm|iso|apk)(?:[?#]|$)/i),around=(plain+' '+lines[i].slice(at+len,at+len+25)).toLowerCase();
   if(file&&!(file[1]?around.includes(file[1].toLowerCase())||/download|installer/.test(around+lines[i].slice(0,at).toLowerCase()):/@|e-?mail/.test(around+lines[i].slice(0,at).toLowerCase())))say(848,i,at,len,file[1]?'Say that the link downloads a file, and name the file type.':'Say that the link opens an email.');
   if(/["“]$/.test(lines[i].slice(0,at))&&/^["”]/.test(lines[i].slice(at+len)))say(855,i,at-1,len+2,'Remove the quotation marks around the link.');
   const lead=lines[i].slice(0,at).match(/(?<![\p{L}])((?:R|r)efer to|(?:C|c)heck out|(?:C|c)onsult|(?:T|t)ake a look at)(?= (?:the |our )?$)/u);
   if(lead)fix(845,i,lead.index,lead[1].length,/^[A-Z]/.test(lead[1])?'See':'see','Use see.');
   if(kind[i]!=='table'&&url){
    const key=section(i)+' '+url;if(targets.has(key))say(828,i,at,len,'This section already links to this page. Remove one of the links.');else targets.set(key,l);
    const name=plain.toLowerCase();if(!vague)if(names.has(name)&&names.get(name)!==url)say(836,i,at,len,'Another link uses this text for a different page. Use different text.');else names.set(name,url);
   }
  });
  each(/<a\b[^>]*\btarget\s*=\s*["']?_blank["']?[^>]*>|\{[^}]*\btarget\s*=\s*["']?_blank["']?[^}]*\}/gi,(i,m)=>say(852,i,m.index,m[0].length,'Let the link open in the same tab, or say in the link text that it opens a new one.'));
  each(/https?:\/\/[^\s<>()[\]"']+[^\s<>()[\]"'.]\.(?=\s|$)/g,(i,m)=>say(401,i,m.index,m[0].length,'Reword the sentence so that a period doesn’t follow the URL.'));

  each(/https?:\/\/[^\s<>()[\]"']+ \.(?=\s|$)/g,(i,m)=>say(402,i,m.index,m[0].length,'Remove the space, or reword the sentence so that a period doesn’t follow the URL.'));

  // ---------- Images ----------
  each(/!\[([^\]]*)\]\(\s*<?([^)\s>]*)[^)]*\)|<img\b[^>]*>/gi,(i,m)=>{
   const tag=m[1]===undefined,attr=n=>m[0].match(new RegExp('\\b'+n+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))','i')),a=tag?attr('alt'):0,alt=(tag?a&&(a[1]??a[2]??a[3]):m[1]),src=tag?(attr('src')||[]).slice(1).find(Boolean)||'':m[2],at=m.index,len=m[0].length;
   if(tag&&!a)say(62,i,at,len,'Add an alt attribute. Leave it empty if the image is decorative.');
   else if(!tag&&!alt.trim())say(62,i,at,len,'Describe the image, unless it’s decorative.');
   if(alt){
    if(/^(?:an? |the )?(?:image|photo|picture|photograph|graphic) (?:of|showing)\b/i.test(alt))say(874,i,at,len,'Leave out Image of or Photo of, and describe the content.');
    if(alt.length>155)say(876,i,at,len,'Shorten the alt text to 155 characters or fewer. It has '+alt.length+'.');
    if(/\p{Lu}{2,}/u.test(alt)&&!/\p{Ll}/u.test(alt)&&alt.trim().split(/\s+/).length>=2)say(877,i,at,len,'Use sentence case in alt text.');
   }
   if(/(?:^|\/)(?:(?:image|img|screen-?shot|picture|pic|photo|figure|fig|untitled|capture)[-_ ]?\(?\d*\)?|\d+)\.\w+(?:[?#]|$)/i.test(src)&&!/^https?:/i.test(src))say(870,i,at,len,'Give the image file a name that describes it.');
   if(tag&&/\busemap\s*=/i.test(m[0]))say(869,i,at,len,'Use an image without a map, and list the links in the text.');
   if(m[0]===lines[i].trim()&&heads.some(h=>h.i===prev(i)&&h.level>1))say(872,i,at,len,'Add a sentence that introduces the image.');
   if(/\.gif(?:[?#]|$)/i.test(src))say(865,i,at,len,'If the GIF is animated, use a video format such as MP4.');
  });

  // ---------- Text formatting ----------
  if(markdown){
   each(/(?<![\p{L}\p{N}_])__(?=\S)([^_]+?)(?<=\S)__(?![\p{L}\p{N}_])/gu,(i,m)=>say(584,i,m.index,m[0].length,'Use two asterisks for bold: **'+m[1]+'**.'));
   each(/(?<![*\\\p{L}\p{N}])\*(?=[^\s*])([^*]+?)(?<=[^\s*])\*(?![*\p{L}\p{N}])/gu,(i,m)=>fix(586,i,m.index,m[0].length,'_'+m[1]+'_','Use underscores for italic.'));
   each(/\*\*[^*]*[^*.\s](?:\.\.\.|…)\*\*/g,(i,m)=>say(161,i,m.index,m[0].length,'Leave out the ellipsis at the end of the label.'));
   each(/(?:[Cc]lick|[Pp]ress|[Tt]ap|[Ss]elect) the \*\*[^*]+\*\* button/g,(i,m)=>say(679,i,m.index,m[0].length,'Use only the label, such as click **OK**.'));
   each(/["“]\u0001+["”]/g,(i,m)=>say(533,i,m.index,m[0].length,'Remove the quotation marks around the code.'));
   each(/\u0001+(?:['’]s|s|es|ed|ing)(?![\p{L}\p{N}'’])/gu,(i,m)=>say(463,i,m.index,m[0].length,'Add a noun after the code, such as the `get` method’s result.'));
   each(/<\/?(?:h[1-6]|p|div|span|table|tr|td|th|ul|ol|li|form|input|button|body|head|html|title|section|nav|main|header|footer|meta|link|script|style)>(?= (?:elements?|tags?)\b)/g,(i,m)=>say(759,i,m.index,m[0].length,'Leave out the angle brackets, and use code font for the name.'));
   each(/\[\^[^\]\s]+\](?!:)/g,(i,m)=>say(203,i,m.index,m[0].length,'Use a cross-reference, a note, or parentheses.'));
  }
  each(/<(u|ins)>.*?<\/\1>/gi,(i,m)=>say(589,i,m.index,m[0].length,'Remove the underline. Use bold for a UI label, or italic for a new term.'));
  each(/(?:[Cc]lick|[Ss]elect|[Tt]ap|[Cc]hoose|[Pp]ress)(?: the)? (["“][^"”]{1,40}["”])/g,(i,m)=>say(658,i,m.index+m[0].length-m[1].length,m[1].length,'Use bold for the name, without quotation marks.'));
  each(/["“](?:\.\.\.|…)|(?<=["“][^"“”]*[^\s"“”])\s?(?:\.\.\.|…)["”]/g,(i,m)=>say(159,i,m.index,m[0].length,'Leave out an ellipsis at the start or end of a quotation.'));

  // ---------- Examples and placeholders ----------
  each(/(?<![\p{L}\p{N}-])(?:[\p{L}\p{N}-]+\.)*(?:(?:my|your|our)-?(?:domain|site|company|website|org|app|store|server)|acme|foo|bar|foobar|domain|yourname|company|test|abc|xyz|somewhere|contoso|fabrikam|mysite|website)\.(?:com|org|net|io)(?![\p{L}\p{N}-])/giu,(i,m)=>say(166,i,m.index,m[0].length,'Use example.com, example.org, or example.net.'));
  each(/(?<![\w.+-])(?:user\d*|username|name|you|your[._]?name|john(?:[._]?(?:doe|smith))?|jane(?:[._]?(?:doe|smith))?|test\d*|foo|someone|somebody|me)@(?!(?:[\w-]+\.)*example\.)(?!altostrat\.com|cymbalgroup\.com)[\w.-]+\.\w{2,}/gi,(i,m)=>say(168,i,m.index,m[0].length,'Use an example domain, such as support@example.com.'));
  each(/(?<![\w.:/-]|\b(?:version|release|build|v) ?)(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?![\w.-]*\w)/gi,(i,m)=>{
   const [a,b,c,d]=m.slice(1,5).map(Number);if([a,b,c,d].some(x=>x>255)||a===0||a===10||a===127||a>=224||a===172&&b>=16&&b<32||a===192&&b===168||a===169&&b===254||a===100&&b>=64&&b<128||a===192&&b===0&&c===2||a===198&&b===51&&c===100||a===203&&b===0&&c===113)return;
   say(178,i,m.index,m[0].length,'In an example, use an address such as 192.0.2.1, 198.51.100.1, or 203.0.113.1.')});
  lines.forEach((s,i)=>{if(!off(i))for(const m of s.matchAll(/(?<![\p{L}\p{N}_])(?:MY|YOUR)_[\p{Lu}\p{N}_]+|<your[-_ ][\p{L}\p{N}_ -]+>/giu))if(/^<|^[^\p{Ll}]+$/u.test(m[0]))say(434,i,m.index,m[0].length,'Leave out MY and YOUR, such as PROJECT_ID.')});

  each(/(?<![\p{L}\p{N}:.])(?:[0-9a-f]{1,4}:){1,7}(?::[0-9a-f]{1,4}){0,6}(?::(?![0-9a-f]))?(?![\p{L}\p{N}])/giu,(i,m)=>{
   const v=m[0].toLowerCase();if(!v.includes('::')&&v.split(':').filter(Boolean).length!==8||!/^[23]/.test(v)||/^2001:0?db8:/.test(v))return;
   say(179,i,m.index,m[0].replace(/:$/,m[0].endsWith('::')?'::':'').length,'In an example, use an address that starts with 2001:db8.')});
  lines.forEach((s,i)=>{if(!off(i))for(const m of s.matchAll(/(`+)(?!`).*?(?<!`)\1(?!`)/g))for(const p of m[0].matchAll(/<([a-z][a-z0-9]*(?:[-_ ][a-z0-9]+)*)>/g))if(!HTML.test(p[1])&&!/^your[-_ ]/.test(p[1])&&!m[0].includes('</'))say(433,i,m.index+p.index,p[0].length,'Use '+p[1].replace(/[-_ ]/g,'_').toUpperCase()+', without angle brackets.')});

  // ---------- Notices ----------
  let last=null;
  for(let i=0;i<lines.length;i++){
   const m=lines[i].match(/^\s*(?:>\s*)?(?:(?:\*\*|__)?(?:Note|Tip|Caution|Warning|Important)(?::|(?:\*\*|__):?)|\[!(?:NOTE|TIP|CAUTION|WARNING|IMPORTANT)\])/i);
   if(m&&!code(i)){if(last!==null&&prev(i)===last)say(347,i,m[0].match(/^\s*/)[0].length,m[0].trim().length,'Combine the notices, or put one of them in the text.');last=i}
   else if(last!==null&&lines[i].trim()&&prev(i)===last&&(i===last+1||/^\s*>/.test(lines[i])&&/^\s*>/.test(lines[last])))last=i;
  }
 }
 // Rules about Markdown itself, which a Word or text file can't follow. The list matches the conditions on “markdown” above.
 const MARKDOWN=new Set([39,161,203,463,533,584,586,679,759,785,786].map(id));
 return {scan,outline,id,MARKDOWN};
})();
if(typeof module!=='undefined')module.exports=GoogleTopics;
