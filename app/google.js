"use strict";
// Google rules: word list checks from the Google developer documentation style guide.
// The checks are data (baseline/google-words.json). This file only matches them against the masked review text, so code,
// link targets, bold UI labels, and protected names stay out of reach, as they do for every other check.
const GoogleStyle=(()=>{
 const prefix='GDSG-',compiled=new WeakMap();
 const apology=/sorry|apolog|unfortunately|inconvenien|failed|error|unable|couldn.t|went wrong|timed out|unavailable|not responding|connection (?:was|is) lost/i;
 const owns=id=>id.startsWith(prefix);
 function patterns(db){
  if(!compiled.has(db))compiled.set(db,Object.values(db.rules).filter(r=>owns(r.id)).flatMap(r=>(r.checks||[]).map(c=>({...c,id:r.id,re:new RegExp('(?<![\\p{L}\\p{N}_-])(?:'+c.match+')(?![\\p{L}\\p{N}_-])',c.caseSensitive?'gu':'giu')}))));
  return compiled.get(db);
 }
 // The start of a line, list item, heading, quotation, or table cell, or the start of a sentence.
 const atStart=before=>/^(?:\s|#{1,6}(?=\s)|[-*+>](?=\s)|\d+[.)](?=\s))*$/.test(before)||/[.!?:|]["”’')\]]*\s+$/.test(before)||/\|$/.test(before);
 const capital=s=>s.charAt(0).toUpperCase()+s.slice(1);
 // “an account name” becomes “a username”, so an article that no longer fits its new noun is part of the change.
 const vowel=s=>/^[aeiou]/i.test(s)&&!/^(?:us(?!h)|uni(?!n)|one\b|eu)/i.test(s);
 function change(check,match,before){
  let after=check.replace.replace(/\$(U?)([1-9])/g,(_,upper,n)=>{const v=match[Number(n)]||'';return upper&&v.length===1?v.toUpperCase():v});
  if(/^\p{Lu}/u.test(match[0])&&/^\p{Ll}/u.test(after)&&!check.caseSensitive&&atStart(before))after=capital(after);
  const article=before.match(/(?<![\p{L}\p{N}_-])(an?) $/iu);
  if(article&&(article[1].length===2)!==vowel(after)&&(article[1].length===2)===vowel(match[0]))
   return {at:match.index-article[0].length,text:article[0]+match[0],after:(vowel(after)?article[1][0]+'n':article[1][0])+' '+after};
  return {at:match.index,text:match[0],after};
 }
 function scan({safe,lines,db,add}){
  const list=patterns(db);
  safe.forEach((s,i)=>{
   if(!s.trim())return;
   const taken=new Map();
   for(const c of list)for(const m of s.matchAll(c.re)){
    const before=s.slice(0,m.index),start=atStart(before);
    if(!m[0]||c.position==='middle'&&start||c.position==='start'&&!start||c.unless==='apology'&&apology.test(s))continue;
    // The first check of a rule that matches a passage decides the suggestion for it.
    const spans=taken.get(c.id)||[],end=m.index+m[0].length;if(spans.some(([a,b])=>m.index<b&&end>a))continue;
    const fix=c.advice?{at:m.index,text:m[0],after:c.advice}:change(c,m,before);
    if(fix.after===fix.text||lines[i].slice(fix.at,fix.at+fix.text.length)!==fix.text)continue;
    taken.set(c.id,[...spans,[m.index,end]]);
    add(i,c.id,fix.at,fix.text.length,fix.after,undefined,'Review',undefined,!c.advice);
   }
  });
 }
 return {scan,owns,patterns};
})();
if(typeof module!=='undefined')module.exports=GoogleStyle;
