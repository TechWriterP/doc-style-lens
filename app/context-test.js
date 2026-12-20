const db=require('./inventory'),review=require('./engine'),{contextPacket,mergeContext}=require('./context'),assert=require('node:assert/strict'),local=require('./local-ai');
const text='The AWS MGN Migration feature provides the ability to migrate.\n\n## AWS MGN migration in Concierto migrate\n\nUse `AWS EC2` for testing.\n\n~~~\npassword=secret\n~~~';
const item={line:1,id:'MSWSG-RULE-0008',before:'provides the ability to',change:'lets you',why:'Use a shorter phrase.'};
const r=review(text,db),p=contextPacket(r,db);
assert.equal(r.findings.length,2);
assert.equal(r.findings[0].change.startsWith('Verify'),true);
assert.equal(r.findings[1].change,'Concierto Migrate');
assert(!JSON.stringify(p).includes('password=secret'));assert(!JSON.stringify(p).includes('AWS EC2'));
const merge=(...items)=>mergeContext(r,db,p,{findings:items},text)
assert.equal(merge(item).accepted,1);
assert.equal(merge(item,{...item,line:9},{...item,before:'invented'},{...item,id:'ORG-099'},{...item,before:'AWS EC2',line:5}).rejected.length,5);
assert.equal(review('Use AWS EC2.',db,{protectedTerms:['AWS EC2']}).findings.length,0);
assert.equal(review('Use AWS MGN.',db).findings.length,1);
assert.equal(review('Choose **West** from the list.',db).findings.length,0);
assert.equal(review('Sorry, please restart the app.',db).findings.length,0);
assert.equal(review('Formerly AWS MGN. Use AWS MGN.',db).findings.length,1);
assert.equal(review('In real-time systems, use a timeout.',db).findings.length,0);
assert.equal(review('Open the backup folder.',db).findings.length,0);
assert.equal(review('The Save operation starts now.',db).findings.length,0);
assert.equal(review('Select the text to copy it.',db).findings.length,0);
assert(!Object.keys(contextPacket(review(text,db,{team:false}),db).rules).some(x=>x.startsWith('ORG')));
const fake=async url=>{assert(url.startsWith('http://127.0.0.1:11434/'));return {ok:true,json:async()=>url.endsWith('tags')?{models:[{name:'mistral:latest',size:3000}]}:{message:{content:JSON.stringify({findings:[item]})}}}};
(async()=>{const out=await local(text,'mistral:latest',fake);assert.equal(out.contextReview[0].accepted,1);await assert.rejects(local(text,'external:cloud',fake));console.log('Context validation and simulated local model passed')})()
