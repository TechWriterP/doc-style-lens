// Optional, explicit local review. No model downloads, API keys or remote hosts.
'use strict';
const fs=require('node:fs'),db=require('./inventory'),review=require('./engine'),{contextPacket,mergeContext}=require('./context');
async function run(text,model='mistral:latest',request=fetch){
 const api='http://127.0.0.1:11434/api/';
 async function call(path,payload){
 const r=await request(api+path,{method:payload?'POST':'GET',headers:{'Content-Type':'application/json'},redirect:'error',signal:AbortSignal.timeout(180000),body:payload?JSON.stringify(payload):undefined});
 if(!r.ok)throw Error('Local service returned '+r.status);return r.json()
 }
 if(!/^[a-zA-Z0-9_.-]+(:[a-zA-Z0-9_.-]+)?$/.test(model)||/cloud/i.test(model))throw Error('Specify an installed local model and tag.');
 const entry=(await call('tags')).models.find(x=>x.name===model);
 if(!entry||entry.remote_host||entry.remote_model||!entry.size)throw Error('No installed local model with that exact tag.');
 const report=review(text,db);let n=0;
 for(;;){
 const packet=contextPacket(report,db,n++,null,text);
 if(packet.lines.length){
 try{
 if(packet.lines.some(x=>x.text.length>4200))throw Error('Long line');
 const response=await call('chat',{model,stream:false,format:'json',options:{temperature:0,num_ctx:8192},messages:[{role:'system',content:packet.instruction},{role:'user',content:JSON.stringify({profile:packet.profile,audience:packet.audience,rules:packet.rules,lines:packet.lines,nearbyContext:packet.nearbyContext,headings:packet.headings,structure:packet.structure})}]});
 mergeContext(report,db,packet,response.message.content,text)
 }catch(e){(report.failedSections??=[]).push(n)}
 }
 if(n>=packet.total)break
 }
 return report
}
module.exports=run;
if(require.main===module){
 const [file,model]=process.argv.slice(2);
 if(!file||!/\.(md|txt|markdown)$/i.test(file)){console.error('node local-ai.js topic.md mistral:latest');process.exit(2)}
 run(fs.readFileSync(file,'utf8'),model).then(r=>{console.log(JSON.stringify(r,null,2));if(r.failedSections)process.exitCode=1}).catch(e=>{console.error('Local model unavailable. '+e.message);process.exitCode=1})
}
