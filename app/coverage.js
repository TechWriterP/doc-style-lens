const db=require('./inventory'),review=require('./engine'),fs=require('fs'),assert=require('node:assert/strict'),cases=require('./cases.json'),prior=require('./previous.json')
const rows=[['Rule ID','Topic','Implementation','Phase','Software','Microsoft','Flag','Accept','Exception','Exception scope','Reference','PDF page']]
const supported=[true,false].map(team=>new Set(review('',db,{team,productTerms:team?[{name:'Contoso Backup'}]:[]}).checks))
// Google rules run in their own pass, and google-test.cjs covers each of them.
for(const [id,x] of Object.entries(db.rules).filter(([id])=>!/^(?:GDSG|OAS|STR)-/.test(id))){
 const z=cases.filter(c=>c.id===id);assert(z.length===3&&z.every(c=>c.pass));assert(supported.some(a=>a.has(id)));assert(x.reference.startsWith('https://'))
 const type=['MSWSG-RULE-0045','MSWSG-RULE-0046','MSWSG-RULE-0049'].includes(id)?'Layout observation':id.startsWith('MSWSG-WORD')?'Usage pattern':id.startsWith('ORG')?'Profile rule':'Text or structure';
 rows.push([id,x.title,type,prior.includes(id)?'3B or earlier':'3C',...supported.map(a=>a.has(id)?'Conditional':'Excluded'),...z.map(v=>v.actual),z[2].text.startsWith('~~~')?'Fenced code':'Context or input',x.reference,x.page||''])
}
assert.equal(rows.length,247)
fs.writeFileSync('coverage-report.csv','\ufeff'+rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n'))
console.log('Verified',rows.length-1,'IDs')
