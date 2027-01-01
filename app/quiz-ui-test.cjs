'use strict';
// Quiz view: topics, the four kinds of questions, results, practice of missed questions, and progress on this device.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),KEY='docstylelens.quiz',SETTINGS='docstylelens.settings';
const memoryStore=(data=new Map())=>({data,getItem:k=>data.has(k)?data.get(k):null,setItem(k,v){data.set(k,String(v))},removeItem(k){data.delete(k)}});
const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
function load(store){
 const elements={},listeners={},asked=[];
 const document={documentElement:{dataset:{}},getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,setAttribute(){},focus(){this.focused=true},setSelectionRange(){}}:null,createElement:()=>({click(){}})};
 const box={document,confirm:m=>{asked.push(m);return box.answer},answer:true,console,setTimeout,clearTimeout,TextEncoder,TextDecoder,URL,Blob,structuredClone,queueMicrotask,atob,btoa,location:{protocol:'file:',hash:''},navigator:{},addEventListener:(n,f)=>(listeners[n]??=[]).push(f)};
 Object.defineProperty(box,'localStorage',{get(){if(!store)throw Error('SecurityError');return store}});
 const ctx=vm.createContext(box);vm.runInContext(html.split('<script>')[1].split('</script>')[0],ctx);
 return {box,asked,listeners,e:new Proxy({},{get:(_,k)=>document.getElementById(k)}),run:c=>{const v=vm.runInContext(c,ctx);return v&&typeof v==='object'?JSON.parse(JSON.stringify(v)):v}};
}
const click=(p,dataset)=>p.e.viewQuiz.onclick({target:{dataset}}),submit=p=>p.e.quizForm.onsubmit({preventDefault(){}});
// Chooses the correct or an incorrect answer in the same way as the page does, and checks it.
function answer(p,ok){
 const i=p.run('(()=>{const x=quizRun.list[quizRun.i];return x.choices.findIndex((c,i)=>quizCorrect(x,i)==='+ok+')})()'),q=p.run('quizRun.list[quizRun.i].q');
 if(q.kind==='find')click(p,{quizpart:String(i)});else p.e.quizBody.onchange({target:{name:'quizChoice',value:String(i)}});
 submit(p);return q;
}

