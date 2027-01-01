// ---------- Learn from my document: questions made from the findings of the current review ----------
// The questions are built when they're needed and never stored, because they contain the writer's text. Only pattern
// findings from the Microsoft and Google guides are used. Team conventions, context checks, and AI suggestions are left out.
const QuizDocument=(()=>{
 const START='\u0001',END='\u0002',LENGTH=10,SPACE=/\s+/;
 const words=s=>s.split(SPACE).filter(Boolean),named=s=>/[\p{L}\p{N}]/u.test(s);
 // The quiz marks text with **, `, [[, and a leading asterisk, so none of them may come from the document.
 const plain=s=>s.replace(/^\s*(\u0001?)\s*(?:(?:#{1,6}|[-*+>]|\d+[.)])\s+)+/,'$1').replace(/!?\[([^\[\]]*)\]\([^()]*\)/g,'$1').replace(/\*\*|__|[`[\]]/g,'').replace(/(^|[\s(\u0001])[*_](?=\S)|(?<=\S)[*_](?=$|[\s.,:;!?)\u0002])/g,'$1');
 // The sentence around a finding, without Markdown markers: the text before it, the finding, and the text after it.
 function sentence(f){
  const at=f.column-1,line=f.context;
  if(!f.before||line.slice(at,at+f.before.length)!==f.before||/^\s*\||<\/?[a-z!]|[\u0001\u0002]/i.test(line))return null;
  const marked=line.slice(0,at)+START+f.before+END+line.slice(at+f.before.length);
  const part=marked.split(/(?<=[.!?])\s+(?=[\u0001*_`[]*\p{Lu})/u).find(x=>x.includes(START)&&x.includes(END))||marked;
  const m=/^([^]*?)\u0001([^]*?)\u0002([^]*)$/.exec(plain(part).trim());
  if(!m||!named(m[2]))return null;
  const lead=/^\s*/.exec(m[2])[0],tail=/\s*$/.exec(m[2])[0];
  const x={before:m[1]+lead,text:m[2].trim(),after:tail+m[3]};x.all=x.before+x.text+x.after;x.end=x.before.length+x.text.length;return x;
 }
 // A short term, such as “sign in”, can replace the text even when the app doesn't offer it as a one-click fix.
 const term=c=>/^[^.!?,;:“”"]+$/.test(c)&&words(c).length<=4?c:null;
 // Two pieces of advice that share a longer word can mean the same thing, so they never appear together.
 const stems=t=>(t.toLowerCase().match(/\p{L}{5,}/gu)||[]).map(w=>w.slice(0,6)),alike=(a,b)=>{const x=new Set(stems(a));return stems(b).some(w=>x.has(w))};
 // The advice as a sentence. A term with a condition, such as “method, if technically equivalent”, becomes one too.
 const advice=f=>{
  const c=f.change,m=/^([^,“”]+), (if .+)$/.exec(c);
  return m?'Use “'+m[1]+'” '+m[2]+'.':/[.!?][”"]?$/.test(c)||/:$/.test(c)?c:/[“”:]/.test(c)||words(c).length>6?c+'.':'Use “'+c+'”.';
 };
 // Every finding that can become a question, with the kinds of question that suit it. usable() says which findings the
 // writer still has open, and quick() gives the exact replacement or null.
 function candidates(findings,{usable=()=>true,quick}){
  const places=new Map(),list=[];
  for(const f of findings){const s=sentence(f),key=f.line+START+s?.all;if(s)places.set(key,[...(places.get(key)||[]),{f,s}])}
  for(const group of places.values()){
   const kept=[];
   // Of two findings that overlap, the longer one is kept, but one about the whole sentence comes last.
   const whole=x=>x.s.text===x.s.all;
   for(const x of [...group].sort((a,b)=>whole(a)-whole(b)||b.s.text.length-a.s.text.length)){
    if(x.f.origin!=='Pattern'||!['Microsoft','Google'].includes(x.f.authority)||!usable(x.f))continue;
    if(kept.some(k=>x.s.before.length<k.s.end&&k.s.before.length<x.s.end))continue; // Both guides can report one problem. Ask about it once.
    kept.push(x);
   }
   for(const x of kept){
    const {f,s}=x,after=quick(f)??term(f.change),inside=y=>y.s.before.length>=s.before.length&&y.s.end<=s.end;
    const fixed=after===null||!named(after)?null:plain(after).trim();
    // With a second problem in the sentence, "find the problem" would have two correct answers.
    const find=group.every(inside)&&(named(s.before.replace(/\S*$/,''))||named(s.after.replace(/^\S*/,'')))&&words(s.all).length<=30&&!words(s.all).some(w=>w.startsWith('*'));
    if(s.all.length<=400)list.push({f,s,after,fixed:fixed&&fixed!==s.text?fixed:null,find});
   }
  }
  // Wrong answers are the advice of other findings, but never advice that a guide gives for this sentence too. Advice
  // that quotes a word would be easy to rule out.
  const tips=new Map(),wrong=new Map(),spot=x=>x.f.line+START+x.s.all;
  for(const x of list){const t=advice(x.f);if(x.after===null&&!/[“”]/.test(t))tips.set(t,new Set())}
  for(const group of places.values())for(const x of group)tips.get(advice(x.f))?.add(spot(x));
  for(const x of list){
   const t=advice(x.f);if(x.after===null&&!wrong.has(t))wrong.set(t,[...tips.keys()].filter(o=>o!==t&&!alike(o,t)));
   x.wrong=(wrong.get(t)||[]).filter(o=>!tips.get(o).has(spot(x)));
   x.kinds=[x.find&&'find',x.fixed&&'wording',x.after===null&&x.wrong.length>1&&'advice'].filter(Boolean);
  }
  return list.filter(x=>x.kinds.length);
 }
 const count=list=>Math.min(LENGTH,new Set(list.map(x=>x.f.id)).size);
 // One question for each rule, up to ten, in the order of the document. The kinds take turns.
 function questions(list,shuffle=x=>x){
  const rules=new Map();for(const x of shuffle(list))if(!rules.has(x.f.id))rules.set(x.f.id,x);
  const used={find:0,wording:0,advice:0};
  return [...rules.values()].slice(0,LENGTH).sort((a,b)=>a.f.line-b.f.line||a.f.column-b.f.column).map(x=>{
   const {f,s}=x,kind=[...x.kinds].sort((a,b)=>used[a]-used[b])[0],show=t=>s.before+'[['+t+']]'+s.after;used[kind]++;
   const why=/^(?:Not .{1,40}|Don['’]t use)\.$/.test(f.why)||f.why===f.change?'':' '+f.why.replace(/\*\*|`/g,'');
   const fix=x.fixed?'Write **'+x.fixed+'** instead of **'+s.text+'**'+(/\.$/.test(s.text)?'':'.'):x.after===null?advice(f):'Remove **'+s.text+'**.';
   const q={t:'document',kind,finding:f,rule:f.id,why:fix+why,fix,show:show(s.text)};
   if(kind==='find'){
    // Punctuation directly after the problem stays with its last word.
    const glue=/^\S*/.exec(s.after)[0],lead=/\S*$/.exec(s.before)[0],hit=words(lead+s.text+glue);
    return {...q,q:'Which part of this sentence does the guide ask you to change?',parts:[...words(s.before.slice(0,s.before.length-lead.length)),...hit.map(w=>'*'+w),...words(s.after.slice(glue.length))]};
   }
   if(kind==='wording')return {...q,q:'Which wording follows the guide?',a:[show(x.fixed),show(s.text)]};
   return {...q,q:'What does the guide ask you to do with the underlined text?',sample:show(s.text),a:[advice(f),...shuffle(x.wrong).slice(0,2)]};
  });
 }
 return {candidates,count,questions};
})();
if(typeof module!=='undefined')module.exports=QuizDocument;
