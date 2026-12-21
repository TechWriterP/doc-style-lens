const review=require('./engine'),db=require('./inventory'),assert=require('node:assert/strict'),fs=require('fs');
const table='\n\n| State | Action |\n|---|---|\n| Ready | Start |';
const list='\n\n- Linux\n- Windows';
const cases={
'MSWSG-RULE-0057':['Create a Virtual Machine (VM).','Create a virtual machine (VM).'],
'MSWSG-RULE-0020':[Array.from({length:8},(_,i)=>'- Item '+i).join('\n'),'- Item 1\n- Item 2'],
'MSWSG-RULE-0017':['# Create a backup.','# Create a backup'],
'MSWSG-RULE-0023':['![](state.png)','![Ready to migrate](state.png)'],
'MSWSG-RULE-0027':['- Linux\n- Windows','## Platforms'+list],
'MSWSG-RULE-0028':['The following formats are supported,'+list,'The following formats are supported:'+list],
'MSWSG-RULE-0029':['Use the table to choose a mode:'+table,'Use the table to choose a mode.'+table],
'MSWSG-RULE-0040':['## Regions\n|Region|\n|---|\n|West|','## Jobs'+table],
'MSWSG-RULE-0043':['## Jobs'+table.replace('Start','—'),'## Jobs'+table],
'MSWSG-RULE-0052':['## Jobs'+table.replace('Action','Action…'),'## Jobs'+table],
'ORG-005':['The table shows migration statuses.'+table,'Use the table to check readiness.'+table],
'ORG-006':['## Migration prerequisites\nThe following list shows the migration prerequisites.'+list,'## Migration prerequisites'+list]
};
let results=[];
function test(id,text,expected,opt={}){
 const r=review(text,db,opt),actual=id==='*'?r.findings.length>0:r.findings.some(x=>x.id===id)
 assert.equal(actual,expected,JSON.stringify([id,text,r.findings.map(x=>x.id)]));results.push({id,text,expected,opt,actual})
}
let ids=new Set(require('./previous.json'));
for(let id of ids){
 const x=db.rules[id],opt={team:id!=='MSWSG-RULE-0007'},[a,b]=cases[id]||[x.tests.flag,x.tests.accept]
 test(id,a,true,opt);test(id,b,false,opt)
}
for(let x of db.cloud)for(let key of [...x.former,...x.review]){
 test(x.rule,key,true,{provider:x.provider});test(x.rule,x.title,false)
 if(x.former.includes(key))test(x.rule,key,false,{history:true})
}
for(const x of ['Select the text to copy it.','Right-click **Save**.','Select multiple files.','Select the checkbox.','Select **Notifications**.','Choose **Select users**.','`multi-cloud`','**VMWare**','[Link](https://example.org/VMWare)','~~~\nAWS EC2\n~~~','---\ntitle: SAAS\n---','<!-- AWS EC2 -->','The on-premises server is offline.','This is a read-only file.','Read only the first paragraph.','Use in real-time monitoring.','The request will time out.','## Jobs'+table])test('*',x,false)
test('ORG-007','AWS EC2',false,{provider:'Azure'});test('ORG-001','Select Save.',false,{team:false});test('ORG-002','In the Region list, select West.',true)
test('*','Click the drop-down list to open it.',false)
test('ORG-001','Select the **Region** drop-down list.',true)
test('ORG-002','Click **West** in the **Region** list.',true)
test('*','Choose **West** in the **Region** list.',false)
test('*','Cloud Functions',false)
test('ORG-009','Google Cloud Functions',true)
let sample=review(fs.readFileSync('sample.md','utf8'),db)
assert.equal(sample.findings.length,17);
// Columns count UTF-16 code units, as documented in README.md: an emoji before the passage counts as 2.
{const at=text=>review(text,db,{}).findings.find(f=>f.id==='MSWSG-WORD-0142').column;assert.equal(at('📚 Open the web site.'),at('Open the web site.')+3);assert.equal(at('é Open the web site.'),at('Open the web site.')+2)}
for(let f of sample.findings){assert(f.reference.startsWith('https://'));assert.equal(f.context.slice(f.column-1,f.column-1+f.before.length),f.before)}
fs.writeFileSync('results.json',JSON.stringify({enabled:[...ids],results},null,2))
console.log(ids.size,results.length)
