'use strict';
const fs=require('node:fs'),db=require('./inventory.json');
const opts=process.argv.slice(2),file=opts.shift();
if(!file||file==='--help'){
 console.log('node cli.js FILE.docx [--extras] [--context] [--organization=profile.json] [--microsoft | --guides=microsoft,google] [--first=microsoft|google] [--api] [--former] [--general] [--layout=observations.json] [--provider=Organization|AWS|Azure|Google Cloud|VMware]\nUse - for UTF-8 text from stdin. The JSON report goes to stdout.');process.exit(file?0:1)
}
const organizationArg=opts.find(x=>x.startsWith('--organization='));
const layoutArg=opts.find(x=>x.startsWith('--layout=')),layout=layoutArg?JSON.parse(fs.readFileSync(layoutArg.slice(9),'utf8')):{};
const provider=opts.find(x=>x.startsWith('--provider='))?.slice(11)||'All';
const guideArg=opts.find(x=>x.startsWith('--guides=')),firstArg=opts.find(x=>x.startsWith('--first=')),names={microsoft:'Microsoft',google:'Google'};
const guides=guideArg?guideArg.slice(9).split(','):['microsoft'],first=firstArg?.slice(8);
if(!['Organization','AWS','Azure','Google Cloud','VMware','All'].includes(provider)||opts.includes('--microsoft')&&!!guideArg||guides.some(g=>!Object.hasOwn(names,g))||first!==undefined&&!guides.includes(first)||opts.some(x=>!['--microsoft','--api',guideArg,firstArg,'--former','--general','--extras','--context',organizationArg,layoutArg,'--provider='+provider].includes(x))||file!=='-'&&!/\.(md|markdown|txt|docx|mdx)$/i.test(file)){console.error('Unsupported file or option. Use --help.');process.exit(2)}
const {importFile}=require('./formats');
async function run(){
 const doc=await importFile(file==='-'?'stdin.md':file,fs.readFileSync(file==='-'?0:file),{extras:opts.includes('--extras')});
 const profiles=require('./profiles'),organizationProfile=organizationArg?profiles.parse(fs.readFileSync(organizationArg.slice(15),'utf8'),db):undefined;
 const report=profiles.run(doc.text,db,{organizationProfile,documentInfo:doc,provider,layout,audience:opts.includes('--general')?'general':'technical',team:!opts.includes('--microsoft'),guides:guides.map(g=>names[g]),preferred:names[first],documentType:opts.includes('--api')?'api':'user',history:opts.includes('--former')});
 if(opts.includes('--context'))require('./editorial').scan(report,db,doc.text,doc);
 console.log(JSON.stringify(report,null,2))
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
