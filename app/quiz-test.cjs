'use strict';
// Quiz questions: the shape of every question, and agreement with the app's own checks. A correct answer never gets a
// finding from the rule that the question cites, and a mistake that the app can detect gets one.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {QUIZ_TOPICS,QUIZ_QUESTIONS}=require('./quiz'),db=JSON.parse(fs.readFileSync(__dirname+'/inventory.json','utf8'));
const O=require('./openapi'),C=require('./openapi-check'),{run:review}=require('./profiles');
const PREFIX={msft:/^MSWSG-/,google:/^GDSG-/,openapi:/^OAS-/,general:/^STR-/};let checks=0;

// ---------- Every question is complete ----------
const LEVELS=['beginner','advanced'];
assert.deepEqual(QUIZ_TOPICS.map(t=>[t.id,...LEVELS.map(l=>QUIZ_QUESTIONS.filter(q=>q.t===t.id&&q.level===l).length)]),[['general',30,30],['msft',30,30],['google',30,30],['openapi',30,30]]);
assert.equal(new Set(QUIZ_QUESTIONS.map(q=>q.id)).size,240,'IDs are unique');assert.equal(new Set(QUIZ_QUESTIONS.map(q=>q.q+(q.sample||'')+(q.parts||q.a))).size,240,'questions are different');
for(const q of QUIZ_QUESTIONS){checks++;
 assert(q.q&&q.why&&/[.!?”]$/.test(q.why),q.id+' has a question and a reason');
 if(q.kind==='find'){assert(q.parts.length>=3&&q.parts.filter(p=>p.startsWith('*')).length===1,q.id+' has one correct part');assert.equal(q.a,undefined)}
 else{assert(q.a.length>=2&&q.a.length<=3&&new Set(q.a).size===q.a.length,q.id+' has different answers');if(q.kind==='judge')assert.deepEqual([...q.a].sort(),['It needs a fix','It’s fine as it is'],q.id)}
 assert(['choose','find','judge','repair'].includes(q.kind),q.id);
 // Team conventions differ by organization, so no question uses one. General practices need no rule.
 if(q.rule){assert(db.rules[q.rule],q.id+' cites a missing rule '+q.rule);assert.match(q.rule,PREFIX[q.t],q.id)}else assert.equal(q.t,'general',q.id+' cites a rule');
 assert.equal(!!q.version,q.t==='openapi',q.id+' names the version of an API file');
}
// The correct answer doesn't stand out: it's the longest one in fewer than half of the questions of each topic and level.
for(const t of QUIZ_TOPICS)for(const l of LEVELS){const list=QUIZ_QUESTIONS.filter(q=>q.t===t.id&&q.level===l&&q.kind==='choose');assert(list.filter(q=>q.a.slice(1).every(a=>a.length<q.a[0].length)).length<list.length/2,t.id+' '+l)}

// ---------- Agreement with the style guide checks ----------
const plain=s=>s.replace(/\[\[(.+?)\]\]/g,'[$1](https://example.com/a)');
// These mistakes depend on meaning, on the reader, or on a whole list, table, or procedure, so one line isn't enough to see them.
const UNSEEN=['m2','m9','m12','m13','m14','m16','m17','m18','m19','m30','m44','m47','m48','m50','m54','m60','d14','d28'];
// The app flags this correct answer, although the exception of the rule allows it. Remove the entry when the check is fixed.
const KNOWN={d31:['GDSG-RULE-0367']};
for(const q of QUIZ_QUESTIONS.filter(q=>q.t==='msft'||q.t==='google')){
 const heading=/heading/i.test(q.q),own=PREFIX[q.t];
 const found=t=>review(heading?'## '+plain(t)+'\n\nText.':plain(t),db,{guide:q.t==='msft'?'microsoft':'google'}).findings.flatMap(f=>[f,...(f.also||[])]).map(f=>f.id).filter(id=>own.test(id));
 const wrong=q.kind==='choose'?q.a.slice(1):q.kind==='find'?[q.parts.map(p=>p.replace('*','')).join(' ')]:q.sample&&q.a[0]==='It needs a fix'?[q.sample]:[];
 const right=q.kind==='choose'?q.a[0]:q.kind==='judge'&&q.a[0]!=='It needs a fix'?q.sample:'';
 if(right){checks++;assert.deepEqual(found(right),KNOWN[q.id]||[],q.id+': the correct answer has a finding')}
 if(!wrong.length)continue;
 checks++;assert.equal(wrong.some(t=>found(t).includes(q.rule)),!UNSEEN.includes(q.id),q.id+': '+q.rule+' and the incorrect answers');
}

