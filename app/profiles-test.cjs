'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');
const db=require('./inventory'),engine=require('./engine'),P=require('./profiles'),E=require('./editorial'),{contextPacket,mergeContext}=require('./context'),{planChange}=require('./changes');
let count=0;const test=(name,f)=>{try{f();count++}catch(e){e.message=name+': '+e.message;throw e}};
const base=P.defaults(db),custom=patch=>({...base,name:'Test team',...patch}),run=(text,profile,opts={})=>P.run(text,db,{organizationProfile:profile,...opts});
test('Default compatibility',()=>{const text=fs.readFileSync('sample.md','utf8'),a=engine(text,db),b=run(text,base);assert.deepEqual(b.findings,a.findings);assert.deepEqual(b.execution,a.execution);assert.deepEqual(b.reviewText,a.reviewText);assert.equal(b.findings.length,17)});
test('No configuration preserves API',()=>assert.deepEqual(P.run('Select Save.',db),engine('Select Save.',db)));
for(const id of base.enabledRules)test(id+' exclusion retains other findings and metadata',()=>{
 const text=db.rules[id].tests.flag+'\nIn order to continue, open Settings.',a=run(text,base),b=run(text,custom({enabledRules:base.enabledRules.filter(x=>x!==id)}));
 assert.deepEqual(b.findings,a.findings.filter(f=>f.id!==id));assert(!b.checks.includes(id));assert(b.inactive.includes(id));assert.deepEqual(b.execution.find(x=>x.id===id),{id,status:'Not applicable',reason:'Organization profile excluded',count:0});
 assert.deepEqual(b.execution.filter(x=>x.id!==id),a.execution.filter(x=>x.id!==id));
});
test('Enabled control convention',()=>assert(run('Select Save.',base).findings.some(f=>f.id==='ORG-001')));
test('Disabled convention does not change input preference',()=>{const r=run('Select Save.',custom({enabledRules:[]}));assert(!r.findings.some(f=>f.id.startsWith('ORG-')));assert(!r.findings.some(f=>f.id==='MSWSG-RULE-0007'))});
test('Explicit input and labels remain protected',()=>{const text='Select the text to copy it.\nClick **Select all**.\nUse `AWS EC2`.\nRight-click the file.';assert.deepEqual(run(text,base).findings,engine(text,db).findings)});
test('Profile literal phrases are case sensitive',()=>{const p=custom({protectedTerms:['AWS EC2']});assert.equal(run('Use AWS EC2.',p).findings.length,0);assert(run('Use AWS EC2.',base).findings.some(x=>x.id==='ORG-007'));assert.equal(run('Use AWS EC2suffix.',p).findings.length,0);assert.equal(run('Use aws ec2.',p).reviewText[0],'Use aws ec2.')});
test('Phrases suppress Microsoft checks only in software review',()=>{const p=custom({protectedTerms:['In order to']});assert(!run('In order to test.',p).findings.some(x=>x.id==='MSWSG-RULE-0008'));assert(run('In order to test.',p,{team:false}).findings.some(x=>x.id==='MSWSG-RULE-0008'))});
test('Manual and organization phrases combine',()=>assert.equal(run('In order to use AWS EC2.',custom({protectedTerms:['AWS EC2']}),{protectedTerms:['In order to']}).findings.length,0));
test('Protected custom phrase constrains rewrites',()=>{const text='Use AWS EC2.';assert.throws(()=>planChange(text,0,text.length,'Use Amazon EC2.',run(text,custom({protectedTerms:['AWS EC2']}))),/Keep protected/)});
test('Microsoft only ignores complete organization config',()=>{const text='Click Save. In order to use AWS EC2.',a=engine(text,db,{team:false}),b=run(text,custom({enabledRules:[],protectedTerms:[text]}),{team:false});assert.deepEqual(a.findings,b.findings);assert.deepEqual(a.execution,b.execution);assert.equal(b.organizationProfile.applied,false)});
test('Provider exclusions still apply',()=>{const r=run('Use AWS EC2.',base,{provider:'Azure'});assert(!r.findings.some(x=>x.id==='ORG-007'))});
test('Former-name exception still applies',()=>assert.deepEqual(run('Formerly AWS MGN.',base).findings,engine('Formerly AWS MGN.',db).findings));
test('JSON round trip and normalization',()=>assert.deepEqual(P.parse(JSON.stringify(custom({protectedTerms:[' Name ','Name']})),db),custom({protectedTerms:['Name']})));
for(const patch of [{version:2},{enabledRules:['MSWSG-RULE-0008']},{enabledRules:['ORG-999']},{enabledRules:['ORG-001','ORG-001']},{protectedTerms:['']},{protectedTerms:['x\ny']},{protectedTerms:Array(101).fill('a')},{name:' '},{name:'x'.repeat(81)},{name:'a\tb'},{url:'https://example.com'},{severity:'Major'},{protectedTerms:[{}]}])test('Invalid profile '+JSON.stringify(patch),()=>assert.throws(()=>P.validate(custom(patch),db)));
test('Size bound and invalid JSON',()=>{assert.throws(()=>P.parse(' '.repeat(32769),db));const json=/The profile file isn’t valid JSON\. Export the profile again, or fix the file in a text editor\.$/;for(const t of ['{','','{"version":1,','null x'])assert.throws(()=>P.parse(t,db),json);assert.throws(()=>P.parse('{"version":1}',db),/Invalid organization profile\./)});
test('UTF-8 profile size bound',()=>{assert.throws(()=>P.validate(custom({protectedTerms:Array.from({length:100},(_,n)=>'界'.repeat(116)+n)}),db),/32 KiB/);assert.throws(()=>P.parse(' '.repeat(32768)+'界',db),/32 KiB/)});
test('Profile does not mutate baseline',()=>{const snapshot=JSON.stringify(db),p=custom({enabledRules:[],protectedTerms:['AWS EC2']});run('Use AWS EC2.',p);assert.equal(JSON.stringify(db),snapshot);assert.deepEqual(p.enabledRules,[])});
test('Context excludes disabled team rules',()=>{const p=custom({enabledRules:[]}),r=run(fs.readFileSync('context-sample.md','utf8'),p);E.scan(r,db,fs.readFileSync('context-sample.md','utf8'));assert.equal(r.editorialReview.assessments.length,6);assert(!Object.keys(contextPacket(r,db).rules).some(id=>id.startsWith('ORG-')))});
test('ORG006-only assessment',()=>{const text='## Tasks\n- Open Settings.\n- Close Settings.',r=run(text,custom({enabledRules:['ORG-006']}));E.scan(r,db,text);assert.deepEqual(r.editorialReview.assessments.at(-1).rules,['ORG-006'])});
test('AI cannot restore excluded conventions',()=>{const text='Select Save.',r=run(text,custom({enabledRules:[]})),p=contextPacket(r,db,0,null,text);assert.equal(mergeContext(r,db,p,{findings:[{line:1,id:'ORG-001',before:'Select',change:'Click',why:'Team preference'}]},text).accepted,0)});
test('CLI opt-in and Microsoft separation',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mswsg-profile-'));try{
 const file=path.join(dir,'team.json');fs.writeFileSync(file,JSON.stringify(custom({enabledRules:[],protectedTerms:['In order to']})));
 for(const microsoft of [false,true]){const out=spawnSync(process.execPath,['cli.js','-','--organization='+file,...(microsoft?['--microsoft']:[])],{input:'In order to test. Select Save.',encoding:'utf8'});assert.equal(out.status,0,out.stderr);const r=JSON.parse(out.stdout);assert.equal(r.organizationProfile.applied,!microsoft);assert.equal(r.findings.some(x=>x.id==='MSWSG-RULE-0008'),microsoft);assert(!r.findings.some(x=>x.id.startsWith('ORG-')))}
 fs.writeFileSync(file,'{}');const bad=spawnSync(process.execPath,['cli.js','-','--organization='+file],{input:'Use this.',encoding:'utf8'});assert.equal(bad.status,1);assert.equal(bad.stdout,'');
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
console.log(count+' organization profile, validation, protection, context, and CLI scenarios passed');
