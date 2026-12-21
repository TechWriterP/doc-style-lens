'use strict';
// Markdown formatting commands. In the examples, [ and ] marked as « and » show the selection before and after a command.
const assert=require('node:assert/strict'),MarkdownEdit=require('./markdown-edit'),Preview=require('./preview');
function parse(s){const a=s.indexOf('«'),t=s.replace('«',''),b=t.indexOf('»');return a<0?{text:s.replace('¦',''),start:s.indexOf('¦'),end:s.indexOf('¦')}:{text:t.replace('»',''),start:a,end:b}}
function run(action,input){
 const {text,start,end}=parse(input),e=MarkdownEdit.apply(action,text,start,end),out=e.text===undefined?text:text.slice(0,e.start)+e.text+text.slice(e.end);
 assert(e.selStart>=0&&e.selEnd>=e.selStart&&e.selEnd<=out.length,action+' selection is out of range for '+JSON.stringify(input));
 return {out:e.selStart===e.selEnd?out.slice(0,e.selStart)+'¦'+out.slice(e.selStart):out.slice(0,e.selStart)+'«'+out.slice(e.selStart,e.selEnd)+'»'+out.slice(e.selEnd),edit:e,text};
}
let n=0;const is=(action,input,expected,why='')=>{const {out}=run(action,input);assert.equal(out,expected,action+' '+why);n++;return out};
const twice=(action,input,expected)=>is(action,run(action,input).out,expected,'applied again');

// Positive: selected text is wrapped, and the text stays selected.
is('bold','Click «Save» now.','Click **«Save»** now.');
is('italic','Click «Save» now.','Click *«Save»* now.');
is('code','Run «npm test» now.','Run `«npm test»` now.');
is('link','See «the guide».','See [the guide](«https://example.com»).');
is('link','See «https://learn.microsoft.com».','See [«link text»](https://learn.microsoft.com).','with an address selected');
is('bold','Click« Save »now.','Click **«Save»** now.','keeps spaces outside the markers');
// Positive: with nothing selected, a placeholder is inserted and selected.
is('bold','¦','**«bold text»**');is('italic','A ¦','A *«italic text»*');is('code','¦','`«code»`');is('link','¦','[«link text»](https://example.com)');
is('heading2','¦','## «Heading»');is('bullet','¦','- «List item»');is('number','¦','1. «List item»');is('task','¦','- [ ] «Task»');is('quote','¦','> «Quote»');
is('codeblock','¦','```\n«code»\n```');is('table','¦','| «Column 1» | Column 2 |\n| --- | --- |\n| Value | Value |');
// Positive: block commands apply to every selected line, and empty lines between them stay empty.
is('bullet','«One\nTwo\n\nThree»','«- One\n- Two\n\n- Three»');
is('number','«One\nTwo\nThree»','«1. One\n2. Two\n3. Three»');
is('task','«One\nTwo»','«- [ ] One\n- [ ] Two»');
is('quote','«One\n\nTwo»','«> One\n>\n> Two»');
is('heading3','«One\nTwo»','«### One\n### Two»');
is('codeblock','A\n«x = 1\ny = 2»\nB','A\n```\n«x = 1\ny = 2»\n```\nB');
is('bullet','«One\n»Two','«- One»\nTwo','leaves out a line that the selection only touches');
is('heading2','Set ¦up','## Set ¦up','keeps the cursor in the same word');
is('bullet','Set ¦up','- Set ¦up');
// Positive: list types convert, checked tasks survive, and nested numbers restart.
is('number','«- One\n  - A\n  - B\n- Two»','«1. One\n  1. A\n  2. B\n2. Two»');
is('bullet','«1. One\n2. Two»','«- One\n- Two»');is('task','«- One\n- [x] Two»','«- [ ] One\n- [x] Two»');
is('heading2','- ¦One','## ¦One','from a list item');is('bullet','## ¦One','- ¦One','from a heading');
is('heading3','# ¦Title','### ¦Title');is('heading0','## ¦Title','¦Title');is('heading2','Ti¦tle\n===\nText','## Ti¦tle\nText','from an underlined heading');
is('table','«Name\tValue\na|b\t2»','| «Name» | Value |\n| --- | --- |\n| a\\|b | 2 |','from tab-separated lines');
is('table','Intro.¦\nNext.','Intro.\n\n| «Column 1» | Column 2 |\n| --- | --- |\n| Value | Value |\n\nNext.','adds the empty lines a table needs');
// Positive: inline formatting on several lines wraps each line after its marker, and each table cell.
is('bold','«- One\n- Two\n\nThree»','- «**One**\n- **Two**\n\n**Three**»');
is('bold','«| A | B |\n| --- | --- |\n| 1 | 2 |»','| «**A** | **B** |\n| --- | --- |\n| **1** | **2**» |');

// Negative: a command that is already applied removes its markers instead of doubling them.
for(const [action,text] of [['bold','«Save»'],['italic','«Save»'],['code','«Save»'],['quote','«One\n\nTwo»'],['bullet','«One\nTwo»'],['number','«One\nTwo»'],['task','«One\nTwo»'],['codeblock','«One\nTwo»']])
 assert.equal(run(action,run(action,text).out).out.replace('\n>\n','\n\n'),text,action+' twice'),n++;
