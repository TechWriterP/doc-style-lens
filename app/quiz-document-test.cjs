'use strict';
// Learn from my document: questions made from real findings, and the findings that make none.
const assert=require('node:assert/strict'),db=require('./inventory.json'),profiles=require('./profiles'),{literalSuggestion}=require('./changes'),Quiz=require('./quiz-document');
const quick=f=>{const after=literalSuggestion(f);return after===f.before?null:after};
const review=(text,guides=['Microsoft','Google'])=>profiles.run(text,db,{guides,audience:'technical',documentType:'user',team:true}).findings;
const list=(text,guides,options)=>Quiz.candidates(review(text,guides),{quick,...options}),ids=x=>x.map(c=>c.f.id);
const only=(c,kind)=>Quiz.questions([{...c,kinds:[kind]}])[0];
let checks=0;const same=(a,b,m)=>{assert.deepEqual(a,b,m);checks++},ok=(v,m)=>{assert(v,m);checks++};

// Positive: an exact fix gives a wording question and a find question. Markdown markers don't appear.
{const [c]=list('1. Open the page.\n2. Select the **Encrypt** check box.',['Google']);same(c.kinds,['find','wording']);
 same(only(c,'wording').a,['Select the Encrypt [[checkbox]].','Select the Encrypt [[check box]].']);
 same(only(c,'find').parts,['Select','the','Encrypt','*check','*box.']);ok(only(c,'find').why.startsWith('Write **checkbox** instead of **check box**.'))}
// Advice without an exact fix offers the advice of other rules. Headings have no single part to find.
const mixed='# Set Up Your Backups\n\nThe name will appear in reports.\n\nFor details, [click here](https://example.com/a).\n\nPlease select a region.';
{const all=list(mixed,['Google']),c=all.find(x=>x.f.line===1);same(c.kinds,['advice']);const q=only(c,'advice');same(q.sample,'[[Set Up Your Backups]]');same(q.a.length,3);same(new Set(q.a).size,3);ok(/sentence case/.test(q.a[0]));
 const link=all.find(x=>x.f.before==='click here');same(only(link,'find').parts,['For','details,','*click','*here.'])}
// Both guides report this heading and “will”. Each problem is asked once, and wrong answers never repeat the same advice.
{const all=list(mixed);same(all.filter(x=>x.f.line===1).length,1);same(all.filter(x=>x.f.line===3).length,1);
 for(const c of all)for(const w of c.wrong)ok(!(/tense/.test(w)&&/tense/.test(c.f.change))&&!(/sentence case/.test(w)&&/sentence case/.test(c.f.change)),w)}
// Exception: two problems in one sentence. Neither is a find question, because both answers would be correct.
{const c=list('Open the web site. Do not close the page e.g. while files are copied.');same(c.filter(x=>x.find).map(x=>x.f.before),['web site']);same(c.length,3)}
// A finding about the whole step doesn't hide the one inside it, and then any word would be correct, so there's no find question.
{const c=list('1. Select the **Encrypt** check box.',['Google']);same(c.map(x=>[x.f.before,x.kinds]),[['check box',['wording']]])}
// A team finding in the sentence counts as a second problem, but is never a question.
{const findings=review('Select **Save**, and then open the web site.');ok(findings.some(f=>f.authority==='Team'));const c=Quiz.candidates(findings,{quick});same(ids(c),['MSWSG-WORD-0142']);same(c[0].kinds,['wording'])}
// Negative: clean text, ignored findings, context checks, AI suggestions, tables, HTML, punctuation, spaces, and findings that are out of date.
same(list('Backups run every night.'),[]);same(list(mixed,undefined,{usable:()=>false}),[]);
for(const change of [{origin:'AI suggestion'},{origin:'Context pattern'},{authority:'Team'},{authority:'OpenAPI'},{context:'Another line.'},{before:''}])same(Quiz.candidates([{...review('Open the web site.')[0],...change}],{quick}),[],JSON.stringify(change));
for(const text of ['| Name | Site |\n| --- | --- |\n| A | web site |','Open the <b>web site</b>.'])same(list(text),[],text);
ok(review('Open the page.  Close it.').length);same(list('Open the page.  Close it.'),[]);
// Text from the document can't mark an answer: an asterisk, brackets, or backticks would otherwise be read as quiz markers.
for(const text of ['Open the *new* web site.','Open [[the]] web site.','Open `a*b` on the web site.','Open the web site *now*.','Open * the web site.'])for(const c of list(text,['Microsoft']))for(const kind of c.kinds){
 const q=only(c,kind),shown=JSON.stringify(q.a||q.parts.map(p=>p.replace(/^\*(?=web|site)/,'')));ok(!/\*\*|`/.test(shown)&&!shown.includes('"*'),text+shown);if(q.a)for(const a of q.a)same(a.match(/\[\[|\]\]/g).length,2,a)}
// One question for each rule, up to ten, in the order of the document, and the count on the card is right.
{const c=list('Open the web site.\n\nClose the web site.\n\n'+mixed);const q=Quiz.questions(c);same(q.length,Quiz.count(c));same(new Set(q.map(x=>x.rule)).size,q.length);same(q.map(x=>x.finding.line),q.map(x=>x.finding.line).sort((a,b)=>a-b));
 same(Quiz.count(Array.from({length:30},(_,i)=>({f:{id:'x'+i}}))),10)}

// Every Microsoft and Google rule with a flagged example: each question has one correct answer and shows no markers.
let rules=0,made=0;
for(const r of Object.values(db.rules)){
 if(!/^(MSWSG|GDSG)-/.test(r.id)||!r.tests?.flag)continue;
 const guide=r.id.startsWith('GDSG')?'Google':'Microsoft',findings=review(r.tests.flag+'\n\n'+mixed,[guide]);if(!findings.some(f=>f.id===r.id))continue;rules++;
 const own=Quiz.candidates(findings,{quick}).filter(c=>c.f.id===r.id);if(own.length)made++;
 for(const c of own.slice(0,1))for(const kind of c.kinds){
  const q=only(c,kind),text=[q.q,...(q.a||[]),q.sample,q.why,q.show].join(' ¦ ');
  ok(!/undefined|\bnull\b|“Use “|””/.test(text),r.id+text);
  if(kind==='find')ok(q.parts.some(p=>p.startsWith('*'))&&q.parts.some(p=>!p.startsWith('*')),r.id);
  else{same(new Set(q.a).size,kind==='wording'?2:3,r.id);ok(q.a.every(a=>a.trim()),r.id)}
 }
}
ok(rules>800&&made/rules>.94,made+' of '+rules+' rules');
// A long document stays fast.
{const findings=review(Array.from({length:3000},(_,i)=>'The name '+i+' will appear on the web site.').join('\n')),t=Date.now();Quiz.candidates(findings,{quick});ok(Date.now()-t<3000,'3,000 lines took '+(Date.now()-t)+' ms');console.log(findings.length+' findings in '+(Date.now()-t)+' ms')}
console.log('Questions from a document passed: '+checks+' checks; '+made+' of '+rules+' rules can make a question.');