const store=memoryStore();
{const p=load(store),{e,run}=p;
 // Before the first answer: four topics in three groups, nothing to practice or reset, and nothing stored.
 run("showRoute('quiz')");assert.equal(e.viewQuiz.hidden,false);assert.equal(run('document.title'),'Check your knowledge · Doc Style Lens');
 assert.deepEqual([...e.quizTopics.innerHTML.matchAll(/<h2>([^<]+)/g)].map(m=>m[1]),['General practices','Style guides','OpenAPI specs']);
 assert.deepEqual([...e.quizTopics.innerHTML.matchAll(/data-quiz=(\w+)/g)].map(m=>m[1]),['general','msft','google','openapi']);
 assert.equal((e.quizTopics.innerHTML.match(/Not started<\/span><b>0 of 30/g)||[]).length,4);assert(!/ORG-|Team/.test(e.quizTopics.innerHTML));
 assert.equal(e.quizMistakes.disabled,true);assert.equal(e.quizReset.hidden,true);assert.match(e.quizKept.textContent,/^Your progress is kept only in this browser\.$/);assert.equal(store.data.has(KEY),false);
 // Negative: no answer, no check. Unknown topics and an empty list start nothing.
 for(const x of ['nope','constructor','mistakes'])assert.equal(run("quizStart('"+x+"')"),false,x);
 click(p,{quiz:'msft'});assert.equal(e.quizHome.hidden,true);assert.equal(e.quizQuestion.hidden,false);assert.equal(e.quizPrompt.focused,true);
 assert.equal(e.quizCount.textContent,'Question 1 of 10');assert.equal(e.quizNext.disabled,true);submit(p);assert.equal(run('quizRun.done'),false);
 // One incorrect answer: the page marks both answers in words, gives the reason, and links to the rule and the guide.
 const first=answer(p,false);assert.match(e.quizBody.innerHTML,/✗ Your answer/);assert.match(e.quizBody.innerHTML,/✓ Correct answer/);
 assert.match(e.quizFeedback.innerHTML,/Not quite/);assert(e.quizFeedback.innerHTML.includes('data-quizrule="'+first.rule+'"'));assert.match(e.quizFeedback.innerHTML,/href="https:\/\/learn\.microsoft\.com[^"]+">Published guidance/);
 // An answer can't change after the check.
 const pick=run('quizRun.pick');run('quizChoose(0);quizChoose(1)');assert.equal(run('quizRun.pick'),pick);
 assert.equal(e.quizNext.textContent,'Next question');
 // Leaving the view and coming back keeps the open question.
 run("showRoute('review');showRoute('quiz')");assert.equal(e.quizQuestion.hidden,false);assert.equal(run('quizRun.i'),0);submit(p);
 for(let i=1;i<10;i++){answer(p,true);assert.match(e.quizFeedback.innerHTML,/>Correct</);assert(!/✗/.test(e.quizBody.innerHTML));assert.equal(e.quizNext.textContent,i<9?'Next question':'See results');submit(p)}
 assert.equal(e.quizResults.hidden,false);assert.match(e.quizResultBody.innerHTML,/9 of 10/);assert.match(e.quizResultBody.innerHTML,/What to study next/);assert.equal((e.quizResultBody.innerHTML.match(/>Missed</g)||[]).length,1);
 // Only question IDs are stored, apart from the settings.
 const v=JSON.parse(store.data.get(KEY));assert.deepEqual(Object.keys(v).sort(),['level','missed','right','version']);assert.deepEqual([v.right.length,v.missed],[9,[first.id]]);assert(!String(store.data.get(SETTINGS)).includes(first.id+'"'));
 // Practice: the question leaves the list after a correct answer, and the topic counts it.
 click(p,{quiz:'mistakes'});assert.equal(e.quizCount.textContent,'Question 1 of 1');assert.equal(answer(p,true).id,first.id);submit(p);assert.match(e.quizResultBody.innerHTML,/You answered every question correctly/);assert(!/data-quiz=mistakes/.test(e.quizResultBody.innerHTML));
 click(p,{quizhome:''});assert.equal(e.quizHome.hidden,false);assert.equal(e.quizMistakes.disabled,true);assert.match(e.quizTopics.innerHTML,/Answered correctly<\/span><b>10 of 30/);
 // New questions come first, so three quick checks cover a topic.
 for(let n=0;n<2;n++){click(p,{quiz:'msft'});for(let i=0;i<10;i++){answer(p,true);submit(p)}}
 run('quizHome()');assert.match(e.quizTopics.innerHTML,/<b>30 of 30/);
 // The rule link opens the rule in Rules.
 click(p,{quiz:'openapi'});const q=answer(p,true);click(p,{quizrule:q.rule});assert.equal(run('libSelected'),q.rule);
 // Ending a check early keeps the answers.
 click(p,{quizhome:''});assert.equal(run('quizRun'),null);assert.match(e.quizTopics.innerHTML,/<b>1 of 30/)}

