// ---------- Settings ----------
// Changes apply to the session at once. After a review, a change keeps the current findings visible and marks them
// out of date until the writer reruns the review; reports wait for that rerun. Saved profiles are remembered on this
// device when Remember settings is on (device-ui.js); otherwise they last until the page closes.
let organizationProfiles=[OrganizationProfiles.defaults(db)],organizationIndex=0,organizationRevision=0,sessionTerms=[],sessionProducts=[],organizationMessage='',organizationNaming=false;
const cloneProfile=p=>JSON.parse(JSON.stringify(p));
let organizationDraft=cloneProfile(organizationProfiles[0]);
const organizationDirty=()=>JSON.stringify(organizationDraft)!==JSON.stringify(organizationProfiles[organizationIndex]);
// Unsaved edits are named so that reports and change records never present them as a saved profile.
function organizationActive(){
 if(!organizationDirty())return organizationProfiles[organizationIndex];
 const suffix=organizationIndex?' (unsaved changes)':' (edited)',base=organizationProfiles[organizationIndex].name;
 return {...organizationDraft,name:base.slice(0,80-suffix.length).trim()+suffix};
}
const organizationSettings=()=>JSON.stringify([organizationRevision,organizationActive(),sessionTerms,sessionProducts]);
// The organization's product names: those for this session, and those in the team profile.
const teamProducts=()=>organizationDraft.productTerms||[],allProducts=()=>OrganizationProfiles.joinProducts(sessionProducts,teamProducts());
const conventionIds=()=>Object.keys(db.rules).filter(id=>id.startsWith('ORG-')&&id!==OrganizationProfiles.PRODUCT_RULE).sort();
// What a review checks: one or more style guides. Team conventions apply on top of every guide.
// The type of documentation doesn't change the checks yet, so writers don't see it. When it does, set docTypeChoice to true:
// the choice returns to the Review settings panel and the Settings page, is named in the summaries, and is remembered.
let docTypeChoice=false;
const DOC_TYPES={user:'User Documentation',api:'API Documentation'};
let docType='user',guidesOn=['Microsoft'],guidePreferred='Microsoft';
const usesGuide=name=>guidesOn.includes(name),severalGuides=()=>guidesOn.length>1;
const preferredGuide=()=>usesGuide(guidePreferred)?guidePreferred:guidesOn[0];
const guideNames=()=>guidesOn.join(' + '),conventionsOn=()=>organizationActive().enabledRules.length>0;
// Stored and typed values are checked here, so an unknown or planned guide is never used.
// OpenAPI rules are for the API files page, where they’re always on.
function chooseGuides(names){const next=OrganizationProfiles.WORDING.filter(g=>Array.isArray(names)&&names.includes(g));if(!next.length)return false;guidesOn=next;return true}
const productLabel=()=>({All:'All products',Organization:'Your products only'})[$('vendor').value||'All']||$('vendor').value;

