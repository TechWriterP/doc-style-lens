'use strict';
// Formatting commands for the Markdown editor. Each command reads the text and the selection and returns one edit:
// {start,end,text,selStart,selEnd}, where text replaces start–end and selStart–selEnd is the selection afterward.
// {selStart,selEnd,message} without text means that nothing needs to change. No DOM access: the editor applies the edit
// as typing. The bundled Markdown parser finds existing formatting, so a command removes markers instead of doubling them.
const MarkdownEdit=(()=>{
 const parser=typeof marked!=='undefined'?marked:require('./marked');
 const inline={bold:{type:'strong',mark:'**',hint:'bold text'},italic:{type:'em',mark:'*',hint:'italic text'},code:{type:'codespan',mark:'`',hint:'code'},link:{type:'link',hint:'link text'}};
 const URL_HINT='https://example.com';
 const list=/^(\s*(?:>\s?)*)(?:([-+*])[ \t]+\[([ xX])\](?:[ \t]+|$)|([-+*])(?:[ \t]+|$)|(\d{1,9})[.)](?:[ \t]+|$))/;
 const lead=/^(?:\s*(?:>|[-+*][ \t]+\[[ xX]\](?=\s)|[-+*](?=[ \t])|\d{1,9}[.)](?=[ \t])|#{1,6}(?=[ \t])))*\s*/;
 const fence=/^(?:\s*>)*\s*(`{3,}|~{3,})(.*)$/;
 const rule=/^\s*(?:(?:-[ \t]*){3,}|(?:\*[ \t]*){3,}|(?:_[ \t]*){3,})$/;
 const delimiter=/^\s*(?:>\s*)*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;

 // ---------- Lines ----------
 function lineRange(text,start,end){
  // A selection that ends at the start of a line doesn't include that line.
  if(end>start&&text[end-1]==='\n')end--;
  const from=text.lastIndexOf('\n',start-1)+1,to=text.indexOf('\n',end);
  return [from,to<0?text.length:to];
 }
 // Replaces from–to and keeps the edit small: unchanged text at both ends stays out of it, so Compare and Undo show only
 // what changed. The selection is given as offsets in the new text of the whole range.
 function edit(text,from,to,next,a,b=a){
  const old=text.slice(from,to);let p=0,q=0;
  while(p<old.length&&p<next.length&&old[p]===next[p])p++;
  while(q<old.length-p&&q<next.length-p&&old[old.length-1-q]===next[next.length-1-q])q++;
  // Keep characters outside the Basic Multilingual Plane whole.
  if(p&&/[\uD800-\uDBFF]/.test(old[p-1]))p--;if(q&&/[\uDC00-\uDFFF]/.test(old[old.length-q]))q--;
  if(old===next)return {selStart:from+a,selEnd:from+b};
  return {start:from+p,end:to-q,text:next.slice(p,next.length-q),selStart:from+a,selEnd:from+b};
 }

 // ---------- Inline formatting ----------
 // Existing formatting on one line: [{type,start,end,open,close}], where open and close are the marker lengths.
 function spans(line){
  const found=[];
  const walk=(tokens,at)=>{for(const t of tokens){
   const inner=t.tokens?.map(x=>x.raw).join('');
   if(t.type==='codespan'){const n=/^`+/.exec(t.raw)[0].length,pad=/^ .*[^ ].* $/.test(t.raw.slice(n,-n))?1:0;found.push({type:t.type,start:at,end:at+t.raw.length,open:n+pad,close:n+pad})}
   else if(inner!==undefined){
    const open=t.raw.indexOf(inner);
    // A web address without brackets is a link with no markers.
    if(open>=0){if(t.type!=='text'&&open)found.push({type:t.type,start:at,end:at+t.raw.length,open,close:t.raw.length-open-inner.length});walk(t.tokens,at+open)}
   }
   at+=t.raw.length;
  }};
  try{walk(parser.Lexer.lexInline(line),0)}catch{}
  return found;
 }
 // The parts of the selection that can take inline formatting: one per line, without list, quote, and heading markers,
 // and one per cell in a table row. Fences, rules, and table delimiter rows are left alone.
 function segments(text,start,end){
  const out=[];
  for(let from=text.lastIndexOf('\n',start-1)+1;from<=end&&from<=text.length;){
   const stop=text.indexOf('\n',from),to=stop<0?text.length:stop,line=text.slice(from,to);
   if(!fence.test(line)&&!rule.test(line)&&!(delimiter.test(line)&&line.includes('-'))){
    const begin=from+lead.exec(line)[0].length,s=Math.max(start,Math.min(begin,to)),e=Math.min(end,to);
    const cells=/^\s*(?:>\s*)*\|/.test(line)&&/(?<!\\)\|/.test(text.slice(s,e))?[...text.slice(s,e).matchAll(/(?:\\.|[^|\\])+/g)].map(m=>[s+m.index,s+m.index+m[0].length]):[[s,e]];
    for(let [a,b] of cells){while(a<b&&/\s/.test(text[a]))a++;while(b>a&&/\s/.test(text[b-1]))b--;if(b>a)out.push({a,b,from,line})}
   }
   if(stop<0)break;from=stop+1;
  }
  return out;
 }
 // Escape brackets that don't pair up, because they would end the link text early.
 function linkLabel(s){let depth=0,ok=true;for(const c of s.replace(/\\./g,'')){if(c==='[')depth++;if(c===']'&&--depth<0)ok=false}return ok&&!depth?s:s.replace(/(?<!\\)[[\]]/g,'\\$&')}
 function wrap(kind,body){
  if(kind==='link')return ['[',linkLabel(body),']('+URL_HINT+')'];
  if(kind!=='code')return [inline[kind].mark,body,inline[kind].mark];
  // The marker must be longer than any run of backticks inside.
  const runs=(body.match(/`+/g)||[]).map(x=>x.length);if(!runs.length)return ['`',body,'`'];
  let n=1;while(runs.includes(n))n++;
  return ['`'.repeat(n)+' ',body,' '+'`'.repeat(n)];
 }
 function formatInline(kind,text,start,end){
  const {type,hint}=inline[kind];
  // An empty selection, or one with only spaces: remove the formatting around the cursor, or insert a placeholder.
  if(!text.slice(start,end).trim()){
   const from=text.lastIndexOf('\n',start-1)+1,stop=text.indexOf('\n',start),to=stop<0?text.length:stop,c=start-from;
   const inside=spans(text.slice(from,to)).filter(s=>s.type===type&&c>=s.start+s.open&&c<=s.end-s.close).at(-1);
   if(inside)return kind==='link'?linkTarget(text,from,inside):unwrap(text,from,inside,start,start);
   const [open,body,close]=wrap(kind,hint);
   return edit(text,start,start,open+body+close,open.length,open.length+body.length);
  }
  const parts=segments(text,start,end);
  if(!parts.length)return {selStart:start,selEnd:end,message:'Select text to format. Code fences, rules, and table borders can’t be formatted.'};
  for(const p of parts){
   p.spans=spans(p.line).map(s=>({...s,start:s.start+p.from,end:s.end+p.from}));
   p.inside=p.spans.filter(s=>s.type===type&&s.start<=p.a&&p.b<=s.end).at(-1);
  }
  if(parts.every(p=>p.inside)){
   if(parts.length===1)return kind==='link'?linkTarget(text,0,parts[0].inside):unwrap(text,0,parts[0].inside,parts[0].a,parts[0].b);
   if(kind==='link')return {selStart:start,selEnd:end,message:'The selected text is already linked.'};
  }
  const remove=parts.every(p=>p.inside),changes=new Map();
  for(const p of parts){
   if(p.inside){if(remove)changes.set(p.inside.start,[p.inside.start,p.inside.end,'',text.slice(p.inside.start+p.inside.open,p.inside.end-p.inside.close),'']);continue}
   // Take in formatting that the selection cuts through, so that markers never cross.
   let {a,b}=p,grew=true;
   while(grew){grew=false;for(const s of p.spans){
    if(s.start>=b||s.end<=a||s.start>=a&&s.end<=b)continue;
    const within=s.start+s.open<=a&&b<=s.end-s.close;
    if(within&&s.type!=='codespan')continue;
    if(s.type==='codespan'&&kind==='link'&&within)continue;
    a=Math.min(a,s.start);b=Math.max(b,s.end);grew=true;
   }}
   // Existing markers of the same kind inside the selection are replaced by the new outer ones.
   let body='',at=a;
   for(const s of p.spans.filter(s=>s.type===type&&s.start>=a&&s.end<=b).sort((x,y)=>x.start-y.start)){
    if(s.start<at)continue;body+=text.slice(at,s.start)+text.slice(s.start+s.open,s.end-s.close);at=s.end;
   }
   body+=text.slice(at,b);
   if(kind==='link'&&parts.length===1&&/^(?:https?:\/\/|mailto:)[^\s<>]+$/i.test(body)){
    return edit(text,a,b,'['+hint+']('+body+')',1,1+hint.length);
   }
   changes.set(a,[a,b,...wrap(kind,body)]);
  }
  const list=[...changes.values()].sort((x,y)=>x[0]-y[0]),from=list[0][0],to=list.at(-1)[1];
  let next='',at=from;for(const [a,b,open,body,close] of list){if(a<at)continue;next+=text.slice(at,a)+open+body+close;at=b}
  if(list.length===1){
   const [,,open,body,close]=list[0];
   return kind==='link'?edit(text,from,to,next,next.length-1-URL_HINT.length,next.length-1):edit(text,from,to,next,open.length,open.length+body.length);
  }
  return edit(text,from,to,next,0,next.length);
 }
 function unwrap(text,offset,s,a,b){
  const start=s.start+offset,end=s.end+offset,body=text.slice(start+s.open,end-s.close),clamp=x=>Math.max(0,Math.min(body.length,x-start-s.open));
  return edit(text,start,end,body,clamp(a),clamp(b));
 }
 // The text is already a link: select its address so that the writer can replace it.
 function linkTarget(text,offset,s){
  const start=s.start+offset,end=s.end+offset,raw=text.slice(start,end),m=/^\]\(\s*<?([^\s>)]*)/.exec(raw.slice(raw.length-s.close));
  if(!m)return {selStart:start,selEnd:end,message:'This text is already a link.'};
  const at=end-s.close+m[0].length-m[1].length;
  return {selStart:at,selEnd:at+m[1].length,message:'This text is already a link. Its address is selected.'};
 }

 // ---------- Block formatting ----------
 // Rewrites the selected lines. An empty line gets a placeholder; a cursor without a selection stays at the same text.
 function formatLines(text,start,end,change,hint){
  let [from,to]=lineRange(text,start,end);const old=text.slice(from,to);
  if(!old.trim()){
   const made=change([''])[0],at=made.length;
   return edit(text,from,to,made+hint,at,at+hint.length);
  }
  const next=change(old.split('\n')).join('\n');
  if(start!==end)return edit(text,from,to,next,0,next.length);
  const caret=Math.max(0,Math.min(next.length,next.length-(to-start)));
  return edit(text,from,to,next,caret);
 }
 const headingMark=/^(\s*(?:>\s?)*)(#{1,6})(?:[ \t]+|$)/;
 function heading(level,text,start,end){
  // An underlined heading has its marker on the next line. Include that line, so that changing the level removes it.
  let [from,to]=lineRange(text,start,end);const next=/^\n {0,3}(=+|-+)[ \t]*(?=\n|$)/.exec(text.slice(to)),last=text.slice(text.lastIndexOf('\n',to-1)+1,to);
  if(next&&last.trim()&&!list.test(last)&&!headingMark.test(last)&&!last.includes('|')&&!fence.test(last)&&!rule.test(last)){
   const caret=start===end?start:null,body=text.slice(from,to),made=headLines(level,body.split('\n')).join('\n');
   return edit(text,from,to+next[0].length,made,caret===null?0:Math.max(0,made.length-(to-caret)),caret===null?made.length:Math.max(0,made.length-(to-caret)));
  }
  return formatLines(text,start,end,lines=>headLines(level,lines),level?'Heading':'');
 }
 function headLines(level,lines){
  return lines.map(line=>{
   if(!line.trim()&&lines.length>1)return line;
   const m=headingMark.exec(line);let quote=m?m[1]:/^\s*(?:>\s?)*/.exec(line)[0],body=line.slice(m?m[0].length:quote.length);
   if(!m&&level){const item=list.exec(line);if(item){quote=item[1];body=line.slice(item[0].length)}}
   if(level)quote=quote.replace(/^\s+/,'');
   return quote+(level?'#'.repeat(level)+' ':'')+body;
  });
 }
 const listKind=line=>{const m=list.exec(line);return !m||rule.test(line)?'':m[2]?'task':m[4]?'bullet':'number'};
 function listLines(kind,lines){
  const used=lines.filter(x=>x.trim()),remove=used.length>0&&used.every(x=>listKind(x)===kind),counts=new Map();
  return lines.map(line=>{
   if(!line.trim()&&lines.length>1)return line;
   const m=rule.test(line)?null:list.exec(line),head=headingMark.exec(line),quote=m?m[1]:head?head[1]:/^\s*(?:>\s?)*/.exec(line)[0],body=line.slice((m||head||[quote])[0].length);
   if(remove)return quote+body;
   if(kind==='bullet')return quote+(m?.[4]||m?.[2]||'-')+' '+body;
   if(kind==='task')return quote+(m?.[2]||m?.[4]||'-')+' ['+(m?.[3]||' ')+'] '+body;
   // Numbers restart in each nested list and continue after it.
   for(const depth of [...counts.keys()])if(depth>quote.length)counts.delete(depth);
   const n=(counts.get(quote.length)||0)+1;counts.set(quote.length,n);return quote+n+'. '+body;
  });
 }
 function quoteLines(lines){
  const used=lines.filter(x=>x.trim()),remove=used.length>0&&used.every(x=>/^\s*>/.test(x));
  return lines.map(x=>remove?x.replace(/^(\s*)> ?/,'$1'):x.trim()||lines.length===1?'> '+x:'>');
 }
 // Fenced code blocks as line numbers: [{open,close}], with close null while the closing fence is missing.
 function fences(lines){
  const found=[];let current=null,mark='';
  lines.forEach((line,i)=>{
   const m=fence.exec(line);if(!m)return;
   if(!current){if(m[1][0]==='`'&&m[2].includes('`'))return;current={open:i,close:null};mark=m[1];found.push(current)}
   else if(m[1][0]===mark[0]&&m[1].length>=mark.length&&!m[2].trim()){current.close=i;current=null}
  });
  return found;
 }
 function codeBlock(text,start,end){
  const [from,to]=lineRange(text,start,end),old=text.slice(from,to),lines=text.split('\n'),first=text.slice(0,from).split('\n').length-1,last=first+old.split('\n').length-1;
  const block=fences(lines).find(b=>first>=b.open&&last<=(b.close??lines.length-1));
  if(block){
   const close=block.close??lines.length,at=lines.slice(0,block.open).reduce((n,x)=>n+x.length+1,0),body=lines.slice(block.open+1,close).join('\n'),whole=lines.slice(block.open,close+1).join('\n');
   const shift=lines[block.open].length+1,clamp=x=>Math.max(0,Math.min(body.length,x-at-shift));
   return edit(text,at,at+whole.length,body,clamp(start),clamp(end));
  }
  const body=old.trim()?old:'code',indent=old.trim()?old.split('\n').filter(x=>x.trim()).map(x=>/^[ \t]*/.exec(x)[0]).reduce((a,b)=>a.length<=b.length?a:b):'';
  const mark='`'.repeat(Math.max(3,...(old.match(/^\s*`{3,}/gm)||[]).map(x=>x.trim().length+1))),open=indent+mark+'\n';
  return edit(text,from,to,open+body+'\n'+indent+mark,open.length,open.length+body.length);
 }
 function table(text,start,end){
  let [from,to]=lineRange(text,start,end);const old=text.slice(from,to),lines=text.split('\n'),row=text.slice(0,start).split('\n').length-1;
  let a=row,b=row;while(a>0&&lines[a-1].includes('|'))a--;while(b<lines.length-1&&lines[b+1].includes('|'))b++;
  if(lines[row].includes('|')&&lines.slice(a,b+1).some((x,i)=>i&&x.includes('-')&&delimiter.test(x)))return {selStart:start,selEnd:end,message:'The cursor is already in a table.'};
  let rows=[['Column 1','Column 2'],['Value','Value']];
  if(start!==end&&old.trim()){
   // Selected lines become rows. Tabs, as copied from a spreadsheet, separate the cells.
   rows=old.split('\n').filter(x=>x.trim()).map(x=>x.split('\t').map(c=>c.trim().replace(/(?<!\\)\|/g,'\\|')));
   const width=Math.max(...rows.map(r=>r.length));rows.forEach(r=>{while(r.length<width)r.push('')});
   if(rows.length===1)rows.push(rows[0].map(()=>'Value'));
  }else if(old.trim())from=to;
  const line=r=>'| '+r.join(' | ')+' |',made=[line(rows[0]),line(rows[0].map(()=>'---')),...rows.slice(1).map(line)].join('\n');
  // A table needs an empty line on both sides, or the text around it joins the table.
  const above=text.slice(0,from),below=text.slice(to),gap=!above.trim()?'':from===to&&old.trim()?'\n\n':/\n[ \t]*\n$/.test(above)?'':'\n',tail=!below.trim()||/^\n[ \t]*\n/.test(below)?'':'\n';
  return edit(text,from,to,gap+made+tail,gap.length+2,gap.length+2+rows[0][0].length);
 }

 function apply(action,text,start,end){
  if(inline[action])return formatInline(action,text,start,end);
  const level=/^heading([0-6])$/.exec(action);
  if(level)return heading(Number(level[1]),text,start,end);
  if(action==='bullet'||action==='number'||action==='task')return formatLines(text,start,end,lines=>listLines(action,lines),action==='task'?'Task':'List item');
  if(action==='quote')return formatLines(text,start,end,quoteLines,'Quote');
  if(action==='codeblock')return codeBlock(text,start,end);
  if(action==='table')return table(text,start,end);
  throw Error('Unknown formatting command: '+action);
 }
 return {apply};
})();
if(typeof module!=='undefined')module.exports=MarkdownEdit;
