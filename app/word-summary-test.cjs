'use strict';
// Word import summary: counts of what came through and what was left out.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{importFile}=require('./formats');
// A minimal stored (uncompressed) ZIP writer, so each case states its own Word XML.
const table=Array.from({length:256},(_,x)=>{for(let j=0;j<8;j++)x=(x>>>1)^((x&1)?0xedb88320:0);return x});
const crc=b=>{let c=-1;for(const x of b)c=(c>>>8)^table[(c^x)&255];return (c^-1)>>>0};
function zip(files){
 const local=[],central=[];let off=0;
 for(const [name,text] of Object.entries(files)){
  const n=Buffer.from(name),d=Buffer.from(text),h=Buffer.alloc(30),c=Buffer.alloc(46);
  h.writeUInt32LE(0x04034b50,0);h.writeUInt32LE(crc(d),14);h.writeUInt32LE(d.length,18);h.writeUInt32LE(d.length,22);h.writeUInt16LE(n.length,26);
  c.writeUInt32LE(0x02014b50,0);c.writeUInt32LE(crc(d),16);c.writeUInt32LE(d.length,20);c.writeUInt32LE(d.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(off,42);
  local.push(h,n,d);central.push(c,n);off+=30+n.length+d.length;
 }
 const dir=Buffer.concat(central),end=Buffer.alloc(22),count=Object.keys(files).length;end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(count,8);end.writeUInt16LE(count,10);end.writeUInt32LE(dir.length,12);end.writeUInt32LE(off,16);
 return Buffer.concat([...local,dir,end]);
}
const ns='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"',p=x=>'<w:p>'+x+'</w:p>',r=t=>'<w:r><w:t xml:space="preserve">'+t+'</w:t></w:r>',h=t=>'<w:p><w:pPr><w:outlineLvl w:val="0"/></w:pPr>'+r(t)+'</w:p>';
const word=(body,extra={})=>zip({'[Content_Types].xml':'<Types/>','word/document.xml':'<w:document '+ns+'><w:body>'+body+'</w:body></w:document>',...extra});
const summary=async(body,extra,opts)=>(await importFile('a.docx',word(body,extra),opts)).summary;
let count=0;const has=(s,want,why)=>{for(const [k,v] of Object.entries(want))assert.equal(s[k],v,why+': '+k);count++};
(async()=>{
 // Positive: paragraphs, headings, and tables. Blank paragraphs aren't counted.
 const cell=x=>'<w:tc>'+p(r(x))+'</w:tc>',tbl='<w:tbl><w:tr>'+cell('A')+cell('B')+'</w:tr></w:tbl>';
 has(await summary(h('Title')+p(r('One.'))+p('')+p(r(' '))+tbl),{paragraphs:4,headings:1,tableParagraphs:2,tables:1,images:0,insertions:0,deletions:0,comments:0,headers:false},'structure');
 // Tracked changes: neighboring elements of one kind are one change; separate ones count separately.
 const ins=t=>'<w:ins w:id="1">'+r(t)+'</w:ins>',del='<w:del w:id="2"><w:r><w:delText>x</w:delText></w:r></w:del>';
 has(await summary(p(ins('a')+ins('b')+r(' c ')+ins('d')+del)+p(del+r('e'))),{insertions:2,deletions:2,moves:0},'revisions');
 has(await summary(p('<w:moveFrom>'+r('gone')+'</w:moveFrom>'+r('Kept.'))+p('<w:moveTo>'+r('here')+'</w:moveTo>')),{moves:1,insertions:0,deletions:0},'move');
 // Negative: an inserted paragraph mark is formatting, not inserted text.
 has(await summary('<w:p><w:pPr><w:rPr><w:ins w:id="3"/></w:rPr></w:pPr>'+r('Text.')+'</w:p>'),{insertions:0,paragraphs:1},'paragraph mark');
 // Left out: comments, headers and footers with text, notes, hidden text, nested tables, equations, and text boxes.
 const part=(tag,x)=>'<w:'+tag+' '+ns+'>'+x+'</w:'+tag+'>';
 has(await summary(p(r('Text.')),{'word/comments.xml':part('comments','<w:comment w:id="0"/><w:comment w:id="1"/>'),'word/header1.xml':part('hdr',p(r('Draft'))),'word/footer1.xml':part('ftr',p(''))}),{comments:2,headers:true,footers:false},'parts');
 has(await summary(p(r('Text.')+'<w:r><w:footnoteReference w:id="2"/></w:r>'),{'word/footnotes.xml':part('footnotes','<w:footnote w:id="0"/>')}),{notes:1},'note reference');
 has(await summary(p(r('Text.')),{'word/footnotes.xml':part('footnotes','<w:footnote w:id="0"/>')}),{notes:0},'separator only');
 has(await summary(p(r('Text.')+'<w:r><w:rPr><w:vanish/></w:rPr><w:t>secret</w:t></w:r><m:oMath xmlns:m="urn:m"/>')),{hiddenText:1,equations:1},'hidden text and equation');
 has(await summary('<w:tbl><w:tr><w:tc>'+p(r('Outer'))+tbl+'</w:tc></w:tr></w:tbl>'),{tables:1,nestedTables:1,tableParagraphs:1},'nested table');
 has(await summary(p(r('Text.')+'<w:r><w:drawing><w:txbxContent>'+p(r('Boxed'))+'</w:txbxContent></w:drawing></w:r>')),{images:1,textBoxes:1},'text box');
 // Exception: included headers aren't reported as left out, and a damaged comments part doesn't stop the import.
 has(await summary(p(r('Text.')),{'word/header1.xml':part('hdr',p(r('Draft')))},{extras:true}),{headers:false,paragraphs:2},'extras');
 has(await summary(p(r('Text.')),{'word/comments.xml':'<w:comments'}),{comments:0,paragraphs:1},'damaged comments');

 // Nested lists: each marker lines up with the text of its parent item, so the indentation rule has nothing to report.
 const db=require('./inventory.json'),review=require('./engine'),li=(t,level,id)=>'<w:p><w:pPr><w:numPr><w:ilvl w:val="'+level+'"/><w:numId w:val="'+id+'"/></w:numPr></w:pPr>'+r(t)+'</w:p>';
 const levels=f=>[0,1,2].map(i=>'<w:lvl w:ilvl="'+i+'"><w:numFmt w:val="'+f+'"/></w:lvl>').join(''),abs=(id,f)=>'<w:abstractNum w:abstractNumId="'+id+'">'+levels(f)+'</w:abstractNum>',num=id=>'<w:num w:numId="'+id+'"><w:abstractNumId w:val="'+id+'"/></w:num>';
 const lists={'word/numbering.xml':part('numbering',abs(1,'bullet')+abs(2,'decimal')+num(1)+num(2))};
 const list=async(body,want,why)=>{const d=await importFile('l.docx',word(body,lists));assert.deepEqual(d.text.split('\n'),want,why);assert(!review(d.text,db,{documentInfo:d}).findings.some(f=>f.id==='MSWSG-RULE-0033'),why);count++};
 await list(li('A',0,1)+li('B',1,1)+li('C',2,1)+li('D',1,1)+li('E',0,1),['- A','  - B','    - C','  - D','- E'],'nested bullets');
 await list([...Array(10)].map((_,i)=>li('S'+(i+1),0,2)).join('')+li('B',1,1)+li('C',1,1)+li('T',0,2),[...[...Array(10)].map((_,i)=>(i+1)+'. S'+(i+1)),'    - B','    - C','11. T'],'under step 10');
 await list(li('A',0,1)+li('B',2,1)+li('C',2,1),['- A','  - B','  - C'],'skipped level');
 // Exception: with no parent item, such as after a paragraph, each level keeps three spaces.
 await list(li('A',0,1)+p(r('Text.'))+li('B',1,1)+li('C',2,1),['- A','Text.','   - B','     - C'],'no parent');
 // Negative: Markdown that a writer indents wrongly still gets the finding.
 assert(review('- A\n   - B\n   - C',db).findings.some(f=>f.id==='MSWSG-RULE-0033'));count++;

 // The page shows the summary, escapes the file name, uses singular counts, and hides an empty Left out line.
 const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),elements={};
 const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
 global.document={getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,focus(){},setSelectionRange(){}}:null,createElement:()=>({click(){}})};
 global.confirm=()=>true;vm.runInThisContext(html.split('<script>')[1].split('</script>')[0]);
 const open=async(name,bytes)=>{await elements.file.onchange({target:{files:[{name,size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length)}]}});return elements.docState.innerHTML};
 let s=await open('<b>.docx',word(h('Title')+p(r('One.')+ins('two')+del)+tbl,{'word/comments.xml':part('comments','<w:comment w:id="0"/>')}));
 assert(s.startsWith('<b>&lt;b&gt;.docx</b> · imported 4 paragraphs (1 heading, 2 in tables), 1 table, and 0 images<p>Tracked changes: 1 insertion included and 1 deletion left out.</p><p><b>Left out:</b> 1 comment.</p>'),s);count++;
 s=await open('plain.docx',word(p(r('One.'))));assert.match(s,/imported 1 paragraph, 0 tables, and 0 images<p>No tracked changes\.<\/p><details>/);assert(!s.includes('Left out'));count++;
 elements.source.value='One. More.';elements.source.oninput();elements.run.onclick();assert.match(elements.docState.textContent,/Edited copy/);count++;
 s=await open('notes.md',Buffer.from('# Notes'));assert.equal(s,'<b>notes.md</b> · Markdown');count++;
 // Table cells: a pipe in Word text stays inside its cell, even after a backslash (CodeQL js/incomplete-sanitization).
 const marked=require('./marked'),cells=async(...texts)=>{const d=await importFile('t.docx',word('<w:tbl><w:tr>'+texts.map(cell).join('')+'</w:tr></w:tbl>'));const t=marked.lexer(d.text).find(x=>x.type==='table');return {text:d.text,header:t?.header.map(c=>marked.parseInline(c.text))}};
 // Positive: a plain pipe and a pipe after a backslash keep three columns with the original text.
 let t=await cells('a|b','a\\|b','c');assert.deepEqual(t.header,['a|b','a\\|b','c']);count++;
 t=await cells('a\\\\|b','x');assert.deepEqual(t.header,['a\\\\|b','x']);count++;
 // Negative: backslashes that aren't before a pipe are left alone, so paths read as they do in Word.
 t=await cells('C:\\Temp\\new','b');assert.match(t.text,/\| C:\\Temp\\new \| b \|/);assert.deepEqual(t.header,['C:\\Temp\\new','b']);count++;
 // Exception: a cell with no pipe or backslash is unchanged.
 t=await cells('Plain','Text');assert.match(t.text,/^\| Plain \| Text \|$/m);count++;
 console.log(count+' Word import summary scenarios passed');
})().catch(e=>{console.error(e);process.exitCode=1});
