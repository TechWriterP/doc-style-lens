'use strict';
// Coverage limits in the rule library: every rule states what its check can miss, and every listed problem really isn't flagged.
const assert=require('node:assert/strict'),db=require('./inventory.json'),review=require('./engine'),{RULE_LIMITS,RULE_LIMIT_WORD,RULE_LIMIT_GOOGLE,RULE_LIMIT_OTHER,ruleLimit}=require('./rule-limits');
const microsoftOnly=new Set(['MSWSG-RULE-0007','MSWSG-WORD-0002']),generalAudience=new Set(['MSWSG-WORD-0006','MSWSG-WORD-0096','MSWSG-WORD-0101']);
const options=id=>({team:!microsoftOnly.has(id),audience:generalAudience.has(id)?'general':'technical',...(id==='ORG-011'?{productTerms:[{name:'Contoso Backup',avoid:[]}]}:{})});
const problems=[];let checks=0;
const check=(ok,message)=>{checks++;if(!ok)problems.push(message)};

// Positive: every formatting, grammar, and team rule has its own limit. Word list rules have their own or the general one.
for(const id of Object.keys(db.rules)){
 const {text}=ruleLimit(id);
 check(text.length>20&&/[.”]$/.test(text),id+' has no limit');
 if(!/^(?:MSWSG|GDSG)-WORD-/.test(id))check(Object.hasOwn(RULE_LIMITS,id),id+' needs its own limit');
}
// Every entry belongs to a rule, so a removed or renamed rule can't leave text behind.
for(const id of Object.keys(RULE_LIMITS))check(!!db.rules[id],id+' is not a rule');
// Negative: the check doesn't flag the problems listed as missed. If this fails, the check improved: update the limit.
for(const [id,[,...misses]] of Object.entries(RULE_LIMITS))for(const miss of misses){
 const report=review(miss,db,id.startsWith('GDSG-')?{guide:'google'}:options(id));
 check(report.checks.includes(id),id+' did not run for: '+miss);
 check(!report.findings.some(f=>f.id===id),id+' now flags: '+miss);
}
// The stated conditions match the checks: each pair is flagged, or not flagged, as the limit says.
for(const [id,flagged,text,change={}] of [
 ['MSWSG-RULE-0005',true,'## Working With The Console'],['MSWSG-RULE-0005',true,'## Create Backup Jobs'],['MSWSG-RULE-0005',true,'## Project Settings'],
 ['MSWSG-WORD-0004',true,'Please archive the file.'],['MSWSG-WORD-0004',true,'Can you please archive the file?'],['MSWSG-WORD-0004',true,'Archive the file, please.'],
 ['MSWSG-RULE-0007',true,'Click Save.'],['MSWSG-RULE-0007',false,'Click Save.',{team:true}],
 ['MSWSG-WORD-0001',true,'Click Next on any device.'],['MSWSG-WORD-0001',false,'Click Next on any device.',{team:false}],
 ['MSWSG-WORD-0002',true,'Choose Save to activate the button.'],['MSWSG-WORD-0002',false,'Choose Save to activate the button.',{team:true}],
 ['MSWSG-WORD-0006',true,'Enter the URL.'],['MSWSG-WORD-0006',false,'Enter the URL.',{audience:'technical'}],['MSWSG-WORD-0006',false,'Enter the URLs.'],
 ['MSWSG-RULE-0020',true,'- a\n- b\n- c\n- d\n- e\n- f\n- g\n- h'],['MSWSG-RULE-0020',false,'- a\n- b\n- c\n- d\n- e\n- f\n- g'],['MSWSG-RULE-0020',false,'- a\n- b\n- c\n- d\n\n- e\n- f\n- g\n- h']
])check(review(text,db,{...options(id),...change}).findings.some(f=>f.id===id)===flagged,id+(flagged?' should flag: ':' should not flag: ')+text);
// Exception: a rule without an entry, such as one from a later guide, gets a general statement. Inherited names aren't entries.
check(ruleLimit('MSWSG-WORD-0142').text===RULE_LIMIT_WORD,'word list default');check(ruleLimit('GDSG-WORD-0098').text===RULE_LIMIT_GOOGLE,'Google word list default');check(ruleLimit('GDSG-TEST-0001').text===RULE_LIMIT_OTHER,'other default');check(ruleLimit('constructor').text===RULE_LIMIT_OTHER,'inherited name');
assert.deepEqual(problems,[]);
console.log('Rule coverage limits: '+checks+' checks passed');
