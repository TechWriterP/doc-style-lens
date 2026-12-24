'use strict';
// Help view and on-screen tour (simulated DOM). Help: the guide pages are embedded, every in-guide link resolves, page
// and topic addresses open the right place, unknown addresses fall back to the first page, and Markdown in a guide page
// can't inject markup or script links. Tour: it is offered once in the start panel, never starts by itself, uses the
// sample only for an empty document and clears it afterward, never replaces a writer's document, pauses page
// shortcuts while it runs, and remembers that it was seen only when settings are remembered.
// Real-browser placement, focus, and keyboard checks are in browser-test.cjs.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),{execFileSync}=require('node:child_process');
const htmlPath=process.argv[2]||'docstylelens.html',html=fs.readFileSync(htmlPath,'utf8'),KEY='docstylelens.settings';
function memoryStore(initial){const data=new Map(initial?[[KEY,initial]]:[]);return {data,getItem:k=>data.has(k)?data.get(k):null,setItem(k,v){data.set(k,String(v))},removeItem(k){data.delete(k)}}}
function load({store}={}){
 const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3])),elements={};
 const document={documentElement:{dataset:{}},getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,attrs:{},
  setAttribute(n,v){this.attrs[n]=v},getAttribute(n){return this.attrs[n]},focus(){this.focused=(this.focused||0)+1},setSelectionRange(){},
  showModal(){this.open=true},close(){this.open=false}}:null,createElement:()=>({click(){}}),querySelector:()=>null};
 const sandbox={document,confirm:()=>{sandbox.confirms++;return true},confirms:0,console,setTimeout,clearTimeout,TextEncoder,TextDecoder,URL,Blob,structuredClone,queueMicrotask,atob,btoa,addEventListener(){}};
 if(store)sandbox.localStorage=store;
 const ctx=vm.createContext(sandbox);vm.runInContext(html.split('<script>')[1].split('</script>')[0],ctx);
 return {e:new Proxy({},{get:(_,k)=>document.getElementById(k)}),ctx,run:code=>{const v=vm.runInContext(code,ctx);return v&&typeof v==="object"&&!(typeof v==="function")?JSON.parse(JSON.stringify(v)):v},raw:code=>vm.runInContext(code,ctx)};
}

