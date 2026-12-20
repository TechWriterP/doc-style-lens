const assert=require('node:assert/strict'),review=require('./engine'),db=require('./inventory');
const {findingRange,planChange,applyChange,literalSuggestion}=require('./changes');
let count=0;
function test(name,fn){fn();count++}
function change(text,start,end,after,options={}){return planChange(text,start,end,after,review(text,db,options))}
test('exact occurrence with UTF-16 coordinates',()=>{
 const text='😀 Start.\nUse web site, then web site.',report=review(text,db);
 const f=report.findings.find(f=>f.before==='web site'),range=findingRange(text,f);
 assert.equal(applyChange(text,planChange(text,range.start,range.end,'website',report)),'😀 Start.\nUse website, then web site.');
 assert.throws(()=>findingRange(text+' changed',report.findings.at(-1)),/out of date/);
});
test('CRLF coordinates',()=>{
 const text='Start.\r\nUse web site.',report=review(text,db),f=report.findings.find(f=>f.before==='web site');
 const range=findingRange(text,f);assert.equal(applyChange(text,planChange(text,range.start,range.end,'website',report)),'Start.\r\nUse website.');
});
test('stale previews reject changes outside the selected passage',()=>{
 const p=change('web site',0,8,'website');assert.throws(()=>applyChange('web site!',p),/out of date/);assert.throws(()=>applyChange('web site',null),/out of date/);
});
test('deletion and multiline rewrites',()=>{
 assert.equal(applyChange('Start.',change('Start.',5,6,'')),'Start');
 const text='In order to start, open Settings.\nThen continue.';
 assert.equal(applyChange(text,change(text,0,text.length,'Open Settings.\nContinue.')),'Open Settings.\nContinue.');
});
test('invalid ranges and no-op changes',()=>{
 for(const [a,b] of [[-1,2],[0,99],[2,1],[1,1],[0.5,2]])assert.throws(()=>change('Text',a,b,'New'),/Select/);
 assert.throws(()=>change('Text',0,4,'Text'),/differs/);
});
for(const literal of ['**Save**','`run --dry-run`','[link](https://example.org/path)','Migration Plan','user_id']){
 test('protect '+literal,()=>{
  const text='Use '+literal+' to continue.',options={protectedTerms:['Migration Plan']};
  assert.throws(()=>change(text,0,text.length,'Continue with something else.',options),/protected/);
  const p=change(text,0,text.length,'Continue with '+literal+'.',options);assert.equal(applyChange(text,p),'Continue with '+literal+'.');
 });
}
test('partial protected selection',()=>assert.throws(()=>change('Use **Save**.',7,9,'XX'),/cuts through/));
test('code and MDX remain data and protected',()=>{
 for(const text of ['```js\nalert(1)\n```','<script>alert(1)</script>','import { x } from "pkg";'])
  assert.throws(()=>change(text,0,text.length,'Run a command.'),/protected/);
});
test('skipped code whitespace and internal newlines cannot be rewritten',()=>{
 const text='See:\n```js\nconst x=1;\n   \nconsole.log(x);\n```\nThen continue.';
 assert.throws(()=>change(text,0,text.length,text.replace('   ','alert(1);')),/protected/);
 assert.throws(()=>change(text,0,text.length,text.replace('const x=1;\n','const x=1;\nalert(1);\n')),/protected/);
 const changed=text.replace('Then continue.','Continue with the next step.');
 assert.equal(applyChange(text,change(text,0,text.length,changed)),changed);
});
test('protected literals keep order and repeated instances',()=>{
 const text='Use **Save** then **Cancel** then **Save**.';
 assert.throws(()=>change(text,0,text.length,'Use **Cancel** then **Save**.'),/protected/);
 assert.throws(()=>change(text,0,text.length,'Use **Save** then **Cancel**.'),/protected/);
});
test('replacement dollar signs and markup are literal',()=>{
 const text='web site',after='$& ${value} <img src=x onerror=alert(1)>';
 assert.equal(applyChange(text,change(text,0,text.length,after)),after);
});
test('editorial advice is never prefilled as literal replacement',()=>{
 assert.equal(literalSuggestion({id:'ORG-005',before:'The table shows values.',change:'Explain how readers can use this information.'}),'The table shows values.');
 assert.equal(literalSuggestion({id:'MSWSG-RULE-0017',before:'.',change:'Remove the final period.'}),'');
 assert.equal(literalSuggestion({id:'ORG-001',before:'Select',change:'Click'}),'Click');
 assert.equal(literalSuggestion({origin:'AI suggestion',before:'provides the ability to',change:'lets you'}),'lets you');
});
test('profile and protected terms continue to exclude findings',()=>{
 assert(!review('Select **Save**.',db,{team:false}).findings.some(f=>f.id==='ORG-001'));
 assert.equal(review('Use Migration Plan.',db,{protectedTerms:['Migration Plan']}).findings.length,0);
});
console.log(count+' correction and rewrite scenarios passed');
