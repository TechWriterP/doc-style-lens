'use strict';
// Read-only Markdown preview of the review copy. Source text is data: raw HTML and MDX are shown as code,
// links are restricted to safe schemes, and remote images are never requested.
const Preview=(()=>{
 const parser=typeof marked!=='undefined'?marked:require('./marked');
 const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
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
   else if(el.tagName==='INPUT')el.setAttribute('disabled','');
  }
  return doc.body.innerHTML;
 }
 function render(text,{format='Markdown'}={}){
  const source=String(text||'').replace(/\r\n?/g,'\n');
  if(!source.trim())return '<p class="preview-empty">Nothing to preview. Enter text or open a file.</p>';
  if(format==='TXT')return '<pre class="preview-text">'+esc(source)+'</pre>';
  const {meta,body}=frontMatter(source);
  const html=(meta?'<section class="preview-front-matter"><span class="preview-label">Front matter</span><pre><code>'+esc(meta)+'</code></pre></section>\n':'')+md.parse(body);
  return sanitize(html);
 }
 return {render,sanitize};
})();
if(typeof module!=='undefined')module.exports=Preview;
