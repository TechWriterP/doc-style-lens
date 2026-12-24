'use strict';
// Read-only Markdown preview of the review copy. Source text is data: raw HTML and MDX are shown as code,
// links are restricted to safe schemes, and remote images are never requested.
const Preview=(()=>{
 const parser=typeof marked!=='undefined'?marked:require('./marked');
 const esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
 const webLink=/^(?:https?:\/\/|mailto:)/i,localImage=/^data:image\/(?:png|gif|jpe?g|webp);base64,[a-z0-9+/=\s]+$/i;
 const md=new parser.Marked({gfm:true,breaks:false,async:false});
 md.use({renderer:{
  html(token){
   // Block HTML, inline HTML, and MDX components are displayed literally and never parsed as markup.
   const text=token.text??token.raw??'';
   return token.block?'<pre class="preview-raw"><code>'+esc(text.replace(/\n+$/,''))+'</code></pre>\n':'<code class="preview-raw">'+esc(text)+'</code>';
  },
  link(token){
   const label=this.parser.parseInline(token.tokens),href=String(token.href||'').trim(),title=token.title?' title="'+esc(token.title)+'"':'';
   if(webLink.test(href))return '<a href="'+esc(href)+'"'+title+' target="_blank" rel="noopener noreferrer">'+label+'</a>';
   // Relative, anchor, and unknown-scheme links stay inert so the offline page cannot navigate away.
   return '<span class="preview-link" title="'+esc(href?'Link not opened in preview: '+href:'Empty link')+'">'+label+'</span>';
  },
  image(token){
   const href=String(token.href||'').trim(),alt=esc(token.text||'');
   if(localImage.test(href))return '<img src="'+esc(href)+'" alt="'+alt+'">';
   return '<span class="preview-image" title="'+esc(href?'Image not loaded in preview: '+href:'No image source')+'">Image'+(alt?': '+alt:'')+'</span>';
  }
 }});
 function frontMatter(text){
  const lines=text.split('\n'),fence=lines[0]?.trim();
  if(!['---','+++'].includes(fence))return {meta:'',body:text};
  const end=lines.findIndex((x,i)=>i>0&&(x.trim()===fence||(fence==='---'&&x.trim()==='...')));
  return end>0?{meta:lines.slice(1,end).join('\n'),body:lines.slice(end+1).join('\n')}:{meta:'',body:text};
 }
 // Defense in depth for browsers: rebuild the output from an allowlist in an inert document.
 const tags=new Set(['A','BLOCKQUOTE','BR','CODE','DEL','EM','H1','H2','H3','H4','H5','H6','HR','IMG','INPUT','LI','OL','P','PRE','SPAN','STRONG','TABLE','TBODY','TD','TH','THEAD','TR','UL','DIV','SECTION']);
 const attributes={A:['href','title','target','rel'],IMG:['src','alt'],INPUT:['type','checked','disabled'],OL:['start'],TD:['align'],TH:['align'],SPAN:['class','title'],CODE:['class'],PRE:['class'],DIV:['class'],SECTION:['class']};
 function sanitize(html){
  if(typeof DOMParser==='undefined')return html;
  const doc=new DOMParser().parseFromString('<body>'+html+'</body>','text/html');
  for(const el of [...doc.body.querySelectorAll('*')]){
   if(!tags.has(el.tagName)){el.replaceWith(doc.createTextNode(el.textContent));continue}
   for(const {name} of [...el.attributes])if(!(attributes[el.tagName]||[]).includes(name))el.removeAttribute(name);
   if(el.tagName==='A'&&!webLink.test(el.getAttribute('href')||''))el.removeAttribute('href');
   if(el.tagName==='IMG'&&!localImage.test(el.getAttribute('src')||''))el.replaceWith(doc.createTextNode('Image: '+(el.getAttribute('alt')||'')));
   if(el.tagName==='INPUT'&&el.getAttribute('type')!=='checkbox')el.remove();
   else if(el.tagName==='INPUT'){el.setAttribute('disabled','');el.setAttribute('aria-label',el.hasAttribute('checked')?'Completed task':'Open task')}
  }
  return doc.body.innerHTML;
 }
 function render(text,{format='Markdown'}={}){
  const source=String(text||'').replace(/\r\n?/g,'\n');
  if(!source.trim())return '<p class="preview-empty">Nothing to preview. Enter text or open a file.</p>';
  if(format==='TXT')return '<pre class="preview-text">'+esc(source)+'</pre>';
  const {meta,body}=frontMatter(source);
  const html=(meta?'<section class="preview-front-matter"><span class="preview-label">Front matter</span><pre><code>'+esc(meta)+'</code></pre></section>\n':'')+parse(body);
  return sanitize(html);
 }
 // Text that the parser can't handle, such as thousands of nested quotations, is shown unformatted instead of failing.
 function parse(body){try{return md.parse(body)}catch{return '<pre class="preview-text">'+esc(body)+'</pre>\n'}}
 // Source lines (from 0) of the top-level blocks, in the order that render() outputs their elements. Synchronized
 // scrolling matches the two lists by position, so the preview HTML needs no position attributes.
 // end is the line after the block; rows lists the first line of each list item or table row.
 function blocks(text,{format='Markdown'}={}){
  const source=String(text||'').replace(/\r\n?/g,'\n'),count=s=>s.split('\n').length-1;
  if(!source.trim())return [];
  if(format==='TXT')return [{line:0,end:count(source)+1,rows:[]}];
  const {meta,body}=frontMatter(source),out=[];let line=count(source)-count(body);
  if(meta)out.push({line:0,end:line,rows:[]});
  let tokens;try{tokens=md.lexer(body)}catch{return []}
  for(const t of tokens){
   if(t.type!=='space'&&t.type!=='def'){
    let rows=[];
    if(t.type==='list'){let at=line;rows=t.items.map(x=>{const start=at;at+=count(x.raw);return start})}
    if(t.type==='table')rows=[line,...t.rows.map((_,i)=>line+2+i)];
    out.push({line,end:line+count(t.raw.replace(/\n+$/,''))+1,rows});
   }
   line+=count(t.raw);
  }
  return out;
 }
 return {render,sanitize,blocks};
})();
if(typeof module!=='undefined')module.exports=Preview;
