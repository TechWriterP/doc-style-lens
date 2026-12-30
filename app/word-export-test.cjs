const assert=require('node:assert/strict'),fs=require('node:fs'),WordExport=require('./word-export'),ZIP=require('./zip'),wordImport=require('./docx'),review=require('./engine'),db=require('./inventory'),{findingRange}=require('./changes');
const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main',options={author:'Test Reviewer',date:'2026-12-19T12:00:00Z'};
let count=0;
async function test(name,fn){await fn();count++}
const xml=(out,name)=>new ZIP(out.bytes).read(name);
function approval(text,start,end,after,sequence=1){return {beforeSource:text,afterSource:text.slice(0,start)+after+text.slice(end),event:{start,end,before:text.slice(start,end),after,sequence,status:'Applied',kind:'Correction',rule:'ORG-007',authority:'Team'}}}
function byText(text,before,after,sequence=1){return approval(text,text.indexOf(before),text.indexOf(before)+before.length,after,sequence)}
async function simple(body){const pkg=new ZIP(fs.readFileSync('fixture.docx'));return pkg.write({'word/document.xml':'<?xml version="1.0"?><w:document xmlns:w="'+W+'"><w:body>'+body+'</w:body></w:document>'})}
const paragraph=text=>'<w:p><w:r><w:t xml:space="preserve">'+text+'</w:t></w:r></w:p>';
async function session(bytes,extras=false){return {bytes,doc:await wordImport(bytes,{extras})}}
async function main(){
 const input=fs.readFileSync('fixture.docx'),original=Buffer.from(input),s=await session(input),findings=review(s.doc.text,db,{documentInfo:s.doc}).findings;
 let comments,tracked;
 await test('ten native comments and complete package wiring',async()=>{
  comments=await WordExport.prepare(s,[],s.doc.text,findings,options);assert.equal(comments.report.comments,10);assert.equal(comments.report.trackedChanges,0);
  const doc=WordExport.parse(await xml(comments,'word/document.xml')),part=WordExport.parse(await xml(comments,'word/comments.xml'));
  const ids=part.all.filter(n=>n.tag==='comment').map(n=>n.a['w:id']);assert.equal(new Set(ids).size,10);
  for(const id of ids)for(const tag of ['commentRangeStart','commentRangeEnd','commentReference'])assert.equal(doc.all.filter(n=>n.tag===tag&&n.a['w:id']===id).length,1);
  assert((await xml(comments,'word/_rels/document.xml.rels')).includes('/comments'));assert((await xml(comments,'[Content_Types].xml')).includes('/word/comments.xml'));
  assert((await xml(comments,'word/comments.xml')).includes('ORG-007 · Team'));assert.equal((await wordImport(comments.bytes)).text,s.doc.text);
 });
 await test('approved table correction is a tracked deletion and insertion',async()=>{
  const f=findings.find(f=>f.before==='AWS EC2'),range=findingRange(s.doc.text,f),h=approval(s.doc.text,range.start,range.end,'Amazon EC2');
  tracked=await WordExport.prepare(s,[h],h.afterSource,review(h.afterSource,db).findings,options);
  assert.equal(tracked.report.trackedChanges,1);assert.equal((await wordImport(tracked.bytes)).text,h.afterSource);
  const doc=await xml(tracked,'word/document.xml');assert(doc.includes('<w:delText xml:space="preserve">AWS EC2</w:delText>'));assert(doc.includes('<w:t xml:space="preserve">Amazon EC2</w:t>'));assert((await xml(tracked,'word/settings.xml')).includes('<w:trackRevisions/>'));
  const rejected=doc.replace(/<w:ins\b[^>]*w:author="Test Reviewer"[^>]*>[\s\S]*?<\/w:ins>/g,'').replace(/<w:del\b[^>]*w:author="Test Reviewer"[^>]*>([\s\S]*?)<\/w:del>/g,(_,content)=>content.replaceAll('w:delText','w:t'));
  assert.equal((await wordImport(new ZIP(tracked.bytes).write({'word/document.xml':rejected}))).text,s.doc.text);
 });
 await test('original bytes and unrelated part payloads are preserved',async()=>{
  assert(input.equals(original));const before=new ZIP(input),after=new ZIP(tracked.bytes);
  for(const [name,e] of before.entries)if(!tracked.report.changedParts.includes(name))assert(Buffer.from(after.entries.get(name).data).equals(Buffer.from(e.data)),name);
  for(const name of ['word/styles.xml','word/numbering.xml','word/header1.xml','word/footer1.xml'])assert.equal(await after.read(name),await before.read(name));
  const originalDoc=await before.read('word/document.xml');for(const revision of originalDoc.match(/<w:(?:ins|del)\b[^>]*>[\s\S]*?<\/w:(?:ins|del)>/g)||[])assert((await after.read('word/document.xml')).includes(revision));
 });
 await test('existing comments are appended with collision-free IDs',async()=>{
  const oldXml=await xml(comments,'word/comments.xml'),existing=await session(comments.bytes),more=await WordExport.prepare(existing,[],existing.doc.text,review(existing.doc.text,db).findings,options),all=WordExport.parse(await xml(more,'word/comments.xml')).all.filter(n=>n.tag==='comment');
  assert.equal(all.length,20);assert.equal(new Set(all.map(n=>n.a['w:id'])).size,20);
  const old=WordExport.parse(oldXml);for(const n of old.all.filter(n=>n.tag==='comment'))assert((await xml(more,'word/comments.xml')).includes(oldXml.slice(n.start,n.end)));
 });
 await test('split runs with matching formatting preserve accept and reject views',async()=>{
  const source=await session(await simple('<w:p><w:r><w:t xml:space="preserve">Use web </w:t></w:r><w:r><w:t>site.</w:t></w:r></w:p>')),h=byText(source.doc.text,'web site','website');
  const out=await WordExport.prepare(source,[h],h.afterSource,[],{...options,comments:false});assert.equal((await wordImport(out.bytes)).text,h.afterSource);assert.equal(out.report.trackedChanges,1);
  const text=await xml(out,'word/document.xml');assert.equal((text.match(/<w:del /g)||[]).length,2);assert.equal((text.match(/<w:ins /g)||[]).length,1);
 });
 await test('mixed formatting fails tracked export and supports an explicit comment copy',async()=>{
  const h=byText(s.doc.text,'multi-cloud','multicloud');await assert.rejects(WordExport.prepare(s,[h],h.afterSource,[],options),/different character formatting/);
  const out=await WordExport.prepare(s,[h],h.afterSource,[],{...options,tracked:false,comments:false});assert.equal(out.report.trackedChanges,0);assert.equal(out.report.unsupportedEdits.length,1);assert.equal((await wordImport(out.bytes)).text,s.doc.text);assert((await xml(out,'word/comments.xml')).includes('not applied to Word'));
 });
 await test('overlapping approvals require comment-only export',async()=>{
  const source=await session(await simple(paragraph('Use web site.'))),h1=byText(source.doc.text,'web site','website'),h2=byText(h1.afterSource,'website','site',2);
  await assert.rejects(WordExport.prepare(source,[h1,h2],h2.afterSource,[],options),/overlap/);
  const out=await WordExport.prepare(source,[h1,h2],h2.afterSource,[],{...options,tracked:false});assert.equal(out.report.comments,2);
 });
 await test('multiple independent edits in one run and deletion',async()=>{
  const source=await session(await simple(paragraph('Use web site and multi-cloud.'))),h1=byText(source.doc.text,'web site','website'),h2=byText(h1.afterSource,'multi-cloud','multicloud',2),h3=byText(h2.afterSource,'.','',3);
  const out=await WordExport.prepare(source,[h1,h2,h3],h3.afterSource,[],options);assert.equal(out.report.trackedChanges,3);assert.equal((await wordImport(out.bytes)).text,h3.afterSource);
 });
 await test('UTF-16 offsets and XML entities map to the exact occurrence',async()=>{
  const source=await session(await simple(paragraph('😀 Use A&amp;B web site and web site.'))),h=byText(source.doc.text,'web site','website');
  const out=await WordExport.prepare(source,[h],h.afterSource,[],options);assert.equal((await wordImport(out.bytes)).text,'😀 Use A&B website and web site.');
 });
 await test('manual source edits and inconsistent approvals are rejected',async()=>{
  await assert.rejects(WordExport.prepare(s,[],s.doc.text+' Manual.',findings,options),/manual or unlogged/);
  const h=byText(s.doc.text,'AWS EC2','Amazon EC2');h.afterSource+=' Unlogged.';await assert.rejects(WordExport.prepare(s,[h],h.afterSource,[],options),/inconsistent/);
 });
 await test('generated Markdown and multiline rewrites cannot become revisions',async()=>{
  const source=await session(await simple(paragraph('First sentence.')+paragraph('Second sentence.'))),h=approval(source.doc.text,0,source.doc.text.length,'One sentence.');
  await assert.rejects(WordExport.prepare(source,[h],h.afterSource,[],options),/crosses paragraphs/);
  const line=byText(source.doc.text,'First','First\nNew');await assert.rejects(WordExport.prepare(source,[line],line.afterSource,[],options),/Multiline/);
  const heading=approval(s.doc.text,0,2,'');await assert.rejects(WordExport.prepare(s,[heading],heading.afterSource,[],options),/generated Markdown/);
 });
 await test('headers and notes are reported instead of misanchored',async()=>{
  const full=await session(input,true),r=review(full.doc.text,db,{documentInfo:full.doc}),out=await WordExport.prepare(full,[],full.doc.text,r.findings,options);assert.equal(out.report.comments,10);assert.equal(out.report.unmappedFindings.length,2);
 });
 await test('text, author, and comment data are XML escaped',async()=>{
  const source=await session(await simple(paragraph('Use web site.'))),h=byText(source.doc.text,'web site','A&B <site> "now"');const out=await WordExport.prepare(source,[h],h.afterSource,[],{...options,author:'A&B <Writer>'});assert.equal((await wordImport(out.bytes)).text,h.afterSource);WordExport.parse(await xml(out,'word/comments.xml'));
  const bad=byText(source.doc.text,'web site','bad\u0000text');await assert.rejects(WordExport.prepare(source,[bad],bad.afterSource,[],options),/unsupported characters/);
 });
 await test('alternate Word namespace prefixes remain usable',async()=>{
  const pkg=new ZIP(input),doc=await pkg.read('word/document.xml'),source=await session(pkg.write({'word/document.xml':doc.replaceAll('xmlns:w=','xmlns:x=').replaceAll('<w:','<x:').replaceAll('</w:','</x:').replaceAll(' w:',' x:')}));
  const out=await WordExport.prepare(source,[],source.doc.text,review(source.doc.text,db).findings,options);assert.equal(out.report.comments,10);assert.equal((await wordImport(out.bytes)).text,source.doc.text);
 });
 await test('protected and signed packages are refused without removing protection',async()=>{
  const pkg=new ZIP(input),settings=await pkg.read('word/settings.xml'),locked=pkg.write({'word/settings.xml':settings.replace('</w:settings>','<w:documentProtection w:edit="readOnly" w:enforcement="1"/></w:settings>')});
  await assert.rejects(WordExport.prepare(await session(locked),[],s.doc.text,findings,options),/protected/);
  // A signed file, or one that isn't stored in the standard way, is imported, and the import says at once that there's no Word export.
  const signed=await session(pkg.write({'_xmlsignatures/origin.sigs':'signed'})),trailing=await session(Buffer.concat([input,Buffer.alloc(4)]));
  for(const [x,why] of [[signed,/digitally signed/],[trailing,/standard way/]]){assert.equal(x.doc.text,s.doc.text);assert.match(x.doc.exportProblem,why);await assert.rejects(WordExport.prepare(x,[],x.doc.text,findings,options),why)}
  assert.equal(s.doc.exportProblem,'');await assert.rejects(session(pkg.write({'word/vbaProject.bin':'x'})),/macro-free/);
 });
 await test('missing settings are created and wired for revisions',async()=>{
  const p=new ZIP(await simple(paragraph('Use web site.')));p.entries.delete('word/settings.xml');
  const rel=(await p.read('word/_rels/document.xml.rels')).replace(/<Relationship\b[^>]*Type="[^"]*\/settings"[^>]*\/>/g,'');
  const ct=(await p.read('[Content_Types].xml')).replace(/<Override\b[^>]*PartName="\/word\/settings.xml"[^>]*\/>/g,'');
  const source=await session(p.write({'word/_rels/document.xml.rels':rel,'[Content_Types].xml':ct})),h=byText(source.doc.text,'web site','website');
  const out=await WordExport.prepare(source,[h],h.afterSource,[],options);assert((await xml(out,'word/settings.xml')).includes('trackRevisions'));assert((await xml(out,'word/_rels/document.xml.rels')).includes('/settings'));assert((await xml(out,'[Content_Types].xml')).includes('/word/settings.xml'));
 });
 await test('full addresses of the comments and settings parts are supported',async()=>{
  const p=new ZIP(comments.bytes),rel=await p.read('word/_rels/document.xml.rels'),full=rel.replace(/Target="(comments|settings)\.xml"/g,'Target="/word/$1.xml"');assert.equal((full.match(/"\/word\//g)||[]).length,2);
  const at=async rels=>{const source=await session(p.write({'word/_rels/document.xml.rels':rels,'word/document.xml':await new ZIP(await simple(paragraph('Use web site.'))).read('word/document.xml')})),h=byText(source.doc.text,'web site','website');return WordExport.prepare(source,[h],h.afterSource,[],options)};
  const out=await at(full);assert.equal(out.report.trackedChanges,1);assert.equal(await xml(out,'word/_rels/document.xml.rels'),full);
  // Negative: a part somewhere else is still refused.
  await assert.rejects(at(full.replace('/word/comments.xml','/other/comments.xml')),/Nonstandard comments/);
 });
 await test('unsupported hyperlinks and empty exports are explicit',async()=>{
  const h=byText(s.doc.text,'web site','website');await assert.rejects(WordExport.prepare(s,[h],h.afterSource,[],options),/structured content/);
  await assert.rejects(WordExport.prepare(s,[],s.doc.text,[],{...options,comments:false}),/No supported/);
 });
 await test('damaged XML CRC and malformed archives are rejected',async()=>{
  assert.throws(()=>new ZIP(input.subarray(0,100)),/unencrypted/);
  const p=new ZIP(input);p.entries.get('word/document.xml').crc^=1;
  await assert.rejects(new ZIP(p.write({})).read('word/document.xml'),/damaged/);
  // A directory that points outside the file, and text that can't be decompressed, get the same clear message.
  const outside=Buffer.from(input);outside.writeUInt32LE(input.length+999,outside.lastIndexOf('PK\x05\x06','latin1')+16);await assert.rejects(wordImport(outside),/damaged or incomplete/);
  const broken=new ZIP(input);assert.equal(broken.entries.get('word/document.xml').method,8);broken.entries.get('word/document.xml').data=Uint8Array.from(broken.entries.get('word/document.xml').data).fill(255,0,40);await assert.rejects(wordImport(broken.write({})),/damaged or incomplete/);

 });
 // A Word part with a valid checksum but malformed XML, such as a file cut off mid-element, is refused at import and
 // at export. Before this check the well-formed prefix was imported silently and exported as a damaged .docx.
 await test('malformed Word XML is refused instead of imported in part',async()=>{
  const damaged=/damaged or incomplete/;
  const body=paragraph('Open the web site.')+paragraph('Send an e-mail.')+paragraph('The booking will timeout.');
  const whole=await simple(body);
  // Positive: the complete document imports every paragraph.
  assert.equal((await wordImport(whole)).text,'Open the web site.\nSend an e-mail.\nThe booking will timeout.');
  const full=await new ZIP(whole).read('word/document.xml'),cut=full.slice(0,full.indexOf('Send an e-mail.')+4);
  const truncated=new ZIP(fs.readFileSync('fixture.docx')).write({'word/document.xml':cut});
  // Negative: truncated, mismatched, and trailing-content XML.
  await assert.rejects(wordImport(truncated),damaged);
  await assert.rejects(wordImport(await simple('<w:p><w:r><w:t>Open</w:t></w:p>')),damaged);
  await assert.rejects(wordImport(new ZIP(fs.readFileSync('fixture.docx')).write({'word/document.xml':full+'<w:p/>'})),damaged);
  assert.throws(()=>WordExport.parse(cut),damaged);
  assert.throws(()=>WordExport.parse('<w:document xmlns:w="'+W+'"><w:body></w:document>'),damaged);
  // Exception: comments, processing instructions, and trailing whitespace are well-formed and still import.
  const extra=full.replace('<w:body>','<w:body><!-- note --><?mso-application progid="Word.Document"?>')+'\r\n  ';
  assert.equal((await wordImport(new ZIP(fs.readFileSync('fixture.docx')).write({'word/document.xml':extra}))).text,'Open the web site.\nSend an e-mail.\nThe booking will timeout.');
  assert.equal(WordExport.parse(extra).root.tag,'document');
 });
 if(process.env.WORD_EXPORT_ARTIFACT_DIR){fs.mkdirSync(process.env.WORD_EXPORT_ARTIFACT_DIR,{recursive:true});for(const [name,out] of [['comments',comments],['tracked',tracked]])fs.writeFileSync(require('node:path').join(process.env.WORD_EXPORT_ARTIFACT_DIR,'word-export-'+name+'.docx'),out.bytes)}
 console.log(count+' Word package, comment, tracked-change, preservation, and exception scenarios passed');
}
main().catch(e=>{console.error(e);process.exitCode=1});
