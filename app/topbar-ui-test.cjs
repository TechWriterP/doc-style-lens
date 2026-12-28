'use strict';
// Top bar and document header: review settings summary and menu, document menu, Escape handling, and the review-due state.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'docstylelens.html','utf8'),elements={};
const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3]));
global.document={getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,attrs:{},setAttribute(n,v){this.attrs[n]=v},getAttribute(n){return this.attrs[n]},focus(){focused=k},setSelectionRange(){}}:null,createElement:()=>({click(){}})};
let focused='';global.confirm=()=>true;
vm.runInThisContext(html.split('<script>')[1].split('</script>')[0]);
// The app opens empty; these checks start from the sample document.
vm.runInThisContext("$('sample').onclick()");
const e=elements,state=n=>vm.runInThisContext(n),key=(k,extra={})=>workspaceKey({key:k,target:{tagName:'BODY'},preventDefault(){},...extra});
// The menus start closed in the markup.
assert.match(html,/<div id=settingsPanel class="popover settings-panel" hidden/);
document.getElementById('settingsPanel').hidden=true;
// Document actions are labeled: an Open menu, Copy, an Export menu, and a More menu for rarer actions.
const head=html.slice(html.indexOf('<div class=doc-head>'),html.indexOf('id=run'));
for(const [id,label] of [['openMenuButton','Open'],['docCopy','Copy'],['exportShortcut','Export']]){assert.match(head,new RegExp('id='+id+' class="quiet doc-tool"[^>]*title="[^"]+">.*?<span class=button-label>'+label+'</span>'),id)}
for(const [menu,items] of [['openMenu',['openFile','docPaste','sample']],['moreMenu',['rewriteSelection','docClear']]]){const m=head.slice(head.indexOf('id='+menu+' '));assert.match(m,/^id=\w+ class="export-menu doc-menu[^"]*" role=menu aria-label=[^>]+ hidden>/);for(const id of items)assert(m.slice(0,m.indexOf('</div>')).includes('<button id='+id+' role=menuitem'),id)}
assert.match(head,/id=moreMenuButton class="quiet doc-tool icon-tool" aria-label="More document actions" aria-haspopup=menu aria-expanded=false aria-controls=moreMenu /);
// Negative: no unlabeled icon-only buttons remain for the common actions.
for(const id of ['openFile','sample','docPaste','docCopy','docClear'])assert(!new RegExp('id='+id+' class="quiet icon-tool').test(head),id);
// The document name and counts sit in the editor footer, before the legend, not in the top bar.
const bar=html.slice(html.indexOf('<header class=toolbar>'),html.indexOf('</header>')),foot=html.slice(html.indexOf('<div class=editor-footer>'));
assert(!bar.includes('id=documentLabel')&&!bar.includes('id=stats'));assert.match(foot,/^<div class=editor-footer><span class=doc-id[^>]*><b id=documentLabel>[^<]*<\/b><small id=stats><\/small><\/span><span class=legend/);
e.source.value='One two three.\nFour.';e.source.oninput();assert.equal(e.stats.textContent,'4 words · 2 lines');assert.equal(e.documentLabel.textContent,'Pasted text');
// Edge cases: empty text shows no counts and the label No document, and single counts are singular.
e.source.value='';e.source.oninput();assert.equal(e.stats.textContent,'');assert.equal(e.documentLabel.textContent,'No document');e.source.value='Hello';e.source.oninput();assert.equal(e.stats.textContent,'1 word · 1 line');e.source.value=state('example');e.source.oninput();
assert(!html.includes('id=fileMenu'));assert(!html.slice(html.indexOf('<header class=toolbar>'),html.indexOf('</header>')).includes('id=exportShortcut'));
// The Export icon opens a menu: the main export for the open file, the other copy, Copy text, and Reports and options.
goRoute('review');e.exportShortcut.onclick({stopPropagation(){}});assert.equal(e.exportMenu.hidden,false);assert.equal(state('currentRoute'),'review');
assert.equal(e.exportMenuWord.hidden,true);assert.equal(e.exportMenuCopyKey.hidden,false);assert.equal(e.exportMenuCopyName.textContent,'docstylelens-reviewed.md');
workspaceKey({key:'Escape',target:{tagName:'BODY'},preventDefault(){}});assert.equal(e.exportMenu.hidden,true);
e.exportShortcut.onclick({stopPropagation(){}});e.exportMenuCopy.onclick();assert.equal(e.exportMenu.hidden,true);assert.match(e.toastMessage.textContent,/Exported docstylelens-reviewed\.md/);
e.exportShortcut.onclick({stopPropagation(){}});e.exportMenuMore.onclick();assert.equal(state('currentRoute'),'export');assert.equal(e.exportMenu.hidden,true);goRoute('review');
// Command+S or Ctrl+S runs the main export, even while typing in the text box.
e.toastMessage.textContent='';let saved=false;workspaceKey({key:'s',metaKey:true,target:{tagName:'TEXTAREA'},preventDefault(){saved=true}});assert(saved);assert.match(e.toastMessage.textContent,/Exported docstylelens-reviewed\.md/);
workspaceKey({key:'s',ctrlKey:true,shiftKey:true,target:{tagName:'BODY'},preventDefault(){throw Error('Shift+Ctrl+S is not the export shortcut')}});
// Rule status export lives in Coverage.
assert(html.indexOf('id=audit')>html.indexOf('id=viewCoverage'));assert(html.indexOf('id=audit')<html.indexOf('</section>',html.indexOf('id=viewCoverage')));
assert(!html.includes('id=filePanel'));

// Positive: the settings button names the style guide, and its tooltip lists every setting.
assert.equal(e.settingsSummary.textContent,'Microsoft');assert.equal(e.settingsButton.title,'Review settings: Microsoft · Technical · All products');assert.equal(e.settingsReset.hidden,true);
// The type of documentation has no checks of its own, so it's hidden and never named. With its switch on, it is shown and named.
assert.equal(e.docTypeRow.hidden,true);setDocType('api');assert.equal(e.settingsSummary.textContent,'Microsoft');vm.runInThisContext('docTypeChoice=true');setDocType('api');assert.equal(e.docTypeRow.hidden,false);
e.audience.value='general';e.vendor.value='AWS';e.vendor.onchange();
assert.equal(e.settingsSummary.textContent,'Microsoft · API · General audience · AWS');assert.equal(e.settingsReset.hidden,false);assert.match(e.settingsButton.title,/API Documentation · Microsoft · General · AWS/);
// Positive: a settings change makes Review content the primary action; reviewing makes it secondary again.
assert.equal(e.run.className,'primary');assert.equal(e.run.dataset.due,'true');
e.run.onclick();assert.equal(e.run.className,'');assert.equal(e.run.dataset.due,'false');
e.source.value+=' More text.';e.source.oninput();assert.equal(e.run.className,'primary');
setDocType('user');e.audience.value='technical';e.vendor.value='All';e.vendor.onchange();e.run.onclick();

// Positive: the settings menu opens, reports its state, and moves focus to the first setting.
e.settingsButton.onclick();assert.equal(e.settingsPanel.hidden,false);assert.equal(e.settingsButton.attrs['aria-expanded'],'true');
// Negative: review shortcuts are ignored while a menu is open.
const before=e.source.value;key('a');assert.equal(e.source.value,before);
// Exception: Escape closes the menu and returns focus to its button, even from inside a field.
focused='';key('Escape',{target:{tagName:'SELECT',blur(){}}});assert.equal(e.settingsPanel.hidden,true);assert.equal(e.settingsButton.attrs['aria-expanded'],'false');assert.equal(focused,'settingsButton');
// Negative: Escape with no menu open does nothing to the menus.
key('Escape');assert.equal(e.settingsPanel.hidden,true);
// Positive: the same button toggles its menu closed.
e.settingsButton.onclick();e.settingsButton.onclick();assert.equal(e.settingsPanel.hidden,true);

// Settings panel: the finish button closes the panel, and reviews again only when a change made the findings out of date.
e.settingsButton.onclick();assert.equal(e.settingsDone.textContent,'Done');let revision=state('result');e.settingsDone.onclick();assert.equal(e.settingsPanel.hidden,true);assert.equal(state('result'),revision);assert.equal(focused,'settingsButton');
e.settingsButton.onclick();e.audienceGeneral.onchange();assert.equal(e.audience.value,'general');assert.equal(e.audienceGeneral.checked,true);assert.equal(e.setAudience.value,'general');assert.equal(e.settingsDone.textContent,'Re-run review');
e.settingsDone.onclick();assert.equal(e.settingsPanel.hidden,true);assert.notEqual(state('result'),revision);assert.equal(state('result.audience'),'general');assert.equal(e.settingsDone.textContent,'Done');
// Reset restores the five settings of the panel and nothing else, such as protected names and team conventions.
e.docApi.onchange();e.guideGoogle.onchange({target:{checked:true}});e.guideFirst.onchange({target:{value:'Google'}});e.vendor.value='Azure';e.vendor.onchange();e.termInput.value='KeepMe';e.addTerm.onclick();const conventions=state('organizationDraft.enabledRules.length');
e.settingsReset.onclick();assert.deepEqual(state('[docType,guidesOn.join(),guidePreferred]'),['user','Microsoft','Microsoft']);assert.equal(e.audience.value,'technical');assert.equal(e.vendor.value,'All');assert.equal(e.settingsReset.hidden,true);
assert.deepEqual(state('sessionTerms'),['KeepMe']);assert.equal(state('organizationDraft.enabledRules.length'),conventions);vm.runInThisContext("sessionTerms.length=0");e.run.onclick();
// Exception: with nothing reviewed yet, a change leaves the button as Done.
e.docClear.onclick();e.docApi.onchange();assert.equal(e.settingsDone.textContent,'Done');assert.equal(e.docTypeHelp.hidden,false);e.settingsReset.onclick();assert.equal(e.docTypeHelp.hidden,true);e.sample.onclick();e.run.onclick();vm.runInThisContext('docTypeChoice=false');settingsPanel();
// Each choice in the panel explains itself, and guides that can't be used aren't there.
{const panel=html.slice(html.indexOf('<div id=settingsPanel '),html.indexOf('<span class=privacy-badge'));assert.equal((panel.match(/<label class=choice>/g)||[]).length,6);assert.equal((panel.match(/<label class=choice>.*?<b>[^<]+<\/b><small>[^<]+<\/small>/g)||[]).length,6);assert(!/Planned| disabled/.test(panel))}

// Positive: document actions work directly, and close an open settings panel first.
e.settingsButton.onclick();e.sample.onclick();assert.equal(e.settingsPanel.hidden,true);assert.equal(e.source.value,state('example'));assert.equal(e.documentLabel.textContent,'Sample document');
let picked=false;e.file.click=()=>{picked=true};e.openFile.onclick();assert.equal(picked,true);
assert.equal(e.docClear.onclick(),true);assert.equal(e.source.value,'');assert.equal(e.docCopy.disabled,true);assert.equal(e.docClear.disabled,true);
// The Settings link closes the menu before navigating.
e.settingsButton.onclick();e.settingsLink.onclick();assert.equal(e.settingsPanel.hidden,true);
// The startup message stays in the page for assistive technology.
assert.match(e.boot.textContent,/^Ready/);assert.equal(e.boot.className,'ready-status');
// Escape in a search box clears the text and shows all results again; an empty box or another field only loses focus.
{let blurred=0,ran=0;const box={tagName:'INPUT',type:'search',value:'zzz',oninput(){ran++},blur(){blurred++}};
key('Escape',{target:box});assert.equal(box.value,'');assert.equal(ran,1);assert.equal(blurred,1);key('Escape',{target:box});assert.equal(ran,1);
const field={tagName:'INPUT',type:'text',value:'kept',oninput(){ran++},blur(){}};key('Escape',{target:field});assert.equal(field.value,'kept');assert.equal(ran,1)}
console.log('Top bar settings, document actions, Escape handling, and review-due state checks passed.');
