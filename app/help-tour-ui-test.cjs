'use strict';
// Help view and on-screen tour (simulated DOM). Help: the guide pages are embedded, every in-guide link resolves, page
// and topic addresses open the right place, unknown addresses fall back to the Help home page, search finds topics
// safely, callouts, keycaps, and Show me buttons render, and Markdown in a guide page can't inject markup or script links. Tour: it is offered once in the start panel, never starts by itself, uses the
// sample only for an empty document and clears it afterward, never replaces a writer's document, pauses page
// shortcuts while it runs, and remembers that it was seen only when settings are remembered.
// Real-browser placement, focus, and keyboard checks are in browser-test.cjs.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),{execFileSync}=require('node:child_process');
const htmlPath=process.argv[2]||'docstylelens.html',html=fs.readFileSync(htmlPath,'utf8'),KEY='docstylelens.settings';
// The Help home page shows the release version from compile.py, as MAJOR.MINOR.PATCH, and no unfilled placeholder.
{const v=html.match(/<p class=help-version>Doc Style Lens <span id=appVersion>([^<]+)<\/span><\/p>/);if(!v||!/^\d+\.\d+\.\d+(-dev)?$/.test(v[1])||html.includes('APP_VERSION'))throw new Error('Help version');
 const declared=fs.readFileSync('compile.py','utf8').match(/^VERSION='([^']+)'/m)[1];if(v[1]!==declared)throw new Error('Help version differs from compile.py')}
function memoryStore(initial){const data=new Map(initial?[[KEY,initial]]:[]);return {data,getItem:k=>data.has(k)?data.get(k):null,setItem(k,v){data.set(k,String(v))},removeItem(k){data.delete(k)}}}
function load({store}={}){
 const ids=new Set([...html.split('<script>')[0].matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)].map(m=>m[1]||m[2]||m[3])),elements={};
 const document={documentElement:{dataset:{}},getElementById:k=>ids.has(k)?elements[k]??={value:k==='vendor'?'All':'',dataset:{},selectedIndex:0,checked:false,selectionStart:0,selectionEnd:0,attrs:{},
  setAttribute(n,v){this.attrs[n]=v},getAttribute(n){return this.attrs[n]},focus(){this.focused=(this.focused||0)+1},setSelectionRange(){},
  showModal(){this.open=true},close(){this.open=false}}:null,createElement:()=>({click(){}}),querySelector:()=>null,listeners:{},addEventListener(t,f){(this.listeners[t]??=[]).push(f)}};
 const sandbox={document,confirm:()=>{sandbox.confirms++;return true},confirms:0,console,setTimeout,clearTimeout,TextEncoder,TextDecoder,URL,Blob,structuredClone,queueMicrotask,atob,btoa,addEventListener(){}};
 if(store)sandbox.localStorage=store;
 const ctx=vm.createContext(sandbox);vm.runInContext(html.split('<script>')[1].split('</script>')[0],ctx);
 return {e:new Proxy({},{get:(_,k)=>document.getElementById(k)}),ctx,run:code=>{const v=vm.runInContext(code,ctx);return v&&typeof v==="object"&&!(typeof v==="function")?JSON.parse(JSON.stringify(v)):v},raw:code=>vm.runInContext(code,ctx)};
}

