'use strict';
const fs=require('node:fs'),db=require('./inventory.json');
const opts=process.argv.slice(2),file=opts.shift();
if(!file||file==='--help'){
 console.log('node cli.js FILE [--extras] [--context] [--organization=profile.json] [--microsoft | --guides=microsoft,google,openapi] [--first=microsoft|google] [--api] [--structure | --structure=how-to|concept|reference|troubleshooting|quickstart|tutorial] [--former] [--general] [--layout=observations.json] [--provider=Organization|AWS|Azure|Google Cloud|VMware]\nFILE is a Word, Markdown, MDX, or text file, or an OpenAPI file (YAML or JSON). An OpenAPI file also gets the OpenAPI checks, unless you choose the guides. Use - for UTF-8 text from stdin. --structure adds the sections that the topic has and may need; without a type, it uses the type that the document looks like. The JSON report goes to stdout.');process.exit(file?0:1)
}
const organizationArg=opts.find(x=>x.startsWith('--organization='));
const layoutArg=opts.find(x=>x.startsWith('--layout='));
const provider=opts.find(x=>x.startsWith('--provider='))?.slice(11)||'All';
const guideArg=opts.find(x=>x.startsWith('--guides=')),firstArg=opts.find(x=>x.startsWith('--first=')),names={microsoft:'Microsoft',google:'Google',openapi:'OpenAPI'};
const structureArg=opts.find(x=>x==='--structure'||x.startsWith('--structure=')),Structure=require('./structure'),topicType=structureArg?.slice(12);
let guides=guideArg?guideArg.slice(9).split(','):['microsoft'],first=firstArg?.slice(8);
if(!['Organization','AWS','Azure','Google Cloud','VMware','All'].includes(provider)||opts.includes('--microsoft')&&!!guideArg||guides.some(g=>!Object.hasOwn(names,g))||structureArg?.includes('=')&&(!Object.hasOwn(Structure.TYPES,topicType)||topicType==='other')||first!==undefined&&(first==='openapi'||!guides.includes(first))||opts.some(x=>!['--microsoft','--api',structureArg,guideArg,firstArg,'--former','--general','--extras','--context',organizationArg,layoutArg,'--provider='+provider].includes(x))||file!=='-'&&!/\.(md|markdown|txt|docx|mdx|ya?ml|json)$/i.test(file)){console.error('Unsupported file or option. Use --help.');process.exit(2)}
const {importFile,shortContext}=require('./formats');
async function run(){
 let layout={};if(layoutArg){const text=fs.readFileSync(layoutArg.slice(9),'utf8');try{layout=JSON.parse(text)}catch(e){throw Error('The layout file isn’t valid JSON: '+e.message)}}
 const doc=await importFile(file==='-'?'stdin.md':file,fs.readFileSync(file==='-'?0:file),{extras:opts.includes('--extras')});
 if(file==='-'&&require('./openapi').looksLike(doc.text))doc.format='OpenAPI';
 // An API file gets the OpenAPI checks too, unless --guides says otherwise.
 if(doc.format==='OpenAPI'&&!guideArg)guides=[...guides,'openapi'];
 if(opts.includes('--context')&&doc.format==='OpenAPI')throw Error('Context checks don’t cover OpenAPI files. Leave out --context.');
 if(structureArg&&doc.format==='OpenAPI')throw Error('Structure checks don’t cover OpenAPI files. Leave out --structure.');
 const profiles=require('./profiles'),organizationProfile=organizationArg?profiles.parse(fs.readFileSync(organizationArg.slice(15),'utf8'),db):undefined;
 const report=profiles.run(doc.text,db,{organizationProfile,documentInfo:doc,provider,layout,audience:opts.includes('--general')?'general':'technical',team:!opts.includes('--microsoft'),guides:guides.map(g=>names[g]),preferred:names[first],documentType:opts.includes('--api')?'api':'user',history:opts.includes('--former')});
 if(opts.includes('--context'))require('./editorial').scan(report,db,doc.text,doc);
 if(structureArg){const guess=topicType?null:Structure.detect(doc.text,doc.format);report.structure=Structure.report(doc.text,db,{type:topicType||guess.type,format:doc.format,suggested:guess?.reason})}
 report.findings=report.findings.map(shortContext);
 console.log(JSON.stringify(report,null,2))
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
