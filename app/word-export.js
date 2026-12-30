'use strict';
const WordExport=(()=>{
 const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main',R='http://schemas.openxmlformats.org/package/2006/relationships',T='http://schemas.openxmlformats.org/package/2006/content-types',REL='http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
 const escape=s=>{
  if(typeof s!=='string'||/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/.test(s)||new TextDecoder().decode(new TextEncoder().encode(s))!==s)throw Error('Word text contains unsupported characters.');
  return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 };
 function parse(xml){
  if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('Unsupported Word XML declarations.');
  const SAX=typeof sax!=='undefined'?sax:require('./sax'),p=SAX.parser(true,{xmlns:true,strictEntities:true}),stack=[],all=[];let root,nodes=0;
  p.onopentag=t=>{
   if(++nodes>350000||stack.length>128)throw Error('Word XML exceeds parser limits.');
   const a={};for(const x of Object.values(t.attributes)){a[x.name]=x.value;if(x.uri===W)a['w:'+x.local]=x.value}
   const n={name:t.name,tag:t.local,uri:t.uri,a,children:[],parent:stack.at(-1),start:p.startTagPosition-1,openEnd:p.position,self:t.isSelfClosing,text:''};
   if(n.parent)n.parent.children.push(n);else root=n;all.push(n);stack.push(n);
  };
  p.ontext=t=>{if(stack.length)stack.at(-1).text+=t};
  p.onclosetag=()=>{const n=stack.pop();n.end=p.position;n.closeStart=n.self?n.openEnd:p.startTagPosition-1};
  // Malformed XML is an error, never a partial tree: a partial tree would be written back as a damaged Word file.
  p.onerror=()=>{throw Error('The original Word file is damaged or incomplete. Open it in Word, save a new copy, and try again.')};
  p.write(xml).close();
  if(!root||stack.length)throw Error('The original Word file is damaged or incomplete. Open it in Word, save a new copy, and try again.');return {root,all,xml};
 }
 const children=(n,tag)=>n?.children.filter(x=>x.uri===W&&x.tag===tag)||[],one=(n,tag)=>children(n,tag)[0],raw=(tree,n)=>n?tree.xml.slice(n.start,n.end):'';
 const val=n=>n?.a['w:val'],enabled=n=>n&&!['0','false','off'].includes(val(n));
 function append(tree,content){const r=tree.root;return r.self?tree.xml.slice(0,r.start)+tree.xml.slice(r.start,r.openEnd).replace(/\/>$/,'>')+content+'</'+r.name+'>'+tree.xml.slice(r.end):tree.xml.slice(0,r.closeStart)+content+tree.xml.slice(r.closeStart)}
 function namespace(tree){
  if(tree.root.a['xmlns:w']&&tree.root.a['xmlns:w']!==W)throw Error('The Word namespace prefix is unavailable.');
  if(!tree.root.a['xmlns:w']){const at=tree.root.openEnd-(tree.root.self?2:1);return parse(tree.xml.slice(0,at)+' xmlns:w="'+W+'"'+tree.xml.slice(at))}return tree;
 }
 function model(tree,doc){
  const paragraphs=[],tables=[];
  function walk(parent,wrapped=false){for(const n of parent.children){
   if(n.uri!==W)continue;
   if(n.tag==='p')paragraphs.push({node:n,wrapped});
   else if(n.tag==='tbl'){
    const rows=children(n,'tr').map(row=>children(row,'tc').map(cell=>children(cell,'p').map(p=>{const item={node:p,wrapped};paragraphs.push(item);return item})));tables.push(rows);
   }else if(['sdt','sdtContent','customXml','ins','moveTo'].includes(n.tag))walk(n,wrapped||['ins','moveTo'].includes(n.tag));
  }}
  const body=one(tree.root,'body');if(!body)throw Error('Word document body is missing.');walk(body);
  const lines=doc.text.split('\n'),targets=[];let offset=0;
  doc.locations.forEach((loc,i)=>{
   let match=loc.location.match(/^Body · Paragraph (\d+)$/);
   if(match&&paragraphs[+match[1]-1])targets.push({...paragraphs[+match[1]-1],start:offset,end:offset+lines[i].length,line:lines[i]});
   match=loc.location.match(/^Body · Table (\d+) · Row (\d+)$/);
   if(match)for(const cell of loc.cells||[]){
    const p=tables[+match[1]-1]?.[+match[2]-1]?.[cell.column-1];
    if(p?.length===1)targets.push({...p[0],start:offset+cell.start-1,end:offset+cell.end-1,line:lines[i].slice(cell.start-1,cell.end-1)});
   }
   offset+=lines[i].length+1;
  });
  for(const t of targets){
   t.map=[];t.runs=[];let content='',mapping=[];
   t.reason=t.wrapped?'Paragraph is inside an existing revision.':'';
   for(const n of t.node.children){
    if(n.uri!==W){t.reason='Paragraph contains structured content.';continue}
    if(n.tag==='pPr')continue;
    if(n.tag!=='r'||children(n,'t').length!==1||n.children.some(c=>c.uri!==W||!['rPr','t'].includes(c.tag))){t.reason='Paragraph contains fields, hyperlinks, revisions, comments, or other structured content.';continue}
    const text=one(n,'t').text,rp=one(n,'rPr'),run={node:n,text,properties:raw(tree,rp),open:tree.xml.slice(n.start,n.openEnd)};
    t.runs.push(run);if(/[\r\n]/.test(text)||enabled(one(rp,'vanish')))t.reason='Paragraph contains hidden or normalized text.';
    let rendered=text,map=Array.from({length:text.length},(_,offset)=>({run,offset}));
    const style=val(one(rp,'rStyle'))||'';
    if(/code|verbatim/i.test(style)){rendered='`'+text.replaceAll('`',' ')+'`';map=[null,...map,null]}
    else if(enabled(one(rp,'b'))&&text.trim()){
     const lead=text.match(/^\s*/)[0].length,tail=text.match(/\s*$/)[0].length;
     rendered=text.slice(0,lead)+'**'+text.slice(lead,text.length-tail)+'**'+text.slice(text.length-tail);
     map=[...map.slice(0,lead),null,null,...map.slice(lead,text.length-tail),null,null,...map.slice(text.length-tail)];
    }
    content+=rendered;mapping.push(...map);
   }
   let at;while((at=content.indexOf('****'))>=0){content=content.slice(0,at)+content.slice(at+4);mapping.splice(at,4)}
   content=content.trimEnd();mapping.length=content.length;
   const pos=t.line.indexOf(content);
   if(!content||pos<0||pos!==t.line.lastIndexOf(content))t.reason=t.reason||'Projected text cannot be mapped exactly.';
   else {t.map=Array(t.line.length).fill(null);t.map.splice(pos,mapping.length,...mapping)}
  }
  return {targets};
 }
 function replay(base,history,current){
  if(base.length>1000000||current.length>1000000)throw Error('Word export supports review copies up to one million characters.');
  let text=base,tape=Array.from({length:base.length},(_,i)=>({a:i,b:i+1}));const edits=[];
  for(const h of history){
   const e=h.event;
   if(h.beforeSource!==text||e.status!=='Applied'||!Number.isInteger(e.start)||!Number.isInteger(e.end)||e.start<0||e.end<=e.start||e.end>text.length||text.slice(e.start,e.end)!==e.before||typeof e.after!=='string')throw Error('Word export cannot include manual or unlogged edits. Reopen the Word file and use approved changes.');
   const selected=tape.slice(e.start,e.end),a=selected.reduce((n,x)=>Math.min(n,x.a),Infinity),b=selected.reduce((n,x)=>Math.max(n,x.b),-1);
   text=text.slice(0,e.start)+e.after+text.slice(e.end);if(text!==h.afterSource)throw Error('The approved change history is inconsistent.');
   edits.push({a,b,event:e});tape=tape.slice(0,e.start).concat(Array.from({length:e.after.length},()=>({a,b})),tape.slice(e.end));
  }
  if(text!==current)throw Error('Word export cannot include manual or unlogged edits. Reopen the Word file and use approved changes.');return {edits,tape};
 }
 // Targets are in document order and never overlap, so the last one that starts at or before a is the only candidate.
 function locate(targets,a,b){let lo=0,hi=targets.length;while(lo<hi){const m=(lo+hi)>>1;if(targets[m].start<=a)lo=m+1;else hi=m}const t=targets[lo-1];return t&&b<=t.end&&b>a?t:undefined}
 async function prepare(session,history,current,findings,options={}){
  if(!session?.bytes||session.doc?.format!=='DOCX')throw Error('Open a Word document first.');
  const ZIP=typeof DocxPackage!=='undefined'?DocxPackage:require('./zip'),pkg=new ZIP(session.bytes);if(pkg.problem)throw Error(pkg.problem);
  const original=await pkg.read('word/document.xml');
  let tree=namespace(parse(original));if(tree.root.uri!==W)throw Error('Use a standard transitional Word document.');
  const settingsText=await pkg.read('word/settings.xml');let settings=settingsText?namespace(parse(settingsText)):parse('<w:settings xmlns:w="'+W+'"/>');
  if(settings.all.some(n=>n.uri===W&&n.tag==='documentProtection'&&!['0','false','off'].includes(n.a['w:enforcement'])))throw Error('This Word document is protected. Export from an unrestricted source copy.');
  const base=session.doc.text,{edits,tape}=replay(base,history,current),{targets}=model(tree,session.doc),tracked=options.tracked!==false,include=options.comments!==false;
  const author=options.author||'Doc Style Lens',date=options.date||new Date().toISOString();if(author.length>80||!Number.isFinite(Date.parse(date)))throw Error('Check the reviewer name and date.');escape(author);
  const fallback=options.fallback==='comment',report={trackedChanges:0,comments:0,findingComments:0,trackedSequences:[],fallbackEdits:[],unmappedFindings:[],unsupportedEdits:[],scope:'Word body paragraphs and single-paragraph table cells. Comments use paragraph-level anchors. The original file is unchanged.'};
  const operations=[],comments=[];
  for(const edit of edits){
   const t=locate(targets,edit.a,edit.b);let reason=t?.reason||(!t?'Edit crosses paragraphs or unmapped content.':'');
   const mapped=t?.map.slice(edit.a-t.start,edit.b-t.start)||[];
   if(!reason&&(!mapped.length||mapped.some(x=>!x)))reason='Edit includes generated Markdown or unmapped characters.';
   if(!reason&&new Set(mapped.map(x=>x.run.properties)).size>1)reason='Edit crosses different character formatting.';
   if(!reason&&/[\r\n]/.test(edit.event.after))reason='Multiline replacement requires paragraph editing.';
   if(!reason&&operations.some(o=>edit.a<o.b&&edit.b>o.a))reason='Approved edits overlap in the original Word text.';
   escape(edit.event.after);
   if(reason)report.unsupportedEdits.push({sequence:edit.event.sequence,reason});
   else if(tracked){operations.push({...edit,t,mapped});report.trackedChanges++;report.trackedSequences.push(edit.event.sequence)}
   if(reason&&tracked&&fallback&&t)report.fallbackEdits.push({sequence:edit.event.sequence,reason});
   if(t)comments.push({t,text:(tracked&&!reason?(edit.event.approval?'Writer-approved tracked change':'Tracked change from the writer'):tracked&&fallback?'Not tracked in Word: '+reason+' The review copy has this change.':'Writer-approved in the review copy; not applied to Word')+'\n'+(edit.event.rule||edit.event.label||'Passage rewrite')+(edit.event.authority?' · '+edit.event.authority:'')+'\nBefore: '+edit.event.before+'\nReplacement: '+edit.event.after+(edit.event.reference?'\nReference: '+edit.event.reference:'')});
   else report.unmappedFindings.push({sequence:edit.event.sequence,reason:'Approved edit has no supported Word anchor.'});
  }
  // An export never silently applies only part of the writer's changes. With the comment fallback, each change
  // that Word cannot track becomes a comment, and the report lists it; otherwise the export stops.
  if(tracked&&fallback&&report.unsupportedEdits.some(x=>!report.fallbackEdits.some(y=>y.sequence===x.sequence)))throw Error('Tracked export is unavailable: '+report.unsupportedEdits.filter(x=>!report.fallbackEdits.some(y=>y.sequence===x.sequence)).map(x=>'Change '+x.sequence+': '+x.reason).join(' ')+' This change has no Word paragraph for a comment.');
  if(tracked&&!fallback&&report.unsupportedEdits.length)throw Error('Tracked export is unavailable: '+report.unsupportedEdits.map(x=>'Change '+x.sequence+': '+x.reason).join(' ')+' Clear Include approved edits as tracked changes to export comments instead, or use the Markdown review copy.');
  const sourceLines=current.split('\n'),starts=[0];for(const l of sourceLines)starts.push(starts.at(-1)+l.length+1);
  if(include)for(const f of findings||[]){
   const start=starts[f.line-1]+f.column-1;
   const quoted=tape.slice(start,start+f.before.length),a=quoted.length?quoted.reduce((n,x)=>Math.min(n,x.a),Infinity):-1,b=quoted.length?quoted.reduce((n,x)=>Math.max(n,x.b),-1):-1,t=locate(targets,a,b);
   if(!t||sourceLines[f.line-1]!==f.context||current.slice(start,start+f.before.length)!==f.before){report.unmappedFindings.push({rule:f.id,line:f.line,reason:'Finding has no supported body-paragraph anchor.'});continue}
   report.findingComments++;comments.push({t,text:f.id+' · '+f.authority+' · '+f.origin+'\nQuotation: '+f.before+'\nSuggestion for review: '+f.change+'\n'+f.why+(f.relatedLines?.length?'\nSupporting review-copy lines: '+f.relatedLines.join(', '):'')+'\nReference: '+f.reference});
  }
  if(!comments.length&&!operations.length)throw Error('No supported comments or approved changes to export.');
  const relText=await pkg.read('word/_rels/document.xml.rels'),ctText=await pkg.read('[Content_Types].xml');
  let rels=relText?parse(relText):parse('<Relationships xmlns="'+R+'"/>'),types=parse(ctText),parts={};
  if(rels.root.uri!==R||types.root.uri!==T)throw Error('Unsupported package relationships or content types.');
  function relation(type,target){
   const found=rels.root.children.filter(n=>n.a.Type===REL+type);if(found.length>1)throw Error('Duplicate Word relationships.');
   if(found.length){if(![target,'/word/'+target].includes(found[0].a.Target)||found[0].a.TargetMode==='External')throw Error('Nonstandard '+type+' relationship is unsupported.');return}
   let i=1;while(rels.root.children.some(n=>n.a.Id==='mswsg'+i))i++;
   rels=parse(append(rels,'<Relationship xmlns="'+R+'" Id="mswsg'+i+'" Type="'+REL+type+'" Target="'+target+'"/>'));
  }
  function contentType(name,type){
   const found=types.root.children.filter(n=>n.a.PartName===name);if(found.length>1||found.length&&found[0].a.ContentType!==type)throw Error('Conflicting Word content type.');
   if(!found.length)types=parse(append(types,'<Override xmlns="'+T+'" PartName="'+name+'" ContentType="'+type+'"/>'));
  }
  const commentText=await pkg.read('word/comments.xml');let commentTree=commentText?namespace(parse(commentText)):parse('<w:comments xmlns:w="'+W+'"/>');
  if(commentTree.root.uri!==W||commentTree.root.tag!=='comments')throw Error('Unsupported Word comments part.');
  const occupied=new Set([...tree.all,...commentTree.all].map(n=>n.a['w:id']).filter(x=>/^\d+$/.test(x||'')).map(x=>BigInt(x).toString()));let next=0;
  const id=()=>{while(occupied.has(String(next)))next++;occupied.add(String(next));return String(next++)},attrs=()=>`w:id="${id()}" w:author="${escape(author)}" w:date="${escape(date)}"`;
  const runEdits=new Map(),patches=[];
  function runText(run,text,deleted=false){return text?run.open+run.properties+'<w:'+(deleted?'delText':'t')+' xml:space="preserve">'+escape(text)+'</w:'+(deleted?'delText':'t')+'></'+run.node.name+'>':''}
  for(const o of operations){
   const runs=[...new Set(o.mapped.map(x=>x.run))];
   runs.forEach((r,i)=>{const chars=o.mapped.filter(x=>x.run===r),list=runEdits.get(r)||[];list.push({start:chars[0].offset,end:chars.at(-1).offset+1,after:i===0?o.event.after:''});runEdits.set(r,list)});
  }
  for(const [r,changes] of runEdits){let pos=0,text='';for(const c of changes.sort((a,b)=>a.start-b.start)){
   text+=runText(r,r.text.slice(pos,c.start))+'<w:del '+attrs()+'>'+runText(r,r.text.slice(c.start,c.end),true)+'</w:del>';
   if(c.after)text+='<w:ins '+attrs()+'>'+runText(r,c.after)+'</w:ins>';pos=c.end;
  }text+=runText(r,r.text.slice(pos));patches.push({start:r.node.start,end:r.node.end,text})}
  const anchors=new Map();let bodies='';
  for(const c of comments){const number=id(),list=anchors.get(c.t.node)||[];list.push(number);anchors.set(c.t.node,list);bodies+='<w:comment w:id="'+number+'" w:author="'+escape(author)+'" w:date="'+escape(date)+'"><w:p>'+c.text.split('\n').map(s=>'<w:r><w:t xml:space="preserve">'+escape(s)+'</w:t><w:br/></w:r>').join('')+'</w:p></w:comment>'}
  for(const [p,ids] of anchors){
   const start=one(p,'pPr')?.end||p.openEnd;
   if(p.self)throw Error('Cannot anchor an empty Word paragraph.');
   patches.push({start,end:start,text:ids.map(i=>'<w:commentRangeStart w:id="'+i+'"/>').join('')});
   patches.push({start:p.closeStart,end:p.closeStart,text:ids.slice().reverse().map(i=>'<w:commentRangeEnd w:id="'+i+'"/><w:r><w:commentReference w:id="'+i+'"/></w:r>').join('')});
  }
  let document='',done=0;for(const p of patches.sort((a,b)=>b.start-a.start||b.end-a.end).reverse()){document+=tree.xml.slice(done,p.start)+p.text;done=p.end}
  document+=tree.xml.slice(done);
  parts['word/document.xml']=document;
  if(comments.length){relation('comments','comments.xml');contentType('/word/comments.xml','application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml');parts['word/comments.xml']=append(commentTree,bodies)}
  if(operations.length){
   const tracking=settings.all.find(n=>n.uri===W&&n.tag==='trackRevisions');
   parts['word/settings.xml']=tracking?settings.xml.slice(0,tracking.start)+'<w:trackRevisions/>'+settings.xml.slice(tracking.end):append(settings,'<w:trackRevisions/>');
   relation('settings','settings.xml');contentType('/word/settings.xml','application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml');
  }
  if(rels.xml!==relText)parts['word/_rels/document.xml.rels']=rels.xml;
  if(types.xml!==ctText)parts['[Content_Types].xml']=types.xml;
  report.comments=comments.length;report.changedParts=Object.keys(parts);return {bytes:pkg.write(parts),report};
 }
 return {prepare,parse};
})();
if(typeof module!=='undefined')module.exports=WordExport;
