const fs=require('fs'),db=require('./inventory'),review=require('./engine');
const table=(h,...rows)=>[h,h.map(()=> '---'),...rows].map(x=>'| '+x.join(' | ')+' |').join('\n')
const grid=table(['Status','Action'],['Ready','Start'],['Failed','Retry'])
const bullet='\n\n- Linux\n- Windows', pair=(bad,good,options={},goodOptions=options,except,exceptOptions=options)=>({bad,good,options,goodOptions,except,exceptOptions});
const cases={
'MSWSG-WORD-0115':pair('Process data on the edge.','Process data at the edge.',{}, {},'Stand on the edge.'),
1:pair('- Open Settings.\n- Click Save.','1. Open Settings.\n2. Click Save.'),
2:pair('1. Create a project, open a console, and verify the deployment.','1. Create a project.\n2. Open a console.\n3. Verify the deployment.'),
3:pair('## Create a job\n## Deleting a job','## Create a job\n## Delete a job'),
4:pair('# Create a project\nTo create a project, follow these steps.','# Create a project\nYou need an account.'),
5:pair('# Configure Project Settings','# Configure project settings'),
9:pair('1. Click Add.','1. In the Users pane, click Add.'),
10:pair('1. Edit the name.','1. Edit the name, and then click Save.'),
11:pair('1. Restart the service.','- Restart the service.'),
17:pair('# Create a backup.','# Create a backup'),
19:pair('- Adding users\n- Remove users','- Add users\n- Remove users'),
20:pair(Array.from({length:8},(_,i)=>'- Item '+i).join('\n'),'- Item 1\n- Item 2'),
21:pair('1. Save.\n   - Note: This takes time.','1. Save.\n   Note: This takes time.'),
22:pair('- A\n  - B\n    - C\n      - D','- A\n  - B\n    - C'),
23:pair('![](state.png)','![Ready](state.png)'),
27:pair('- Linux\n- Windows','## Platforms'+bullet),
28:pair('The following formats are supported,'+bullet,'The following formats are supported:'+bullet),
29:pair('Use the table to choose a mode:\n'+grid,'Use the table to choose a mode.\n'+grid),
30:pair('1. CSV\n2. JSON','- CSV\n- JSON'),
31:pair('- Highest priority\n- Second priority','1. Highest priority\n2. Second priority'),
32:pair('- A\n  - B','- A\n  - B\n  - C'),
33:pair('1. A\n - B','1. A\n   - B'),
34:pair('1. Save.\nNote: Wait.\n2. Close.','1. Save.\n   Note: Wait.\n2. Close.'),
35:pair('1. **Log**. Events.\n2. **Job**. Task.','- **Log**. Events.\n- **Job**. Task.'),
40:pair('|State|\n|---|\n|Open|',grid),
41:pair(table(['Description','Command'],['Save','Run']),table(['Command','Description'],['Run','Save'])),
42:pair(table(['Task','ID'],['Create jobs','1'],['Deleting jobs','2']),table(['Task','ID'],['Create jobs','1'],['Delete jobs','2'])),
43:pair(grid.replace('Start','—'),grid),
44:pair(table(['Action','ID'],['Details '.repeat(21),'2']),grid),
47:pair(grid.replace('Status','Name'),grid.replace('Status','Resource group name')),
48:pair(grid.replace('Status','The job is …'),grid),
50:pair(grid.replace('Status','Migration Job Status'),grid),
51:pair(grid.replace('Ready','Pending Approval'),grid.replace('Ready','Pending approval')),
52:pair(grid.replace('Status','Status…'),grid),
53:pair(table(['State','ID'],['Pending approval.','1']),table(['State','ID'],['Pending approval','1'])),
57:pair('Create a Virtual Machine (VM).','Create a virtual machine (VM).'),
71:pair('Toggle Notifications off.','Clear Notifications.'),
'ORG-005':pair('The table shows migration statuses.\n'+grid,'Use the table to check readiness.\n'+grid),
'ORG-006':pair('## Migration prerequisites\nThe following list shows the migration prerequisites.'+bullet,'## Migration prerequisites'+bullet)
}
for(let n of [36,37,38,39]){
 let x=db.rules['MSWSG-RULE-00'+n].tests;cases[n]=pair('- '+x.flag,'- '+x.accept)
}
for(let [n,k] of [[45,'balancedWidths'],[46,'distinctHeader'],[49,'persistentHeader']]){
 const opt=v=>({layout:{1:{[k]:v}}});cases[n]=pair(grid,grid,opt(false),opt(true),grid,{})
}
const out=[];
// Google rules run in their own pass and have their own test, google-test.cjs.
for(let [id,x] of Object.entries(db.rules).filter(([id])=>!/^(?:GDSG|OAS|STR)-/.test(id))){
 let n=Number(id.slice(-4)),word=id.includes('WORD'),opts={team:id!=='MSWSG-RULE-0007'&&id!=='MSWSG-WORD-0002',audience:word&&[6,96,101].includes(n)?'general':'technical',...(id==='ORG-011'?{productTerms:[{name:'Contoso Backup',avoid:[]}]}:{})};
 let c=cases[id]||(id.includes('RULE')&&cases[n])||pair(x.tests.flag,x.tests.accept,opts);
 let key=(word?'W':id.startsWith('ORG')?'O':'R')+Number(id.split('-').at(-1));
 if(['W6','W96','W101','W22'].includes(key)){c.except=c.bad;c.exceptOptions={audience:key==='W22'?'general':'technical'}}
 let except=c.except??require('./exceptions')[key]??('~~~\n'+c.bad+'\n~~~');
 for(let [kind,text,options] of [['flag',c.bad,c.options],['accept',c.good,c.goodOptions],['exception',except,c.exceptOptions]]){
  let a=review(text,db,options),row=a.execution.find(x=>x.id===id),ok=(row.count>0)===(kind==='flag');
  if(kind==='accept'&&row.status!=='Passed')throw Error(id+' '+row.status);if(!ok)console.log(id,kind,text,row.status);
  if(a.execution.length!==246||!row)throw Error('Incomplete register')
  out.push({id,kind,text,options,actual:row.status,pass:ok})
 }
}
fs.writeFileSync('cases.json',JSON.stringify(out,null,2))
console.log(out.filter(x=>x.pass).length,out.length)
if(out.some(x=>!x.pass))process.exitCode=1
