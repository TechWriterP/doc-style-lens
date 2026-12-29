// Suggested drafts for findings that have no fixed replacement.
// Drafts are proposals only. They start the change editor with improved wording, but the writer must preview and approve them.
// Drafts never apply automatically, never count as one-click replacements, and never invent facts such as missing table values.
const Drafts=(()=>{
 const instruction=/^(Use|Check|Verify|Describe|Name|Consider|Confirm|Omit|Add|Keep|Match|Number|Give|Remove|Start|Address|Identify|Move|If|State|Separate|Capitalize|Include|Align|Explain|Write|Avoid|Make|Replace|Spell|Define|Prefer|Do|Ensure|Place|Put|Change|Show|Provide|Rewrite|Shorten|Split|Combine|Limit|Introduce|Clarify|Follow|Group|Reserve|Apply|Set|Expand|Mention|Treat|Indicate)\b/;
 const words=s=>s.trim().split(/\s+/).filter(Boolean).length;
 const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),low=s=>s.charAt(0).toLowerCase()+s.slice(1);
 const isTitleWord=w=>/^[A-Z][a-z]+$/.test(w);
 // Sentence case for a heading: keeps the first word, the first word after a colon, brands and the capitalized words
 // that continue them (Microsoft Teams, Azure Virtual Machines), acronyms, and mixed-case names. Uses the engine's lists.
 const headingWords=typeof HEADING_BRAND!=='undefined'?{brand:HEADING_BRAND,small:HEADING_SMALL}:require('./extended').headingWords;
 const headingSentenceCase=t=>{let inName=false;const ws=t.split(' ');return ws.map((w,i)=>{
  const bare=w.replace(/^[^A-Za-z]+|[^A-Za-z0-9]+$/g,'');
  if(!bare)return w;
  if(i===0||/:$/.test(ws[i-1]||'')){inName=headingWords.brand.test(bare);return w}
  if(headingWords.brand.test(bare)||/[A-Z].*[A-Z]|\d/.test(bare)||/^[a-z]+[A-Z]/.test(bare)){inName=true;return w}
  const small=headingWords.small.has(bare.toLowerCase());
  if(inName&&!small&&isTitleWord(bare))return w;
  inName=false;return isTitleWord(bare)?w.replace(bare,bare.toLowerCase()):w;
 }).join(' ')};
 // A term is literal replacement text: short, not a sentence, and not an instruction.
 const literal=c=>!!c&&!/[.!?]$/.test(c.trim())&&words(c)<=5&&!(words(c)>1&&instruction.test(c))&&!/[“”"]/.test(c);
 function lineInfo(text,start){const lineStart=text.lastIndexOf('\n',start-1)+1;return {lineStart,prefix:text.slice(lineStart,start)}}
 function sentenceStart(text,start){const {prefix}=lineInfo(text,start);return /^\s*([-*+]|\d+[.)]|#{1,6}|>|\|)?\s*$/.test(prefix)||/[.!?:]\s+$/.test(prefix)}
 // Match the case of the original position: capitalize at a sentence start; lowercase a plain title-case word mid-sentence.
 function fitCase(after,before,text,start){
  if(!after)return after;
  if(sentenceStart(text,start)&&/^[a-z]/.test(after)&&/^[A-Z]/.test(before))return cap(after);
  if(!sentenceStart(text,start)&&/^[a-z]/.test(before)&&/^[A-Z][a-z]+( [a-z]+)*$/.test(after))return low(after);
  return after;
 }
 // Singular of the last word: statuses → status, policies → policy, regions → region. Words that are already singular stay unchanged.
 const singular=s=>{const m=s.match(/^(.*?)(\w+)$/);if(!m)return s;const [,head,w]=m;
  const one=/ies$/.test(w)?w.slice(0,-3)+'y':/(ss|sh|ch|x|z|us)es$/.test(w)?w.slice(0,-2):/(ss|us|is|ics)$/.test(w)?w:/s$/.test(w)?w.slice(0,-1):w;return head+one};
 const cleanHeader=h=>h.replace(/[*_`]/g,'').replace(/(…|\.\.\.|:)$/,'').trim().toLowerCase();
 const join=a=>a.length<3?a.join(' and '):a.slice(0,-1).join(', ')+', and '+a.at(-1);
 // Find the table or list that follows (or starts at) a position.
 function followingBlock(text,from){
  const lines=text.slice(from).split('\n');let i=0;
  while(i<lines.length&&(i===0?false:!lines[i].trim()))i++;
  if(i===0&&!/^\s*\|/.test(lines[0])){i=1;while(i<lines.length&&!lines[i].trim())i++}
  const line=lines[i]||'';
  if(/^\s*\|/.test(line))return {kind:'table',headers:line.split('|').slice(1,-1).map(cleanHeader).filter(Boolean)};
  if(/^\s*([-*+]|\d+[.)])\s+/.test(line))return {kind:'list'};
  return null;
 }
 // Introductions for lists and tables: say how the reader uses the information.
 function introduction(before,text,range){
  const lead=before.match(/^(?:The following|This|These|Below is|Here is|Here are)\s+(?:(table|list)\s+)?(?:lists|shows|describes|contains|includes|explains|is|are)?\s*(?:a list of\s+)?(?:the\s+)?(.+?)([.:])?\s*$/i);
  const block=followingBlock(text,range.end);
  if(/^\s*\|/.test(before)){
   const headers=before.split('|').slice(1,-1).map(cleanHeader).filter(Boolean);
   if(headers.length<2)return null;
   return {after:'Use the following table to find the '+join(headers.slice(1))+' for each '+singular(headers[0])+'.\n\n'+before,note:'Adds an introduction above the table, based on its column headings. Confirm that it states why the reader needs the table.'};
  }
  if(!lead)return null;
  const object=lead[2].replace(/[.:]$/,''),end=lead[3]||'.',kind=(lead[1]||block?.kind||'').toLowerCase();
  if(kind==='table'&&block?.kind==='table'&&block.headers.length>=2)
   return {after:'Use the following table to find the '+join(block.headers.slice(1))+' for each '+singular(object)+end,note:'Based on the table column headings. Confirm that it states why the reader needs the table.',options:['Use the following table to find the '+join(block.headers.slice(1))+' for each '+singular(object)+end,'Use the following table to choose the right '+join(block.headers.slice(1))+' for each '+singular(object)+end]};
  if(kind==='list'||block?.kind==='list')
   return {after:'Before you continue, review the following '+object+end,note:'States what the reader does with the list. Replace “review” with the real purpose if it differs.',options:['Before you continue, review the following '+object+end,'Make sure that you have the following '+object+end]};
  if(kind==='table')return {after:'Use the following table to compare the '+object+end,note:'Confirm that it states why the reader needs the table.'};
  return null;
 }
 // Verb form for headings and list items: Deleting → Delete.
 function imperative(w){
  if(!/ing$/i.test(w)||w.length<6)return null;
  let stem=w.slice(0,-3);
  if(/([b-df-hj-np-tv-z])\1$/i.test(stem)&&!/(ll|ss|ff|zz)$/i.test(stem)&&stem.length>3)return stem.slice(0,-1);
  if(/(at|et|ov|iv|ur|bl|pl|iz|ag|ng|rg|c|us|ar|ud|id|od|ut|os|ib|yz|ys|ir)$/i.test(stem)&&!/(ing|eat|out|ect|ain|oad|eed|ess)$/i.test(stem))return stem+'e';
  return stem;
 }
 const spelling={licence:'license',colour:'color',behaviour:'behavior',organise:'organize',organised:'organized',analyse:'analyze',centre:'center',cancelled:'canceled',cancelling:'canceling',catalogue:'catalog',favourite:'favorite',honour:'honor',labour:'labor',programme:'program',travelled:'traveled',modelling:'modeling',initialise:'initialize',customise:'customize',optimise:'optimize',defence:'defense',authorise:'authorize',recognise:'recognize',synchronise:'synchronize',utilise:'utilize',summarise:'summarize',prioritise:'prioritize',minimise:'minimize',maximise:'maximize',grey:'gray',dialogue:'dialog',enrolment:'enrollment',labelled:'labeled'};
 const thirdPerson=v=>/(s|sh|ch|x|z|o)$/.test(v)?v+'es':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ies':v+'s';
 // Apply a change to each table cell, keeping the pipes and spacing.
 const cells=(b,fn)=>b.split('|').map((c,i,a)=>i&&i<a.length-1?c.replace(/^(\s*)(.*?)(\s*)$/,(m,l,t,r)=>l+fn(t)+r):c).join('|');
 const sentenceCase=t=>t.split(' ').map((w,i)=>i&&isTitleWord(w)?w.toLowerCase():w).join(' ');
 const specific={
  'MSWSG-RULE-0050':b=>{const after=cells(b,sentenceCase);return after!==b?{after,note:'Uses sentence case for the table title and headers. Restore capitals for proper nouns.'}:null},
  'MSWSG-RULE-0051':b=>{const after=cells(b,sentenceCase);return after!==b?{after,note:'Uses sentence case in prose cells. Restore capitals for proper nouns.'}:null},
  'MSWSG-RULE-0053':b=>{const after=cells(b,t=>t.replace(/([^.])\.$/,'$1'));return after!==b?{after,note:'Removes sentence-ending periods because every cell is a fragment.'}:null},
  'MSWSG-RULE-0003':b=>{const m=b.match(/^(#+\s+)(\w+)(.*)$/);const v=m&&imperative(m[2]);return v?{after:m[1]+v+m[3],note:'Uses the imperative form to match related headings. Check the verb.'}:null},
  'MSWSG-RULE-0019':b=>{const m=b.match(/^(\s*(?:[-*+]|\d+[.)])\s+)(\w+)(.*)$/);const v=m&&imperative(m[2]);return v?{after:m[1]+v+m[3],note:'Uses the imperative form to match the other list items. Check the verb.'}:null},
  'MSWSG-RULE-0004':()=>({after:'',note:'Removes the introduction because the heading already says it. Keep it if it adds new information, such as a prerequisite.'}),
  'MSWSG-RULE-0005':b=>{const m=b.match(/^(#+\s+)(.*)$/);if(!m)return null;const after=m[1]+headingSentenceCase(m[2]);return after===b?null:{after,note:'Uses sentence case. Restore capitals for product names, feature names, and other proper nouns.'}},
  'MSWSG-RULE-0006':b=>{const k=b.toLowerCase();return spelling[k]?{after:/^[A-Z]/.test(b)?cap(spelling[k]):spelling[k],note:'Uses US spelling.'}:null},
  'MSWSG-RULE-0012':b=>{const m=b.match(/^(\S+\s+)(the\s+)?(.+?)$/);return m&&!/\*\*/.test(b)?{after:m[1]+(m[2]||'')+'**'+m[3]+'**',note:'Bolds the control name. Keep the label exactly as it appears in the UI.'}:null},
  'MSWSG-RULE-0013':b=>{const m=b.match(/^(\S+)\s+(?:the\s+)?(.+?)\s+(button|box|checkbox|check box|tab|link|menu|option|icon)$/i);return m?{after:m[1]+' **'+m[2]+'**',note:'Omits the control type because the label is clear, and bolds the label.'}:null},
  'MSWSG-RULE-0014':b=>{const after=b.replace(/(…|\.\.\.|:)(\*\*)/,'$2');return after!==b?{after,note:'Removes the trailing ellipsis or colon from the command label.'}:null},
  'MSWSG-RULE-0015':b=>{const after=b.replace(/([^,\s])(\s+(?:and|or)\s+)(?!.*\s(?:and|or)\s)/,'$1,$2');return after!==b?{after,note:'Adds the serial comma. Use it only if the list has three or more items.'}:null},
  'MSWSG-RULE-0018':b=>/[.!?:]$/.test(b.trim())?null:{after:b.replace(/\s*$/,'.'),note:'Adds a period because this is a complete sentence.'},
  'MSWSG-RULE-0036':b=>{const after=b.replace(/\*\*([^*]+)\*\*/,(m,t)=>'**'+t.split(' ').map((w,i)=>i&&isTitleWord(w)?w.toLowerCase():w).join(' ')+'**');return after!==b?{after,note:'Uses sentence case for the defined term. Restore capitals for proper nouns.'}:null},
  'MSWSG-RULE-0038':b=>{const after=b.replace(/\*\*([^*]+?)\.\*\*/,'**$1**.');return after!==b?{after,note:'Moves the period outside the bold term.'}:null},
  'MSWSG-RULE-0039':b=>{const after=b.replace(/(\*\*\.\s+)([a-z])/,(m,p,c)=>p+c.toUpperCase()).replace(/([^.!?])\s*$/,'$1.');return after!==b?{after,note:'Capitalizes the definition and ends it with a period.'}:null},
  'MSWSG-RULE-0043':b=>{
   const cells=b.split('|');let changed=false;
   const fill=v=>cells.map((c,i)=>i&&i<cells.length-1&&/^\s*(—|–|-|--|N\/A|n\/a)?\s*$/.test(c)?(changed=true,' '+v+' '):c).join('|');
   const na=fill('Not applicable');if(!changed)return null;
   return {after:na,note:'Use Not applicable if the column does not apply to this row, or None if the value is empty. Never enter a guessed value.',options:[na,fill('None')]};
  },
  'MSWSG-RULE-0055':(b,ctx)=>/^[A-Z]{2,}$/.test(b)?{after:ctx.start?cap(b.toLowerCase()):b.toLowerCase(),note:'Uses sentence case. Keep capitals if this is an exact product or UI name.'}:null,
  'MSWSG-RULE-0058':b=>{const m=b.match(/^will\s+([a-z]+)$/i);return m?{after:thirdPerson(m[1]),note:'Uses present tense. Check that the subject is singular; for a plural subject, use '+m[1]+'.',options:[thirdPerson(m[1]),m[1]]}:null},
  'MSWSG-RULE-0060':b=>/^the user should$/i.test(b.trim())?{after:b.replace(/the user/i,m=>/^T/.test(m)?'You':'you'),note:'Addresses the reader directly.'}:null,
  'MSWSG-RULE-0062':b=>/[’']$/.test(b)?{after:b+'s',note:'Adds s after the apostrophe for a singular noun.'}:null,
  'MSWSG-RULE-0063':b=>/s[’']s$/.test(b)?{after:b.slice(0,-1),note:'Uses only an apostrophe for a plural ending in s.'}:null,
  'MSWSG-RULE-0064':b=>/^it[’']s/i.test(b)?{after:b.replace(/^(i)t[’']s/i,'$1ts'),note:'Uses its for possession.'}:null,
  'MSWSG-RULE-0065':b=>/[’']s$/.test(b)?{after:b.slice(0,-2)+'s',note:'Uses a simple plural. Keep the apostrophe if this is possessive.'}:null,
  'MSWSG-RULE-0066':b=>/,$/.test(b)?null:{after:b+',',note:'Adds a comma after the introductory phrase.'},
  'MSWSG-RULE-0067':b=>{const after=b.replace(/([^,])\s+(but|and|or|so|yet)\s+/,'$1, $2 ');return after!==b?{after,note:'Adds a comma before the conjunction. Use it only if both parts are complete clauses.'}:null},
  'MSWSG-RULE-0068':b=>{const m=b.match(/^([”"’'])([.,])$/);return m?{after:m[2]+m[1],note:'Moves the punctuation inside the closing quotation mark.'}:null},
 };
 // Context findings cover whole lines. Their drafts can replace a wider range (the line and its
 // newline, or the step and its continuation lines), so they return range and before as well.
 function lineEnd(text,end,extra){let e=end;for(let i=0;i<extra;i++){const n=text.indexOf('\n',e+1);if(n<0)return text.length;e=n}return e}
 function withNewline(text,range){return text[range.end]==='\n'?{start:range.start,end:range.end+1}:range}
 const marker=/^(\s*)(?:(\d+)([.)])|([-*+]))(\s+)(.*)$/,place=/^(?:In|On|From|Under|At)\s+(?:the\s+)?\S/;
 function context(f,text,range){
  const before=text.slice(range.start,range.end);
  if(f.editorialCheck==='procedure-introduction'){
   const intro=/(?:^|\s)(?:This|The following)\s+(?:procedure|section|topic|article|task)\s+(?:explains|describes|shows|tells)\b[^.]*\.\s*/i,m=before.match(intro);if(!m)return null;
   const rest=(before.slice(0,m.index)+' '+before.slice(m.index+m[0].length)).trim();
   if(rest)return {after:rest,note:'Removes the sentence that announces the procedure. The heading already says what the steps do.'};
   const r=withNewline(text,range);return {after:'',range:r,before:text.slice(r.start,r.end),note:'Removes the sentence that announces the procedure. The heading already says what the steps do. Keep it if it states a prerequisite or a reason the reader needs.'};
  }
  if(f.editorialCheck==='repeated-step'){
   if(!marker.test(before))return null;const r=withNewline(text,range);
   return {after:'',range:r,before:text.slice(r.start,r.end),note:'Removes the repeated step. Keep it if the reader must repeat the action, and then say so. Renumber the following steps if your source does not renumber them.'};
  }
  if(f.editorialCheck==='sibling-phrasing'){
   const lines=text.slice(0,range.start).split('\n');let prev=null;
   for(let i=lines.length-2;i>=0&&lines[i].trim();i--){const m=lines[i].match(marker);if(m){prev=m;break}}
   const m=before.match(marker);if(!m||!prev)return null;
   const indent=prev[1]+' '.repeat((prev[2]?prev[2]+prev[3]:prev[4]).length+prev[5].length);
   return {after:indent+m[6],note:'Moves the statement under the previous list item as supporting text, so every list item has the same form. Alternatively, rewrite it to match the other items.'};
  }
  if(f.editorialCheck==='action-locations'){
   const m=before.match(marker);if(!m)return null;
   const last=Math.max(f.line,...(f.relatedLines||[]).filter(n=>n>=f.line)),end=lineEnd(text,range.end,last-f.line),block=text.slice(range.start,end).split('\n');
   // Continuation lines must be indented text, not new list items.
   if(block.slice(1).some(l=>!/^\s+\S/.test(l)||marker.test(l)))return null;
   const sentences=[m[6],...block.slice(1).map(l=>l.trim())].join(' ').match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g).map(x=>x.trim()),groups=[];
   for(const x of sentences){if(!groups.length||place.test(x))groups.push([x]);else groups[groups.length-1].push(x)}
   if(groups.length<2)return null;
   const after=groups.map((g,i)=>m[1]+(m[2]?(Number(m[2])+i)+m[3]:m[4])+m[5]+g.join(' ')).join('\n');
   return {after,range:{start:range.start,end},before:text.slice(range.start,end),note:'Splits the step so each screen or pane gets its own step. Renumber the following steps if your source does not renumber them.'};
  }
  return null;
 }
 // “Please” in a routine request. The draft also covers the next word, or the comma before a closing “, please”, so the
 // sentence that remains keeps its capital letter and spacing.
 function please(text,range){
  const word=text.slice(range.start,range.end),next=text.slice(range.end).match(/^[ \t]+(\p{L}[\p{L}\p{N}_’'-]*)/u);
  let r=null,after='';
  if(next){r={start:range.start,end:range.end+next[0].length};after=/^P/.test(word)?cap(next[1]):next[1]}
  else{const comma=text.slice(0,range.start).match(/,[ \t]+$/);if(!comma||!/^\s*(?:[.!?]|$)/.test(text.slice(range.end)))return null;r={start:range.start-comma[0].length,end:range.end}}
  return {after,range:r,before:text.slice(r.start,r.end),note:'Removes “please” and keeps the rest of the sentence. Keep it if the request inconveniences the reader or follows a product error.'};
 }
 function suggest(f,text,range){
  if(!f||f.origin==='AI suggestion'||f.origin==='Writer assessment'||!range)return null;
  // Google advice describes how to rewrite the passage, so it’s never offered as replacement text.
  if(f.authority==='Google'||f.authority==='OpenAPI')return null;
  const before=text.slice(range.start,range.end);if(before!==f.before)return null;
  if(f.origin==='Context pattern'){let d=null;try{d=context(f,text,range)}catch{d=null}return d&&d.after!==(d.before??before)?d:null}
  const ctx={start:sentenceStart(text,range.start)};
  let d=null;
  // List and table introductions use the following block; other rules use the passage alone.
  // A draft helper that fails returns no draft; it never blocks the change editor.
  try{if(['MSWSG-RULE-0027','ORG-005','ORG-006'].includes(f.id))d=introduction(before,text,range);else if(f.id==='MSWSG-WORD-0004')d=please(text,range);else if(specific[f.id])d=specific[f.id](before,ctx)}catch{d=null}
  const c=String(f.change||'').trim();
  if(!d&&c){
   const conditional=c.match(/^([^,]+), if (.+)$/),rule=c.match(/^If (.+?), use ([^.]+)\.\s*(.*)$/),such=c.match(/^Use\b.*\bsuch as (.+?)\.?$/);
   if(conditional&&literal(conditional[1]))d={after:fitCase(conditional[1],before,text,range.start),note:'Use this only if '+conditional[2].replace(/\.$/,'')+'.'};
   else if(rule&&literal(rule[2]))d={after:fitCase(rule[2],before,text,range.start),note:'Use this only if '+rule[1]+'.'+(rule[3]?' '+rule[3]:'')};
   else if(such&&literal(such[1]))d={after:fitCase(such[1],before,text,range.start),note:'Based on the rule’s example. Check that it fits the sentence.'};
   else if(literal(c))d={after:fitCase(c,before,text,range.start),note:'Uses the term this rule recommends. Check that it fits the meaning.'};
  }
  if(!d||d.after===before)return null;
  if(d.options)d.options=[...new Set(d.options.filter(o=>o!==before))];
  return d;
 }
 return {suggest,imperative,singular};
})();
if(typeof module!=='undefined')module.exports=Drafts;
