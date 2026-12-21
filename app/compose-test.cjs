'use strict';
// Pure conversion and source preservation checks. Actual contenteditable behavior is checked in browser-test.cjs.
const assert=require('node:assert/strict'),Compose=require('./compose');
let n=0;const check=(name,fn)=>{try{fn();n++}catch(e){e.message=name+': '+e.message;throw e}};
const text=s=>({nodeType:3,nodeValue:s,textContent:s});
function el(name,parts=[],attrs={}){
 const node={nodeType:1,tagName:name.toUpperCase(),childNodes:parts.map(x=>typeof x==='string'?text(x):x),getAttribute:k=>attrs[k]||'',className:attrs.class||'',get textContent(){return this.childNodes.map(x=>x.textContent).join('')}};
 node.querySelectorAll=selector=>{const out=[];const walk=p=>{for(const c of p.childNodes||[]){if(selector==='tr'&&c.tagName==='TR'||selector==='code'&&c.tagName==='CODE'||selector==='input[type=checkbox]'&&c.tagName==='INPUT')out.push(c);walk(c)}};walk(node);return out};
 node.querySelector=selector=>node.querySelectorAll(selector)[0];return node;
}
check('renders supported Markdown',()=>assert.match(Compose.render('# Heading\n\n**Bold** and *italic*').html,/<h1>Heading<\/h1>[\s\S]*<strong>Bold<\/strong> and <em>italic<\/em>/));
check('table parser cells can have boolean header metadata',()=>assert.match(Compose.render('| A | B |\n| --- | --- |\n| one | two |').html,/<table>/));
check('retains exact raw source including definitions and gaps',()=>{
 const source='---\ntitle: T\n---\n\nTitle\n=====\n\nText with [link][r].\n\n[r]: https://example.com\n\n- [x] Done\n';
 assert.equal(Compose.split(source).map(x=>x.raw).join(''),source);assert(Compose.split(source).filter(x=>x.locked).length>=3);
});
check('blocks unsafe and source-only constructs',()=>{for(const source of ['<script>bad()</script>','![x](https://remote.invalid/a.png)','[x](javascript:bad)','<Card />','import X from "a"']){const r=Compose.render(source);assert(r.records.some(x=>x.locked));assert(!/<script>|<img |<Card/.test(r.html));assert.match(r.html,/contenteditable="false"/)}});
check('empty draft and incomplete Markdown',()=>{assert.equal(Compose.render('').html,'<p><br></p>');assert.match(Compose.render('**unfinished').html,/unfinished/)});
check('rich inline and escaped literal markers',()=>assert.equal(Compose.block(el('p',['A ',el('strong',['bold']), ' ',el('em',['word']), ' [x] # 1.'])), 'A **bold** *word* \\[x\\] # 1.\n\n'));
check('rich headings and paragraphs',()=>assert.equal(Compose.block(el('div',[el('h2',['Title']),el('p',['Text'])])), '## Title\n\nText\n\n'));
check('rich code and language',()=>assert.equal(Compose.block(el('pre',[el('code',['a```b\n'],{class:'language-js'})])), '````js\na```b\n````\n\n'));
check('inline backticks are escaped with longer fence',()=>assert.equal(Compose.block(el('p',[el('code',['`x`'])])), '`` `x` ``\n\n'));
check('rich lists and quotes',()=>{assert.equal(Compose.block(el('ol',[el('li',['One']),el('li',['Two'])],{start:'3'})), '3. One\n4. Two\n\n');assert.equal(Compose.block(el('blockquote',[el('p',['Text'])])), '> Text\n\n')});
check('aligned tables and literal pipes',()=>assert.equal(Compose.block(el('table',[el('thead',[el('tr',[el('th',['A'],{align:'center'}),el('th',['B'])])]),el('tbody',[el('tr',[el('td',['a|b']),el('td',['x'])])])])), '| A | B |\n| :---: | --- |\n| a\\|b | x |\n\n'));
check('rich links retain safe addresses',()=>assert.equal(Compose.block(el('p',[el('a',['link'],{href:'https://example.com/a(b)',title:'Guide'})])), '[link](https://example.com/a%28b%29 "Guide")\n\n'));
check('unsafe DOM links and scripts are never exported as active markup',()=>assert.equal(Compose.block(el('p',[el('a',['x'],{href:'javascript:bad'}),el('script',['bad()'])])), 'x\n\n'));
check('unchanged source blocks retain original syntax',()=>{
 const node=el('div',[el('h1',['T'])],{'data-compose-block':'0'});node.innerHTML='<h1>T</h1>';
 assert.equal(Compose.read(el('div',[node]),[{id:'0',html:node.innerHTML,raw:'T\n===\n'}]),'T\n===\n');
 assert.equal(Compose.read(el('div',[node]),[{id:'0',html:'different',raw:'T\n===\n'}]),'# T\n\n');
});
check('source-only blocks stay exact even after neighboring edits',()=>{
 const locked=el('div',[],{'data-compose-block':'0'}),changed=el('div',[el('p',['New'])],{'data-compose-block':'1'});
 assert.equal(Compose.read(el('div',[locked,changed]),[{id:'0',locked:true,raw:'---\nx: y\n---\n\n'},{id:'1',raw:'Old',html:'old'}]),'---\nx: y\n---\n\nNew\n\n');
});
check('duplicated browser block IDs do not duplicate the original text',()=>{const first=el('div',[el('p',['One'])],{'data-compose-block':'0'}),second=el('div',[el('p',['Two'])],{'data-compose-block':'0'});first.innerHTML=second.innerHTML='same';assert.equal(Compose.read(el('div',[first,second]),[{id:'0',html:'same',raw:'One\n\n'}]),'One\n\nTwo\n\n')});
check('Unicode survives conversion',()=>assert.equal(Compose.block(el('p',['日本語 👩‍💻 e\u0301'])), '日本語 👩‍💻 e\u0301\n\n'));
check('a new block after an unchanged final heading keeps its boundary',()=>{const first=el('div',[el('h1',['Title'])],{'data-compose-block':'0'});first.innerHTML='same';assert.equal(Compose.read(el('div',[first,el('p',['New'])]),[{id:'0',html:'same',raw:'# Title'}]),'# Title\n\nNew\n\n')});
check('literal rich list markers remain text',()=>assert.equal(Compose.block(el('p',['- item\n+ other\n==='])), '\\- item\n\\+ other\n\\===\n\n'));
check('nested task status belongs to the child only',()=>{const task=el('input',[],{type:'checkbox'});task.checked=true;assert.equal(Compose.block(el('ul',[el('li',['Parent',el('ul',[el('li',[task,' Child'])])])])), '- Parent\n  - [x] Child\n\n')});
check('native commands can temporarily nest a list inside a paragraph',()=>assert.equal(Compose.block(el('p',[el('ul',[el('li',['Text'])])])), '- Text\n\n'));
const paragraph=(...parts)=>Compose.block(el('p',parts));
const plain=html=>html.replace(/<br>|<\/(?:li|th|td)>/g,' ').replace(/<[^>]+>/g,'').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&amp;','&').replace(/\s+/g,' ').trim();
const shown=markdown=>plain(Compose.render(markdown).html);
check('ordinary punctuation gets no backslashes',()=>{for(const s of ['Use a multi-cloud setup - it is easy!','Step #1: C# + F# = fun','snake_case and 2 * 3 > 5','a | b','In 2026. Then','R&D, 5 < 6, ~5 minutes','C:\\temp\\new','--force and -v'])assert.equal(paragraph(s),s+'\n\n')});
check('findings survive a rich text edit',()=>{
 const {run}=require('./profiles'),db=JSON.parse(require('node:fs').readFileSync('inventory.json','utf8')),found=s=>run(s,db,{team:true,provider:'All',audience:'technical'}).findings.map(x=>x.id+x.before);
 const s='Use a multi-cloud and on-premise setup.';assert(found(s).length>=2);assert.deepEqual(found(paragraph(s).trim()),found(s));
});
check('syntax typed as text is escaped',()=>{for(const [s,want] of [['*a* _b_','\\*a\\* \\_b\\_'],['`x` ~~y~~','\\`x\\` \\~\\~y\\~\\~'],['<b> &amp;','\\<b> \\&amp;'],['a\\*','a\\\\\\*'],['end\\','end\\\\']])assert.equal(paragraph(s),want+'\n\n')});
check('line-start syntax is escaped only at a line start',()=>{for(const [s,want] of [['# a','\\# a'],['#a # b','#a # b'],['> a','\\> a'],['1. a','1\\. a'],['1.5 GB','1.5 GB'],['2) a','2\\) a'],['---','\\---'],['+++','\\+++'],['-5 degrees','-5 degrees'],['--- | ---','\\--- | ---']])assert.equal(paragraph(s),want+'\n\n');
 assert.equal(paragraph('a',el('br'),'- b'),'a  \n\\- b\n\n');assert.equal(Compose.block(el('ul',[el('li',['- a'])])),'- \\- a\n\n');assert.equal(Compose.block(el('blockquote',['# a'])),'> \\# a\n\n');
 assert.equal(Compose.block(el('h2',['C # and C #'])),'## C # and C \\#\n\n')});
