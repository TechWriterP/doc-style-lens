'use strict';
// Google review type: every word list check, its limits, and its separation from the other review types.
const assert=require('node:assert/strict'),db=require('./inventory.json'),{run,defaults}=require('./profiles'),{findingRange,planChange,applyChange,literalSuggestion}=require('./changes');
const google=text=>run(text,db,{guide:'google'}),rules=Object.values(db.rules).filter(r=>r.id.startsWith('GDSG-'));
const wrong=[];
for(const r of rules){
 // Positive: each pattern finds its own example, and a fix leaves nothing for the same rule to flag.
 for(const c of r.checks){
  const hits=google(c.example).findings.filter(f=>f.id===r.id);
  if(!hits.length){wrong.push([r.id,'not flagged',c.example]);continue}
  const hit=hits.find(f=>c.advice?f.change===c.advice:f.literal);
  if(!hit){wrong.push([r.id,'other pattern used',c.example]);continue}
  if(!c.advice){const report=google(c.example),f=report.findings.find(x=>x.id===r.id&&x.literal),at=findingRange(c.example,f),fixed=applyChange(c.example,planChange(c.example,at.start,at.end,literalSuggestion(f),report));
   if(process.argv.includes('--show'))console.log(r.id,fixed);
   if(google(fixed).findings.some(x=>x.id===r.id))wrong.push([r.id,'still flagged',fixed])}
  // Exception: the same words in a code block aren’t reviewed.
  if(google('~~~\n'+c.example+'\n~~~').findings.length)wrong.push([r.id,'code flagged',c.example]);
 }
 // Negative: the recommended wording isn’t flagged by the rule.
 if(google(r.tests.accept).findings.some(f=>f.id===r.id))wrong.push([r.id,'accept flagged',r.tests.accept]);
 if(!r.reference.startsWith('https://developers.google.com/style/word-list#')||r.authority!=='Google'||!r.guidance)wrong.push([r.id,'record']);
}
if(wrong.length){console.log(wrong.map(x=>x.join(' | ')).join('\n'));process.exit(1)}
const ids=text=>google(text).findings.map(f=>f.id.slice(-4)),fix=text=>google(text).findings.filter(f=>f.literal).reduceRight((s,f)=>{const at=findingRange(text,f);return s.slice(0,at.start)+f.change+s.slice(at.end)},text);
// Articles, capitals, and shortcuts follow the changed word.
assert.equal(fix('Enter an account name.'),'Enter a username.');assert.equal(fix('Open an omnibox.'),'Open an address bar.');
assert.equal(fix('Filesystem limits apply.'),'File system limits apply.');assert.equal(fix('## Filesystem'),'## File system');assert.equal(fix('Plan for Black Friday.'),'Plan for peak scale event.');
assert.equal(fix('Press Ctrl+Shift+c.'),'Press Control+Shift+c.');assert.equal(fix('A mobile application runs.'),'A mobile app runs.');assert.equal(fix('Use an e-commerce site.'),'Use an ecommerce site.');
// Exceptions: literal text, official names, other meanings, and correct forms.
for(const text of ['Run `kill 12`.','Click **Text box**.','See [docs](https://example.com/file-name).','The apology: we’re sorry, please try again.','Read the logs in the file.','Use the log in the folder.','Reply as soon as you can.','Use single sign-on.','Use a just-in-time token.','Use OAuth 2.0.','Use 10 GBps.','Internet access is on.','Use IKE (Internet Key Exchange).','Use NoSQL and SHA-1.','The status bar is empty.','The job starts at 9 AM.','North America is a region.','Read the Google Cloud project ID.','Use the Google Cloud CLI.'])
 assert.deepEqual(google(text).findings.map(f=>f.id+' '+f.before),[],text);
assert.deepEqual(google('Open the tool for the Acme Repo.').findings.length,1);assert.equal(run('Open the tool for the Acme Repo.',db,{guides:['Google'],team:false,protectedTerms:['Acme Repo']}).findings.length,0);
// Separation: a Google pass has only Google rules, and a review without Google has none.
const mixed='In order to use AWS EC2, select Save. E-mail the admin.',g=google(mixed);
assert(g.findings.length&&g.findings.every(f=>f.id.startsWith('GDSG-')&&f.authority==='Google'&&f.origin==='Pattern'));assert.equal(g.profile,'Google');assert.equal(g.execution.length,rules.length);assert.deepEqual(g.inactive,[]);
for(const team of [true,false]){const r=run(mixed,db,{team,organizationProfile:defaults(db)});assert.equal(r.execution.length,245);assert(![...r.findings.map(f=>f.id),...r.checks,...r.inactive].some(id=>id.startsWith('GDSG-')))}
const withTeam=run(mixed,db,{guides:['Google'],organizationProfile:defaults(db)});assert.equal(withTeam.organizationProfile.applied,true);assert.equal(withTeam.profile,'Google + Team');assert(withTeam.findings.some(f=>f.id==='ORG-007'));assert(![...withTeam.findings.map(f=>f.id),...withTeam.checks].some(id=>id.startsWith('MSWSG-')));
// Context checks and AI requests cite other guides, so a Google review leaves them out and says so.
assert.equal(require('./editorial').scan(google(mixed),db,mixed).editorialReview,undefined);assert.throws(()=>require('./context').contextPacket(google(mixed),db,0,null,mixed),/only when Microsoft is one of your style guides/);
// Related rules point to real rules, in both kinds of relation.
const related=rules.flatMap(r=>r.related);assert(related.every(x=>db.rules[x.id]&&['agrees','differs'].includes(x.relation)));assert(related.some(x=>x.relation==='differs'));
// Speed: a long document stays quick.
{const text=Array.from({length:3000},(_,i)=>'Line '+i+' describes how to open the settings page and save the file.').join('\n'),t=process.hrtime.bigint();google(text);const ms=Number(process.hrtime.bigint()-t)/1e6;assert(ms<4000,'3,000 lines took '+ms+' ms');console.log('Google word list: '+rules.length+' rules, '+rules.reduce((n,r)=>n+r.checks.length,0)+' patterns, and their exceptions passed. 3,000 lines in '+Math.round(ms)+' ms')}
