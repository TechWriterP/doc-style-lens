'use strict';
// Markdown remains the draft format. Unchanged blocks retain their exact source; only edited rich-text blocks are
// serialized. Syntax that cannot be represented by this editor stays in a source-only block, never executable HTML.
const Compose=(()=>{
 const parser=typeof marked!=='undefined'?marked:require('./marked');
 const preview=typeof Preview!=='undefined'?Preview:require('./preview');
 const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
 // Escape a character only where Markdown would read it as syntax. Needless backslashes would hide text from the review
 // and clutter the export. Unknown neighbors, at the edge of a text run, count as syntax.
 const word=/[\p{L}\p{N}]/u;
 const punctuate=(s,loneTilde)=>s.replace(/_+|[\\`*[\]~<&]/g,(mark,at,all)=>{
  const before=all[at-1]||'',after=all[at+mark.length]||'';
  if(mark==='\\'&&after&&!/[!-/:-@[-`{-~\s]/.test(after)||mark==='*'&&/\s/.test(before)&&/\s/.test(after)||mark[0]==='_'&&word.test(before)&&word.test(after)||
   mark==='~'&&loneTilde&&/[\p{L}\p{N}\s/]/u.test(after)||mark==='<'&&!/^<(?:[a-z/!?]|[^\s<>@]+@)/i.test(all.slice(at,at+300))||mark==='&'&&!/^&#?\w+;/.test(all.slice(at,at+40)))return mark;
  return mark.replace(/./g,'\\$&');
 });
 // A bare web address links itself in Markdown. Backslashes inside it would change where it goes.
 const webAddress=/((?:https?:\/\/|www\.)[^\s<>[\]\\`]+)/i;
 function selfLinking(s){
  let tokens;try{tokens=parser.lexer(s,{gfm:true})[0]?.tokens||[]}catch{return false}
  return tokens[0]?.type==='link'&&tokens.every((t,i)=>!i||t.type==='text')&&tokens.map(t=>t.raw).join('')===s;
 }
 // Syntax directly after an address would become part of it, so the address needs a visible end.
 const risky=/&#?\w+;|\*|~~/;
 // Text before a link must not turn it into an image.
 const append=(out,part)=>(part[0]==='['&&out.endsWith('!')?out.slice(0,-1)+'\\!':out)+part;
 const enclose=s=>/^www/i.test(s)||risky.test(s)?'['+punctuate(s)+']('+(/^www/i.test(s)?'http://':'')+s.replaceAll('(','%28').replaceAll(')','%29').replaceAll('*','%2A').replaceAll('~','%7E')+')':'<'+s+'>';
 const literal=(s,loneTilde,inLink=false,next='')=>{
  const parts=String(s).split(webAddress),out=parts.map((part,i)=>i%2?part:punctuate(part,loneTilde)).map(x=>inLink?x.replaceAll('\\](','\\]\\('):x); // Marked reads \]( in a link as a link.
  return out.map((part,i)=>{
   if(!(i%2))return part;
   const open=/^[^\s<]*[\\`*~[>]/.test(out.slice(i+1).join('')+next)||risky.test(part)||inLink&&punctuate(part,loneTilde)!==part;
   if(!open&&selfLinking(part))return part;
   // Links can't contain links, so an address in the text of another link is kept as plain text.
   return inLink||!selfLinking(part)?punctuate(part,loneTilde).replace(/:\/\/|\./,'\\$&'):enclose(part);
  }).reduce(append,'');
 };
 // Some characters are syntax only at the start of a line: list markers, headings, quotes, underlines, and table borders.
 const guard=s=>s.split('\n').map(line=>line.replace(/^[ \t]+/,'')
  .replace(/^(?:[*+-](?=\s|$)|#{1,6}(?=\s|$)|>|(?:=+|-+|\+{3,})\s*$|(?=[^-]*-)[|:-][|:\s-]*$)/,'\\$&')
  .replace(/^(\d{1,9})([.)])(?=\s|$)/,'$1\\$2')).join('\n');
 const safeURL=s=>/^(https?:\/\/|mailto:)[^\s<>]*$/i.test(s);
 // A path, file name, or #section in the same documentation set. The preview shows it as inert text with the address in
 // the tooltip, so the rich editor never holds a working link to it. Addresses with character entities stay source-only
 // because another program could decode them into an unsafe address.
 const localURL=s=>!!s&&!/^(?:[a-z][a-z\d+.-]*:|[\\/]{2})|[<>\x00-\x1f]|&#?\w+;/i.test(s);
 const LOCAL='Link not opened in preview: ';
 function editableLink(token){
  const href=String(token.href||'').trim();
  if(token.raw[0]!=='[')return safeURL(href);
  return /^\[.*\]\(/s.test(token.raw)&&(safeURL(href)||localURL(href)&&!token.title);
 }
 function unsupported(token){
  if(['html','image','def'].includes(token.type))return true;
  if(token.type==='link'&&!editableLink(token))return true;
  return ['tokens','items','header','rows'].some(key=>Array.isArray(token[key])&&token[key].flat().some(unsupported));
 }
 function split(source){
  source=String(source).replace(/\r\n?/g,'\n');const out=[];let at=0;
  const add=(raw,locked=false)=>{if(!raw)return;if(!raw.trim()&&out.length){out.at(-1).raw+=raw;return}
   // Blank lines at the start belong to the first block, so they don't become a block of their own.
   if(out.length===1&&!out[0].raw.trim())raw=out.pop().raw+raw;
   out.push({raw,locked})};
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
   (r.locked?'<span class="compose-lock-label">Edit in Markdown</span><pre><code>'+esc(r.raw)+'</code></pre>':r.raw.trim()?preview.render(r.raw):'<p><br></p>')+'</div>').join('');
  return {records,html:html||'<p><br></p>'};
 }
 const children=node=>Array.from(node.childNodes||[]),tag=node=>String(node.tagName||'').toUpperCase();
 const attr=(node,name)=>node.getAttribute?.(name)||'';
 const MARKS={STRONG:'**',B:'**',EM:'*',I:'*',DEL:'~~',S:'~~',STRIKE:'~~'};
 // A link whose text is its own address, or was when it was rendered. Its address follows the text.
 const isSelfLink=node=>{const href=attr(node,'href'),text=node.textContent||'';return !!href&&!attr(node,'title')&&['','http://','mailto:'].some(x=>x+text===href)};
 const asText=node=>node.nodeType===3||tag(node)==='A'&&(attr(node,'data-compose-self')||isSelfLink(node))&&children(node).every(x=>x.nodeType===3)&&/^(?:https?:\/\/|www\.|\S+@)/i.test(node.textContent||'');
 // Paths that contain spaces or parentheses need angle brackets.
 const target=s=>{s=s.replace(/\\(?=[!-/:-@[-`{-~])/g,'\\\\');return /[\s()]/.test(s)?'<'+s+'>':s};
 const isBlock=node=>/^(P|DIV|H[1-6]|UL|OL|PRE|TABLE|BLOCKQUOTE|HR)$/.test(tag(node));
 // A marker beside a space is not emphasis in Markdown, so spaces at the ends of a selection stay outside the markers.
 function emphasize(mark,body){
  const [,before,text,after]=/^(\s*)([\s\S]*?)(\s*)$/.exec(body);if(!text)return body;
  // A lone asterisk that ends up beside a marker needs its own backslash.
  return before+mark+text.replace(/^\*(?=\s|$)/,'\\*').replace(/(\s)\*$/,'$1\\*')+mark+after;
 }
 function inlines(nodes,loneTilde,inLink=false){
  const runs=[];for(const node of nodes){
   const kind=asText(node)?'text':MARKS[tag(node)]||'';
   if(kind&&runs.at(-1)?.kind===kind)runs.at(-1).nodes.push(node);else runs.push({kind,nodes:[node]});
  }
  // From last to first, because the end of a web address depends on what follows it.
  let out='';for(const {kind,nodes} of runs.reverse()){
   const part=kind==='text'?literal(nodes.map(x=>x.textContent||'').join(''),loneTilde,inLink,out):kind?emphasize(kind,inlines(nodes.flatMap(children),loneTilde,inLink)):inline(nodes[0],loneTilde,inLink);
   out=append(part,out);
  }return out;
 }
 function inline(node,loneTilde,inLink){
  const name=tag(node);
  if(['SCRIPT','STYLE','IFRAME','OBJECT','FORM','INPUT'].includes(name))return '';
  if(name==='BR')return '  \n';
  if(name==='CODE'){
   const text=(node.textContent||'').replace(/\n/g,' '),mark='`'.repeat(Math.max(1,...(text.match(/`+/g)||[]).map(x=>x.length+1))),pad=/^`|`$|^ .* $/s.test(text)?' ':'';
   return text?mark+pad+text+pad+mark:'';
  }
  const local=name==='SPAN'&&/(?:^|\s)preview-link(?:\s|$)/.test(attr(node,'class')),body=inlines(children(node),loneTilde,inLink||local||name==='A');
  if(local){
   const title=attr(node,'title'),href=title.startsWith(LOCAL)?title.slice(LOCAL.length):'';
   return localURL(href)&&body.trim()?'['+body+']('+target(href)+')':body;
  }
  if(name==='A'){
   const href=attr(node,'href'),title=attr(node,'title');
   return safeURL(href)&&body.trim()?'['+body+']('+href.replaceAll('(','%28').replaceAll(')','%29')+(title?' "'+title.replace(/["\\]/g,'\\$&')+'"':'')+')':body;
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
 function snapshot(root,records){for(const a of root.querySelectorAll?.('a[href]')||[])if(isSelfLink(a))a.setAttribute('data-compose-self','1');for(const r of records){const el=root.querySelector?.('[data-compose-block="'+r.id+'"]');r.html=el?.innerHTML}}
 // Browsers insert nonbreaking spaces while people type in rich text. They would hide phrases from the review, so between
 // words they become ordinary spaces, unless the block's source already has nonbreaking spaces there. A nonbreaking space
 // at the end of a line or beside another space stays, because an ordinary one would disappear while the writer types.
 const plainSpaces=(markdown,source='')=>/\S\u00a0(?=\S)|&nbsp;|&#160;|&#xa0;/i.test(source)?markdown:markdown.replace(/(\S)\u00a0(?=\S)/g,'$1 ');
 function read(root,records){
  const byId=new Map(records.map(r=>[r.id,r])),seen=new Set();
  let result='';for(const part of group(children(root))){
   let r;if(!Array.isArray(part)){
    const id=attr(part,'data-compose-block');r=byId.get(id);
    if(r&&!seen.has(id)){seen.add(id);if(r.locked||part.innerHTML===r.html){result+=r.raw;continue}}
   }
   const next=plainSpaces(Array.isArray(part)?guard(prose(part)):block(part),r?.raw);
   if(next&&result&&!/\n$/.test(result))result+='\n\n';
   result+=next;
  }return result;
 }
 return {render,split,snapshot,read,block,safeURL};
})();
if(typeof module!=='undefined')module.exports=Compose;