// ---------- Agreement with the checks of API files ----------
// Each example is placed in a complete file of its version.
const ind=(t,n)=>t.replace(/^(?=.)/gm,' '.repeat(n)),okay="responses:\n  '200':\n    description: Done.\n";
const HEAD=v=>'openapi: '+v+'.0\n',INFO='info:\n  title: T\n  version: "1"\n',OP=t=>'paths:\n  /a:\n    post:\n'+ind(t,6)+'\n';
function file(q,t){
 const v=HEAD(q.version),key=/^\s*(?:- )?([\w'/{}$]+)/.exec(t)[1];
 if(key==='info')return v+t+'\npaths: {}\n';
 if(key==='paths')return v+INFO+t+'\n';
 if(key[0]==='/')return v+INFO+'paths:\n'+ind(t,2)+'\n'+ind(okay,6);
 if(key==='components'||key==='servers')return v+INFO+'paths: {}\n'+t+'\n';
 if(key==='securitySchemes')return v+INFO+'paths: {}\ncomponents:\n'+ind(t,2)+'\n';
 if(key==='Tags')return v+INFO+'paths: {}\ncomponents:\n  schemas:\n'+ind(t,4)+'\n';
 if(key==='schema')return v+INFO+OP('requestBody:\n  content:\n    application/json:\n'+ind(t,6)+'\n'+okay);
 if(key==='delete')return v+INFO+'paths:\n  /a:\n'+ind(t,4)+'\n'+ind(okay,6);
 if(key==='responses')return v+INFO+OP(t);
 const path=/in: path/.test(t),refs=/parameters\/Limit/.test(t);
 return (v+INFO+OP(t+'\n'+okay)).replace('/a:',path?'/a/{orderId}:':'/a:')+(refs?"components:\n  parameters:\n    Limit: {name: limit, in: query, schema: {type: integer}}\n":'');
}
// Checks of the specification, and the check for a missing response description, which is with the checks for missing text.
const scan=t=>{const d=O.open(t),out=[];C.run(d,O.walk,n=>out.push('OAS-RULE-'+String(n).padStart(4,'0')),()=>{});
 return [...out,...review(t,db,{guides:['OpenAPI'],documentInfo:{format:'OpenAPI'}}).findings.map(f=>f.id).filter(id=>id==='OAS-RULE-0006')]};
for(const q of QUIZ_QUESTIONS.filter(q=>q.code)){checks++;
 const text=q.kind==='find'?q.parts.map(p=>p.replace('*','')).join('\n'):q.sample,found=scan(file(q,text));
 if(q.kind==='judge'&&q.a[0]!=='It needs a fix'){assert.deepEqual(found,[],q.id);continue}
 // The example has the mistake of its rule and no other one. A misspelled title is also a missing title.
 assert.deepEqual([...new Set(found)],q.id==='o4'?['OAS-RULE-0017','OAS-RULE-0018']:[q.rule],q.id);
 if(q.kind!=='repair')continue;
 // The correct line makes the file valid. Every other line, in the same place, leaves the problem.
 const add=(a,n)=>{try{return scan(file(q,q.sample+'\n'+' '.repeat(n)+a))}catch{return null}},indent=[2,4,6,8].find(n=>add(q.a[0],n)?.length===0);
 assert(indent,q.id+': the correct line solves the problem');for(const a of q.a.slice(1))assert(add(a,indent).includes(q.rule),q.id+': '+a);
}
console.log('Quiz questions passed '+checks+' checks: 240 questions in 4 topics and 2 levels, compared with the style guide and OpenAPI checks.');