function settingsChanged(what){
 organizationRevision++;organizationMessage='';
 if(!result){saveSettings();reset();return}
 saveSettings();settingsStale=what;reviewRevision++;invalidateWriter();invalidateWordExport();clearAI();
 $('csv').disabled=$('json').disabled=$('audit').disabled=true;reviewDue(true);stats();render();settingsPanel();
}
function settingsPanel(){
 const microsoft=usesGuide('Microsoft'),google=usesGuide('Google'),audience=$('audience').value||'technical',several=severalGuides(),api=docType==='api';
 // The top bar and the Settings page show the same choices.
 $('docTypeRow').hidden=$('setDocRow').hidden=!docTypeChoice;
 $('docUser').checked=docType==='user';$('docApi').checked=docType==='api';$('docTypeHelp').hidden=docType!=='api';
 $('audienceTechnical').checked=audience!=='general';$('audienceGeneral').checked=audience==='general';
 $('audienceTechnical').disabled=$('audienceGeneral').disabled=!microsoft;$('audienceHelp').hidden=microsoft;
 $('settingsReset').hidden=startingSettings();$('settingsDone').textContent=result&&settingsStale?'Re-run review':'Done';
 $('setDocUser').checked=docType==='user';$('setDocApi').checked=docType==='api';
 for(const at of ['guide','setGuide'])for(const name of OrganizationProfiles.WORDING)$(at+name).checked=usesGuide(name);
 for(const at of ['guideFirst','setGuideFirst']){$(at).value=preferredGuide();$(at+'Row').hidden=!several}
 $('setAudience').value=audience;$('setVendor').value=$('vendor').value||'All';
 $('audience').disabled=$('setAudience').disabled=$('contextAuto').disabled=!microsoft;
 $('setDocHelp').textContent=api?'For API guides and other pages for developers. To review an OpenAPI file (YAML or JSON), use the API files page.':'For guides, procedures, and other pages for people who use the product.';
 $('setGuidesHelp').textContent='Your team conventions apply on top of every guide, and they win when a guide disagrees.';
 $('setAudienceHelp').textContent=microsoft?'General readers get extra checks for jargon and abbreviations.':'Used only by Microsoft rules, and Microsoft isn’t selected.';
 $('contextAutoHelp').textContent=microsoft?'Repeated introductions and steps, mixed list items, and steps that span screens.':'Context checks use Microsoft rules, and Microsoft isn’t selected.';
 conventionList();productPanel();termChips();organizationBar();apiNote();
 const on=organizationDraft.enabledRules.length,protectedCount=sessionTerms.length+organizationDraft.protectedTerms.length;
 $('settingsWho').innerHTML='<b>Reviewing as:</b> '+[docTypeChoice?DOC_TYPES[docType]:'',guideNames()+(several?', '+preferredGuide()+' first':''),microsoft?(audience==='general'?'General':'Technical')+' audience':'',productLabel(),allProducts().length?productTotal():'',on+' of '+conventionIds().length+' team conventions',protectedCount+(protectedCount===1?' protected name':' protected names'),$('historyMode').checked?'Former names allowed':'',!microsoft?'':contextChecks?'Context checks on':'Context checks off'].filter(Boolean).map(s=>'<span>'+esc(s)+'</span>').join('');
 $('settingsStale').hidden=!settingsStale;
 $('settingsStaleText').innerHTML=settingsStale?'<b>Settings changed.</b> '+esc(settingsStale)+'. The current findings stay until you re-run the review. Your edits and decisions are kept.':'';
 $('reportState').textContent=reviewOutdated()?staleWhat()+' Click Review content to export reports that match the current '+(settingsStale?'settings.':'text.'):'';
}
function conventionList(){
 const ids=conventionIds(),rows=result?new Map(result.execution.map(x=>[x.id,x])):new Map();
 const groups=[['Writing',ids.filter(id=>!/terminology/i.test(db.rules[id].title))],['Cloud terminology',ids.filter(id=>/terminology/i.test(db.rules[id].title))]];
 $('conventionList').innerHTML=groups.filter(g=>g[1].length).map(([name,list])=>'<li class=set-group>'+esc(name)+'</li>'+list.map(id=>{
  const r=db.rules[id],on=organizationDraft.enabledRules.includes(id),row=rows.get(id),count=result?result.findings.filter(f=>f.id===id).length:0;
  const skipped=on&&row&&row.status.startsWith('Not ')&&row.reason==='Profile or provider excluded';
  const status=!result||!on?'<span class=muted>—</span>':skipped?'<span class=muted>Not checked</span>':count?'<button class=link data-rule="'+esc(id)+'" title="Show these findings in Review">'+count+(count===1?' finding':' findings')+'</button>':'<span class=muted>No findings</span>';
  return '<li><span class=set-switch><input type=checkbox data-org="'+esc(id)+'"'+(on?' checked':'')+' aria-label="'+esc(r.title)+'" aria-describedby="conv-'+esc(id)+'"><i></i></span>'+
   '<div><h3>'+esc(r.title)+' <span class="cov-tag set-team">'+esc(id)+'</span></h3><p id="conv-'+esc(id)+'">'+esc(r.guidance)+(r.example?' <code>'+esc(r.example)+'</code>':'')+'</p>'+
   (skipped?'<p><i>Not checked because Product-specific terms is set to '+esc(productLabel())+'.</i></p>':'')+'</div><span class=set-count>'+status+'</span></li>'}).join('')).join('');
 $('conventionCount').textContent=organizationDraft.enabledRules.length+' of '+ids.length+' on';
 $('allConventions').textContent=organizationDraft.enabledRules.length?'Turn all off':'Turn all on';
}
function termChips(){
 const chips=[...sessionTerms.map((t,i)=>[t,'session',i]),...organizationDraft.protectedTerms.map((t,i)=>[t,'team',i])];
 $('termList').innerHTML=chips.map(([t,scope,i])=>{
  return '<span class="set-chip"><code>'+esc(t)+'</code><span class="set-scope'+(scope==='team'?' is-team">Team profile':'">This session')+'</span><button class=quiet data-term="'+i+'" data-scope="'+scope+'" aria-label="Remove protected name '+esc(t)+'">×</button></span>'}).join('');
 $('termCount').textContent=sessionTerms.length+' this session · '+organizationDraft.protectedTerms.length+' in team profile';
}
const productTotal=()=>{const n=allProducts().length;return n+(n===1?' product name':' product names')};
function productPanel(){
 const rows=[...sessionProducts.map((p,i)=>[p,'session',i]),...teamProducts().map((p,i)=>[p,'team',i])],total=allProducts().length;
 $('productList').hidden=!rows.length;
 $('productList').innerHTML=rows.map(([p,scope,i])=>{const at=' data-product="'+i+'" data-scope="'+scope+'"';
  return '<li><div><b>'+esc(p.name)+'</b> <span class="set-scope'+(scope==='team'?' is-team">Team profile':'">This session')+'</span>'+
   (p.avoid.length?'<div class=set-forms>Instead of: '+p.avoid.map((t,n)=>'<span class=set-chip><code>'+esc(t)+'</code><button class=quiet'+at+' data-form="'+n+'" aria-label="Remove '+esc(t)+' from the forms to avoid for '+esc(p.name)+'">×</button></span>').join('')+'</div>':'')+
   '</div><button class=quiet'+at+' aria-label="Remove product name '+esc(p.name)+'">Remove</button></li>'}).join('');
 $('productCount').textContent=sessionProducts.length+' this session · '+teamProducts().length+' in team profile';
 $('vendorOwnText').textContent=total?productTotal()+' of your own '+(total===1?'is':'are')+' checked.':'You haven’t added names of your own.';
 $('vendorOwnLink').textContent=total?'Edit your product names':'Add your product names';
}
function organizationBar(){
 const dirty=organizationDirty(),builtIn=organizationIndex===0,name=organizationProfiles[organizationIndex].name;
 $('organizationDot').className='set-dot'+(dirty?' is-dirty':'');
 $('organizationState').innerHTML=organizationMessage?esc(organizationMessage):organizationNaming?'<b>Name this profile.</b> It keeps the current conventions, and the product names and protected names added to the team profile.':dirty?'<b>Unsaved changes to '+(builtIn?'the built-in conventions':esc(name))+'.</b> They apply to this session. '+(builtIn?'Save them as a profile to reuse them.':'Save to keep them in the profile.'):'<b>'+esc(name)+'</b>'+(builtIn?' (built-in)':'')+' · '+(remembering()?'Profiles are kept on this device. Export a profile to share it.':'Profiles reset when you close this page. Export a profile to keep it.');
 $('organizationNameForm').hidden=!organizationNaming;
 $('saveOrganization').hidden=organizationNaming||!builtIn&&!dirty;$('saveOrganization').textContent=builtIn?'Save as profile…':'Save profile';
 $('discardOrganization').hidden=!dirty||organizationNaming;$('removeOrganization').hidden=builtIn;
}
function organizationNote(text){organizationMessage=text;organizationBar()}
function organizationChoices(){
 $('organization').innerHTML=organizationProfiles.map((p,i)=>'<option value="'+i+'">'+esc(p.name)+(i?'':' (built-in)')+'</option>').join('');$('organization').selectedIndex=organizationIndex;
}
function installOrganization(profile){
 if(profile.name.toLowerCase()===OrganizationProfiles.defaultName.toLowerCase()){
  if(JSON.stringify(profile)!==JSON.stringify(OrganizationProfiles.defaults(db)))throw Error('The built-in conventions are read-only. Use another profile name.');
  organizationIndex=0;
 }else{
  const index=organizationProfiles.findIndex(p=>p.name.toLowerCase()===profile.name.toLowerCase());
  if(index<0&&organizationProfiles.length>=21)throw Error('Keep at most 20 custom profiles.');
  if(index<0){organizationProfiles.push(profile);organizationIndex=organizationProfiles.length-1}else{organizationProfiles[index]=profile;organizationIndex=index}
 }
 organizationDraft=cloneProfile(organizationProfiles[organizationIndex]);organizationNaming=false;organizationChoices();
 settingsChanged('Team profile “'+organizationProfiles[organizationIndex].name+'” applied');
}
// A profile that would replace a different saved profile with the same name waits for the writer's decision.
let pendingReplace=null;
function replacedProfile(profile){
 const old=organizationProfiles.slice(1).find(p=>p.name.toLowerCase()===profile.name.toLowerCase());
 return old&&JSON.stringify(old)!==JSON.stringify(profile)?old:null;
}
const productLines=p=>(p.productTerms||[]).map(x=>x.name+(x.avoid.length?' (not '+x.avoid.join(', ')+')':''));
function profileChanges(old,next){
 const minus=(a,b)=>a.filter(x=>!b.includes(x)),rule=id=>db.rules[id].title+' ('+id+')';
 const groups=[['Protected names removed',minus(old.protectedTerms,next.protectedTerms)],['Protected names added',minus(next.protectedTerms,old.protectedTerms)],
  ['Product names removed',minus(productLines(old),productLines(next))],['Product names added',minus(productLines(next),productLines(old))],
  ['Conventions turned off',minus(old.enabledRules,next.enabledRules).map(rule)],['Conventions turned on',minus(next.enabledRules,old.enabledRules).map(rule)],
  ['Profile name',old.name===next.name?[]:[old.name+' → '+next.name]]].filter(g=>g[1].length);
 return groups.length?groups:[['Protected names',['Same names in a different order']]];
}
function installWithConsent(profile,done,cancelled){
 const old=replacedProfile(profile);if(!old){installOrganization(profile);done();return}
 pendingReplace={profile,done,cancelled,name:old.name};
 $('replaceText').textContent='A profile named “'+old.name+'” is already saved. Replacing it makes these changes, and you can’t undo them.';
 $('replaceChanges').innerHTML=profileChanges(old,profile).map(([title,items])=>'<h3>'+esc(title)+' ('+items.length+')</h3><ul>'+items.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>').join('');
 $('replaceDialog').showModal?.();$('replaceChanges').scrollTop=0;
}
// Cancel, Escape, and any other way of closing the dialog keep the saved profile.
function settleReplace(accepted){
 const pending=pendingReplace;if(!pending)return;pendingReplace=null;$('replaceDialog').close?.();
 if(!accepted){pending.cancelled(pending.name);return}
 try{installOrganization(pending.profile);pending.done()}catch(err){organizationNote(err.message)}
}
$('replaceConfirm').onclick=()=>settleReplace(true);
$('replaceCancel').onclick=()=>settleReplace(false);
$('replaceDialog').onclose=()=>settleReplace(false);
const keepUnsaved=()=>!organizationDirty()||confirm('Discard unsaved changes to the team conventions?');

// Review settings: the page controls and the top-bar popover share one set of values.
function setDocType(value){
 docType=Object.hasOwn(DOC_TYPES,value)?value:'user';
 settingsChanged('Documentation type changed to '+DOC_TYPES[docType])}
// Above the document: API text that was pasted here can move to its own page.
function apiNote(){
 const box=$('apiNote'),on=apiFile();box.innerHTML=on?'This text is an OpenAPI file. <button id=apiMove class=link-button>Open on the API files page</button>':'';box.hidden=!on;
}
$('apiNote').onclick=e=>{if((e.target.closest?.('button')||e.target).id==='apiMove'&&apiOpen(src.value))goRoute('api')};
function setGuide(name,on){
 // A review needs at least one guide, so the last one stays selected.
 if(!chooseGuides(on?[...guidesOn,name]:guidesOn.filter(g=>g!==name))){settingsPanel();toast('Keep at least one style guide selected.');return}
 settingsChanged('Style guides changed to '+guideNames());
}
function setPreferredGuide(name){guidePreferred=OrganizationProfiles.WORDING.includes(name)?name:'Microsoft';settingsChanged('When guides disagree, '+preferredGuide()+' now wins')}
$('docUser').onchange=()=>setDocType('user');
$('docApi').onchange=()=>setDocType('api');
// The hidden audience list holds the value that the panel and the Settings page share.
for(const [id,value] of [['audienceTechnical','technical'],['audienceGeneral','general']])$(id).onchange=()=>{$('audience').value=value;$('audience').onchange()};
const startingSettings=()=>docType==='user'&&guidesOn.join()==='Microsoft'&&$('audience').value!=='general'&&(!$('vendor').value||$('vendor').value==='All');
$('settingsReset').onclick=()=>{docType='user';guidesOn=['Microsoft'];guidePreferred='Microsoft';$('audience').value='technical';$('vendor').value='All';settingsChanged('Review settings reset');$('settingsDone').focus?.()};
$('setDocUser').onchange=()=>setDocType('user');
$('setDocApi').onchange=()=>setDocType('api');
for(const at of ['guide','setGuide']){
 for(const name of OrganizationProfiles.WORDING)$(at+name).onchange=e=>setGuide(name,e.target.checked);
 $(at+'First').onchange=e=>setPreferredGuide(e.target.value);
}
function setAllConventions(on){organizationDraft.enabledRules=on?conventionIds():[];settingsChanged('Team conventions turned '+(on?'on':'off'))}
$('allConventions').onclick=()=>{setAllConventions(!organizationDraft.enabledRules.length);$('allConventions').focus?.()};
$('audience').onchange=()=>settingsChanged('Audience changed to '+($('audience').value==='general'?'General':'Technical'));
$('vendor').onchange=()=>settingsChanged('Product-specific terms changed to '+productLabel());
$('setAudience').onchange=()=>{$('audience').value=$('setAudience').value;$('audience').onchange()};
$('setVendor').onchange=()=>{$('vendor').value=$('setVendor').value;$('vendor').onchange()};
$('historyMode').onchange=()=>settingsChanged($('historyMode').checked?'Former product names are no longer flagged':'Former product names are flagged again');
$('extras').onchange=()=>(saveSettings(),toast($('extras').checked?'Headers, footers, footnotes, and endnotes are included the next time you import a Word file.':'Headers, footers, footnotes, and endnotes are left out the next time you import a Word file.'));
$('rerunReview').onclick=()=>{$('run').onclick();if(result)toast('Review updated with the new settings.')};

// Protected names: one list, each name scoped to this session or to the team profile. Names apply when added, not per keystroke.
function addTerms(text){
 const team=$('termScopeTeam').checked,list=team?organizationDraft.protectedTerms:sessionTerms;
 const items=[...new Set(String(text).split(/[,\r\n]+/).map(t=>t.trim()).filter(Boolean))].filter(t=>!list.includes(t));
 if(!items.length){$('termInput').value='';return false}
 try{
  if(items.some(t=>t.length>120||/[\x00-\x1f\x7f]/.test(t)))throw Error('Keep each protected name to one line of 120 characters or fewer.');
  if(list.length+items.length>100)throw Error('Keep at most 100 protected names in '+(team?'the team profile':'this session')+'.');
  if(team)OrganizationProfiles.validate({...organizationDraft,protectedTerms:[...list,...items]},db);
 }catch(err){$('termState').textContent=err.message;return false}
 list.push(...items);$('termInput').value='';$('termState').textContent='';
 settingsChanged(items.length>1?items.length+' protected names added':'Protected name “'+items[0]+'” added');$('termInput').focus?.();return true;
}
$('termInput').onkeydown=e=>{if(e.key==='Enter'||e.key===','){e.preventDefault?.();addTerms($('termInput').value)}};
$('termInput').onpaste=e=>{const text=e.clipboardData?.getData('text')||'';if(/[,\r\n]/.test(text)){e.preventDefault?.();addTerms($('termInput').value+text)}};
$('addTerm').onclick=()=>addTerms($('termInput').value);
$('termList').onclick=e=>{
 const t=e.target.closest?.('[data-term]')||e.target,d=t.dataset||{};if(d.term===undefined)return;
 const list=d.scope==='team'?organizationDraft.protectedTerms:sessionTerms,[name]=list.splice(Number(d.term),1);
 settingsChanged('Protected name “'+name+'” removed');$('termInput').focus?.();
};

// Your product names: the correct name, and the forms that the review replaces with it. Adding a listed name again adds its forms.
// A pasted list has one product per line, as in Contoso Backup = Contoso Saver, CB.
function setTeamProducts(list){if(list.length)organizationDraft.productTerms=list;else delete organizationDraft.productTerms}
function addProducts(entries){
 const team=$('productScopeTeam').checked,list=cloneProfile(team?teamProducts():sessionProducts),other=team?sessionProducts:teamProducts();
 try{
  for(const {name,avoid} of entries){const same=list.find(p=>p.name===name);if(same)same.avoid.push(...avoid);else list.push({name,avoid})}
  const next=OrganizationProfiles.products(list);
  // The other list is checked too, so a form never leads to two names.
  const listed=new Map(other.flatMap(p=>[p.name,...p.avoid].map(t=>[t.toLowerCase(),p.name])));
  for(const p of next)for(const t of [p.name,...p.avoid]){const owner=listed.get(t.toLowerCase());if(owner&&owner!==p.name)throw Error('“'+t+'” is already used for “'+owner+'” in '+(team?'the names for this session':'the team profile')+'.')}
  if(team){OrganizationProfiles.validate({...organizationDraft,productTerms:next},db);setTeamProducts(next)}else sessionProducts=next;
 }catch(err){$('productState').textContent=err.message;return false}
 $('productName').value=$('productAvoid').value='';$('productState').textContent='';
 settingsChanged(entries.length>1?entries.length+' product names added':'Product name “'+entries[0].name+'” added');$('productName').focus?.();return true;
}
const productForms=text=>String(text).split(/[,\r\n]+/).map(t=>t.trim()).filter(Boolean);
function addProduct(){
 const name=$('productName').value.trim();if(!name){$('productState').textContent='Enter the correct name first.';$('productName').focus?.();return false}
 return addProducts([{name,avoid:productForms($('productAvoid').value)}]);
}
$('addProduct').onclick=addProduct;
for(const id of ['productName','productAvoid'])$(id).onkeydown=e=>{if(e.key==='Enter'){e.preventDefault?.();addProduct()}};
$('productName').onpaste=e=>{
 const lines=(e.clipboardData?.getData('text')||'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean);if(lines.length<2)return;e.preventDefault?.();
 addProducts(lines.map(l=>{const at=l.indexOf('=');return at<0?{name:l,avoid:[]}:{name:l.slice(0,at).trim(),avoid:productForms(l.slice(at+1))}}));
};
$('productList').onclick=e=>{
 const d=(e.target.closest?.('[data-product]')||e.target).dataset||{};if(d.product===undefined)return;
 const team=d.scope==='team',list=cloneProfile(team?teamProducts():sessionProducts),p=list[Number(d.product)];if(!p)return;
 const form=d.form===undefined?null:p.avoid.splice(Number(d.form),1)[0];if(form===null)list.splice(Number(d.product),1);
 if(team)setTeamProducts(list);else sessionProducts=list;
 $('productState').textContent='';settingsChanged(form===null?'Product name “'+p.name+'” removed':'“'+form+'” is no longer a form to avoid');$('productName').focus?.();
};

// Team conventions apply to the session at once; saving only keeps them in a named profile.
$('conventionList').onchange=e=>{
 const id=e.target.dataset?.org;if(!id)return;
 const rules=new Set(organizationDraft.enabledRules);e.target.checked?rules.add(id):rules.delete(id);organizationDraft.enabledRules=[...rules].sort();
 settingsChanged(db.rules[id].title+' turned '+(e.target.checked?'on':'off'));
 $('conventionList').querySelector?.('[data-org="'+id+'"]')?.focus?.();
};
$('conventionList').onclick=e=>{
 const t=e.target.closest?.('[data-rule]')||e.target,id=t.dataset?.rule;if(!id)return;
 setFindingFilter();$('findingSearch').value=id;showRoute('review');goRoute('review');showPane('findings');render();
};
$('organization').onchange=()=>{
 if(!keepUnsaved()){$('organization').selectedIndex=organizationIndex;return}
 organizationIndex=$('organization').selectedIndex;organizationDraft=cloneProfile(organizationProfiles[organizationIndex]);organizationNaming=false;
 settingsChanged('Team profile changed to '+organizationProfiles[organizationIndex].name);
};
$('saveOrganization').onclick=()=>{
 if(organizationIndex){try{installOrganization(OrganizationProfiles.validate({...organizationDraft,name:organizationProfiles[organizationIndex].name},db));organizationNote('Profile saved. '+keepHint())}catch(err){organizationNote(err.message)}return}
 organizationNaming=true;organizationMessage='';organizationBar();$('organizationName').focus?.();
};
$('confirmSaveOrganization').onclick=()=>{
 try{installWithConsent(OrganizationProfiles.validate({...organizationDraft,name:$('organizationName').value},db),()=>{$('organizationName').value='';organizationNote('Profile saved. '+keepHint());$('saveOrganization').focus?.()},name=>{organizationNote('Profile not saved. “'+name+'” is unchanged. To keep both, enter another name.');$('organizationName').focus?.()})}
 catch(err){organizationNote(err.message)}
};
$('cancelSaveOrganization').onclick=()=>{organizationNaming=false;organizationMessage='';organizationBar();$('saveOrganization').focus?.()};
$('organizationName').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault?.();$('confirmSaveOrganization').onclick()}else if(e.key==='Escape'){e.preventDefault?.();e.stopPropagation?.();$('cancelSaveOrganization').onclick()}};
$('discardOrganization').onclick=()=>{organizationDraft=cloneProfile(organizationProfiles[organizationIndex]);settingsChanged('Unsaved convention changes discarded');$('saveOrganization').focus?.()};
$('removeOrganization').onclick=()=>{
 if(!organizationIndex)return;
 const doomed=organizationProfiles[organizationIndex],names=doomed.protectedTerms.length,own=(doomed.productTerms||[]).length;
 if(!confirm('Remove the profile “'+doomed.name+'”? Its convention settings'+(own?names?', '+own+' product name'+(own===1?'':'s')+',':' and '+own+' product name'+(own===1?'':'s'):'')+(names?' and '+names+' protected name'+(names===1?'':'s'):'')+(organizationDirty()?', including unsaved changes,':'')+' are deleted, and you can’t undo this. To keep a copy, cancel and export the profile first.'))return;
 const [removed]=organizationProfiles.splice(organizationIndex,1);organizationIndex=0;organizationDraft=cloneProfile(organizationProfiles[0]);organizationChoices();
 settingsChanged('Profile “'+removed.name+'” removed');organizationNote('Profile removed. The built-in conventions are active.');
};
$('exportOrganization').onclick=()=>downloadWriter(JSON.stringify(organizationActive(),null,2),'application/json','docstylelens-organization-profile.json');
$('importOrganization').onclick=()=>$('organizationFile').click();
$('organizationFile').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';
 try{if(file.size>32768)throw Error('Choose a profile JSON file no larger than 32 KiB.');const profile=OrganizationProfiles.parse(await file.text(),db);if(!keepUnsaved())return;installWithConsent(profile,()=>organizationNote('Profile imported and applied. '+keepHint()),name=>organizationNote('Profile not imported. “'+name+'” is unchanged. To keep both, change the name in the file and import it again.'))}
 catch(err){organizationNote('Profile not imported. '+err.message)}
};
organizationChoices();
