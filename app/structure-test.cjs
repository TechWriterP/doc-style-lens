'use strict';
// Topic structure: positive, negative, and exception cases for every STR- rule, type suggestions, and added text.
const assert=require('node:assert/strict'),{execFileSync,spawnSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const S=require('./structure'),db=require('./inventory.json'),profiles=require('./profiles');
const id=n=>'STR-RULE-'+String(n).padStart(4,'0'),rules=Object.values(db.rules).filter(r=>S.owns(r.id));let checks=0;
const item=(text,type,n,opts={})=>S.review(text,{type,...opts}).items.find(x=>x.id===id(n));
const flagged=(type,n,text,want,note='')=>{checks++;const x=item(text,type,n);assert.equal(!!x&&S.open(x),want,id(n)+' '+type+(want?' should flag: ':' should not flag: ')+note+'\n'+text)};
const HOW='# Create a report\n\nCreate a report to see how your team uses storage.\n\n## Prerequisites\n\n- The Editor role\n\n## Choose the data\n\n1. Select **New report**.\n2. Select **Save**.\n\n## Related content\n\n- [Share a report](share.md)\n';
const CONCEPT='# Retention policies\n\nA retention policy controls how long reports are kept, such as 30 days.\n\n## Related content\n\n- [Reports](r.md)\n';
const REF='# Report limits\n\nThese limits apply to every report in your workspace.\n\n| Limit | Value |\n| --- | --- |\n| Size | 10 MB |\n';
const TROUBLE='# Scheduled reports don’t arrive\n\nUse this topic when nobody receives a scheduled report.\n\n## Symptoms\n\nThe report shows **Sent**.\n\n## Cause\n\nThe address is wrong.\n\n## Resolution\n\n1. Open the report.\n2. Correct the address.\n';
const QUICK=HOW.replace('# Create a report','# Quickstart: Create a report'),TUTORIAL='# Tutorial: Build a dashboard\n\nIn this tutorial, you learn how to:\n\n- Create a chart\n- Share the chart\n\n## Prerequisites\n\n- The Editor role\n\n## Add a chart\n\n1. Select **Add chart**.\n2. Select **Done**.\n\n## Next step\n\n- [Share](s.md)\n';

// Every rule record is complete and separate from the style guides.
assert.equal(rules.length,16);
for(const r of rules){checks++;assert(r.title&&r.guidance&&r.exception&&r.tests.flag&&r.tests.accept&&r.types.length&&['finding','suggestion','question'].includes(r.level),r.id);assert.equal(r.authority,'Structure');assert(r.reference?r.reference.startsWith('https://github.com/MicrosoftDocs/content-templates/'):r.basis,r.id+' needs a source')}
// Complete topics of every type have nothing to decide.
for(const [type,text] of [['how-to',HOW],['concept',CONCEPT],['reference',REF],['troubleshooting',TROUBLE],['quickstart',QUICK],['tutorial',TUTORIAL]]){checks++;assert.deepEqual(S.review(text,{type}).items.filter(S.open).map(x=>x.id),[],type);assert.equal(S.detect(text).type,type)}

// Title and introduction.
flagged('how-to',1,HOW.replace('# Create a report\n',''),true);flagged('how-to',1,'---\ntitle: Create a report\n---\n\n'+HOW.replace('# Create a report\n',''),false,'front matter title');
flagged('how-to',1,HOW.replace('# Create a report','Create a report\n==='),false,'underlined heading');flagged('how-to',1,'```\n# A comment in code\n```\n\n'+HOW.replace('# Create a report\n',''),true,'heading in code');
flagged('how-to',2,HOW.replace('Create a report to see how your team uses storage.\n',''),true);flagged('how-to',2,HOW.replace('Create a report to see how your team uses storage.\n','<!-- Write a short introduction for the readers here. -->\n'),true,'comment');
flagged('troubleshooting',2,TROUBLE.replace('Use this topic when nobody receives a scheduled report.\n','## Summary\n\nNobody receives the report.\n'),false,'Summary section');
// What readers learn.
flagged('tutorial',3,TUTORIAL.replace('- Create a chart\n- Share the chart\n','You also share it.\n'),true);
// Prerequisites.
const noPre=HOW.replace('## Prerequisites\n\n- The Editor role\n\n','');
flagged('how-to',4,noPre,true);for(const name of ['Before you begin','What do you need to know before you begin?','Requirements','Permissions'])flagged('how-to',4,HOW.replace('## Prerequisites','## '+name),false,name);
flagged('how-to',4,noPre.replace('uses storage.','uses storage. You need the Editor role.'),false,'in the introduction');flagged('how-to',4,HOW.replace('- The Editor role','None'),false,'None');
// Steps: a list, a sentence, or code.
const noSteps=HOW.replace(/1\. .*\n2\. .*\n/,'Reports show storage.\n');
flagged('how-to',5,noSteps,true);flagged('how-to',5,noSteps.replace('Reports show storage.','To begin, select **New report**.'),false,'sentence');flagged('how-to',5,noSteps.replace('Reports show storage.','```bash\nreport new\n```'),false,'code');
flagged('how-to',5,noSteps.replace('Reports show storage.','1. Monday\n2. Tuesday'),true,'numbered list without actions');
// Example, table, problem, cause, solution.
flagged('concept',6,CONCEPT.replace(', such as 30 days',''),true);flagged('concept',6,CONCEPT.replace(', such as 30 days','.\n\n![Policy settings](p.png)\n\nMore'),false,'picture');
flagged('reference',7,REF.replace(/\|[\s\S]*/,'The size limit is 10 MB.\n'),true);flagged('reference',7,'# Limits\n\nThese limits apply to every report.\n\n## Size\n\n10 MB\n\n## Time\n\n30 seconds\n\n## Rows\n\n100\n',false,'sections');
flagged('troubleshooting',8,'# Email reports\n\nReports are sent every month to your team.\n',true);flagged('troubleshooting',8,TROUBLE.replace('## Symptoms','## Details'),false,'title names the problem');
flagged('troubleshooting',9,TROUBLE.replace('## Cause\n\nThe address is wrong.\n\n',''),true);flagged('troubleshooting',9,TROUBLE.replace('## Cause\n\nThe address is wrong.\n\n','This happens when the address is wrong.\n\n'),false,'sentence');
flagged('troubleshooting',10,'# Reports don’t arrive\n\nNobody in the team receives a report.\n',true);for(const name of ['Workaround','Recommendation','Suggested actions'])flagged('troubleshooting',10,TROUBLE.replace('## Resolution','## '+name),false,name);
// Clean up: only when readers create something that stays.
flagged('tutorial',11,TUTORIAL.replace('Select **Add chart**.','Create a workspace.'),true);assert.equal(item(TUTORIAL,'tutorial',11),undefined);flagged('tutorial',11,TUTORIAL.replace('Select **Add chart**.','Create a workspace.').replace('## Next step','## Clean up resources\n\nDelete the workspace.\n\n## Next step'),false);
assert.equal(item(HOW.replace('Select **New report**.','Create a workspace.'),'how-to',11),undefined);
// Closing links, topic type, two closing sections, order, and title form.
flagged('concept',12,CONCEPT.replace(/## Related[\s\S]*/,''),true);for(const name of ['What’s next','See also','Resources','Learn more'])flagged('concept',12,CONCEPT.replace('Related content',name),false,name);
assert.equal(item(REF,'reference',12),undefined);assert.equal(item(TROUBLE,'troubleshooting',12),undefined);
flagged('concept',13,CONCEPT.replace('## Related','1. Open **Settings**.\n2. Select **Save**.\n\n## Related'),true);assert.equal(item(CONCEPT.replace('## Related','1. The report ages.\n2. The policy applies.\n\n## Related'),'concept',13),undefined);
flagged('how-to',14,HOW+'\n## Next step\n\n- [Go on](g.md)\n',true);assert.equal(item(HOW,'how-to',14),undefined);
const late=HOW.replace('## Prerequisites\n\n- The Editor role\n\n','').replace('## Related','## Prerequisites\n\n- The Editor role\n\n## Related');
flagged('how-to',15,late,true);assert.equal(item(late.replace('uses storage.','uses storage. You need the Editor role.'),'how-to',15),undefined);
flagged('how-to',16,HOW.replace('# Create','# Creating'),true);assert.equal(item(HOW.replace('# Create a report','# Billing for your team'),'how-to',16),undefined);

// A placeholder or an empty section still counts as missing, but code and components don't.
flagged('how-to',4,HOW.replace('- The Editor role','- <Role, license, or item that’s needed>'),true);assert.equal(item(HOW.replace('- The Editor role','- <Role, license, or item that’s needed>'),'how-to',4).state,'todo');
flagged('how-to',4,HOW.replace('- The Editor role\n\n',''),true,'empty section');flagged('how-to',4,HOW.replace('- The Editor role','- The Editor role in `<Your workspace>`'),false,'code');flagged('how-to',4,HOW.replace('- The Editor role','<Tabs groupId="os">\n\n- The Editor role\n\n</Tabs>'),false,'component');
flagged('how-to',4,HOW.replace('- The Editor role','<!-- List the prerequisites -->'),true,'comment only');

// Adding a section puts it in the right place, changes nothing else, and leaves it as “needs text” until it's filled in.
let added=0;
for(const [type,text] of [['how-to','Create it now.'],['how-to',noPre],['how-to',HOW],['how-to',noPre.replace(/\n$/,'')],['how-to','---\ntitle: Create a report\n---\n## Do it\n\n1. Select **New**.\n2. Select **Save**.'],['concept','# Policies'],['concept','# Policies\nText that explains what a policy is.'],['reference','# Limits\n\n## Related content\n\n- x'],['troubleshooting','# Email\n\n## Resolution\nOpen the report.'],['tutorial','# Tutorial: Build\n\n1. Create a workspace.\n2. Select **Save**.\n\n## Next step\n\n- x'],['quickstart','Quickstart\n====\n\nTo start:\n\n1. Select **New**.\n2. Select **Save**.\n']]){
 let now=text;const seen=new Set();
 for(;;){
  const r=S.review(now,{type}),x=r.items.find(y=>y.add);if(!x)break;
  assert(!seen.has(x.id),x.id+' was added and is still missing:\n'+now);seen.add(x.id);
  const next=now.slice(0,x.add.start)+x.add.after+now.slice(x.add.start),lines=next.split('\n');added++;
  assert.equal(lines[x.add.line-1],x.add.lines[0],'line number');assert(!/\n\n\n/.test(next),'one blank line:\n'+next);
  assert.equal(next.slice(0,x.add.start)+next.slice(x.add.start+x.add.after.length),now);
  const y=S.review(next,{type}).items.find(z=>z.id===x.id);assert.equal(y?.state,'todo',x.id+' '+type+'\n'+next);assert.match(next.split('\n')[y.at.line-1].slice(y.at.start,y.at.end),/^<.*>$/);
  now=next;
 }
}
assert(added>20,added+" sections added");
const order=S.review(noPre,{type:'how-to'}).items.find(x=>x.id===id(4)).add;assert.equal(order.line,5);assert.equal(order.next.text,'## Choose the data');
const colon='# Create a report\n\nReports show how your team uses storage.\n\nTo create a report:\n\n1. Select **New**.\n2. Select **Save**.\n';assert.equal(item(colon,'how-to',4).add.next.text,'To create a report:');

// Dismissed items stay listed. Other has no checks, and a file with several topics isn't checked.
assert.equal(item(noPre,'how-to',4,{dismissed:[id(4)]}).state,'dismissed');assert.equal(item(HOW,'how-to',4,{dismissed:[id(4)]}).state,'ok');
assert.deepEqual(S.review(HOW,{type:'other'}).items,[]);const two=S.review(HOW+'\n'+CONCEPT,{type:'how-to'});assert.deepEqual([two.items.length,two.topics.length],[0,2]);
// Word files often have the title and the sections at the same level. Added sections then use that level.
const flat=noPre.replace(/^## /gm,'# '),one=S.review(flat,{type:'how-to'});assert.equal(one.topics.length,1);assert.deepEqual(one.items.filter(S.open).map(x=>x.id),[id(4)]);assert.equal(one.items.find(x=>x.id===id(4)).add.lines[0],'# Prerequisites');
const unnamed=flat.replace('# Related content','# Share it');assert.equal(S.review(unnamed,{type:'how-to'}).topics.length,2+1);assert.deepEqual(S.review(unnamed,{type:'how-to',single:true}).items.filter(S.open).map(x=>x.id),[id(4),id(12)]);
assert.deepEqual(S.review(HOW,{type:'constructor'}).items,[]);
// Types are suggested from the title and content.
for(const [title,type] of [['How to share a report','how-to'],['Sharing reports','how-to'],['Change log','concept'],['Troubleshoot reports','troubleshooting'],['Fix report errors','troubleshooting'],['Quickstart: Share','quickstart']]){checks++;assert.equal(S.detect('# '+title+'\n\nShort text for readers.\n'+(title==='Sharing reports'?'\n1. Open it.\n2. Select **Share**.\n':'')).type,type,title)}
for(const text of ['','\n\n','# ','<','```','- ','|','#'.repeat(5000),'\r\n# A\r\n\r\nText for the readers of this.\r\n'])for(const type of Object.keys(S.TYPES)){S.detect(text);S.review(text,{type})}
const big=HOW+'Text for a long section.\n\n'.repeat(20000),t0=Date.now();S.review(big,{type:'how-to'});assert(Date.now()-t0<3000,'long document');

// Existing reviews don't change: no STR- rule runs, is listed, or adds a finding.
const report=profiles.run(HOW,db,{audience:'technical',team:true,guides:['Microsoft','Google'],preferred:'Microsoft'});
assert(![...report.execution.map(x=>x.id),...report.checks,...report.inactive,...report.findings.map(f=>f.id)].some(S.owns));assert(!('structure' in report));

// Command line: suggested type, chosen type, and refused options.
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'str-')),file=path.join(dir,'a.md'),api=path.join(dir,'a.yaml');fs.writeFileSync(file,noPre);fs.writeFileSync(api,'openapi: 3.1.0\ninfo:\n  title: A\n  version: "1"\npaths: {}\n');
try{
 const cli=(...a)=>JSON.parse(execFileSync('node',['cli.js',...a],{encoding:'utf8',maxBuffer:1e8})),plain=cli(file),guess=cli(file,'--structure'),how=cli(file,'--structure=concept');
 assert(!('structure' in plain));assert.equal(guess.structure.type,'how-to');assert(guess.structure.suggestedBecause);assert.deepEqual(guess.structure.items.filter(x=>x.status==='Missing').map(x=>x.id),[id(4)]);
 assert.equal(how.structure.type,'concept');assert(!how.structure.suggestedBecause);const {structure,...rest}=guess;assert.deepEqual(rest,plain);
 {const bad=path.join(path.dirname(file),'layout.json');fs.writeFileSync(bad,'{bad');const r=spawnSync('node',['cli.js',file,'--layout='+bad],{encoding:'utf8'});assert.equal(r.status,1);assert.match(r.stderr,/^The layout file isn’t valid JSON: .*\n$/)}
 for(const args of [[file,'--structure=other-type'],[file,'--structure='],[api,'--structure']])assert.notEqual(spawnSync('node',['cli.js',...args]).status,0,args.join(' '));
}finally{fs.rmSync(dir,{recursive:true})}
console.log('Topic structure: '+checks+' cases, '+added+' added sections, and the command line passed');
