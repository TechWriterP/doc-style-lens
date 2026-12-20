'use strict';
// Compare mode: the change model, rendering, and the Compare view in the standalone build.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),Compare=require('./compare');

// ---------- Model ----------
{
 // Positive: an approved change becomes one approved change against the original.
 const s=Compare.create('Go to the web site. Click Save.');
 Compare.approve(s,10,18,'website',1);
 let list=Compare.hunks(s);
 assert.equal(s.text,'Go to the website. Click Save.');
 assert.equal(list.length,1);assert.deepEqual([list[0].kind,list[0].seq,list[0].del,list[0].ins],['approved',1,'web site','website']);
 // Positive: typing is labeled separately from approvals.
 Compare.typed(s,'Go to the website. Click Save now.');
 list=Compare.hunks(s);assert.deepEqual(list.map(h=>h.kind),['approved','typed']);assert.equal(list[1].ins,' now');assert.equal(list[1].del,'');
 // Positive: adjacent approved changes with no original text between them are shown separately when the
 // approval history explains them.
 const a=Compare.create('ab');const events={1:{before:'a',after:'A'},2:{before:'b',after:'B'}};
 Compare.approve(a,0,1,'A',1);Compare.approve(a,1,2,'B',2);
 assert.deepEqual(Compare.hunks(a,q=>events[q]).map(h=>[h.kind,h.del,h.ins]),[['approved','a','A'],['approved','b','B']]);
 // Exception: without the history they stay one combined change.
 assert.deepEqual(Compare.hunks(a).map(h=>h.kind),['mixed']);
 // Positive: a pure deletion keeps a zero-length marker, so the change still has an owner.
 const d=Compare.create('Click the Save button.');Compare.approve(d,14,21,'',4);
 assert.equal(d.text,'Click the Save.');const del=Compare.hunks(d);assert.deepEqual([del[0].kind,del[0].seq,del[0].del,del[0].ins],['approved',4,' button','']);
 // Exception: typing inside an approved change makes a combined change.
 const m=Compare.create('Use web site.');Compare.approve(m,4,12,'website',1);Compare.typed(m,'Use webXsite.');
 assert.deepEqual(Compare.hunks(m).map(h=>h.kind),['mixed']);
 // Positive: two separate edits in one input stay two typed changes, and the approved change between them keeps its label.
 const two=Compare.create('Configure a service. Use the table: values. Read the web site');const colon=two.text.indexOf(':');Compare.approve(two,colon,colon+1,'.',1);
 Compare.typed(two,two.text.replace('service.','service today.').replace('web site','website'));
 assert.deepEqual(Compare.hunks(two).map(h=>[h.kind,h.del,h.ins]),[['typed','',' today'],['approved',':','.'],['typed',' ','']]);
 const words=Compare.create('a b c');Compare.typed(words,'x b z');assert.deepEqual(Compare.hunks(words).map(h=>[h.del,h.ins]),[['a','x'],['c','z']]);
 // Negative: typing the original text back leaves nothing to compare.
 const n=Compare.create('Keep this.');Compare.typed(n,'Keep that.');assert.equal(Compare.hunks(n).length,1);Compare.typed(n,'Keep this.');
 assert.equal(Compare.hunks(n).length,0);assert.equal(Compare.hunks(Compare.create('')).length,0);
 // Positive: an undo restores the labels that the approval replaced.
 const u=Compare.create('web site and web site');const replaced=Compare.approve(u,0,8,'website',1);Compare.approve(u,12,20,'website',2);
 Compare.edit(u,0,7,'web site',replaced,1);assert.equal(u.text,'web site and website');
 assert.deepEqual(Compare.hunks(u).map(h=>[h.seq,h.del,h.ins]),[[2,'web site','website']]);
 // Exception: invalid ranges and mislabeled text are refused.
 assert.throws(()=>Compare.edit(Compare.create('abc'),2,1,'',[]),/invalid range/);
 assert.throws(()=>Compare.edit(Compare.create('abc'),0,4,'',[]),/invalid range/);
 assert.throws(()=>Compare.edit(Compare.create('abc'),0,1,'xy',[{kind:'typed',len:1}]),/labels/);
 // Rendering: lines, changed lines only, side by side, and escaped untrusted text.
 const r=Compare.create('One.\nTwo <b>.\nThree.\nFour.');Compare.approve(r,5,8,'2',1);Compare.typed(r,r.text+'\n<img src=x onerror=alert(1)>');
 const rl=Compare.hunks(r),inline=Compare.render(r,rl);
 assert.equal((inline.match(/class="cmp-line/g)||[]).length,5);assert.match(inline,/data-hunk="0"[^>]*><del>Two<\/del><ins>2<\/ins>/);
 assert(!inline.includes('<img')&&!inline.includes('<b>'));assert(inline.includes('&lt;img')&&inline.includes('&lt;b&gt;'));
 assert.match(inline,/cmp-change cmp-typed/);
 const only=Compare.render(r,rl,{only:true});assert.equal((only.match(/⋯ 1 unchanged line</g)||[]).length,2);assert(only.includes('<ins><span class=cmp-ws>↵</span></ins>'));assert(!only.includes('One.'));
 const side=Compare.render(r,rl,{layout:'side'});assert.match(side,/<h3>Original<\/h3>/);assert.match(side,/<h3>Current<\/h3>/);assert.match(side,/<ins class=cmp-empty>|<del class=cmp-empty>/);
 assert(!Compare.render(Compare.create('a  b\tc')).includes('cmp-ws'));const w=Compare.create('a b');Compare.typed(w,'a  b');assert.match(Compare.render(w),/<ins><span class=cmp-ws>·<\/span><\/ins>/);
}

// ---------- Formatted comparison (Preview layout) ----------
{
 const Preview=require('./preview'),md=t=>Preview.render(t),strip=h=>h.replace(/ aria-label="[^"]*"/g,'');
 // Positive: both sides keep their Markdown structure, and each change is highlighted inside it.
 const f=Compare.create('# Configure a multi-cloud migration.\n\nIn order to start, open the **web site**.\n\n- Select **Save**.\n\n| Status | Action |\n|---|---|\n| Ready | Click on Start |\n');
 const at=(t,x)=>f.text.indexOf(x);
 Compare.approve(f,at(0,'multi-cloud'),at(0,'multi-cloud')+11,'multicloud',1);
 Compare.approve(f,at(0,'In order to'),at(0,'In order to')+11,'To',2);
 Compare.approve(f,at(0,'web site'),at(0,'web site')+8,'website',3);
 Compare.approve(f,at(0,'Select'),at(0,'Select')+6,'Click',4);
 Compare.approve(f,at(0,'Click on'),at(0,'Click on')+8,'Click',5);
 const fl=Compare.hunks(f),fh=strip(Compare.formatted(f,fl,md));
 assert.match(fh,/^<div class="cmp-side cmp-formatted">/);assert.match(fh,/<h3>Original<\/h3>/);assert.match(fh,/<h3>Current<\/h3>/);
 assert.match(fh,/<h1>Configure a <del class="cmp-change cmp-approved" data-hunk="0" tabindex=0 role=button>multi-cloud<\/del> migration\.<\/h1>/);
 assert.match(fh,/<h1>Configure a <ins class="cmp-change cmp-approved" data-hunk="0" tabindex=0 role=button>multicloud<\/ins> migration\.<\/h1>/);
 assert.match(fh,/<strong><ins class="cmp-change cmp-approved" data-hunk="2" tabindex=0 role=button>website<\/ins><\/strong>/);
 assert.match(fh,/<li><ins class="cmp-change cmp-approved" data-hunk="3" tabindex=0 role=button>Click<\/ins> <strong>Save<\/strong>\.<\/li>/);
 assert.match(fh,/<td><del class="cmp-change cmp-approved" data-hunk="4" tabindex=0 role=button>Click on<\/del> Start<\/td>/);
 assert.equal((fh.match(/<table>/g)||[]).length,2);assert(!/[\uE000\uE001]/.test(fh));
 // Negative: no changes means no highlights, and untrusted text stays inert in both columns.
 const quiet=Compare.formatted(Compare.create('# Title\n\nText.'),undefined,md);assert(!quiet.includes('cmp-change'));assert.equal((quiet.match(/<h1>Title<\/h1>/g)||[]).length,2);
 const bad=Compare.create('Safe.');Compare.typed(bad,'Safe. <script>alert(1)</script> [x](javascript:alert(1))');
 const bh=Compare.formatted(bad,undefined,md);assert(!bh.includes('<script'));assert(!bh.includes('href="javascript'));assert.match(bh,/cmp-typed/);
 // Exception: a change that ends on a code fence, table delimiter row, or rule keeps the block intact.
 const fence=Compare.create('Intro\n\n```sh\necho hi\n```\n\n| A | B |\n|---|---|\n| x | y |\n\n---\n\nEnd');
 Compare.typed(fence,fence.text.replace('echo hi','echo hello').replace('|---|---|','|---|:---|')+' now');
 const ff=strip(Compare.formatted(fence,undefined,md));
 assert.equal((ff.match(/<pre><code class="language-sh">/g)||[]).length,2);assert(!ff.includes('```'));assert.equal((ff.match(/<table>/g)||[]).length,2);assert.equal((ff.match(/<hr>/g)||[]).length,2);
 assert(!/<table>\s*<(?:ins|del)|<\/tr>\s*<(?:ins|del)/.test(ff),'layout line breaks inside tables are not wrapped');
 // A highlight that ends after a table row's closing pipe stays inside the last cell. Before this, the marker added a
 // cell, the header no longer matched the delimiter row, and Review-mode Preview showed the table as plain text.
 {
  const mark=(t,a,b)=>Compare.markdown(t,[{start:a,end:b}],md,(r,run)=>'<mark>'+run+'</mark>');
  const head='| Name | Value |\n|---|---|\n| a | b |\n';
  // Positive: the whole header row is highlighted and still renders as a table, with both cells marked.
  const h1=mark(head,2,16);assert.match(h1,/<table>/);assert.match(h1,/<th><mark>Name<\/mark><\/th>\s*<th><mark>Value<\/mark><\/th>/);assert(!/[\uE000\uE001|]/.test(h1));
  // Positive: a body row and a row without a leading pipe.
  assert.match(mark('| a | b |\n|---|---|\n| one | two |\n',24,31),/<td>on<mark>e<\/mark><\/td>\s*<td><mark>two<\/mark><\/td>/);
  assert.match(mark('Name | Value |\n---|---|\na | b |\n',0,14),/<th><mark>Name<\/mark><\/th>\s*<th><mark>Value<\/mark><\/th>/);
  // Negative: text that only contains a pipe isn't a table and keeps its full highlight.
  assert.equal(mark('Use a|b here.',0,13),'<p><mark>Use a|b here.</mark></p>\n');
  // Exception: an escaped pipe is cell text, not the closing pipe.
  assert.match(mark('| a \\| b |\n|---|\n| c |\n',2,10),/<th><mark>a \| b<\/mark><\/th>/);
 }
 // Exception: a change inside a link destination is dropped from the attribute, and a pure insertion shows ∅ on the original side.
 const link=Compare.create('See [docs](https://example.org/a).');Compare.typed(link,'See [docs](https://example.org/b).');
 const lh=Compare.formatted(link,undefined,md);assert(!/[\uE000\uE001]/.test(lh));assert.match(lh,/href="https:\/\/example\.org\/b"/);
 const ins=Compare.create('One.');Compare.typed(ins,'One. Two.');assert.match(Compare.formatted(ins,undefined,md),/<del class="cmp-change cmp-typed"[^>]*><span class=cmp-empty>∅<\/span><\/del>/);
 const sp=Compare.create('web  site');Compare.typed(sp,'web site');assert.match(Compare.formatted(sp,undefined,md),/<del class="cmp-change cmp-typed"[^>]*><span class=cmp-ws>·<\/span><\/del>/);
 // Exception: marker characters already in the text are neutralized, and plain text stays plain.
 const pua=Compare.create('a\uE000b');Compare.typed(pua,'a\uE000c');const ph=Compare.formatted(pua,undefined,md);assert(!/[\uE000\uE001]/.test(ph));assert(ph.includes('\uFFFD'));
 assert.match(Compare.formatted(ins,undefined,t=>Preview.render(t,{format:'TXT'})),/<pre class="preview-text">One\.<ins/);
}

// ---------- Compare view ----------
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),elements={},downloads=[],blobs=new Map();
const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
global.document={getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,focus(){},setSelectionRange(start,end){this.selectionStart=start;this.selectionEnd=end}}:null,createElement:()=>({click(){downloads.push({name:this.download,blob:blobs.get(this.href)})}})};
global.confirm=()=>true;URL.createObjectURL=blob=>{const id='blob:'+blobs.size;blobs.set(id,blob);return id};URL.revokeObjectURL=()=>{};
vm.runInThisContext(html.split('<script>')[1].split('</script>')[0]);
// The app opens empty; these checks start from the sample document.
vm.runInThisContext("$('sample').onclick()");
const e=elements,state=n=>vm.runInThisContext(n),findings=()=>state('result').findings;
const input=text=>{e.source.value=text;e.source.oninput();e.run.onclick()},fresh=text=>{e.docClear.onclick();input(text)};
const key=(k,extra={})=>workspaceKey({key:k,target:{tagName:'BODY'},preventDefault(){},...extra});
const hunks=()=>state('compareHunks'),card=i=>openCompareCard(i,null);
const replay=()=>{let t=state('comparison').baseline;for(const h of state('changeHistory')){assert.equal(h.beforeSource,t);t=t.slice(0,h.event.start)+h.event.after+t.slice(h.event.end);assert.equal(h.afterSource,t)}return t};
const sample=e.source.value;

// The Changes view is gone; Compare is the fourth document mode.
assert.equal(document.getElementById('navWriter'),null);assert.equal(document.getElementById('viewChanges'),null);assert.equal(document.getElementById('changeHistory'),null);
assert.equal(e.compareCount.hidden,true);
setDocMode('compare');assert.equal(e.compare.hidden,false);assert.equal(e.compareSummary.textContent,'No changes from the original text.');assert.equal(e.compareBody.innerHTML.includes('cmp-change'),false);
key('c');assert.equal(state('docMode'),'review');assert.equal(e.compare.hidden,true);key('c');assert.equal(state('docMode'),'compare');

// Positive: Accept all shows each approval as its own change, with its rule and approval method.
e.bulkAccept.onclick();e.bulkApply.onclick();
assert.equal(state('changeEvents').length,15);assert.equal(e.compareCount.textContent,'15');assert.equal(e.compareCount.hidden,false);
assert.match(e.compareSummary.textContent,/^15 changes · 15 approved · 0 typed · compared with the original text$/);
assert.equal((e.compareBody.innerHTML.match(/class="cmp-change cmp-approved"/g)||[]).length>=15,true);
assert.equal(replay(),e.source.value);
card(0);const first=hunks()[0],ev=state('changeEvents').find(x=>x.sequence===first.seq);
assert.equal(e.comparePopover.hidden,false);assert(e.compareCardMeta.textContent.includes(ev.rule));assert.match(e.compareCardMeta.textContent,/Approved with Accept all/);
assert.equal(e.compareUndo.textContent,'Undo this change');assert.equal(e.compareUndo.disabled,false);assert(e.compareCardSwap.innerHTML.includes('<del>'));
key('Escape');assert.equal(e.comparePopover.hidden,true);

// Navigation: N and Shift+N move through changes and wrap.
// Navigation continues from the change whose card was open.
key('n');assert.equal(e.comparePos.textContent,'Change 2 of 15');key('n');assert.equal(e.comparePos.textContent,'Change 3 of 15');
key('n',{shiftKey:true});key('n',{shiftKey:true});key('n',{shiftKey:true});assert.equal(e.comparePos.textContent,'Change 15 of 15');
e.compareNext.onclick();assert.equal(e.comparePos.textContent,'Change 1 of 15');

// Layouts: side by side and changed lines only.
e.compareSide.onclick({target:{id:'compareSide'}});assert.match(e.compareBody.innerHTML,/^<div class=cmp-side>/);assert(e.compareBody.innerHTML.includes('<h3>Original</h3>'));
e.compareOnly.onchange({target:{checked:true}});assert.match(e.compareBody.innerHTML,/unchanged line/);
// Preview on: formatted Markdown on both sides; layouts and Changed lines only do not apply.
setPreview(true);assert.equal(state('previewOn'),true);assert.match(e.compareBody.innerHTML,/^<div class="cmp-side cmp-formatted">/);
assert(e.compareBody.innerHTML.includes('<h1>'));assert(!e.compareBody.innerHTML.includes('cmp-gap'));assert.equal(e.compareOnly.disabled,true);assert.match(e.compareOnly.title,/Not available in Preview/);
assert.equal((e.compareBody.innerHTML.match(/tabindex=0/g)||[]).length,30);
card(0);assert.equal(e.comparePopover.hidden,false);closeComparePopover();
setPreview(false);e.compareInline.onclick({target:{id:'compareInline'}});e.compareOnly.onchange({target:{checked:false}});assert.equal(e.compareOnly.disabled,false);assert(!e.compareBody.innerHTML.includes('cmp-side'));assert(!e.compareBody.innerHTML.includes('cmp-gap'));

// Positive: one approval in the middle is undone on its own; later approvals keep their text and offsets.
setPreview(true);
const middle=7,target=hunks()[middle],targetEvent=state('changeEvents').find(x=>x.sequence===target.seq);
const expected=e.source.value.slice(0,target.start)+target.del+e.source.value.slice(target.end);
card(middle);e.compareUndo.onclick();
assert.equal(e.source.value,expected);assert.equal(targetEvent.status,'Undone');assert.match(e.compareBody.innerHTML,/cmp-formatted/);setPreview(false);assert.equal(state('changeHistory').length,14);
assert.equal(e.compareCount.textContent,'14');assert.equal(replay(),e.source.value);assert.equal(state('docMode'),'compare');
assert.match(e.toastMessage.textContent,/Change undone/);
// Undoing the rest in a different order still returns the original text exactly.
while(hunks().length){card(hunks().length>3?2:0);assert.equal(e.compareUndo.onclick(),true)}
assert.equal(e.source.value,sample);assert.equal(state('changeHistory').length,0);assert.equal(e.compareCount.hidden,true);

// Negative: typing over the whole document keeps the original; it is one typed change.
assert.equal(state('comparison').baseline,sample);
// Positive: typed edits are purple, report as typed, and restore to the original text.
fresh('Use web site and multi-cloud.');setDocMode('compare');
e.source.value='Use web site and multi-cloud today.';e.source.oninput();renderCompare();
assert.match(e.compareSummary.textContent,/1 change · 0 approved · 1 typed/);assert.match(e.compareBody.innerHTML,/cmp-change cmp-typed/);
card(0);assert.equal(e.compareCardTitle.textContent,'Typed edit');assert.equal(e.compareUndo.textContent,'Restore original text');assert.equal(e.compareUndo.disabled,false);
e.compareUndo.onclick();assert.equal(e.source.value,'Use web site and multi-cloud.');assert.equal(e.compareCount.hidden,true);

// Exception: a later approval that replaced an earlier one owns the passage; undoing it brings the earlier one back.
fresh('Use web site and multi-cloud.');
e.cards.onclick({target:{dataset:{accept:String(findings().findIndex(f=>f.before==='web site'))}}});
assert.equal(e.source.value,'Use website and multi-cloud.');
e.source.selectionStart=0;e.source.selectionEnd=e.source.value.length;e.rewriteSelection.onclick();
e.replacement.value='Use the website and multi-cloud.';e.replacement.oninput();e.previewChange.onclick();e.applyChange.onclick();
setDocMode('compare');
assert.equal(hunks().length,1);card(0);assert.match(e.compareCardNote.textContent,/Undo restores “Use website and multi-cloud\.”/);
e.compareUndo.onclick();assert.equal(e.source.value,'Use website and multi-cloud.');assert.equal(hunks().length,1);assert.equal(hunks()[0].ins,'website');
card(0);e.compareUndo.onclick();assert.equal(e.source.value,'Use web site and multi-cloud.');

// Exception: typing inside an approved change makes a combined change that cannot be undone from Compare.
e.cards.onclick({target:{dataset:{accept:String(findings().findIndex(f=>f.before==='web site'))}}});
e.source.value='Use webXsite and multi-cloud.';e.source.oninput();setDocMode('compare');
assert.match(e.compareSummary.textContent,/1 combined/);card(0);assert.equal(e.compareCardTitle.textContent,'Combined change');
assert.equal(e.compareUndo.disabled,true);assert.match(e.compareCardNote.textContent,/Edit it in Edit mode/);
assert.equal(e.compareUndo.onclick(),false);assert.equal(e.source.value,'Use webXsite and multi-cloud.');
// Negative: the last-change undo refuses after typing, and points to Compare.
assert.equal(undoLastChange(),false);assert.match(e.writerMessage.textContent+e.toastMessage.textContent,/Use Compare/);
closeComparePopover();

// Untrusted text stays escaped in the comparison and the change card.
fresh('Use web site.');e.source.value='Use web site. <img src=x onerror=alert(1)>';e.source.oninput();setDocMode('compare');
assert(!e.compareBody.innerHTML.includes('<img'));card(0);assert(!e.compareCardSwap.innerHTML.includes('<img'));assert(e.compareCardSwap.innerHTML.includes('&lt;img'));closeComparePopover();

// A new document starts a new comparison; old #changes links open Compare.
e.docClear.onclick();assert.equal(state('comparison'),null);assert.equal(e.compareCount.hidden,true);
showRoute('changes');assert.equal(e.viewReview.hidden,false);assert.equal(e.compare.hidden,false);assert.match(e.compareSummary.textContent,/Nothing to compare|No changes/);
setDocMode('review');

// Word tracked changes stay exact after a single approval is undone from Compare.
(async()=>{
 const bytes=fs.readFileSync('fixture.docx');
 await e.file.onchange({target:{files:[{name:'fixture.docx',size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length)}]}});
 const wordCopy=e.source.value,accept=id=>e.cards.onclick({target:{dataset:{accept:String(findings().findIndex(f=>f.id===id))}}});
 accept('ORG-001');accept('MSWSG-RULE-0029');
 assert.equal(state('changeHistory').length,2);setDocMode('compare');assert.equal(hunks().length,2);
 const later=state('changeHistory')[1].event,laterStart=later.start;
 card(0);e.compareUndo.onclick();assert.equal(state('changeHistory').length,1);assert.equal(replay(),e.source.value);
 // The later change moved back by the length difference of the undone one (Select → Click).
 assert.equal(later.start,laterStart+1);assert.equal(e.source.value.slice(later.start,later.start+later.after.length),later.after);
 e.wordTracked.checked=true;e.wordTracked.onchange?.();assert.equal(await e.exportWord.onclick(),true,e.wordReport.innerHTML);
 assert.match(e.wordReport.innerHTML,/<strong>1<\/strong>approved change tracked/);assert.match(e.wordReport.innerHTML,/<strong>0<\/strong>typed edits tracked/);
 // Positive: typed edits become tracked changes. A pure insertion covers its neighboring word; a deletion is tracked as is.
 e.source.value=e.source.value.replace('multi-cloud service.','multi-cloud service today.').replace('Read the web site','Read the website');e.source.oninput();e.run.onclick();
 assert.equal(await e.exportWord.onclick(),true,e.wordReport.innerHTML);assert.match(e.wordReport.innerHTML,/<strong>1<\/strong>typed edit tracked/);assert.match(e.wordReport.innerHTML,/<strong>1<\/strong>approved change tracked/);assert.match(e.wordReport.innerHTML,/Added as a comment instead \(1\)/);
 let docx=await new (require('./zip'))(await downloads.findLast(d=>d.name==='fixture-reviewed.docx').blob.arrayBuffer()).read('word/document.xml');
 assert.match(docx,/<w:ins [^>]*><w:r>(?:(?!<\/w:r>).)*<w:t xml:space="preserve">service today<\/w:t>/);assert.match(docx,/<w:delText xml:space="preserve">service<\/w:delText>/);
 const comments=await new (require('./zip'))(await downloads.findLast(d=>d.name==='fixture-reviewed.docx').blob.arrayBuffer()).read('word/comments.xml');assert(comments.includes('Tracked change from the writer'));assert(comments.includes('Typed edit'));
 // Exception: a typed edit that adds a paragraph cannot be tracked, so it becomes a comment.
 e.source.value+='\nExtra paragraph.';e.source.oninput();e.run.onclick();
 assert.equal(await e.exportWord.onclick(),true,e.wordReport.innerHTML);assert.match(e.wordReport.innerHTML,/Added as a comment instead \(2\)/);assert.match(e.wordReport.innerHTML,/<ins>(?:(?!<\/ins>).)*Extra paragraph\.<\/ins>/s);
 // Negative: the review must be current before a Word export.
 e.source.value+=' More.';e.source.oninput();assert.equal(e.exportWord.disabled,true);assert.equal(await e.exportWord.onclick(),false);assert.match(e.wordState.textContent,/Click Review content first/);
 e.run.onclick();setDocMode('compare');while(hunks().length){card(0);assert.equal(e.compareUndo.onclick(),true)}assert.equal(e.source.value,wordCopy);
 console.log('Compare model, rendering, escaping, navigation, layouts, formatted Preview, per-change undo, typed restore, combined changes, routes, and Word replay checks passed');
})().catch(err=>{console.error(err);process.exitCode=1});