twice('bold','¦','«bold text»');twice('bold','«- One\n- Two»','- «One\n- Two»');
is('bold','«**Save**»','«Save»');is('bold','«__Save__»','«Save»');is('italic','«_Save_»','«Save»');is('bold','**Sa¦ve**','Sa¦ve');is('bold','**Click «Save» now**','Click «Save» now');
is('heading2','## ¦Title','## ¦Title','keeps one marker');
assert.equal(run('heading2','## ¦Title').edit.text,undefined);n++;
is('link','See [the «guide»](https://a.example/x).','See [the guide](«https://a.example/x»).','selects the address of an existing link');
is('table','| A | B |\n| --- | --- |\n| 1¦ | 2 |','| A | B |\n| --- | --- |\n| 1¦ | 2 |');assert.match(run('table','| A |\n| --- |\n| 1¦ |').edit.message,/already in a table/);n++;
is('codeblock','```sh\nls ¦-l\n```\nEnd','ls ¦-l\nEnd','inside a code block');
// Bold and italic are independent.
is('italic','**«Save»**','***«Save»***');is('bold','***«Save»***','*«Save»*');is('italic','***«Save»***','**«Save»**');

// Exceptions: markers never cross, and code keeps its characters.
is('bold','«a **b** c»','**«a b c»**');is('bold','a «b **c» d**','a **«b c d»**');is('bold','a `x «y` z»','a **«`x y` z»**');
is('bold','«a `**b**` c»','**«a `**b**` c»**');is('code','«a`b»','`` «a`b» ``');twice('code','«a`b»','«a`b»');
is('link','«a [b](https://b.example) c»','[a b c](«https://example.com»)');is('link','«a] b»','[a\\] b](«https://example.com»)');
is('codeblock','«```\nx»','«x»','an unfinished block');is('codeblock','«a\n    ````\nb»','`````\n«a\n    ````\nb»\n`````','uses a longer fence than the text inside');
is('codeblock','```\nx¦','x¦','a missing closing fence');
is('codeblock','- One\n  «a\n    b»','- One\n  ```\n«  a\n    b»\n  ```','keeps the list indentation');
is('bold','«---»','«---»','a rule');assert.match(run('bold','«---»').edit.message,/can’t be formatted/);n++;
is('bold','« »x','**«bold text»** x','only spaces selected');
is('bold','«Größe 👩‍💻 日本語»','**«Größe 👩‍💻 日本語»**');is('quote','👍¦','> 👍¦');
is('bold','**un¦closed','**un**«bold text»**closed','incomplete Markdown');
assert.throws(()=>MarkdownEdit.apply('script','x',0,1),/Unknown formatting command/);n++;
// The edit covers only the changed text, so Compare shows a small change.
assert.deepEqual((({start,end,text})=>({start,end,text}))(run('bullet','Intro\n\nSet ¦up').edit),{start:7,end:7,text:'- '});n++;
// Every command keeps the text and gives a valid selection at every cursor position and for many selections.
const doc='# T *i*\n\nA **b `c`** [l](u) ~~s~~\n- x\n  1. y\n> q\n\n| a | b |\n|---|---|\n| 1 | 2 |\n```js\nz\n```\n**open `tick\n👍 e\u0301\n';
const letters=s=>s.replace(/[^\p{L}\p{N}\p{Extended_Pictographic}\u0301]/gu,'');
for(const action of ['bold','italic','code','link','bullet','number','task','quote','codeblock','table','heading0','heading1'])for(let a=0;a<=doc.length;a++)for(const b of [a,a+1,a+7,doc.length]){
 if(b>doc.length||[a,b].some(x=>/[\uDC00-\uDFFF]/.test(doc[x]||'')))continue; // The editor never splits a character.
 const e=MarkdownEdit.apply(action,doc,a,b),out=e.text===undefined?doc:doc.slice(0,e.start)+e.text+doc.slice(e.end);
 assert(e.selStart>=0&&e.selStart<=e.selEnd&&e.selEnd<=out.length,[action,a,b].join());
 if(action==='bold'||action==='italic'||action==='quote'||action==='bullet')assert.equal(letters(out).replace(/boldtext|italictext|Quote|Listitem/,'').replace(/\d/g,''),letters(doc).replace(/\d/g,''),[action,a,b].join());
 Preview.render(out);
}
n++;
// The results render as intended.
const html=(action,input)=>Preview.render(run(action,input).out.replace(/[«»¦]/g,''));
assert.match(html('table','Intro.¦\nNext.'),/<p>Intro.<\/p>\n<table>[\s\S]*<\/table>\n<p>Next.<\/p>/);assert.match(html('task','¦'),/<input disabled="" type="checkbox"> Task/);assert.match(html('codeblock','«<b>x</b>»'),/<pre><code>&lt;b&gt;/);n+=3;
console.log(n+' Markdown formatting command scenarios passed');
