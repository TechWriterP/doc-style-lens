const fs=require('node:fs'),assert=require('node:assert/strict'),review=require('./engine'),db=require('./inventory'),{importFile}=require('./formats');
(async()=>{
 const bytes=fs.readFileSync('fixture.docx'),before=Buffer.from(bytes);
 const doc=await importFile('review.DOCX',bytes),full=await importFile('review.docx',bytes,{extras:true});
 assert(before.equals(bytes));assert.equal(doc.tables.length,1);assert(doc.tables[0].repeatingHeader);
 assert(!doc.text.includes('example.org'));assert(!doc.text.includes('VMWare'));assert(doc.text.includes('on-premise'));
 assert(doc.text.includes('1. Open Settings.\n2. Click Save.'));assert(doc.text.includes('Select **Save**.'));
 let a=review(doc.text,db,{documentInfo:doc}),b=review(full.text,db,{documentInfo:full});
 assert.equal(a.findings.length,10);assert.equal(b.findings.length,12);
 assert.equal(a.findings.find(x=>x.before==='AWS EC2').location,'Body · Table 1 · Row 2 · Column 2');
 assert.equal(a.findings.find(x=>x.before==='multi-cloud').location,'Body · Paragraph 2');
 assert(a.findings.some(x=>x.before==='web site'));assert(!a.findings.some(x=>x.before==='SAAS'));
 assert(b.findings.some(x=>x.location.includes('footer1')));assert(b.findings.some(x=>x.location.includes('header1')));
 assert.equal(a.execution.length,245);assert.equal(a.execution.filter(x=>x.status==='Not evaluated').length,3);
 for(const f of a.findings)assert.equal(f.before,f.context.slice(f.column-1,f.column-1+f.before.length));
 await assert.rejects(importFile('encrypted.docx',Buffer.from('1234')));
 await assert.rejects(importFile('old.doc',bytes));
 await assert.rejects(importFile('macro.docm',bytes));
 assert.equal((await importFile('A.txt',Buffer.from('test'))).text,'test');
 const tests=[
 ['+++\ntitle = "SAAS"\n+++\nAWS EC2',['AWS EC2']],
 ['---\nproduct: AWS EC2\n---\nUse VMWare.',['VMWare']],
 ['> ```\n> SAAS\n> ```\nUse VMWare.',['VMWare']],
 ['<Note\n title="AWS EC2"\n>\nUse AWS EC2.\n</Note>',['AWS EC2']],
 ['See [web site](https://example.org/(SAAS)).',['web site']],
 ['[web site][AWS EC2]\n\n[AWS EC2]: https://example.org/SAAS',['web site']],
 ['<Tip>Use multi-cloud.</Tip>',['multi-cloud']],
 ['> [!NOTE]\n> Use AWS EC2.',['AWS EC2']],
 ['# Options\n- [ ] Select **Save**.',['Select']],
 ['A `multi-cloud\nSAAS` flag. Use VMWare.',['VMWare']],
 ['`foo` and multi-cloud',['multi-cloud']],
 ['Example.\n===',['.']],
 ['<!-- VMWare --> Use multi-cloud.',['multi-cloud']],
 ['$$\nSAAS\n$$\nAWS EC2',['AWS EC2']],
 ['Use {provider.SAAS} and AWS EC2.',['AWS EC2']],
 ['import { SAAS } from "web site"\n\nUse VMWare.',['VMWare']],
 [':::note\nAWS EC2\n:::', ['AWS EC2']],
 ['<script>SAAS</script>\nUse AWS EC2.',['AWS EC2']],
 ['[^term]: Use VMWare.',['VMWare']]
 ];
 for(const [text,expected] of tests){
  let result=review(text,db);assert.deepEqual(result.findings.map(x=>x.before),expected,text);
  for(let x of result.findings)assert.equal(text.split('\n')[x.line-1].slice(x.column-1,x.column-1+x.before.length),x.before)
 }
 console.log('DOCX import and '+tests.length+' Markdown scenarios passed')
})().catch(e=>{console.error(e);process.exitCode=1})
