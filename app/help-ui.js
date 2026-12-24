// ---------- Help view: the user guide, built into the page ----------
// The guide pages come from the Markdown files in guide/, embedded at build time, so Help works offline.
// Addresses: #help opens the first page, #help/<page> opens a page, and #help/<page>/<topic> scrolls to a topic.
// The guide is project-authored, but it is rendered with the same care as user text: raw HTML is shown as code, and
// only in-app (#) and web links are live.
const Help=(()=>{
 const pages=Array.isArray(helpPages)?helpPages:[];
 const slug=v=>String(v).toLowerCase().replace(/<[^>]*>/g,'').replace(/&[a-z#0-9]+;/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
 const topics=page=>[...page.markdown.matchAll(/^## +(.+)$/gm)].map(m=>({title:m[1].trim(),id:slug(m[1])}));
 let md=null;
 function parser(){
  if(md)return md;
  md=new marked.Marked({gfm:true,breaks:false,async:false});
  md.use({renderer:{
   html(token){const text=token.text??token.raw??'';return token.block?'<pre><code>'+esc(text)+'</code></pre>':'<code>'+esc(text)+'</code>'},
   heading(token){
    const inner=this.parser.parseInline(token.tokens),level=Math.min(6,token.depth+1);
    // Page titles are the view heading (h2); topics are h3 so the view's h1 stays the only top heading.
    return token.depth===1?'<h2 class=help-title tabindex=-1>'+inner+'</h2>\n':'<h'+level+' id="help-'+esc(current.slug)+'-'+slug(token.text)+'" tabindex=-1>'+inner+'</h'+level+'>\n';
   },
   link(token){
    const label=this.parser.parseInline(token.tokens),href=String(token.href||'').trim();
    if(/^#[a-z][\w/-]*$/i.test(href))return '<a href="'+esc(href)+'">'+label+'</a>';
    if(/^https:\/\//i.test(href))return '<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
    return label;
   },
   image(token){return esc(token.text||'')}
  }});
  return md;
 }
 let current=pages[0]||{slug:'',title:'',markdown:''};
 function find(path){return pages.find(p=>p.slug===path[0])||pages[0]}
 function nav(){
  return '<ol class=help-pages>'+pages.map(p=>{
   const on=p===current;
   return '<li><a href="#help/'+esc(p.slug)+'"'+(on?' aria-current=page':'')+'>'+esc(p.title)+'</a>'+
    (on?'<ol class=help-topics>'+topics(p).map(t=>'<li><a href="#help/'+esc(p.slug)+'/'+esc(t.id)+'">'+esc(t.title)+'</a></li>').join('')+'</ol>':'')+'</li>';
  }).join('')+'</ol>';
 }
 function show(path=[],focus=false){
  const page=find(path);if(!page)return;
  const changed=page!==current||!$('helpPage').innerHTML;current=page;
  if(changed){
   $('helpPage').innerHTML=parser().parse(page.markdown);
   $('helpNav').innerHTML=nav();
  }
  const index=pages.indexOf(page),prev=pages[index-1],next=pages[index+1];
  $('helpPager').innerHTML=(prev?'<a href="#help/'+esc(prev.slug)+'">← '+esc(prev.title)+'</a>':'<span></span>')+(next?'<a href="#help/'+esc(next.slug)+'">'+esc(next.title)+' →</a>':'');
  const topic=path[1]&&document.getElementById?.('help-'+page.slug+'-'+path[1]);
  if(topic){topic.scrollIntoView?.({block:'start'});if(focus)topic.focus?.({preventScroll:true});return}
  // A page opens at the top of the view, so the guide heading and Take the tour stay in sight.
  if(changed)$('viewHelp').scrollIntoView?.({block:'start'});
  if(focus&&changed)$('helpPage').querySelector?.('h2')?.focus?.({preventScroll:true});
 }
 return {pages,topics,show,slug,get current(){return current}};
})();
// A link to the address already shown does not fire hashchange, so it is handled here to scroll to the topic again.
for(const id of ['helpNav','helpPage','helpPager'])$(id).onclick=e=>{
 const a=e.target?.closest?.('a[href^="#help"]');
 if(a&&typeof location!=='undefined'&&a.getAttribute('href')===location.hash){e.preventDefault?.();showRoute(location.hash.slice(1))}
};
