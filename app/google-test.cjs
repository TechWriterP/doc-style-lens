'use strict';
// Google review type: every word list and topic check, its exceptions, and its separation from the other review types.
const assert=require('node:assert/strict'),db=require('./inventory.json'),{run,defaults}=require('./profiles'),{findingRange,planChange,applyChange,literalSuggestion}=require('./changes');
const google=text=>run(text,db,{guide:'google'}),rules=Object.values(db.rules).filter(r=>r.id.startsWith('GDSG-')&&!r.api);
const wrong=[];
for(const r of rules){
 // Positive: each pattern finds its own example, and a fix leaves nothing for the same rule to flag.
 // A check that needs the structure of a document has no pattern, so its flagged examples stand in for one.
 const examples=[...(r.checks.length?r.checks:[]),...[r.tests.flag,...(r.tests.more||[])].map(example=>({example}))];
 for(const c of examples){
  const hits=google(c.example).findings.filter(f=>f.id===r.id);
  if(!hits.length){wrong.push([r.id,'not flagged',c.example]);continue}
  const hit=c.match?hits.find(f=>c.advice?f.change===c.advice:f.literal):hits[0];
  if(!hit){wrong.push([r.id,'other pattern used',c.example]);continue}
  if(hit.literal){const report=google(c.example),f=report.findings.find(x=>x.id===r.id&&x.literal),at=findingRange(c.example,f),fixed=applyChange(c.example,planChange(c.example,at.start,at.end,literalSuggestion(f),report));
   if(process.argv.includes('--show'))console.log(r.id,fixed);
   if(google(fixed).findings.some(x=>x.id===r.id))wrong.push([r.id,'still flagged',fixed])}
  // Exception: the same words in a code block aren’t reviewed.
  if(google('~~~\n'+c.example+'\n~~~').findings.length)wrong.push([r.id,'code flagged',c.example]);
 }
 // Negative: the recommended wording isn’t flagged by the rule.
 if(google(r.tests.accept).findings.some(f=>f.id===r.id))wrong.push([r.id,'accept flagged',r.tests.accept]);
 if(!r.reference.startsWith('https://developers.google.com/style/'+(r.id.startsWith('GDSG-WORD-')?'word-list#':''))||r.authority!=='Google'||!r.guidance)wrong.push([r.id,'record']);
}
if(wrong.length){console.log(wrong.map(x=>x.join(' | ')).join('\n'));process.exit(1)}
const ids=text=>google(text).findings.map(f=>f.id.slice(-4)),fix=text=>google(text).findings.filter(f=>f.literal).reduceRight((s,f)=>{const at=findingRange(text,f);return s.slice(0,at.start)+f.change+s.slice(at.end)},text);
// Articles, capitals, and shortcuts follow the changed word.
assert.equal(fix('Enter an account name.'),'Enter a username.');assert.equal(fix('Open an omnibox.'),'Open an address bar.');
assert.equal(fix('Filesystem limits apply.'),'File system limits apply.');assert.equal(fix('## Filesystem'),'## File system');assert.equal(fix('Plan for Black Friday.'),'Plan for peak scale event.');
assert.equal(fix('Press Ctrl+Shift+c.'),'Press Control+Shift+c.');assert.equal(fix('A mobile application runs.'),'A mobile app runs.');assert.equal(fix('Use an e-commerce site.'),'Use an ecommerce site.');
// Exceptions: literal text, official names, other meanings, and correct forms.
for(const text of ['Run `kill 12`.','Click **Text box**.','See [docs](https://example.com/file-name).','The apology: we’re sorry, please try again.','Read the logs in the file.','Use the log in the folder.','Reply as soon as you can.','Use single sign-on.','Use a just-in-time token.','Use OAuth 2.0.','Use 10 GBps.','Internet access is on.','Use IKE (Internet Key Exchange).','Use NoSQL and SHA-1.','The status bar is empty.','The job starts at 9 AM.','North America is a region.','Read the Google Cloud project ID.','Use the Google Cloud CLI.'])
 assert.deepEqual(google(text).findings.filter(f=>f.id.startsWith('GDSG-WORD-')).map(f=>f.id+' '+f.before),[],text);
