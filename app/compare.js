'use strict';
// Compare mode model. It records where each part of the review copy came from: the original text, an approved
// change, or typing. It groups the differences from the original into changes and renders them as HTML.
// Plain data and strings only: no DOM, no network, and source text is always escaped.
const Compare=(()=>{
 // A state holds the original text, the current text, and segments that cover the current text in order.
 // Segment kinds: base {base,len} (original text at offset base), approved {seq,len}, typed {len}.
 // A zero-length segment marks a deletion by an approved change or by typing.
 function create(text){return {baseline:text,text,segs:text.length?[{kind:'base',base:0,len:text.length}]:[]}}
 function part(s,from,to){return s.kind==='base'?{kind:'base',base:s.base+from,len:to-from}:{...s,len:to-from}}
 function same(a,b){return a.kind===b.kind&&(a.kind==='base'?a.base+a.len===b.base:a.kind==='approved'?a.seq===b.seq:true)}
 function merge(list){
  const out=[];
  for(const s of list){
   const last=out.at(-1);
   if(last&&s.len&&last.len&&same(last,s)){last.len+=s.len;continue}
   if(last&&!s.len&&s.kind!=='base'&&last.kind===s.kind&&last.seq===s.seq)continue;
   if(!s.len&&s.kind==='base')continue;
   out.push({...s});
  }
  return out;
 }
 // Replace current [start,end) with insert, labeled by segs. Deletion markers at the edges are kept unless they
 // belong to dropSeq. Returns the replaced segments so an undo can restore them exactly.
 function edit(state,start,end,insert,segs,dropSeq){
  if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<start||end>state.text.length)throw Error('Compare: invalid range.');
  if(segs.reduce((n,s)=>n+s.len,0)!==insert.length)throw Error('Compare: labels do not match the inserted text.');
  const before=[],replaced=[],after=[];let pos=0;
  for(const s of state.segs){
   const a=pos,b=pos+s.len;pos=b;
   if(!s.len){
    if(dropSeq!==undefined&&s.seq===dropSeq&&a>=start&&a<=end)continue;
    if(a>start&&a<end)replaced.push({...s});else (a<=start?before:after).push({...s});
    continue;
   }
   if(b<=start){before.push({...s});continue}
   if(a>=end){after.push({...s});continue}
   if(a<start)before.push(part(s,0,start-a));
   replaced.push(part(s,Math.max(0,start-a),Math.min(s.len,end-a)));
   if(b>end)after.push(part(s,end-a,s.len));
  }
  state.segs=merge([...before,...segs.map(s=>({...s})),...after]);
  state.text=state.text.slice(0,start)+insert+state.text.slice(end);
  return replaced;
 }
 const approvedSegs=(seq,text)=>[{kind:'approved',seq,len:text.length}];
 function approve(state,start,end,after,seq){return edit(state,start,end,after,approvedSegs(seq,after))}
 // Token diff (Myers) of two token lists. Returns matched index pairs in order, or null past maxD edits.
 function matches(a,b,maxD=400){
  const n=a.length,m=b.length,off=maxD+1,V=new Int32Array(2*maxD+3).fill(-1),trace=[];V[off+1]=0;
  for(let d=0;d<=maxD;d++){
   trace.push(V.slice());
   for(let k=-d;k<=d;k+=2){
    let x=k===-d||(k!==d&&V[off+k-1]<V[off+k+1])?V[off+k+1]:V[off+k-1]+1,y=x-k;
    while(x<n&&y<m&&a[x]===b[y]){x++;y++}
    V[off+k]=x;
    if(x>=n&&y>=m){
     const pairs=[];let px=n,py=m;
     for(let e=d;e>0;e--){
      const W=trace[e],kk=px-py,prev=kk===-e||(kk!==e&&W[off+kk-1]<W[off+kk+1])?kk+1:kk-1,sx=W[off+prev],sy=sx-prev;
      while(px>sx&&py>sy){px--;py--;pairs.push([px,py])}
      px=sx;py=sy;
     }
     while(px>0&&py>0){px--;py--;pairs.push([px,py])}
     return pairs.reverse();
    }
   }
  }
  return null;
 }
 const tokens=t=>t.match(/\s+|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]/gu)||[];
 // Typing: label each region that differs between the tracked text and the new text. Unchanged text between
 // regions keeps its labels, so an approved change between two edits stays an approved change.
 function typed(state,next){
  const old=state.text;if(next===old)return false;
  let p=0;const max=Math.min(old.length,next.length);while(p<max&&old[p]===next[p])p++;
  let q=0;while(q<max-p&&old[old.length-1-q]===next[next.length-1-q])q++;
  const before=old.slice(p,old.length-q),after=next.slice(p,next.length-q);
  const regions=[];
  const a=before.length&&after.length&&before.length+after.length<200000?tokens(before):null,b=a?tokens(after):null,pairs=a&&a.length*b.length>1?matches(a,b):null;
  if(pairs){
   const at=list=>{const o=[0];for(const t of list)o.push(o.at(-1)+t.length);return o},ao=at(a),bo=at(b);
   let pa=0,pb=0;
   for(const [i,j] of [...pairs,[a.length,b.length]]){if(i>pa||j>pb)regions.push([ao[pa],ao[i],bo[pb],bo[j]]);pa=i+1;pb=j+1}
  }else regions.push([0,before.length,0,after.length]);
  for(const [s0,e0,s1,e1] of regions.reverse()){const insert=after.slice(s1,e1);edit(state,p+s0,p+e0,insert,[{kind:'typed',len:insert.length}])}
  if(state.text!==next)throw Error('Compare: typed text could not be matched.');
  return true;
 }
 // Group differences from the original. lookup(seq) returns {before,after} for an approved change, so that
 // neighboring approved changes with no original text between them can still be shown separately.
 function hunks(state,lookup=()=>null){
  const list=[];let pos=0,bp=0,cur=null;
  const close=nextBase=>{
   const del=state.baseline.slice(bp,nextBase);
   if(cur||del){
    const start=cur?cur.start:pos,parts=merge(cur?cur.parts:[]);
    list.push(...split({start,end:pos,del,delStart:bp,ins:state.text.slice(start,pos),parts},lookup));
   }
   cur=null;
  };
  for(const s of state.segs){
   if(s.kind==='base'){if(cur||s.base>bp)close(s.base);pos+=s.len;bp=s.base+s.len}
   else{cur??={start:pos,parts:[]};cur.parts.push({...s});pos+=s.len}
  }
  close(state.baseline.length);
  return list.filter(h=>h.del!==h.ins).map((h,i)=>({...h,index:i}));
 }
 function kindOf(parts){
  if(!parts.length||parts.every(p=>p.kind==='typed'))return 'typed';
  const seqs=new Set(parts.filter(p=>p.kind==='approved').map(p=>p.seq));
  return parts.every(p=>p.kind==='approved')&&seqs.size===1?'approved':'mixed';
 }
 function split(h,lookup){
  const kind=kindOf(h.parts);
  if(kind!=='mixed'||!h.parts.every(p=>p.kind==='approved'))return [{...h,kind,seq:kind==='approved'?h.parts[0].seq:undefined}];
  const info=h.parts.map(p=>lookup(p.seq));
  if(info.some(x=>!x)||info.map(x=>x.before).join('')!==h.del||info.map(x=>x.after).join('')!==h.ins)return [{...h,kind}];
  let start=h.start,delStart=h.delStart;
  return h.parts.map((p,i)=>{const x=info[i],out={start,end:start+x.after.length,del:x.before,delStart,ins:x.after,parts:[p],kind:'approved',seq:p.seq};start+=x.after.length;delStart+=x.before.length;return out});
 }

 // ---------- Rendering ----------
 const esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
 // Inside a change, runs of spaces and tabs are shown; a change of only whitespace shows every space.
 const visible=t=>esc(t).replace(t.trim()?/ {2,}/g:/ +/g,m=>'<span class=cmp-ws>'+'·'.repeat(m.length)+'</span>').replace(/\t/g,'<span class=cmp-ws>→</span>');
 // Builds numbered lines from runs. Change runs are wrapped per line so a change can span lines.
 function lineBuilder(){
  const lines=[{html:'',changed:false}];
  return {lines,
   text(t){t.split('\n').forEach((piece,i)=>{if(i)lines.push({html:'',changed:false});lines.at(-1).html+=esc(piece)})},
   change(h,pieces,label){
    const open='<span class="cmp-change cmp-'+h.kind+'" data-hunk="'+h.index+'" tabindex=0 role=button aria-label="'+esc(label)+'">';
    pieces.forEach((html,i)=>{if(i)lines.push({html:'',changed:false});const line=lines.at(-1);line.html+=open+html+'</span>';line.changed=true});
   }};
 }
 const describe=h=>'Change '+(h.index+1)+'. '+(h.kind==='typed'?'Typed edit. ':h.kind==='mixed'?'Combined change. ':'Approved change. ')+(h.del?'Deleted: '+h.del+'. ':'')+(h.ins?'Inserted: '+h.ins+'.':'');
 function pieces(text,tag,splitLines){
  if(!text)return [''];
  if(!splitLines)return ['<'+tag+'>'+visible(text).replaceAll('\n','<span class=cmp-ws>↵</span>')+'</'+tag+'>'];
  // A line that only holds a line break shows the break, so the change stays visible and clickable.
  return text.split('\n').map((t,i,all)=>t?'<'+tag+'>'+visible(t)+'</'+tag+'>':i<all.length-1?'<'+tag+'><span class=cmp-ws>↵</span></'+tag+'>':'');
 }
 function inline(state,list){
  const b=lineBuilder();let pos=0;
  for(const h of list){
   b.text(state.text.slice(pos,h.start));
   const del=pieces(h.del,'del',false)[0],ins=pieces(h.ins,'ins',true);ins[0]=del+ins[0];
   b.change(h,ins,describe(h));pos=h.end;
  }
  b.text(state.text.slice(pos));return b.lines;
 }
 function original(state,list){
  const b=lineBuilder();let pos=0;
  for(const h of list){b.text(state.baseline.slice(pos,h.delStart));b.change(h,h.del?pieces(h.del,'del',true):['<del class=cmp-empty>∅</del>'],describe(h));pos=h.delStart+h.del.length}
  b.text(state.baseline.slice(pos));return b.lines;
 }
 function current(state,list){
  const b=lineBuilder();let pos=0;
  for(const h of list){b.text(state.text.slice(pos,h.start));b.change(h,h.ins?pieces(h.ins,'ins',true):['<ins class=cmp-empty>∅</ins>'],describe(h));pos=h.end}
  b.text(state.text.slice(pos));return b.lines;
 }
 function linesHtml(lines,only){
  let out='',gap=0;
  const flush=()=>{if(gap)out+='<div class=cmp-gap>⋯ '+gap+' unchanged '+(gap===1?'line':'lines')+'</div>';gap=0};
  lines.forEach((l,i)=>{
   if(only&&!l.changed){gap++;return}
   flush();out+='<div class="cmp-line'+(l.changed?' is-changed':'')+'" data-line="'+(i+1)+'"><i aria-hidden=true>'+(i+1)+'</i><span>'+(l.html||'&#8203;')+'</span></div>';
  });
  flush();return out;
 }
 function render(state,list=hunks(state),{layout='inline',only=false}={}){
  if(layout==='side')return '<div class=cmp-side><div class=cmp-col><h3>Original</h3>'+linesHtml(original(state,list),only)+'</div><div class=cmp-col><h3>Current</h3>'+linesHtml(current(state,list),only)+'</div></div>';
  return linesHtml(inline(state,list),only);
 }
 // ---------- Formatted comparison ----------
 // Each side is rendered from its real text, so the Markdown structure is unchanged. Private-use marker
 // characters bracket each change; after rendering they become highlight elements in text, and markers that
 // land inside tags are dropped. Markers are kept off blank lines and after block prefixes such as "# " or "- ".
 const OPEN='\uE000',CLOSE='\uE001',prefix=/^[ \t]*(?:#{1,6}[ \t]+|[-*+][ \t]+|\d{1,9}[.)][ \t]+|>[ \t]?|\|[ \t]*)*/;
 // Lines whose meaning depends on their exact content: code fences, table delimiter rows, rules, and setext underlines.
 const structural=/^[ \t]*(?:`{3,}|~{3,}|(?:[-*_][ \t]*){3,}$|=+[ \t]*$|\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$)/;
 function place(text,p){
  const lineAt=q=>{const start=text.lastIndexOf('\n',q-1)+1,end=text.indexOf('\n',start);return {start,line:text.slice(start,end<0?text.length:end)}};
  for(let guard=0;guard<10000;guard++){
   while(p>0&&text[p-1]==='\n'&&(p===text.length||text[p]==='\n'))p--;
   const {start,line}=lineAt(p);
   if(structural.test(line)){
    // Moving onto a table header row would add text after its last cell, so go to before the table instead.
    if(start>0&&/^\s*\|?\s*:?-/.test(line)&&line.includes('|')){const header=lineAt(start-1);if(header.line.includes('|')&&header.start>0){p=header.start-1;continue}}
    if(start>0){p=start-1;continue}return start+line.length}
   const lead=prefix.exec(line)[0].length;
   // A marker after the closing pipe of a table row would add a cell, so the row would no longer match the delimiter
   // row and the table would render as text. Keep it inside the last cell instead.
   const close=/(?<!\\)\|[ \t]*$/.exec(line);
   if(close&&line.slice(0,close.index).includes('|')&&p>start+close.index)return Math.max(start+lead,start+line.slice(0,close.index).trimEnd().length);
   return p<start+lead?start+lead:p;
  }
  return p;
 }
 function marked(text,ranges){
  const at=[];ranges.forEach(([a,b])=>{at.push([place(text,a),OPEN],[place(text,b),CLOSE])});
  let out='',pos=0;const clean=t=>t.replace(/[\uE000\uE001]/g,'\uFFFD');
  at.forEach(([p,m],i)=>{p=Math.max(p,pos);out+=clean(text.slice(pos,p))+m;pos=p});
  return out+clean(text.slice(pos));
 }
 // Turn markers in rendered HTML into elements. wrap(item,html,first) wraps a run of text in one item;
 // empty(item) returns the HTML for an item whose text rendered to nothing.
 function highlight(html,items,wrap,empty){
  let out='',open=-1,count=0,piece=false,pending='';
  for(const seg of html.split(/(<[^>]*>)/)){
   if(seg.startsWith('<')){out+=seg.replace(/[\uE000\uE001]/g,m=>{if(m===OPEN){open=count++;piece=false}else{if(!piece&&open>=0)pending+=empty(items[open]);open=-1}return ''});continue}
   let run='';
   // Line breaks between block tags are layout, not content; wrapping them would be invalid inside tables.
   const flush=()=>{if(!run)return;if(open>=0&&!(run.includes('\n')&&!run.trim())){out+=wrap(items[open],run,!piece);piece=true}else out+=run;run=''};
   out+=pending;pending='';
   for(const ch of seg){
    if(ch===OPEN){flush();open=count++;piece=false}
    else if(ch===CLOSE){flush();if(!piece&&open>=0)out+=empty(items[open]);open=-1}
    else run+=ch;
   }
   flush();
  }
  return out+pending;
 }
 // Render text as Markdown with highlighted ranges. ranges: [{start,end,...}] in order and not overlapping.
 function markdown(text,ranges,renderMarkdown,wrap,empty=()=>''){
  return highlight(renderMarkdown(marked(text,ranges.map(r=>[r.start,r.end]))),ranges,wrap,empty);
 }
 // renderMarkdown(text) returns safe HTML; Preview.render in the app.
 function formatted(state,list=hunks(state),renderMarkdown){
  const side=(tag,text,ranges)=>markdown(text,ranges,renderMarkdown,(r,run,first)=>{
   const h=r.h,shown=(tag==='del'?h.del:h.ins).trim()?run:run.replace(/ +/g,m=>'<span class=cmp-ws>'+'·'.repeat(m.length)+'</span>');
   return '<'+tag+' class="cmp-change cmp-'+h.kind+'" data-hunk="'+h.index+'"'+(first?' tabindex=0 role=button aria-label="'+esc(describe(h))+'"':'')+'>'+shown+'</'+tag+'>';
  },r=>'<'+tag+' class="cmp-change cmp-'+r.h.kind+'" data-hunk="'+r.h.index+'" tabindex=0 role=button aria-label="'+esc(describe(r.h))+'"><span class=cmp-empty>∅</span></'+tag+'>');
  const original=side('del',state.baseline,list.map(h=>({start:h.delStart,end:h.delStart+h.del.length,h})));
  const current=side('ins',state.text,list.map(h=>({start:h.start,end:h.end,h})));
  return '<div class="cmp-side cmp-formatted"><div class=cmp-col><h3>Original</h3><div class=preview>'+original+'</div></div><div class=cmp-col><h3>Current</h3><div class=preview>'+current+'</div></div></div>';
 }
 return {create,edit,approve,typed,hunks,render,formatted,markdown,approvedSegs};
})();
if(typeof module!=='undefined')module.exports=Compare;
