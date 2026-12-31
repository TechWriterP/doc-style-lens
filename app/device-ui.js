// ---------- Remembered settings and the installable web app ----------
// Settings can be kept in this browser's local storage so that they survive a reload. Only settings are stored:
// the style guides, audience, product-specific terms, review options, theme, editor layout, saved team profiles, and whether
// the tour was seen. Quiz progress has its own key (quiz-ui.js) and follows the same switch. Document text,
// findings, decisions, and names added for this session only are never stored. Stored values are untrusted data:
// each value is checked, and anything unknown or invalid is ignored.
const STORE_KEY='docstylelens.settings',STORE_VERSION=1,STORE_VENDORS=['All','Organization','AWS','Azure','Google Cloud','VMware'];
const STORE_BLOCKED='This browser doesn’t allow saving here. Settings last until you close this page.';
let storeOn=true,storeReady=false,storeError='',installPrompt=null,tourSeen=false;
function storeArea(){try{return globalThis.localStorage||null}catch{return null}}
function storeRead(){
 const area=storeArea();if(!area)return null;
 try{const value=JSON.parse(area.getItem(STORE_KEY)||'null');return value&&typeof value==='object'&&!Array.isArray(value)?value:null}catch{return null}
}
function storeSnapshot(){
 const theme=document.documentElement?.dataset?.theme;
 return {version:STORE_VERSION,remember:true,theme:theme==='dark'||theme==='light'?theme:'',
  guides:guidesOn.slice(),preferredGuide:guidePreferred,audience:$('audience').value==='general'?'general':'technical',
  vendor:STORE_VENDORS.includes($('vendor').value)?$('vendor').value:'All',
  formerNames:!!$('historyMode').checked,contextChecks:!!contextChecks,wordExtras:!!$('extras').checked,
  splitPercent:Math.round(splitPercent),syncScrolling:syncOn,tourSeen:!!tourSeen,
  teamProfiles:organizationProfiles.slice(1),activeTeamProfile:organizationIndex?organizationProfiles[organizationIndex].name:''};
}
// Saves after every settings change. Unsaved convention edits stay in this session until they are saved as a profile.
function saveSettings(){
 if(!storeReady)return;
 try{
  const area=storeArea();if(!area)throw Error('No storage');
  area.setItem(STORE_KEY,JSON.stringify(storeOn?storeSnapshot():{version:STORE_VERSION,remember:false}));storeError='';
 }catch{storeError=STORE_BLOCKED}
 storePanel();
}
const remembering=()=>storeOn&&!storeError;
const keepHint=()=>remembering()?'It’s kept on this device. Export it to share it.':'Export it to keep it after you close this page.';
// Team profiles pass the same checks as an imported profile file. The built-in name and duplicates are skipped.
function storedProfiles(v){
 const names=new Set([OrganizationProfiles.defaultName.toLowerCase()]),list=[];
 for(const p of Array.isArray(v.teamProfiles)?v.teamProfiles.slice(0,20):[]){
  try{const profile=OrganizationProfiles.validate(p,db),key=profile.name.toLowerCase();if(names.has(key))continue;names.add(key);list.push(profile)}catch{}
 }
 return list;
}
// Each save writes the whole list of team profiles, so a tab first takes over what another tab saved. Otherwise its next
// save would remove a profile that was added there. Edits that aren't saved stay, also when their profile was removed.
function storeChanged(e){
 if(e.key!==STORE_KEY)return;
 const v=storeRead();if(!v||v.version!==STORE_VERSION)return;
 storeOn=v.remember!==false;
 if(storeOn){
  const dirty=organizationDirty(),name=organizationProfiles[organizationIndex].name;
  organizationProfiles=[organizationProfiles[0],...storedProfiles(v)];
  organizationIndex=Math.max(0,organizationProfiles.findIndex(p=>p.name===name));organizationChoices();
  if(!dirty&&organizationProfiles[organizationIndex].name===name&&organizationDirty()){organizationDraft=cloneProfile(organizationProfiles[organizationIndex]);settingsChanged('Team profile “'+name+'” changed in another tab')}
 }
 settingsPanel();storePanel();
}
globalThis.addEventListener?.('storage',storeChanged);
function restoreSettings(){
 storeReady=true;
 if(!storeArea()){storeError=STORE_BLOCKED;return}
 const v=storeRead();
 if(!v||v.version!==STORE_VERSION)return;
 if(v.remember===false){storeOn=false;return}
 const root=document.documentElement;
 if(root&&(v.theme==='dark'||v.theme==='light'))root.dataset.theme=v.theme;
 chooseGuides(v.guides);
 if(OrganizationProfiles.WORDING.includes(v.preferredGuide))guidePreferred=v.preferredGuide;
 if(v.audience==='general'||v.audience==='technical')$('audience').value=v.audience;
 if(STORE_VENDORS.includes(v.vendor))$('vendor').value=v.vendor;
 if(typeof v.formerNames==='boolean')$('historyMode').checked=v.formerNames;
 if(typeof v.contextChecks==='boolean'){contextChecks=v.contextChecks;$('contextAuto').checked=v.contextChecks}
 if(typeof v.wordExtras==='boolean')$('extras').checked=v.wordExtras;
 if(Number.isInteger(v.splitPercent)&&v.splitPercent>=SPLIT_LIMIT&&v.splitPercent<=100-SPLIT_LIMIT)splitPercent=v.splitPercent;
 if(typeof v.syncScrolling==='boolean')$('syncScroll').checked=syncOn=v.syncScrolling;
 if(typeof v.tourSeen==='boolean')tourSeen=v.tourSeen;
 organizationProfiles.push(...storedProfiles(v));
 const index=typeof v.activeTeamProfile==='string'?organizationProfiles.findIndex((p,i)=>i&&p.name===v.activeTeamProfile):-1;
 organizationIndex=index>0?index:0;organizationDraft=cloneProfile(organizationProfiles[organizationIndex]);organizationChoices();
}
function storePanel(){
 $('rememberSettings').checked=storeOn&&!storeError;$('rememberSettings').disabled=!storeArea();
 $('rememberState').textContent=storeError||(storeOn?'Saved in this browser only. Nothing is sent to a service.':'Not remembered. Settings reset when you close this page, and nothing is stored in this browser.');
 $('installApp').hidden=!installPrompt;
}
$('rememberSettings').onchange=e=>{
 storeOn=e.target.checked!==false;saveSettings();quizSave();organizationBar();
 toast(storeOn?'Settings are remembered on this device.':'Saved settings removed from this browser.');
};

// The online version can be installed as an app. The browser offers installation only when the page is served with
// its web app manifest; the standalone HTML file never registers a service worker.
globalThis.addEventListener?.('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;storePanel()});
globalThis.addEventListener?.('appinstalled',()=>{installPrompt=null;storePanel();toast('Doc Style Lens is installed.')});
$('installApp').onclick=async()=>{
 // A prompt can be shown only once, so the button hides at once.
 const prompt=installPrompt;if(!prompt)return;installPrompt=null;storePanel();
 try{prompt.prompt();await prompt.userChoice}catch{}
};
if(document.querySelector?.('link[rel=manifest]')&&globalThis.navigator?.serviceWorker&&/^https?:$/.test(globalThis.location?.protocol||''))
 globalThis.navigator.serviceWorker.register('sw.js').catch(()=>{});
restoreSettings();storePanel();
