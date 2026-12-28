"use strict";
// Google rules: word list and topic checks from the Google developer documentation style guide.
// Wording checks are data (baseline/google-words.json and baseline/google-rules.json). This file only matches them against
// the masked review text, so code, link targets, bold UI labels, and protected names stay out of reach, as they do for
// every other check. Checks that need headings, lists, tables, links, or images are in google-topics.js.
const GoogleStyle=(()=>{
 const prefix='GDSG-',WORD='(?<![\\p{L}\\p{N}_-])',END='(?![\\p{L}\\p{N}_-])',compiled=new WeakMap();
 const apology=/sorry|apolog|unfortunately|inconvenien|failed|error|unable|couldn.t|went wrong|timed out|unavailable|not responding|connection (?:was|is) lost/i;
 const owns=id=>id.startsWith(prefix);
 function patterns(db){
  if(!compiled.has(db))compiled.set(db,Object.values(db.rules).filter(r=>owns(r.id)).flatMap(r=>(r.checks||[]).map(c=>({...c,id:r.id,topic:!r.id.startsWith('GDSG-WORD-'),
   // A raw pattern sets its own edges. A left pattern ends in a space or punctuation, so it needs only the first edge.
   re:new RegExp((c.raw?'':WORD)+'(?:'+c.match+')'+(c.raw||c.boundary==='left'?'':END),c.caseSensitive?'gu':'giu'),skipRe:c.skipRe&&new RegExp(c.skipRe,'iu')}))));
  return compiled.get(db);
 }
 // The start of a line, list item, heading, quotation, or table cell, or the start of a sentence.
 const atStart=before=>/^(?:\s|#{1,6}(?=\s)|[-*+>](?=\s)|\d+[.)](?=\s))*$/.test(before)||/[.!?:|]["”’')\]]*\s+$/.test(before)||/\|$/.test(before);
 const capital=s=>s.charAt(0).toUpperCase()+s.slice(1);
 // “an account name” becomes “a username”, so an article that no longer fits its new noun is part of the change.
 const vowel=s=>/^[aeiou]/i.test(s)&&!/^(?:us(?!h)|uni(?!n)|one\b|eu)/i.test(s);
 function change(check,match,before){
  let after=check.replace.replace(/\$(U?)([1-9])/g,(_,upper,n)=>{const v=match[Number(n)]||'';return upper&&v.length===1?v.toUpperCase():v});
  if(/^\p{Lu}/u.test(match[0])&&/^\p{Ll}/u.test(after)&&(!check.caseSensitive||check.capital)&&atStart(before))after=capital(after);
  const article=before.match(/(?<![\p{L}\p{N}_-])(an?) $/iu);
  if(article&&(article[1].length===2)!==vowel(after)&&(article[1].length===2)===vowel(match[0]))
   return {at:match.index-article[0].length,text:article[0]+match[0],after:(vowel(after)?article[1][0]+'n':article[1][0])+' '+after};
  return {at:match.index,text:match[0],after};
 }
 // Topic patterns know where they are: masked words before a passage, or a wrapped line, aren't the start of a sentence.
 function starts(i,at,safe,lines,kind){
  const before=safe[i].slice(0,at),gap=before.match(/\s*$/)[0];
  if(lines[i].slice(at-gap.length,at).trim())return false;
  if(!before.trim()&&['text','lazy'].includes(kind[i])&&['text','lazy','item'].includes(kind[i-1]))return /[.!?:]["”’')*_]*\s*$/.test(lines[i-1]);
  return atStart(before);
 }
 const PLACE={item:'list',lazy:'list',text:'paragraph'};
 function fits(c,i,m,{safe,lines,kind,format}){
  const place=PLACE[kind[i]]||kind[i],s=safe[i];
  if(c.skipIn?.includes(place)||c.onlyIn&&c.onlyIn!==place||c.skipFormat?.includes(format)||c.skipRe?.test(lines[i]))return false;
  if(c.leftDigit&&/[\d.+-]$/.test(s.slice(0,m.index)))return false;
  if(c.unlessAfter&&new RegExp('(?:'+c.unlessAfter+')$').test(s.slice(0,m.index)))return false;
  if(c.unless==='question'&&/^[^.!]*\?/.test(s.slice(m.index)))return false;
  if(c.unless==='numbers'&&/(?<![\d.])[1-9]\d+(?![\d.])/.test(s))return false;
  return true;
 }
 function scan({safe,lines,db,add,parsed={setext:new Set()},skips=[],format='Markdown'}){
  const list=patterns(db),topics=typeof GoogleTopics==='object'?GoogleTopics:require('./google-topics'),outline=topics.outline({lines,safe,parsed,skips}),place={safe,lines,kind:outline.kind,format};
  const words=safe.map(()=>[]);
  safe.forEach((s,i)=>{
   if(!s.trim())return;
   const taken=new Map();
   // exec reuses each pattern. matchAll would copy every pattern for every line, which is slow in a long document.
   for(const c of list)for(let m=(c.re.lastIndex=0,c.re.exec(s));m;m=c.re.exec(s)){
    if(!m[0]){c.re.lastIndex++;continue}
    const before=s.slice(0,m.index),start=c.topic&&c.position?starts(i,m.index,safe,lines,outline.kind):atStart(before);
    if(c.position==='middle'&&start||c.position==='start'&&!start||c.unless==='apology'&&apology.test(s))continue;
    // The first check of a rule that matches a passage decides the suggestion for it.
    const spans=taken.get(c.id)||[],end=m.index+m[0].length;if(spans.some(([a,b])=>m.index<b&&end>a))continue;
    // “config” in config.yaml is part of a file name.
    if(!c.raw&&/^\.\p{Ll}/u.test(s.slice(end)))continue;
    if(c.topic){
     // The word list is more specific, so its finding for the same words wins.
     if(!fits(c,i,m,place)||words[i].some(([a,b])=>m.index<b&&end>a))continue;
    }
    const advice=c.advice||c.adviceIn?.includes(format)&&'Use code font, if the document supports it.';
    const fix=advice?{at:m.index,text:m[0],after:advice}:change(c,m,before);
    if(fix.after===fix.text||lines[i].slice(fix.at,fix.at+fix.text.length)!==fix.text)continue;
    if(c.topic&&!fix.after)widen(fix,s);
    taken.set(c.id,[...spans,[m.index,end]]);if(!c.topic)words[i].push([m.index,end]);
    add(i,c.id,fix.at,fix.text.length,fix.after,undefined,'Review',undefined,!advice);
   }
  });
  topics.scan({lines,safe,db,parsed,skips,format,outline,flag:(i,id,at,len,change,literal)=>id===topics.id(57)&&words[i].some(([a,b])=>at<b&&at+len>a)||add(i,id,at,len,change,undefined,'Review',undefined,literal)});
 }
 // Why a rule didn't run for this kind of file, so that Coverage doesn't report it as checked.
 const reason=(id,format,db)=>{
  if(!format||format==='Markdown')return '';
  const topics=typeof GoogleTopics==='object'?GoogleTopics:require('./google-topics'),checks=db.rules[id].checks||[];
  return topics.MARKDOWN.has(id)||checks.length&&checks.every(c=>c.skipFormat?.includes(format))?'Different file type':'';
 };
 // A change needs a replacement, so words that are only removed take the next word along.
 function widen(fix,s){const rest=s.slice(fix.at+fix.text.length).match(/^\s*\S+/);if(rest){fix.text+=rest[0];fix.after=rest[0].trimStart()}}
 return {scan,owns,patterns,reason};
})();
if(typeof module!=='undefined')module.exports=GoogleStyle;
