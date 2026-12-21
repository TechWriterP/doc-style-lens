'use strict';
// Markdown remains the draft format. Unchanged blocks retain their exact source; only edited rich-text blocks are
// serialized. Syntax that cannot be represented by this editor stays in a source-only block, never executable HTML.
const Compose=(()=>{
 const parser=typeof marked!=='undefined'?marked:require('./marked');
 const preview=typeof Preview!=='undefined'?Preview:require('./preview');
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 // Escape a character only where Markdown would read it as syntax. Needless backslashes would hide text from the review
 // and clutter the export. Unknown neighbors, at the edge of a text run, count as syntax.
 const word=/[\p{L}\p{N}]/u;
 const literal=(s,loneTilde)=>String(s).replace(/_+|[\\`*[\]~<&]/g,(mark,at,all)=>{
  const before=all[at-1]||'',after=all[at+mark.length]||'';
  if(mark==='\\'&&after&&!/[!-/:-@[-`{-~\s]/.test(after)||mark==='*'&&/\s/.test(before)&&/\s/.test(after)||mark[0]==='_'&&word.test(before)&&word.test(after)||
   mark==='~'&&loneTilde||mark==='<'&&!/[a-z/!?]/i.test(after)||mark==='&'&&!/^&#?\w+;/.test(all.slice(at,at+40)))return mark;
  return mark.replace(/./g,'\\$&');
 });
 // Some characters are syntax only at the start of a line: list markers, headings, quotes, underlines, and table borders.
 const guard=s=>s.split('\n').map(line=>line.replace(/^[ \t]+/,'')
  .replace(/^(?:[*+-](?=\s|$)|#{1,6}(?=\s|$)|>|(?:=+|-+|\+{3,})\s*$|(?=[^-]*-)[|:-][|:\s-]*$)/,'\\$&')
  .replace(/^(\d{1,9})([.)])(?=\s|$)/,'$1\\$2')).join('\n');
 const safeURL=s=>/^(https?:\/\/|mailto:)[^\s<>]*$/i.test(s);
 function unsupported(token){
  if(['html','image','def'].includes(token.type))return true;
  if(token.type==='link'&&(!safeURL(token.href||'')||!/^\[.*\]\(/s.test(token.raw)))return true;
  return ['tokens','items','header','rows'].some(key=>Array.isArray(token[key])&&token[key].flat().some(unsupported));
 }
 function split(source){
  source=String(source).replace(/\r\n?/g,'\n');const out=[];let at=0;
  const add=(raw,locked=false)=>{if(!raw)return;if(!raw.trim()&&out.length){out.at(-1).raw+=raw;return}out.push({raw,locked})};
  const front=/^(---|\+\+\+)\n[\s\S]*?\n(?:\1|\.\.\.)(?:\n|$)/.exec(source);
  if(front){add(front[0],true);at=front[0].length}
  let tokens;try{tokens=parser.lexer(source.slice(at),{gfm:true})}catch{return [{raw:source,locked:true}]}
  for(const t of tokens){
   const start=source.indexOf(t.raw,at);if(start<0)return [{raw:source,locked:true}];
   if(start>at)add(source.slice(at,start),true);
   if(t.type==='space'&&out.length)out.at(-1).raw+=t.raw;
   else add(t.raw,unsupported(t)||/^\s*(?:import|export)\s/m.test(t.raw));
   at=start+t.raw.length;
  }
  add(source.slice(at),true);return out;
 }
 function render(source){
  const records=split(source).map((r,i)=>({...r,id:String(i)}));
  const html=records.map(r=>'<div data-compose-block="'+r.id+'"'+(r.locked?' contenteditable="false" class="compose-locked" aria-label="Edit this block in Markdown"':'')+'>'+
   (r.locked?'<span class="compose-lock-label">Edit in Markdown</span><pre><code>'+esc(r.raw)+'</code></pre>':preview.render(r.raw))+'</div>').join('');
  return {records,html:html||'<p><br></p>'};
 }
 const children=node=>Array.from(node.childNodes||[]),tag=node=>String(node.tagName||'').toUpperCase();
 const attr=(node,name)=>node.getAttribute?.(name)||'';
 const MARKS={STRONG:'**',B:'**',EM:'*',I:'*',DEL:'~~',S:'~~',STRIKE:'~~'};
 const isBlock=node=>/^(P|DIV|H[1-6]|UL|OL|PRE|TABLE|BLOCKQUOTE|HR)$/.test(tag(node));
 // A marker beside a space is not emphasis in Markdown, so spaces at the ends of a selection stay outside the markers.
 function emphasize(mark,body){
  const [,before,text,after]=/^(\s*)([\s\S]*?)(\s*)$/.exec(body);if(!text)return body;
  // A lone asterisk that ends up beside a marker needs its own backslash.
  return before+mark+text.replace(/^\*(?=\s|$)/,'\\*').replace(/(\s)\*$/,'$1\\*')+mark+after;
 }
 function inlines(nodes,loneTilde){
  const runs=[];for(const node of nodes){
   const kind=node.nodeType===3?'text':MARKS[tag(node)]||'';
   if(kind&&runs.at(-1)?.kind===kind)runs.at(-1).nodes.push(node);else runs.push({kind,nodes:[node]});
  }
  let out='';for(const {kind,nodes} of runs){
   const part=kind==='text'?literal(nodes.map(x=>x.nodeValue||'').join(''),loneTilde):kind?emphasize(kind,inlines(nodes.flatMap(children),loneTilde)):inline(nodes[0],loneTilde);
   if(part[0]==='['&&out.endsWith('!'))out=out.slice(0,-1)+'\\!'; // Text before a link must not turn it into an image.
   out+=part;
  }return out;
 }
 function inline(node,loneTilde){
  const name=tag(node);
  if(['SCRIPT','STYLE','IFRAME','OBJECT','FORM','INPUT'].includes(name))return '';
  if(name==='BR')return '  \n';
  if(name==='CODE'){
   const text=(node.textContent||'').replace(/\n/g,' '),mark='`'.repeat(Math.max(1,...(text.match(/`+/g)||[]).map(x=>x.length+1))),pad=/^`|`$|^ .* $/s.test(text)?' ':'';
   return text?mark+pad+text+pad+mark:'';
  }
  const body=inlines(children(node),loneTilde);
  if(name==='A'){
   const href=attr(node,'href'),title=attr(node,'title');
   return safeURL(href)?'['+body+']('+href.replaceAll('(','%28').replaceAll(')','%29')+(title?' "'+title.replace(/["\\]/g,'\\$&')+'"':'')+')':body;
  }
  return body;
 }
 // One tilde is text; a second one could close a strikethrough.
 const prose=nodes=>inlines(nodes,(nodes.map(x=>x.textContent||'').join('').match(/~/g)||[]).length<2).replace(/(?:  \n)+$/,'');
 // Neighboring text and inline elements form one paragraph, so they are converted together.
 function group(nodes){
  const out=[];for(const node of nodes){if(isBlock(node))out.push(node);else if(Array.isArray(out.at(-1)))out.at(-1).push(node);else out.push([node])}
  return out;
 }
 function blocks(nodes){
  let out='';for(const part of group(nodes)){
   const next=Array.isArray(part)?guard(prose(part)):block(part);
   if(!next.trim()&&Array.isArray(part))continue;
   if(out&&!/\n$/.test(out))out+='\n\n';out+=next;
  }return out;
 }
 function list(node){
  let n=Number(attr(node,'start'))||1;const ordered=tag(node)==='OL';
  return children(node).filter(x=>tag(x)==='LI').map(item=>{
   const parts=children(item),findTask=part=>['UL','OL'].includes(tag(part))?null:tag(part)==='INPUT'&&attr(part,'type')==='checkbox'?part:children(part).map(findTask).find(Boolean);
   const checkbox=parts.map(findTask).find(Boolean),mark=ordered?(n++)+'. ':'- ',prefix=mark+(checkbox?'['+(checkbox.checked?'x':' ')+'] ':'');
   let content='';for(const part of group(parts)){
    const next=(Array.isArray(part)?guard(prose(part)):block(part)).trimEnd();
    if(next.trim())content+=(content?['UL','OL'].includes(tag(part))?'\n':'\n\n':'')+next;
   }
   return prefix+content.trim().split('\n').map((line,i)=>i&&line?' '.repeat(mark.length)+line:line).join('\n');
  }).join('\n')+'\n';
 }
 function block(node){
  if(node.nodeType===3)return guard(prose([node]));
  const name=tag(node),body=()=>prose(children(node));
  if(['SCRIPT','STYLE','IFRAME','OBJECT','FORM','IMG'].includes(name))return '';
  if(/^H[1-6]$/.test(name))return '#'.repeat(Number(name[1]))+' '+body().replace(/\s*\n\s*/g,' ').replace(/(^|\s)(#+\s*)$/,'$1\\$2')+'\n\n';
  if(name==='PRE'){
   const code=node.querySelector?.('code'),text=(code||node).textContent||'',language=/\blanguage-([\w+-]+)/.exec(code?.className||'')?.[1]||'';
   const fence='`'.repeat(Math.max(3,...(text.match(/`+/g)||[]).map(x=>x.length+1)));
   return fence+language+'\n'+text.replace(/\n$/,'')+'\n'+fence+'\n\n';
  }
  if(name==='UL'||name==='OL')return list(node)+'\n';
  if(name==='BLOCKQUOTE')return blocks(children(node)).trimEnd().split('\n').map(x=>'> '+x).join('\n')+'\n\n';
  if(name==='HR')return '---\n\n';
  if(name==='TABLE'){
   const rows=Array.from(node.querySelectorAll?.('tr')||[]).map(row=>children(row).filter(x=>['TH','TD'].includes(tag(x))));
   if(!rows.length)return '';
   const cell=x=>x?prose(children(x)).trim().replace(/\s*\n\s*/g,' ').replaceAll('|','\\|'):'';
   const width=Math.max(...rows.map(x=>x.length)),row=cells=>'| '+Array.from({length:width},(_,i)=>cell(cells[i])).join(' | ')+' |';
   const borders=rows[0].map(c=>{const a=attr(c,'align');return a==='center'?':---:':a==='right'?'---:':a==='left'?':---':'---'});
   return [row(rows[0]),'| '+Array.from({length:width},(_,i)=>borders[i]||'---').join(' | ')+' |',...rows.slice(1).map(row)].join('\n')+'\n\n';
  }
  // Native rich-text commands can temporarily put a list or table inside a paragraph before HTML is reparsed.
  if(['DIV','P'].includes(name)&&children(node).some(isBlock))return blocks(children(node));
  return guard(body())+(name==='P'||name==='DIV'?'\n\n':'');
 }
 // Snapshots are made after the browser parses our safe markup, so browser normalization is never an edit.
 function snapshot(root,records){for(const r of records){const el=root.querySelector?.('[data-compose-block="'+r.id+'"]');r.html=el?.innerHTML}}
 function read(root,records){
  const byId=new Map(records.map(r=>[r.id,r])),seen=new Set();
  let result='';for(const part of group(children(root))){
   if(!Array.isArray(part)){
    const id=attr(part,'data-compose-block'),r=byId.get(id);
    if(r&&!seen.has(id)){seen.add(id);if(r.locked||part.innerHTML===r.html){result+=r.raw;continue}}
   }
   const next=Array.isArray(part)?guard(prose(part)):block(part);
   if(next&&result&&!/\n$/.test(result))result+='\n\n';
   result+=next;
  }return result;
 }
 return {render,split,snapshot,read,block,safeURL};
})();
if(typeof module!=='undefined')module.exports=Compose;