// ---------- Help ----------
{const p=load(),{e,run}=p;
 const pages=run('Help.pages.map(x=>({slug:x.slug,title:x.title,lead:Help.lead(x),topics:Help.topics(x).map(t=>t.id)}))');
 // Positive: the eight guide pages are embedded in file order, and the number prefix is left out of the address.
 assert.deepEqual(pages.map(x=>x.slug),['get-started','review-a-document','review-an-api-file','fix-findings','create-documentation','save-and-export','go-further','customize-reviews','reference']);
 for(const x of pages){assert(x.topics.length>=2,x.slug+' has topics');assert.equal(new Set(x.topics).size,x.topics.length,x.slug+' topic IDs are unique');
  assert(x.lead.length>20&&x.lead.length<160&&/\.$/.test(x.lead),x.slug+' starts with a one-sentence lead for its task card: '+x.lead)}
 const known=new Set(pages.flatMap(x=>[x.slug,...x.topics.map(t=>x.slug+'/'+t)]));
 // The Help button in the rail opens the Help home page: search, a task card for each page, and popular topics.
 e.navHelp.onclick();assert.equal(e.viewHelp.hidden,false);assert.equal(e.viewReview.hidden,true);assert.equal(e.navHelp.className,'nav-current');
 assert.equal(e.helpHome.hidden,false);assert.equal(e.helpArticle.hidden,true);assert.equal(e.helpBrowse.hidden,false);assert.equal(e.helpResults.hidden,true);
 assert.equal([...e.helpCards.innerHTML.matchAll(/<li><a href="#help\/([^"]+)">/g)].map(m=>m[1]).join(),pages.map(x=>x.slug).join());
 assert(e.helpCards.innerHTML.includes(pages[4].lead.replaceAll("'",'&#39;').replaceAll('"','&quot;')),'cards show the page lead');
 const popular=[...e.helpPopular.innerHTML.matchAll(/href="#help\/([^"]+)"/g)].map(m=>m[1]);
 assert.equal(popular.length,4);for(const x of popular)assert(known.has(x),'popular topic exists: '+x);
 // Search: matches topic titles and text, every word must match, and title matches come first.
 const find=q=>{e.helpSearch.value=q;e.helpSearch.oninput();return [...e.helpResultList.innerHTML.matchAll(/<a href="#help\/([^"]+)"><strong>([^<]+)/g)].map(m=>m[1])};
 let hits=find('word');assert.equal(e.helpBrowse.hidden,true);assert.equal(e.helpResults.hidden,false);
 assert(hits.includes('save-and-export/export-a-word-copy-with-tracked-changes'));assert.match(e.helpCount.textContent,/^\d+ topics match\.$/);
 hits=find('Tracked   CHANGES');assert.equal(hits[0],'save-and-export/export-a-word-copy-with-tracked-changes','title matches rank first, in any case');
 assert.match(e.helpResultList.innerHTML,/<mark>tracked<\/mark>/i);for(const x of hits)assert(known.has(x),'result exists: '+x);
 hits=find('keyboard shortcuts');assert.equal(hits[0],'reference/keyboard-shortcuts');
 // Negative: no match says so; markup in the query is never inserted as markup.
 assert.deepEqual(find('zzqx'),[]);assert.match(e.helpCount.textContent,/^No topics match/);
 find('<img src=x onerror=alert(1)>');assert(!/<img/i.test(e.helpResultList.innerHTML));
 hits=find('export <b>');assert(!/<b>/.test(e.helpResultList.innerHTML.replace(/<\/?(?:strong|span|mark|li|a)\b[^>]*>/g,'')));
 // Exception: an empty or blank query shows the task cards again.
 find('   ');assert.equal(e.helpBrowse.hidden,false);assert.equal(e.helpResults.hidden,true);assert.equal(e.helpCount.textContent,'');
 // A page opens with a breadcrumb, its title as the only h1, a lead, the contents list, On this page, and the pager.
 run("showRoute('help/get-started')");assert.equal(e.helpHome.hidden,true);assert.equal(e.helpArticle.hidden,false);
 assert.match(e.helpPage.innerHTML,/^<nav class=help-crumbs aria-label=Breadcrumb><a href="#help">Help<\/a>/);
 assert.match(e.helpPage.innerHTML,/<h1 class=help-title tabindex=-1>Get started<\/h1>\n<p class=help-lead>Learn what/);
 assert.match(e.helpNav.innerHTML,/href="#help\/get-started" aria-current=page/);assert.match(e.helpNav.innerHTML,/href="#help">← Help home/);
 assert.match(e.helpToc.innerHTML,/href="#help\/get-started\/take-the-tour" data-topic="take-the-tour"/);assert.match(e.helpPager.innerHTML,/href="#help\/review-a-document"><small>Next<\/small>/);
 // Every in-guide link points to a view or to a page and topic that exist, and every Show me names a known control.
 const routes=Object.keys(run('routes')),controls=Object.keys(run('SHOW_ME'));let shows=0;
 for(const x of pages){run(`Help.show(['${x.slug}'])`);
  for(const [,href] of e.helpPage.innerHTML.matchAll(/<a href="#([^"]+)"/g)){
   if(href.startsWith('help/'))assert(known.has(href.slice(5)),x.slug+' links to a missing guide place: #'+href);
   else assert(routes.includes(href),x.slug+' links to a missing view: #'+href);
  }
  for(const [,name] of e.helpPage.innerHTML.matchAll(/data-show="([^"]+)"/g)){shows++;assert(controls.includes(name),x.slug+' shows a missing control: '+name)}
  assert.equal((e.helpPage.innerHTML.match(/<h1/g)||[]).length,1,'one h1 on '+x.slug);
  assert(!/\+\+|\[!(NOTE|TIP|IMPORTANT)\]|#show\//.test(e.helpPage.innerHTML),x.slug+' has unrendered guide syntax');
 }
 assert(shows>=5,'the guide has Show me buttons');
 // Callouts and keycaps.
 run("Help.show(['save-and-export'])");
 assert.match(e.helpPage.innerHTML,/<div class="help-callout is-important" role=note><p class=help-callout-label><svg [^>]*>.*?<\/svg>Important<\/p><p>Doc Style Lens doesn/);
 assert.match(e.helpPage.innerHTML,/<kbd>Ctrl<\/kbd>\+<kbd>S<\/kbd>/);assert.match(e.helpPage.innerHTML,/class="help-callout is-note"/);
 assert.match(e.helpPage.innerHTML,/<button type=button class="link-button help-show" data-show="export">Show me<\/button>/);
 // A topic address opens that page; the topic heading gets an ID that the address names, and On this page marks it.
 run("showRoute('help/fix-findings/accept-a-suggestion')");assert.equal(run('Help.current.slug'),'fix-findings');assert.equal(e.viewHelp.hidden,false);
 assert.match(e.helpPage.innerHTML,/<h2 id="help-fix-findings-accept-a-suggestion" tabindex=-1>Accept a suggestion<\/h2>/);
 assert.equal(run("document.title"),'Help · Doc Style Lens');
 // Exception: an unknown page opens the Help home page, and an unknown topic leaves the page at its top.
 run("showRoute('help/no-such-page')");assert.equal(run('Help.current'),null);assert.equal(e.helpHome.hidden,false);assert.equal(e.helpArticle.hidden,true);
 run("showRoute('help/reference/no-such-topic')");assert.equal(run('Help.current.slug'),'reference');
 // Negative: raw HTML, unsafe link schemes, unknown controls, and unknown callout types are shown as text.
 run("Help.pages.push({slug:'unsafe',title:'Unsafe',markdown:'# Unsafe\\n\\n## Topic\\n\\n<script>alert(1)</script>\\n\\n[bad](javascript:alert(1)) [rel](other.md) ![img](https://example.org/x.png) [Show me](#show/nope) ++<b>x</b>++\\n\\n> [!WARNING]\\n> Plain quote'});Help.show(['unsafe'])");
 assert(!/<script/i.test(e.helpPage.innerHTML));assert(!/javascript:/i.test(e.helpPage.innerHTML));assert(!/<img/i.test(e.helpPage.innerHTML));assert(!/href="other\.md"/.test(e.helpPage.innerHTML));
 assert.match(e.helpPage.innerHTML,/&lt;script&gt;/);assert(!/data-show/.test(e.helpPage.innerHTML),'unknown Show me control');assert(!/<b>/.test(e.helpPage.innerHTML));
 assert.match(e.helpPage.innerHTML,/<blockquote>\n<p>\[!WARNING\]/);assert(!/help-callout/.test(e.helpPage.innerHTML));
 // Help leaves the review alone.
 e.navWorkspace.onclick();assert.equal(e.viewHelp.hidden,true);assert.equal(e.viewReview.hidden,false);
}
// Help for this view: the top bar's help link opens the guide topic for the open view, and every view but Help has one.
{const p=load(),{e,run}=p;
 const known=new Set(run('Help.pages.flatMap(x=>[x.slug,...Help.topics(x).map(t=>x.slug+"/"+t.id)])'));
 const views=Object.keys(run('routes')).filter(v=>v!=='help');
 // Positive: each view points to an existing page or topic, named in the link's label.
 for(const v of views){run(`showRoute('${v}')`);
  const href=e.contextHelp.getAttribute('href');assert.equal(e.contextHelp.hidden,false,v+' has a help link');
  assert(href.startsWith('#help/')&&known.has(href.slice(6)),v+' help link points to a guide place: '+href);
  assert.match(e.contextHelp.getAttribute('aria-label'),/^Help for this view: \S/);
 }
 run("showRoute('coverage')");assert.equal(e.contextHelp.getAttribute('href'),'#help/go-further/see-what-was-checked');assert.equal(e.contextHelp.getAttribute('aria-label'),'Help for this view: See what was checked');
 run("showRoute('review')");assert.equal(e.contextHelp.getAttribute('aria-label'),'Help for this view: Review a document');
 // Exception: Help itself has no link to itself. Negative: an unknown route leaves the link as it was.
 run("showRoute('help')");assert.equal(e.contextHelp.hidden,true);
 run("showRoute('settings')");run("showRoute('no-such-view')");assert.equal(e.contextHelp.getAttribute('href'),'#help/customize-reviews');assert.equal(e.contextHelp.hidden,false);
}
// View tours: every view but Review (the main tour) and Help has one, with a Tour button at the bottom of the view and a button on Help home.
{const store=memoryStore(),p=load({store}),{e,run}=p;
 const views=Object.keys(run('routes')).filter(v=>v!=='review'&&v!=='help');
 assert.deepEqual(Object.keys(run('VIEW_TOURS')).sort(),views.sort(),'each view has a tour');
 for(const v of views){
  // The view's own section, counting nested sections (Create has some).
  const start=html.indexOf('<section id='+run(`routes['${v}'][1]`));let depth=0,end=start;
  for(const m of html.slice(start).matchAll(/<section\b|<\/section>/g)){depth+=m[0]==='<section'?1:-1;if(!depth){end=start+m.index;break}}
  const section=html.slice(start,end);
  assert(html.includes('<li><button data-view-tour='+v+'>'),v+' is listed under View tours on Help home');
  assert(html.includes('<ul aria-labelledby=helpToursTitle><li><button data-view-tour=review>Review</button>'),'Help home lists Review first');
  // The view ends with a footer that holds only its Tour button, styled like Review's, which opens the tour picker.
  const foot=section.slice(section.lastIndexOf('<footer class=view-foot>'));
  assert.match(foot,new RegExp('^<footer class=view-foot><button class="link-button tour-button" data-tour-menu='+v+' aria-haspopup=dialog aria-expanded=false aria-controls=tourMenu><svg[^>]*>.*?</svg>Tour</button></footer>\\s*$'),v+' ends with a footer that holds its Tour button');
  assert.deepEqual([...section.matchAll(/data-tour-menu=(\w+)/g)].map(m=>m[1]),[v],v+' has exactly one Tour button');
  assert(!/data-view-tour=|class=view-tour/.test(section),v+' has no list of tours and no Tour button under its title');
  // Every selector that a step names exists in the page.
  const sels=run(`VIEW_TOURS['${v}'].steps.flatMap(s=>s.target.toString().match(/'[#.][^']+'/g)||[]).map(x=>x.slice(1,-1))`);
  assert(sels.length>=3,v+' names its targets');
  for(const sel of sels)for(const [,kind,name] of sel.matchAll(/([#.])([\w-]+)/g))
   assert(kind==='#'?new RegExp('\\bid='+name+'\\b').test(html):new RegExp('class=(?:"[^"]*\\b'+name+'\\b[^"]*"|'+name+'\\b)').test(html),v+' targets a missing '+kind+name);
 }
 // Positive: a view tour opens its view, counts its own steps, and Done ends it without counting as the main tour.
 run("showRoute('create')");assert.equal(run("startTour('create')"),true);assert.equal(run('currentRoute'),'create');assert.equal(e.tourCount.textContent,'Create · Step 1 of 4');
 assert.match(e.tourLive.textContent,/^Create tour\. Step 1 of 4\. /);assert.equal(e.tourHelp.hidden,true);
 const titles=[e.tourTitle.textContent];for(let i=1;i<4;i++){e.tourNext.onclick();titles.push(e.tourTitle.textContent)}
 assert.deepEqual(titles,['Start or open a draft','Format as you write','Markdown and rich text','Review the draft']);
 assert.equal(e.tourNext.textContent,'Done');assert.equal(e.tourHelp.hidden,true,'Open Help is only for the main tour');
 e.tourNext.onclick();assert.equal(run('tourActive()'),false);assert.equal(run('currentRoute'),'create');assert.equal(run('tourSeen'),false);assert.equal(store.getItem(KEY),null);
 // Coverage and AI use the sample for an empty document and clear it at the end.
 run("startTour('coverage')");assert.equal(run('src.value===example'),true);assert.equal(run('result.findings.length'),17);assert.equal(e.tourCount.textContent,'Coverage · Step 1 of 4');
 run('tourClose()');assert.equal(run('src.value'),'');assert.equal(run('result'),null);
 run("startTour('export')");assert.equal(run('src.value'),'','Export doesn’t need the sample');run('tourClose()');
 // Exception: a document that hasn't been reviewed gets one step that says so, and the document stays.
 run("src.value='Click on the Save button.\\n'");run("startTour('ai')");
 assert.deepEqual([e.tourCount.textContent,e.tourTitle.textContent],['AI · Step 1 of 1','Review your document first']);assert.match(e.tourText.innerHTML,/The AI view works with the last review/);
 assert.equal(run("startTour('rules')"),false,'not during another tour');run('tourClose()');assert.equal(run('src.value'),'Click on the Save button.\n');
 // Negative: unknown or inherited names, and Review and Help, start nothing.
 for(const name of ['nope','constructor','help'])assert.equal(run(`startTour('${name}')`),false,name);
 assert.equal(run('tourActive()'),false);
}
// Review's tour is the main tour: the Tour button in the findings shortcut bar, and Review in every View tours list.
{const p=load(),{e,run}=p;
 assert.match(html,/<div class=shortcut-bar>.*<button id=reviewTour class="link-button tour-button" data-tour-menu=review aria-haspopup=dialog aria-expanded=false aria-controls=tourMenu><svg[^>]*>.*?<\/svg>Tour<\/button><button id=showShortcuts/);
 // Every Tour button looks the same as Review's: the same classes, icon, and label.
 const tourButtons=[...html.matchAll(/<button (?:id=reviewTour )?class="link-button tour-button" data-tour-menu=\w+ aria-haspopup=dialog aria-expanded=false aria-controls=tourMenu>(<svg[^>]*>.*?<\/svg>Tour)<\/button>/g)].map(m=>m[1]);
 assert.equal(tourButtons.length,9,'nine Tour buttons');assert.equal(new Set(tourButtons).size,1,'every Tour button has the same icon and label');
 assert.equal(run("startTour('review')"),true);assert.equal(e.tourCount.textContent,'Step 1 of 8','Review starts the main tour');assert.equal(run('currentRoute'),'review');
 for(let i=0;i<7;i++)e.tourNext.onclick();assert.equal(e.tourHelp.hidden,false,'the main tour keeps Open Help');e.tourNext.onclick();
 assert.equal(run('tourSeen'),true,'taking it from Review counts as the main tour');assert.equal(run('src.value'),'');
}
// The tour picker: each view's Tour button opens it with that view's tour chosen, and any tour can be started from it.
{const p=load(),{e,run,raw}=p;
 const order=['review','api','create','export','ai','coverage','rules','quiz','settings'];
 const menu=html.match(/<div id=tourMenu [^]*?<\/form><\/div>/)?.[0]||'';
 assert(menu.startsWith('<div id=tourMenu class=tour-menu role=dialog aria-labelledby=tourMenuTitle hidden><form id=tourMenuForm><fieldset><legend id=tourMenuTitle>Choose a tour</legend>'),'the picker is a labeled dialog with a radio group');
 assert.deepEqual([...menu.matchAll(/<input type=radio name=tourView value=(\w+)>/g)].map(m=>m[1]),order,'the picker lists every tour in rail order');
 assert.deepEqual([...html.matchAll(/data-tour-menu=(\w+)/g)].map(m=>m[1]).sort(),[...order].sort(),'every view but Help has one Tour button');
 const radios=order.map(value=>({value,checked:false,focus(){this.focused=true}}));
 e.tourMenu.querySelectorAll=()=>radios;e.tourMenu.contains=x=>radios.includes(x);
 const button=v=>({dataset:{tourMenu:v},attrs:{},setAttribute(n,x){this.attrs[n]=x},focus(){this.focused=(this.focused||0)+1},getBoundingClientRect:()=>({left:900,top:860,bottom:880})});
 const click=target=>raw('document').listeners.click.forEach(f=>f({target:{closest:s=>s==='button[data-tour-menu]'?target:null}}));
 // Positive: the open view's tour is chosen, the button says the picker is open, and focus moves to the chosen tour.
 const coverage=button('coverage');click(coverage);
 assert.equal(e.tourMenu.hidden,false);assert.equal(coverage.attrs['aria-expanded'],'true');
 assert.deepEqual(radios.filter(r=>r.checked).map(r=>r.value),['coverage']);assert.equal(radios[5].focused,true);
 // Choosing another tour and clicking Start tour starts that tour, after focus goes back to the Tour button.
 radios[5].checked=false;radios[6].checked=true;e.tourMenuForm.onsubmit({preventDefault(){}});
 assert.equal(e.tourMenu.hidden,true);assert.equal(coverage.attrs['aria-expanded'],'false');assert.equal(coverage.focused,1);
 assert.equal(run('tourActive()'),true);assert.equal(run('currentRoute'),'rules');assert.equal(e.tourCount.textContent,'Rules · Step 1 of 5');
 // Negative: the picker doesn't open during a tour.
 click(button('create'));assert.equal(e.tourMenu.hidden,true,'no picker during a tour');run('tourClose()');
 // Review's button chooses the main tour; Start tour without a change starts it.
 const review=button('review');click(review);assert.deepEqual(radios.filter(r=>r.checked).map(r=>r.value),['review']);
 e.tourMenuForm.onsubmit({preventDefault(){}});assert.equal(e.tourCount.textContent,'Step 1 of 8');run('tourClose()');
 // Exception: Cancel, the same button again, or a click elsewhere closes the picker and starts nothing.
 const settings=button('settings');click(settings);e.tourMenuCancel.onclick();
 assert.equal(e.tourMenu.hidden,true);assert.equal(settings.focused,1);assert.equal(run('tourActive()'),false);
 click(settings);click(settings);assert.equal(e.tourMenu.hidden,true,'the same button closes it');
 click(settings);raw('document').listeners.click.forEach(f=>f({target:{closest:()=>null}}));assert.equal(e.tourMenu.hidden,true,'a click elsewhere closes it');
 assert.equal(run('tourActive()'),false);
 // Negative: an unknown or inherited view opens nothing.
 for(const v of ['help','constructor','nope'])assert.equal(run('openTourMenu')({dataset:{tourMenu:v}}),false,v);
}
// Show me: opens the Review view with one control highlighted, changes nothing, and returns to the same Help page.
{const store=memoryStore(),p=load({store}),{e,run}=p;
 run("showRoute('help/save-and-export')");const from={dataset:{show:'export'},focus(){this.focused=true}};
 e.helpPage.onclick({target:{closest:s=>s.startsWith('button')?from:null}});
 assert.equal(run('tourActive()'),true);assert.equal(e.viewReview.hidden,false);assert.equal(e.tourDialog.open,true);
 assert.deepEqual([e.tourCount.textContent,e.tourTitle.textContent,e.tourNext.textContent,e.tourBack.hidden,e.tourSkip.hidden,e.tourHelp.hidden],['Show me','Export','Back to Help',true,true,true]);
 assert.equal(e.tourLive.textContent,'Showing Export.');assert.equal(run('src.value'),'','Show me never loads the sample');
 e.tourNext.onclick();assert.equal(run('tourActive()'),false);assert.equal(e.viewHelp.hidden,false);assert.equal(run('Help.current.slug'),'save-and-export');assert.equal(from.focused,true);
 assert.equal(run('tourSeen'),false,'Show me is not the tour');assert.equal(store.getItem(KEY),null);
 // The real tour still runs normally afterward.
 run('startTour()');assert.equal(e.tourCount.textContent,'Step 1 of 8');assert.equal(e.tourBack.hidden,false);assert.equal(run('showMe("export")'),false,'not during the tour');run('tourClose()');
 // Negative: an unknown or inherited control name does nothing.
 assert.equal(run('showMe("nope")'),false);assert.equal(run('showMe("constructor")'),false);assert.equal(run('tourActive()'),false);
}
// The guide is for writers: it has no developer instructions, and it describes the controls by their labels.
{const guide=fs.readdirSync(path.join(__dirname,'guide')).filter(f=>f.endsWith('.md'));assert.equal(guide.length,9);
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
console.log('Help view, Help home, search, callouts, keycaps, Show me, Help for this view, view tours, tour picker, guide links and safety, guide style, tour offer, steps, restore, shortcuts pause, and remembered tour checks passed.');