assert.deepEqual(google('Open the tool for the Acme Repo.').findings.length,1);assert.equal(run('Open the tool for the Acme Repo.',db,{guides:['Google'],team:false,protectedTerms:['Acme Repo']}).findings.length,0);
// Topic exceptions: each text looks like a problem that its rule describes, but isn't one.
for(const [n,...texts] of [
 [16,'Use an application programming interface.'],[22,'Read the INFO.md file.','Run `info`.'],[25,'The team is in the U.K. The office is open.'],[30,'Use a user name.','Call an API.','Option a API keys stay.','Use a one-time key.','Wait an hour.'],
 [42,'| R & D costs | Q |\n|---|---|\n| a & b | c |\n| d | e |','Click **Save & close**.'],[53,'# Backups\n\n## Create a backup\n\nText.'],[54,'**Create a backup.**\n\nText.'],[57,'See [how to restore a backup](https://example.com).'],[59,'[![a](b)](c) [![d](e)](f)'],
 [62,'<img src="a.png" alt="">','Write `![](a.png)`.'],[101,'Use the AND operator.','Use the SQL and API names.'],[104,'## Backups, files, etc.\n\nText.'],[107,'Note: The file is saved.','The list has these: Azure Backup.'],[112,'- `ls` lists files.\n- iPhone users sign in.\n- example'],
 [117,'After setup, open and save the file.','The two services, ratings and reviews, are ready.','You can add files, folders, and links.'],[118,'By default and by design, jobs run.','For example many jobs run.'],[121,'The guide in which it appears is old.'],[125,'The app is not only fast.','You must not save.'],
 [127,"The service's ready state changes.","It'll run, and you've saved."],[130,'Run the CLI with --organization on.','- Region - a place'],[132,'- 5 - 10 files\n- Two'],[134,'The ratio is 16:9.','Read lines 14:30:15.'],[137,'Read pages 9 - 5.'],[146,'You may add 2 files.','The Mar file is new.'],
 [152,'On April 27, 2025, the app was released.'],[157,'The Spring framework runs.','The app uses spring boot.'],[158,'Use the range [1...5].'],[166,'Go to altostrat.com.','Go to example.com.'],[168,'Write to support@example.com.'],[177,'Call 800-555-0199.'],[178,'Use 10.0.0.1, 127.0.0.1, 192.168.1.1, or 203.0.113.9.','Install version 34.120.8.9.','Install v34.120.8.9.'],
 [186,'Use a secure connection.'],[188,'Follow best practices.','Use your best judgment.','The best way is to wait.'],[196,'Use Node.js to start.','Open `config.yaml`.','## The config.yaml file\n\nText.'],[218,'# One\n\nText.\n\n```\n# Two\n```'],[221,'## Billing\n\nText.','## Getting started\n\nText.'],[225,'## 2026 releases\n\nText.','## 3 ways to save\n\nText.'],[226,'## The `ls` command\n\nText.'],
 [249,'Keep a pre-2020 file.','You can re-sign the form.'],[251,'Use a nonGMO label.','Use postSave.'],[260,'Wait for five minutes.'],[262,'Use a family-owned store.','Use a friendly-looking page.'],[302,'- One\n- Two','To save, do this:\n\n- Click **Save**.'],[317,'- One\n- Two files.\n- Three'],
 [333,'Use `3 * 4`.'],[361,'Open the first file.'],[362,'Add 3 GB of memory.','There are 3 ways to save 12 files.'],[363,'2026 releases are ready.','1. Open the file.\n2. Close the file.'],[367,'Add twenty-five files.','Ten files are ready.','Create fifteen 100-page files.','Create fifteen 100,000-byte files.','Create fifteen 100 MB files.','Buy ten $100 cards.'],[384,'Use 192x192 icons.'],[390,'One. Two. Three. Four. Five. Six.'],
 [399,'Save the file (in the app).'],[401,'See [the guide](https://example.com/a).'],[404,'The title is "Backups," and the page is "Files."'],[410,'1.  Open the file.','Save the file. Close it.'],[411,'Use `!important`.','The value isn’t a != b.'],[424,'Read 100 200 3000.'],[428,'Use 2xx codes.','Use `xxx`.'],
 [434,'Use MYSQL_HOME.'],[445,"The API's response is short."],[449,'Select one or more files.','Select one or more file names.'],[453,'Wait for 1 minute.','Use a 5 minute limit.'],[457,'Call `save(s)`.','Use f(x) here.'],[463,'Use `save` settings.'],[468,'The file should be able to open.'],[489,'1. In the pane, click **Save**.\n2. Stop.'],[492,'1. To save, click **OK**.\n2. Stop.'],
 [507,'Go to github.com.','Go to kubernetes.io.','Run `Javascript`.'],[515,'Use the Kubernetes scheduler.'],[520,'This setting is on.','You can do this.','One line ends here and\nthis is the rest.'],[524,'How can I save a file?','Our guide is ready.'],[528,'Write `“b”`.'],[533,'Enter `"ls"`.'],[542,'Save the file; however, wait.'],[547,'Use TCP/IP and CI/CD.','Open /on/off.'],
 [552,'Open w/index.'],[554,'| A | B |\n|---|---|\n| 1 | 2 |\n| 3 | 4 |'],[566,'Table 2 has the values.'],[579,'If you will.'],[581,'We would like your notes.'],[584,'Set `__init__`.','Use __init__py.'],[586,'- One\n* Two','Use 2 * 3 * 4.','Use **bold**.'],[589,'Use `<u>a</u>`.'],[598,'Save it now.'],[624,'The job starts.'],[639,'Save all the time you can.'],
 [658,'Click **Save**.','The page says "Save".'],[697,'Use the toggle to start.','Turn the toggle on.'],[701,'Add 2 + 3.','Use Shift+Tab.'],[708,'Text on the menu bar is bold.'],[709,'Use sentence case in the page body.'],[711,'Use 64 GB.','Use `64GB`.','Use the A1ms size.'],[712,'Set `$ 10`.'],[716,'Use 10 GB to 20 GB.'],[718,'Use a 4K screen.'],[720,'Open requests/monthly.md.'],
 [723,'The file is created by default.','Sort the list by name.'],[758,'Get the request.','Send a `GET` request.'],[759,'Use `<h1>` once.'],[767,'The app has an error code.'],[785,'## List\n\nRun this:\n\n```\nls\n```'],[828,'See [a](https://example.com/a) and [b](https://example.com/b).'],[836,'See [a](https://example.com/a) and [a](https://example.com/a).'],[840,'See <https://example.com>.'],[845,'Refer to the guide.'],[852,'Write `target="_blank"`.'],[865,'![A page](gif.png)'],
 [11,'Set a recovery time objective (RTO). The RTO is short.','The RTO (recovery time objective) is short.','Use the API and HTML.','Run `RTO`.','## RTO\n\nText.','WARNING ABOUT RTO'],[28,'Use FTP to copy the file.','Use the SSH key.'],[111,'Use the Client-Side app.'],[147,'It was released on Tuesday, April 27.'],[176,'Open the acme.sh script.'],
 [179,'Use 2001:db8::1.','Use ::1 or fe80::1.','The time is 10:30:15.','Use `2607:f8b0::1`.','Use std::vector.'],[263,'Use a load balancer.'],[264,'Use a well-designed app.'],[269,'Use one- or two-hour intervals.','Wait one or two hours.'],[322,'- **Region:** a place\n- **zone** is bold'],[328,'- PDF\n- PNG, and so on'],[364,'Use 15 files and 100-page books.','In 2026 100 files changed.'],
 [370,'Two GB is enough of a five step list.'],[373,'Follow these steps.','Step 3 is next.'],[374,'Read part 2.','Use the Type I error.'],[382,'In 2026 users changed.','Use port 8080 for pages.','The table has 25,000 rows.'],[383,'Use 1,024 MB of memory.','Pick 3,5 or 7.'],[402,'Go to https://example.com now.'],
 [406,'Save the file (PDF, PNG, etc.).','(The app keeps a copy.)','Save (see `a`.) now.'],[433,'Use the `<table>` element.','Run `ls BUCKET`.','Type `<b>bold</b>`.'],[452,'Create virtual machines (VMs).','Give access (IAM) first.'],[506,'Use Google Cloud.','Run `google maps`.'],[508,'- npm runs.','The npm tool runs.','See\nnpm files.'],[512,'Use `GCS`.'],
 [526,'Use the setting which the user has.'],[534,"The users' and admins' files are ready.","Don't use the app's file.","It's the page \"Save 'x' now\"."],[565,'Table 1 shows the states.'],[569,'Use `<td colspan="2">`.'],[609,'The app runs. The app stops. Then the app starts.'],[628,'Set up the app, and sign in.'],[631,'Use a read-only file in the app.','Not only works it with files.'],[668,'Open the menu.'],
 [693,'The checkbox is selected.'],[703,'Press Control+S.','Use C++, please.'],[705,'Press Enter.','Click the Tab button.','Select Return.'],[768,'Use a 5xx code.','Wait 500 seconds.'],[841,'See [the guide](https://example.com/a) (new).'],[848,'Get the [price list (PDF)](https://example.com/a.pdf).','Download the [app](https://example.com/a.dmg).','Send [an email](mailto:a@example.com).'],
 [869,'<img src="a.png" alt="">'],[870,'![A page](backups-page.png)','![A page](https://example.com/1.png)'],[872,'# Backups\n\n![Logo](logo.png)','## Backups\n\nText.\n\n![A page](page.png)']
])for(const text of texts)assert.deepEqual(google(text).findings.filter(f=>f.id==='GDSG-RULE-'+String(n).padStart(4,'0')).map(f=>f.id+' '+f.before),[],text);
// A number later in the sentence doesn't make a spelled-out number correct.
for(const text of ['Add fifteen files of 100 pages.','Add ten files, 12 at most.','Add 100 pages to fifteen files.'])assert(google(text).findings.some(f=>f.id==='GDSG-RULE-0367'),text);
// A wrapped line isn't the start of a sentence, and masked words before a passage aren't either.
assert(!google('Open the file that has the\n12 rows of data.').findings.some(f=>f.id==='GDSG-RULE-0363'));assert(!google('`ls` However the job runs.').findings.some(f=>f.id==='GDSG-RULE-0118'));
// The word list wins when it covers the same words as a topic rule, and a file name isn't read as words.
assert.deepEqual(google('For more information on files, wait.').findings.map(f=>f.id),['GDSG-WORD-0008']);assert.deepEqual(google('Open the config.yaml file.').findings.map(f=>f.id),['GDSG-RULE-0196']);
// Word and text files don't get advice that only fits Markdown.
{const as=format=>run('Open the config.yaml file, and add a *note* to “Backups” now.  \nSave it.',db,{guide:'google',documentInfo:{format,locations:[]}}).findings.map(f=>f.id.slice(-4)+(f.literal?'+':''));
 assert.deepEqual(as('Markdown'),['0196+','0586+','0528+','0039']);assert.deepEqual(as('DOCX'),['0196']);assert.deepEqual(as('TXT'),['0196','0528+'])}