// ---------- Help ----------
{const p=load(),{e,run}=p;
 const pages=run('Help.pages.map(x=>({slug:x.slug,title:x.title,topics:Help.topics(x).map(t=>t.id)}))');
 // Positive: the eight guide pages are embedded in file order, and the number prefix is left out of the address.
 assert.deepEqual(pages.map(x=>x.slug),['get-started','review-a-document','fix-findings','create-documentation','save-and-export','go-further','customize-reviews','reference']);
 for(const x of pages){assert(x.topics.length>=2,x.slug+' has topics');assert.equal(new Set(x.topics).size,x.topics.length,x.slug+' topic IDs are unique')}
 // The Help button in the rail opens the view on the first page, with its topics listed.
 e.navHelp.onclick();assert.equal(e.viewHelp.hidden,false);assert.equal(e.viewReview.hidden,true);assert.equal(e.navHelp.className,'nav-current');
 assert.match(e.helpPage.innerHTML,/<h2 class=help-title tabindex=-1>Get started<\/h2>/);assert.match(e.helpNav.innerHTML,/href="#help\/get-started" aria-current=page/);
 assert.match(e.helpNav.innerHTML,/href="#help\/get-started\/take-the-tour"/);assert.match(e.helpPager.innerHTML,/href="#help\/review-a-document"/);
 // Every in-guide link points to a view or to a page and topic that exist.
 const routes=Object.keys(run('routes')),known=new Set(pages.flatMap(x=>[x.slug,...x.topics.map(t=>x.slug+'/'+t)]));
 for(const x of pages){run(`Help.show(['${x.slug}'])`);
  for(const [,href] of e.helpPage.innerHTML.matchAll(/<a href="#([^"]+)"/g)){
   if(href.startsWith('help/'))assert(known.has(href.slice(5)),x.slug+' links to a missing guide place: #'+href);
   else assert(routes.includes(href),x.slug+' links to a missing view: #'+href);
  }
  assert(!/<h1/.test(e.helpPage.innerHTML),'guide pages leave the h1 to the view');
 }
 // A page address and a topic address open that page; the topic heading gets an ID that the address names.
 run("showRoute('help/fix-findings/accept-a-suggestion')");assert.equal(run('Help.current.slug'),'fix-findings');assert.equal(e.viewHelp.hidden,false);
 assert.match(e.helpPage.innerHTML,/<h3 id="help-fix-findings-accept-a-suggestion" tabindex=-1>Accept a suggestion<\/h3>/);
 assert.equal(run("document.title"),'Help · Doc Style Lens');
 // Exception: an unknown page opens the first page, and an unknown topic leaves the page at its top.
 run("showRoute('help/no-such-page')");assert.equal(run('Help.current.slug'),'get-started');
 run("showRoute('help/reference/no-such-topic')");assert.equal(run('Help.current.slug'),'reference');
 // Negative: raw HTML and unsafe link schemes in a guide page are shown as text, never as markup or live links.
 run("Help.pages.push({slug:'unsafe',title:'Unsafe',markdown:'# Unsafe\\n\\n## Topic\\n\\n<script>alert(1)</script>\\n\\n[bad](javascript:alert(1)) [rel](other.md) ![img](https://example.org/x.png)'});Help.show(['unsafe'])");
 assert(!/<script/i.test(e.helpPage.innerHTML));assert(!/javascript:/i.test(e.helpPage.innerHTML));assert(!/<img/i.test(e.helpPage.innerHTML));assert(!/href="other\.md"/.test(e.helpPage.innerHTML));
 assert.match(e.helpPage.innerHTML,/&lt;script&gt;/);
 // Help leaves the review alone.
 e.navWorkspace.onclick();assert.equal(e.viewHelp.hidden,true);assert.equal(e.viewReview.hidden,false);
}
// The guide is for writers: it has no developer instructions, and it describes the controls by their labels.
{const guide=fs.readdirSync(path.join(__dirname,'guide')).filter(f=>f.endsWith('.md'));assert.equal(guide.length,8);
 for(const f of guide){const text=fs.readFileSync(path.join(__dirname,'guide',f),'utf8');
  assert(!/verify\.py|compile\.py|node cli\.js|inventory\.json/.test(text),f+' has developer instructions');
  // Dogfooding: each guide page passes this app's own review with the default software profile.
  const report=JSON.parse(execFileSync(process.execPath,[path.join(__dirname,'cli.js'),path.join(__dirname,'guide',f)],{encoding:'utf8'}));
  assert.deepEqual(report.findings.map(x=>x.id+' line '+x.line),[],f+' has style findings');
 }
}

