// ---------- Help view: the user guide, built into the page ----------
// The guide pages come from the Markdown files in guide/, embedded at build time, so Help works offline.
// Addresses: #help opens the Help home page (search, task cards, and popular topics), #help/<page> opens a page, and
// #help/<page>/<topic> scrolls to a topic. Unknown pages open the home page.
// The guide is project-authored, but it is rendered with the same care as user text: raw HTML is shown as code, and
// only in-app (#) and web links are live. Guide Markdown adds three small conventions:
// - "> [!NOTE]", "> [!TIP]", and "> [!IMPORTANT]" start a callout.
// - "++Ctrl+S++" draws keys as keycaps.
// - "[Show me](#show/<control>)" becomes a button that opens the Review view and highlights that control (tour-ui.js).
// Search runs in the page over the embedded guide text. Nothing is sent anywhere.
const HELP_POPULAR=['save-and-export/export-a-word-copy-with-tracked-changes','customize-reviews/protect-product-names-and-labels','reference/keyboard-shortcuts','fix-findings/accept-all-suggestions'];
const HELP_CALLOUTS={NOTE:['Note','M12 11v6M12 7.5h0',true],TIP:['Tip','M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',false],IMPORTANT:['Important','M12 10v4M12 17h0M10.3 3.9L2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',false]};
const Help=(()=>{
 const pages=Array.isArray(helpPages)?helpPages:[];
 const slug=v=>String(v).toLowerCase().replace(/<[^>]*>/g,'').replace(/&[a-z#0-9]+;/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
 const topics=page=>[...page.markdown.matchAll(/^## +(.+)$/gm)].map(m=>({title:m[1].trim(),id:slug(m[1])}));
 // Plain text of a piece of guide Markdown, for search, snippets, and the task cards.
 const plain=v=>String(v).replace(/^>\s*\[!\w+\]\s*$/gm,'').replace(/^\s*(?:>|[-*]|\d+\.)\s+/gm,'').replace(/^\|?[-:| ]+\|?$/gm,'').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1')
  .replace(/\+\+([^+\n][^\n]*?)\+\+/g,'$1').replace(/[*_`|#]/g,'').replace(/\s+/g,' ').trim();
 const lead=page=>{const m=/^# .+\n+([^#>|\-\n][^\n]*)/.exec(page.markdown);return m?plain(m[1]):''};
 let md=null;
 function parser(){
  if(md)return md;
  md=new marked.Marked({gfm:true,breaks:false,async:false});
  md.use({extensions:[{name:'kbd',level:'inline',start:s=>s.indexOf('++'),
   tokenizer(s){const m=/^\+\+([^+\s][^\n]*?)\+\+/.exec(s);if(m)return {type:'kbd',raw:m[0],keys:m[1].split('+').map(k=>k.trim()).filter(Boolean)}},
   renderer:t=>t.keys.map(k=>'<kbd>'+esc(k)+'</kbd>').join('+')}],
  renderer:{
   html(token){const text=token.text??token.raw??'';return token.block?'<pre><code>'+esc(text)+'</code></pre>':'<code>'+esc(text)+'</code>'},
   heading(token){
    const inner=this.parser.parseInline(token.tokens),level=Math.min(6,token.depth);
    // The page title is the view's h1 while a page is open; topics are h2.
    return token.depth===1?'<h1 class=help-title tabindex=-1>'+inner+'</h1>\n':'<h'+level+' id="help-'+esc(current.slug)+'-'+slug(token.text)+'" tabindex=-1>'+inner+'</h'+level+'>\n';
   },
   paragraph(token){return '<p'+(token.lead?' class=help-lead':'')+'>'+this.parser.parseInline(token.tokens)+'</p>\n'},
   blockquote(token){
    const m=/^\[!(NOTE|TIP|IMPORTANT)\]\s*/.exec(token.text||'');
    if(!m)return '<blockquote>\n'+this.parser.parse(token.tokens)+'</blockquote>\n';
    const [label,d,circle]=HELP_CALLOUTS[m[1]];
    return '<div class="help-callout is-'+m[1].toLowerCase()+'" role=note><p class=help-callout-label><svg aria-hidden=true viewBox="0 0 24 24" width=18 height=18 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>'+(circle?'<circle cx=12 cy=12 r=9 />':'')+'<path d="'+d+'"/></svg>'+label+'</p>'+md.parse(token.text.slice(m[0].length))+'</div>\n';
   },
   link(token){
    const label=this.parser.parseInline(token.tokens),href=String(token.href||'').trim(),show=/^#show\/([a-z-]+)$/.exec(href);
    if(show)return typeof SHOW_ME!=='undefined'&&SHOW_ME[show[1]]?'<button type=button class="link-button help-show" data-show="'+esc(show[1])+'">'+label+'</button>':label;
    if(/^#[a-z][\w/-]*$/i.test(href))return '<a href="'+esc(href)+'">'+label+'</a>';
    if(/^https:\/\//i.test(href))return '<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
    return label;
   },
   image(token){return esc(token.text||'')}
  }});
  return md;
 }
 // The first paragraph under the page title is the page's lead: it is set larger and is the task card's description.
 function render(page){
  const tokens=parser().lexer(page.markdown),title=tokens.findIndex(t=>t.type==='heading'&&t.depth===1),next=tokens.slice(title+1).find(t=>t.type!=='space');
  if(title>=0&&next?.type==='paragraph')next.lead=true;
  return '<nav class=help-crumbs aria-label=Breadcrumb><a href="#help">Help</a> <span aria-hidden=true>›</span> <span aria-current=page>'+esc(page.title)+'</span></nav>'+parser().parser(tokens);
 }
 // ---------- Search ----------
 let index=null;
 function searchIndex(){
  if(index)return index;
  index=[];
  for(const page of pages){
   index.push({page,title:page.title,href:'#help/'+page.slug,text:lead(page)});
   for(const part of page.markdown.split(/^(?=## )/m).slice(1)){
    const title=part.match(/^## +(.+)$/m)[1].trim();
    index.push({page,title,href:'#help/'+page.slug+'/'+slug(title),text:plain(part.replace(/^## .+$/m,''))});
   }
  }
  return index;
 }
 function search(query){
  const words=String(query).toLowerCase().split(/\s+/).filter(Boolean);if(!words.length)return [];
  return searchIndex().map(entry=>{
   const title=entry.title.toLowerCase(),where=(entry.page.title+' '+entry.text).toLowerCase();
   if(!words.every(w=>title.includes(w)||where.includes(w)))return null;
   // Title matches count most, then whole-word matches, so "word" ranks Word above wording.
   const whole=w=>new RegExp('\\b'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b').test(where);
   return {entry,score:words.reduce((s,w)=>s+(title.includes(w)?3:0)+(entry.page.title.toLowerCase().includes(w)?1:0)+(whole(w)?1:0),0)};
  }).filter(Boolean).sort((a,b)=>b.score-a.score).slice(0,12).map(x=>x.entry);
 }
 // A short piece of the topic text around the first match, with every matched word marked.
 function snippet(text,words){
  const lower=text.toLowerCase(),hits=words.map(w=>lower.indexOf(w)).filter(i=>i>=0),start=Math.max(0,(hits.length?Math.min(...hits):0)-50);
  let part=text.slice(start,start+150);if(start)part='…'+part.replace(/^\S*\s/,'');if(start+150<text.length)part=part.replace(/\s\S*$/,'')+'…';
  const pattern=new RegExp('('+words.map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','gi');
  return part.split(pattern).map((s,i)=>i%2?'<mark>'+esc(s)+'</mark>':esc(s)).join('');
 }
 function showResults(){
  const query=$('helpSearch').value||'',words=query.toLowerCase().split(/\s+/).filter(Boolean),found=search(query);
  $('helpBrowse').hidden=!!words.length;$('helpResults').hidden=!words.length;
  $('helpCount').textContent=!words.length?'':found.length?found.length+(found.length===1?' topic matches.':' topics match.'):'No topics match. Try another word, or clear the search to browse the pages.';
  $('helpResultList').innerHTML=found.map(x=>'<li><a href="'+esc(x.href)+'"><strong>'+esc(x.title)+'</strong>'+(x.title!==x.page.title?'<span class=help-result-page>'+esc(x.page.title)+'</span>':'')+
   (x.text?'<span class=help-result-text>'+snippet(x.text,words)+'</span>':'')+'</a></li>').join('');
 }
 function home(){
  $('helpCards').innerHTML=pages.map((p,i)=>'<li><a href="#help/'+esc(p.slug)+'"><span class=help-card-n>Page '+(i+1)+'</span><strong>'+esc(p.title)+'</strong><span>'+esc(lead(p))+'</span></a></li>').join('');
  $('helpPopular').innerHTML=HELP_POPULAR.map(path=>{
   const [page,topic]=path.split('/'),p=pages.find(x=>x.slug===page),t=p&&topics(p).find(x=>x.id===topic);
   return t?'<li><a href="#help/'+esc(path)+'">'+esc(t.title)+'</a></li>':'';
  }).join('');
  showResults();
 }
 // ---------- Pages ----------
 let current=null;
 function nav(){
  return '<a class=help-home-link href="#help">← Help home</a><ol class=help-pages>'+pages.map(p=>'<li><a href="#help/'+esc(p.slug)+'"'+(p===current?' aria-current=page':'')+'>'+esc(p.title)+'</a></li>').join('')+'</ol>';
 }
 function toc(){
  const list=topics(current);
  return list.length?'<p class=help-toc-title aria-hidden=true>On this page</p><ol>'+list.map(t=>'<li><a href="#help/'+esc(current.slug)+'/'+esc(t.id)+'" data-topic="'+esc(t.id)+'">'+esc(t.title)+'</a></li>').join('')+'</ol>':'';
 }
 function show(path=[],focus=false){
  const page=pages.find(p=>p.slug===path[0]);
  $('helpHome').hidden=!!page;$('helpArticle').hidden=!page;
  if(!page){
   const changed=current!==null||!$('helpCards').innerHTML;current=null;
   // The view itself takes focus (workspace-ui.js), so a phone keyboard doesn't open for the search box.
   if(changed){home();$('viewHelp').scrollIntoView?.({block:'start'})}
   return;
  }
  const changed=page!==current||!$('helpPage').innerHTML;current=page;
  if(changed){
   $('helpPage').innerHTML=render(page);
   $('helpNav').innerHTML=nav();$('helpToc').innerHTML=toc();
   const i=pages.indexOf(page),prev=pages[i-1],next=pages[i+1];
   $('helpPager').innerHTML=(prev?'<a href="#help/'+esc(prev.slug)+'"><small>Previous</small>← '+esc(prev.title)+'</a>':'<span></span>')+(next?'<a class=help-next href="#help/'+esc(next.slug)+'"><small>Next</small>'+esc(next.title)+' →</a>':'');
  }
  const topic=path[1]&&document.getElementById?.('help-'+page.slug+'-'+path[1]);
  if(topic){topic.scrollIntoView?.({block:'start'});if(focus)topic.focus?.({preventScroll:true});pin={topic:path[1],at:scrollPos()};spy();return}
  pin=null;
  // A page opens at the top of the view, with its breadcrumb and title in sight.
  if(changed)$('viewHelp').scrollIntoView?.({block:'start'});
  if(focus&&changed)$('helpPage').querySelector?.('h1')?.focus?.({preventScroll:true});
  spy();
 }
 // On this page marks the topic being read: the last topic heading above the top fifth of the visible area, or the
 // last topic when the page is scrolled to the end. A topic opened by its address stays marked until the reader
 // scrolls, even when the page can't scroll far enough to bring it to the top.
 let pin=null;
 const scrollPos=()=>{const w=$('workspace');return w?.scrollHeight>w?.clientHeight?w.scrollTop:globalThis.scrollY||0};
 function spy(force){
  if(!current||$('helpArticle').hidden||$('viewHelp').hidden)return;
  const links=[...($('helpToc').querySelectorAll?.('a[data-topic]')||[])];if(!links.length)return;
  if(pin&&Math.abs(scrollPos()-pin.at)>2)pin=null;
  let on=force||pin?.topic;
  if(!on){
   const scroller=$('workspace'),inner=scroller?.scrollHeight>scroller?.clientHeight,area=inner?scroller.getBoundingClientRect():{top:0,bottom:globalThis.innerHeight||800};
   const line=Math.max(0,area.top)+Math.max(80,(area.bottom-Math.max(0,area.top))/5);
   on=links[0].dataset.topic;
   for(const a of links){const h=document.getElementById?.('help-'+current.slug+'-'+a.dataset.topic);if(h&&h.getBoundingClientRect().top<=line)on=a.dataset.topic}
   const scrolled=inner?scroller.scrollTop:globalThis.scrollY||0,end=inner?scrolled+scroller.clientHeight>=scroller.scrollHeight-2:scrolled+(globalThis.innerHeight||0)>=(document.documentElement?.scrollHeight||0)-2;
   if(end&&scrolled>0)on=links.at(-1).dataset.topic;
  }
  for(const a of links){if(a.dataset.topic===on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
 }
 return {pages,topics,show,slug,search,lead,showResults,spy,get current(){return current}};
})();
// A link to the address already shown does not fire hashchange, so it is handled here to scroll to the topic again.
// Show me buttons in a guide page open the Review view with the control highlighted.
for(const id of ['helpNav','helpPage','helpPager','helpToc','helpCards','helpPopular','helpResultList'])$(id).onclick=e=>{
 const show=e.target?.closest?.('button[data-show]');if(show){showMe(show.dataset.show,show);return}
 const a=e.target?.closest?.('a[href^="#help"]');
 if(a&&typeof location!=='undefined'&&a.getAttribute('href')===location.hash){e.preventDefault?.();showRoute(location.hash.slice(1))}
};
$('helpSearch').oninput=()=>Help.showResults();
// Enter in the search box opens the first result.
$('helpSearch').onkeydown=e=>{if(e.key==='Enter'){const a=$('helpResultList').querySelector?.('a');if(a){e.preventDefault?.();goRoute(a.getAttribute('href').slice(1))}}};
let helpSpyFrame=0;
document.addEventListener?.('scroll',()=>{if(currentRoute!=='help')return;globalThis.cancelAnimationFrame?.(helpSpyFrame);helpSpyFrame=globalThis.requestAnimationFrame?.(()=>Help.spy())},true);