// A rule that can't run for a file type isn't reported as checked.
{const row=(id,format)=>run('Open the file.',db,{guide:'google',documentInfo:{format,locations:[]}}).execution.find(x=>x.id==='GDSG-RULE-'+id);
 for(const id of ['0586','0785'])for(const f of ['DOCX','TXT']){assert.equal(row(id,f).status,'Not applicable');assert.equal(row(id,f).reason,'Different file type')}
 assert.equal(row('0528','DOCX').status,'Not applicable');assert.equal(row('0528','TXT').status,'Passed');assert.equal(row('0586','Markdown').status,'Passed');assert.equal(row('0125','DOCX').status,'Passed')}
// “Click here” is one problem, so the word list finding is enough.
assert.deepEqual(google('For details, [click here](https://example.com).').findings.map(f=>f.id),['GDSG-WORD-0099']);
// Protected names stay out of reach of the topic checks.
assert(run('Use Javascript to start.',db,{guide:'google'}).findings.length===1);assert(run('Use Javascript to start.',db,{guide:'google',protectedTerms:['Javascript']}).findings.length===0);
// Every fix that is offered can be applied, even beside code, bold text, and links.
for(const text of ['- **Region** - The place\n- **Zone** - a part','See `a` — or `b` — now.','## Creating a `job`\n\nText.','## Create a `job` (optional)\n\nText.','Use the `ls`, `cd` and `rm` commands','The steps are in the **Save** menu!  Open **OK**.','Refer to the [guide](https://example.com/a).','The app has these parts:\n\n- `a` - one\n- `b` - two','Open the “`a`” file and the ‘b’ file.']){
 const report=google(text);for(const f of report.findings.filter(f=>f.literal)){const at=findingRange(text,f);assert.doesNotThrow(()=>planChange(text,at.start,at.end,literalSuggestion(f),report),text+' | '+f.id)}
}
// Separation: a Google pass has only Google rules, and a review without Google has none.
const mixed='In order to use AWS EC2, select Save. E-mail the admin.',g=google(mixed);
assert(g.findings.length&&g.findings.every(f=>f.id.startsWith('GDSG-')&&f.authority==='Google'&&f.origin==='Pattern'));assert.equal(g.profile,'Google');assert.equal(g.execution.length,rules.length);assert.deepEqual(g.inactive,[]);
for(const team of [true,false]){const r=run(mixed,db,{team,organizationProfile:defaults(db)});assert.equal(r.execution.length,246);assert(![...r.findings.map(f=>f.id),...r.checks,...r.inactive].some(id=>id.startsWith('GDSG-')))}
const withTeam=run(mixed,db,{guides:['Google'],organizationProfile:defaults(db)});assert.equal(withTeam.organizationProfile.applied,true);assert.equal(withTeam.profile,'Google + Team');assert(withTeam.findings.some(f=>f.id==='ORG-007'));assert(![...withTeam.findings.map(f=>f.id),...withTeam.checks].some(id=>id.startsWith('MSWSG-')));
// Context checks and AI requests cite other guides, so a Google review leaves them out and says so.
assert.equal(require('./editorial').scan(google(mixed),db,mixed).editorialReview,undefined);assert.throws(()=>require('./context').contextPacket(google(mixed),db,0,null,mixed),/only when Microsoft is one of your style guides/);
// Related rules point to real rules, in both kinds of relation.
const related=rules.flatMap(r=>r.related);assert(related.every(x=>db.rules[x.id]&&['agrees','differs'].includes(x.relation)));assert(related.some(x=>x.relation==='differs'));
// Speed: a long document stays quick.
{const text=Array.from({length:3000},(_,i)=>'Line '+i+' describes how to open the settings page and save the file.').join('\n'),t=process.hrtime.bigint();google(text);const ms=Number(process.hrtime.bigint()-t)/1e6;assert(ms<4000,'3,000 lines took '+ms+' ms');console.log('Google rules: '+rules.length+' rules, '+rules.reduce((n,r)=>n+r.checks.length,0)+' patterns, and their exceptions passed. 3,000 lines in '+Math.round(ms)+' ms')}