// Every question can be answered both ways, and no answer is marked before it's checked.
{const p=load(memoryStore()),{e,run}=p;
 for(const id of run('QUIZ_QUESTIONS.map(q=>q.id)'))for(const ok of [false,true]){
  run("quizRun={what:'general',i:0,pick:-1,done:false,results:[],list:[{q:quizById.get('"+id+"'),choices:(q=>q.parts||q.a)(quizById.get('"+id+"'))}]};quizAsk()");
  assert(!/is-right|is-wrong|✓|✗|\*/.test(e.quizBody.innerHTML.replace(/<b>|<\/b>/g,'')),id+' gives nothing away');answer(p,ok);
  assert.equal((e.quizBody.innerHTML.match(/is-right/g)||[]).length,1,id);assert.equal((e.quizBody.innerHTML.match(/is-wrong/g)||[]).length,ok?0:1,id);assert(!/undefined|\[\[|\*\*/.test(e.quizBody.innerHTML+e.quizFeedback.innerHTML+e.quizPrompt.innerHTML),id);
 }}

// Reload: progress returns. Reset asks first, and then removes it.
{const p=load(store),{e,run}=p;assert.match(e.quizTopics.innerHTML,/<b>30 of 30/);assert.equal(e.quizReset.hidden,false);
 p.box.answer=false;e.quizReset.onclick();assert.equal(run('quizRight.size'),31);p.box.answer=true;e.quizReset.onclick();
 assert.equal(p.asked.length,2);assert.equal(run('quizRight.size'),0);assert.equal(store.data.has(KEY),false);assert.equal(e.quizReset.hidden,true)}
// Remember settings off removes the stored progress and keeps it for this session. On stores it again.
{const s=memoryStore(),p=load(s),{e,run}=p;run("quizStart('general')");answer(p,true);assert(s.data.has(KEY));
 e.rememberSettings.onchange({target:{checked:false}});assert.equal(s.data.has(KEY),false);assert.equal(run('quizRight.size'),1);submit(p);answer(p,false);assert.equal(s.data.has(KEY),false);
 run("showRoute('quiz')");assert.match(e.quizKept.textContent,/lasts until you close this page/);assert.equal(load(s).run('quizRight.size'),0);
 e.rememberSettings.onchange({target:{checked:true}});assert.equal(JSON.parse(s.data.get(KEY)).right.length,1)}
// Levels: each has its own questions and count, practice mixes them, and the level returns after a reload.
{const s=memoryStore(),p=load(s),{e,run}=p,levels=()=>run('[...new Set(quizRun.list.map(x=>x.q.level))]');
 click(p,{quiz:'msft'});assert.deepEqual(levels(),['beginner']);assert.match(e.quizTopicName.textContent,/ · Beginner$/);answer(p,false);click(p,{quizhome:''});
 click(p,{quizlevel:'advanced'});assert.equal((e.quizTopics.innerHTML.match(/<b>0 of 30/g)||[]).length,4);assert.match(e.quizMistakesText.textContent,/^1 question .*both levels/);
 for(let n=0;n<3;n++){click(p,{quiz:'msft'});assert.deepEqual(levels(),['advanced']);assert.match(e.quizTopicName.textContent,/ · Advanced$/);for(let i=0;i<10;i++){answer(p,n>0||i>0);submit(p)}}
 run('quizHome()');assert.match(e.quizTopics.innerHTML,/<b>(29|30) of 30/);click(p,{quizlevel:'beginner'});assert(!/<b>(29|30) of 30/.test(e.quizTopics.innerHTML));click(p,{quizlevel:'advanced'});
 assert.equal(load(s).run('quizLevel'),'advanced');run("quizMissed.add('g1')");click(p,{quiz:'mistakes'});assert.deepEqual(levels().sort(),['advanced','beginner'])}
// Progress from version 2.2.0 has no level. It's kept, and an unknown level is the beginner level.
for(const x of ['',',"level":"expert"'])assert.deepEqual(load(memoryStore(new Map([[KEY,'{"version":1,"right":["g1"],"missed":["m1"]'+x+'}']]))).run('[quizLevel,quizRight.size,quizMissed.size]'),['beginner',1,1]);
// Another tab: its progress appears here, and saving a setting doesn't touch it.
{const s=memoryStore(),p=load(s);s.setItem(KEY,JSON.stringify({version:1,right:['g1'],missed:['m1']}));for(const f of p.listeners.storage)f({key:KEY});
 assert.deepEqual(p.run('[[...quizRight],[...quizMissed]]'),[['g1'],['m1']]);p.run('saveSettings()');assert.deepEqual(JSON.parse(s.data.get(KEY)).right,['g1'])}
// Learn from my document. The card follows the review, and nothing from the document is stored.
{const s=memoryStore(),p=load(s),{e,run}=p,start=()=>click(p,{quiz:'document'});
 run("showRoute('quiz')");assert.match(e.quizDocumentText.innerHTML,/^Open a document in Review first/);assert.deepEqual([e.quizDocumentStart.hidden,e.quizDocumentOpen.hidden,e.quizDocumentOpen.textContent],[true,false,'Open a document']);
 start();assert.equal(run('quizRun'),null);assert.equal(e.quizHome.hidden,false);
 const text='# Set up backups\n\nIn order to protect your zebra project, open the page.\n\nThe web site shows the progress.\n\nPlease select a region.\n\nRead the off-line copy.';
 run('replaceText('+JSON.stringify(text)+",null,'<b>.md')");run('quizHome()');assert.match(e.quizDocumentText.innerHTML,/^<b>&lt;b&gt;\.md<\/b> · 4 questions from/);assert.deepEqual([e.quizDocumentStart.hidden,e.quizDocumentOpen.hidden],[false,true]);
 start();assert.equal(e.quizCount.textContent,'Question 1 of 4');assert.equal(e.quizTopicName.textContent,'Your document · Line 3');assert.match(e.quizKind.textContent,/ · Microsoft Writing Style Guide$/);
 // Two incorrect answers; the second doesn't count. The label appears once, also on a problem of three words.
 const q=answer(p,false);assert.equal(q.kind,'find');assert.equal((e.quizBody.innerHTML.match(/is-right/g)||[]).length,3);assert.equal((e.quizBody.innerHTML.match(/✓ Correct answer/g)||[]).length,1);
 assert.match(e.quizFeedback.innerHTML,/Write <b>To<\/b> instead of <b>In order to<\/b>\./);assert.match(e.quizFeedback.innerHTML,/data-quizfinding=0>Show in Review/);submit(p);
 e.quizFeedback.onchange({target:{name:'quizSkip',checked:true}});assert.equal(run('quizRun.results[0].skip'),undefined,'no answer to leave out yet');
 answer(p,false);e.quizFeedback.onchange({target:{name:'quizSkip',checked:true}});submit(p);
 // Show in Review leaves the question open.
 answer(p,true);click(p,{quizfinding:'2'});run("showRoute('review')");assert.equal(run('currentRoute'),'review');assert.equal(run('activeKey===findingKey(quizRun.list[2].q.finding)'),true);run("showRoute('quiz')");assert.equal(e.quizQuestion.hidden,false);submit(p);
 answer(p,true);submit(p);assert.match(e.quizResultBody.innerHTML,/>2 of 3</);assert.match(e.quizResultBody.innerHTML,/1 question isn’t counted/);assert.match(e.quizResultBody.innerHTML,/>Not counted</);assert.match(e.quizResultName.textContent,/^Learn from my document · /);
 assert.deepEqual(run('[quizRight.size,quizMissed.size]'),[0,0]);assert.equal(s.data.has(KEY),false);assert(![...s.data.values()].join().includes('zebra'));assert.equal(run('src.value'),text);
 // A fixed or ignored finding makes no question. After typing, the card asks for a new review.
 run("acceptFinding(result.findings.find(f=>f.before==='web site'));quizHome()");assert.match(e.quizDocumentText.innerHTML,/ · 3 questions from/);
 run("ignoreFindings(result.findings.filter(f=>f.before==='Please'));quizHome()");assert.match(e.quizDocumentText.innerHTML,/ · 2 questions from/);
 run("src.value+=' More.';textEdited();quizHome()");assert.match(e.quizDocumentText.innerHTML,/Review the document again/);assert.equal(e.quizDocumentStart.hidden,true);
 click(p,{quizreview:''});run("showRoute('review')");assert.equal(run('currentRoute'),'review');
 // Another document: the open question and the results leave the page with the old text. A quick check on a topic stays open.
 run("run();showRoute('quiz')");start();assert.match(e.quizBody.innerHTML,/zebra/);run("replaceText('Backups run every night.');showRoute('quiz')");
 assert.equal(run('quizRun'),null);assert.equal(e.quizHome.hidden,false);assert(!/zebra/.test(e.quizBody.innerHTML+e.quizFeedback.innerHTML+e.quizResultBody.innerHTML));assert.match(e.quizDocumentText.innerHTML,/No finding is left/);assert.equal(e.quizDocumentOpen.textContent,'Go to Review');
 run('replaceText('+JSON.stringify(text)+')');start();click(p,{quizhome:''});click(p,{quiz:'msft'});run("replaceText('');showRoute('quiz')");assert.equal(run("quizRun.what"),'msft');
 // Text from the document is shown as text.
 run("replaceText('Open the web site & <img src=x onerror=alert(1)> now.\\n\\nOpen \"A & B\" on the web site.')");run('quizClose()');start();assert(!/<img/.test(e.quizBody.innerHTML));assert.match(e.quizBody.innerHTML,/&amp;/)}
// Exceptions: stored values that aren't valid, and storage that the browser blocks.
for(const [raw,want] of [['{',[0,0]],['null',[0,0]],['[]',[0,0]],['{"version":2,"right":["g1"]}',[0,0]],['{"version":1,"right":"g1","missed":{}}',[0,0]],['{"version":1,"right":["g1","g1","zz",5,"<b>"],"missed":["m1","g1"]}',[0,2]],['{"version":1,"right":["g2","constructor"]}',[1,0]]])
 assert.deepEqual(load(memoryStore(new Map([[KEY,raw]]))).run('[quizRight.size,quizMissed.size]'),want,raw);
{const p=load(null);p.run("quizStart('google')");answer(p,true);assert.equal(p.run('quizRight.size'),1);assert.match(p.e.quizKept.textContent,/lasts until you close this page/)}
console.log('Quiz view passed: topics, two levels, four kinds of questions, questions from a document, results, practice, stored progress, other tabs, and blocked storage.');
