'use strict';
// Exact, local review-copy edits. This module does not write source files.
function findingRange(text,finding){
 const lines=text.split(/\r?\n/),line=lines[finding.line-1];
 if(!line||line!==finding.context||!finding.before||line.slice(finding.column-1,finding.column-1+finding.before.length)!==finding.before)
  throw Error('This finding is out of date. Review the current text again.');
 let start=0;
 for(let i=0;i<finding.line-1;i++)start+=lines[i].length+(text.slice(start+lines[i].length).startsWith('\r\n')?2:1);
 start+=finding.column-1;
 return {start,end:start+finding.before.length};
}
function protectedRanges(text,report){
 const lines=text.split(/\r?\n/),ranges=[],skipped=new Set((report?.skips||[]).map(x=>x.line));let offset=0,previousSkipped=-2;
 if(!report?.reviewText||report.reviewText.length!==lines.length)throw Error('Review the current text first.');
 lines.forEach((line,n)=>{
  const safe=report.reviewText[n];
  if(safe.length!==line.length)throw Error('The protected text could not be mapped.');
  const width=line.length+(text.slice(offset+line.length).startsWith('\r\n')?2:1);
  if(skipped.has(n+1)){
   // Keep complete skipped blocks intact, including whitespace and internal newlines.
   if(previousSkipped===n-1)ranges.at(-1).end=offset+line.length;
   else ranges.push({start:offset,end:offset+line.length});
   previousSkipped=n;offset+=width;return;
  }
  let start=-1,end=-1;
  for(let i=0;i<=line.length;i++){
   if(i<line.length&&line[i]!==safe[i]){if(start<0)start=i;end=i+1}
   else if(start>=0&&(i===line.length||!/[ \t]/.test(line[i]))){ranges.push({start:offset+start,end:offset+end});start=-1}
  }
  offset+=width;
 });
 return ranges;
}
function planChange(text,start,end,after,report,metadata={}){
 if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>text.length||end<=start||typeof after!=='string')
  throw Error('Select a passage in the source text first.');
 const before=text.slice(start,end);
 if(before===after)throw Error('Enter a replacement that differs from the selected text.');
 let cursor=0;
 for(const span of protectedRanges(text,report)){
  if(span.end<=start||span.start>=end)continue;
  if(span.start<start||span.end>end)throw Error('The selection cuts through protected text. Select the complete passage.');
  const literal=text.slice(span.start,span.end),at=after.indexOf(literal,cursor);
  if(at<0)throw Error('Keep protected names, labels, code, and skipped content unchanged and in the same order.');
  cursor=at+literal.length;
 }
 // In an API file, a change must leave the structure as it was.
 if(report?.openapi)(typeof OpenApi==='object'?OpenApi:require('./openapi')).checkChange(text,start,end,after);
 return {source:text,start,end,before,after,metadata:{...metadata}};
}
function applyChange(text,plan){
 if(!plan||text!==plan.source||text.slice(plan.start,plan.end)!==plan.before)
  throw Error('The preview is out of date. Prepare and preview the change again.');
 return text.slice(0,plan.start)+plan.after+text.slice(plan.end);
}
function literalSuggestion(f){
 if(f.origin==='AI suggestion')return f.change;
 // OpenAPI checks ask for text that only the writer knows.
 if(f.id.startsWith('OAS-'))return f.before;
 if(f.id.startsWith('GDSG-'))return f.literal?f.change:f.before;
 const direct=new Set(['ORG-001','ORG-002','ORG-007','ORG-008','ORG-009','ORG-010','ORG-011',
  'MSWSG-RULE-0007','MSWSG-RULE-0008','MSWSG-RULE-0028','MSWSG-RULE-0029','MSWSG-RULE-0072',
  'MSWSG-WORD-0117','MSWSG-WORD-0119','MSWSG-WORD-0142','MSWSG-WORD-0161','MSWSG-WORD-0163']);
 if(direct.has(f.id))return f.change;
 if(['MSWSG-RULE-0017','MSWSG-RULE-0052'].includes(f.id))return '';
 if(f.id==='MSWSG-RULE-0016')return ' ';
 // Editorial advice is not literal replacement text. Start from the existing passage.
 return f.before;
}
if(typeof module!=='undefined')module.exports={findingRange,protectedRanges,planChange,applyChange,literalSuggestion};