check('spaces at the ends of emphasis stay outside the markers',()=>{
 assert.equal(paragraph('Make ',el('b',['bold ']),'word'),'Make **bold** word\n\n');assert.equal(paragraph('Make',el('i',[' it\u00a0']),'word'),'Make *it*\u00a0word\n\n');
 assert.equal(paragraph('a',el('s',[' b ']),'c'),'a ~~b~~ c\n\n');assert.equal(paragraph('a',el('b',[' ']),'c'),'a c\n\n');assert.equal(paragraph(el('b',['a',el('br')]),'c'),'**a**  \nc\n\n');
 assert.equal(paragraph('a ',el('b',[el('i',['b '])]),'c'),'a ***b*** c\n\n');assert.equal(paragraph(el('strong',['a']),el('b',['b'])),'**ab**\n\n');
 assert.match(Compose.render(paragraph('Make ',el('b',['bold ']),'word')).html,/Make <strong>bold<\/strong> word/)});
check('an exclamation point before a link does not make an image',()=>assert.equal(paragraph('Look!',el('a',['x'],{href:'https://example.com'})),'Look\\![x](https://example.com)\n\n'));
check('a pipe inside code does not split a table cell',()=>assert.match(Compose.block(el('table',[el('tr',[el('th',[el('code',['a|b'])])])])),/^\| `a\\\|b` \|\n/));
check('code in a list item stays a code block',()=>assert.equal(Compose.block(el('ul',[el('li',['Run:',el('pre',[el('code',['1\n- b\n'])])])])),'- Run:\n\n  ```\n  1\n  - b\n  ```\n\n'));
check('text without a wrapping paragraph is one paragraph beside its formatting',()=>assert.equal(Compose.read(el('div',['a ',el('b',['b']),' - c',el('p',['d'])]),[]),'a **b** - c\n\nd\n\n'));
check('relative links and bare addresses are editable; other addresses stay source-only',()=>{
 for(const s of ['See [g](./guide.md).','[g](guide.md#a)','[g](#top)','[g](/a/b)','[g](<a b.md>)','Go to https://example.com/a_b now','www.example.com','me@example.com','<https://example.com>','- [g](../a.md)','| A |\n| --- |\n| [g](a.md) |']){const r=Compose.render(s);assert.deepEqual(r.records.map(x=>x.locked),[false],s);assert(!/href="(?!https?:|mailto:)/.test(r.html),s)}
 for(const s of ['[x](javascript:bad)','[x](JAVA&#115;CRIPT:bad)','[x](data:text/html,a)','[x](a&amp;b.md)','[x](//host/a)','[x](\\\\\\\\host)','[x](C:\\a)','[x]()','[x](file:///a)','[g](a.md "Title")','[x][r]\n\n[r]: a.md'])assert(Compose.render(s).records[0].locked,s);
});
const local=(href,...parts)=>el('span',parts,{class:'preview-link',title:'Link not opened in preview: '+href});
check('relative links keep their address',()=>{
 const {lexer}=require('./marked');for(const href of ['./guide.md','a.md#b-c','#top','/x/y?z=1&b=2','a b.md','a(1).md','a_b*c.md','a\\_b.md']){const md=paragraph('See ',local(href,'the ',el('b',['guide'])),'.');assert.equal(lexer(md)[0].tokens.find(t=>t.type==='link').href,href,md)}
 assert.equal(paragraph('See ',local('./guide.md','g'),'.'),'See [g](./guide.md).\n\n');assert.equal(paragraph(local('javascript:x','g')),'g\n\n');assert.equal(paragraph(local('a.md'),'x'),'x\n\n');
 assert.equal(paragraph(el('span',['x'],{class:'preview-link',title:'Other'})),'x\n\n');
});
check('bare addresses stay bare and follow their text',()=>{
 const a=(href,text,more={})=>el('a',[text],{href,...more}),self={'data-compose-self':'1'};
 for(const [href,text] of [['https://example.com/a_b/_c_?x=1&y=2','https://example.com/a_b/_c_?x=1&y=2'],['http://www.example.com','www.example.com'],['mailto:me_x@example.com','me_x@example.com']])assert.equal(paragraph('Go ',a(href,text),' now.'),'Go '+text+' now.\n\n');
 assert.equal(paragraph(a('https://example.com','https://example.com/new',self),'/_page_ x'),'https://example.com/new/_page_ x\n\n');
 assert.equal(paragraph(a('https://example.com','Example',self)),'[Example](https://example.com)\n\n');
 assert.equal(paragraph(a('https://b.example.com','https://a.example.com')),'[https://a.example.com](https://b.example.com)\n\n');
 assert.equal(paragraph(a('https://example.com','https://example.com',{title:'T'})),'[https://example.com](https://example.com "T")\n\n');
 assert.equal(paragraph(el('b',[a('https://example.com','https://example.com')])),'**https://example.com**\n\n');
});
check('nonbreaking spaces from typing become ordinary spaces, but those in the source stay',()=>{
 const read=(raw,...parts)=>Compose.read(el('div',[el('div',[el('p',parts)],{'data-compose-block':'0'})]),[{id:'0',html:'old',raw}]);
 assert.equal(read('web','web\u00a0site ',el('b',['is']),'\u00a0up'),'web site **is** up\n\n');assert.equal(read('a','a\u00a0b\u00a0c'),'a b c\n\n');assert.equal(read('a','a\u00a0 b'),'a\u00a0 b\n\n');assert.equal(read('a','a\u00a0'),'a\u00a0\n\n');assert.equal(read('a\u00a0','a\u00a0b'),'a b\n\n');
 assert.equal(read('10\u00a0MB','10\u00a0MB free'),'10\u00a0MB free\n\n');assert.equal(read('10&nbsp;MB','10\u00a0MB free'),'10\u00a0MB free\n\n');
});
check('blank lines never show the preview message, and stay in the source',()=>{
 for(const [s,blocks] of [['',0],['\n',1],['\n\n  \n',1],['\n\nText\n',1],['\n\n# A\n\nText\n',2],['\n\n<b>x</b>\n',1]]){const r=Compose.render(s);assert.doesNotMatch(r.html,/Nothing to preview/,JSON.stringify(s));assert.equal(r.records.length,blocks,JSON.stringify(s));assert.equal(r.records.map(x=>x.raw).join(''),s)}
 assert.match(Compose.render('\n\n').html,/><p><br><\/p><\/div>$/);assert(Compose.render('\n\n<b>x</b>\n').records[0].locked);
});
check('any text survives conversion and rendering',()=>{
 let seed=7;const random=k=>(seed=(seed*48271)%2147483647)%k;
 const bits=['a','B9',' ',' ',' ','-','--','#','##','*','**','_','__','~','~~','`','``','[','](x)',']','<','<b>','>','!','&','&amp;','&#35;','\\','|','=','==','+','1.','2)','.',':','---','word','é','https://a.co/b','www.a.co','x@a.co'];
 for(let i=0;i<20000;i++){
  const make=()=>Array.from({length:1+random(9)},()=>bits[random(bits.length)]).join(''),s=make(),t=make(),want=x=>x.replace(/\s+/g,' ').trim();
  if(!want(s)||!want(t))continue;
  for(const [name,node,text] of [['p',el('p',[s]),s],['break',el('p',[s,el('br'),t]),s+' '+t],['heading',el('h2',[s]),s],['item',el('ul',[el('li',[s]),el('li',[t])]),s+' '+t],['quote',el('blockquote',[el('p',[s])]),s],['cell',el('table',[el('tr',[el('th',[s])]),el('tr',[el('td',[t])])]),s+' '+t],['bold',el('p',['a ',el('b',[s]),' b']),'a '+s+' b'],['beside code',el('p',[s,el('code',['c']),t]),s+'c'+t],['link',el('p',['a ',el('a',[s],{href:'https://z.co'}),' b']),'a '+s+' b']]){
   const markdown=Compose.block(node);assert.equal(shown(markdown),want(text),name+' '+JSON.stringify([s,t,markdown]));
  }
 }
});
console.log(n+' creation draft conversion and preservation scenarios passed');