// ---------- Tour ----------
{const store=memoryStore(),p=load({store}),{e,run}=p;
 // Positive: the app opens empty, and the start panel offers the tour once. Nothing starts by itself.
 assert.equal(run('tourActive()'),false);assert.equal(e.tourDialog.open,undefined);
 assert.match(e.cards.innerHTML,/data-start=tour>Take the tour</);assert.match(e.cards.innerHTML,/data-start=notour>Not now</);
 // Starting it on an empty document loads the sample so that steps can point at real findings.
 e.cards.onclick({target:{dataset:{start:'tour'}}});
 assert.equal(run('tourActive()'),true);assert.equal(e.tourDialog.open,true);assert.equal(run('src.value===example'),true);assert.equal(run('result.findings.length'),17);
 assert.equal(e.tourCount.textContent,'Step 1 of 8');assert.equal(e.tourTitle.textContent,'Find your way around');assert.equal(e.tourBack.disabled,true);
 assert.match(e.tourLive.textContent,/^Step 1 of 8\. Find your way around\.$/);assert.equal(e.tourHelp.hidden,true);assert.equal(e.tourSkip.hidden,false);
 // Page shortcuts wait while the tour runs: J would otherwise select a finding, and Command+S would export.
 const before=run('activeKey');let prevented=0;p.raw('workspaceKey')({key:'j',target:{},preventDefault(){}});assert.equal(run('activeKey'),before);
 p.raw('workspaceKey')({key:'s',metaKey:true,target:{},preventDefault(){prevented++}});assert.equal(prevented,1);
 // The steps follow the script, and the arrow keys move between them.
 const titles=[e.tourTitle.textContent];
 for(let i=1;i<8;i++){e.tourNext.onclick();titles.push(e.tourTitle.textContent);
  if(i===3)assert.equal(run('docMode'),'review','the findings step shows the underlines');
  if(i===4)assert(run('activeKey'),'the actions step selects a finding');
 }
 assert.deepEqual(titles,['Find your way around','Bring in your content','Choose what to check','Read the findings','Fix or skip a finding','Edit and compare','Save your work','You’re ready']);
 assert.equal(e.tourNext.textContent,'Done');assert.equal(e.tourHelp.hidden,false);assert.equal(e.tourSkip.hidden,true);assert.match(e.tourText.innerHTML,/The sample document closes when you finish/);
 run('tourGo(-1)');assert.equal(e.tourTitle.textContent,'Save your work');run('tourGo(1)');
 // Done closes the tour, clears the sample again, and remembers that the tour was seen.
 e.tourNext.onclick();assert.equal(run('tourActive()'),false);assert.equal(e.tourDialog.open,false);assert.equal(run('src.value'),'');assert.equal(run('result'),null);
 assert.match(e.toastMessage.textContent,/Tour finished/);assert.equal(JSON.parse(store.getItem(KEY)).tourSeen,true);
 assert(!/data-start=tour/.test(e.cards.innerHTML),'the offer is not shown again');assert.equal(p.ctx.confirms,0,'clearing the unchanged sample needs no confirmation');
 // Replaying from the shortcuts list works after the tour was seen; Skip closes it at once.
 e.shortcutTour.onclick();assert.equal(run('tourActive()'),true);e.tourNext.onclick();e.tourSkip.onclick();assert.equal(run('tourActive()'),false);assert.equal(run('src.value'),'');
 // A reload with the same storage keeps the offer hidden.
 const again=load({store});assert(!/data-start=tour/.test(again.e.cards.innerHTML));
}
// Negative: the tour never replaces the writer's document. It shows it as it is and restores the mode and selection.
{const p=load(),{e,run}=p;
 run("src.value='Click on the Save button.\\n';src.oninput?.();run();setDocMode('edit');setPreview(true,'write')");
 const text=run('src.value'),findings=run('result.findings.length');assert(findings>0);
 e.helpTour.onclick();assert.equal(run('tourActive()'),true);assert.equal(run('src.value'),text);
 for(let i=0;i<4;i++)e.tourNext.onclick();assert(run('activeKey'));
 assert.equal(e.tourHelp.hidden,true,'Open Help shows only on the last step');
 e.tourSkip.onclick();assert.equal(run('tourActive()'),false);assert.equal(run('src.value'),text);assert.equal(run('result.findings.length'),findings);
 assert.equal(run('docMode'),'edit');assert.equal(run('previewOn'),true);assert.equal(run("activeKey"),'');
 assert.match(e.tourText.innerHTML,/./);
 // Open Help on the last step closes the tour and opens Help.
 e.helpTour.onclick();for(let i=0;i<7;i++)e.tourNext.onclick();assert.match(e.tourText.innerHTML,/Your document is just as you left it/);
 e.tourHelp.onclick();assert.equal(run('tourActive()'),false);assert.equal(e.viewHelp.hidden,false);
 // An Escape or any other close of the dialog ends the tour the same way.
 run("startTour()");assert.equal(run('tourActive()'),true);run("tourClose()");assert.equal(run('tourActive()'),false);assert.equal(run('src.value'),text);
}
// Not now hides the offer; with Remember settings off, the choice lasts for this page only.
{const store=memoryStore(JSON.stringify({version:1,remember:false})),p=load({store}),{e,run}=p;
 assert.match(e.cards.innerHTML,/data-start=tour/);e.cards.onclick({target:{dataset:{start:'notour'}}});
 assert.equal(run('tourSeen'),true);assert(!/data-start=tour/.test(e.cards.innerHTML));assert.equal(run('tourActive()'),false);
 assert.equal(JSON.parse(store.getItem(KEY)).tourSeen,undefined,'nothing is remembered when the setting is off');
 assert.match(load({store}).e.cards.innerHTML,/data-start=tour/);
}
// Exception: a stored value that isn't true or false is ignored, so the offer still appears.
{const store=memoryStore(JSON.stringify({version:1,remember:true,tourSeen:'yes'}));assert.match(load({store}).e.cards.innerHTML,/data-start=tour/)}
assert(html.includes('<dialog id=tourDialog class=tour aria-labelledby=tourTitle aria-describedby=tourText>'));assert(!html.includes('HELP_PAGES')&&!html.includes('TOUR_UI_CODE'));
console.log('Help view, guide links and safety, guide style, tour offer, steps, restore, shortcuts pause, and remembered tour checks passed.');
